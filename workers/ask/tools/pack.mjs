// Writes and checks a release's deploy manifest: every file with its size, and one digest over all their contents.
//   node workers/ask/tools/pack.mjs <dir> --release <id>      writes <dir>/deploy-manifest.json
//   node workers/ask/tools/pack.mjs <dir> --check             exits 1 if a file is missing, added or changed
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST, RELEASE_FORMAT, RELEASE_ID, TONGUES, resolve as route } from "../src/route.js";

const PAGE = /^(?:(?:[a-z]{2}\/)?index|404)\.html$/;
const NEEDED = ["index.html", "404.html", "robots.txt", "sitemap.xml", "llms.txt", "app.js", "style.css", "engine/engine.js", "i/index.json", "i/centres.bin", ...TONGUES.flatMap((l) => [`${l}/index.html`, `text/${l}.js`, `engine/lang/${l}.js`, `i/${l}/index.json`, `i/${l}/centres.bin`])];
export function describe(dir) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => !e.isDirectory()).map((e) => { if (!e.isFile()) throw new Error(`${e.name} is not a plain file`); return relative(dir, join(e.parentPath, e.name)).split(sep).join("/"); }).filter((p) => p !== MANIFEST).sort();
  const all = createHash("sha256"); let bytes = 0;
  const list = files.map((path) => { const b = readFileSync(join(dir, path)); bytes += b.length; all.update(`${path}\0${createHash("sha256").update(b).digest("hex")}\n`); return [path, b.length]; });
  return { files: list, bytes, digest: all.digest("hex") };
}
export function problems(dir) {
  let m; try { m = JSON.parse(readFileSync(join(dir, MANIFEST), "utf8")); } catch { return { manifest: null, list: [`${MANIFEST} is missing or is not JSON`] }; }
  const list = [], d = describe(dir), have = new Set(d.files.map((f) => f[0]));
  if (m.format !== RELEASE_FORMAT || !RELEASE_ID.test(m.release ?? "")) list.push("the manifest is not one of this site's");
  if (m.digest !== d.digest) list.push("the files are not the ones the manifest describes");
  for (const n of NEEDED) if (!have.has(n)) list.push(`${n} is missing`);
  for (const [p] of d.files) if (!PAGE.test(p) && route(`/r/${m.release}/${p}`).type !== "file") list.push(`${p}: the host would never serve this name`);
  for (const p of [...have].filter((p) => PAGE.test(p) && p !== "404.html")) { const page = readFileSync(join(dir, p), "utf8"); if (!page.includes(`/r/${m.release}/app.js`)) list.push(`${p} names another release's files`); if (/<script(?![^>]*\bsrc=)|<style|\sstyle="|\son[a-z]+="/i.test(page)) list.push(`${p} has an inline script or style, which the host's policy blocks`); }
  return { manifest: m, list };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [dir, flag, id] = process.argv.slice(2);
  if (flag === "--release" && RELEASE_ID.test(id ?? "")) writeFileSync(join(dir, MANIFEST), JSON.stringify({ format: RELEASE_FORMAT, version: 1, release: id, ...describe(dir) }));
  else if (flag !== "--check") { console.error("usage: pack.mjs <dir> --release <id> | --check"); process.exit(2); }
  const { manifest, list } = problems(dir);
  for (const p of list) console.error(`::error::${p}`); if (list.length) process.exit(1);
  console.log(`release ${manifest.release}: ${manifest.files.length} files, ${(manifest.bytes / 1e6).toFixed(0)} MB, digest ${manifest.digest.slice(0, 16)}`);
}
