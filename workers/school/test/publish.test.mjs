// The publisher, against a bucket that is a folder on disk (fake-store.mjs) and, once, through its real AWS CLI
// calls against a stand-in for the CLI (fake-aws.mjs). Then the Worker's real code serves what was published.
// It proves the steps fit together. It proves nothing about R2 itself: the first real proof is a UAT deploy.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { chmodSync, cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import worker, { forgetChannel } from "../src/index.js";
import { assertBucket, assertKey, awsStore, guarded, main, nextPointer, publish, rollbackPointer } from "../publish.mjs";
import { BUCKETS } from "../tools/environment.mjs";
import { pack } from "../tools/pack.mjs";
import { folderBucket } from "./fake-bucket.mjs";
import { folderStore } from "./fake-store.mjs";
import { COMMIT, COMMIT_B, META, makeSite, packDir, tempDir } from "./site.mjs";

const A = "20261216-0123456789a-p";
const B = "20261217-a707db02d7f-p";
const META_B = { commit: COMMIT_B, commitDate: "2026-12-17T09:00:00+00:00", run: "1002", node: "v22.0.0" };
const quiet = { log: () => {} };
function packed({ target = "preview", meta = META, ...site } = {}) {
  const out = packDir();
  pack(makeSite({ target, commit: meta.commit, ...site }), out, { target, ...meta });
  return out;
}
const lines = () => {
  const out = [];
  return { out, log: (line) => out.push(line), text: () => out.join("\n") };
};
const hashAll = (store) => Object.fromEntries(store.keys().map((key) => [key, createHash("sha256").update(readFileSync(join(store.root, key))).digest("hex")]));
const pointerIn = (store) => JSON.parse(readFileSync(join(store.root, "school/channel.json"), "utf8"));
const ask = (store, path) => {
  forgetChannel();
  return worker.fetch(new Request(`https://school.islam.museum${path}`), { SCHOOL_BUCKET: folderBucket(store.root) });
};

beforeEach(() => forgetChannel());

test("pointer moves: release, no-op re-release, rollback", () => {
  const p1 = nextPointer(null, "20261209-aaaaaaaaaaa", { commit: "a".repeat(40), target: "release" }, "t1", "7");
  assert.deepEqual(p1, { format: "im.school.channel", version: 1, current: "20261209-aaaaaaaaaaa", previous: null, commit: "a".repeat(40), target: "release", updatedAt: "t1", run: "7" });
  assert.equal(nextPointer(p1, "20261209-aaaaaaaaaaa", { commit: "a".repeat(40), target: "release" }, "t2"), p1);
  const p2 = nextPointer(p1, "20261210-bbbbbbbbbbb-p", { commit: "b".repeat(40), target: "preview" }, "t3");
  assert.equal(p2.previous, "20261209-aaaaaaaaaaa");
  const back = rollbackPointer(p2, "t4");
  assert.deepEqual([back.current, back.previous, back.target, back.commit], ["20261209-aaaaaaaaaaa", "20261210-bbbbbbbbbbb-p", "release", "aaaaaaaaaaa"]);
  assert.throws(() => rollbackPointer(p1, "t5"), /has no release before it to go back to/);
  assert.throws(() => rollbackPointer(null, "t5"), /nothing has been released/);
  assert.throws(() => nextPointer(null, "../x", {}, "t"), /is not a release id/);
  // Going back to a preview needs the same permission as publishing one.
  const p3 = nextPointer(p2, "20261211-ccccccccccc", { commit: "c".repeat(40), target: "release" }, "t6");
  assert.throws(() => rollbackPointer(p3, "t7"), /rolling back to it needs allow_preview/);
  assert.equal(rollbackPointer(p3, "t7", null, { allowPreview: true }).target, "preview");
});

