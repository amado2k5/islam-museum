// Unit tests for the pure parts of the publish script.
// Run: node --test workers/r2-sync/test/publish.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { splitDirect, diff, reconcile, applyToPrevious, withRetry, TRANSIENT_WORKER_ERROR, bootstrapPrevious, abortStagingMultipartUploads, loadBatch, rootFiles } from "../batch/publish.mjs";

const dir = mkdtempSync(join(tmpdir(), "publish-test-"));
const file = (text) => {
  const bytes = Buffer.from(text);
  const path = join(dir, createHash("sha256").update(text).digest("hex"));
  writeFileSync(path, bytes);
  return { path, sha: createHash("sha256").update(bytes).digest("hex"), md5: createHash("md5").update(bytes).digest("hex"), cacheControl: "public" };
};
const md5 = (f) => f.md5;

test("diff copies new or changed files and deletes stale ones", () => {
  const desired = new Map([["ar/a/index.html", file("a")], ["ar/b/index.html", file("b")]]);
  const previous = { "ar/a/index.html": desired.get("ar/a/index.html").sha, "ar/b/index.html": "old", "ar/c/index.html": "gone" };
  const ops = diff(desired, previous);
  assert.deepEqual(ops.map((o) => [o.op, o.dst]), [["COPY", "ar/b/index.html"], ["DELETE", "ar/c/index.html"]]);
});

test("reconcile records files already in the bucket so they are not sent again", () => {
  const a = file("a"), b = file("b"), c = file("c");
  const desired = new Map([["ar/a/index.html", a], ["ar/b/index.html", b], ["ar/c/index.html", c]]);
  const previous = {}; // the manifest knows nothing (a run failed part-way)
  const stored = new Map([
    ["ar/a/index.html", md5(a)], // already uploaded by the failed run
    ["ar/b/index.html", "0123456789abcdef0123456789abcdef"], // different bytes
    ["ar/zzz/index.html", md5(a)], // not in the build: left alone here, deleted only if the manifest lists it
  ]);
  assert.equal(reconcile(desired, previous, stored), 1);
  assert.deepEqual(diff(desired, previous).map((o) => [o.op, o.dst]), [["COPY", "ar/b/index.html"], ["COPY", "ar/c/index.html"]]);
});

test("bootstrapPrevious marks stored objects that are not in the build for deletion", () => {
  const a = file("a");
  const desired = new Map([["ar/a/index.html", a]]);
  const previous = bootstrapPrevious(desired, new Map([["ar/a/index.html", md5(a)], ["ar/old/index.html", md5(a)]]));
  assert.deepEqual(diff(desired, previous).map((o) => [o.op, o.dst]), [["DELETE", "ar/old/index.html"]]);
});

test("applyToPrevious records a batch so the next diff skips it", () => {
  const a = file("a");
  const desired = new Map([["ar/a/index.html", a]]);
  const previous = { "ar/gone/index.html": "x" };
  const ops = diff(desired, previous);
  applyToPrevious(previous, ops, desired);
  assert.deepEqual(previous, { "ar/a/index.html": a.sha });
  assert.deepEqual(diff(desired, previous), []);
});

test("diff keeps only paths; loadBatch reads the bytes of a batch's copies", () => {
  const a = file("aaa");
  const desired = new Map([["ar/a/index.html", a]]);
  const ops = diff(desired, { "ar/gone/index.html": "x" });
  assert.equal(ops[0].localBytes, undefined);
  const loaded = loadBatch(ops);
  assert.equal(Buffer.from(loaded[0].localBytes).toString(), "aaa");
  assert.deepEqual(loaded[1], { op: "DELETE", dst: "ar/gone/index.html" });
});

test("withRetry repeats a failing step and gives up after the attempts", async () => {
  let calls = 0;
  const value = await withRetry("x.zip", "upload", () => {
    calls += 1;
    if (calls < 3) throw new Error("internal server error");
    return "ok";
  }, { attempts: 3, pauseMs: 1 });
  assert.equal(value, "ok");
  assert.equal(calls, 3);
  await assert.rejects(
    withRetry("y.zip", "upload", () => { throw new Error("still down"); }, { attempts: 2, pauseMs: 1 }),
    /y\.zip: upload failed on attempt 2 of 2: still down/,
  );
});

