// Verifies a packed release of the open-learning programme before anything is published, and again after it has been
// read back from the bucket. Plain Node, no install, so the deploy workflow runs it on a downloaded artifact.
//
//   node workers/university/tools/check-release.mjs <release dir> [--expect-commit <sha>] [--expect-target <release|preview>] [--allow-dirty] [--expect-trust <sha256>]
//
// It fails if: the manifest is missing or of another format; a listed file is missing or has another size or SHA-256;
// a file is present that the manifest does not list; the root page, the 404 page or a language's home page is missing;
// a headers file or a source map is in the release; a page loads a script, stylesheet, font or picture from another
// origin, carries an event-handler attribute, or runs an inline script the manifest does not name; a page says it is
// of another kind of build than the manifest; a preview page lacks its noindex tag; the release was built from another
// commit, or from uncommitted changes.
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST, RELEASE_ID } from "../src/route.js";
import { FORMAT, inlineScripts, releaseIdOf, scriptHash } from "./pack.mjs";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
/** R5-16: the checker refuses a link or a non-plain file anywhere in the release folder. */
const linkProblems = (dir) => {
  const out = [];
  const visit = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      const st = lstatSync(p);
      const rel = relative(dir, p).split("\\").join("/");
      if (st.isSymbolicLink()) out.push(`${rel} is a link`);
      else if (st.isDirectory()) visit(p);
      else if (!st.isFile()) out.push(`${rel} is not a plain file`);
      else if (st.nlink > 1) out.push(`${rel} has more than one name (a hard link)`);
    }
  };
  visit(dir);
  return out;
};

