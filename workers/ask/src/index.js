// The host of ask.islam.museum. For a visitor's browser it only hands out files: the page and the pieces of the index,
// which the browser searches by itself. For an AI assistant it is an MCP server (/mcp, mcp.js) that runs the same
// engine here. Where MODAL_EMBED_URL and MODAL_EMBED_KEY are set and the release has i/deep/, an English question is
// also turned into numbers by our model on Modal (/embed); where not, or when that fails, no model is called.
//
// Privacy, held by test/worker.test.mjs: nothing is logged, no cookie is set or read, no address or user agent is
// looked at, and the only things reached are the bucket and, for the above, the model's server.
import { createEngine } from "../../../ask/src/engine/engine.js";
import { PACKS } from "../../../ask/src/engine/lang/index.js";
import { remoteEmbed } from "../../../ask/src/engine/deep.js";
import { configured, cut, modelVector, readProjection, wake } from "./embed.js";
import { handle } from "./mcp.js";
import { CHANNEL_KEY, IMMUTABLE, RELEASE_ID, contentType, parseChannel, releaseKey, resolve, securityHeaders } from "./route.js";

const TTL = 30_000, RETRY = 5_000, KEEP = 160;
let pointer = { at: 0, channel: null }, held = { release: null, engines: null };
export const forget = () => { pointer = { at: 0, channel: null }; held = { release: null, engines: null }; model = null; };

/** Which release is live. A good pointer in hand is never replaced by one that cannot be read. */
async function live(bucket) {
  const now = Date.now();
  if (pointer.at && now - pointer.at < TTL) return pointer.channel;
  let next = null;
  try { const o = await bucket.get(CHANNEL_KEY); next = o ? parseChannel(await o.text()) : null; } catch { /* keep what is known */ }
  pointer = next ? { at: now, channel: next } : { at: now - TTL + RETRY, channel: pointer.channel };
  return pointer.channel;
}

// One for all requests, so that a server that is down is waited for once a minute. It keeps no question.
let model = null;
const projections = new Map();
const projection = (bucket, release) => {
  if (!projections.has(release)) { if (projections.size > 3) projections.clear(); projections.set(release, bucket.get(releaseKey(release, "i/deep/project.bin")).then(async (o) => (o ? readProjection(new Uint8Array(await o.arrayBuffer())) : null)).catch(() => { projections.delete(release); return null; })); }
  return projections.get(release);
};
/** The index-sized numbers of a question, or null. */
async function deepVector(env, bucket, release, question) {
  if (!configured(env)) return null;
  const p = await projection(bucket, release); if (!p) return null;
  model ??= remoteEmbed((q, signal) => modelVector(env, q, signal), { timeout: 8000, keep: 0 });
  const v = await model(question, p.inputs);
  return v && cut(v, p);
}

/** The engines over the live release's index, one for each language that has been asked in. A few pieces are kept in memory between questions; no question is. */
function enginesOf(bucket, release, env) {
  if (held.release === release) return held.engines;
  const kept = new Map(), made = {};
  const piece = (p, read) => {
    if (!kept.has(p)) { if (kept.size >= KEEP) kept.delete(kept.keys().next().value); kept.set(p, bucket.get(releaseKey(release, `i/${p}`)).then((o) => { if (!o) throw new Error(`missing ${p}`); return read(o); }).catch((e) => { kept.delete(p); throw e; })); }
    return kept.get(p);
  };
  const make = (l) => { const dir = l === "en" ? "" : `${l}/`; return createEngine({ pack: PACKS[l], embed: (q) => deepVector(env, bucket, release, q), json: (p) => piece(dir + p, (o) => o.json()), bytes: (p) => piece(dir + p, async (o) => new Uint8Array(await o.arrayBuffer())) }); };
  held = { release, engines: (l) => (made[l] ??= make(l)) };
  return held.engines;
}

