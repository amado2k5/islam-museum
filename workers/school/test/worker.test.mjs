// The host's request handler, against a bucket held in memory.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker, { CHANNEL_TTL_MS, RETRY_MS, forgetChannel } from "../src/index.js";
import { SECURITY_HEADERS } from "../src/route.js";
import { memoryBucket } from "./fake-bucket.mjs";

const A = "20261209-0123456789a";
const A2 = "20261211-bbbbbbbbbbb";
const P = "20261210-a707db02d7f-p";
const P2 = "20261212-ccccccccccc-p";
const KEY = "0f3b5ca52bac4d7e9a1b2c3d4e5f6a7b";
const kindOf = (id) => (id.endsWith("-p") ? "preview" : "release");
const channel = (current, previous = null) => JSON.stringify({ format: "im.school.channel", version: 1, current, previous, commit: current.slice(9, 20), target: kindOf(current), updatedAt: "2026-12-16T10:00:00Z" });
const manifestOf = (id, over = {}) => JSON.stringify({ format: "im.school.release", version: 1, product: "school", target: kindOf(id), files: [], ...over });
const release = (id, files) => Object.fromEntries(Object.entries({ "deploy-manifest.json": manifestOf(id), ...files }).map(([path, body]) => [`school/r/${id}/${path}`, body]));
const AUDIO = Buffer.from(Array.from({ length: 1000 }, (_, i) => i % 251));
const filesOf = (tag) => ({
  "index.html": `<title>stub ${tag}</title>`,
  "en/index.html": `<title>home ${tag}</title>`,
  "en/about/index.html": `<title>about ${tag}</title>`,
  "404.html": `<title>not here ${tag}</title>`,
  "sw.js": "self",
  "robots.txt": `User-agent: *\nAllow: /\n# ${tag}\n`,
  "llms.txt": "# School",
  "sitemap.xml": "<sitemapindex/>",
  "site.webmanifest": "{}",
  "favicon.svg": "<svg/>",
  "build.json": "{}",
  "offline/manifest.json": "{}",
  [`assets/app.${tag}.js`]: `"${tag}"`,
  "assets/site.VB2UAZBR.css": "body{}",
  "assets/fonts/a.XD2DM5SQ.woff2": "font",
  "assets/plain.css": "unhashed",
  "assets/audio/l1.K7Q2M4XA.mp3": AUDIO,
  "media/l2.m4a": AUDIO,
});
// Tags are eight capitals, like a bundler's hash, so assets/app.<tag>.js is a hashed asset.
const OLD = "OLDOLDAA";
const NEW = "NEWNEWAA";
const ask = (bucket, path, init = {}, env = {}) => worker.fetch(new Request(`https://school.islam.museum${path}`, init), { SCHOOL_BUCKET: bucket, ...env });
const live = (id = P, tag = NEW) => memoryBucket({ "school/channel.json": channel(id), ...release(id, filesOf(tag)) });

beforeEach(() => forgetChannel());

test("serves the live release, and reads nothing outside school/", async () => {
  const bucket = memoryBucket({ "school/channel.json": channel(P, A), ...release(A, filesOf(OLD)), ...release(P, filesOf(NEW)), "en/index.html": "a museum page", "university/channel.json": "another product's pointer" });
  const page = await ask(bucket, "/en/");
  assert.equal(page.status, 200);
  assert.equal(await page.text(), `<title>home ${NEW}</title>`);
  assert.equal(page.headers.get("content-type"), "text/html; charset=utf-8");
  assert.equal(await (await ask(bucket, "/en/about/")).text(), `<title>about ${NEW}</title>`);
  assert.equal(await (await ask(bucket, `/assets/app.${NEW}.js`)).text(), `"${NEW}"`);
  assert.ok(bucket.reads.length > 0 && bucket.reads.every((key) => key.startsWith("school/")), bucket.reads.join(", "));
});

