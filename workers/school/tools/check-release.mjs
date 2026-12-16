// Verifies a packed release of the school before anything is published, and again after it has been read back from
// the bucket. Plain Node, no install, so the deploy workflow runs it on a downloaded artifact.
//
//   node workers/school/tools/check-release.mjs <release dir> [--expect-commit <sha>] [--expect-target <preview|release>] [--allow-dirty]
//
// The checks run in a fixed order, one class of failure after another, and stop at the first class that fails, so
// the message names one thing to fix rather than its many consequences:
//   manifest        deploy-manifest.json is there, is the school's, and its own digest and release id hold
//   target          the kind of build is preview or release, and the one expected
//   commit          it was built from the expected commit, and from a clean tree
//   links           no link, hard link or special file is in the folder
//   missing files   every file the manifest lists is in the folder
//   extra files     no file is in the folder that the manifest does not list
//   changed files   every file has the size, the SHA-256 and the type the manifest says
//   required files  404 page, robots.txt, llms.txt, offline manifest, build.json; build.json agrees with the manifest
//   offline pack    every file the offline manifest offers is packed, with the same size and SHA-256
//   sitemap         every sitemap address is on https://school.islam.museum and is a packed page meant for indexing
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST, PRODUCT, RELEASE_FORMAT, RELEASE_ID, contentType } from "../src/route.js";
import { PRODUCTION_HOST } from "./environment.mjs";
import { ORIGIN, REQUIRED, fileOfPage, releaseDigest, releaseIdOf } from "./pack.mjs";

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const SAFE_PATH = /^(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

/** Every entry of the folder: plain files by relative path, and anything that is not a plain file as a problem. */
function survey(dir) {
  const files = [];
  const links = [];
  const visit = (d) => {
    for (const e of readdirSync(d).sort()) {
      const p = join(d, e);
      const rel = relative(dir, p).split(sep).join("/");
      const st = lstatSync(p);
      if (st.isSymbolicLink()) links.push(`${rel} is a link`);
      else if (st.isDirectory()) visit(p);
      else if (!st.isFile()) links.push(`${rel} is not a plain file`);
      else if (st.nlink > 1) links.push(`${rel} has more than one name (a hard link)`);
      else files.push(rel);
    }
  };
  visit(dir);
  return { files, links };
}

const locs = (xml) => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'"));

/** Returns { manifest, failed, problems }: `failed` names the first class of failure, or is null when all is well. */
export function checkRelease(dir, { expectCommit = null, expectTarget = null, allowDirty = false } = {}) {
  let manifest = null;
  const stop = (failed, problems) => ({ manifest, failed, problems });

  // manifest
  if (!existsSync(join(dir, MANIFEST))) return stop("manifest", [`${MANIFEST} is missing: pack the build first (workers/school/tools/pack.mjs)`]);
  try {
    manifest = JSON.parse(readFileSync(join(dir, MANIFEST), "utf8"));
  } catch {
    return stop("manifest", [`${MANIFEST} cannot be read`]);
  }
  let problems = [];
  if (!manifest || typeof manifest !== "object" || manifest.format !== RELEASE_FORMAT || manifest.version !== 1) problems.push(`${MANIFEST} is ${manifest?.format} version ${manifest?.version}, not ${RELEASE_FORMAT} version 1`);
  if (manifest?.product !== PRODUCT) problems.push(`this is a release of the product "${manifest?.product}", not of ${PRODUCT}`);
  if (manifest?.host !== PRODUCTION_HOST) problems.push(`the release is for the host "${manifest?.host}", not ${PRODUCTION_HOST}`);
  const listed = Array.isArray(manifest?.files) ? manifest.files : null;
  if (!listed?.length) problems.push(`${MANIFEST} lists no files`);
  else {
    for (const f of listed) if (typeof f?.path !== "string" || !SAFE_PATH.test(f.path)) problems.push(`${MANIFEST} lists "${f?.path}", which is not a path inside a release`);
    if (new Set(listed.map((f) => f?.path)).size !== listed.length) problems.push(`${MANIFEST} lists a file twice`);
  }
  if (!problems.length && manifest.digest !== releaseDigest(manifest)) problems.push(`${MANIFEST} does not match its own digest: it was changed after packing`);
  if (!RELEASE_ID.test(releaseIdOf(manifest))) problems.push(`the manifest gives no usable commit and date (release id "${releaseIdOf(manifest)}")`);
  if (problems.length) return stop("manifest", problems);

  // target
  if (manifest.target !== "release" && manifest.target !== "preview") problems.push(`the manifest's target is "${manifest.target}": only preview and release are ever deployed`);
  else if (expectTarget && manifest.target !== expectTarget) problems.push(`this is a ${manifest.target} build, not a ${expectTarget} build`);
  if (problems.length) return stop("target", problems);

  // commit
  if (expectCommit && manifest.commit !== expectCommit) problems.push(`the release was built from ${manifest.commit}, not from ${expectCommit}`);
  if (manifest.dirty && !allowDirty) problems.push("the release was built from a tree with uncommitted changes");
  if (problems.length) return stop("commit", problems);

  // links
  const found = survey(dir);
  if (found.links.length) return stop("links", found.links);

  // missing files, extra files
  const onDisk = new Set(found.files);
  onDisk.delete(MANIFEST);
  for (const f of listed) if (!onDisk.has(f.path)) problems.push(`${f.path} is in the manifest and not in the folder`);
  if (problems.length) return stop("missing files", problems);
  const known = new Set(listed.map((f) => f.path));
  for (const path of onDisk) if (!known.has(path)) problems.push(`${path} is in the folder and not in the manifest`);
  if (problems.length) return stop("extra files", problems);

  // changed files
  const bodies = new Map();
  let total = 0;
  for (const f of listed) {
    const body = readFileSync(join(dir, f.path));
    bodies.set(f.path, body);
    total += body.length;
    if (body.length !== f.bytes) problems.push(`${f.path} is ${body.length} bytes, the manifest says ${f.bytes}`);
    else if (sha256(body) !== f.sha256) problems.push(`${f.path} does not match its SHA-256`);
    // The host decides a file's type from its name; a manifest that says otherwise describes another host.
    if (f.type !== contentType(f.path)) problems.push(`${f.path} is listed as ${f.type}, the host serves it as ${contentType(f.path)}`);
  }
  if (!problems.length && total !== manifest.totalBytes) problems.push(`the files add up to ${total} bytes, the manifest says ${manifest.totalBytes}`);
  if (!problems.length && listed.filter((f) => f.path.endsWith(".html")).length !== manifest.pages) problems.push(`the release has ${listed.filter((f) => f.path.endsWith(".html")).length} pages, the manifest says ${manifest.pages}`);
  if (problems.length) return stop("changed files", problems);

  // required files
  for (const need of REQUIRED) if (!known.has(need)) problems.push(`${need} is missing`);
  if (problems.length) return stop("required files", problems);
  let built = null;
  try {
    built = JSON.parse(bodies.get("build.json").toString("utf8"));
  } catch {
    return stop("required files", ["build.json cannot be read"]);
  }
  for (const [key, want] of [["product", PRODUCT], ["host", PRODUCTION_HOST], ["target", manifest.target], ["commit", manifest.commit]]) if (built?.[key] !== want) problems.push(`build.json says ${key} "${built?.[key]}", the manifest says "${want}"`);
  if (problems.length) return stop("required files", problems);

  // offline pack
  let offline = null;
  try {
    offline = JSON.parse(bodies.get("offline/manifest.json").toString("utf8"));
  } catch {
    return stop("offline pack", ["offline/manifest.json cannot be read"]);
  }
  const packed = new Map(listed.map((f) => [f.path, f]));
  if (!Array.isArray(offline?.files) || !offline.files.length) problems.push("offline/manifest.json offers no files");
  else {
    for (const f of offline.files) {
      const there = typeof f?.path === "string" && f.path.startsWith("/") ? packed.get(fileOfPage(f.path)) : null;
      if (!there) problems.push(`the offline pack offers ${f?.path}, which is not in the release`);
      else if (there.bytes !== f.bytes || there.sha256 !== f.sha256) problems.push(`the offline pack describes ${f.path} with another size or SHA-256 than the file in the release: a browser would refuse it`);
    }
  }
  if (problems.length) return stop("offline pack", problems);

  // sitemap
  const sitemapFiles = listed.map((f) => f.path).filter((p) => p === "sitemap.txt" || p === "sitemap.xml" || /^sitemaps\/[^/]+\.xml$/.test(p));
  const indexable = new Set(listed.filter((f) => f.index === true).map((f) => f.path));
  if (manifest.target === "release" && !known.has("sitemap.xml")) problems.push("a release must carry sitemap.xml");
  const named = new Set();
  for (const path of sitemapFiles) {
    const text = bodies.get(path).toString("utf8");
    const addresses = path.endsWith(".txt") ? text.split("\n").map((l) => l.trim()).filter(Boolean) : locs(text);
    for (const address of addresses) {
      if (!address.startsWith(`${ORIGIN}/`)) {
        problems.push(`${path} names ${address}, which is not on ${ORIGIN}`);
        continue;
      }
      const file = fileOfPage(address.slice(ORIGIN.length));
      // A sitemap index names other sitemaps; they must be in the release too.
      if (/^sitemaps?[./]/.test(file) && /\.xml$/.test(file)) {
        if (!known.has(file)) problems.push(`${path} names the sitemap ${address}, which is not in the release`);
        continue;
      }
      named.add(file);
      if (!file.endsWith(".html") || !known.has(file)) problems.push(`${path} names ${address}, which is not a page of the release`);
      else if (!indexable.has(file)) problems.push(`${path} names ${address}, a page the build does not offer to search engines`);
    }
  }
  if (sitemapFiles.length) for (const file of indexable) if (!named.has(file)) problems.push(`${file} is offered to search engines and no sitemap names it`);
  if (problems.length) return stop("sitemap", problems);

  return stop(null, []);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const arg = (name) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > 0 ? process.argv[i + 1] : null;
  };
  const dir = process.argv[2] && !process.argv[2].startsWith("--") ? resolve(process.argv[2]) : null;
  if (!dir) {
    console.error("usage: node workers/school/tools/check-release.mjs <release dir> [--expect-commit <sha>] [--expect-target <preview|release>] [--allow-dirty]");
    process.exit(2);
  }
  const { manifest, failed, problems } = checkRelease(dir, { expectCommit: arg("expect-commit"), expectTarget: arg("expect-target"), allowDirty: process.argv.includes("--allow-dirty") });
  if (manifest?.files) console.log(`School ${manifest.target} ${releaseIdOf(manifest)}: ${manifest.files.length} files, ${manifest.pages} pages, ${((manifest.totalBytes ?? 0) / 1048576).toFixed(2)} MB, edition ${manifest.edition}, built by run ${manifest.run ?? "(none)"}`);
  if (failed) {
    console.error(`::error::The release failed its check (${failed}): do not publish it`);
    for (const p of problems.slice(0, 50)) console.error(`PROBLEM  ${p}`);
    if (problems.length > 50) console.error(`… and ${problems.length - 50} more`);
    process.exit(1);
  }
  console.log("the release matches its manifest");
}
