// The request handler against a bucket held in memory. Run: node --test workers/dive/test/
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker, { forgetChannel } from "../src/index.js";
import { memoryBucket } from "./fake-bucket.mjs";

const A = "20261124-0123456789a";
const B = "20261125-a707db02d7f";
const channel = (current, previous = null) => JSON.stringify({ format: "im.dive.channel", version: 1, current, previous, commit: current.slice(9), updatedAt: "2026-11-25T20:00:00Z" });
const release = (id, files) => Object.fromEntries(Object.entries(files).map(([path, body]) => [`dive/r/${id}/${path}`, body]));
const filesOf = (tag) => ({ "index.html": `<title>DIVE ${tag}</title>`, "404.html": "<p>404</p>", "data/world.json": `{"ocean":"${tag}"}`, "data/index.json": "{}", [`assets/dive-${tag}.js`]: `console.log("${tag}")`, "release.json": `{"release":"${tag}"}` });
const ask = (bucket, path, init = {}, env = {}) => worker.fetch(new Request(`https://dive.islam.museum${path}`, init), { DIVE_BUCKET: bucket, ...env });

beforeEach(() => forgetChannel());

test("serves the live release with the host's headers", async () => {
  const bucket = memoryBucket({ "dive/channel.json": channel(B, A), ...release(A, filesOf("old")), ...release(B, filesOf("new")) });
  const page = await ask(bucket, "/");
  assert.equal(page.status, 200);
  assert.equal(await page.text(), "<title>DIVE new</title>");
  assert.equal(page.headers.get("content-type"), "text/html; charset=utf-8");
  assert.equal(page.headers.get("cache-control"), "public, max-age=60");
  assert.ok(page.headers.get("content-security-policy").startsWith("default-src 'none'"));
  assert.equal(page.headers.get("x-content-type-options"), "nosniff");
  assert.equal(page.headers.get("x-robots-tag"), "noindex");
  const world = await ask(bucket, "/data/world.json");
  assert.equal(world.status, 200);
  assert.equal(world.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(await world.text(), '{"ocean":"new"}');
  const script = await ask(bucket, "/assets/dive-new.js");
  assert.equal(script.headers.get("content-type"), "text/javascript; charset=utf-8");
  assert.equal(script.headers.get("cache-control"), "public, max-age=31536000, immutable");
  assert.equal((await ask(bucket, "/data")).headers.get("location"), "/data/");
  assert.equal((await ask(bucket, "/data?lang=ar")).headers.get("location"), "/data/?lang=ar");
  // Every object read was under dive/, and none was in the games' folder.
  assert.ok(bucket.reads.every((key) => key.startsWith("dive/")), bucket.reads.join(", "));
  assert.ok(bucket.reads.every((key) => !key.startsWith("games/")), bucket.reads.join(", "));
});

test("a page from the release before still gets its own scripts, and only its scripts", async () => {
  const bucket = memoryBucket({ "dive/channel.json": channel(B, A), ...release(A, filesOf("old")), ...release(B, filesOf("new")) });
  const old = await ask(bucket, "/assets/dive-old.js");
  assert.equal(old.status, 200);
  assert.equal(await old.text(), 'console.log("old")');
  // A file that exists only in the release before is not served: everything but assets/ comes from the live release alone.
  const only = memoryBucket({ "dive/channel.json": channel(B, A), ...release(A, { ...filesOf("old"), "data/extra.json": "old extra" }), ...release(B, filesOf("new")) });
  assert.equal((await ask(only, "/data/extra.json")).status, 404);
});

test("what is not there is a 404 with the release's own page, and nothing outside the release is reachable", async () => {
  const bucket = memoryBucket({ "dive/channel.json": channel(B), ...release(B, filesOf("new")), "ar/index.html": "the museum's Arabic home page", "api/v1/meta/counts.json": "{}", "games/channel.json": "the games' pointer" });
  const missing = await ask(bucket, "/nothing/here.js");
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), "<p>404</p>");
  assert.equal(missing.headers.get("cache-control"), "no-store");
  for (const path of ["/../ar/index.html", "/..%2f..%2far/index.html", "/.env", "//ar/index.html", "/a b", "/../games/channel.json"]) {
    const response = await ask(bucket, path);
    assert.equal(response.status, 404, path);
    const text = await response.text();
    assert.notEqual(text, "the museum's Arabic home page");
    assert.notEqual(text, "the games' pointer");
  }
  assert.ok(bucket.reads.every((key) => key.startsWith("dive/")), bucket.reads.join(", "));
});