test("/ redirects (308) to /en/; a page asked for without its slash redirects (308) to the slash form", async () => {
  const bucket = live();
  const root = await ask(bucket, "/");
  assert.equal(root.status, 308);
  assert.equal(root.headers.get("location"), "/en/");
  assert.equal(await root.text(), "");
  const slashless = await ask(bucket, "/en/about?ui=ar");
  assert.equal(slashless.status, 308);
  assert.equal(slashless.headers.get("location"), "/en/about/?ui=ar");
  assert.equal((await ask(bucket, "/en")).headers.get("location"), "/en/");
  // The bare host redirects even before anything is released: the answer does not depend on the bucket.
  forgetChannel();
  assert.equal((await ask(memoryBucket({}), "/")).status, 308);
});

test("an unknown path is the release's own 404 page with status 404: never a soft 200, never a redirect", async () => {
  const bucket = live();
  for (const path of ["/nothing/", "/nothing", "/en/nothing/here/", "/assets/missing.AAAAAAAA.js", "/en/about/extra.html", "/assets", "/assets/"]) {
    const response = await ask(bucket, path);
    assert.equal(response.status, 404, path);
    assert.equal(await response.text(), `<title>not here ${NEW}</title>`, path);
    assert.equal(response.headers.get("content-type"), "text/html; charset=utf-8", path);
    assert.equal(response.headers.get("cache-control"), "no-store", path);
    assert.equal(response.headers.get("location"), null, path);
  }
});

test("nothing outside the release is reachable, and the deploy manifest is not for visitors", async () => {
  const bucket = memoryBucket({ "school/channel.json": channel(P), ...release(P, filesOf(NEW)), "ar/index.html": "museum page", "school/secret.txt": "not in a release", "university/channel.json": "x" });
  for (const path of ["/../ar/index.html", "/..%2far/index.html", "//ar/index.html", "/../university/channel.json", "/deploy-manifest.json", "/channel.json", "/secret.txt", "/.env", "/en/.hidden/x.html", "/r/" + P + "/en/index.html"]) {
    const response = await ask(bucket, path);
    assert.equal(response.status, 404, path);
  }
  assert.ok(bucket.reads.every((key) => key.startsWith("school/")), bucket.reads.join(", "));
  assert.ok(!bucket.reads.includes("school/secret.txt"));
});