test("a dry run writes nothing, and says what it would do", () => {
  const store = folderStore(tempDir());
  const said = lines();
  const result = publish({ action: "release", store, releaseDir: packed(), allowPreview: true, dry: true, log: said.log });
  assert.deepEqual(store.writes(), []);
  assert.deepEqual(store.keys(), []);
  assert.match(said.text(), /nothing has been released into islam-museum-school-uat yet/);
  assert.match(said.text(), /would upload 17 files, \d+\.\d\d MB, to islam-museum-school-uat\/school\/r\/20261216-0123456789a-p\//);
  assert.match(said.text(), new RegExp(`would make ${A} live \\(before it: none\\)`));
  assert.equal(result.releaseId, A);
  // The same with a release already live: still nothing written, by a release or by a rollback.
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  publish({ action: "release", store, releaseDir: packed({ meta: META_B, tag: "two" }), allowPreview: true, ...quiet });
  const before = hashAll(store);
  store.ops.length = 0;
  publish({ action: "rollback", store, allowPreview: true, dry: true, log: said.log });
  publish({ action: "release", store, releaseDir: packed({ meta: { ...META_B, commit: "c".repeat(40) }, tag: "three" }), allowPreview: true, dry: true, ...quiet });
  assert.deepEqual(store.writes(), []);
  assert.deepEqual(hashAll(store), before);
  assert.match(said.text(), new RegExp(`would roll back from ${B} to ${A}`));
});

test("a release is uploaded, its manifest last, read back and checked, and only then made live", async () => {
  const store = folderStore(tempDir());
  const said = lines();
  const result = publish({ action: "release", store, releaseDir: packed(), allowPreview: true, run: "55", now: "2026-12-16T12:00:00.000Z", log: said.log });
  assert.equal(result.releaseId, A);
  assert.deepEqual(store.ops.map((op) => op.slice(0, 2)), [
    ["read", "school/channel.json"],
    ["read", `school/r/${A}/deploy-manifest.json`],
    ["upload", `school/r/${A}/`],
    ["putFile", `school/r/${A}/deploy-manifest.json`],
    ["download", `school/r/${A}/`],
    ["write", "school/channel.json"],
  ]);
  assert.match(said.text(), new RegExp(`the bucket's copy of ${A} matches its manifest`));
  assert.deepEqual(pointerIn(store), { format: "im.school.channel", version: 1, current: A, previous: null, commit: COMMIT, target: "preview", updatedAt: "2026-12-16T12:00:00.000Z", run: "55" });
  assert.ok(store.keys().every((key) => key.startsWith("school/")));
  // The Worker's real code serves what was published.
  const page = await ask(store, "/en/");
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Placeholder one/);
  assert.equal((await ask(store, "/nothing/")).status, 404);
});

test("releasing the same build again uploads nothing and moves nothing", () => {
  const store = folderStore(tempDir());
  const dir = packed();
  publish({ action: "release", store, releaseDir: dir, allowPreview: true, ...quiet });
  const before = hashAll(store);
  store.ops.length = 0;
  const said = lines();
  publish({ action: "release", store, releaseDir: dir, allowPreview: true, log: said.log });
  assert.deepEqual(store.writes(), []);
  assert.deepEqual(hashAll(store), before);
  assert.match(said.text(), /already in the bucket, identical: nothing to upload/);
  assert.match(said.text(), /is already the live release: the pointer is left as it is/);
});

test("the same release built by another run is the same release: nothing is uploaded over it", () => {
  const store = folderStore(tempDir());
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  const before = hashAll(store);
  store.ops.length = 0;
  const said = lines();
  publish({ action: "release", store, releaseDir: packed({ meta: { ...META, run: "2002", node: "v22.9.9" } }), allowPreview: true, log: said.log });
  assert.deepEqual(store.writes(), []);
  assert.deepEqual(hashAll(store), before);
  assert.match(said.text(), /already in the bucket, identical \(built by run 1001\): nothing to upload/);
});

test("a release is never overwritten: the same id with other content is refused, and nothing is written", () => {
  const store = folderStore(tempDir());
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  const before = hashAll(store);
  store.ops.length = 0;
  // The same commit and date, so the same release id, but a page reads differently.
  assert.throws(() => publish({ action: "release", store, releaseDir: packed({ tag: "other" }), allowPreview: true, ...quiet }), new RegExp(`release ${A} is already in the bucket with other content \\(built by run 1001\\)\\. A release is never overwritten`));
  assert.deepEqual(store.writes(), []);
  assert.deepEqual(hashAll(store), before);
});