test("answers 304 to a matching ETag, nothing but headers to HEAD, and 405 to anything that writes", async () => {
  const bucket = memoryBucket({ "dive/channel.json": channel(B), ...release(B, filesOf("new")) });
  const first = await ask(bucket, "/assets/dive-new.js");
  const again = await ask(bucket, "/assets/dive-new.js", { headers: { "if-none-match": first.headers.get("etag") } });
  assert.equal(again.status, 304);
  assert.equal(await again.text(), "");
  const head = await ask(bucket, "/", { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  for (const method of ["POST", "PUT", "DELETE", "PATCH"]) {
    const refused = await ask(bucket, "/", { method });
    assert.equal(refused.status, 405, method);
    assert.equal(refused.headers.get("allow"), "GET, HEAD");
  }
});

test("with nothing released it says so, and a damaged pointer never replaces a good one", async () => {
  const empty = memoryBucket({});
  const none = await ask(empty, "/");
  assert.equal(none.status, 503);
  assert.equal(none.headers.get("retry-after"), "60");
  assert.ok(none.headers.get("content-security-policy"));

  forgetChannel();
  const bucket = memoryBucket({ "dive/channel.json": channel(B), ...release(B, filesOf("new")) });
  assert.equal((await ask(bucket, "/")).status, 200);
  // The pointer is damaged, so the release already known keeps being served.
  bucket.objects["dive/channel.json"] = '{"format":"im.dive.channel","version":1,"current":"../../ar"}';
  const realNow = Date.now;
  try {
    Date.now = () => realNow() + 60_000;
    assert.equal(await (await ask(bucket, "/")).text(), "<title>DIVE new</title>");
  } finally {
    Date.now = realNow;
  }
});

test("a pointer in the games' format is not accepted as DIVE's", async () => {
  const bucket = memoryBucket({ "dive/channel.json": channel(B).replace("im.dive.channel", "im.play.channel"), ...release(B, filesOf("new")) });
  assert.equal((await ask(bucket, "/")).status, 503);
});

test("a release goes live when the pointer changes, and rolls back the same way", async () => {
  const bucket = memoryBucket({ "dive/channel.json": channel(A), ...release(A, filesOf("old")), ...release(B, filesOf("new")) });
  assert.equal(await (await ask(bucket, "/")).text(), "<title>DIVE old</title>");
  bucket.objects["dive/channel.json"] = channel(B, A);
  // Within the pointer's lifetime a running copy still serves what it knew.
  assert.equal(await (await ask(bucket, "/")).text(), "<title>DIVE old</title>");
  const realNow = Date.now;
  try {
    Date.now = () => realNow() + 31_000;
    assert.equal(await (await ask(bucket, "/")).text(), "<title>DIVE new</title>");
    assert.deepEqual(JSON.parse(await (await ask(bucket, "/_channel")).text()).previous, A);
    bucket.objects["dive/channel.json"] = channel(A, B);
    Date.now = () => realNow() + 62_000;
    assert.equal(await (await ask(bucket, "/")).text(), "<title>DIVE old</title>");
  } finally {
    Date.now = realNow;
  }
});

test("UAT and production both tell robots to stay out while DIVE is a prototype", async () => {
  const bucket = memoryBucket({ "dive/channel.json": channel(B), ...release(B, filesOf("new")) });
  const robots = await ask(bucket, "/robots.txt", {}, { ROBOTS: "disallow" });
  assert.equal(await robots.text(), "User-agent: *\nDisallow: /\n");
  const allowed = await ask(bucket, "/", {}, { ROBOTS: "allow" });
  assert.equal(allowed.headers.get("x-robots-tag"), null);
  // No outside origin can be added to the policy by a variable: media always comes from the host's own address.
  const other = await ask(bucket, "/", {}, { MUSIC_ORIGIN: "https://media.islam.museum" });
  assert.ok(other.headers.get("content-security-policy").includes("media-src 'self';"));
  assert.ok(!other.headers.get("content-security-policy").includes("media.islam.museum"));
});

test("serves the media pack from dive/media, whole or in spans, with no release needed", async () => {
  const model = "0123456789".repeat(100);
  const path = "/media/models/coral/mussa-costata.glb";
  const bucket = memoryBucket({ "dive/media/models/coral/mussa-costata.glb": model, "dive/media/tex/sand_01_c.1k.webp": "webp", "media/models/secret.glb": "not under dive/", "games/media/models/x.glb": "the games' media" });
  const whole = await ask(bucket, path);
  assert.equal(whole.status, 200);
  assert.equal(whole.headers.get("content-type"), "model/gltf-binary");
  assert.equal(whole.headers.get("accept-ranges"), "bytes");
  assert.equal(whole.headers.get("content-length"), "1000");
  assert.equal(whole.headers.get("cache-control"), "public, max-age=86400");
  assert.ok(whole.headers.get("content-security-policy"));
  assert.equal(whole.headers.get("access-control-allow-origin"), null, "nothing is shared with another origin");
  assert.equal((await whole.text()).length, 1000);
  const span = await ask(bucket, path, { headers: { range: "bytes=10-19" } });
  assert.equal(span.status, 206);
  assert.equal(span.headers.get("content-range"), "bytes 10-19/1000");
  assert.equal(await span.text(), "0123456789");
  const tail = await ask(bucket, path, { headers: { range: "bytes=-5" } });
  assert.equal(tail.headers.get("content-range"), "bytes 995-999/1000");
  assert.equal(await tail.text(), "56789");
  const open = await ask(bucket, path, { headers: { range: "bytes=990-" } });
  assert.equal(open.headers.get("content-range"), "bytes 990-999/1000");
  const beyond = await ask(bucket, path, { headers: { range: "bytes=5000-6000" } });
  assert.equal(beyond.status, 416);
  assert.equal(beyond.headers.get("content-range"), "bytes */1000");
  const head = await ask(bucket, path, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  assert.equal((await ask(bucket, path, { headers: { "if-none-match": whole.headers.get("etag") } })).status, 304);
  assert.equal((await ask(bucket, "/media/tex/sand_01_c.1k.webp")).headers.get("content-type"), "image/webp");
  assert.equal((await ask(bucket, "/media/models/coral/nothing.glb")).status, 404);
  // Only what is under dive/ can be reached, here as everywhere; the games' media is not DIVE's.
  assert.equal((await ask(bucket, "/media/models/secret.glb")).status, 404);
  assert.ok(bucket.reads.every((key) => key.startsWith("dive/")), bucket.reads.join(", "));
});
