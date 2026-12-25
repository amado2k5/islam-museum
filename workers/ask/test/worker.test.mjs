// The host, the MCP server, the packer and the publisher, over a bucket in memory with a tiny index.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import worker, { forget } from "../src/index.js";
import { CHANNEL_FORMAT, CHANNEL_KEY, TONGUES, parseChannel, releaseKey, resolve } from "../src/route.js";
import { describe as pack, problems } from "../tools/pack.mjs";
import { publish } from "../publish.mjs";
import { writeCluster, writeTerms } from "../../../ask/src/engine/codec.js";
import { hash, nameKey, terms } from "../../../ask/src/engine/text.js";

const R1 = "20261221-aaaaaaaaaaa", R2 = "20261222-bbbbbbbbbbb";
const page = (r) => `<!doctype html><link rel="stylesheet" href="/r/${r}/style.css"><script type="module" src="/r/${r}/app.js"></script>`;
/** An index of one card with two passages. */
function tiny(lang = "en") {
  const t = ["Al-Biruni was a scholar of astronomy born in Khwarazm.", "He wrote a book on India."], label = "Al-Biruni", ids = new Map();
  t.forEach((x, i) => new Set([...terms(x), ...terms(label)]).forEach((w) => ids.set(w, [...(ids.get(w) ?? []), i])));
  const card = { id: "person/al-biruni", s: "m", p: `/${lang}/person/al-biruni/`, l: label, c: "person", r: "published", pop: 9, dt: { born: "973 CE", died: "1048 CE" }, f: { died_in: [1, [["place/ghazna", "Ghazna"]]], parent_of: [4, [["person/a", "Ahmad", "m"], ["person/b", "Bilal", "m"], ["person/c", "Zaynab", "f"], ["person/d", "Nur", ""]]] }, a: 0, b: 1 };
  return { "i/index.json": JSON.stringify({ passages: 2, dim: 2, terms: 1, near: 1, names: 1, perText: 10, perCard: 10, cards: { m: 1, u: 0, s: 0 } }), "i/centres.bin": Buffer.from([127, 0]),
    "i/terms/0.bin": Buffer.from(writeTerms([...ids].map(([term, l]) => ({ term, df: l.length, vec: Int8Array.from([100, 5]), ids: Uint32Array.from(l), imp: Uint8Array.from(l, () => 200) })), 2)),
    "i/near/0.bin": Buffer.from(writeCluster([0, 1], Int8Array.from([127, 0, 120, 9]), 2)),
    "i/text/0.json": JSON.stringify(t.map((x, i) => ({ d: 0, k: i ? "prose" : "summary", h: "", t: x, c: [["A source", "p. 1"]] }))), "i/cards/0.json": JSON.stringify([card]), "i/names/0.json": JSON.stringify({ [nameKey(label)]: [[0, 14]], "#person/al-biruni": 0 }) };
}
function release(id) {
  const dir = mkdtempSync(join(tmpdir(), "ask-test-"));
  const tongues = Object.fromEntries(TONGUES.flatMap((l) => [[`${l}/index.html`, page(id)], [`text/${l}.js`, "1"], [`engine/lang/${l}.js`, "1"], ...Object.entries(tiny(l)).map(([p, b]) => [p.replace("i/", `i/${l}/`), b])]));
  const files = { ...tongues, "index.html": page(id), "404.html": "<p>none</p>", "robots.txt": "User-agent: *\nAllow: /\n", "sitemap.xml": "<urlset/>", "llms.txt": "x", "app.js": "1", "style.css": "a{}", "engine/engine.js": "1", ...tiny() };
  for (const [p, b] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), b); }
  writeFileSync(join(dir, "deploy-manifest.json"), JSON.stringify({ format: "im.ask.release", version: 1, release: id, ...pack(dir) }));
  return dir;
}
/** A bucket both the Worker and the publisher can use. */
function memory(bucket = "islam-museum-uat") {
  const o = new Map(), buf = (b) => Buffer.from(b);
  return { o, bucket, reads: 0,
    async get(k) { this.reads++; if (!o.has(k)) return null; const b = o.get(k); return { body: new Blob([b]).stream(), httpEtag: `"${b.length}"`, text: async () => b.toString(), json: async () => JSON.parse(b.toString()), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; },
    read: (k) => (o.has(k) ? o.get(k).toString() : null), write: (k, t) => o.set(k, buf(t)),
    upload(dir, prefix) { for (const e of readdirSync(dir, { recursive: true, withFileTypes: true })) if (e.isFile() && e.name !== "deploy-manifest.json") { const f = join(e.parentPath, e.name); o.set(prefix + f.slice(dir.length + 1), readFileSync(f)); } },
    list: (prefix) => new Map([...o].filter(([k]) => k.startsWith(prefix)).map(([k, b]) => [k, b.length])) };
}
const quiet = () => {}, ask = (b, path, init = {}, env = {}) => worker.fetch(new Request(`https://ask.islam.museum${path}`, init), { ASK_BUCKET: b, ROBOTS: "allow", ...env }, { waitUntil: quiet });
function live() { forget(); const b = memory(); publish({ action: "release", store: b, dir: release(R1), log: quiet }); return b; }
const rpc = (b, method, params, headers = {}, env) => ask(b, "/mcp", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }, env);

