// The deploy workflow's smoke test, run here against the Worker's real code behind a local server. It shows that
// the checks pass on a host that behaves, and that each one fails on a host that does not.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import worker, { forgetChannel } from "../src/index.js";
import { publish } from "../publish.mjs";
import { pack } from "../tools/pack.mjs";
import { assertSite, smoke } from "../tools/smoke.mjs";
import { folderBucket } from "./fake-bucket.mjs";
import { folderStore } from "./fake-store.mjs";
import { mockServer, workerServer } from "./servers.mjs";
import { META, makeSite, packDir, tempDir } from "./site.mjs";

const PREVIEW = "20261216-0123456789a-p";
const RELEASE = "20261216-0123456789a";
/** A bucket (a folder) with one release of this kind live in it. */
function bucketWith(target) {
  const out = packDir();
  pack(makeSite({ target }), out, { target, ...META });
  const root = tempDir("im-school-bucket-");
  publish({ action: "release", store: folderStore(root), releaseDir: out, allowPreview: true, log: () => {} });
  return folderBucket(root);
}
async function withHost(target, env, fn) {
  const host = await workerServer(worker, { SCHOOL_BUCKET: bucketWith(target), ...env });
  try {
    return await fn(host.url);
  } finally {
    await host.close();
  }
}
const failed = (result) => result.checks.filter((c) => !c.ok).map((c) => c.name);

beforeEach(() => forgetChannel());

test("passes on a UAT-like host: a preview, closed to search engines", async () => {
  await withHost("preview", { ROBOTS: "noindex" }, async (site) => {
    const result = await smoke({ site, robots: "noindex", releaseId: PREVIEW });
    assert.deepEqual(failed(result), []);
    assert.equal(result.ok, true);
    const names = result.checks.map((c) => c.name);
    for (const name of ["the host says which release is live", `the live release is ${PREVIEW}`, "/ redirects (308) to /en/", "/en/ answers 200 with a page", "security header content-security-policy", "security header referrer-policy", "no cookie is set", "X-Robots-Tag keeps search engines out", "an unknown address answers 404, not 200", "/robots.txt answers 200 as text", "/robots.txt closes the whole site", "/assets/site.VB2UAZBR.css answers 200 and is kept for a year"]) assert.ok(names.includes(name), name);
  });
});

test("passes on an open production: a reviewed release with ROBOTS = allow", async () => {
  await withHost("release", { ROBOTS: "allow" }, async (site) => {
    const result = await smoke({ site, robots: "allow", releaseId: RELEASE });
    assert.deepEqual(failed(result), []);
    assert.ok(result.checks.some((c) => c.name === "no X-Robots-Tag on an open, reviewed release"));
    assert.ok(result.checks.some((c) => c.name === "/robots.txt opens the site"));
  });
});

test("a preview on a host set to allow must still be closed, and the smoke test expects exactly that", async () => {
  await withHost("preview", { ROBOTS: "allow" }, async (site) => {
    const result = await smoke({ site, robots: "allow", releaseId: PREVIEW });
    assert.deepEqual(failed(result), []);
    assert.ok(result.checks.some((c) => c.name === "X-Robots-Tag keeps search engines out"));
  });
});

test("fails when the host is open and should be closed, or closed and should be open", async () => {
  // The Worker was deployed with allow, but the run believes it deployed noindex (UAT pointing at production settings).
  await withHost("release", { ROBOTS: "allow" }, async (site) => {
    const result = await smoke({ site, robots: "noindex" });
    assert.equal(result.ok, false);
    assert.deepEqual(failed(result), ["X-Robots-Tag keeps search engines out", "/robots.txt closes the whole site"]);
  });
  forgetChannel();
  await withHost("release", { ROBOTS: "noindex" }, async (site) => {
    const result = await smoke({ site, robots: "allow" });
    assert.deepEqual(failed(result), ["no X-Robots-Tag on an open, reviewed release", "/robots.txt opens the site"]);
  });
});

test("asks again while the Worker deployed before still answers, and passes once the new one does", async () => {
  await withHost("release", { ROBOTS: "allow" }, async (site) => {
    let old = 2, clock = 0;
    const stale = async (url, init) => (url.endsWith("/robots.txt") && old-- > 0 ? new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } }) : fetch(url, init));
    const result = await smoke({ site, robots: "allow", releaseId: RELEASE, waitSeconds: 600, fetch: stale, sleep: async (ms) => { clock += ms; }, now: () => clock });
    assert.ok(result.ok, JSON.stringify(result.checks.filter((c) => !c.ok)));
    assert.equal(clock, 20_000);
    assert.equal(result.checks.filter((c) => c.name === "/robots.txt opens the site").length, 1);
  });
});

