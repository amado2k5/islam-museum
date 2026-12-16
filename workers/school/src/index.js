// The school's host: one Worker that answers https://school.islam.museum (and, as its UAT twin,
// uat-school.islam.museum) from objects under school/ in the environment's own R2 bucket. It runs none of the
// school's logic: a path comes in, one object goes out, with the headers the host decides.
//
// Privacy is a promise the school makes to its learners, so this file keeps to four rules, and
// test/privacy.test.mjs reads this source and fails if one is broken:
//   1. Nothing is written to a log: no logging call of any kind.
//   2. No cookie is set and none is read. Of a request, only the method, the address and three caching headers
//      (If-None-Match, Range, If-Range) are looked at: never an IP address, a user agent or a referrer.
//   3. No state is kept about a visitor: no key-value store, database, durable object, queue or analytics binding.
//      The one thing remembered between requests is which release is live.
//   4. Nothing is sent anywhere: the only input and output is the bucket binding SCHOOL_BUCKET.
import { CHANNEL_KEY, MANIFEST, NO_CACHE, ROBOTS_DISALLOW_TEXT, cacheControl, contentType, etagMatches, indexNowKey, indexingAllowed, isAudio, isHashedAsset, parseChannel, parseRange, readManifest, releaseKey, resolve, securityHeaders } from "./route.js";

/** How long one running copy of the Worker trusts the pointer before reading it again. A release is live everywhere within this time. */
export const CHANNEL_TTL_MS = 30_000;
/** After a pointer that could not be read or followed, how long before the next try. Not every request asks the bucket again. */
export const RETRY_MS = 5_000;
const NOTHING = { at: 0, channel: null, target: null };
let pointer = NOTHING;
/** For tests: forget the pointer. */
export const forgetChannel = () => {
  pointer = NOTHING;
};

const TEXT = "text/plain; charset=utf-8";
const HTML = "text/html; charset=utf-8";
const JSON_TYPE = "application/json; charset=utf-8";
const NO_STORE = "no-store";

/** Which release is live, and of which kind. A good pointer already in hand is never replaced by a damaged one. */
async function liveRelease(bucket, now) {
  if (pointer.channel && now - pointer.at < CHANNEL_TTL_MS) return pointer;
  const retryLater = () => {
    if (pointer.channel) pointer = { ...pointer, at: now - CHANNEL_TTL_MS + RETRY_MS };
  };
  try {
    const object = await bucket.get(CHANNEL_KEY);
    const channel = object ? parseChannel(await object.text()) : null;
    if (channel && channel.current === pointer.channel?.current) pointer = { ...pointer, at: now, channel };
    else if (channel) {
      // A pointer is followed only to a release whose deploy manifest is there, readable and of the kind the pointer
      // says. The manifest goes into the bucket last, so without it the release is incomplete: keep what was live.
      const found = await bucket.get(releaseKey(channel.current, MANIFEST));
      const manifest = found ? readManifest(await found.text()) : null;
      if (manifest && manifest.target === channel.target) pointer = { at: now, channel, target: manifest.target };
      else retryLater();
    } else retryLater();
  } catch {
    // The bucket could not be read: keep serving the release already known.
    retryLater();
  }
  return pointer;
}

