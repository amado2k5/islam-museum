// A rehearsal of a whole release cycle: publish a release, publish a second, roll back, with the publisher's real
// code, a stand-in for the AWS CLI (fake-aws.mjs) and a folder for the bucket; then the Worker's real code serves
// that folder. It proves the steps fit together. It does not prove anything about R2 itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import worker, { forgetChannel } from "../src/index.js";
import { folderBucket } from "./fake-bucket.mjs";

const publisher = fileURLToPath(new URL("../publish.mjs", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "im-dive-e2e-"));
const bucketDir = join(work, "bucket");
const bin = join(work, "bin");
mkdirSync(bucketDir);
mkdirSync(bin);
cpSync(fileURLToPath(new URL("./fake-aws.mjs", import.meta.url)), join(bin, "aws"));
chmodSync(join(bin, "aws"), 0o755);
const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, FAKE_S3_ROOT: bucketDir, FAKE_S3_BUCKET: "test-bucket", FAKE_S3_LOG: join(work, "aws.log"), GITHUB_OUTPUT: "" };
const publish = (...args) => spawnSync("node", [publisher, ...args, "--bucket", "test-bucket", "--endpoint", "https://example.invalid"], { env, encoding: "utf8" });
const sha = (body) => createHash("sha256").update(body).digest("hex");

/** A small release folder with a correct manifest, as DIVE's build makes it (the layout gaming/games/dive/tools/check-release.mjs demands). */
function makeRelease(name, commit, date, text) {
  const dir = join(work, name);
  mkdirSync(join(dir, "data"), { recursive: true });
  mkdirSync(join(dir, "assets"));
  const files = {
    "index.html": `<title>${text}</title><script type="module" src="/assets/dive-${name}.js"></script>`,
    "404.html": '<p>404</p><a href="https://islam.museum/">islam.museum</a>',
    // As the compiler writes it (games/dive/tools/compile.ts): the format, and the first eleven characters of the commit.
    "data/world.json": JSON.stringify({ format: "im.dive.world", builtFrom: commit.slice(0, 11), ocean: text }),
    "data/index.json": "{}",
    [`assets/dive-${name}.js`]: `console.log("${text}")`,
  };
  const listed = [];
  for (const [path, body] of Object.entries(files)) {
    writeFileSync(join(dir, path), body);
    listed.push({ path, bytes: Buffer.byteLength(body), sha256: sha(body) });
  }
  listed.sort((a, b) => (a.path < b.path ? -1 : 1));
  const manifest = { format: "im.dive.release", version: 1, commit, commitDate: date, dirty: false, totalBytes: listed.reduce((n, f) => n + f.bytes, 0), files: listed };
  writeFileSync(join(dir, "release.json"), `${JSON.stringify(manifest, null, 1)}\n`);
  return dir;
}
const first = makeRelease("one", "0123456789abcdef0123456789abcdef01234567", "2026-11-24T10:00:00Z", "first");
const second = makeRelease("two", "a707db02d7fe3919a07fa35d7541ea99e3ff065a", "2026-11-25T10:00:00Z", "second");
const A = "20261124-0123456789a";
const B = "20261125-a707db02d7f";
const pointer = () => JSON.parse(readFileSync(join(bucketDir, "dive/channel.json"), "utf8"));
const ask = (path, init) => worker.fetch(new Request(`https://dive.islam.museum${path}`, init), { DIVE_BUCKET: folderBucket(bucketDir) });
const page = async () => {
  forgetChannel();
  return (await ask("/")).text();
};

test("a dry run writes nothing", () => {
  const out = publish("release", "--release", first, "--dry-run");
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, /nothing has been released/);
  assert.match(out.stdout, /would upload 5 files/);
  assert.match(out.stdout, new RegExp(`would make ${A} live`));
  assert.deepEqual(readdirSync(bucketDir), []);
});

test("the first release is uploaded, read back, checked, and only then made live", async () => {
  const out = publish("release", "--release", first, "--run", "11");
  assert.equal(out.status, 0, out.stderr + out.stdout);
  assert.match(out.stdout, /the bucket's copy of 20261124-0123456789a matches its manifest/);
  assert.deepEqual(pointer(), { format: "im.dive.channel", version: 1, current: A, previous: null, commit: "0123456789abcdef0123456789abcdef01234567", updatedAt: pointer().updatedAt, run: "11" });
  assert.equal(await page(), '<title>first</title><script type="module" src="/assets/dive-one.js"></script>');
  assert.equal(JSON.parse(await (await ask("/data/world.json")).text()).ocean, "first");
  // The manifest was the last file uploaded, and the pointer was written after everything else.
  const calls = readFileSync(env.FAKE_S3_LOG, "utf8").trim().split("\n").map((l) => JSON.parse(l).join(" "));
  const upload = calls.findIndex((c) => c.includes("--recursive") && c.includes("--exclude release.json") && c.includes(`s3://test-bucket/dive/r/${A}/`));
  const manifestUp = calls.findIndex((c) => c.includes(`release.json s3://test-bucket/dive/r/${A}/release.json`));
  const pointerUp = calls.findIndex((c) => c.includes("s3://test-bucket/dive/channel.json --only-show-errors --content-type"));
  assert.ok(upload >= 0 && upload < manifestUp && manifestUp < pointerUp, calls.join("\n"));
});

test("releasing the same build again uploads nothing and moves nothing", () => {
  const before = readFileSync(join(bucketDir, "dive/channel.json"), "utf8");
  const out = publish("release", "--release", first);
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, /already in the bucket, identical: nothing to upload/);
  assert.match(out.stdout, /already the live release/);
  assert.equal(readFileSync(join(bucketDir, "dive/channel.json"), "utf8"), before);
});

