// The host's rules and request handler, against a bucket held in memory. Run: node --test workers/university/test/
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker, { forgetChannel } from "../src/index.js";
import { cacheControl, contentType, parseChannel, resolve, securityHeaders } from "../src/route.js";
import { memoryBucket } from "./fake-bucket.mjs";

const A = "20261209-0123456789a";
const B = "20261210-a707db02d7f-p";
const HASH = "sha256-" + "A".repeat(43) + "=";
const channel = (current, previous = null) => JSON.stringify({ format: "im.university.channel", version: 1, current, previous, commit: current.slice(9, 20), target: current.endsWith("-p") ? "preview" : "release", updatedAt: "2026-12-10T10:00:00Z" });
const release = (id, files) => Object.fromEntries(Object.entries(files).map(([path, body]) => [`university/r/${id}/${path}`, body]));
const filesOf = (tag) => ({ "index.html": `<title>root ${tag}</title>`, "en/index.html": `<title>en ${tag}</title>`, "404.html": "<p>404</p>", "sw.js": "self", [`assets/chunks/c-${tag}.js`]: `"${tag}"`, "assets/app.js": `app ${tag}`, "deploy-manifest.json": JSON.stringify({ scriptHashes: [HASH] }) });
const ask = (bucket, path, init = {}, env = {}) => worker.fetch(new Request(`https://university.islam.museum${path}`, init), { UNIVERSITY_BUCKET: bucket, ...env });

beforeEach(() => forgetChannel());

test("paths become keys inside the release, and nothing else does", () => {
  assert.deepEqual(resolve("/"), { type: "file", path: "index.html" });
  assert.deepEqual(resolve("/en/courses/ARB101/"), { type: "file", path: "en/courses/ARB101/index.html" });
  assert.deepEqual(resolve("/en"), { type: "redirect", location: "/en/" });
  assert.deepEqual(resolve("/assets/app.js"), { type: "file", path: "assets/app.js" });
  for (const bad of ["/../x", "/a//b", "/.env", "/a b", "/%2e%2e/x", "/a\\b", "/deploy-manifest.json", "/x/.git/config"]) assert.equal(resolve(bad).type, "bad", bad);
  assert.equal(contentType("x.woff2"), "font/woff2");
  assert.equal(contentType("x.exe"), "application/octet-stream");
  assert.equal(cacheControl("assets/fonts/a.woff2"), "public, max-age=31536000, immutable");
  assert.equal(cacheControl("sw.js"), "no-cache");
  assert.equal(cacheControl("en/index.html"), "public, max-age=60");
});

test("the pointer is accepted only in the programme's own format", () => {
  assert.equal(parseChannel(channel(A)).current, A);
  assert.equal(parseChannel(channel(B)).target, "preview");
  assert.equal(parseChannel(channel(A).replace("im.university.channel", "im.dive.channel")), null);
  assert.equal(parseChannel('{"format":"im.university.channel","version":1,"current":"../../ar"}'), null);
  assert.equal(parseChannel("not json"), null);
});

test("the policy allows only well-formed script hashes", () => {
  const csp = securityHeaders({ scriptHashes: [HASH, "'unsafe-inline'", "sha256-short"] })["content-security-policy"];
  // The script directive is exactly the site itself and the one well-formed hash: no 'unsafe-inline', no short hash.
  assert.equal(csp.split("; ").find((d) => d.startsWith("script-src")), `script-src 'self' '${HASH}'`);
  assert.ok(csp.includes("frame-ancestors 'none'"));
});

