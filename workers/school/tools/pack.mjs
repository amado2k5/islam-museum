// Packs a built tree of the school (school/dist/preview from `npm run build`, or school/dist/release from
// `npm run build:release`) into a deployable release: a byte-for-byte copy of the tree plus deploy-manifest.json,
// which names the product, the kind of build, the commit, the edition, the schema version, the workflow run and the
// toolchain, and lists every file with its type, size and SHA-256, and every page with its canonical address.
//
//   node workers/school/tools/pack.mjs <built dir> <out dir> --target <preview|release> [--run <workflow run id>]
//        [--commit <sha> --commit-date <ISO date>] [--allow-dirty]
//
// It refuses, and writes nothing, when the tree is not something this host should serve: see `pack` below. Every
// refusal has a test (test/pack.test.mjs). The same tree and the same arguments always give the same pack: files are
// listed in a fixed order and the manifest holds no clock reading of its own.
// It needs plain Node (and git, only when the commit is not given). It changes nothing in the build.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST, PRODUCT, RELEASE_FORMAT, contentType } from "../src/route.js";
import { PRODUCTION_HOST } from "./environment.mjs";

/** Every page of every environment names the production address as its canonical one. */
export const ORIGIN = `https://${PRODUCTION_HOST}`;
export const BUILD_FORMAT = "im.school.build/1";
/** Without these a tree is not a school: the host, the crawlers, the offline pack and the packer each need one. */
export const REQUIRED = ["404.html", "robots.txt", "llms.txt", "offline/manifest.json", "build.json", "en/index.html"];
/** Folder and file names that mark something which was never meant to be served. */
export const FORBIDDEN_NAMES = new Set(["test", "tests", "__tests__", "fixture", "fixtures", "node_modules"]);
/** The class of the band every draft page carries (school/src/lib/render/shell.mjs). */
export const DRAFT_MARKER = "draft-band";

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
/** JSON with sorted keys, so the same data always hashes to the same value. */
const stable = (v) => (Array.isArray(v) ? `[${v.map(stable).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}` : JSON.stringify(v));

/**
 * One hash for what a release IS: its product, host, kind, commit, edition, schema and every file. The workflow run
 * and the toolchain are left out on purpose: two builds of one commit that produced the same bytes are the same
 * release, and the publisher treats them so.
 */
export const releaseDigest = (m) => sha256(stable({ product: m.product, host: m.host, target: m.target, commit: m.commit, edition: m.edition, schema: m.schema, files: (m.files ?? []).map((f) => [f.path, f.bytes, f.sha256]) }));

/** The release id: the commit's date and the first eleven characters of its hash, with -p for a preview. */
export function releaseIdOf(manifest) {
  const date = String(manifest?.commitDate ?? "").slice(0, 10).replaceAll("-", "");
  return `${date}-${String(manifest?.commit ?? "").slice(0, 11)}${manifest?.target === "preview" ? "-p" : ""}`;
}

/** The path of `file` under `root`, with forward slashes. Throws for anything that is not inside `root`. */
export function pathInside(root, file) {
  const rel = relative(root, file);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) throw new Error(`${file} is outside the tree being packed (${root})`);
  return rel.split(sep).join("/");
}

/**
 * Every file of the built tree, as paths relative to it, refusing anything that could bring in bytes from outside
 * it or that was never meant to be served: a symbolic link (to a file or a folder), a hard link, a device, a pipe or
 * a socket; a file whose real place is outside the tree; a hidden file or folder; a test, fixture or dependency
 * folder; a name the host could never be asked for, or one with no extension. Only plain folders and plain files
 * with one name are packed.
 */
