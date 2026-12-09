// The rules of releasing and rolling back, without a bucket. Run: node --test workers/dive/test/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { flatName, nextPointer, packToPublish, releaseIdOf, rollbackPointer } from "../publish.mjs";
import { CHANNEL_KEY, PREFIX, mediaKey, parseChannel, releaseKey } from "../src/route.js";

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

const A = "20261124-0123456789a";
const B = "20261125-a707db02d7f";
const NOW = "2026-11-25T21:00:00.000Z";

test("a release is named by its commit's date and hash", () => {
  assert.equal(releaseIdOf({ commit: "a707db02d7fe3919a07fa35d7541ea99e3ff065a", commitDate: "2026-11-25T15:39:32-05:00" }), B);
  for (const bad of [{}, { commit: "unknown", commitDate: "unknown" }, { commit: "a707db02d7f", commitDate: "" }, { commit: "../../ar", commitDate: "2026-11-25" }]) assert.throws(() => releaseIdOf(bad));
});

test("releasing remembers the release before, and releasing the live one again changes nothing", () => {
  const first = nextPointer(null, A, "0123456789a", NOW, "1");
  assert.deepEqual(first, { format: "im.dive.channel", version: 1, current: A, previous: null, commit: "0123456789a", updatedAt: NOW, run: "1" });
  const second = nextPointer(first, B, "a707db02d7f", NOW, "2");
  assert.equal(second.current, B);
  assert.equal(second.previous, A);
  assert.equal(nextPointer(second, B, "a707db02d7f", "later"), second);
  assert.throws(() => nextPointer(second, "latest", "x", NOW));
  // What is written is what the Worker reads.
  assert.equal(parseChannel(JSON.stringify(second)).current, B);
});

test("rolling back swaps the two, so rolling back twice returns to where it began", () => {
  const live = nextPointer(nextPointer(null, A, "0123456789a", NOW), B, "a707db02d7f", NOW);
  const back = rollbackPointer(live, NOW, "3");
  assert.equal(back.current, A);
  assert.equal(back.previous, B);
  assert.equal(rollbackPointer(back, NOW).current, B);
  assert.equal(parseChannel(JSON.stringify(back)).current, A);
  assert.throws(() => rollbackPointer(null, NOW), /nothing has been released/);
  assert.throws(() => rollbackPointer(nextPointer(null, A, "x", NOW), NOW), /no release before it/);
});