test("a second release goes live and the first stays in the bucket, untouched", async () => {
  const store = folderStore(tempDir());
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  const first = hashAll(store);
  publish({ action: "release", store, releaseDir: packed({ meta: META_B, tag: "two" }), allowPreview: true, run: "56", ...quiet });
  assert.deepEqual([pointerIn(store).current, pointerIn(store).previous, pointerIn(store).run], [B, A, "56"]);
  assert.match(await (await ask(store, "/en/")).text(), /Placeholder two/);
  const after = hashAll(store);
  for (const [key, hash] of Object.entries(first)) if (key !== "school/channel.json") assert.equal(after[key], hash, `${key} was changed or removed`);
});

test("rollback moves only the pointer: no file is uploaded, changed or removed", async () => {
  const store = folderStore(tempDir());
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  publish({ action: "release", store, releaseDir: packed({ meta: META_B, tag: "two" }), allowPreview: true, ...quiet });
  const before = hashAll(store);
  store.ops.length = 0;
  const said = lines();
  publish({ action: "rollback", store, allowPreview: true, run: "57", now: "2026-12-17T13:00:00.000Z", log: said.log });
  assert.deepEqual(store.writes().map((op) => op.slice(0, 2)), [["write", "school/channel.json"]]);
  assert.deepEqual(pointerIn(store), { format: "im.school.channel", version: 1, current: A, previous: B, commit: COMMIT.slice(0, 11), target: "preview", updatedAt: "2026-12-17T13:00:00.000Z", run: "57" });
  const after = hashAll(store);
  assert.deepEqual(Object.keys(after), Object.keys(before));
  for (const key of Object.keys(before)) if (key !== "school/channel.json") assert.equal(after[key], before[key], key);
  assert.match(await (await ask(store, "/en/")).text(), /Placeholder one/);
  assert.match(said.text(), new RegExp(`rolling back from ${B} to ${A}; no file is uploaded or removed`));
  // Rolling back again goes forward again: the two releases change places.
  publish({ action: "rollback", store, allowPreview: true, ...quiet });
  assert.equal(pointerIn(store).current, B);
});

test("rollback is refused when there is nothing to go back to, or the release before is gone or damaged", () => {
  const store = folderStore(tempDir());
  assert.throws(() => publish({ action: "rollback", store, ...quiet }), /nothing has been released, so there is nothing to roll back/);
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  assert.throws(() => publish({ action: "rollback", store, allowPreview: true, ...quiet }), /has no release before it to go back to/);
  publish({ action: "release", store, releaseDir: packed({ meta: META_B, tag: "two" }), allowPreview: true, ...quiet });
  const pointer = readFileSync(join(store.root, "school/channel.json"), "utf8");
  // (Removed here by the test, as a bucket lifecycle rule might: the publisher itself cannot remove anything.)
  rmSync(join(store.root, `school/r/${A}/deploy-manifest.json`));
  assert.throws(() => publish({ action: "rollback", store, allowPreview: true, ...quiet }), new RegExp(`release ${A} is not in the bucket any more, so the pointer is left where it is`));
  writeFileSync(join(store.root, `school/r/${A}/deploy-manifest.json`), JSON.stringify({ format: "im.school.release", version: 1, product: "school", target: "release" }));
  assert.throws(() => publish({ action: "rollback", store, allowPreview: true, ...quiet }), /has no usable deploy manifest of kind preview, so the pointer is left where it is/);
  assert.equal(readFileSync(join(store.root, "school/channel.json"), "utf8"), pointer);
});

test("a preview goes live only with allow-preview, by a release or by a rollback", () => {
  const store = folderStore(tempDir());
  assert.throws(() => publish({ action: "release", store, releaseDir: packed(), ...quiet }), /this is a preview \(every lesson an unreviewed draft\); publishing it needs allow_preview/);
  assert.deepEqual(store.writes(), []);
  // A reviewed release needs no such permission.
  const release = { commit: "c".repeat(40), commitDate: "2026-12-18T09:00:00+00:00", run: "1003", node: "v22.0.0" };
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  publish({ action: "release", store, releaseDir: packed({ target: "release", meta: release }), ...quiet });
  assert.equal(pointerIn(store).target, "release");
  assert.throws(() => publish({ action: "rollback", store, ...quiet }), /the release before is a preview .* rolling back to it needs allow_preview/);
  assert.equal(pointerIn(store).current, "20261218-ccccccccccc");
  publish({ action: "rollback", store, allowPreview: true, ...quiet });
  assert.equal(pointerIn(store).current, A);
});