// The time limits on the publish's waits. (These two imports stand here, apart from the list at the top, so that this
// block merges cleanly with other changes to that list.)
import { createServer } from "node:http";
import { postProcess, runCommand } from "../batch/publish.mjs";

// A local stand-in for a sync Worker: `answer` decides what a request gets back (nothing at all, when it never answers).
const listen = (answer) => new Promise((resolve) => {
  const server = createServer(answer);
  server.listen(0, "127.0.0.1", () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
});
const shut = (server) => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); });

// The production deploy of 4 December 2026 (run 47327736468) waited an hour and 27 minutes on one archive that never
// came back, until the run was cancelled. Each wait now has a limit, so the retry around it can send the archive again.
test("postProcess gives up on a Worker that accepts the request and never answers", async () => {
  const { server, url } = await listen(() => {});
  const started = Date.now();
  try {
    await assert.rejects(postProcess(url, "_staging/a.zip", { replyTimeoutMs: 150 }), (err) => err.code === "EREPLY_TIMEOUT" && /no reply from the Worker/.test(err.message));
    assert.ok(Date.now() - started < 5000, "the wait ended at its limit");
  } finally {
    await shut(server);
  }
});

test("postProcess gives up on a reply that starts and then stalls", async () => {
  const { server, url } = await listen((req, res) => { res.writeHead(200, { "content-type": "application/json" }); res.write('{"summary":'); });
  try {
    await assert.rejects(postProcess(url, "_staging/a.zip", { replyTimeoutMs: 150 }), (err) => err.code === "EREPLY_TIMEOUT");
  } finally {
    await shut(server);
  }
});

test("postProcess returns the Worker's status and report when it answers within the limit", async () => {
  const { server, url } = await listen((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ summary: { archive: JSON.parse(body).archive } })); });
  });
  try {
    assert.deepEqual(await postProcess(url, "_staging/a.zip", { replyTimeoutMs: 60000 }), { status: 200, report: { summary: { archive: "_staging/a.zip" } } });
  } finally {
    await shut(server);
  }
});

test("runCommand stops a command that outlasts its limit and leaves the others as they were", async () => {
  const node = process.execPath, quiet = { stdio: "ignore" };
  const started = Date.now();
  await assert.rejects(runCommand(node, ["-e", "setTimeout(() => {}, 60000)"], quiet, 200), (err) => err.code === "ECOMMAND_TIMEOUT" && /was still running after/.test(err.message));
  assert.ok(Date.now() - started < 10000, "the command was stopped at its limit");
  await runCommand(node, ["-e", ""], quiet, 30000);
  await runCommand(node, ["-e", ""], quiet); // no limit, as before
  await assert.rejects(runCommand(node, ["-e", "process.exit(3)"], quiet, 30000), /ended with exit code 3/);
});

// The listing a resumed publish makes before it uploads. (Imported here, beside its tests, like the two above.)
import { listingScopes, listBucket } from "../batch/publish.mjs";

test("listingScopes names each top folder once, and the root when a key has no folder", () => {
  assert.deepEqual(
    listingScopes(["api/v1/a.json", "api/v1/b.json", "sitemap-0.xml", "llms.txt", ".well-known/api-catalog", "podcast/feed.xml"]),
    { prefixes: ["api", ".well-known", "podcast"], root: true },
  );
  assert.deepEqual(listingScopes(["es/a/index.html", "pagefind-es/pagefind.js"]), { prefixes: ["es", "pagefind-es"], root: false });
  assert.deepEqual(listingScopes([]), { prefixes: [], root: false });
});

