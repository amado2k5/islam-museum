// The packer, on a small built tree in a temporary folder. One test for what it makes, then one for each thing it
// refuses. A refusal writes nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, linkSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkRelease } from "../tools/check-release.mjs";
import { inlineScripts, main, pack, pathInside, policyProblems, releaseDigest, releaseIdOf, walk } from "../tools/pack.mjs";
import { COMMIT, COMMIT_B, CSS, JS, META, ORIGIN, makeSite, packDir, page, tempDir } from "./site.mjs";

/** Packs the tree and expects a refusal that says `pattern`, with nothing written. */
function refused(site, pattern, { target = "preview", meta = META } = {}) {
  const out = packDir();
  assert.throws(() => pack(site, out, { target, ...meta }), pattern);
  assert.ok(!existsSync(out), "a refused pack wrote something");
}
const listAll = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(dir.length + 1)).sort();

test("packs a preview: every file with its type, size and SHA-256, every page with its canonical address", () => {
  const site = makeSite();
  const out = packDir();
  const m = pack(site, out, { target: "preview", ...META });
  assert.equal(m.format, "im.school.release");
  assert.equal(m.product, "school");
  assert.equal(m.host, "school.islam.museum");
  assert.equal(m.target, "preview");
  assert.equal(m.commit, COMMIT);
  assert.equal(m.edition, "2026.12-test.1");
  assert.equal(m.schema, 1);
  assert.equal(m.run, "1001");
  assert.deepEqual(m.toolchain, { node: "v22.0.0" });
  assert.equal(releaseIdOf(m), "20261216-0123456789a-p");
  // The pack is the tree, byte for byte, plus the manifest.
  assert.deepEqual(listAll(out), [...listAll(site), "deploy-manifest.json"].sort());
  for (const f of m.files) assert.ok(readFileSync(join(out, f.path)).equals(readFileSync(join(site, f.path))), f.path);
  assert.deepEqual(m.files.map((f) => f.path), [...m.files.map((f) => f.path)].sort());
  const byPath = Object.fromEntries(m.files.map((f) => [f.path, f]));
  assert.equal(byPath["en/about/index.html"].url, `${ORIGIN}/en/about/`);
  assert.equal(byPath["en/about/index.html"].type, "text/html; charset=utf-8");
  assert.equal(byPath["404.html"].url, `${ORIGIN}/404.html`);
  assert.equal(byPath[CSS].type, "text/css; charset=utf-8");
  assert.equal(byPath[CSS].url, undefined);
  // In a preview no page is offered to a search engine.
  assert.ok(m.files.every((f) => f.index !== true));
  assert.equal(m.pages, 6);
  assert.equal(m.totalBytes, m.files.reduce((n, f) => n + f.bytes, 0));
  assert.equal(m.digest, releaseDigest(m));
  assert.deepEqual(checkRelease(out, { expectCommit: COMMIT, expectTarget: "preview" }).problems, []);
});

test("packs a release: indexable pages are marked, and the pack passes its check", () => {
  const out = packDir();
  const m = pack(makeSite({ target: "release" }), out, { target: "release", ...META });
  assert.equal(releaseIdOf(m), "20261216-0123456789a");
  assert.deepEqual(m.files.filter((f) => f.index).map((f) => f.url), [`${ORIGIN}/en/about/`, `${ORIGIN}/en/`, `${ORIGIN}/en/lesson-one/`]);
  // A release may still hold pages that are not for indexing: the bare-host page, the 404 page, "my work".
  assert.equal(m.files.find((f) => f.path === "en/my-work/index.html").index, false);
  assert.deepEqual(checkRelease(out, { expectCommit: COMMIT, expectTarget: "release" }).problems, []);
});