test("fails when another release is live than the one just published, after waiting as long as it was told to", async () => {
  await withHost("preview", {}, async (site) => {
    const sleeps = [];
    let clock = 0;
    const result = await smoke({ site, releaseId: "20261217-a707db02d7f-p", waitSeconds: 25, sleep: async (ms) => { sleeps.push(ms); clock += ms; }, now: () => clock });
    assert.equal(result.ok, false);
    assert.ok(failed(result).includes("the live release is 20261217-a707db02d7f-p"));
    assert.equal(result.checks.find((c) => c.name.startsWith("the live release is")).detail, `release ${PREVIEW}`);
    assert.deepEqual(sleeps, [10_000, 10_000, 10_000]);
  });
});

test("fails, with one clear check, when nothing is released or the host does not answer", async () => {
  const empty = await workerServer(worker, { SCHOOL_BUCKET: folderBucket(tempDir()) });
  try {
    const result = await smoke({ site: empty.url });
    assert.equal(result.ok, false);
    assert.deepEqual(result.checks, [{ name: "the host says which release is live", ok: false, detail: "HTTP 503" }]);
  } finally {
    await empty.close();
  }
  const unreachable = await smoke({ site: "http://127.0.0.1:9", fetch: async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNREFUSED" } }); } });
  assert.deepEqual(unreachable.checks, [{ name: "the host says which release is live", ok: false, detail: "no answer (ECONNREFUSED)" }]);
});

test("each rule of the host is checked: a host that breaks one fails that check", async () => {
  // A host that answers like the school's but breaks one rule at a time.
  const good = async (request) => {
    const response = await worker.fetch(new Request(`https://school.islam.museum${request.url}`), { SCHOOL_BUCKET: bucket });
    return { status: response.status, headers: Object.fromEntries(response.headers), body: Buffer.from(await response.arrayBuffer()) };
  };
  const bucket = bucketWith("preview");
  const broken = {
    "/ redirects (308) to /en/": (r, a) => (r.url === "/" ? { ...a, status: 302 } : a),
    "/en/ answers 200 with a page": (r, a) => (r.url === "/en/" ? { ...a, headers: { ...a.headers, "content-type": "text/plain" } } : a),
    "pages are checked with the host every time (no-cache)": (r, a) => (r.url === "/en/" ? { ...a, headers: { ...a.headers, "cache-control": "public, max-age=3600" } } : a),
    "security header content-security-policy": (r, a) => ({ ...a, headers: { ...a.headers, "content-security-policy": "default-src *" } }),
    "security header referrer-policy": (r, a) => ({ ...a, headers: Object.fromEntries(Object.entries(a.headers).filter(([k]) => k !== "referrer-policy")) }),
    "no cookie is set": (r, a) => ({ ...a, headers: { ...a.headers, "set-cookie": "visitor=1" } }),
    "X-Robots-Tag keeps search engines out": (r, a) => ({ ...a, headers: Object.fromEntries(Object.entries(a.headers).filter(([k]) => k !== "x-robots-tag")) }),
    "an unknown address answers 404, not 200": (r, a) => (r.url.startsWith("/no-such-page") ? { ...a, status: 200 } : a),
    "/robots.txt closes the whole site": (r, a) => (r.url === "/robots.txt" ? { ...a, body: "User-agent: *\nAllow: /\n" } : a),
    "/assets/site.VB2UAZBR.css answers 200 and is kept for a year": (r, a) => (r.url.startsWith("/assets/") ? { ...a, headers: { ...a.headers, "cache-control": "no-cache" } } : a),
  };
  for (const [name, change] of Object.entries(broken)) {
    forgetChannel();
    const host = await mockServer(async (request) => change(request, await good(request)));
    try {
      const result = await smoke({ site: host.url, robots: "noindex" });
      assert.equal(result.ok, false, name);
      assert.deepEqual(failed(result), [name]);
      assert.ok(result.checks.find((c) => c.name === name).detail.length > 0, name);
    } finally {
      await host.close();
    }
  }
});

test("it asks only the school's two hosts, or a server on this machine", () => {
  for (const site of ["https://school.islam.museum", "https://uat-school.islam.museum", "http://127.0.0.1:8787", "http://localhost:8787"]) assert.equal(assertSite(site), site);
  for (const site of ["https://islam.museum", "https://university.islam.museum", "https://uat.islam.museum", "http://school.islam.museum", "https://school.islam.museum/en/", "https://school.islam.museum.example.org", "https://127.0.0.1", "http://10.0.0.5:8787", "https://example.org"]) assert.throws(() => assertSite(site), /refusing to test/, site);
});

test("the command refuses another host and bad arguments without sending anything", () => {
  const tool = fileURLToPath(new URL("../tools/smoke.mjs", import.meta.url));
  const other = spawnSync(process.execPath, [tool, "--site", "https://islam.museum", "--robots", "noindex"], { encoding: "utf8" });
  assert.equal(other.status, 1);
  assert.match(other.stderr, /::error::refusing to test https:\/\/islam\.museum/);
  assert.equal(spawnSync(process.execPath, [tool, "--site", "http://127.0.0.1:9"], { encoding: "utf8" }).status, 2);
  assert.equal(spawnSync(process.execPath, [tool, "--site", "http://127.0.0.1:9", "--robots", "open"], { encoding: "utf8" }).status, 2);
});
