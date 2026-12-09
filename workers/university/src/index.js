// The open-learning programme's host: one Worker that answers https://university.islam.museum (and, as its UAT twin,
// uat-university.islam.museum) from objects under university/ in the environment's own R2 bucket. It runs none of
// the programme's logic and keeps no state about a visitor: a path comes in, one object goes out, with the headers
// the host decides. It replaces the holding page the same Worker name served before the first release
// (university/hosting/README.md).
import { CHANNEL_KEY, MANIFEST, ROBOTS_DISALLOW_TEXT, cacheControl, contentType, parseChannel, releaseKey, resolve, robotsDisallowed, scriptHashesOf, securityHeaders } from "./route.js";

/** How long one running copy of the Worker trusts the pointer before reading it again. A release is live everywhere within this time. */
export const CHANNEL_TTL_MS = 30_000;
let pointer = { at: 0, channel: null, hashes: [] };
/** For tests: forget the pointer. */
export const forgetChannel = () => {
  pointer = { at: 0, channel: null, hashes: [] };
};

async function channelOf(env, now) {
  if (pointer.channel && now - pointer.at < CHANNEL_TTL_MS) return pointer;
  try {
    const object = await env.UNIVERSITY_BUCKET.get(CHANNEL_KEY);
    const channel = object ? parseChannel(await object.text()) : null;
    // A missing or damaged pointer never replaces a good one already in hand.
    if (channel) {
      // The live release's inline-script hashes, for the content security policy, read once with the pointer.
      const manifest = channel.current === pointer.channel?.current ? null : await env.UNIVERSITY_BUCKET.get(releaseKey(channel.current, MANIFEST));
      const hashes = manifest ? scriptHashesOf(await manifest.text()) : channel.current === pointer.channel?.current ? pointer.hashes : [];
      pointer = { at: now, channel, hashes };
    }
  } catch {
    // The bucket could not be read: keep serving the release already known.
  }
  return pointer;
}

export default {
  async fetch(request, env) {
    const head = request.method === "HEAD";
    const noindex = robotsDisallowed(env);
    const build = (body, status, headers, scriptHashes = []) => new Response(head || status === 304 ? null : body, { status, headers: { ...headers, ...securityHeaders({ noindex, scriptHashes }) } });
    if (request.method !== "GET" && !head) return build(null, 405, { allow: "GET, HEAD", "cache-control": "no-store" });

    const url = new URL(request.url);
    if (url.pathname === "/robots.txt" && noindex) return build(ROBOTS_DISALLOW_TEXT, 200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });

    const target = resolve(url.pathname);
    if (target.type === "bad") return build(null, 404, { "cache-control": "no-store" });
    if (target.type === "redirect") return build(null, 301, { location: target.location + url.search, "cache-control": "no-store" });

    const { channel, hashes } = await channelOf(env, Date.now());
    // Nothing has been released into this bucket yet (or its pointer cannot be read and none was ever read).
    if (!channel) return build(null, 503, { "retry-after": "60", "cache-control": "no-store" });
    const respond = (body, status, headers) => build(body, status, headers, hashes);
    if (target.type === "channel") return respond(JSON.stringify(channel), 200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });

    let object = await env.UNIVERSITY_BUCKET.get(releaseKey(channel.current, target.path));
    // A page opened just before a release still asks for the scripts of the release it came from. Chunks and fonts
    // carry the hash of their content in their name, so answering from the release before cannot serve the wrong file.
    if (!object && channel.previous && (target.path.startsWith("assets/chunks/") || target.path.startsWith("assets/fonts/"))) object = await env.UNIVERSITY_BUCKET.get(releaseKey(channel.previous, target.path));
    if (!object) {
      const page = await env.UNIVERSITY_BUCKET.get(releaseKey(channel.current, "404.html"));
      return respond(page ? page.body : null, 404, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    }
    const headers = { "content-type": contentType(target.path), "cache-control": cacheControl(target.path), etag: object.httpEtag };
    // The service worker may control the whole site from the root.
    if (target.path === "sw.js") headers["service-worker-allowed"] = "/";
    if (request.headers.get("if-none-match") === object.httpEtag) {
      await object.body?.cancel?.();
      return respond(null, 304, headers);
    }
    return respond(object.body, 200, headers);
  },
};
