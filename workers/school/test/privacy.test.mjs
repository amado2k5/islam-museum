// The school promises its learners that it keeps nothing about them (school/content/pages.yaml, "Privacy"). The
// host's part of that promise is checked here, on the Worker's own source and on its configuration: it logs nothing,
// sets and reads no cookie, keeps no state, calls no other service. If one of these tests fails, the change that
// broke it breaks the promise; change the code, not the test.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import worker, { forgetChannel } from "../src/index.js";
import { memoryBucket } from "./fake-bucket.mjs";

const SRC = new URL("../src/", import.meta.url);
const sources = Object.fromEntries(readdirSync(SRC).map((name) => [name, readFileSync(new URL(name, SRC), "utf8")]));
/** Source without its comments, for the checks on what the code does (a comment may name what the code avoids). */
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((line) => line.replace(/(^|\s)\/\/.*$/, "")).join("\n");
const config = readFileSync(new URL("../wrangler.production.toml", import.meta.url), "utf8");
const settings = config.split("\n").filter((line) => !line.trim().startsWith("#")).join("\n");

beforeEach(() => forgetChannel());

test("the Worker is two plain modules with no dependency", () => {
  assert.deepEqual(Object.keys(sources).sort(), ["index.js", "route.js"]);
  const imports = (text) => [...text.matchAll(/\bfrom\s+["']([^"']+)["']/g)].map((m) => m[1]);
  assert.deepEqual(imports(sources["index.js"]), ["./route.js"]);
  assert.deepEqual(imports(sources["route.js"]), []);
  for (const [name, text] of Object.entries(sources)) assert.ok(!/\bimport\s*\(|\brequire\s*\(/.test(text), `${name} loads code at run time`);
});

test("the Worker source never logs: no console call anywhere, comments included", () => {
  for (const [name, text] of Object.entries(sources)) assert.ok(!text.includes("console."), `${name} mentions console.`);
});

test("the Worker source never sets a cookie", () => {
  for (const [name, text] of Object.entries(sources)) {
    assert.ok(!/set-cookie/i.test(text), `${name} mentions Set-Cookie`);
    assert.ok(!/cookie/i.test(code(text)), `${name} handles a cookie`);
  }
});

test("the Worker source makes no outbound request: the only fetch( is the exported handler", () => {
  const calls = Object.entries(sources).flatMap(([name, text]) => [...text.matchAll(/.*fetch\s*\(.*/g)].map((m) => `${name}: ${m[0].trim()}`));
  assert.deepEqual(calls, ["index.js: async fetch(request, env) {"]);
  for (const [name, text] of Object.entries(sources)) {
    for (const call of ["XMLHttpRequest", "WebSocket", "sendBeacon", "EventSource", "connect(", "waitUntil", "passThroughOnException", "caches."]) assert.ok(!code(text).includes(call), `${name} uses ${call}`);
  }
});

test("of a request, the Worker reads the method, the address and three caching headers, and nothing about the visitor", () => {
  const text = code(sources["index.js"]);
  const read = [...text.matchAll(/headers\.get\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1].toLowerCase());
  assert.deepEqual([...new Set(read)].sort(), ["if-none-match", "if-range", "range"]);
  // Every use of the request is one of these four; the request is never handed on, spread or listed.
  const uses = [...text.matchAll(/\brequest\b(\.[A-Za-z]+(?:\.[A-Za-z]+)?)?/g)].map((m) => m[1] ?? "(whole)");
  assert.deepEqual([...new Set(uses)].sort(), ["(whole)", ".headers.get", ".method", ".url"]);
  assert.equal(uses.filter((u) => u === "(whole)").length, 1, "the request is named once, as the handler's argument");
  for (const [name, source] of Object.entries(sources)) {
    const lower = code(source).toLowerCase();
    // No header that says who or where the visitor is appears as a name in the code (robots.txt's own
    // "User-agent: *" line is text the host sends, not a header it reads).
    for (const header of ["user-agent", "cf-connecting-ip", "cf-ipcountry", "x-forwarded-for", "x-real-ip", "true-client-ip", "referer", "accept-language", "authorization", "cookie"]) assert.ok(!new RegExp(`["'\`]${header}["'\`]`).test(lower), `${name} names the header ${header}`);
    // Nor Cloudflare's own description of the visitor, nor a walk over every header.
    for (const forbidden of ["request.cf", ".cf.", "headers.entries", "headers.foreach", "headers.keys", "headers.values", "...request", "request.headers)"]) assert.ok(!lower.includes(forbidden), `${name} uses ${forbidden}`);
  }
});

test("the Worker uses three settings and one binding, the bucket; nothing that could hold state about a visitor", () => {
  const used = Object.values(sources).flatMap((text) => [...code(text).matchAll(/\benv\??\.([A-Za-z_]+)/g)].map((m) => m[1]));
  assert.deepEqual([...new Set(used)].sort(), ["INDEXNOW_KEY", "ROBOTS", "SCHOOL_BUCKET"]);
  // Of the bucket it only reads: get and head. It never writes, lists or deletes.
  const bucketCalls = [...code(sources["index.js"]).matchAll(/\bbucket\.([A-Za-z]+)\(/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(bucketCalls)].sort(), ["get", "head"]);
});

test("the configuration switches request logs off and binds nothing but the bucket, in production and in UAT", () => {
  assert.match(settings, /^\[observability\]\nenabled = false$/m);
  assert.match(settings, /^\[env\.uat\.observability\]\nenabled = false$/m);
  assert.ok(!/enabled\s*=\s*true/.test(settings), "something is switched on");
  assert.ok(!/logpush\s*=\s*true/.test(settings));
  for (const table of ["kv_namespaces", "d1_databases", "durable_objects", "analytics_engine_datasets", "queues", "tail_consumers", "services", "hyperdrive", "vectorize", "ai", "browser", "send_email", "logfwdr", "pipelines", "triggers", "migrations"]) {
    assert.ok(!new RegExp(`^\\[\\[?(env\\.[a-z]+\\.)?${table}\\b`, "m").test(settings), `the configuration has a ${table} binding`);
  }
  const tables = [...settings.matchAll(/^\[\[?([^\]]+)\]\]?$/gm)].map((m) => m[1]);
  assert.deepEqual(tables, ["observability", "r2_buckets", "vars", "env.uat", "env.uat.observability", "env.uat.r2_buckets", "env.uat.vars"]);
  // No second address the pages could be reached at.
  assert.equal((settings.match(/^workers_dev = false$/gm) ?? []).length, 2);
  assert.equal((settings.match(/^preview_urls = false$/gm) ?? []).length, 2);
});

test("in use: no console call is made, no cookie is set, and what a visitor sends about themselves changes nothing", async () => {
  const P = "20261216-a707db02d7f-p";
  const objects = {
    "school/channel.json": JSON.stringify({ format: "im.school.channel", version: 1, current: P, previous: null, commit: "a707db02d7f", target: "preview", updatedAt: "2026-12-16T10:00:00Z" }),
    [`school/r/${P}/deploy-manifest.json`]: JSON.stringify({ format: "im.school.release", version: 1, product: "school", target: "preview", files: [] }),
    [`school/r/${P}/en/index.html`]: "<title>home</title>",
    [`school/r/${P}/404.html`]: "<title>not here</title>",
  };
  const ask = (path, init) => worker.fetch(new Request(`https://school.islam.museum${path}`, init), { SCHOOL_BUCKET: memoryBucket(objects) });
  const original = { ...console };
  const called = [];
  for (const method of ["log", "info", "warn", "error", "debug", "trace"]) console[method] = (...args) => called.push([method, ...args]);
  try {
    const personal = { cookie: "session=abc; learner=12", "user-agent": "A Browser/1.0", "cf-connecting-ip": "203.0.113.7", "x-forwarded-for": "203.0.113.7", referer: "https://example.org/a-private-page", "accept-language": "ur-PK" };
    for (const path of ["/", "/en/", "/nothing/", "/robots.txt", "/_channel"]) {
      const plain = await ask(path);
      forgetChannel();
      const withPersonal = await ask(path, { headers: personal });
      assert.equal(withPersonal.status, plain.status, path);
      assert.deepEqual(Object.fromEntries(withPersonal.headers), Object.fromEntries(plain.headers), path);
      assert.equal(await withPersonal.text(), await plain.text(), path);
      assert.equal(plain.headers.get("set-cookie"), null, path);
      // Nothing of the visitor comes back in a header either (no Vary on a personal header, no echo).
      assert.equal(plain.headers.get("vary"), null, path);
    }
    assert.equal((await ask("/en/", { method: "POST", headers: personal })).status, 405);
  } finally {
    Object.assign(console, original);
  }
  assert.deepEqual(called, []);
});