test("a second release goes live and the first stays in the bucket, untouched", async () => {
  const out = publish("release", "--release", second, "--run", "12");
  assert.equal(out.status, 0, out.stderr + out.stdout);
  assert.equal(pointer().current, B);
  assert.equal(pointer().previous, A);
  assert.match(await page(), /<title>second<\/title>/);
  assert.ok(existsSync(join(bucketDir, `dive/r/${A}/index.html`)));
  // A page of the first release still gets its own script from the release before.
  const old = await ask("/assets/dive-one.js");
  assert.equal(await old.text(), 'console.log("first")');
});

test("a release whose files do not match its manifest is refused before anything is uploaded", () => {
  const broken = makeRelease("three", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "2026-11-26T10:00:00Z", "third");
  writeFileSync(join(broken, "assets/dive-three.js"), "tampered");
  const out = publish("release", "--release", broken);
  assert.notEqual(out.status, 0);
  assert.ok(!existsSync(join(bucketDir, "dive/r/20261126-bbbbbbbbbbb")));
  assert.equal(pointer().current, B);
});

test("a release that carries media is refused: the pack travels on its own", () => {
  const media = makeRelease("five", "cccccccccccccccccccccccccccccccccccccccc", "2026-11-27T10:00:00Z", "fifth");
  const body = "glb";
  mkdirSync(join(media, "media"));
  writeFileSync(join(media, "media/x.glb"), body);
  const manifest = JSON.parse(readFileSync(join(media, "release.json"), "utf8"));
  manifest.files.push({ path: "media/x.glb", bytes: body.length, sha256: sha(body) });
  manifest.totalBytes += body.length;
  writeFileSync(join(media, "release.json"), JSON.stringify(manifest));
  const out = publish("release", "--release", media);
  assert.notEqual(out.status, 0);
  assert.ok(!existsSync(join(bucketDir, "dive/r/20261127-ccccccccccc")));
});

test("a release id already in the bucket with other contents is never overwritten", () => {
  const clash = makeRelease("four", "a707db02d7fe3919a07fa35d7541ea99e3ff065a", "2026-11-25T10:00:00Z", "an impostor");
  const out = publish("release", "--release", clash);
  assert.notEqual(out.status, 0);
  assert.match(out.stderr, /never overwritten/);
  assert.match(readFileSync(join(bucketDir, `dive/r/${B}/index.html`), "utf8"), /second/);
});

test("rolling back returns to the release before, and status reports it", async () => {
  const out = publish("rollback", "--run", "13");
  assert.equal(out.status, 0, out.stderr);
  assert.equal(pointer().current, A);
  assert.equal(pointer().previous, B);
  assert.match(await page(), /<title>first<\/title>/);
  const status = publish("status");
  assert.match(status.stdout, new RegExp(`live: ${A} \\(before it: ${B}\\)`));
});

test("a damaged pointer stops a release instead of being written over", () => {
  writeFileSync(join(bucketDir, "dive/channel.json"), "{ not a pointer");
  const out = publish("release", "--release", second);
  assert.notEqual(out.status, 0);
  assert.match(out.stderr, /not a well-formed pointer/);
  assert.equal(readFileSync(join(bucketDir, "dive/channel.json"), "utf8"), "{ not a pointer");
});

