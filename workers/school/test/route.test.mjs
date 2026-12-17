// The host's pure rules. Run from the repository root: node --test workers/school/test/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { IMMUTABLE, NO_CACHE, cacheControl, contentType, etagMatches, indexNowKey, indexingAllowed, isAudio, isHashedAsset, parseChannel, parseRange, readManifest, releaseKey, resolve, securityHeaders } from "../src/route.js";

const A = "20261216-0123456789a";
const P = "20261216-a707db02d7f-p";
const channel = (current, over = {}) => JSON.stringify({ format: "im.school.channel", version: 1, current, previous: null, commit: current.slice(9, 20), target: current.endsWith("-p") ? "preview" : "release", updatedAt: "2026-12-16T10:00:00Z", ...over });

test("paths become keys inside the release, and nothing else does", () => {
  assert.deepEqual(resolve("/"), { type: "redirect", location: "/en/" });
  assert.deepEqual(resolve("/en/"), { type: "file", path: "en/index.html" });
  assert.deepEqual(resolve("/en/grades/6/islamic-studies/"), { type: "file", path: "en/grades/6/islamic-studies/index.html" });
  assert.deepEqual(resolve("/en/about"), { type: "folder", path: "en/about/index.html", location: "/en/about/" });
  assert.deepEqual(resolve("/assets/app.EHJJNAOS.js"), { type: "file", path: "assets/app.EHJJNAOS.js" });
  assert.deepEqual(resolve("/404.html"), { type: "file", path: "404.html" });
  assert.deepEqual(resolve("/_channel"), { type: "channel" });
  assert.equal(releaseKey(A, "en/index.html"), `school/r/${A}/en/index.html`);
});

test("a path that could reach outside the release, or a hidden file, is nothing this host serves", () => {
  for (const bad of ["/../x", "/a//b", "//en/", "/.env", "/en/.git/config", "/a b", "/%2e%2e/x", "/a\\b", "/en/%00", "/deploy-manifest.json", `/${"a".repeat(600)}`, "", "en/", null, undefined]) {
    assert.deepEqual(resolve(bad), { type: "missing" }, String(bad));
  }
});

test("a file's type comes from its name; an unknown kind is never served as a page", () => {
  assert.equal(contentType("en/index.html"), "text/html; charset=utf-8");
  assert.equal(contentType("sitemap.xml"), "application/xml; charset=utf-8");
  assert.equal(contentType("site.webmanifest"), "application/manifest+json");
  assert.equal(contentType("assets/audio/l1.ABCDEFGH.mp3"), "audio/mpeg");
  assert.equal(contentType("assets/audio/l1.ABCDEFGH.M4A"), "audio/mp4");
  // A picture made with an AI image tool is a WebP file (school decision D43). Served as anything else, with
  // "nosniff" on every answer, a browser would refuse to show it.
  assert.equal(contentType("assets/art/is-g01-u1-three-dates.0a1b2c3d4e.webp"), "image/webp");
  assert.equal(contentType("assets/art/PICTURE.WEBP"), "image/webp");
  assert.equal(contentType("x.exe"), "application/octet-stream");
  assert.equal(contentType("no-extension"), "application/octet-stream");
  assert.ok(isAudio("a/b.mp3") && isAudio("b.m4a") && !isAudio("b.mp3.html") && !isAudio("b.vtt"));
});

test("only a file named by the hash of its content is kept for a year; everything else is checked every time", () => {
  for (const hashed of ["assets/app.EHJJNAOS.js", "assets/site.VB2UAZBR.css", "assets/fonts/atkinson-hyperlegible-next-latin-400-normal.XD2DM5SQ.woff2", "assets/outline.5ca52bac67.json", "assets/i18n.ar.0f3b5ca52b.json", "assets/audio/lesson-1.K7Q2M4XA.mp3", "assets/art/is-g01-u1-three-dates.0a1b2c3d4e.webp"]) {
    assert.ok(isHashedAsset(hashed), hashed);
    assert.equal(cacheControl(hashed), IMMUTABLE, hashed);
  }
  // Pages, the service worker, discovery files, the offline manifest, the build record: revalidated.
  for (const fresh of ["index.html", "en/index.html", "404.html", "sw.js", "robots.txt", "llms.txt", "sitemap.xml", "sitemaps/pages-en.xml", "sitemap.txt", "offline/manifest.json", "build.json", "favicon.svg", "site.webmanifest", "icons/icon-192.png"]) {
    assert.equal(cacheControl(fresh), NO_CACHE, fresh);
  }
  // Under assets/ but with no hash in the name (or a date that only looks like one): never kept for a year.
  for (const unhashed of ["assets/site.css", "assets/art/unit1.overview.svg", "assets/art/is-g01-u1-three-dates.webp", "assets/report.20261216.json", "assets/log.1765843200.json", "assets/app.EHJJNAOS.js.map.txt", "en/assets/app.EHJJNAOS.js", "assets/../app.EHJJNAOS.js"]) {
    assert.ok(!isHashedAsset(unhashed), unhashed);
    assert.equal(cacheControl(unhashed), NO_CACHE, unhashed);
  }
});