export default {
  async fetch(request, env) {
    const head = request.method === "HEAD";
    const build = (security) => (body, status, headers = {}) => new Response(head || status === 304 ? null : body, { status, headers: { ...headers, ...security } });
    // Anything that is not a read is refused before the bucket is touched.
    if (request.method !== "GET" && !head) return build(securityHeaders({ noindex: true }))("Method not allowed\n", 405, { allow: "GET, HEAD", "content-type": TEXT, "cache-control": NO_STORE });

    const bucket = env.SCHOOL_BUCKET;
    const url = new URL(request.url);
    // The pointer is read first, so that every answer, redirects and errors included, knows whether a draft is live.
    const { channel, target: kind } = await liveRelease(bucket, Date.now());
    const noindex = !indexingAllowed(env, kind);
    const respond = build(securityHeaders({ noindex }));

    // While search engines are kept out, robots.txt is the host's own, whatever the release carries.
    if (url.pathname === "/robots.txt" && noindex) return respond(ROBOTS_DISALLOW_TEXT, 200, { "content-type": TEXT, "cache-control": NO_CACHE });
    // The IndexNow key file proves that whoever announces pages of this host also runs it. With no key set, the
    // address is like any other that is not there.
    const key = indexNowKey(env);
    if (key && url.pathname === `/${key}.txt`) return respond(key, 200, { "content-type": TEXT, "cache-control": NO_CACHE });

    const target = resolve(url.pathname);
    if (target.type === "redirect") return respond(null, 308, { location: target.location, "cache-control": NO_STORE });
    // Nothing has been released into this bucket yet (or its pointer cannot be read and none was ever read).
    if (!channel) return respond("Nothing has been released here yet.\n", 503, { "retry-after": "60", "content-type": TEXT, "cache-control": NO_STORE });
    // The pointer, for whoever runs the deploy: which release is live, of which kind, since when. Nothing else.
    if (target.type === "channel") return respond(JSON.stringify({ current: channel.current, target: channel.target, updatedAt: channel.updatedAt }), 200, { "content-type": JSON_TYPE, "cache-control": NO_STORE });

    // What is not there is the release's own 404 page, with status 404: never a page that says "found".
    const notFound = async () => {
      const page = await bucket.get(releaseKey(channel.current, "404.html"));
      return respond(page ? page.body : "Not found\n", 404, { "content-type": page ? HTML : TEXT, "cache-control": NO_STORE });
    };
    if (target.type === "missing") return notFound();
    if (target.type === "folder") {
      const page = await bucket.head(releaseKey(channel.current, target.path));
      return page ? respond(null, 308, { location: target.location + url.search, "cache-control": NO_STORE }) : notFound();
    }

    // A page opened just before a release still asks for the scripts and fonts of the release it came from. Their
    // names carry the hash of their content, so answering from the release before cannot serve the wrong file. But
    // only from a release of the same kind: a reviewed release never answers with a draft's files.
    const keys = [releaseKey(channel.current, target.path)];
    const sameKind = channel.previous && channel.previous.endsWith("-p") === channel.current.endsWith("-p");
    if (sameKind && isHashedAsset(target.path)) keys.push(releaseKey(channel.previous, target.path));
    const base = { "content-type": contentType(target.path), "cache-control": cacheControl(target.path) };
    const ifNoneMatch = request.headers.get("if-none-match");

    if (isAudio(target.path)) {
      // A player asks for a recording in parts, so its size is needed before any byte is read.
      let found = null;
      let whole = null;
      for (const candidate of keys) {
        whole = await bucket.head(candidate);
        if (whole) {
          found = candidate;
          break;
        }
      }
      if (!whole) return notFound();
      const headers = { ...base, etag: whole.httpEtag, "accept-ranges": "bytes" };
      // If-Range: the part is wanted only if the file is still the one the player began with.
      const ifRange = request.headers.get("if-range");
      const range = ifRange && ifRange !== whole.httpEtag ? null : parseRange(request.headers.get("range"), whole.size);
      if (range === "invalid") return respond(null, 416, { ...headers, "content-range": `bytes */${whole.size}` });
      if (!range && etagMatches(ifNoneMatch, whole.httpEtag)) return respond(null, 304, headers);
      if (head) return respond(null, 200, { ...headers, "content-length": String(whole.size) });
      const object = await bucket.get(found, range ? { range } : undefined);
      if (!object) return notFound();
      if (range) return respond(object.body, 206, { ...headers, "content-range": `bytes ${range.offset}-${range.offset + range.length - 1}/${whole.size}`, "content-length": String(range.length) });
      return respond(object.body, 200, { ...headers, "content-length": String(whole.size) });
    }

    let object = null;
    for (const candidate of keys) {
      object = head ? await bucket.head(candidate) : await bucket.get(candidate);
      if (object) break;
    }
    if (!object) return notFound();
    const headers = { ...base, etag: object.httpEtag };
    if (etagMatches(ifNoneMatch, object.httpEtag)) {
      await object.body?.cancel?.();
      return respond(null, 304, headers);
    }
    return respond(object.body ?? null, 200, headers);
  },
};