export function walk(tree) {
  // The tree's real place, so that a temporary folder reached through a system link (/tmp, /var) compares equal.
  const root = realpathSync(tree);
  const out = [];
  const visit = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const abs = join(dir, name);
      const rel = pathInside(root, abs);
      const st = lstatSync(abs);
      if (st.isSymbolicLink()) throw new Error(`${rel} is a link: a release is packed from plain files only`);
      if (name.startsWith(".")) throw new Error(`${rel} is a hidden file or folder (its name starts with a dot): it is not part of a release`);
      if (FORBIDDEN_NAMES.has(name.toLowerCase())) throw new Error(`${rel} is named "${name}": tests, fixtures and dependencies are never packed`);
      if (!/^[A-Za-z0-9._-]+$/.test(name)) throw new Error(`${rel} has a name the host cannot serve (letters, digits, dot, dash and underscore only)`);
      if (st.isDirectory()) {
        visit(abs);
        continue;
      }
      if (!st.isFile()) throw new Error(`${rel} is not a plain file`);
      // The host decides a file's type from its name, and takes a name with no dot for a folder.
      if (!/\.[A-Za-z0-9]+$/.test(name)) throw new Error(`${rel} has no file extension, so the host could never serve it`);
      if (st.nlink > 1) throw new Error(`${rel} has more than one name (a hard link): a release is packed from plain files only`);
      // Belt and braces: whatever the checks above let through, the bytes read must really live inside the tree.
      pathInside(root, realpathSync(abs));
      out.push(rel);
    }
  };
  visit(root);
  return out;
}

/** The scripts a page would run: <script> elements with no src and a script type. Data blocks (JSON-LD) are never run. */
export function inlineScripts(html) {
  const out = [];
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] ?? "";
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) ?? [])[1]?.toLowerCase() ?? "";
    if (type && type !== "module" && type !== "text/javascript" && type !== "application/javascript") continue;
    if (m[2].trim()) out.push(m[2]);
  }
  return out;
}

export const canonicalOf = (html) => (/<link\b[^>]*\brel\s*=\s*"canonical"[^>]*>/i.exec(html)?.[0].match(/\bhref\s*=\s*"([^"]*)"/i) ?? [])[1] ?? null;
const robotsMetaOf = (html) => (/<meta\b[^>]*\bname\s*=\s*"robots"[^>]*>/i.exec(html)?.[0].match(/\bcontent\s*=\s*"([^"]*)"/i) ?? [])[1] ?? "";

/** Why a page cannot be served under the host's content security policy, which allows no inline script or style. */
export function policyProblems(path, html) {
  const out = [];
  if (inlineScripts(html).length) out.push(`${path} has an inline script, which the content security policy refuses: scripts are files under /assets/`);
  // What is inside a script element is data or code, not markup: attributes are looked for outside it.
  const markup = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
  if (/<[A-Za-z][^<>]*\sstyle\s*=/i.test(markup)) out.push(`${path} has a style attribute, which the content security policy refuses: use a class`);
  if (/<style\b/i.test(markup)) out.push(`${path} has a <style> element, which the content security policy refuses: styles are files under /assets/`);
  if (/<[A-Za-z][^<>]*\son[a-z]+\s*=/i.test(markup)) out.push(`${path} has an event-handler attribute, which the content security policy refuses`);
  return out;
}