/** Returns { manifest, problems }. */
export function checkRelease(dir, { expectCommit = null, expectTarget = null, allowDirty = false, expectTrust = null } = {}) {
  const problems = [];
  if (!existsSync(join(dir, MANIFEST))) return { manifest: null, problems: [`${MANIFEST} is missing: pack the build first (workers/university/tools/pack.mjs)`] };
  const manifest = JSON.parse(readFileSync(join(dir, MANIFEST), "utf8"));
  if (manifest.format !== FORMAT || manifest.version !== 1) problems.push(`${MANIFEST} is ${manifest.format} version ${manifest.version}, not ${FORMAT} version 1`);
  if (manifest.target !== "release" && manifest.target !== "preview") problems.push(`the manifest's target is "${manifest.target}"`);
  if (expectTarget && manifest.target !== expectTarget) problems.push(`this is a ${manifest.target} build, not a ${expectTarget} build`);
  if (expectCommit && manifest.commit !== expectCommit) problems.push(`the release was built from ${manifest.commit}, not from ${expectCommit}`);
  if (manifest.dirty && !allowDirty) problems.push("the release was built from a tree with uncommitted changes");
  if (!RELEASE_ID.test(releaseIdOf(manifest))) problems.push(`the manifest gives no usable commit and date (release id "${releaseIdOf(manifest)}")`);

  const links = linkProblems(dir);
  if (links.length) return { manifest, problems: [...problems, ...links] };
  const onDisk = new Set(walk(dir).map((f) => relative(dir, f).split("\\").join("/")));
  onDisk.delete(MANIFEST);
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
    if (/\.map$/.test(f.path)) problems.push(`${f.path} is a source map`);
    // The host decides a file's type from its name, and the publisher uploads by kind of file.
    if (!/\/?[^/]+\.[A-Za-z0-9]+$/.test(f.path)) problems.push(`${f.path} has no file extension`);
    if (f.path === "_headers" || f.path === "_redirects") problems.push(`${f.path}: a release carries no headers or redirects file, the host decides them`);
  }
  for (const extra of onDisk) problems.push(`${extra} is in the folder and not in the manifest`);
  if (bytes !== manifest.totalBytes) problems.push(`the files add up to ${bytes} bytes, the manifest says ${manifest.totalBytes}`);

  const listed = new Set((manifest.files ?? []).map((f) => f.path));
  for (const need of ["index.html", "404.html", ...LANGS.map((l) => `${l}/index.html`)]) if (!listed.has(need)) problems.push(`${need} is missing`);
  const allowed = new Set(Array.isArray(manifest.scriptHashes) ? manifest.scriptHashes : []);
  const used = new Set();
  let pages = 0;
  for (const path of listed) {
    if (!path.endsWith(".html") || !existsSync(join(dir, path))) continue;
    pages += 1;
    const html = readFileSync(join(dir, path), "utf8");
    // What a page loads (not where its links go): scripts, stylesheets, icons, pictures, frames.
    for (const m of html.matchAll(/<(script|link|img|source|iframe|embed|object)\b[^>]*?\b(src|href|srcset|data)\s*=\s*"([^"]*)"/gi)) {
      const tag = m[1].toLowerCase();
      // <link rel="canonical"> and <link rel="alternate"> name addresses; they load nothing.
      if (tag === "link" && /\brel\s*=\s*"(canonical|alternate)"/i.test(m[0])) continue;
      if (/^(?:[a-z]+:)?\/\//i.test(m[3])) problems.push(`${path} loads ${m[3]} from another origin`);
    }
    if (/<(iframe|embed|object)\b/i.test(html)) problems.push(`${path} embeds a frame or object`);
    if (/\son[a-z]+\s*=\s*["']/i.test(html.replace(/<script[\s\S]*?<\/script>/gi, ""))) problems.push(`${path} has an event-handler attribute, which the content security policy refuses`);
    for (const s of inlineScripts(html)) {
      const h = scriptHash(s);
      used.add(h);
      if (!allowed.has(h)) problems.push(`${path} runs an inline script the manifest does not name (${h.slice(0, 20)}…)`);
    }
    const kind = (html.match(/<html[^>]*\bdata-target="([a-z]+)"/) ?? [])[1];
    // R5-03: every page must say which kind of build it is; a page that says nothing is not accepted.
    if (!kind) problems.push(`${path} does not say which kind of build it is (no data-target on <html>)`);
    else if (kind !== manifest.target) problems.push(`${path} says it is a ${kind} build, the manifest says ${manifest.target}`);
    if (manifest.target === "preview" && path !== "404.html" && !/<meta name="robots" content="noindex/.test(html)) problems.push(`${path} is a preview page without its noindex tag`);
  }
  for (const h of allowed) if (!used.has(h)) problems.push(`the manifest allows an inline script no page runs (${h.slice(0, 20)}…)`);
  if (pages !== manifest.pages) problems.push(`the release has ${pages} pages, the manifest says ${manifest.pages}`);
  problems.push(...kindProblems(dir, manifest, listed, { expectTrust }));
  return { manifest, problems };
}

/**
 * R5-03. What separates a release from a preview beyond its label. A release must carry the build's
 * release-manifest.json (written only by `npm run build -- --target release`, after the approval gate and the leak
 * scan): it names the trust root, the approved units and the SHA-256 of every file it shipped, and every packed file
 * must be one of them. A preview must carry its warning file and no release manifest.
 *
 * This is a consistency check, not proof of approval: someone who can run code in this repository can write a
 * release-manifest.json too. The proof the fourth and fifth reviews ask for (R4-11) is a verifier the authors cannot
 * change; until it exists, `expectTrust` (the founder's pin, OIE_TRUST_SHA256) at least ties the release to the trust
 * root the founder holds.
 */
export function kindProblems(dir, manifest, listed, { expectTrust = null } = {}) {
  const out = [];
  const HEX64 = /^[0-9a-f]{64}$/;
  if (manifest.target === "preview") {
    if (!listed.has("PREVIEW-NOT-FOR-RELEASE.txt")) out.push("a preview must carry PREVIEW-NOT-FOR-RELEASE.txt");
    if (listed.has("release-manifest.json")) out.push("a preview carries a release-manifest.json");
    return out;
  }
  if (manifest.target !== "release") return out;
  if (listed.has("PREVIEW-NOT-FOR-RELEASE.txt")) out.push("a release carries the preview warning file");
  if (!listed.has("release-manifest.json")) return [...out, "a release must carry the build's release-manifest.json (the approved units and the hash of every file); this one has none"];
  let rm;
  try {
    rm = JSON.parse(readFileSync(join(dir, "release-manifest.json"), "utf8"));
  } catch {
    return [...out, "release-manifest.json cannot be read"];
  }
  if (!rm || typeof rm !== "object" || Array.isArray(rm)) return [...out, "release-manifest.json is not an object"];
  // A release made only of courses released on the AI sign-off (founder's decision of 10 December 2026, university
  // docs/decisions.md decision 11) names no trust root: every one of its units must be listed in ai_release.units.
  // Any unit approved by the signed registry still needs the trust root and, when given, the founder's pin.
  const ai = rm.ai_release && typeof rm.ai_release === "object" && Array.isArray(rm.ai_release.units) ? new Set(rm.ai_release.units) : new Set();
  if (rm.ai_release && (rm.ai_release.human_review !== "none" || !Array.isArray(rm.ai_release.units))) out.push("release-manifest.json has an ai_release record that does not say human_review none or list its units");
  const aiOnly = rm.trust_sha256 === null && Array.isArray(rm.units) && rm.units.length > 0 && rm.units.every((u) => ai.has(u));
  if (aiOnly) { /* no trust root: nothing in this release rests on the signed registry */ }
  else if (typeof rm.trust_sha256 !== "string" || !HEX64.test(rm.trust_sha256)) out.push(rm.trust_sha256 === null ? "release-manifest.json names no trust root, but not every unit is an AI release" : "release-manifest.json names no trust root (trust_sha256)");
  else if (expectTrust && rm.trust_sha256 !== expectTrust) out.push(`release-manifest.json was built under trust root ${rm.trust_sha256.slice(0, 12)}…, not the pinned ${String(expectTrust).slice(0, 12)}…`);
  if (typeof rm.registry_sha256 !== "string" || !HEX64.test(rm.registry_sha256)) out.push("release-manifest.json names no approvals registry (registry_sha256)");
  if (!Array.isArray(rm.units) || rm.units.length === 0 || rm.units.some((u) => typeof u !== "string")) out.push("release-manifest.json lists no approved units");
  if (rm.commit !== manifest.commit) out.push(`release-manifest.json was built from ${rm.commit}, the pack says ${manifest.commit}`);
  if (rm.working_tree_clean !== true) out.push("release-manifest.json says the build's working tree was not clean");
  const shipped = rm.files && typeof rm.files === "object" && !Array.isArray(rm.files) ? rm.files : null;
  if (!shipped) return [...out, "release-manifest.json lists no files"];
  const packed = new Map((manifest.files ?? []).map((f) => [f.path, f.sha256]));
  for (const [path, sha] of packed) {
    if (path === "release-manifest.json") continue;
    if (!(path in shipped)) out.push(`${path} is in the release but not among the files the release build wrote`);
    else if (shipped[path] !== sha) out.push(`${path} is not the file the release build wrote`);
  }
  for (const path of Object.keys(shipped)) if (!packed.has(path) && path !== "_headers" && path !== "_redirects") out.push(`${path} was written by the release build and is missing from the release`);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const arg = (name) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > 0 ? process.argv[i + 1] : null;
  };
  const dir = process.argv[2] && !process.argv[2].startsWith("--") ? resolve(process.argv[2]) : null;
  if (!dir) {
    console.error("usage: node workers/university/tools/check-release.mjs <release dir> [--expect-commit <sha>] [--expect-target <release|preview>] [--allow-dirty] [--expect-trust <sha256>]");
    process.exit(2);
  }
  const { manifest, problems } = checkRelease(dir, { expectCommit: arg("expect-commit"), expectTarget: arg("expect-target"), allowDirty: process.argv.includes("--allow-dirty"), expectTrust: arg("expect-trust") });
  if (manifest) console.log(`Open Islamic Education ${manifest.target} ${releaseIdOf(manifest)}: ${manifest.files?.length ?? 0} files, ${manifest.pages} pages, ${((manifest.totalBytes ?? 0) / 1048576).toFixed(2)} MB`);
  if (problems.length) {
    for (const p of problems.slice(0, 50)) console.error(`PROBLEM  ${p}`);
    if (problems.length > 50) console.error(`… and ${problems.length - 50} more`);
    console.error(`${problems.length} problem${problems.length === 1 ? "" : "s"}: do not publish this release`);
    process.exit(1);
  }
  console.log("the release matches its manifest");
}
