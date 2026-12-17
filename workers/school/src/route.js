// Pure rules of the school's host (school.islam.museum): which R2 object answers a path, and with which headers.
// No I/O here, so every rule is unit-tested (test/route.test.mjs). The design follows the open-learning programme's
// host (workers/university) and shares no code with it: its own host, its own Worker, and its own folder (school/) in
// the environment's bucket, which it shares with the museum (founder's instruction, 16 December 2026).
//
// Layout in the bucket (the same in production and in UAT, each in its environment's bucket):
//   school/channel.json                       the pointer: which release is live, and the one before it
//   school/r/<release>/index.html             a plain page that sends a visitor to /en/ (the host redirects first)
//   school/r/<release>/en/...                 the school, in its teaching language
//   school/r/<release>/404.html               the page for an address that is not there
//   school/r/<release>/assets/...             stylesheet, scripts, fonts and data, named by the hash of their content
//   school/r/<release>/deploy-manifest.json   every file with its type, size and SHA-256, and the release's kind
// A release folder is never changed after it is uploaded. Releasing and rolling back change only the pointer.

/** Every object this Worker may read is under this prefix. It never reads another part of the bucket. */
export const PREFIX = "school/";
export const CHANNEL_KEY = `${PREFIX}channel.json`;
export const MANIFEST = "deploy-manifest.json";
export const CHANNEL_FORMAT = "im.school.channel";
export const RELEASE_FORMAT = "im.school.release";
export const PRODUCT = "school";
/** A release id: the commit's date and the first eleven characters of its hash, with -p for a labelled preview. */
export const RELEASE_ID = /^[0-9]{8}-[0-9a-f]{11}(-p)?$/;
export const releaseKey = (release, path) => `${PREFIX}r/${release}/${path}`;
/** Lessons exist in English only (school/docs/decisions.md, D5), so the bare host opens the English school. */
export const HOME = "/en/";

// Letters, digits, dot, dash, underscore and slash only. Anything else (a space, a percent sign, a backslash)
// is refused before it can become part of an object key.
const SAFE = /^\/[A-Za-z0-9._\/-]*$/;

/**
 * What a path asks for. `path` is relative to the release folder.
 *   { type: "redirect", location }       the bare host
 *   { type: "channel" }                  the pointer's public status
 *   { type: "file", path }               one object
 *   { type: "folder", path, location }   a name with no dot and no slash: a page only if `path` exists, and then the
 *                                        answer is a redirect to `location`
 *   { type: "missing" }                  nothing this host will ever serve
 */
export function resolve(pathname) {
  if (typeof pathname !== "string" || pathname.length > 512 || !SAFE.test(pathname)) return { type: "missing" };
  const segments = pathname.split("/").slice(1);
  // No empty segment ("//"), no way up (".."), no hidden file (".env"): the last segment alone may be empty.
  if (segments.some((s, i) => (s === "" && i !== segments.length - 1) || s.startsWith("."))) return { type: "missing" };
  if (pathname === "/") return { type: "redirect", location: HOME };
  if (pathname === "/_channel") return { type: "channel" };
  // The deployment's own manifest is for the publisher and the Worker, not for visitors.
  if (pathname === `/${MANIFEST}`) return { type: "missing" };
  // A folder is its index.html: "/en/about/" is en/about/index.html.
  if (pathname.endsWith("/")) return { type: "file", path: `${pathname.slice(1)}index.html` };
  // A last segment with no dot may be a page asked for without its slash. Whether it is one is the bucket's to say.
  if (!segments[segments.length - 1].includes(".")) return { type: "folder", path: `${pathname.slice(1)}/index.html`, location: `${pathname}/` };
  return { type: "file", path: pathname.slice(1) };
}

/**
 * The same table as TYPES in school/tools/serve.mjs, so the local server and this host give a file the same type.
 * The Worker has no build step, so the table is repeated here; test/parity.test.mjs fails if the two ever differ.
 */
export const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".vtt": "text/vtt; charset=utf-8",
};
/** The type is decided here from the name, never from what the upload said. An unknown kind is never served as a page. */
export function contentType(path) {
  const dot = path.lastIndexOf(".");
  return (dot >= 0 && CONTENT_TYPES[path.slice(dot).toLowerCase()]) || "application/octet-stream";
}
/** Recitation and narration: a player asks for these in parts. */
export const isAudio = (path) => /\.(mp3|m4a)$/i.test(path);

export const IMMUTABLE = "public, max-age=31536000, immutable";
export const NO_CACHE = "no-cache";
/**
 * A file under assets/ whose name carries the hash of its content: the build's own data files (ten hex characters)
 * or a bundled script, stylesheet or font (eight characters from the bundler). Such a name never means other bytes.
 * The hash must contain a letter, so that a date or a count in a name (report.20261216.json) is not taken for one.
 */
