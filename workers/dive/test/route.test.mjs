// Run: node --test workers/dive/test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as route from "../src/route.js";
import { CHANNEL_KEY, IMMUTABLE, PREFIX, RELEASE_ID, SHORT, cacheControl, contentType, mediaKey, parseChannel, parseRange, releaseKey, resolve, securityHeaders } from "../src/route.js";

test("the page is at the root, and a folder asked for without its slash is redirected", () => {
  assert.deepEqual(resolve("/"), { type: "file", path: "index.html" });
  assert.deepEqual(resolve("/data/"), { type: "file", path: "data/index.html" });
  assert.deepEqual(resolve("/data"), { type: "redirect", location: "/data/" });
  assert.deepEqual(resolve("/index.html"), { type: "file", path: "index.html" });
  assert.deepEqual(resolve("/data/world.json"), { type: "file", path: "data/world.json" });
  assert.deepEqual(resolve("/assets/dive-D4RtFkQL.js"), { type: "file", path: "assets/dive-D4RtFkQL.js" });
  assert.deepEqual(resolve("/release.json"), { type: "file", path: "release.json" });
  assert.deepEqual(resolve("/_channel"), { type: "channel" });
});

test("nothing that could leave the release folder becomes an object key", () => {
  for (const path of ["/../secret", "/a/../../b", "/a//b", "//evil.example/x", "/.env", "/a/.git/config", "/a b", "/a%2e%2e/b", "/a\\b", "/a?b", "/é", `/${"a".repeat(600)}`, "", "data/"]) {
    assert.deepEqual(resolve(path), { type: "bad" }, path);
  }
  // Whatever is asked, the key stays under dive/r/<release>/.
  for (const path of ["/", "/data/world.json", "/assets/x.js", "/release.json"]) {
    const target = resolve(path);
    assert.ok(releaseKey("20261125-a707db02d7f", target.path).startsWith(`${PREFIX}r/20261125-a707db02d7f/`));
  }
  assert.equal(CHANNEL_KEY, "dive/channel.json");
});

test("the type comes from the name, and an unknown kind is never a page", () => {
  assert.equal(contentType("index.html"), "text/html; charset=utf-8");
  assert.equal(contentType("assets/a-1.js"), "text/javascript; charset=utf-8");
  assert.equal(contentType("assets/a-1.css"), "text/css; charset=utf-8");
  assert.equal(contentType("release.json"), "application/json; charset=utf-8");
  assert.equal(contentType("data/world.json"), "application/json; charset=utf-8");
  // The media pack: binary models and photographed materials.
  assert.equal(contentType("media/models/coral/mussa-costata.glb"), "model/gltf-binary");
  assert.equal(contentType("media/models/coral/MUSSA.GLB"), "model/gltf-binary");
  assert.equal(contentType("media/tex/sand_01_c.1k.webp"), "image/webp");
  assert.equal(contentType("media/models/coral/x.gltf"), "model/gltf+json");
  assert.equal(contentType("media/models/coral/x.bin"), "application/octet-stream");
  assert.equal(contentType("assets/x.JS"), "text/javascript; charset=utf-8");
  assert.equal(contentType("assets/x.exe"), "application/octet-stream");
  assert.equal(contentType("LICENSE"), "application/octet-stream");
  // DIVE serves no audio or video file.
  for (const name of ["a.m4a", "a.mp4", "a.webm"]) assert.equal(contentType(name), "application/octet-stream", name);
});

test("only files named by their content are cached for long", () => {
  assert.equal(cacheControl("assets/dive-D4RtFkQL.js"), IMMUTABLE);
  assert.equal(cacheControl("index.html"), SHORT);
  assert.equal(cacheControl("data/world.json"), SHORT);
  assert.equal(cacheControl("release.json"), SHORT);
});

test("the policy lets a page load only from its own address", () => {
  const headers = securityHeaders();
  const csp = headers["content-security-policy"];
  assert.ok(csp.startsWith("default-src 'none'"));
  assert.ok(csp.includes("script-src 'self';"));
  assert.ok(csp.includes("style-src 'self';"));
  assert.ok(csp.includes("media-src 'self';"));
  assert.ok(csp.includes("frame-ancestors 'self' https://islam.museum https://uat.islam.museum"));
  assert.ok(!/unsafe-inline|unsafe-eval|\*/.test(csp));
  assert.ok(!/https?:\/\/(?!islam\.museum|uat\.islam\.museum)/.test(csp), "no outside address at all");
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.equal(headers["x-robots-tag"], "noindex");
  assert.equal(securityHeaders({ noindex: false })["x-robots-tag"], undefined);
  // A stray option cannot open the policy to another origin.
  assert.ok(!securityHeaders({ musicOrigin: "https://media.islam.museum" })["content-security-policy"].includes("media.islam.museum"));
});

test("DIVE shares no file with another origin", () => {
  assert.equal(route.crossOrigin, undefined);
  assert.equal(route.MUSEUM_ORIGINS, undefined);
});

