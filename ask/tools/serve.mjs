// The site on this computer, answered by the very Worker that will answer it online, over a folder instead of a bucket:
//   npm --prefix ask run serve        http://localhost:4871/   and the MCP server at /mcp
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import worker from "../../workers/ask/src/index.js";
import { CHANNEL_FORMAT, CHANNEL_KEY, PREFIX } from "../../workers/ask/src/route.js";
import { buildSite } from "./site.mjs";

/** A bucket made of one release folder. */
export function folderBucket(dir, release) {
  const object = (b, tag) => ({ body: new Blob([b]).stream(), httpEtag: `"${tag}"`, text: async () => b.toString("utf8"), json: async () => JSON.parse(b.toString("utf8")), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) });
  return { async get(key) {
    if (key === CHANNEL_KEY) return object(Buffer.from(JSON.stringify({ format: CHANNEL_FORMAT, version: 1, current: release, previous: null, updatedAt: "2026-12-21T00:00:00Z" })), "channel");
    const p = `${PREFIX}r/${release}/`; if (!key.startsWith(p)) return null;
    const f = join(dir, key.slice(p.length)); return existsSync(f) && statSync(f).isFile() ? object(readFileSync(f), `${statSync(f).size}-${Math.round(statSync(f).mtimeMs)}`) : null;
  } };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { out, release } = buildSite({ out: join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "local"), release: "20260101-00000000000", link: true }), env = { ASK_BUCKET: folderBucket(out, release), ROBOTS: "noindex" };
  const port = Number(process.env.PORT ?? 4871);
  createServer(async (q, s) => {
    const r = await worker.fetch(new Request(`http://localhost:${port}${q.url}`, { method: q.method, headers: q.headers, ...(q.method === "POST" ? { body: Readable.toWeb(q), duplex: "half" } : {}) }), env, { waitUntil() {} });
    s.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(r.headers.has("content-security-policy") ? { "content-security-policy": r.headers.get("content-security-policy").replace("frame-src ", "frame-src http://localhost:4321 ") } : {}), ...(q.url.startsWith("/r/") ? { "cache-control": "no-cache" } : {}) }); if (r.body) Readable.fromWeb(r.body).pipe(s); else s.end();
  }).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}/`));
}