test("GET and HEAD only: anything else is 405 and never touches the bucket", async () => {
  const bucket = live();
  for (const method of ["POST", "PUT", "DELETE", "PATCH", "OPTIONS"]) {
    const response = await ask(bucket, "/en/", { method });
    assert.equal(response.status, 405, method);
    assert.equal(response.headers.get("allow"), "GET, HEAD", method);
    assert.equal(response.headers.get("cache-control"), "no-store", method);
  }
  assert.deepEqual(bucket.reads, []);
  const head = await ask(bucket, "/en/", { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-type"), "text/html; charset=utf-8");
  assert.equal(await head.text(), "");
  assert.equal((await ask(bucket, "/nothing/", { method: "HEAD" })).status, 404);
});

test("every response, of every kind, carries exactly the host's security headers", async () => {
  const bucket = live();
  const etag = (await ask(bucket, "/en/")).headers.get("etag");
  const kinds = [
    ["200 page", await ask(bucket, "/en/")],
    ["200 asset", await ask(bucket, "/assets/site.VB2UAZBR.css")],
    ["304", await ask(bucket, "/en/", { headers: { "if-none-match": etag } })],
    ["308 root", await ask(bucket, "/")],
    ["308 slash", await ask(bucket, "/en/about")],
    ["404", await ask(bucket, "/nothing/")],
    ["405", await ask(bucket, "/en/", { method: "POST" })],
    ["206", await ask(bucket, "/assets/audio/l1.K7Q2M4XA.mp3", { headers: { range: "bytes=0-9" } })],
    ["416", await ask(bucket, "/assets/audio/l1.K7Q2M4XA.mp3", { headers: { range: "bytes=5000-" } })],
    ["robots", await ask(bucket, "/robots.txt")],
    ["key file", await ask(bucket, `/${KEY}.txt`, {}, { INDEXNOW_KEY: KEY })],
    ["channel", await ask(bucket, "/_channel")],
    ["HEAD", await ask(bucket, "/en/", { method: "HEAD" })],
  ];
  forgetChannel();
  kinds.push(["503", await ask(memoryBucket({}), "/en/")]);
  assert.deepEqual(kinds.map(([name, r]) => [name, r.status]), [["200 page", 200], ["200 asset", 200], ["304", 304], ["308 root", 308], ["308 slash", 308], ["404", 404], ["405", 405], ["206", 206], ["416", 416], ["robots", 200], ["key file", 200], ["channel", 200], ["HEAD", 200], ["503", 503]]);
  for (const [name, response] of kinds) {
    for (const [header, value] of Object.entries(SECURITY_HEADERS)) assert.equal(response.headers.get(header), value, `${name}: ${header}`);
    assert.equal(response.headers.get("set-cookie"), null, name);
  }
});

test("content types follow the file's name", async () => {
  const bucket = live();
  const want = { "/en/": "text/html; charset=utf-8", "/sw.js": "text/javascript; charset=utf-8", "/assets/site.VB2UAZBR.css": "text/css; charset=utf-8", "/build.json": "application/json; charset=utf-8", "/favicon.svg": "image/svg+xml", "/assets/fonts/a.XD2DM5SQ.woff2": "font/woff2", "/llms.txt": "text/plain; charset=utf-8", "/sitemap.xml": "application/xml; charset=utf-8", "/site.webmanifest": "application/manifest+json", "/assets/audio/l1.K7Q2M4XA.mp3": "audio/mpeg", "/media/l2.m4a": "audio/mp4" };
  for (const [path, type] of Object.entries(want)) assert.equal((await ask(bucket, path)).headers.get("content-type"), type, path);
});

test("hashed assets are kept for a year; pages and discovery files are checked with the host every time", async () => {
  const bucket = live(A);
  for (const path of [`/assets/app.${NEW}.js`, "/assets/site.VB2UAZBR.css", "/assets/fonts/a.XD2DM5SQ.woff2", "/assets/audio/l1.K7Q2M4XA.mp3"]) assert.equal((await ask(bucket, path)).headers.get("cache-control"), "public, max-age=31536000, immutable", path);
  for (const path of ["/en/", "/index.html", "/404.html", "/sw.js", "/robots.txt", "/llms.txt", "/sitemap.xml", "/offline/manifest.json", "/build.json", "/assets/plain.css", "/media/l2.m4a"]) assert.equal((await ask(bucket, path, {}, { ROBOTS: "allow" })).headers.get("cache-control"), "no-cache", path);
  for (const path of ["/", "/nothing/", "/_channel"]) assert.equal((await ask(bucket, path)).headers.get("cache-control"), "no-store", path);
});

test("ETag from the object; 304 for a matching If-None-Match, strong or weak", async () => {
  const bucket = live();
  const first = await ask(bucket, "/en/");
  const etag = first.headers.get("etag");
  assert.match(etag, /^"[0-9a-f]{32}"$/);
  for (const sent of [etag, `W/${etag}`, `"other", ${etag}`]) {
    const again = await ask(bucket, "/en/", { headers: { "if-none-match": sent } });
    assert.equal(again.status, 304, sent);
    assert.equal(await again.text(), "");
    assert.equal(again.headers.get("etag"), etag);
    assert.equal(again.headers.get("cache-control"), "no-cache");
  }
  assert.equal((await ask(bucket, "/en/", { headers: { "if-none-match": '"something-else"' } })).status, 200);
  assert.equal((await ask(bucket, "/en/", { method: "HEAD", headers: { "if-none-match": etag } })).status, 304);
  assert.equal((await ask(bucket, "/assets/audio/l1.K7Q2M4XA.mp3", { headers: { "if-none-match": (await ask(bucket, "/assets/audio/l1.K7Q2M4XA.mp3")).headers.get("etag") } })).status, 304);
});

test("audio is served in parts: 206 with Content-Range, 416 outside the file", async () => {
  const bucket = live();
  for (const path of ["/assets/audio/l1.K7Q2M4XA.mp3", "/media/l2.m4a"]) {
    const whole = await ask(bucket, path);
    assert.equal(whole.status, 200);
    assert.equal(whole.headers.get("accept-ranges"), "bytes");
    assert.equal(whole.headers.get("content-length"), "1000");
    assert.deepEqual(Buffer.from(await whole.arrayBuffer()), AUDIO);

    const part = await ask(bucket, path, { headers: { range: "bytes=100-199" } });
    assert.equal(part.status, 206);
    assert.equal(part.headers.get("content-range"), "bytes 100-199/1000");
    assert.equal(part.headers.get("content-length"), "100");
    assert.deepEqual(Buffer.from(await part.arrayBuffer()), AUDIO.subarray(100, 200));

    const tail = await ask(bucket, path, { headers: { range: "bytes=-10" } });
    assert.equal(tail.headers.get("content-range"), "bytes 990-999/1000");
    assert.deepEqual(Buffer.from(await tail.arrayBuffer()), AUDIO.subarray(990));
    const open = await ask(bucket, path, { headers: { range: "bytes=950-" } });
    assert.equal(open.headers.get("content-range"), "bytes 950-999/1000");

    const outside = await ask(bucket, path, { headers: { range: "bytes=1000-1100" } });
    assert.equal(outside.status, 416);
    assert.equal(outside.headers.get("content-range"), "bytes */1000");

    const head = await ask(bucket, path, { method: "HEAD" });
    assert.equal(head.headers.get("content-length"), "1000");
    assert.equal(head.headers.get("accept-ranges"), "bytes");
    assert.equal(await head.text(), "");

    // If-Range: a part only if the file is still the one the player began with; otherwise the whole file.
    const etag = whole.headers.get("etag");
    assert.equal((await ask(bucket, path, { headers: { range: "bytes=0-9", "if-range": etag } })).status, 206);
    const changed = await ask(bucket, path, { headers: { range: "bytes=0-9", "if-range": '"an-older-file"' } });
    assert.equal(changed.status, 200);
    assert.equal(changed.headers.get("content-length"), "1000");
  }
  // A page is never cut into parts.
  const page = await ask(bucket, "/en/", { headers: { range: "bytes=0-3" } });
  assert.equal(page.status, 200);
  assert.equal(page.headers.get("accept-ranges"), null);
  assert.equal((await ask(bucket, "/assets/audio/missing.K7Q2M4XA.mp3", { headers: { range: "bytes=0-3" } })).status, 404);
});

test("noindex: unless ROBOTS is exactly allow, every response says X-Robots-Tag: noindex, nofollow", async () => {
  const bucket = live(A);
  for (const env of [{}, { ROBOTS: "noindex" }, { ROBOTS: "" }, { ROBOTS: "Allow" }, { ROBOTS: "typo" }]) {
    for (const path of ["/", "/en/", "/nothing/", `/assets/app.${NEW}.js`, "/robots.txt", "/_channel"]) assert.equal((await ask(bucket, path, {}, env)).headers.get("x-robots-tag"), "noindex, nofollow", `${JSON.stringify(env)} ${path}`);
  }
  assert.equal((await ask(bucket, "/en/", { method: "POST" }, { ROBOTS: "allow" })).headers.get("x-robots-tag"), "noindex, nofollow");
  forgetChannel();
  assert.equal((await ask(memoryBucket({}), "/en/", {}, { ROBOTS: "allow" })).headers.get("x-robots-tag"), "noindex, nofollow");
});

test("noindex: /robots.txt is the host's own disallow-all, whatever the release contains", async () => {
  const bucket = live(A);
  for (const env of [{}, { ROBOTS: "noindex" }, { ROBOTS: "typo" }]) {
    const robots = await ask(bucket, "/robots.txt", {}, env);
    assert.equal(robots.status, 200);
    assert.equal(await robots.text(), "User-agent: *\nDisallow: /\n");
    assert.equal(robots.headers.get("content-type"), "text/plain; charset=utf-8");
  }
  // Even with nothing released, and even if the release has no robots.txt at all.
  forgetChannel();
  assert.equal(await (await ask(memoryBucket({}), "/robots.txt")).text(), "User-agent: *\nDisallow: /\n");
});

test("allow: a reviewed release is open, and its own robots.txt is served", async () => {
  const bucket = live(A);
  const env = { ROBOTS: "allow" };
  for (const path of ["/", "/en/", "/nothing/", `/assets/app.${NEW}.js`, "/robots.txt"]) assert.equal((await ask(bucket, path, {}, env)).headers.get("x-robots-tag"), null, path);
  const robots = await ask(bucket, "/robots.txt", {}, env);
  assert.equal(await robots.text(), `User-agent: *\nAllow: /\n# ${NEW}\n`);
  assert.equal(robots.headers.get("cache-control"), "no-cache");
});

test("allow does not open a preview: a draft is never offered for indexing, whatever the setting says", async () => {
  const bucket = live(P);
  const env = { ROBOTS: "allow" };
  for (const path of ["/", "/en/", "/nothing/", `/assets/app.${NEW}.js`]) assert.equal((await ask(bucket, path, {}, env)).headers.get("x-robots-tag"), "noindex, nofollow", path);
  assert.equal(await (await ask(bucket, "/robots.txt", {}, env)).text(), "User-agent: *\nDisallow: /\n");
});

test("IndexNow key file: served as plain text when a key is set, an ordinary 404 when it is not", async () => {
  const bucket = live();
  const set = await ask(bucket, `/${KEY}.txt`, {}, { INDEXNOW_KEY: KEY });
  assert.equal(set.status, 200);
  assert.equal(await set.text(), KEY);
  assert.equal(set.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.equal(set.headers.get("location"), null);
  for (const env of [{}, { INDEXNOW_KEY: "" }, { INDEXNOW_KEY: "short" }, { INDEXNOW_KEY: "another-key-entirely-0001" }]) {
    const unset = await ask(bucket, `/${KEY}.txt`, {}, env);
    assert.equal(unset.status, 404, JSON.stringify(env));
    assert.equal(await unset.text(), `<title>not here ${NEW}</title>`);
  }
  // The key file does not wait for a release: IndexNow may look for it at any time.
  forgetChannel();
  assert.equal(await (await ask(memoryBucket({}), `/${KEY}.txt`, {}, { INDEXNOW_KEY: KEY })).text(), KEY);
});

test("with nothing released it says so (503); releases and rollbacks move with the pointer", async () => {
  const none = await ask(memoryBucket({}), "/en/");
  assert.equal(none.status, 503);
  assert.equal(none.headers.get("retry-after"), "60");
  forgetChannel();
  const bucket = memoryBucket({ "school/channel.json": channel(P), ...release(P, filesOf(OLD)), ...release(P2, filesOf(NEW)) });
  assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
  const realNow = Date.now;
  try {
    // Within the pointer's thirty seconds the bucket is not asked again.
    bucket.objects["school/channel.json"] = channel(P2, P);
    Date.now = () => realNow() + CHANNEL_TTL_MS - 1000;
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
    Date.now = () => realNow() + CHANNEL_TTL_MS + 1000;
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${NEW}</title>`);
    // The public status names the live release and nothing of the governance behind it.
    const status = JSON.parse(await (await ask(bucket, "/_channel")).text());
    assert.deepEqual(status, { current: P2, target: "preview", updatedAt: "2026-12-16T10:00:00Z" });
    // A rollback is the pointer moving back.
    bucket.objects["school/channel.json"] = channel(P, P2);
    Date.now = () => realNow() + 2 * CHANNEL_TTL_MS + 2000;
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
  } finally {
    Date.now = realNow;
  }
});

test("a damaged pointer, or a bucket that cannot be read, never replaces a good release already in hand", async () => {
  const bucket = memoryBucket({ "school/channel.json": channel(P), ...release(P, filesOf(OLD)) });
  assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
  const realNow = Date.now;
  const realGet = bucket.get.bind(bucket);
  try {
    bucket.objects["school/channel.json"] = '{"format":"im.school.channel","version":1,"current":"../x"}';
    Date.now = () => realNow() + CHANNEL_TTL_MS + 1000;
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
    // The pointer cannot be read at all: the release already known is still served.
    bucket.get = async (key, options) => {
      if (key === "school/channel.json") {
        bucket.reads.push(key);
        throw new Error("the bucket cannot be read");
      }
      return realGet(key, options);
    };
    Date.now = () => realNow() + 2 * CHANNEL_TTL_MS + 2000;
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
    // After a failed read the pointer is not asked for again on every request, only after a short wait.
    const before = bucket.reads.filter((key) => key === "school/channel.json").length;
    await ask(bucket, "/en/");
    await ask(bucket, "/en/about/");
    assert.equal(bucket.reads.filter((key) => key === "school/channel.json").length, before);
    Date.now = () => realNow() + 2 * CHANNEL_TTL_MS + 2000 + RETRY_MS + 100;
    await ask(bucket, "/en/");
    assert.equal(bucket.reads.filter((key) => key === "school/channel.json").length, before + 1);
  } finally {
    Date.now = realNow;
  }
});

test("a pointer is followed only to a whole release: its manifest is there, is the school's, and is of the pointer's kind", async () => {
  const bucket = memoryBucket({ "school/channel.json": channel(A), ...release(A, filesOf(OLD)) });
  assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
  const realNow = Date.now;
  try {
    // A2 is named live but its manifest never arrived (it is uploaded last): the host keeps serving A.
    bucket.objects["school/channel.json"] = channel(A2, A);
    Object.assign(bucket.objects, release(A2, filesOf(NEW)));
    delete bucket.objects[`school/r/${A2}/deploy-manifest.json`];
    Date.now = () => realNow() + CHANNEL_TTL_MS + 1000;
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
    // A manifest of the wrong kind, or of another product, is no better.
    bucket.objects[`school/r/${A2}/deploy-manifest.json`] = manifestOf(P);
    Date.now = () => realNow() + 2 * (CHANNEL_TTL_MS + 1000);
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
    bucket.objects[`school/r/${A2}/deploy-manifest.json`] = manifestOf(A2, { product: "university", format: "im.university.release" });
    Date.now = () => realNow() + 3 * (CHANNEL_TTL_MS + 1000);
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${OLD}</title>`);
    // With its own manifest in place, the release is followed.
    bucket.objects[`school/r/${A2}/deploy-manifest.json`] = manifestOf(A2);
    Date.now = () => realNow() + 4 * (CHANNEL_TTL_MS + 1000);
    assert.equal(await (await ask(bucket, "/en/")).text(), `<title>home ${NEW}</title>`);
  } finally {
    Date.now = realNow;
  }
  // With no good release known at all, a pointer to a release without a manifest serves nothing.
  forgetChannel();
  const fresh = memoryBucket({ "school/channel.json": channel(A2), ...release(A2, filesOf(NEW)) });
  delete fresh.objects[`school/r/${A2}/deploy-manifest.json`];
  assert.equal((await ask(fresh, "/en/")).status, 503);
});

test("during a switch, a page of the release before still gets its hashed assets, and nothing else of that release", async () => {
  const bucket = memoryBucket({ "school/channel.json": channel(A2, A), ...release(A, { ...filesOf(OLD), "en/only-old/index.html": "old page", "assets/plain-old.css": "old unhashed" }), ...release(A2, filesOf(NEW)) });
  const old = await ask(bucket, `/assets/app.${OLD}.js`);
  assert.equal(old.status, 200);
  assert.equal(await old.text(), `"${OLD}"`);
  assert.equal(old.headers.get("cache-control"), "public, max-age=31536000, immutable");
  assert.equal(await (await ask(bucket, `/assets/app.${NEW}.js`)).text(), `"${NEW}"`);
  // A page, or a file whose name does not pin its content, is never taken from the release before.
  assert.equal((await ask(bucket, "/en/only-old/")).status, 404);
  assert.equal((await ask(bucket, "/assets/plain-old.css")).status, 404);
});

test("a reviewed release never answers with a draft's files, even a hashed asset", async () => {
  const bucket = memoryBucket({ "school/channel.json": channel(A, P), ...release(P, { ...filesOf(OLD), "assets/draft.DRAFTAAA.js": "DRAFT FIXTURE" }), ...release(A, filesOf(NEW)) });
  for (const path of ["/assets/draft.DRAFTAAA.js", `/assets/app.${OLD}.js`]) assert.equal((await ask(bucket, path)).status, 404, path);
  // Two previews in a row may still share assets, like two releases.
  forgetChannel();
  const previews = memoryBucket({ "school/channel.json": channel(P2, P), ...release(P, filesOf(OLD)), ...release(P2, filesOf(NEW)) });
  assert.equal(await (await ask(previews, `/assets/app.${OLD}.js`)).text(), `"${OLD}"`);
});
