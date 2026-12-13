// Pure rules of the open-learning programme's host (university.islam.museum): which R2 object answers a path, with
// which headers. No I/O here, so every rule is unit-tested (test/route.test.mjs). It follows the DIVE host
// (workers/dive) rule for rule and shares nothing with it: its own host, its own Worker, its own folder in the bucket.
//
// Layout in the bucket (the same in production and in UAT, each in its own bucket):
//   university/channel.json                          the pointer: which release is live, and the one before it
//   university/r/<release>/index.html                the root page (it sends a visitor to their language)
//   university/r/<release>/<lang>/...                the site, one folder per language
//   university/r/<release>/404.html                  the page for an address that is not there
//   university/r/<release>/assets/...                the stylesheet, scripts, fonts and data of the site
//   university/r/<release>/deploy-manifest.json      every file with its size and SHA-256, the release's kind
//                                                    (release or preview) and the hashes of its inline scripts
// A release folder is never changed after it is uploaded. Releasing and rolling back change only the pointer.

/** Every object this Worker may read is under this prefix. It never reads another part of the bucket. */
export const PREFIX = "university/";
export const CHANNEL_KEY = `${PREFIX}channel.json`;
export const MANIFEST = "deploy-manifest.json";
/** A release id: the commit's date and its hash, for example 20261209-073bca45e74, with -p for a labelled preview. */
export const RELEASE_ID = /^[0-9]{8}-[0-9a-f]{7,40}(-p)?$/;
export const releaseKey = (release, path) => `${PREFIX}r/${release}/${path}`;

// Letters, digits, dot, dash, underscore and slash only. Anything else (a space, a percent sign, a backslash)
// is refused before it can become part of an object key.
const SAFE = /^\/[A-Za-z0-9._\/-]*$/;

/**
 * Returns { type: "file", path } | { type: "redirect", location } | { type: "channel" } | { type: "bad" }.
 * `path` is relative to the release folder.
 */
export function resolve(pathname) {
  if (typeof pathname !== "string" || pathname.length > 512 || !SAFE.test(pathname)) return { type: "bad" };
  const segments = pathname.split("/").slice(1);
  // No empty segment ("//"), no way up (".."), no hidden file (".env"): the last segment alone may be empty.
  if (segments.some((s, i) => (s === "" && i !== segments.length - 1) || s.startsWith("."))) return { type: "bad" };
  if (pathname === "/_channel") return { type: "channel" };
  // The deployment's own manifest is for the publisher and the Worker, not for visitors.
  if (pathname === `/${MANIFEST}`) return { type: "bad" };
  // A folder is its index.html: "/" is index.html, "/en/courses/" is en/courses/index.html.
  if (pathname.endsWith("/")) return { type: "file", path: `${pathname.slice(1)}index.html` };
  const last = segments[segments.length - 1];
  // A last segment with no dot is a folder asked for without its slash.
  if (!last.includes(".")) return { type: "redirect", location: `${pathname}/` };
  return { type: "file", path: pathname.slice(1) };
}

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".png": "image/png",
};
/** The type is decided here from the name, never from what the upload said. An unknown kind is never served as a page. */
export function contentType(path) {
  const dot = path.lastIndexOf(".");
  return (dot >= 0 && CONTENT_TYPES[path.slice(dot).toLowerCase()]) || "application/octet-stream";
}

export const IMMUTABLE = "public, max-age=31536000, immutable";
export const HOUR = "public, max-age=3600";
export const SHORT = "public, max-age=60";
export const NO_CACHE = "no-cache";
/**
 * Fonts and code-split chunks carry the hash of their content in their name and never change. The main script and
 * stylesheet are asked for with a ?v= stamp of the build, so an hour is safe. The service worker is always checked,
 * so a new release replaces it at once. Pages are checked again within a minute.
 */
export function cacheControl(path) {
  if (path.startsWith("assets/fonts/") || path.startsWith("assets/chunks/")) return IMMUTABLE;
  if (path === "sw.js") return NO_CACHE;
  if (path.startsWith("assets/")) return HOUR;
  return SHORT;
}

const HASH = /^sha256-[A-Za-z0-9+/]{43}=$/;
/**
 * The headers every response carries. They belong to the host, not to the release: nothing uploaded can loosen them
 * beyond naming the exact inline scripts of its own pages, whose hashes the deploy manifest records (the packer
 * computed them from the pages themselves). Everything the site needs comes from its own address.
 */
export function securityHeaders({ noindex = true, scriptHashes = [] } = {}) {
  const hashes = scriptHashes.filter((h) => typeof h === "string" && HASH.test(h)).map((h) => `'${h}'`);
  const csp = [
    "default-src 'none'",
    `script-src 'self'${hashes.length ? " " + hashes.join(" ") : ""}`,
    // Pages set widths and flex sizes of bars and charts with style attributes.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
  const headers = {
    "content-security-policy": csp,
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  };
  if (noindex) headers["x-robots-tag"] = "noindex, nofollow";
  return headers;
}

/** Reads the pointer file. Returns null for anything that is not a well-formed pointer, so a damaged file can never name an object key. */
export function parseChannel(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || data.format !== "im.university.channel" || data.version !== 1) return null;
  if (typeof data.current !== "string" || !RELEASE_ID.test(data.current)) return null;
  if (data.previous != null && (typeof data.previous !== "string" || !RELEASE_ID.test(data.previous))) return null;
  // R5-07: the pointer must agree with itself. Its kind is the kind its release id says; its commit is the commit
  // the id was made from; it says when it was set; and a release is never its own predecessor.
  const kind = data.current.endsWith("-p") ? "preview" : "release";
  if (data.target !== kind) return null;
  if (typeof data.commit !== "string" || !/^[0-9a-f]{11,40}$/.test(data.commit) || data.commit.slice(0, 11) !== data.current.slice(9, 20)) return null;
  if (typeof data.updatedAt !== "string" || !/^\d{4}-\d\d-\d\dT/.test(data.updatedAt) || Number.isNaN(Date.parse(data.updatedAt))) return null;
  if (data.previous === data.current) return null;
  return { format: data.format, version: 1, current: data.current, previous: data.previous ?? null, commit: data.commit, target: kind, updatedAt: data.updatedAt };
}

/** The deploy manifest of a release, if it is one this host can serve: right format, and a list of script hashes. */
export function readManifest(text) {
  try {
    const m = JSON.parse(text);
    if (!m || m.format !== "im.university.release" || m.version !== 1 || !Array.isArray(m.scriptHashes)) return null;
    return m;
  } catch {
    return null;
  }
}

/** The inline-script hashes a deploy manifest names, or none if it cannot be read. */
export function scriptHashesOf(text) {
  try {
    const m = JSON.parse(text);
    return Array.isArray(m?.scriptHashes) ? m.scriptHashes.filter((h) => typeof h === "string" && HASH.test(h)) : [];
  } catch {
    return [];
  }
}

export const ROBOTS_DISALLOW_TEXT = "User-agent: *\nDisallow: /\n";
/**
 * R5-11: search engines are kept out unless the environment says exactly "allow". A typo, an empty value or anything
 * unexpected keeps them out. (A preview is kept out whatever this says: see index.js.)
 */
export const robotsDisallowed = (env) => env?.ROBOTS === "disallow";