const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, accept, authorization, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id", "access-control-max-age": "86400" };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), to = resolve(url.pathname), bucket = env.ASK_BUCKET, head = request.method === "HEAD";
    const noindex = env.ROBOTS !== "allow", sec = securityHeaders(noindex);
    const say = (status, text, more = {}) => new Response(head ? null : `${text}\n`, { status, headers: { "content-type": contentType(".txt"), "cache-control": "no-store", ...sec, ...more } });

    if (to.type === "mcp") {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
      // A ceiling on how many tool calls one location answers a minute, so that nobody can run up the bucket's bill.
      // It counts calls, not callers: the key is the same for everybody.
      if (request.method === "POST" && env.MCP_LIMIT && !(await env.MCP_LIMIT.limit({ key: "mcp" })).success) return say(429, "Too many questions at once. Try again in a minute.", { ...CORS, "retry-after": "60" });
      const channel = await live(bucket);
      if (!channel) return say(503, "Nothing has been released here yet.", { ...CORS, "retry-after": "60" });
      const { status, body, headers } = await handle(request, enginesOf(bucket, channel.current, env));
      return new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), "cache-control": "no-store", ...sec, ...CORS, ...headers } });
    }
    if (to.type === "embed") {
      // only this host's own page: no CORS headers, so no other site's page can read it
      if (request.method !== "POST") return say(405, "Method not allowed", { allow: "POST" });
      if (!configured(env)) return say(503, "Not switched on.");
      if (env.EMBED_LIMIT && !(await env.EMBED_LIMIT.limit({ key: "embed" })).success) return say(429, "Too many questions at once.", { "retry-after": "60" });
      let body; try { body = JSON.parse((await request.text()).slice(0, 2000)); } catch { return say(400, "Bad request"); }
      if (body?.warm === true) { ctx.waitUntil(wake(env)); return new Response(null, { status: 204, headers: { "cache-control": "no-store", ...sec } }); }
      const channel = await live(bucket);
      const release = typeof body?.r === "string" && RELEASE_ID.test(body.r) ? body.r : channel?.current;
      const q = typeof body?.q === "string" ? body.q.slice(0, 300).trim() : "";
      if (!release || !q) return say(400, "Bad request");
      const v = await deepVector(env, bucket, release, q);
      if (!v) return say(503, "The search model is not answering.");
      return new Response(JSON.stringify({ v }), { headers: { "content-type": contentType(".json"), "cache-control": "no-store", ...sec } });
    }
    if (request.method !== "GET" && !head) return say(405, "Method not allowed", { allow: "GET, HEAD" });

    if (to.type === "move") return new Response(null, { status: 308, headers: { location: to.to, "cache-control": "no-cache", ...sec } });
    if (to.type === "file") {
      const cache = globalThis.caches?.default, at = new Request(`${url.origin}${url.pathname}`);
      const hit = await cache?.match(at);
      if (hit) return head ? new Response(null, hit) : hit;
      const o = await bucket.get(to.key);
      if (!o) return say(404, "Not found");
      const r = new Response(o.body, { headers: { "content-type": contentType(to.key), "cache-control": IMMUTABLE, etag: o.httpEtag, ...sec } });
      if (cache && !head) ctx.waitUntil(cache.put(at, r.clone()));
      return head ? new Response(null, r) : r;
    }
    if (url.pathname === "/robots.txt" && noindex) return say(200, "User-agent: *\nDisallow: /");
    const channel = await live(bucket);
    if (!channel) return say(503, "Nothing has been released here yet.", { "retry-after": "60" });
    if (to.type === "channel") return new Response(head ? null : JSON.stringify({ current: channel.current, updatedAt: channel.updatedAt }), { headers: { "content-type": contentType(".json"), "cache-control": "no-store", ...sec } });
    const path = to.type === "page" ? to.path : "404.html", o = await bucket.get(releaseKey(channel.current, path));
    if (!o) return say(404, "Not found");
    if (to.type === "page" && request.headers.get("if-none-match")?.replace(/^W\//, "") === o.httpEtag) { await o.body?.cancel?.(); return new Response(null, { status: 304, headers: { etag: o.httpEtag, "cache-control": "no-cache", ...sec } }); }
    return new Response(head ? null : o.body, { status: to.type === "page" ? 200 : 404, headers: { "content-type": contentType(path), "cache-control": "no-cache", etag: o.httpEtag, ...sec } });
  },
};
