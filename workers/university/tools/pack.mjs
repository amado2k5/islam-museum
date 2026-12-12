// Packs a built site of the open-learning programme (university/dist from `npm run build`, or university/release from
// `npm run build -- --target release`) into a deployable release: a copy of the site without the build's own headers
// file (on this host the Worker decides the headers), plus deploy-manifest.json, which lists every file with its size
// and SHA-256, the commit it was built from, the kind of build (release or preview), and the SHA-256 of every inline
// script the pages carry (the Worker allows those scripts, and no other inline script, in its content security policy).
//
//   node workers/university/tools/pack.mjs <built dir> <out dir> --target <release|preview> [--allow-dirty]
//
// It needs plain Node and git. It writes only to <out dir>, which must not exist yet. It changes nothing in the build.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST } from "../src/route.js";

export const FORMAT = "im.university.release";
/** Files of the build that are not part of a deployed release. */
export const LEFT_OUT = new Set(["_headers", "_redirects"]);

/** The inline scripts a page runs: <script> elements with no src whose type is a script type. */
export function inlineScripts(html) {
  const out = [];
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] ?? "";
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) ?? [])[1]?.toLowerCase() ?? "";
    // Data blocks (JSON, JSON-LD) are never run, so they need no permission.
    if (type && type !== "module" && type !== "text/javascript" && type !== "application/javascript") continue;
    out.push(m[2]);
  }
  return out;
}
export const scriptHash = (text) => `sha256-${createHash("sha256").update(text, "utf8").digest("base64")}`;

/**
 * R5-16: every file of the built site, refusing anything that could bring in bytes from outside it: a symbolic link
 * or junction (to a file or a folder), a hard link, a device, a pipe or a socket. Only plain folders and plain files
 * with one name are packed.
 */
export function walk(d) {
  return readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = join(d, e.name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) throw new Error(`${p} is a link: a release is packed from plain files only`);
    if (st.isDirectory()) return walk(p);
    if (!st.isFile()) throw new Error(`${p} is not a plain file`);
    if (st.nlink > 1) throw new Error(`${p} has more than one name (a hard link): a release is packed from plain files only`);
    return [p];
  });
}

/** The release id: the commit's date and the first eleven characters of its hash, with -p for a preview. */
export function releaseIdOf(manifest) {
  const date = String(manifest?.commitDate ?? "").slice(0, 10).replaceAll("-", "");
  return `${date}-${String(manifest?.commit ?? "").slice(0, 11)}${manifest?.target === "preview" ? "-p" : ""}`;
}

export function pack(builtDir, outDir, { target, commit, commitDate, dirty }) {
  if (target !== "release" && target !== "preview") throw new Error(`--target must be release or preview, not "${target}"`);
  // R6-11 (sixth review): the folder packed must itself be a plain folder reached by its own path, not a link or a
  // junction to one, and no folder above it may be a link either: the files packed are the files named.
  const root = resolve(builtDir);
  if (existsSync(root) && (lstatSync(root).isSymbolicLink() || !lstatSync(root).isDirectory())) throw new Error(`${builtDir} is a link or not a folder: a release is packed from a plain folder`);
  if (existsSync(root) && realpathSync.native(root).toLowerCase() !== root.toLowerCase()) throw new Error(`${builtDir} is reached through a link or junction (it is really ${realpathSync.native(root)})`);
  if (!existsSync(join(builtDir, "index.html"))) throw new Error(`${builtDir} has no index.html: build the site first`);
  if (existsSync(outDir)) throw new Error(`${outDir} already exists: a release is packed into a new folder`);
  const built = JSON.parse(readFileSync(join(builtDir, "release.json"), "utf8"));
  if (built.target !== target) throw new Error(`the build in ${builtDir} is a ${built.target} build, not a ${target} build`);
  const files = [];
  const hashes = new Set();
  for (const abs of walk(builtDir).sort()) {
    const path = relative(builtDir, abs).split("\\").join("/");
    if (LEFT_OUT.has(path)) continue;
    if (path === MANIFEST) throw new Error(`the build already has a ${MANIFEST}`);
    const bytes = readFileSync(abs);
    if (path.endsWith(".html")) for (const s of inlineScripts(bytes.toString("utf8"))) hashes.add(scriptHash(s));
    mkdirSync(dirname(join(outDir, path)), { recursive: true });
    // The bytes written are the bytes hashed: the file is read once.
    writeFileSync(join(outDir, path), bytes, { flag: "wx" });
    files.push({ path, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") });
  }
  const manifest = {
    format: FORMAT,
    version: 1,
    target,
    commit,
    commitDate,
    dirty,
    builtAt: built.built ?? null,
    pages: files.filter((f) => f.path.endsWith(".html")).length,
    totalBytes: files.reduce((n, f) => n + f.bytes, 0),
    scriptHashes: [...hashes].sort(),
    files,
  };
  writeFileSync(join(outDir, MANIFEST), `${JSON.stringify(manifest, null, 1)}\n`);
  return manifest;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [builtDir, outDir] = process.argv.slice(2).filter((a, i, all) => !a.startsWith("--") && !(all[i - 1] ?? "").startsWith("--target"));
  const at = process.argv.indexOf("--target");
  const target = at > 0 ? process.argv[at + 1] : undefined;
  if (!builtDir || !outDir || !target) {
    console.error("usage: node workers/university/tools/pack.mjs <built dir> <out dir> --target <release|preview> [--allow-dirty]");
    process.exit(2);
  }
  try {
    const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
    const commit = git("rev-parse", "HEAD");
    const commitDate = git("show", "-s", "--format=%cI", "HEAD");
    const dirty = git("status", "--porcelain", "--", "university", "workers/university") !== "";
    if (dirty && !process.argv.includes("--allow-dirty")) throw new Error("university/ or workers/university/ has uncommitted changes: a release is packed from a commit");
    const m = pack(resolve(builtDir), resolve(outDir), { target, commit, commitDate, dirty });
    console.log(`packed ${m.target} ${releaseIdOf(m)}: ${m.files.length} files (${m.pages} pages), ${(m.totalBytes / 1048576).toFixed(2)} MB, ${m.scriptHashes.length} inline scripts`);
  } catch (e) {
    console.error(`::error::${e.message}`);
    process.exit(1);
  }
}
