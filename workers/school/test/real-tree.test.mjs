// The one test that reads a real build of the school rather than the small tree of test/site.mjs. It is skipped
// unless SCHOOL_BUILT_TREE names a built tree (school/dist/preview or school/dist/release); the school's workflows
// set it after building, so a page the packer or the host would refuse is caught before a pack is ever kept.
//
//   SCHOOL_BUILT_TREE=school/dist/preview node --test workers/school/test/*.test.mjs
//
// It copies nothing into the repository and changes nothing in the tree: the pack and the stand-in bucket are
// temporary folders.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import worker, { forgetChannel } from "../src/index.js";
import { IMMUTABLE, NOINDEX, NO_CACHE, SECURITY_HEADERS, cacheControl, contentType } from "../src/route.js";
import { publish } from "../publish.mjs";
import { checkRelease } from "../tools/check-release.mjs";
import { pack, releaseIdOf } from "../tools/pack.mjs";
import { folderBucket } from "./fake-bucket.mjs";
import { folderStore } from "./fake-store.mjs";
import { packDir, tempDir } from "./site.mjs";

const tree = process.env.SCHOOL_BUILT_TREE ? resolve(process.env.SCHOOL_BUILT_TREE) : null;
const skip = tree ? false : "set SCHOOL_BUILT_TREE to a built tree of the school to run this";

test("a real build packs, passes its check, publishes into a stand-in bucket and is served whole by the Worker", { skip }, async () => {
  const build = JSON.parse(readFileSync(join(tree, "build.json"), "utf8"));
  assert.ok(["preview", "release"].includes(build.target), `${tree} is a ${build.target} build: only a preview or a release is ever packed`);
  const out = packDir();
  // The commit is the build's own; the date is fixed, since this pack is thrown away.
  const manifest = pack(tree, out, { target: build.target, commit: build.commit, commitDate: "2026-12-16T00:00:00+00:00", run: "1", node: process.version });
  const checked = checkRelease(out, { expectCommit: build.commit, expectTarget: build.target });
  assert.equal(checked.failed, null, checked.problems.join("\n"));

  const root = tempDir("im-school-bucket-");
  const store = folderStore(root);
  const result = publish({ action: "release", store, releaseDir: out, allowPreview: true, log: () => {} });
  assert.equal(result.releaseId, releaseIdOf(manifest));
  assert.ok(store.keys().every((key) => key.startsWith("school/")));

  const bucket = folderBucket(root);
  const env = { SCHOOL_BUCKET: bucket, ROBOTS: "allow" };
  const ask = (path, init) => worker.fetch(new Request(`https://school.islam.museum${path}`, init), env);
  forgetChannel();
  // Every file of the release is served at its address, byte for byte, with the type and caching the host promises.
  const open = build.target === "release";
  for (const file of manifest.files) {
    // A folder's page is asked for by the folder's address; the bare host itself redirects, so its page by name.
    const path = file.path === "index.html" ? "/index.html" : `/${file.path.replace(/\/index\.html$/, "/")}`;
    const response = await ask(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("content-type"), file.type, path);
    assert.equal(response.headers.get("content-type"), contentType(file.path), path);
    assert.equal(response.headers.get("cache-control"), cacheControl(file.path), path);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) assert.equal(response.headers.get(name), value, `${path}: ${name}`);
    assert.equal(response.headers.get("x-robots-tag"), open ? null : NOINDEX, path);
    assert.equal(response.headers.get("set-cookie"), null, path);
    if (path !== "/robots.txt" || open) assert.ok(Buffer.from(await response.arrayBuffer()).equals(readFileSync(join(tree, file.path))), `${path}: the bytes differ`);
  }
  // Pages are never kept by a browser without asking; every file under /assets/ that a page loads is named by its hash.
  const pages = manifest.files.filter((f) => f.path.endsWith(".html"));
  assert.ok(pages.length > 0);
  for (const page of pages) assert.equal(cacheControl(page.path), NO_CACHE, page.path);
  const html = pages.map((p) => readFileSync(join(tree, p.path), "utf8")).join("\n");
  const loaded = [...new Set([...html.matchAll(/(?:href|src)="\/(assets\/[^"#?]+)"/g)].map((m) => m[1]))];
  assert.ok(loaded.length > 0, "no page loads a file from /assets/");
  for (const asset of loaded) assert.equal(cacheControl(asset), IMMUTABLE, `${asset} is loaded by a page and its name does not carry a hash, so it cannot be kept for a year`);
  // The rules of the host on the real tree.
  assert.equal((await ask("/")).headers.get("location"), "/en/");
  assert.equal((await ask("/en")).status, 308);
  const missing = await ask("/no-such-page/");
  assert.equal(missing.status, 404);
  assert.ok(Buffer.from(await missing.arrayBuffer()).equals(readFileSync(join(tree, "404.html"))));
  assert.equal((await ask("/deploy-manifest.json")).status, 404);
  // A preview stays closed even on a host set to allow.
  if (!open) assert.equal(await (await ask("/robots.txt")).text(), "User-agent: *\nDisallow: /\n");
  assert.ok(bucket.reads.every((key) => key.startsWith("school/")));
});