test("listBucket lists a folder by its prefix and all the root files in one request, not one per file", () => {
  const calls = [];
  const fake = (args) => {
    calls.push(args);
    if (args.includes("--delimiter")) return JSON.stringify({ Contents: [{ Key: "sitemap-0.xml", ETag: '"aa"' }, { Key: "llms.txt", ETag: '"bb"' }], CommonPrefixes: [{ Prefix: "api/" }] });
    if (args.includes("--continuation-token")) return JSON.stringify({ Contents: [{ Key: "api/v1/b.json", ETag: '"dd"' }] });
    return JSON.stringify({ Contents: [{ Key: "api/v1/a.json", ETag: '"cc"' }], IsTruncated: true, NextContinuationToken: "t1" });
  };
  const stored = listBucket(["api"], true, fake);
  assert.deepEqual([...stored], [["api/v1/a.json", "cc"], ["api/v1/b.json", "dd"], ["sitemap-0.xml", "aa"], ["llms.txt", "bb"]]);
  assert.equal(calls.length, 3, "two pages of the folder and one request for the root");
  const flag = (args, name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  assert.equal(flag(calls[0], "--prefix"), "api/");
  assert.equal(flag(calls[1], "--continuation-token"), "t1");
  assert.equal(flag(calls[2], "--delimiter"), "/");
  assert.equal(flag(calls[2], "--prefix"), null, "the root is not listed as a folder");

  calls.length = 0;
  assert.equal(listBucket(["edu"], false, (args) => { calls.push(args); return ""; }).size, 0, "an empty answer means nothing is stored there");
  assert.equal(calls.length, 1, "no request for the root when no root file is to be copied");
});

test("a root file that is already in the bucket is not sent again by a resumed publish", () => {
  const sitemap = file("sitemap"), icon = file("icon"), api = file("api");
  const desired = new Map([["sitemap-0.xml", sitemap], ["favicon.svg", icon], ["api/v1/a.json", api]]);
  const previous = {}; // the manifest is behind: the run that sent these files failed before it was written
  const { prefixes, root } = listingScopes(diff(desired, previous).map((o) => o.dst));
  const stored = listBucket(prefixes, root, (args) => JSON.stringify({
    Contents: args.includes("--delimiter")
      ? [{ Key: "sitemap-0.xml", ETag: `"${sitemap.md5}"` }, { Key: "favicon.svg", ETag: '"0123456789abcdef0123456789abcdef-3"' }] // the second has other bytes
      : [],
  }));
  assert.equal(reconcile(desired, previous, stored), 1);
  assert.deepEqual(diff(desired, previous).map((o) => o.dst), ["favicon.svg", "api/v1/a.json"]);
});

test("abortStagingMultipartUploads aborts every listed upload and survives a failing call", () => {
  const calls = [];
  const fake = (args) => {
    calls.push(args[1]);
    if (args[1] === "list-multipart-uploads") return JSON.stringify({ Uploads: [{ Key: "_staging/a.zip", UploadId: "u1" }, { Key: "_staging/b.zip", UploadId: "u2" }] });
    return "";
  };
  assert.equal(abortStagingMultipartUploads(fake), 2);
  assert.deepEqual(calls, ["list-multipart-uploads", "abort-multipart-upload", "abort-multipart-upload"]);
  assert.equal(abortStagingMultipartUploads(() => { throw new Error("AccessDenied"); }), 0);
});


test("rootFiles lists the root data files, including the nested .well-known/api-catalog", () => {
  const root = mkdtempSync(join(tmpdir(), "publish-root-"));
  for (const name of ["sitemap-index.xml", "feed.xml", "favicon.svg", "robots.txt", "404.html"]) writeFileSync(join(root, name), name);
  mkdirSync(join(root, ".well-known"));
  writeFileSync(join(root, ".well-known", "api-catalog"), "{}");
  writeFileSync(join(root, ".well-known", "security.txt"), "x");
  mkdirSync(join(root, "sitemap-dir.xml"));
  assert.deepEqual(rootFiles(root).sort(), [".well-known/api-catalog", "favicon.svg", "feed.xml", "robots.txt", "sitemap-index.xml"]);
});

// ---- churn report -------------------------------------------------------------------------------------------------
import { churnGroup, churnReport, estimateCost, formatChurn, shellFilesChanged, filesChanged, SOURCE_PATHS, SHELL_WARN_SHARE } from "../batch/publish.mjs";

test("churnGroup sorts keys into the report's groups", () => {
  assert.equal(churnGroup("ar/person/x/index.html"), "ar pages");
  assert.equal(churnGroup("ur/books/accessibility.epub"), "ur other");
  assert.equal(churnGroup("en/index.html"), "en other"); // a language home page has two parts: not an entity page
  assert.equal(churnGroup("pagefind-ar/index/ar_1.pf_index"), "pagefind-ar/index");
  assert.equal(churnGroup("pagefind-en/pagefind-entry.json"), "pagefind-en/top");
  assert.equal(churnGroup("api/v1/person/x.json"), "api");
  assert.equal(churnGroup("sitemap-index.xml"), "(root)");
  assert.equal(churnGroup(".well-known/api-catalog"), ".well-known");
});

const buildOf = (keys) => new Map(keys.map((k) => [k, { sha: k }]));

test("churnReport counts copies and deletes per group and the share of pages re-uploaded", () => {
  const keys = ["ar/a/index.html", "ar/b/index.html", "en/a/index.html", "en/b/index.html", "api/v1/a.json", "feed.xml"];
  const ops = [
    { op: "COPY", dst: "ar/a/index.html" }, { op: "COPY", dst: "en/a/index.html" }, { op: "COPY", dst: "feed.xml" },
    { op: "DELETE", dst: "ar/gone/index.html" },
  ];
  const r = churnReport(ops, buildOf(keys));
  assert.equal(r.pageFiles, 4);
  assert.equal(r.pageCopies, 2);
  assert.equal(r.pageShare, 0.5);
  const arPages = r.rows.find((x) => x.group === "ar pages");
  assert.deepEqual([arPages.files, arPages.copies, arPages.deletes], [2, 1, 1]);
  assert.equal(r.rows[0].copies, 1); // sorted by copies
});

test("estimateCost prices a write at the Class A rate", () => {
  const c = estimateCost(180000);
  assert.ok(c.classA > 180000 && c.classA < 190000);
  assert.ok(Math.abs(c.dollars - (c.classA / 1e6) * 4.5) < 1e-9);
  assert.equal(estimateCost(0).classA, 1);
});

test("formatChurn warns when most pages changed and names the shell files", () => {
  const keys = Array.from({ length: 10 }, (_, i) => `ar/p${i}/index.html`);
  const all = keys.map((k) => ({ op: "COPY", dst: k }));
  const report = churnReport(all, buildOf(keys));
  const { text, warning } = formatChurn(report, { copies: 10, deletes: 0, total: 10, prevCommit: "aaaaaaaaaaaa", curCommit: "bbbbbbbbbbbb", shellChanged: ["site/src/layouts/BaseLayout.astro"] });
  assert.match(warning, /100\.0 % of the HTML pages changed/);
  assert.match(warning, /site\/src\/layouts\/BaseLayout\.astro/);
  assert.match(text, /\*\*Warning:\*\*/);
  assert.match(text, /\| ar pages \| 10 \| 10 \| 0 \|/);
});

test("formatChurn stays quiet for a content-only publish", () => {
  const keys = Array.from({ length: 100 }, (_, i) => `ar/p${i}/index.html`);
  const report = churnReport([{ op: "COPY", dst: keys[0] }, { op: "COPY", dst: keys[1] }], buildOf(keys));
  assert.ok(report.pageShare < SHELL_WARN_SHARE);
  const { warning } = formatChurn(report, { copies: 2, deletes: 0, total: 100, prevCommit: null, curCommit: null, shellChanged: [] });
  assert.equal(warning, null);
});

test("formatChurn says so when the shell files could not be listed", () => {
  const keys = ["ar/a/index.html"];
  const report = churnReport([{ op: "COPY", dst: keys[0] }], buildOf(keys));
  const { warning } = formatChurn(report, { copies: 1, deletes: 0, total: 1, prevCommit: null, curCommit: "c", shellChanged: null });
  assert.match(warning, /could not be listed/);
});

test("shellFilesChanged diffs the listed paths between two commits and survives a failing git", () => {
  const calls = [];
  const fake = (cmd, args) => {
    calls.push([cmd, ...args.slice(0, 2)].join(" "));
    return args[0] === "diff" ? "site/src/layouts/BaseLayout.astro\n\nsite/astro.config.mjs\n" : "";
  };
  assert.deepEqual(shellFilesChanged("p1", "c1", fake, ["site/src/layouts"]), ["site/src/layouts/BaseLayout.astro", "site/astro.config.mjs"]);
  assert.deepEqual(calls, ["git fetch --quiet", "git diff --name-only"]);
  assert.equal(shellFilesChanged("p1", "c1", () => { throw new Error("no history"); }, ["x"]), null);
  assert.deepEqual(shellFilesChanged("same", "same", fake, ["x"]), []);
  assert.equal(shellFilesChanged(null, "c1", fake, ["x"]), null);
});

test("the report counts the source files that changed, so a large publish can be compared with them", () => {
  const keys = ["ar/a/index.html"];
  const report = churnReport([{ op: "COPY", dst: keys[0] }], buildOf(keys));
  assert.match(formatChurn(report, { copies: 1, deletes: 0, total: 1, prevCommit: "p", curCommit: "c", shellChanged: [], sourceCount: 44 }).text, /Source files \(data and content\) changed since the last publish: 44\./);
  assert.doesNotMatch(formatChurn(report, { copies: 1, deletes: 0, total: 1, prevCommit: null, curCommit: null, shellChanged: [], sourceCount: null }).text, /Source files/);
  assert.deepEqual(SOURCE_PATHS, ["data", "content"]);
  const run = (cmd, args) => (args[0] === "diff" ? "data/person/a.yaml\ncontent/ar/person/a.md\n" : "");
  assert.equal(filesChanged("p", "c", SOURCE_PATHS, run).length, 2);
});

// ---- One-language publish (--only-lang) ----------------------------------------------------------------------------
import { scopeTo, langPrefixes } from "../batch/publish.mjs";

test("a one-language publish touches that language's pages and search index and nothing else", () => {
  const previous = {
    "es/a/index.html": "old", "es/gone/index.html": "x", "pagefind-es/pagefind.js": "p",
    "ar/a/index.html": "ar", "en/a/index.html": "en", "pagefind-ar/pagefind.js": "q",
    "api/v1/meta/counts.json": "c", "sitemap.xml": "s", "es-other/x": "z",
  };
  assert.deepEqual(langPrefixes("es"), ["es", "pagefind-es"]);
  const scoped = scopeTo(previous, langPrefixes("es"));
  assert.deepEqual(Object.keys(scoped).sort(), ["es/a/index.html", "es/gone/index.html", "pagefind-es/pagefind.js"]);
  // The build holds only Spanish: one changed page, one new, one page gone; the search index is unchanged.
  const desired = new Map([
    ["es/a/index.html", { path: "/d/es/a/index.html", sha: "new", cacheControl: "c" }],
    ["es/b/index.html", { path: "/d/es/b/index.html", sha: "b", cacheControl: "c" }],
    ["pagefind-es/pagefind.js", { path: "/d/pagefind-es/pagefind.js", sha: "p", cacheControl: "c" }],
  ]);
  const ops = diff(desired, scoped);
  assert.deepEqual(ops.map((o) => `${o.op} ${o.dst}`).sort(), ["COPY es/a/index.html", "COPY es/b/index.html", "DELETE es/gone/index.html"]);
  // Against the whole record the same build would delete every other language: the reason for the scope.
  assert.ok(diff(desired, previous).some((o) => o.op === "DELETE" && o.dst === "ar/a/index.html"));
  // The whole record is what is written back: the other languages, the API and the root files are still in it.
  applyToPrevious(previous, ops, desired);
  assert.equal(previous["es/a/index.html"], "new");
  assert.equal(previous["es/b/index.html"], "b");
  assert.equal("es/gone/index.html" in previous, false);
  for (const key of ["ar/a/index.html", "en/a/index.html", "pagefind-ar/pagefind.js", "api/v1/meta/counts.json", "sitemap.xml", "es-other/x"]) assert.ok(key in previous, key);
});

// ---- Shared-parts publish (--only-shared) --------------------------------------------------------------------------
import { scopeShared } from "../batch/publish.mjs";

test("a shared-parts publish touches no language's pages or search index", () => {
  const previous = {
    "es/a/index.html": "1", "ar/a/index.html": "1", "pagefind-es/pagefind.js": "1", "pagefind-ar/pagefind.js": "1",
    "api/v1/meta/counts.json": "1", "api/v1/gone.json": "1", "media/a.webp": "1", "timeline-data/es.json": "1",
    "sitemap-index.xml": "1", "sitemap-0.xml": "1", "feed.xml": "1", "espresso/x": "1",
  };
  const scoped = scopeShared(previous);
  assert.deepEqual(Object.keys(scoped).sort(), ["api/v1/gone.json", "api/v1/meta/counts.json", "espresso/x", "feed.xml", "media/a.webp", "sitemap-0.xml", "sitemap-index.xml", "timeline-data/es.json"]);
  // The build holds the shared parts only: one API file changed, one gone, the feed unchanged, no sitemap.
  const desired = new Map([
    ["api/v1/meta/counts.json", { sha: "2" }], ["media/a.webp", { sha: "1" }], ["timeline-data/es.json", { sha: "1" }], ["feed.xml", { sha: "1" }], ["espresso/x", { sha: "1" }],
  ]);
  // Without sitemaps in the build they are kept out of the comparison, so they are not deleted.
  const ops = diff(desired, scopeShared(previous, true));
  assert.deepEqual(ops.map((o) => `${o.op} ${o.dst}`).sort(), ["COPY api/v1/meta/counts.json", "DELETE api/v1/gone.json"]);
  // With the plain scope a build without sitemaps would delete them: that is why the publish keeps them out.
  assert.ok(diff(desired, scoped).some((o) => o.op === "DELETE" && o.dst === "sitemap-index.xml"));
  // The five language scopes and the shared scope together are the whole record, with nothing in two of them.
  const all = [...["ar", "en", "ur", "fr", "es", "tr", "id"].flatMap((l) => Object.keys(scopeTo(previous, langPrefixes(l)))), ...Object.keys(scoped)];
  assert.deepEqual(all.sort(), Object.keys(previous).sort());
});

test("splitDirect sends the COPY operations bigger than an archive to the bucket directly and leaves the rest", () => {
  const sizes = { "/d/big.ndjson": 162 * 1048576, "/d/edge.json": 20 * 1048576, "/d/small.json": 10 };
  const ops = [
    { op: "COPY", localPath: "/d/big.ndjson", dst: "api/v1/graph/nodes.ndjson" },
    { op: "COPY", localPath: "/d/edge.json", dst: "api/v1/edge.json" },
    { op: "COPY", localPath: "/d/small.json", dst: "api/v1/small.json" },
    { op: "DELETE", dst: "api/v1/gone.json" },
  ];
  const { direct, packed } = splitDirect(ops, 20 * 1048576, (path) => sizes[path]);
  assert.deepEqual(direct.map((o) => o.dst), ["api/v1/graph/nodes.ndjson"]);
  assert.deepEqual(packed.map((o) => o.dst), ["api/v1/edge.json", "api/v1/small.json", "api/v1/gone.json"]);
});

test("TRANSIENT_WORKER_ERROR recognises dropped connections but not bad archives", () => {
  assert.ok(TRANSIENT_WORKER_ERROR.test(JSON.stringify({ error: "Network connection lost." })));
  assert.ok(TRANSIENT_WORKER_ERROR.test(JSON.stringify({ error: "We encountered an internal error. Please try again. (10001)" })));
  assert.ok(!TRANSIENT_WORKER_ERROR.test(JSON.stringify({ error: "manifest.json missing" })));
});
