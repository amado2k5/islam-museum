// Verifies a built release of DIVE before anything is published. It needs nothing installed (plain Node), so the
// deployment workflow can run it on a downloaded artifact without an install step.
// Usage: node games/dive/tools/check-release.mjs <release dir> [--expect-commit <sha>] [--allow-dirty]
//
// DIVE is not one of the games and is not in their release: it has its own (tools/build.ts), with this layout:
//   index.html, 404.html     the page, and the page for an address that is not there
//   assets/…                 every script and style, each named by the hash of its content
//   data/…                   the ocean compiled from the museum's records at the commit that was built
//   release.json             the manifest: commit, every file with its size and SHA-256
//
// It fails if: the manifest is missing or of another format; a listed file is missing, has another size or another
// SHA-256; a file is present that the manifest does not list; the page or the compiled ocean is missing; the ocean
// was compiled from another commit than the code; a media file or a source map is in the release (the media pack
// travels on its own); a page asks for anything from another origin, or carries an inline script or a style
// attribute (the host's content security policy refuses both); the release was built from uncommitted changes
// (--allow-dirty lets a developer check a local build, and a workflow never passes it).
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const dir = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !existsSync(join(dir, "release.json"))) {
  console.error("usage: node games/dive/tools/check-release.mjs <release dir>   (no release.json found)");
  process.exit(2);
}
const expectAt = process.argv.indexOf("--expect-commit");
const expectCommit = expectAt > 0 ? process.argv[expectAt + 1] : null;
const allowDirty = process.argv.includes("--allow-dirty");
const problems = [];
const manifest = JSON.parse(readFileSync(join(dir, "release.json"), "utf8"));
if (manifest.format !== "im.dive.release" || manifest.version !== 1) problems.push(`release.json is ${manifest.format} version ${manifest.version}, not im.dive.release version 1`);
if (expectCommit && manifest.commit !== expectCommit) problems.push(`the release was built from ${manifest.commit}, not from ${expectCommit}`);
if (manifest.dirty && !allowDirty) problems.push("the release was built from a tree with uncommitted changes");

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const onDisk = new Set(walk(dir).map((f) => relative(dir, f).split("\\").join("/")));
onDisk.delete("release.json");
let bytes = 0;
for (const f of manifest.files ?? []) {
  if (!onDisk.delete(f.path)) {
    problems.push(`${f.path} is in the manifest and not in the folder`);
    continue;
  }
  const body = readFileSync(join(dir, f.path));
  bytes += body.length;
  if (statSync(join(dir, f.path)).size !== f.bytes) problems.push(`${f.path} is ${body.length} bytes, the manifest says ${f.bytes}`);
  if (createHash("sha256").update(body).digest("hex") !== f.sha256) problems.push(`${f.path} does not match its SHA-256`);
  if (/\.(mp3|m4a|wav|ogg|flac|mp4|webm|mov|png|jpe?g|webp|gif|avif|glb|gltf|bin|ktx2)$/i.test(f.path)) problems.push(`${f.path} is media: a release holds code and the compiled records only`);
  if (/\.map$/.test(f.path)) problems.push(`${f.path} is a source map`);
  if (f.path.startsWith("media/")) problems.push(`${f.path} is under media/, which the host answers from the media pack and never from a release`);
}
for (const extra of onDisk) problems.push(`${extra} is in the folder and not in the manifest`);
if (bytes !== manifest.totalBytes) problems.push(`the files add up to ${bytes} bytes, the manifest says ${manifest.totalBytes}`);

const listed = new Set((manifest.files ?? []).map((f) => f.path));
for (const need of ["index.html", "404.html", "data/world.json", "data/index.json"]) if (!listed.has(need)) problems.push(`${need} is missing`);
if (listed.has("_headers")) problems.push("a release carries no headers file: the host decides the headers");
for (const page of ["index.html", "404.html"]) {
  if (!existsSync(join(dir, page))) continue;
  const html = readFileSync(join(dir, page), "utf8");
  for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    // The not-found page names the museum, which is where it sends a visitor; it loads nothing from there.
    // The page's own canonical address likewise names where it lives and loads nothing.
    if (/^(?:https?:)?\/\//.test(m[1]) && !(page === "404.html" && /^https:\/\/(uat\.)?islam\.museum\//.test(m[1])) && m[1] !== "https://dive.islam.museum/") problems.push(`${page} asks for ${m[1]} from another origin`);
  }
  if (/\sstyle="/.test(html)) problems.push(`${page} has a style attribute, which the content security policy refuses`);
  if (/<script(?![^>]*\bsrc=)/.test(html)) problems.push(`${page} has an inline script, which the content security policy refuses`);
}
// The ocean says which commit of the museum's records it was compiled from: it must be the commit of the code.
let ocean = null;
if (existsSync(join(dir, "data/world.json"))) {
  try {
    ocean = JSON.parse(readFileSync(join(dir, "data/world.json"), "utf8"));
  } catch {
    problems.push("data/world.json is not JSON");
  }
}
// (the compiler writes the first characters of the commit as `builtFrom`)
const oceanCommit = ocean?.builtFrom ?? null;
if (ocean && ocean.format !== "im.dive.world") problems.push(`data/world.json is ${ocean.format}, not im.dive.world`);
if (ocean && (typeof oceanCommit !== "string" || oceanCommit.length < 7)) problems.push("data/world.json does not say which commit it was compiled from");
else if (ocean && !String(manifest.commit).startsWith(oceanCommit) && !allowDirty) problems.push(`the ocean was compiled from ${oceanCommit}, the code was built from ${manifest.commit}`);

const mb = (n) => (n / 1048576).toFixed(2);
const data = (manifest.files ?? []).filter((f) => f.path.startsWith("data/"));
console.log(`DIVE release ${String(manifest.commit).slice(0, 11)} of ${manifest.commitDate}: ${manifest.files?.length ?? 0} files, ${mb(bytes)} MB (the compiled ocean: ${data.length} files, ${mb(data.reduce((n, f) => n + f.bytes, 0))} MB)`);
if (problems.length) {
  for (const p of problems) console.error(`PROBLEM  ${p}`);
  console.error(`${problems.length} problem${problems.length === 1 ? "" : "s"}: do not publish this release`);
  process.exit(1);
}
console.log("the release matches its manifest");