test("a pack that does not match its manifest, or the expected commit or kind, is refused before anything is uploaded", () => {
  const store = folderStore(tempDir());
  const tampered = packed();
  writeFileSync(join(tampered, "en/index.html"), "<p>changed after packing</p>");
  assert.throws(() => publish({ action: "release", store, releaseDir: tampered, allowPreview: true, ...quiet }), /1 problem\(s\): not published/);
  assert.throws(() => publish({ action: "release", store, releaseDir: packed(), expectCommit: COMMIT_B, allowPreview: true, ...quiet }), /not published/);
  assert.throws(() => publish({ action: "release", store, releaseDir: packed(), expectTarget: "release", allowPreview: true, ...quiet }), /not published/);
  assert.throws(() => publish({ action: "release", store, allowPreview: true, ...quiet }), /release needs --release <dir>/);
  assert.deepEqual(store.writes(), []);
});

test("if the bucket's copy differs from what was uploaded, the pointer is not moved", () => {
  const store = folderStore(tempDir());
  const upload = store.upload.bind(store);
  // A store that damages one file on the way in.
  store.upload = (dir, prefix, files) => {
    upload(dir, prefix, files);
    writeFileSync(join(store.root, prefix, "en/index.html"), "damaged in transit");
  };
  assert.throws(() => publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet }), /1 problem\(s\): not published/);
  assert.ok(!existsSync(join(store.root, "school/channel.json")));
});

test("a damaged pointer in the bucket stops the run: it is never released over blindly", () => {
  const store = folderStore(tempDir());
  store.write("school/channel.json", '{"format":"im.university.channel"}');
  store.ops.length = 0;
  for (const action of ["status", "release", "rollback"]) assert.throws(() => publish({ action, store, releaseDir: packed(), allowPreview: true, ...quiet }), /is in the bucket and is not a well-formed pointer/, action);
  assert.deepEqual(store.writes(), []);
});

test("refuses any bucket but the school's own two, by exact name", () => {
  assert.deepEqual(BUCKETS, ["islam-museum-school", "islam-museum-school-uat"]);
  for (const bucket of BUCKETS) assert.equal(assertBucket(bucket), bucket);
  for (const bucket of ["islam-museum-search", "islam-museum-uat", "islam-museum", "islam-museum-school-uat2", "islam-museum-school/", "islam-museum-school ", "Islam-Museum-School", "islam-museum-school-production", "x-islam-museum-school", "", undefined, null]) {
    assert.throws(() => assertBucket(bucket), /the school publishes only to islam-museum-school or islam-museum-school-uat/, String(bucket));
    const store = folderStore(tempDir());
    store.bucket = bucket;
    assert.throws(() => publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet }), /refusing the bucket/, String(bucket));
    assert.deepEqual(store.ops, [], `the bucket ${bucket} was touched`);
  }
  // The command line refuses before a store is even made.
  let made = 0;
  const makeStore = () => {
    made += 1;
    return folderStore(tempDir());
  };
  assert.throws(() => main(["status", "--bucket", "islam-museum-search", "--endpoint", "https://example.invalid"], { makeStore, ...quiet }), /refusing the bucket "islam-museum-search"/);
  assert.throws(() => main(["release", "--bucket", "islam-museum-uat", "--endpoint", "https://example.invalid", "--release", packed()], { makeStore, ...quiet }), /refusing the bucket "islam-museum-uat"/);
  assert.equal(made, 0);
});