test("deterministic: the same tree and arguments give the same pack, byte for byte, and no clock is read", () => {
  const site = makeSite();
  const [a, b] = [packDir(), packDir()];
  pack(site, a, { target: "preview", ...META });
  pack(site, b, { target: "preview", ...META });
  assert.equal(readFileSync(join(a, "deploy-manifest.json"), "utf8"), readFileSync(join(b, "deploy-manifest.json"), "utf8"));
  const text = readFileSync(join(a, "deploy-manifest.json"), "utf8");
  // The only date in the manifest is the commit's, which was passed in.
  assert.deepEqual(text.match(/\d{4}-\d\d-\d\dT[^"]*/g), [META.commitDate]);
  // Another run or toolchain changes the record of who built it, not what the release is.
  const c = packDir();
  const other = pack(site, c, { target: "preview", ...META, run: "2002", node: "v22.9.9" });
  assert.notEqual(readFileSync(join(c, "deploy-manifest.json"), "utf8"), text);
  assert.equal(other.digest, JSON.parse(text).digest);
});

test("refuses the fixture target, and any target but preview or release", () => {
  const site = makeSite();
  refused(site, /a fixture build holds fictional courses for tests and is never packed/, { target: "fixture" });
  refused(site, /--target must be preview or release, not "production"/, { target: "production" });
  refused(site, /--target must be preview or release, not "null"/, { target: null });
});

test("refuses a symbolic link to a file", () => {
  const site = makeSite();
  const outside = join(tempDir(), "outside.txt");
  writeFileSync(outside, "OUTSIDE");
  symlinkSync(outside, join(site, "assets/outside.txt"));
  refused(site, /assets\/outside\.txt is a link/);
});

test("refuses a symbolic link to a folder", () => {
  const site = makeSite();
  const outside = tempDir();
  writeFileSync(join(outside, "page.html"), "OUTSIDE");
  symlinkSync(outside, join(site, "en/linked"));
  refused(site, /en\/linked is a link/);
});

test("refuses a tree that is itself a link", () => {
  const alias = join(tempDir(), "via");
  symlinkSync(makeSite(), alias);
  refused(alias, /is a link or not a folder/);
});

test("refuses a hard link", () => {
  const site = makeSite();
  const outside = join(tempDir(), "outside.txt");
  writeFileSync(outside, "OUTSIDE");
  linkSync(outside, join(site, "assets/outside.txt"));
  refused(site, /assets\/outside\.txt has more than one name \(a hard link\)/);
});

test("refuses a file outside the tree, and a pack written inside the tree", () => {
  const site = makeSite();
  assert.equal(pathInside(site, join(site, "en", "index.html")), "en/index.html");
  for (const outside of [join(site, "..", "elsewhere.html"), "/etc/hosts", site, `${site}-other/x.html`]) assert.throws(() => pathInside(site, outside), /is outside the tree being packed/, outside);
  assert.throws(() => pack(site, join(site, "pack"), { target: "preview", ...META }), /cannot be written inside the tree it is packed from/);
  assert.ok(!existsSync(join(site, "pack")));
});

test("refuses a hidden file", () => {
  refused(makeSite({ files: { ".DS_Store": "x" } }), /\.DS_Store is a hidden file or folder/);
  refused(makeSite({ files: { "en/.htaccess": "x" } }), /en\/\.htaccess is a hidden file or folder/);
});

test("refuses a hidden folder", () => {
  refused(makeSite({ files: { ".well-known/security.txt": "x" } }), /\.well-known is a hidden file or folder/);
});

for (const [name, path] of [["test", "test/index.html"], ["tests", "en/tests/a.html"], ["__tests__", "assets/__tests__/a.js"], ["fixtures", "fixtures/grade-1.json"], ["fixture", "en/fixture/index.html"], ["node_modules", "node_modules/yaml/index.js"], [".env", ".env"], [".env.production", "assets/.env.production"]]) {
  test(`refuses anything under a name like ${name}`, () => {
    refused(makeSite({ files: { [path]: "x" } }), name.startsWith(".") ? /is a hidden file or folder/ : new RegExp(`is named "${name}": tests, fixtures and dependencies are never packed`));
  });
}

test("refuses a file the host could never serve: no extension, or a name outside its alphabet", () => {
  refused(makeSite({ files: { "en/README": "x" } }), /en\/README has no file extension/);
  refused(makeSite({ files: { "en/lesson one.html": "x" } }), /en\/lesson one\.html has a name the host cannot serve/);
});

test("refuses a build.json whose product is not school", () => {
  refused(makeSite({ build: { product: "university" } }), /build\.json is of the product "university", not school/);
  refused(makeSite({ build: { product: undefined } }), /build\.json is of the product "undefined", not school/);
});

test("refuses a build.json whose host is not school.islam.museum", () => {
  for (const host of ["uat-school.islam.museum", "university.islam.museum", "islam.museum", "school.islam.museum.example.org"]) refused(makeSite({ build: { host } }), new RegExp(`build\\.json names the host "${host.replaceAll(".", "\\.")}", not school\\.islam\\.museum`));
});

test("refuses a build of another kind, of another commit, or one that cannot be read", () => {
  refused(makeSite({ target: "release" }), /the build is a release build, not a preview build/);
  refused(makeSite(), /the build is a preview build, not a release build/, { target: "release" });
  refused(makeSite({ build: { target: "fixture" } }), /the build is a fixture build, not a preview build/);
  refused(makeSite({ commit: COMMIT_B }), new RegExp(`the build was made from commit ${COMMIT_B}, not from ${COMMIT}`));
  refused(makeSite({ build: { commit: "unknown" } }), /the build was made from commit unknown/);
  refused(makeSite({ build: { format: "im.university.build/1" } }), /build\.json is "im\.university\.build\/1", not im\.school\.build\/1/);
  refused(makeSite({ files: { "build.json": "{ not json" } }), /build\.json cannot be read/);
});

test("refuses arguments that are not a commit, its date or a run id", () => {
  const site = makeSite();
  refused(site, /is not a full commit hash/, { meta: { ...META, commit: "0123456" } });
  refused(site, /is not the commit's date/, { meta: { ...META, commitDate: "yesterday" } });
  refused(site, /is not a workflow run id/, { meta: { ...META, run: "12; rm -rf" } });
});

test("refuses a page whose canonical address is not on https://school.islam.museum", () => {
  for (const host of ["https://uat-school.islam.museum", "https://islam.museum", "https://university.islam.museum", "http://school.islam.museum", "https://school.islam.museum.example.org", "https://school.islam.museum:8443", "//school.islam.museum"]) {
    const bad = page("preview", "/en/about/").replace(ORIGIN, host);
    refused(makeSite({ files: { "en/about/index.html": bad } }), /en\/about\/index\.html names .* as its canonical address, which is not on https:\/\/school\.islam\.museum/);
  }
});

test("refuses a page that names no canonical address", () => {
  refused(makeSite({ files: { "en/about/index.html": page("preview", "/en/about/").replace(/<link rel="canonical"[^>]*>\n/, "") } }), /en\/about\/index\.html names no canonical address/);
});

test("refuses a page with an inline script", () => {
  for (const script of ["<script>document.title = 1</script>", '<script type="module">import "/x.js"</script>', '<script type="text/javascript">\n  var a = 1;\n</script>']) {
    refused(makeSite({ files: { "en/about/index.html": page("preview", "/en/about/", { head: script }) } }), /en\/about\/index\.html has an inline script, which the content security policy refuses/);
  }
  // A script loaded from a file, an empty element and a data block are not inline scripts.
  assert.deepEqual(inlineScripts(`<script src="/${JS}"></script><script></script><script type="application/ld+json">{"a":1}</script><script type="application/json">{}</script>`), []);
});

test("refuses a page with a style attribute", () => {
  for (const body of ['<p style="color:red">x</p>', "<svg><rect STYLE='fill:red'/></svg>", '<div class="a"\n style="margin:0">x</div>']) {
    refused(makeSite({ files: { "en/about/index.html": page("preview", "/en/about/", { body }) } }), /en\/about\/index\.html has a style attribute, which the content security policy refuses/);
  }
  // The word in text, in a data block or as part of another attribute is not a style attribute.
  assert.deepEqual(policyProblems("x.html", '<p data-style="a">Write style="x" in your notes.</p><script type="application/ld+json">{"d":"<b style=\\"x\\">"}</script>'), []);
});

test("refuses a page with a <style> element", () => {
  refused(makeSite({ files: { "en/about/index.html": page("preview", "/en/about/", { head: "<style>p{color:red}</style>" }) } }), /en\/about\/index\.html has a <style> element/);
});

test("refuses a page with an event-handler attribute", () => {
  refused(makeSite({ files: { "en/about/index.html": page("preview", "/en/about/", { body: '<button onclick="go()">Go</button>' }) } }), /en\/about\/index\.html has an event-handler attribute/);
});

test("refuses a release that carries the draft band", () => {
  const draft = page("release", "/en/about/").replace("<main", '<p class="draft-band" data-chrome role="note">Draft preview.</p>\n<main');
  refused(makeSite({ target: "release", files: { "en/about/index.html": draft } }), /en\/about\/index\.html carries the draft band \(draft-band\), in a release/, { target: "release" });
});

test("refuses a release with noindex on a page it means to offer to search engines", () => {
  const closed = page("release", "/en/about/", { index: false });
  refused(makeSite({ target: "release", files: { "en/about/index.html": closed } }), /en\/about\/index\.html says noindex, in a release that means to offer it to search engines/, { target: "release" });
});

test("refuses a release that holds a page built as a preview", () => {
  refused(makeSite({ target: "release", files: { "en/about/index.html": page("preview", "/en/about/") } }), /en\/about\/index\.html says it is a preview page, in a release build/, { target: "release" });
});

test("refuses a release whose robots.txt closes the site, one whose release gate was not open, and one that offers no page", () => {
  refused(makeSite({ target: "release", files: { "robots.txt": "User-agent: *\nDisallow: /\n" } }), /robots\.txt closes the whole site \(Disallow: \/\), in a release/, { target: "release" });
  refused(makeSite({ target: "release", build: { releasable: false } }), /build\.json does not say this edition may be released/, { target: "release" });
  // A build made before "releasable" existed said only "approved": that is no longer enough.
  refused(makeSite({ target: "release", build: { releasable: undefined, approved: true } }), /build\.json does not say this edition may be released/, { target: "release" });
  refused(makeSite({ target: "release", build: { pages: [] } }), /the release offers no page to search engines/, { target: "release" });
});

test("refuses a release that offers a page it does not hold", () => {
  const pages = [{ path: "/en/", updated: "2026-12-16", index: true }, { path: "/en/lesson-nine/", updated: "2026-12-16", index: true }];
  refused(makeSite({ target: "release", build: { pages } }), /build\.json offers en\/lesson-nine\/index\.html to search engines, and the build has no such page/, { target: "release" });
});

test("refuses anything that is not a plain file (a named pipe)", (t) => {
  const site = makeSite();
  if (spawnSync("mkfifo", [join(site, "assets/pipe.css")]).status !== 0) return t.skip("mkfifo is not available here");
  refused(site, /assets\/pipe\.css is not a plain file/);
});

test("refuses a preview page that does not say noindex", () => {
  const open = page("preview", "/en/about/").replace("noindex, nofollow", "index, follow");
  refused(makeSite({ files: { "en/about/index.html": open } }), /en\/about\/index\.html is a preview page that does not say noindex/);
});

for (const need of ["404.html", "robots.txt", "llms.txt", "offline/manifest.json", "build.json", "en/index.html"]) {
  test(`refuses a tree without ${need}`, () => {
    refused(makeSite({ files: { [need]: null } }), new RegExp(`${need.replaceAll(".", "\\.")} is missing from the build`));
  });
}

test("refuses a tree that already has a deploy manifest, a folder that does not exist, and a pack folder that does", () => {
  refused(makeSite({ files: { "deploy-manifest.json": "{}" } }), /the build already has a deploy-manifest\.json/);
  refused(join(tempDir(), "never-built"), /does not exist: build the school first/);
  const out = tempDir();
  assert.throws(() => pack(makeSite(), out, { target: "preview", ...META }), /already exists: a release is packed into a new folder/);
  assert.deepEqual(readdirSync(out), []);
});

test("every problem of a tree is named at once, so one run shows all there is to fix", () => {
  const site = makeSite({ build: { product: "games" }, files: { "en/about/index.html": page("preview", "/en/about/", { body: '<p style="x">x</p><button onclick="x()">x</button>' }).replace(ORIGIN, "https://islam.museum") } });
  let error;
  try {
    pack(site, packDir(), { target: "preview", ...META });
  } catch (e) {
    error = e;
  }
  assert.equal(error.problems.length, 4, error.message);
});

test("walk lists plain files in a fixed order", () => {
  const site = makeSite();
  mkdirSync(join(site, "en/z-last"));
  writeFileSync(join(site, "en/z-last/index.html"), "x");
  const paths = walk(site);
  assert.ok(paths.includes("en/z-last/index.html"));
  assert.deepEqual(paths, walk(site));
});

test("the command line packs from a commit: uncommitted changes are refused unless a rehearsal says otherwise", () => {
  const site = makeSite();
  const said = [];
  const io = (status) => ({ log: (line) => said.push(line), error: (line) => said.push(line), git: (...args) => (args[0] === "rev-parse" ? META.commit : args[0] === "show" ? META.commitDate : args[0] === "status" ? status : "") });
  // A clean tree: the commit and its date come from git, the run id from the workflow.
  const clean = packDir();
  assert.equal(main([site, clean, "--target", "preview", "--run", "1001"], io("")), 0, said.join("\n"));
  assert.match(said.join("\n"), /packed preview 20261216-0123456789a-p: 17 files \(6 pages\), \d+\.\d\d MB, edition 2026\.12-test\.1/);
  const manifest = JSON.parse(readFileSync(join(clean, "deploy-manifest.json"), "utf8"));
  assert.deepEqual([manifest.commit, manifest.commitDate, manifest.run, manifest.dirty], [META.commit, META.commitDate, "1001", false]);
  // Uncommitted changes under school/ or workers/school/: refused, nothing written.
  const dirty = packDir();
  assert.equal(main([site, dirty, "--target", "preview"], io(" M school/content/pages.yaml")), 1);
  assert.match(said.join("\n"), /::error::school\/ or workers\/school\/ has uncommitted changes: a release is packed from a commit/);
  assert.ok(!existsSync(dirty));
  // A rehearsal may pack anyway; the manifest says so, and the release check then refuses to publish it.
  assert.equal(main([site, dirty, "--target", "preview", "--allow-dirty"], io(" M school/content/pages.yaml")), 0);
  assert.equal(JSON.parse(readFileSync(join(dirty, "deploy-manifest.json"), "utf8")).dirty, true);
  assert.equal(checkRelease(dirty).failed, "commit");
  // A refusal of the tree names its problems; missing arguments are a usage error.
  assert.equal(main([makeSite({ build: { product: "university" } }), packDir(), "--target", "preview"], io("")), 1);
  assert.match(said.join("\n"), /PROBLEM {2}build\.json is of the product "university", not school/);
  assert.equal(main([site, packDir(), "--target", "fixture"], io("")), 1);
  assert.match(said.join("\n"), /::error::a fixture build holds fictional courses for tests and is never packed/);
  assert.equal(main([site], io("")), 2);
  assert.equal(main([site, packDir()], io("")), 2);
});