/** The file a page address is served from: "/en/about/" is en/about/index.html, "/404.html" is 404.html. */
export const fileOfPage = (pagePath) => {
  const p = String(pagePath).replace(/^\//, "");
  return p === "" || p.endsWith("/") ? `${p}index.html` : p;
};

class PackError extends Error {
  constructor(problems) {
    super(`${problems.length} problem${problems.length === 1 ? "" : "s"}: not packed\n${problems.slice(0, 40).map((p) => `  - ${p}`).join("\n")}${problems.length > 40 ? `\n  … and ${problems.length - 40} more` : ""}`);
    this.problems = problems;
  }
}

/**
 * Packs `builtDir` into the new folder `outDir` and returns the manifest. Nothing is written unless every check
 * passes. It refuses:
 *   - any target but preview or release (a fixture build holds fictional courses for tests and is never packed);
 *   - a tree that is itself a link, or that holds a link, a hard link, a special file or a file outside itself;
 *   - hidden files, and folders or files named test, tests, fixture(s), node_modules;
 *   - a tree without 404.html, robots.txt, llms.txt, offline/manifest.json, build.json or en/index.html;
 *   - a build.json of another product, host, kind of build or commit;
 *   - a page whose canonical address is not on https://school.islam.museum;
 *   - a page with an inline script, a style attribute, a <style> element or an event-handler attribute;
 *   - a release that carries the draft band, a page built as a preview, a noindex on a page meant to be indexed,
 *     a robots.txt that closes the site, or a build whose release gate was not open (build.json "releasable");
 *   - a preview with a page that does not say noindex.
 */
export function pack(builtDir, outDir, { target, commit, commitDate, run = null, dirty = false, node = process.version }) {
  if (target === "fixture") throw new Error("a fixture build holds fictional courses for tests and is never packed");
  if (target !== "release" && target !== "preview") throw new Error(`--target must be preview or release, not "${target}"`);
  if (typeof commit !== "string" || !/^[0-9a-f]{40}$/.test(commit)) throw new Error(`"${commit}" is not a full commit hash`);
  if (typeof commitDate !== "string" || !/^\d{4}-\d\d-\d\dT/.test(commitDate)) throw new Error(`"${commitDate}" is not the commit's date (an ISO date)`);
  if (run !== null && !/^[0-9]+$/.test(String(run))) throw new Error(`"${run}" is not a workflow run id`);
  if (!existsSync(builtDir)) throw new Error(`${builtDir} does not exist: build the school first`);
  // The folder packed must itself be a plain folder, not a link to one: the files packed are the files named.
  if (lstatSync(builtDir).isSymbolicLink() || !lstatSync(builtDir).isDirectory()) throw new Error(`${builtDir} is a link or not a folder: a release is packed from a plain folder`);
  const root = realpathSync(builtDir);
  if (existsSync(outDir)) throw new Error(`${outDir} already exists: a release is packed into a new folder`);
  const out = resolve(outDir);
  if (out === root || out.startsWith(root + sep) || root.startsWith(out + sep)) throw new Error("the pack cannot be written inside the tree it is packed from, or around it");

  const paths = walk(root).sort();
  const present = new Set(paths);
  if (present.has(MANIFEST)) throw new Error(`the build already has a ${MANIFEST}`);
  const missing = REQUIRED.filter((need) => !present.has(need));
  if (missing.length) throw new PackError(missing.map((need) => `${need} is missing from the build`));

  const problems = [];
  let built;
  try {
    built = JSON.parse(readFileSync(join(root, "build.json"), "utf8"));
  } catch {
    throw new PackError(["build.json cannot be read"]);
  }
  if (built?.format !== BUILD_FORMAT) problems.push(`build.json is "${built?.format}", not ${BUILD_FORMAT}`);
  if (built?.product !== PRODUCT) problems.push(`build.json is of the product "${built?.product}", not ${PRODUCT}: this tree is not the school`);
  if (built?.host !== PRODUCTION_HOST) problems.push(`build.json names the host "${built?.host}", not ${PRODUCTION_HOST}`);
  if (built?.target !== target) problems.push(`the build is a ${built?.target} build, not a ${target} build`);
  if (built?.commit !== commit) problems.push(`the build was made from commit ${built?.commit}, not from ${commit}`);
  // The school's build decides whether an edition may be released (named approvals, or the founder's recorded
  // authorization: school/docs/decisions.md D10 and D20) and says so here. "approved" alone is not asked for.
  if (target === "release" && built?.releasable !== true) problems.push("build.json does not say this edition may be released: a release is packed only from a build whose release gate was open");
  // Which pages the build means to offer to search engines. In a preview, none.
  const indexable = new Set((Array.isArray(built?.pages) ? built.pages : []).filter((p) => p?.index === true).map((p) => fileOfPage(p.path)));

  const files = [];
  const bodies = new Map();
  for (const path of paths) {
    // The bytes written are the bytes hashed: each file is read once.
    const bytes = readFileSync(join(root, path));
    bodies.set(path, bytes);
    const entry = { path, type: contentType(path), bytes: bytes.length, sha256: sha256(bytes) };
    if (path.endsWith(".html")) {
      const html = bytes.toString("utf8");
      const canonical = canonicalOf(html);
      if (!canonical) problems.push(`${path} names no canonical address`);
      else if (canonical !== ORIGIN && !canonical.startsWith(`${ORIGIN}/`)) problems.push(`${path} names ${canonical} as its canonical address, which is not on ${ORIGIN}`);
      problems.push(...policyProblems(path, html));
      const kind = (/<html\b[^>]*\bdata-target="([a-z]+)"/.exec(html) ?? [])[1];
      if (kind && kind !== target) problems.push(`${path} says it is a ${kind} page, in a ${target} build`);
      const noindex = /\bnoindex\b/i.test(robotsMetaOf(html));
      if (target === "release") {
        if (html.includes(DRAFT_MARKER)) problems.push(`${path} carries the draft band (${DRAFT_MARKER}), in a release`);
        if (indexable.has(path) && noindex) problems.push(`${path} says noindex, in a release that means to offer it to search engines`);
      } else if (!noindex) problems.push(`${path} is a preview page that does not say noindex`);
      entry.url = canonical;
      entry.index = indexable.has(path);
    }
    files.push(entry);
  }
  if (target === "release") {
    if (!indexable.size) problems.push("the release offers no page to search engines (build.json marks none as indexable)");
    for (const path of indexable) if (!present.has(path)) problems.push(`build.json offers ${path} to search engines, and the build has no such page`);
    if (/^Disallow:\s*\/\s*$/im.test(bodies.get("robots.txt").toString("utf8"))) problems.push("robots.txt closes the whole site (Disallow: /), in a release");
  }
  if (problems.length) throw new PackError(problems);

  const manifest = {
    format: RELEASE_FORMAT,
    version: 1,
    product: PRODUCT,
    host: PRODUCTION_HOST,
    target,
    commit,
    commitDate,
    dirty,
    edition: built.edition ?? null,
    schema: built.schema ?? null,
    approvalsDigest: built.approvals_digest ?? null,
    run: run === null ? null : String(run),
    toolchain: { node },
    pages: files.filter((f) => f.path.endsWith(".html")).length,
    totalBytes: files.reduce((n, f) => n + f.bytes, 0),
    digest: null,
    files,
  };
  manifest.digest = releaseDigest(manifest);
  for (const { path } of files) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), bodies.get(path), { flag: "wx" });
  }
  writeFileSync(join(out, MANIFEST), `${JSON.stringify(manifest, null, 1)}\n`, { flag: "wx" });
  return manifest;
}