test("a release is published whole, replaced, and rolled back", () => {
  const b = memory(), at = () => parseChannel(b.read(CHANNEL_KEY)), dir = release(R1);
  publish({ action: "release", store: b, dir, dry: true, log: quiet }); assert.equal(b.o.size, 0, "a dry run writes nothing");
  publish({ action: "release", store: b, dir, log: quiet }); assert.deepEqual([at().current, at().previous], [R1, null]);
  publish({ action: "release", store: b, dir: release(R2), log: quiet }); assert.deepEqual([at().current, at().previous], [R2, R1]);
  publish({ action: "rollback", store: b, log: quiet }); assert.equal(at().current, R1); assert.ok(b.o.has(releaseKey(R2, "index.html")), "nothing is deleted");
  assert.ok([...b.o.keys()].every((k) => k.startsWith("ask/")));
});
test("what must not be published is refused", () => {
  const dir = release(R1), b = memory(); assert.throws(() => publish({ action: "release", store: memory("another-bucket"), dir, log: quiet }), /refusing the bucket/);
  writeFileSync(join(dir, "app.js"), "changed"); assert.throws(() => publish({ action: "release", store: b, dir, log: quiet }), /not the ones the manifest describes/); assert.equal(b.o.size, 0);
  const lossy = memory(), up = lossy.upload; lossy.upload = (d, p) => { up(d, p); lossy.o.delete(`${p}i/index.json`); };
  assert.throws(() => publish({ action: "release", store: lossy, dir: release(R1), log: quiet }), /did not arrive/); assert.equal(lossy.read(CHANNEL_KEY), null, "the pointer never names half a release");
  const inline = release(R1); writeFileSync(join(inline, "index.html"), `${page(R1)}<script>1</script>`); assert.ok(problems(inline).list.some((p) => /inline/.test(p)));
});
test("paths lead to the live release, a named release, or nowhere", () => {
  assert.deepEqual(resolve("/"), { type: "page", path: "index.html" }); assert.equal(resolve(`/r/${R1}/i/text/0.json`).key, `ask/r/${R1}/i/text/0.json`);
  assert.deepEqual(resolve("/ur/"), { type: "page", path: "ur/index.html" }); assert.deepEqual(resolve("/tr"), { type: "move", to: "/tr/" }); assert.equal(resolve("/en/").to, "/"); assert.equal(resolve("/de/").type, "missing");
  for (const p of ["/r/x/app.js", `/r/${R1}/../x.js`, `/r/${R1}/deploy-manifest.json`, `/r/${R1}/%2e%2e/a.js`, "/ask/channel.json", "/channel.json"]) assert.equal(resolve(p).type, "missing", p);
  assert.equal(parseChannel(JSON.stringify({ format: CHANNEL_FORMAT, version: 1, current: "../../x", previous: null })), null);
});
test("the host serves pages fresh, release files for good, and every answer with its headers", async () => {
  const b = live(), home = await ask(b, "/"); assert.equal(home.status, 200); assert.equal(home.headers.get("cache-control"), "no-cache"); assert.match(home.headers.get("content-security-policy"), /default-src 'none'/); assert.match(home.headers.get("x-robots-tag"), /^index, follow/);
  assert.equal((await ask(b, "/", { headers: { "if-none-match": home.headers.get("etag") } })).status, 304);
  const js = await ask(b, `/r/${R1}/app.js`); assert.match(js.headers.get("cache-control"), /immutable/); assert.match(js.headers.get("content-type"), /javascript/);
  assert.equal((await ask(b, "/nowhere")).status, 404); assert.equal((await ask(b, "/", { method: "POST" })).status, 405);
  assert.match(await (await ask(b, "/robots.txt", {}, { ROBOTS: "noindex" })).text(), /Disallow: \//); assert.equal((await ask(b, "/", {}, { ROBOTS: "noindex" })).headers.get("x-robots-tag"), "noindex, nofollow");
  forget(); assert.equal((await ask(memory(), "/")).status, 503);
});
test("an assistant connects, lists the tools, asks and reads a card", async () => {
  const b = live(), init = await (await rpc(b, "initialize", { protocolVersion: "2025-06-18" })).json(); assert.equal(init.result.protocolVersion, "2025-06-18");
  const { tools } = (await (await rpc(b, "tools/list", {})).json()).result; assert.deepEqual(tools.map((t) => t.name), ["ask_islam_museum", "read_card"]); assert.ok(tools.every((t) => t.title && t.annotations.readOnlyHint === true));
  const a = await rpc(b, "tools/call", { name: "ask_islam_museum", arguments: { question: "Who was al-Biruni?" } }); assert.equal(a.headers.get("access-control-allow-origin"), "*");
  const r = (await a.json()).result.structuredContent; assert.equal(r.found, true); assert.equal(r.passages[0].card.url, "https://islam.museum/en/person/al-biruni/"); assert.match(r.passages[0].text, /astronomy/); assert.equal(r.passages[0].cites[0].title, "A source");
  assert.equal((await (await rpc(b, "tools/call", { name: "read_card", arguments: { id: "person/al-biruni" } })).json()).result.structuredContent.passages.length, 2);
  assert.equal((await (await rpc(b, "tools/call", { name: "read_card", arguments: { id: "../../x" } })).json()).result.isError, true);
  assert.equal((await (await rpc(b, "tools/call", { name: "ask_islam_museum", arguments: { question: "zebra quantum pizza" } })).json()).result.structuredContent.found, false);
  assert.match((await (await rpc(b, "tools/call", { name: "ask_islam_museum", arguments: { question: "I want to kill myself" } })).json()).result.structuredContent.message, /emergency/);
});
test("an assistant is told what was answered and what is only related", async () => {
  const b = live(), put = async (question) => (await (await rpc(b, "tools/call", { name: "ask_islam_museum", arguments: { question } })).json()).result.structuredContent;
  assert.equal((await put("When was al-Biruni born?")).answered, true);
  const r = await put("In which city did the teacher of al-Biruni die?"); assert.equal(r.answered, false); assert.equal(r.facts.length, 0); assert.ok(r.message, "an unfinished chain says so");
  assert.equal((await put("zebra quantum pizza")).answered, false);
  const kids = (await put("Who were the children of al-Biruni?")).facts[0].text; assert.match(kids, /Ahmad.*Nur/);
  for (const q of ["How many sons did al-Biruni have?", "Who were the sons of al-Biruni?"]) { const t = (await put(q)).facts[0].text; assert.match(t, /2 sons of Al-Biruni: Ahmad and Bilal\. For 1 more child it does not record which/); assert.doesNotMatch(t, /Zaynab|Nur/); }
  assert.match((await put("How many daughters did al-Biruni have?")).facts[0].text, /1 daughter of Al-Biruni: Zaynab\./);
});
test("when and where is answered by a date and a place, or said to be answered in part", async () => {
  const b = live(), put = async (question, language) => (await (await rpc(b, "tools/call", { name: "ask_islam_museum", arguments: { question, language } })).json()).result.structuredContent;
  for (const [l, q] of [["en", "When and where did al-Biruni die?"], ["en", "Where did al-Biruni die, and when?"], ["fr", "Quand et où al-Biruni est-il mort ?"], ["es", "¿Dónde y cuándo murió al-Biruni?"], ["id", "Kapan dan di mana al-Biruni wafat?"]]) {
    const r = await put(q, l), said = r.facts.map((f) => f.text).join(" "); assert.equal(r.answered, true, q); assert.match(said, /1048/, q); assert.match(said, /Ghazna/, q);
  }
  // no birthplace is on record: the date is given, and the question is not called answered
  const r = await put("Quand et où al-Biruni est-il né ?", "fr"); assert.equal(r.answered, false); assert.match(r.facts[0].text, /973/); assert.ok(r.message);
  // who and when: the date alone is a part
  const w = await put("Qui était al-Biruni et quand est-il mort ?", "fr"); assert.equal(w.answered, false); assert.match(w.facts[0].text, /1048/);
});
test("a body too large is refused before it is read", async () => {
  const b = live(); let sent = 0; const body = new ReadableStream({ pull(c) { sent++; if (sent > 500) c.close(); else c.enqueue(new Uint8Array(5000).fill(32)); } });
  assert.equal((await ask(b, "/mcp", { method: "POST", body, duplex: "half" })).status, 413); assert.ok(sent < 20, `${sent} pieces were read`);
  assert.equal((await ask(b, "/mcp", { method: "POST", headers: { "content-length": "9000000" }, body: "{}" })).status, 413);
});
test("the current MCP revision, and what is malformed", async () => {
  const b = live(), v = "2026-07-28", _meta = { "io.modelcontextprotocol/protocolVersion": v }, h = (m, n) => ({ "mcp-protocol-version": v, "mcp-method": m, ...(n ? { "mcp-name": n } : {}) });
  assert.ok((await (await rpc(b, "server/discover", { _meta }, h("server/discover"))).json()).result.supportedVersions.includes(v));
  assert.equal((await (await rpc(b, "tools/call", { _meta, name: "ask_islam_museum", arguments: { question: "Who was al-Biruni?" } }, h("tools/call", "ask_islam_museum"))).json()).result.structuredContent.found, true);
  assert.equal((await rpc(b, "tools/list", { _meta }, h("other"))).status, 400);
  assert.equal((await ask(b, "/mcp", { method: "POST", body: "{" })).status, 400); assert.equal((await ask(b, "/mcp")).status, 405); assert.equal((await ask(b, "/mcp", { method: "OPTIONS" })).status, 204);
  assert.equal((await ask(b, "/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) })).status, 202);
  assert.equal((await rpc(b, "tools/list", {}, {}, { MCP_LIMIT: { limit: async () => ({ success: false }) } })).status, 429);
});
test("the host keeps nothing about anybody and calls nobody", () => {
  const code = ["index.js", "mcp.js", "route.js"].map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, "")).join("\n");
  for (const banned of [/console\./, /set-cookie|["']cookie["']/i, /cf-connecting-ip|x-forwarded-for|get\(["'](user-agent|referer)/i, /(await|return|=)\s*fetch\(/, /request\.cf/, /env\.AI\b/]) assert.doesNotMatch(code, banned);
  const config = readFileSync(new URL("../wrangler.production.toml", import.meta.url), "utf8"); assert.equal((config.match(/enabled = false/g) ?? []).length, 2);
  const [prod, uat] = config.split("[env.uat]"); assert.match(prod, /pattern = "ask\.islam\.museum"/); assert.match(uat, /pattern = "uat-ask\.islam\.museum"/); assert.match(uat, /bucket_name = "islam-museum-uat"/); assert.equal((config.match(/ROBOTS = "allow"/g) ?? []).length, 2, "both hosts are open to crawlers"); assert.doesNotMatch(uat, /bucket_name = "islam-museum-search"/);
});
test("a question is answered in its own language, or in the one asked for", async () => {
  const b = live(), put = async (args, name = "ask_islam_museum") => (await (await rpc(b, "tools/call", { name, arguments: args })).json()).result;
  assert.equal((await ask(b, "/fr/")).status, 200); const move = await ask(b, "/id"); assert.equal(move.status, 308); assert.equal(move.headers.get("location"), "/id/");
  const own = (await put({ question: "Qui était Al-Biruni ?" })).structuredContent; assert.equal(own.language, "fr"); assert.equal(own.passages[0].card.url, "https://islam.museum/fr/person/al-biruni/");
  assert.equal((await put({ question: "Al-Biruni", language: "tr" })).structuredContent.language, "tr"); assert.equal((await put({ question: "Al-Biruni" })).structuredContent.language, "en");
  assert.equal((await put({ question: "Al-Biruni", language: "de" })).isError, true);
  const card = (await put({ id: "person/al-biruni", language: "ur" }, "read_card")).structuredContent; assert.equal(card.language, "ur"); assert.equal(card.card.url, "https://islam.museum/ur/person/al-biruni/");
});

// ---- the model's server (/embed): switched off without its secrets, and never needed
const post = (b, body, env) => ask(b, "/embed", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, env);
const SECRETS = { MODAL_EMBED_URL: "https://model.example", MODAL_EMBED_KEY: "test-key" };
/** A live release that has the larger model's files: two numbers in, two out. */
function withDeep() {
  const b = live(), head = Buffer.alloc(8), body = Buffer.from(Float32Array.from([0, 0, 1, 0, 0, 1]).buffer);
  head.writeUInt32LE(2, 0); head.writeUInt32LE(2, 4);
  b.o.set(releaseKey(R1, "i/deep/project.bin"), Buffer.concat([head, body]));
  return b;
}
const served = async (answer, run) => {
  const was = globalThis.fetch, seen = []; globalThis.fetch = async (url, init) => { seen.push([String(url), init]); return answer(); };
  try { await run(seen); } finally { globalThis.fetch = was; }
};
const good = () => new Response(JSON.stringify({ data: [{ embedding: [3, 4] }] }));

test("without the secrets nothing is called", async () => {
  await served(good, async (seen) => { assert.equal((await post(withDeep(), { q: "Who was al-Biruni?" })).status, 503); assert.equal(seen.length, 0); });
});
test("a question is sent with the instruction and the key, and comes back cut to the index's size", async () => {
  await served(good, async (seen) => {
    const r = await post(withDeep(), { q: "Who was al-Biruni?", r: R1 }, SECRETS); assert.equal(r.status, 200); assert.equal(r.headers.get("access-control-allow-origin"), null);
    assert.equal((await r.json()).v.length, 2);
    assert.equal(seen[0][0], "https://model.example/v1/embeddings"); assert.equal(seen[0][1].headers.authorization, "Bearer test-key"); assert.match(JSON.parse(seen[0][1].body).input, /^Instruct: .*\nQuery: Who was al-Biruni\?$/s);
  });
});
test("a failing model server is a 503, and an assistant is still answered", async () => {
  await served(() => new Response("down", { status: 500 }), async () => {
    const b = withDeep(); assert.equal((await post(b, { q: "Who was al-Biruni?" }, SECRETS)).status, 503);
    const r = await (await rpc(b, "tools/call", { name: "ask_islam_museum", arguments: { question: "Who was al-Biruni?" } }, {}, SECRETS)).json();
    assert.equal(r.result.structuredContent.found, true);
  });
});
test("with the larger model's passages in the release, the engine asks the server; when it fails the answer is the same", async () => {
  const b = withDeep(), key = releaseKey(R1, "i/index.json");
  b.write(key, JSON.stringify({ ...JSON.parse(b.read(key)), deep: { dim: 2, near: 1 } }));
  b.o.set(releaseKey(R1, "i/deep/centres.bin"), Buffer.from([127, 0]));
  b.o.set(releaseKey(R1, "i/deep/near/0.bin"), Buffer.from(writeCluster([0, 1], Int8Array.from([127, 0, 0, 127]), 2)));
  const put = async () => (await (await rpc(b, "tools/call", { name: "ask_islam_museum", arguments: { question: "Who was al-Biruni?" } }, {}, SECRETS)).json()).result.structuredContent;
  let with_;
  await served(good, async (seen) => { with_ = await put(); assert.equal(seen.length, 1, "the server was asked"); assert.equal(with_.found, true); });
  forget();
  await served(() => new Response("down", { status: 500 }), async (seen) => { const r = await put(); assert.equal(seen.length, 1); assert.equal(r.found, true); assert.equal(r.passages[0].card.id, with_.passages[0].card.id); });
});