test("If-None-Match is honoured in its strong, weak and listed forms", () => {
  assert.ok(etagMatches('"abc"', '"abc"'));
  assert.ok(etagMatches('W/"abc"', '"abc"'));
  assert.ok(etagMatches('"zzz", W/"abc"', '"abc"'));
  assert.ok(etagMatches("*", '"abc"'));
  assert.ok(!etagMatches('"abd"', '"abc"'));
  assert.ok(!etagMatches(null, '"abc"'));
  assert.ok(!etagMatches('"abc"', undefined));
});

test("a Range header names one part of a file, or is refused", () => {
  assert.deepEqual(parseRange("bytes=0-99", 1000), { offset: 0, length: 100 });
  assert.deepEqual(parseRange("bytes=900-", 1000), { offset: 900, length: 100 });
  assert.deepEqual(parseRange("bytes=-100", 1000), { offset: 900, length: 100 });
  assert.deepEqual(parseRange("bytes=-5000", 1000), { offset: 0, length: 1000 });
  assert.deepEqual(parseRange("bytes=990-2000", 1000), { offset: 990, length: 10 });
  assert.equal(parseRange("bytes=1000-", 1000), "invalid");
  assert.equal(parseRange("bytes=5-2", 1000), "invalid");
  assert.equal(parseRange("bytes=-0", 1000), "invalid");
  // No header, another unit, several ranges, nonsense: the whole file is sent.
  for (const none of [null, undefined, "", "items=0-5", "bytes=0-5,10-15", "bytes=-", "bytes=a-b"]) assert.equal(parseRange(none, 1000), null, String(none));
});

test("the pointer is accepted only in the school's own format, and only when it agrees with itself", () => {
  assert.equal(parseChannel(channel(A)).current, A);
  assert.equal(parseChannel(channel(P)).target, "preview");
  assert.equal(parseChannel(channel(A, { previous: P })).previous, P);
  const bad = [
    channel(A).replace("im.school.channel", "im.university.channel"),
    channel(A, { version: 2 }),
    channel(A, { current: "../../ar" }),
    channel(A, { current: "20261216-0123456" }),
    channel(A, { previous: "../x" }),
    channel(A, { previous: A }),
    channel(A, { target: "preview" }),
    channel(P, { target: "release" }),
    channel(A, { target: undefined }),
    channel(A, { commit: "not-a-sha" }),
    channel(A, { commit: "f".repeat(40) }),
    channel(A, { updatedAt: "nonsense" }),
    channel(A, { updatedAt: undefined }),
    "not json",
    "null",
  ];
  for (const text of bad) assert.equal(parseChannel(text), null, text);
});

test("a deploy manifest is followed only if it is the school's, of a kind this host serves", () => {
  const m = (over) => JSON.stringify({ format: "im.school.release", version: 1, product: "school", target: "preview", ...over });
  assert.equal(readManifest(m({})).target, "preview");
  for (const text of [m({ format: "im.university.release" }), m({ product: "university" }), m({ target: "fixture" }), m({ version: 2 }), "{", "null"]) assert.equal(readManifest(text), null, text);
});

test("search engines are let in only by the exact word allow AND a reviewed release", () => {
  assert.equal(indexingAllowed({ ROBOTS: "allow" }, "release"), true);
  // A draft is never offered for indexing, whatever the setting says.
  assert.equal(indexingAllowed({ ROBOTS: "allow" }, "preview"), false);
  assert.equal(indexingAllowed({ ROBOTS: "allow" }, null), false);
  for (const env of [{}, { ROBOTS: "noindex" }, { ROBOTS: "" }, { ROBOTS: "Allow" }, { ROBOTS: "allow " }, { ROBOTS: "yes" }, undefined]) assert.equal(indexingAllowed(env, "release"), false, JSON.stringify(env));
  assert.equal(securityHeaders({ noindex: true })["x-robots-tag"], "noindex, nofollow");
  assert.equal("x-robots-tag" in securityHeaders({ noindex: false }), false);
  assert.equal(securityHeaders()["x-robots-tag"], "noindex, nofollow");
});

test("an IndexNow key is used only if it is one", () => {
  assert.equal(indexNowKey({ INDEXNOW_KEY: "0f3b5ca52bac4d7e9a1b2c3d4e5f6a7b" }), "0f3b5ca52bac4d7e9a1b2c3d4e5f6a7b");
  for (const env of [{}, { INDEXNOW_KEY: "" }, { INDEXNOW_KEY: "short" }, { INDEXNOW_KEY: "../channel" }, { INDEXNOW_KEY: "has space in it" }, { INDEXNOW_KEY: "a".repeat(129) }, { INDEXNOW_KEY: 12345678 }, undefined]) assert.equal(indexNowKey(env), null, JSON.stringify(env));
});