/**
 * The command line. Returns the exit code. The commit, its date and whether the school's folders have uncommitted
 * changes are asked of git; `io.git` replaces it in tests.
 */
export function main(argv, io = {}) {
  const { log = console.log, error = console.error, git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim() } = io;
  const VALUED = ["--target", "--run", "--commit", "--commit-date"];
  const opt = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const [builtDir, outDir] = argv.filter((a, i) => !a.startsWith("--") && !VALUED.includes(argv[i - 1] ?? ""));
  const target = opt("target");
  if (!builtDir || !outDir || !target) {
    error("usage: node workers/school/tools/pack.mjs <built dir> <out dir> --target <preview|release> [--run <workflow run id>] [--commit <sha> --commit-date <ISO date>] [--allow-dirty]");
    return 2;
  }
  try {
    const commit = opt("commit") ?? git("rev-parse", "HEAD");
    const commitDate = opt("commit-date") ?? git("show", "-s", "--format=%cI", commit);
    // A release is a commit's bytes: a file changed and not committed would be published under a commit that does
    // not contain it. --allow-dirty is for a rehearsal on a developer's machine, and the manifest then says so.
    const dirty = git("status", "--porcelain", "--", "school", "workers/school") !== "";
    if (dirty && !argv.includes("--allow-dirty")) throw new Error("school/ or workers/school/ has uncommitted changes: a release is packed from a commit");
    const m = pack(resolve(builtDir), resolve(outDir), { target, commit, commitDate, run: opt("run") ?? null, dirty });
    log(`packed ${m.target} ${releaseIdOf(m)}: ${m.files.length} files (${m.pages} pages), ${(m.totalBytes / 1048576).toFixed(2)} MB, edition ${m.edition}`);
    return 0;
  } catch (e) {
    error(`::error::${e.message.split("\n")[0]}`);
    if (e.problems) for (const p of e.problems.slice(0, 40)) error(`PROBLEM  ${p}`);
    return 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exit(main(process.argv.slice(2)));