export const isHashedAsset = (path) => /^assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*\.(?:(?=[0-9]*[A-Z])[A-Z0-9]{8}|(?=[0-9]*[a-f])[0-9a-f]{10,64})\.[a-z0-9]+$/.test(path);
/**
 * Hashed assets are kept for a year and never asked for again. Everything else (pages, the service worker,
 * robots.txt, llms.txt, the sitemaps, the offline manifest, build.json, icons) is checked with the host every time,
 * so a new release or a rollback is seen at once; the check is cheap because of the ETag. A file under assets/ whose
 * name has no hash is treated like a page, never kept for a year, since nothing could correct it afterwards.
 */
export const cacheControl = (path) => (isHashedAsset(path) ? IMMUTABLE : NO_CACHE);

/** True when an If-None-Match header names this ETag. A cache in between may have marked it weak (W/). */
export function etagMatches(header, etag) {
  if (typeof header !== "string" || !etag) return false;
  const strong = (value) => value.trim().replace(/^W\//, "");
  return header.split(",").some((candidate) => candidate.trim() === "*" || strong(candidate) === strong(etag));
}

/**
 * A Range header for one part of a file of `size` bytes: { offset, length }, null when there is no usable range
 * (the whole file is sent), or "invalid" when the range lies outside the file. Several ranges at once are not
 * offered: the whole file is sent instead, which the standard allows.
 */
export function parseRange(header, size) {
  if (typeof header !== "string") return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return null;
  if (m[1] === "") {
    const tail = Number(m[2]);
    if (tail === 0 || size === 0) return "invalid";
    const length = Math.min(tail, size);
    return { offset: size - length, length };
  }
  const start = Number(m[1]);
  const end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (!Number.isSafeInteger(start) || start >= size || end < start) return "invalid";
  return { offset: start, length: end - start + 1 };
}

/**
 * The headers every response carries, the same as SECURITY_HEADERS in school/tools/serve.mjs (test/parity.test.mjs
 * fails if they differ). They belong to the host, not to the release: nothing uploaded can loosen them. No inline
 * script and no inline style is allowed, so the packer refuses a page that has one.
 */
export const SECURITY_HEADERS = Object.freeze({
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()",
  "cross-origin-opener-policy": "same-origin",
});
export const NOINDEX = "noindex, nofollow";
export function securityHeaders({ noindex = true } = {}) {
  return noindex ? { ...SECURITY_HEADERS, "x-robots-tag": NOINDEX } : { ...SECURITY_HEADERS };
}

/** Reads the pointer file. Returns null for anything that is not a well-formed pointer, so a damaged file can never name an object key. */
export function parseChannel(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || data.format !== CHANNEL_FORMAT || data.version !== 1) return null;
  if (typeof data.current !== "string" || !RELEASE_ID.test(data.current)) return null;
  if (data.previous != null && (typeof data.previous !== "string" || !RELEASE_ID.test(data.previous))) return null;
  // The pointer must agree with itself. Its kind is the kind its release id says; its commit is the commit the id
  // was made from; it says when it was set; and a release is never its own predecessor.
  const kind = data.current.endsWith("-p") ? "preview" : "release";
  if (data.target !== kind) return null;
  if (typeof data.commit !== "string" || !/^[0-9a-f]{11,40}$/.test(data.commit) || data.commit.slice(0, 11) !== data.current.slice(9, 20)) return null;
  if (typeof data.updatedAt !== "string" || !/^\d{4}-\d\d-\d\dT/.test(data.updatedAt) || Number.isNaN(Date.parse(data.updatedAt))) return null;
  if (data.previous === data.current) return null;
  return { format: CHANNEL_FORMAT, version: 1, current: data.current, previous: data.previous ?? null, commit: data.commit, target: kind, updatedAt: data.updatedAt };
}

/** The deploy manifest of a release, if it is one this host can serve: the school's own format, product and a known kind. */
export function readManifest(text) {
  try {
    const m = JSON.parse(text);
    if (!m || m.format !== RELEASE_FORMAT || m.version !== 1 || m.product !== PRODUCT) return null;
    if (m.target !== "release" && m.target !== "preview") return null;
    return m;
  } catch {
    return null;
  }
}

export const ROBOTS_DISALLOW_TEXT = "User-agent: *\nDisallow: /\n";
/**
 * Search engines are let in only when the environment says exactly "allow" AND the live release is a reviewed
 * release. A typo, an empty value, a missing release or a preview keeps them out: a draft is never offered for
 * indexing, whatever the setting says.
 */
export const indexingAllowed = (env, liveTarget) => env?.ROBOTS === "allow" && liveTarget === "release";

const KEY = /^[A-Za-z0-9-]{8,128}$/;
/** The IndexNow key this host proves it holds, or null when none is set (or the value is not a key at all). */
export const indexNowKey = (env) => (typeof env?.INDEXNOW_KEY === "string" && KEY.test(env.INDEXNOW_KEY) ? env.INDEXNOW_KEY : null);