test("the media pack is uploaded only as the manifest records it, once, served for what it is, and replaced only when named", async () => {
  const dir = join(work, "pack");
  mkdirSync(dir);
  const files = [["models/coral/mussa-costata.glb", "g".repeat(3000)], ["tex/sand_01_c.1k.webp", "w".repeat(2000)], ["models/_info.json", '{"note":"x"}']];
  // As they come from the machine that made them: some under their own paths, some under flat names.
  mkdirSync(join(dir, "models/coral"), { recursive: true });
  writeFileSync(join(dir, files[0][0]), files[0][1]);
  writeFileSync(join(dir, files[1][0].replaceAll("/", "__")), files[1][1]);
  mkdirSync(join(dir, "models"), { recursive: true });
  writeFileSync(join(dir, files[2][0]), files[2][1]);
  const manifestFile = join(work, "media.json");
  const entries = files.map(([path, body]) => ({ path, bytes: Buffer.byteLength(body), sha256: sha(body) }));
  writeFileSync(manifestFile, JSON.stringify({ format: "im.dive.media", version: 1, assets: [{ id: "a", files: entries.slice(0, 2) }], other_files: entries.slice(2) }));
  const media = (...extra) => publish("media", "--dir", dir, "--manifest", manifestFile, ...extra);

  const dry = media("--dry-run");
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /would upload/);
  assert.ok(!existsSync(join(bucketDir, "dive/media")));

  const out = media();
  assert.equal(out.status, 0, out.stderr + out.stdout);
  assert.match(out.stdout, /3 media files checked against the manifest; 3 uploaded/);
  assert.equal(readFileSync(join(bucketDir, "dive/media/tex/sand_01_c.1k.webp"), "utf8"), "w".repeat(2000));
  const again = media();
  assert.match(again.stdout, /already in the bucket, identical/);
  assert.match(again.stdout, /0 uploaded/);
  // Every upload carried the type the name decides.
  const calls = readFileSync(env.FAKE_S3_LOG, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const typeOf = (suffix) => {
    const call = calls.find((c) => c.some((a) => a.endsWith(suffix)) && c.includes("--content-type"));
    return call[call.indexOf("--content-type") + 1];
  };
  assert.equal(typeOf("dive/media/models/coral/mussa-costata.glb"), "model/gltf-binary");
  assert.equal(typeOf("dive/media/tex/sand_01_c.1k.webp"), "image/webp");

  // The Worker serves it, whole and in spans, from the same folder.
  forgetChannel();
  const model = await ask("/media/models/coral/mussa-costata.glb");
  assert.equal(model.status, 200);
  assert.equal(model.headers.get("content-type"), "model/gltf-binary");
  const span = await ask("/media/models/coral/mussa-costata.glb", { headers: { range: "bytes=0-9" } });
  assert.equal(span.status, 206);
  assert.equal(span.headers.get("content-range"), "bytes 0-9/3000");

  // A file that is not what the manifest records is refused before anything is sent.
  writeFileSync(join(dir, "models/coral/mussa-costata.glb"), "something else");
  const wrong = media();
  assert.notEqual(wrong.status, 0);
  assert.match(wrong.stderr, /is not the file the manifest records/);
  assert.equal(readFileSync(join(bucketDir, "dive/media/models/coral/mussa-costata.glb"), "utf8"), "g".repeat(3000));
  // And a file already in the bucket with other contents is never written over...
  writeFileSync(join(dir, "models/coral/mussa-costata.glb"), "g".repeat(3000));
  writeFileSync(join(bucketDir, "dive/media/models/coral/mussa-costata.glb"), "tampered in the bucket");
  const clash = media();
  assert.notEqual(clash.status, 0);
  assert.match(clash.stderr, /not overwritten/);
  // ...unless that exact path is named in --replace, and then it reads back as sent.
  const other = media("--replace", "tex/sand_01_c.1k.webp");
  assert.notEqual(other.status, 0, "naming another path does not allow it");
  const replaced = media("--replace", "models/coral/mussa-costata.glb");
  assert.equal(replaced.status, 0, replaced.stderr + replaced.stdout);
  assert.match(replaced.stdout, /replacing .* as explicitly allowed/);
  assert.match(replaced.stdout, /1 uploaded/);
  assert.equal(readFileSync(join(bucketDir, "dive/media/models/coral/mussa-costata.glb"), "utf8"), "g".repeat(3000));
});

test("the media action takes the pack manifest and no other", () => {
  const manifestFile = join(work, "play-art.json");
  writeFileSync(manifestFile, JSON.stringify({ format: "im.play.art", assets: [{ id: "x", files: [{ path: "models/x.glb", bytes: 1, sha256: "0" }] }] }));
  const out = publish("media", "--dir", work, "--manifest", manifestFile);
  assert.notEqual(out.status, 0);
  assert.match(out.stderr, /not im\.dive\.media version 1/);
});

test("no call ever left dive/, and none removed anything", () => {
  const calls = readFileSync(env.FAKE_S3_LOG, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.ok(calls.length > 10);
  for (const call of calls) {
    assert.deepEqual(call.slice(0, 2), ["s3", "cp"]);
    for (const a of call.filter((x) => x.startsWith("s3://"))) assert.ok(a.startsWith("s3://test-bucket/dive/"), a);
  }
  assert.ok(!existsSync(join(bucketDir, "games")));
});