test("serves the live release with the host's headers, and reads nothing outside university/", async () => {
  const bucket = memoryBucket({ "university/channel.json": channel(B, A), ...release(A, filesOf("old")), ...release(B, filesOf("new")) });
  const page = await ask(bucket, "/en/");
  assert.equal(page.status, 200);
  assert.equal(await page.text(), "<title>en new</title>");
  assert.equal(page.headers.get("content-type"), "text/html; charset=utf-8");
  assert.ok(page.headers.get("content-security-policy").includes(HASH));
  assert.equal(page.headers.get("x-robots-tag"), "noindex, nofollow");
  const sw = await ask(bucket, "/sw.js");
  assert.equal(sw.headers.get("service-worker-allowed"), "/");
  assert.equal((await ask(bucket, "/en")).headers.get("location"), "/en/");
  assert.ok(bucket.reads.every((key) => key.startsWith("university/")), bucket.reads.join(", "));
});

test("a page of the release before still gets its hashed chunks, and nothing else of that release", async () => {
  const bucket = memoryBucket({ "university/channel.json": channel(B, A), ...release(A, { ...filesOf("old"), "en/only-old.html": "old" }), ...release(B, filesOf("new")) });
  assert.equal(await (await ask(bucket, "/assets/chunks/c-old.js")).text(), '"old"');
  assert.equal((await ask(bucket, "/en/only-old.html")).status, 404);
});

test("what is not there is the release's 404 page; nothing outside the release is reachable", async () => {
  const bucket = memoryBucket({ "university/channel.json": channel(A), ...release(A, filesOf("new")), "ar/index.html": "museum page", "dive/channel.json": "dive pointer" });
  const missing = await ask(bucket, "/nothing/here.js");
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), "<p>404</p>");
  for (const path of ["/../ar/index.html", "/..%2far/index.html", "//ar/index.html", "/../dive/channel.json", "/deploy-manifest.json"]) {
    const response = await ask(bucket, path);
    assert.equal(response.status, 404, path);
  }
  assert.ok(bucket.reads.every((key) => key.startsWith("university/")), bucket.reads.join(", "));
});

test("304 for a matching ETag, headers only for HEAD, 405 for anything that writes", async () => {
  const bucket = memoryBucket({ "university/channel.json": channel(A), ...release(A, filesOf("new")) });
  const first = await ask(bucket, "/assets/app.js");
  assert.equal((await ask(bucket, "/assets/app.js", { headers: { "if-none-match": first.headers.get("etag") } })).status, 304);
  const head = await ask(bucket, "/", { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  for (const method of ["POST", "PUT", "DELETE"]) assert.equal((await ask(bucket, "/", { method })).status, 405);
});

test("with nothing released it says so; a damaged pointer never replaces a good one; releases and rollbacks move with the pointer", async () => {
  const none = await ask(memoryBucket({}), "/");
  assert.equal(none.status, 503);
  assert.equal(none.headers.get("retry-after"), "60");
  forgetChannel();
  const bucket = memoryBucket({ "university/channel.json": channel(A), ...release(A, filesOf("old")), ...release(B, filesOf("new")) });
  assert.equal(await (await ask(bucket, "/")).text(), "<title>root old</title>");
  const realNow = Date.now;
  try {
    bucket.objects["university/channel.json"] = '{"format":"im.university.channel","version":1,"current":"../x"}';
    Date.now = () => realNow() + 31_000;
    assert.equal(await (await ask(bucket, "/")).text(), "<title>root old</title>");
    bucket.objects["university/channel.json"] = channel(B, A);
    Date.now = () => realNow() + 62_000;
    assert.equal(await (await ask(bucket, "/")).text(), "<title>root new</title>");
    assert.equal(JSON.parse(await (await ask(bucket, "/_channel")).text()).previous, A);
  } finally {
    Date.now = realNow;
  }
});

test("robots are kept out unless the environment says otherwise", async () => {
  const bucket = memoryBucket({ "university/channel.json": channel(A), ...release(A, filesOf("new")) });
  assert.equal(await (await ask(bucket, "/robots.txt")).text(), "User-agent: *\nDisallow: /\n");
  assert.equal((await ask(bucket, "/", {}, { ROBOTS: "allow" })).headers.get("x-robots-tag"), null);
});
