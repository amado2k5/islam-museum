#!/usr/bin/env node
// A local server for a built tree, for manual checks and browser tests. It answers the way the
// production host is meant to: "/" redirects to "/en/", unknown paths get the 404 page with
// status 404, and the same security headers are sent, so a content-policy mistake shows up here.
//   node tools/serve.mjs [--dir dist/preview] [--port 4321]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, normalize, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCHOOL = join(fileURLToPath(import.meta.url), "..", "..");
export const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".vtt": "text/vtt; charset=utf-8" };
export const SECURITY_HEADERS = {
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()",
  "cross-origin-opener-policy": "same-origin",
};

export function serve({ dir = join(SCHOOL, "dist", "preview"), port = 4321, quiet = false } = {}) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const send = (status, body, headers = {}) => { res.writeHead(status, { ...SECURITY_HEADERS, "cache-control": "no-store", ...headers }); res.end(req.method === "HEAD" ? undefined : body); };
    if (req.method !== "GET" && req.method !== "HEAD") return send(405, "Method not allowed\n", { allow: "GET, HEAD", "content-type": TYPES[".txt"] });
    if (url.pathname === "/") return send(308, "", { location: "/en/" });
    let path; try { path = normalize(decodeURIComponent(url.pathname)); } catch { return send(400, "Bad request\n", { "content-type": TYPES[".txt"] }); }
    if (path.includes("..")) return send(400, "Bad request\n", { "content-type": TYPES[".txt"] });
    let file = join(dir, path);
    try {
      const st = await stat(file);
      if (st.isDirectory()) { if (!url.pathname.endsWith("/")) return send(308, "", { location: `${url.pathname}/${url.search}` }); file = join(file, "index.html"); }
      const body = await readFile(file);
      const type = TYPES[extname(file)] ?? "application/octet-stream";
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
      if (range && (range[1] || range[2])) {
        const from = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
        const to = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
        if (from > to || from >= body.length) return send(416, "", { "content-range": `bytes */${body.length}` });
        return send(206, body.subarray(from, to + 1), { "content-type": type, "accept-ranges": "bytes", "content-range": `bytes ${from}-${to}/${body.length}` });
      }
      return send(200, body, { "content-type": type, "accept-ranges": "bytes" });
    } catch {
      try { return send(404, await readFile(join(dir, "404.html")), { "content-type": TYPES[".html"] }); } catch { return send(404, "Not found\n", { "content-type": TYPES[".txt"] }); }
    }
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => { if (!quiet) console.log(`School preview: http://localhost:${/** @type {import("node:net").AddressInfo} */ (server.address()).port}/`); resolve(server); }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arg = (name, d) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : d; };
  await serve({ dir: resolve(SCHOOL, arg("dir", "dist/preview")), port: Number(arg("port", process.env.PORT ?? 4321)) });
}