test("the publisher has no way to delete, and touches nothing outside dive/", () => {
  const source = readFileSync(new URL("../publish.mjs", import.meta.url), "utf8");
  const code = source.split("\n").filter((line) => !line.trim().startsWith("//")).join("\n");
  assert.ok(!/"rm"|"rb"|delete-object|"mv"|"sync"/.test(code), "no command that removes or moves objects");
  assert.ok(code.includes("if (!key.startsWith(PREFIX)) throw"), "every key is checked against the dive/ prefix");
  // Every address handed to the AWS CLI goes through that check.
  assert.equal((code.match(/s3:\/\//g) ?? []).length, 1);
  // It imports nothing of the games' host, and runs DIVE's own release check.
  assert.ok(!/workers\/games|from "\.\.\/games/.test(code));
  assert.ok(code.includes("gaming/games/dive/tools/check-release.mjs"));
});

test("every key the publisher can form starts with dive/", () => {
  assert.equal(PREFIX, "dive/");
  for (const key of [CHANNEL_KEY, releaseKey(A, "release.json"), releaseKey(A, ""), mediaKey("media/models/coral/x.glb"), mediaKey("media/tex/x.webp")]) assert.ok(key.startsWith("dive/"), key);
});

const entry = (path, body) => ({ path, bytes: body.length, sha256: sha(body) });

test("only the files the media manifest names, byte for byte, can be published as the pack", () => {
  const glb = Buffer.from("glTF binary");
  const sand = Buffer.from("sand");
  const info = Buffer.from('{"note":"x"}');
  const manifest = { format: "im.dive.media", version: 1, assets: [{ id: "coral/mussa", files: [entry("models/coral/mussa-costata.glb", glb), entry("tex/sand_01_c.1k.webp", sand)] }, { id: "sand_01", files: [entry("tex/sand_01_c.1k.webp", sand)] }], other_files: [entry("models/_info.json", info)] };
  // Found under their own paths, as on the machine that made them...
  const nested = { "/m/models/coral/mussa-costata.glb": glb, "/m/tex/sand_01_c.1k.webp": sand, "/m/models/_info.json": info };
  const out = packToPublish(manifest, "/m", (p) => nested[p], (p) => p in nested);
  // ...a file two assets share is published once, and the other files are published too.
  assert.deepEqual(out.map((f) => [f.key, f.contentType]), [["dive/media/models/coral/mussa-costata.glb", "model/gltf-binary"], ["dive/media/tex/sand_01_c.1k.webp", "image/webp"], ["dive/media/models/_info.json", "application/json; charset=utf-8"]]);
  assert.deepEqual(out.map((f) => f.file), ["models/coral/mussa-costata.glb", "tex/sand_01_c.1k.webp", "models/_info.json"]);
  // ...or under flat names.
  assert.equal(flatName("models/coral/mussa-costata.glb"), "models__coral__mussa-costata.glb");
  const flat = { "/d/models__coral__mussa-costata.glb": glb, "/d/tex__sand_01_c.1k.webp": sand, "/d/models___info.json": info };
  assert.equal(packToPublish(manifest, "/d", (p) => flat[p], (p) => p in flat).length, 3);
  // Not what the manifest records, missing, or recorded twice with different contents: refused.
  const tampered = { ...nested, "/m/models/coral/mussa-costata.glb": Buffer.from("something else") };
  assert.throws(() => packToPublish(manifest, "/m", (p) => tampered[p], (p) => p in tampered), /not the file the manifest records/);
  assert.throws(() => packToPublish(manifest, "/m", () => glb, () => false), /is not in/);
  const twice = { format: "im.dive.media", version: 1, assets: [{ id: "a", files: [entry("tex/sand_01_c.1k.webp", sand)] }], other_files: [entry("tex/sand_01_c.1k.webp", glb)] };
  assert.throws(() => packToPublish(twice, "/m", (p) => nested[p], (p) => p in nested), /recorded twice/);
  // A manifest of another format or version, or one that names nothing, is refused.
  assert.throws(() => packToPublish({ ...manifest, format: "im.play.art" }, "/m"), /not im\.dive\.media version 1/);
  assert.throws(() => packToPublish({ ...manifest, version: 2 }, "/m"), /not im\.dive\.media version 1/);
  assert.throws(() => packToPublish({ format: "im.dive.media", version: 1, assets: [], other_files: [] }, "/m"), /names no file/);
  assert.throws(() => packToPublish({ format: "im.dive.media", version: 1 }, "/m"), /names no file/);
});

test("a path that could leave the pack, or name some other kind of file, is refused before anything is read", () => {
  const body = Buffer.from("x");
  const refuse = (path) => assert.throws(() => packToPublish({ format: "im.dive.media", version: 1, assets: [{ id: "x", files: [{ path, bytes: 1, sha256: "0" }] }] }, "/m", () => body, () => true), /not a media file's path/, path);
  for (const path of ["../x.glb", "../../ar/index.html", "/etc/passwd.webp", "models/../x.glb", "tex/a__b.webp", "models__x.glb", "music/x.m4a", "models/x.exe", "models/x.gltf", "models/x.html", "x.glb", "models/Coral/x.glb", "models/.hidden.glb", "models//x.glb", "tex/x..webp", "tex/x.webp.js", "games/x.glb"]) refuse(path);
  // The other files are held to the same rule.
  assert.throws(() => packToPublish({ format: "im.dive.media", version: 1, assets: [], other_files: [{ path: "../x.glb", bytes: 1, sha256: "0" }] }, "/m", () => body, () => true), /not a media file's path/);
});

test("every path of the real media manifest is accepted", () => {
  const manifest = JSON.parse(readFileSync(fileURLToPath(new URL("../../../gaming/art/dive/manifest.json", import.meta.url)), "utf8"));
  const wanted = new Set([...manifest.assets.flatMap((a) => a.files), ...manifest.other_files].map((f) => f.path));
  assert.ok(wanted.size > 300, `${wanted.size} paths`);
  // Every path is checked before any file is read, so a read that returns the wrong bytes proves the paths all passed:
  // the refusal must be about the contents, never about a path.
  let asked = 0;
  assert.throws(() => packToPublish(manifest, "/m", () => Buffer.from("not the recorded bytes"), (p) => (asked++, true)), /not the file the manifest records/);
  assert.equal(asked, 1, "it stops at the first file whose contents differ");
  // With a manifest of the same paths and bytes that do match, all of them come out, once each, under dive/media/.
  const body = Buffer.from("stand-in");
  const same = { format: "im.dive.media", version: 1, assets: [{ id: "all", files: [...wanted].map((path) => entry(path, body)) }] };
  const out = packToPublish(same, "/m", () => body, () => true);
  assert.equal(out.length, wanted.size);
  for (const f of out) assert.ok(f.key.startsWith("dive/media/") && f.key === `dive/media/${f.file}`, f.key);
});