test("refuses any key outside school/", () => {
  for (const key of ["school/channel.json", "school/r/20261216-0123456789a-p/", "school/r/20261216-0123456789a-p/en/index.html"]) assert.equal(assertKey(key), key);
  for (const key of ["university/channel.json", "dive/r/x/index.html", "games/channel.json", "ar/index.html", "channel.json", "/school/channel.json", "schoolx/channel.json", "school", "school/../university/channel.json", "school/r/../../x", "school//x", "school/./x", "school/a b", "school/a%2e", "", null, undefined]) {
    assert.throws(() => assertKey(key), /it is not under school\//, String(key));
  }
  // Whatever the code above it asks for, a guarded store passes nothing else on.
  const store = folderStore(tempDir());
  const safe = guarded(store);
  for (const call of [() => safe.read("university/channel.json"), () => safe.write("channel.json", "x"), () => safe.upload("/tmp", "university/r/x/", []), () => safe.putFile("/tmp/x", "dive/x"), () => safe.download("", "/tmp")]) assert.throws(call, /it is not under school\//);
  assert.deepEqual(store.ops, []);
});

test("the publisher has no way to delete: not in its store, not in its source, not in a whole release cycle", () => {
  const source = readFileSync(new URL("../publish.mjs", import.meta.url), "utf8");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((line) => line.replace(/(^|\s)\/\/.*$/, "")).join("\n");
  // The only AWS CLI call is "s3 cp"; nothing that removes, moves or mirrors.
  assert.deepEqual([...new Set([...code.matchAll(/\["s3",\s*"([a-z]+)"/g)].map((m) => m[1]))], ["cp"]);
  for (const forbidden of ['"rm"', '"mv"', '"sync"', '"rb"', "s3api", "--delete", "delete-object", "DeleteObject", "wrangler", "r2 object"]) assert.ok(!code.includes(forbidden), `publish.mjs has ${forbidden}`);
  // What it removes on this machine is its own temporary folders, nothing else.
  assert.deepEqual([...code.matchAll(/rmSync\(([a-z]+),/g)].map((m) => m[1]).sort(), ["back", "dir"]);
  assert.deepEqual(Object.keys(guarded(folderStore(tempDir()))).sort(), ["bucket", "download", "putFile", "read", "upload", "write"]);
});

test("status reads the pointer and writes nothing", () => {
  const store = folderStore(tempDir());
  const said = lines();
  assert.equal(publish({ action: "status", store, log: said.log }).releaseId, null);
  publish({ action: "release", store, releaseDir: packed(), allowPreview: true, ...quiet });
  store.ops.length = 0;
  assert.equal(publish({ action: "status", store, log: said.log }).releaseId, A);
  assert.deepEqual(store.ops, [["read", "school/channel.json"]]);
  assert.match(said.text(), new RegExp(`live in islam-museum-school-uat: ${A} \\(preview; before it: none\\)`));
  assert.throws(() => publish({ action: "delete", store, ...quiet }), /unknown action "delete"/);
});

test("the command line: usage, the workflow's outputs, and the real AWS CLI calls against a stand-in", async () => {
  assert.throws(() => main(["release"]), (e) => e.usage === true && /usage: node workers\/school\/publish\.mjs/.test(e.message));
  assert.throws(() => main(["delete", "--bucket", "islam-museum-school-uat", "--endpoint", "https://example.invalid"]), (e) => e.usage === true);

  // The stand-in CLI: a script named "aws" that copies between folders and logs every call.
  const work = tempDir();
  const bin = join(work, "aws");
  cpSync(fileURLToPath(new URL("./fake-aws.mjs", import.meta.url)), bin);
  chmodSync(bin, 0o755);
  const root = join(work, "bucket");
  const saved = { ...process.env };
  Object.assign(process.env, { FAKE_S3_ROOT: root, FAKE_S3_BUCKET: "islam-museum-school-uat", FAKE_S3_LOG: join(work, "aws.log") });
  try {
    const makeStore = (options) => awsStore({ ...options, bin });
    const output = join(work, "github-output");
    const run = (...argv) => main([...argv, "--bucket", "islam-museum-school-uat", "--endpoint", "https://example.invalid"], { makeStore, env: { GITHUB_OUTPUT: output }, ...quiet });
    assert.equal(run("status").releaseId, null);
    run("release", "--release", packed(), "--allow-preview", "--dry-run");
    assert.ok(!existsSync(root), "a dry run wrote to the bucket");
    run("release", "--release", packed(), "--allow-preview", "--expect-commit", COMMIT, "--target", "preview", "--run", "77");
    run("release", "--release", packed({ meta: META_B, tag: "two" }), "--allow-preview");
    run("rollback", "--allow-preview");
    assert.equal(readFileSync(output, "utf8"), [A, A, B, A].map((id) => `release_id=${id}\ntarget=preview\n`).join(""));
    const pointer = JSON.parse(readFileSync(join(root, "school/channel.json"), "utf8"));
    assert.deepEqual([pointer.current, pointer.previous], [A, B]);
    forgetChannel();
    const page = await worker.fetch(new Request("https://school.islam.museum/en/"), { SCHOOL_BUCKET: folderBucket(root) });
    assert.match(await page.text(), /Placeholder one/);
    // Both releases are whole in the bucket: every file of each pack, and its manifest.
    for (const id of [A, B]) assert.equal(readdirSync(join(root, "school/r", id), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length, 18, id);

    // An object that is not there reads as "nothing yet"; any other failure stops the run and is never taken for it.
    const store = awsStore({ bucket: "islam-museum-school-uat", endpoint: "https://example.invalid", bin });
    assert.equal(store.read("school/r/20261231-fffffffffff/deploy-manifest.json"), null);
    process.env.FAKE_S3_BUCKET = "another-bucket-entirely";
    assert.throws(() => store.read("school/channel.json"), /could not read school\/channel\.json: fake aws: unexpected bucket islam-museum-school-uat/);
    assert.throws(() => run("status"), /could not read school\/channel\.json/);
    assert.throws(() => run("rollback", "--allow-preview"), /could not read school\/channel\.json/);
    process.env.FAKE_S3_BUCKET = "islam-museum-school-uat";
    const missingBucket = join(work, "aws-no-bucket");
    writeFileSync(missingBucket, '#!/bin/sh\necho "An error occurred (NoSuchBucket) when calling the GetObject operation: The specified bucket does not exist" >&2\nexit 1\n');
    chmodSync(missingBucket, 0o755);
    assert.throws(() => awsStore({ bucket: "islam-museum-school-uat", endpoint: "https://example.invalid", bin: missingBucket }).read("school/channel.json"), /could not read school\/channel\.json: .*NoSuchBucket/);

    const calls = readFileSync(join(work, "aws.log"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
    // Every call is "s3 cp" to or from the school's bucket, under school/, at the given endpoint.
    for (const call of calls) {
      assert.deepEqual(call.slice(0, 2), ["s3", "cp"]);
      assert.deepEqual(call.slice(-2), ["--endpoint-url", "https://example.invalid"]);
      for (const address of call.filter((a) => a.startsWith("s3://"))) assert.ok(address.startsWith("s3://islam-museum-school-uat/school/"), address);
    }
    const joined = calls.map((call) => call.join(" "));
    // For the first release: the files (each kind with its type), then the manifest, then the read-back, then the pointer.
    const upload = joined.findIndex((c) => c.includes("--recursive") && c.includes(`s3://islam-museum-school-uat/school/r/${A}/`) && c.includes("--exclude deploy-manifest.json") && c.includes("--include *.html") && c.includes("--content-type text/html; charset=utf-8"));
    const manifestUp = joined.findIndex((c) => c.includes(`deploy-manifest.json s3://islam-museum-school-uat/school/r/${A}/deploy-manifest.json`));
    const readBack = joined.findIndex((c) => c.startsWith(`s3 cp s3://islam-museum-school-uat/school/r/${A}/ `) && c.includes("--recursive"));
    const pointerUp = joined.findIndex((c) => c.includes("s3://islam-museum-school-uat/school/channel.json --only-show-errors --content-type application/json --cache-control no-store"));
    assert.ok(upload >= 0 && upload < manifestUp && manifestUp < readBack && readBack < pointerUp, joined.join("\n"));
  } finally {
    for (const key of ["FAKE_S3_ROOT", "FAKE_S3_BUCKET", "FAKE_S3_LOG"]) if (key in saved) process.env[key] = saved[key]; else delete process.env[key];
  }
});
