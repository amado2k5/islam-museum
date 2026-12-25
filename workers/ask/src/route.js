// Pure rules of the host ask.islam.museum: which R2 object answers a path, and with which headers. No I/O here.
//
// In the environment's bucket, under ask/ and nowhere else:
//   ask/channel.json                     the pointer: which release is live, and the one before it
//   ask/r/<release>/index.html, ar/index.html ..., 404.html, robots.txt, sitemap.xml, llms.txt
//   ask/r/<release>/app.js, engine/, i/  the page's own files and the index it searches
//   ask/r/<release>/deploy-manifest.json every file with its size; uploaded last
// A release folder is written once and never changed. Releasing and rolling back move only the pointer. The page names
// its files by release (/r/<release>/...), so a page opened before a release goes on reading the index it began with.
export const PREFIX = "ask/";
export const CHANNEL_KEY = `${PREFIX}channel.json`;
export const MANIFEST = "deploy-manifest.json";
export const CHANNEL_FORMAT = "im.ask.channel";
export const RELEASE_FORMAT = "im.ask.release";
/** The commit's date and the first eleven characters of its hash. */
export const RELEASE_ID = /^[0-9]{8}-[0-9a-f]{11}$/;
export const releaseKey = (release, path) => `${PREFIX}r/${release}/${path}`;

/** The page in the other six languages; English is the front page. */
export const TONGUES = ["ar", "ur", "fr", "es", "tr", "id"];
const PAGES = { "/": "index.html", ...Object.fromEntries(TONGUES.map((l) => [`/${l}/`, `${l}/index.html`])), "/robots.txt": "robots.txt", "/sitemap.xml": "sitemap.xml", "/llms.txt": "llms.txt" };
/** { type: "page", path } of the live release, { type: "move", to } for a language without its slash, { type: "file", key } of a named release, or channel, mcp, missing. */
export function resolve(pathname) {
  if (Object.hasOwn(PAGES, pathname)) return { type: "page", path: PAGES[pathname] };
  if (TONGUES.includes(pathname.slice(1))) return { type: "move", to: `${pathname}/` };
  if (pathname === "/en" || pathname === "/en/") return { type: "move", to: "/" };
  if (pathname === "/_channel") return { type: "channel" };
  if (pathname === "/mcp" || pathname === "/mcp/") return { type: "mcp" };
  if (pathname === "/embed") return { type: "embed" };
  const m = /^\/r\/([^/]+)\/([A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.[a-z0-9]+)$/.exec(pathname);
  if (m && pathname.length < 200 && RELEASE_ID.test(m[1]) && m[2] !== MANIFEST) return { type: "file", key: releaseKey(m[1], m[2]) };
  return { type: "missing" };
}

export const CONTENT_TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", json: "application/json; charset=utf-8", svg: "image/svg+xml", webp: "image/webp", png: "image/png", woff2: "font/woff2", txt: "text/plain; charset=utf-8", xml: "application/xml; charset=utf-8", bin: "application/octet-stream" };
export const contentType = (path) => CONTENT_TYPES[path.slice(path.lastIndexOf(".") + 1)] ?? "application/octet-stream";
export const IMMUTABLE = "public, max-age=31536000, immutable";

/** They belong to the host, so nothing uploaded can loosen them: no inline script or style, no other host asked for anything. */
export const securityHeaders = (noindex) => ({
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src https://islam.museum https://uat.islam.museum; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer", "x-content-type-options": "nosniff", "cross-origin-opener-policy": "same-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()", "x-robots-tag": noindex ? "noindex, nofollow" : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
});

/** The pointer, or null for anything that is not a well-formed one: a damaged file can never name an object. */
export function parseChannel(text) {
  let d; try { d = JSON.parse(text); } catch { return null; }
  if (d?.format !== CHANNEL_FORMAT || d.version !== 1 || typeof d.current !== "string" || !RELEASE_ID.test(d.current)) return null;
  if (d.previous !== null && (typeof d.previous !== "string" || !RELEASE_ID.test(d.previous) || d.previous === d.current)) return null;
  return { format: CHANNEL_FORMAT, version: 1, current: d.current, previous: d.previous, updatedAt: String(d.updatedAt ?? "") };
}
