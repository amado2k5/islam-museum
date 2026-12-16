// The Worker has no build step, so the security headers and the content types it sends are written out in
// src/route.js. The school's local server (school/tools/serve.mjs) is the reference the browser tests run against:
// these tests fail if the two ever differ, in their tables or in how they answer.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import worker, { forgetChannel } from "../src/index.js";
import { CONTENT_TYPES, SECURITY_HEADERS } from "../src/route.js";
import { SECURITY_HEADERS as LOCAL_HEADERS, TYPES as LOCAL_TYPES, serve } from "../../../school/tools/serve.mjs";
import { folderBucket } from "./fake-bucket.mjs";
import { folderStore } from "./fake-store.mjs";
import { CSS, META, makeSite, packDir, tempDir } from "./site.mjs";
import { publish } from "../publish.mjs";
import { pack } from "../tools/pack.mjs";

test("the Worker's security headers are exactly SECURITY_HEADERS of school/tools/serve.mjs", () => {
  assert.deepEqual({ ...SECURITY_HEADERS }, LOCAL_HEADERS);
  // The policy the pages are written for: nothing inline, nothing from another origin, no framing, no referrer.
  const csp = SECURITY_HEADERS["content-security-policy"];
  assert.ok(csp.startsWith("default-src 'none'; script-src 'self'; style-src 'self';"));
  assert.ok(!csp.includes("unsafe-inline") && !csp.includes("unsafe-eval") && !/https?:/.test(csp));
  assert.equal(SECURITY_HEADERS["referrer-policy"], "no-referrer");
  assert.deepEqual(Object.keys(SECURITY_HEADERS).sort(), ["content-security-policy", "cross-origin-opener-policy", "permissions-policy", "referrer-policy", "x-content-type-options"]);
});

test("the Worker's content types are exactly TYPES of school/tools/serve.mjs", () => {
  assert.deepEqual(CONTENT_TYPES, LOCAL_TYPES);
});

// The same small site, once behind the local server and once behind the Worker (packed, published into a folder
// that stands for the bucket), asked the same questions.
let local;
let bucket;
before(async () => {
  const site = makeSite();
  local = await serve({ dir: site, port: 0, quiet: true });
  const out = packDir();
  pack(site, out, { target: "preview", ...META });
  const root = tempDir("im-school-bucket-");
  publish({ action: "release", store: folderStore(root), releaseDir: out, allowPreview: true, log: () => {} });
  bucket = folderBucket(root);
});
after(() => new Promise((done) => {
  local.closeAllConnections?.();
  local.close(done);
}));

test("the Worker answers like the local server: status, redirect, type and security headers", async () => {
  const requests = [["GET", "/"], ["GET", "/en/"], ["GET", "/en"], ["GET", "/en/about"], ["GET", "/en/about/"], ["GET", "/en/about?ui=ar"], ["GET", "/index.html"], ["GET", "/404.html"], ["GET", `/${CSS}`], ["GET", "/sw.js"], ["GET", "/llms.txt"], ["GET", "/favicon.svg"], ["GET", "/site.webmanifest"], ["GET", "/offline/manifest.json"], ["GET", "/build.json"], ["GET", "/no-such-page/"], ["GET", "/no-such-page"], ["GET", "/en/no-such-file.html"], ["HEAD", "/en/"], ["HEAD", "/no-such-page/"], ["POST", "/en/"], ["DELETE", "/en/about/"]];
  for (const [method, path] of requests) {
    forgetChannel();
    const here = await fetch(`http://127.0.0.1:${local.address().port}${path}`, { method, redirect: "manual" });
    const there = await worker.fetch(new Request(`https://school.islam.museum${path}`, { method }), { SCHOOL_BUCKET: bucket, ROBOTS: "noindex" });
    const name = `${method} ${path}`;
    assert.equal(there.status, here.status, name);
    assert.equal(there.headers.get("location"), here.headers.get("location"), name);
    assert.equal(there.headers.get("content-type"), here.headers.get("content-type"), name);
    assert.equal(there.headers.get("allow"), here.headers.get("allow"), name);
    for (const header of Object.keys(LOCAL_HEADERS)) assert.equal(there.headers.get(header), here.headers.get(header), `${name}: ${header}`);
    const [a, b] = [Buffer.from(await here.arrayBuffer()), Buffer.from(await there.arrayBuffer())];
    assert.ok(a.equals(b), `${name}: the bodies differ`);
  }
});