test("a pointer is read only if it is well formed", () => {
  const good = { format: "im.dive.channel", version: 1, current: "20261125-a707db02d7f", previous: null, commit: "a707db02d7f", updatedAt: "2026-11-25T20:00:00Z" };
  assert.deepEqual(parseChannel(JSON.stringify(good)), good);
  assert.equal(parseChannel(JSON.stringify({ ...good, previous: "20261124-0123456789a" })).previous, "20261124-0123456789a");
  for (const bad of ["", "not json", "null", JSON.stringify({ ...good, format: "other" }), JSON.stringify({ ...good, format: "im.play.channel" }), JSON.stringify({ ...good, version: 2 }), JSON.stringify({ ...good, current: "../../ar" }), JSON.stringify({ ...good, current: "20261125-a707db02d7f/../.." }), JSON.stringify({ ...good, previous: "latest" }), JSON.stringify({ ...good, current: 5 })]) {
    assert.equal(parseChannel(bad), null, bad);
  }
  assert.ok(RELEASE_ID.test("20261125-a707db02d7f"));
  assert.ok(!RELEASE_ID.test("20261125-a707db02d7f\n"));
});

test("production and UAT name different Workers, hosts and buckets, and neither names the website's or the games'", () => {
  const text = readFileSync(new URL("../wrangler.production.toml", import.meta.url), "utf8");
  const [production, uat] = text.split(/^\[env\.uat\]$/m);
  assert.ok(uat, "the UAT section exists");
  assert.match(production, /^name = "islam-museum-dive"$/m);
  assert.match(production, /pattern = "dive\.islam\.museum", custom_domain = true/);
  assert.match(production, /bucket_name = "islam-museum-search"/);
  assert.match(uat, /pattern = "uat-dive\.islam\.museum", custom_domain = true/);
  assert.match(uat, /bucket_name = "islam-museum-uat"/);
  // The UAT section's settings (comments aside) name nothing of production's.
  const uatSettings = uat.split("\n").filter((line) => !line.trim().startsWith("#")).join("\n");
  assert.ok(!uatSettings.includes("islam-museum-search"));
  assert.ok(!/"dive\.islam\.museum"/.test(uatSettings));
  // Neither section takes the website's host or Worker name, nor a games name.
  for (const section of [production, uatSettings]) {
    assert.ok(!/pattern = "(uat\.)?islam\.museum"/.test(section));
    assert.ok(!section.includes("islam-museum-site"));
    assert.ok(!/games/i.test(section.split("\n").filter((line) => !line.trim().startsWith("#")).join("\n")));
  }
  // Both environments keep the same binding and variable, so the same code runs in each; no music origin exists.
  for (const name of ["DIVE_BUCKET", "ROBOTS"]) assert.equal(text.split(name).length - 1 >= 2, true, name);
  assert.ok(!text.includes("MUSIC_ORIGIN"));
  assert.match(text, /^\[vars\]\nROBOTS = "allow"|^\[vars\]\n(#.*\n)+ROBOTS = "allow"/m);
});

test("media has its own place under dive/, outside every release", () => {
  assert.deepEqual(resolve("/media/models/coral/mussa-costata.glb"), { type: "media", path: "media/models/coral/mussa-costata.glb" });
  assert.equal(mediaKey("media/models/coral/mussa-costata.glb"), "dive/media/models/coral/mussa-costata.glb");
  assert.deepEqual(resolve("/media/../ar/index.html"), { type: "bad" });
  assert.deepEqual(resolve("/data/media/x.json"), { type: "file", path: "data/media/x.json" });
});

test("every key the host can form starts with dive/", () => {
  assert.equal(PREFIX, "dive/");
  const keys = [CHANNEL_KEY, releaseKey("20261125-a707db02d7f", "index.html"), releaseKey("20261125-a707db02d7f", ""), mediaKey("media/tex/sand_01_c.1k.webp")];
  for (const path of ["/", "/data/world.json", "/assets/x.js", "/media/models/x.glb", "/release.json"]) {
    const target = resolve(path);
    keys.push(target.type === "media" ? mediaKey(target.path) : releaseKey("20261125-a707db02d7f", target.path));
  }
  for (const key of keys) assert.ok(key.startsWith("dive/"), key);
});

test("a span of bytes is read strictly", () => {
  assert.deepEqual(parseRange("bytes=0-99", 1000), { offset: 0, length: 100 });
  assert.deepEqual(parseRange("bytes=900-", 1000), { offset: 900, length: 100 });
  assert.deepEqual(parseRange("bytes=-100", 1000), { offset: 900, length: 100 });
  assert.deepEqual(parseRange("bytes=-5000", 1000), { offset: 0, length: 1000 });
  assert.deepEqual(parseRange("bytes=0-99999", 1000), { offset: 0, length: 1000 });
  for (const bad of ["bytes=1000-", "bytes=500-100", "bytes=-0"]) assert.equal(parseRange(bad, 1000), "invalid", bad);
  for (const ignored of [null, undefined, "", "bytes=-", "bytes=a-b", "items=0-5", "bytes=0-5,10-15"]) assert.equal(parseRange(ignored, 1000), null, String(ignored));
});

test("host crawler files + IndexNow key serve only when robots allowed", async () => {
  const { hostFile, INDEXNOW_KEY } = await import("../src/route.js");
  assert.equal(hostFile("/robots.txt", { ROBOTS: "disallow" }), null);
  assert.match(hostFile("/robots.txt", { ROBOTS: "allow" }).body, /Allow: \//);
  assert.match(hostFile("/sitemap.xml", { ROBOTS: "allow" }).body, /<urlset/);
  assert.match(hostFile("/llms.txt", { ROBOTS: "allow" }).body, /Crawlers/);
  assert.equal(hostFile(`/${INDEXNOW_KEY}.txt`, { ROBOTS: "allow" }).body.trim(), INDEXNOW_KEY);
});
