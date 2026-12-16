// The IndexNow tool, against a mock server on this machine that plays both parts: the school's host (the key file)
// and the IndexNow API (the POST). Nothing here contacts IndexNow or any real host.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BATCH, ENDPOINT, HOST, MAX_ATTEMPTS, NOTE, ORIGIN, assertEndpoint, assertHost, assertKeyOrigin, batchesOf, diffPages, keyFileServed, loadManifest, main, notify, pagesOf, submit } from "../tools/indexnow.mjs";
import { pack } from "../tools/pack.mjs";
import { mockServer } from "./servers.mjs";
import { COMMIT, COMMIT_B, META, makeSite, packDir, tempDir } from "./site.mjs";

const KEY = "0f3b5ca52bac4d7e9a1b2c3d4e5f6a7b";
const sha = (text) => createHash("sha256").update(text).digest("hex");
/** A release's deploy manifest with these pages: { "/en/": "content", … }. `closed` pages are not for indexing. */
const manifest = (pages, { target = "release", commit = COMMIT, date = "2026-12-16", host = HOST, closed = [] } = {}) => ({
  format: "im.school.release", version: 1, product: "school", host, target, commit, commitDate: `${date}T09:00:00+00:00`,
  files: [
    ...Object.entries(pages).map(([path, text]) => ({ path: path.endsWith("/") ? `${path.slice(1)}index.html` : path.slice(1), type: "text/html; charset=utf-8", bytes: text.length, sha256: sha(text), url: `https://${host}${path}`, index: target === "release" && !closed.includes(path) })),
    { path: "assets/site.VB2UAZBR.css", type: "text/css; charset=utf-8", bytes: 4, sha256: sha("body") },
  ],
});
const ONE = manifest({ "/en/": "home 1", "/en/about/": "about 1", "/en/lesson-one/": "lesson 1", "/en/my-work/": "work 1" }, { closed: ["/en/my-work/"] });

// The mock: `script` is the list of statuses the API answers with, in order (the last one repeats).
let server;
let script = [200];
let keyFile = KEY;
let retryAfter = null;
before(async () => {
  server = await mockServer((request, n) => {
    if (request.method === "GET" && request.url === `/${KEY}.txt`) return keyFile === null ? { status: 404 } : { status: 200, headers: { "content-type": "text/plain; charset=utf-8" }, body: keyFile };
    if (request.method === "POST" && request.url === "/indexnow") {
      const posts = server.requests.filter((r) => r.method === "POST").length;
      const status = script[Math.min(posts - 1, script.length - 1)];
      return { status, headers: retryAfter && status === 429 ? { "retry-after": retryAfter } : {} };
    }
    return { status: 404 };
  });
});
after(() => server.close());
beforeEach(() => {
  server.requests.length = 0;
  script = [200];
  keyFile = KEY;
  retryAfter = null;
});
const posts = () => server.requests.filter((r) => r.method === "POST").map((r) => JSON.parse(r.body));
/** One run against the mock. Sleeps are recorded, not waited. */
async function run(options) {
  const out = [];
  const sleeps = [];
  const result = await notify({ key: KEY, endpoint: `${server.url}/indexnow`, keyOrigin: server.url, env: {}, log: (line) => out.push(line), sleep: async (ms) => sleeps.push(ms), ...options });
  return { result, text: out.join("\n"), sleeps };
}

test("the host allowlist is exactly school.islam.museum: UAT and every other host are refused", async () => {
  assert.equal(HOST, "school.islam.museum");
  assert.equal(assertHost("school.islam.museum"), "school.islam.museum");
  for (const host of ["uat-school.islam.museum", "islam.museum", "university.islam.museum", "school.islam.museum.example.org", "SCHOOL.ISLAM.MUSEUM", "school.islam.museum:443", "", undefined]) assert.throws(() => assertHost(host), /IndexNow is for school\.islam\.museum only/, String(host));
  // A manifest that says it is for UAT, as the current release or the previous one.
  const uat = manifest({ "/en/": "home" }, { host: "uat-school.islam.museum" });
  await assert.rejects(run({ current: uat, doSubmit: true }), /refusing "uat-school\.islam\.museum" \(UAT and every other host are never announced\)/);
  await assert.rejects(run({ current: ONE, previous: uat, doSubmit: true }), /refusing "uat-school\.islam\.museum"/);
  // A manifest of the right host that lists a page somewhere else.
  for (const url of ["https://uat-school.islam.museum/en/", "https://islam.museum/en/", "http://school.islam.museum/en/", "https://school.islam.museum:8443/en/", "not an address"]) {
    const stray = manifest({ "/en/": "home" });
    stray.files[0].url = url;
    assert.throws(() => pagesOf(stray), /IndexNow is for school\.islam\.museum only|is not an https address of school\.islam\.museum|has no usable address/, url);
    await assert.rejects(run({ current: stray, doSubmit: true }), Error, url);
  }
  // On the command line, and in a manifest file.
  const said = [];
  assert.equal(await main(["--host", "uat-school.islam.museum", "--current", "x.json", "--submit"], { env: {}, log: () => {}, error: (line) => said.push(line) }), 1);
  assert.match(said.join("\n"), /::error::IndexNow is for school\.islam\.museum only: refusing "uat-school\.islam\.museum"/);
  const file = join(tempDir(), "deploy-manifest.json");
  writeFileSync(file, JSON.stringify(uat));
  assert.throws(() => loadManifest(file), /refusing "uat-school\.islam\.museum"/);
  writeFileSync(file, JSON.stringify({ ...ONE, product: "university", format: "im.university.release" }));
  assert.throws(() => loadManifest(file), /is not a deploy manifest of the school/);
  assert.deepEqual(server.requests, []);
});

test("addresses are sent to the IndexNow API or a test server on this machine, and nowhere else", () => {
  assert.equal(ENDPOINT, "https://api.indexnow.org/indexnow");
  assert.equal(assertEndpoint(ENDPOINT), ENDPOINT);
  assert.equal(assertEndpoint("http://127.0.0.1:8080/indexnow"), "http://127.0.0.1:8080/indexnow");
  for (const endpoint of ["https://example.org/indexnow", "https://api.indexnow.org.example.org/indexnow", "http://api.indexnow.org/indexnow", "https://127.0.0.1/indexnow", "http://10.0.0.5/indexnow", "https://www.bing.com/indexnow"]) assert.throws(() => assertEndpoint(endpoint), /refusing the endpoint/, endpoint);
  assert.equal(assertKeyOrigin(ORIGIN), ORIGIN);
  for (const origin of ["https://uat-school.islam.museum", "https://example.org", "http://school.islam.museum", "http://127.0.0.1:8080/path"]) assert.throws(() => assertKeyOrigin(origin), /refusing to look for the key file/, origin);
});

test("INDEXNOW=off switches the tool off: nothing is read, nothing is sent, even with --submit", async () => {
  for (const value of ["off", "OFF", "Off"]) {
    const { result, text } = await run({ current: ONE, doSubmit: true, env: { INDEXNOW: value } });
    assert.equal(result.outcome, "off");
    assert.equal(result.mode, "off");
    assert.match(text, /IndexNow is switched off \(INDEXNOW=off\): nothing was read, nothing was sent/);
  }
  // On the command line the manifest is not even opened.
  const resultFile = join(tempDir(), "result.json");
  assert.equal(await main(["--current", "/no/such/file.json", "--submit", "--key", KEY, "--endpoint", `${server.url}/indexnow`, "--key-origin", server.url, "--result", resultFile], { env: { INDEXNOW: "off" }, log: () => {}, error: () => {} }), 0);
  assert.equal(JSON.parse(readFileSync(resultFile, "utf8")).outcome, "off");
  assert.deepEqual(server.requests, []);
  // Any other value leaves it on (and the default is still a dry run).
  assert.equal((await run({ current: ONE, env: { INDEXNOW: "on" } })).result.outcome, "dry-run");
});

test("the default is a dry run: it prints what would be sent and contacts nothing", async () => {
  const { result, text } = await run({ current: ONE });
  assert.equal(result.mode, "dry-run");
  assert.equal(result.outcome, "dry-run");
  assert.deepEqual(result.counts, { added: 3, changed: 0, removed: 0, unchanged: 0, submitted: 0, received: 0 });
  assert.match(text, /last announced none \(first announcement: every page is new\)/);
  for (const path of ["/en/", "/en/about/", "/en/lesson-one/"]) assert.ok(text.includes(`  + ${ORIGIN}${path}`), path);
  assert.match(text, /Dry run: 3 addresses would be sent in 1 request\(s\)\. Nothing was sent\. Add --submit to send\./);
  assert.deepEqual(server.requests, []);
  // The command line without --submit is the same, key or no key.
  const file = join(tempDir(), "deploy-manifest.json");
  writeFileSync(file, JSON.stringify(ONE));
  const said = [];
  assert.equal(await main(["--current", file, "--key", KEY, "--endpoint", `${server.url}/indexnow`, "--key-origin", server.url], { env: {}, log: (line) => said.push(line), error: () => {} }), 0);
  assert.match(said.join("\n"), /Dry run: 3 addresses would be sent/);
  assert.deepEqual(server.requests, []);
});

test("the first announcement sends every page the release offers to search engines, and only those", async () => {
  const { result, text } = await run({ current: ONE, doSubmit: true });
  assert.equal(result.outcome, "received");
  assert.deepEqual(result.counts, { added: 3, changed: 0, removed: 0, unchanged: 0, submitted: 3, received: 3 });
  assert.deepEqual(result.keyFile, { served: true, status: 200 });
  // The key file was asked for first, then one POST.
  assert.deepEqual(server.requests.map((r) => `${r.method} ${r.url}`), [`GET /${KEY}.txt`, "POST /indexnow"]);
  assert.equal(server.requests[1].headers["content-type"], "application/json; charset=utf-8");
  assert.deepEqual(posts()[0], { host: "school.islam.museum", key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList: [`${ORIGIN}/en/`, `${ORIGIN}/en/about/`, `${ORIGIN}/en/lesson-one/`] });
  // "My work" is not for indexing; a stylesheet is not a page.
  assert.ok(!text.includes("/en/my-work/") && !text.includes("assets/"));
});

test("only the difference is sent: pages added, pages whose bytes changed, pages removed", async () => {
  const two = manifest({ "/en/": "home 1", "/en/about/": "about 2", "/en/lesson-two/": "lesson 2", "/en/my-work/": "work 2" }, { commit: COMMIT_B, date: "2026-12-17", closed: ["/en/my-work/"] });
  assert.deepEqual(diffPages(ONE, two), { added: [`${ORIGIN}/en/lesson-two/`], changed: [`${ORIGIN}/en/about/`], removed: [`${ORIGIN}/en/lesson-one/`], unchanged: 1 });
  const { result, text } = await run({ current: two, previous: ONE, doSubmit: true });
  assert.equal(result.outcome, "received");
  assert.deepEqual([result.current, result.previous], ["20261217-a707db02d7f", "20261216-0123456789a"]);
  assert.deepEqual(result.counts, { added: 1, changed: 1, removed: 1, unchanged: 1, submitted: 3, received: 3 });
  // A removed address is sent too, so the engine learns that it now answers 404.
  assert.deepEqual(posts()[0].urlList, [`${ORIGIN}/en/lesson-two/`, `${ORIGIN}/en/about/`, `${ORIGIN}/en/lesson-one/`]);
  assert.ok(text.includes(`  + ${ORIGIN}/en/lesson-two/`) && text.includes(`  ~ ${ORIGIN}/en/about/`) && text.includes(`  - ${ORIGIN}/en/lesson-one/`));
  // A page that stops being offered (it stays in the release, closed) counts as removed; one newly offered as added.
  const closed = manifest({ "/en/": "home 1", "/en/about/": "about 1", "/en/lesson-one/": "lesson 1", "/en/my-work/": "work 1" }, { closed: ["/en/about/"] });
  assert.deepEqual(diffPages(ONE, closed), { added: [`${ORIGIN}/en/my-work/`], changed: [], removed: [`${ORIGIN}/en/about/`], unchanged: 2 });
});

test("deploying the same release again sends nothing", async () => {
  // The same pages from another commit and another run: the bytes of the pages are what counts.
  const again = { ...manifest({ "/en/": "home 1", "/en/about/": "about 1", "/en/lesson-one/": "lesson 1", "/en/my-work/": "work 1" }, { commit: COMMIT_B, date: "2026-12-17", closed: ["/en/my-work/"] }), run: "2002" };
  for (const current of [ONE, again]) {
    const { result, text } = await run({ current, previous: ONE, doSubmit: true });
    assert.equal(result.outcome, "nothing-to-send");
    assert.deepEqual(result.counts, { added: 0, changed: 0, removed: 0, unchanged: 3, submitted: 0, received: 0 });
    assert.match(text, /Nothing changed since the last announcement: nothing to send\./);
  }
  assert.deepEqual(server.requests, []);
});

test("a preview is never announced, as the current release or as the one before", async () => {
  const preview = manifest({ "/en/": "home 1", "/en/about/": "about 1" }, { target: "preview" });
  const { result, text } = await run({ current: preview, doSubmit: true });
  assert.equal(result.outcome, "skipped-preview");
  assert.match(text, /is a preview: its pages are drafts, closed to search engines, and none is announced/);
  assert.deepEqual(server.requests, []);
  // Even a preview manifest that wrongly marked pages for indexing offers none.
  const marked = manifest({ "/en/": "home 1" }, { target: "preview" });
  marked.files[0].index = true;
  assert.equal(pagesOf(marked).size, 0);
  // After a preview, a first release announces every page.
  assert.deepEqual(diffPages(preview, ONE).added.length, 3);
});

test("a real pack: a preview offers nothing, a release offers its indexable pages", async () => {
  const dirs = { preview: packDir(), release: packDir() };
  for (const target of ["preview", "release"]) pack(makeSite({ target }), dirs[target], { target, ...META });
  const preview = loadManifest(join(dirs.preview, "deploy-manifest.json"));
  const release = loadManifest(join(dirs.release, "deploy-manifest.json"));
  assert.equal(pagesOf(preview).size, 0);
  assert.deepEqual([...pagesOf(release).keys()].sort(), [`${ORIGIN}/en/`, `${ORIGIN}/en/about/`, `${ORIGIN}/en/lesson-one/`]);
  const resultFile = join(tempDir(), "result.json");
  const said = [];
  const code = await main(["--current", join(dirs.release, "deploy-manifest.json"), "--previous", join(dirs.preview, "deploy-manifest.json"), "--key", KEY, "--endpoint", `${server.url}/indexnow`, "--key-origin", server.url, "--result", resultFile, "--submit"], { env: {}, log: (line) => said.push(line), error: (line) => said.push(line) });
  assert.equal(code, 0, said.join("\n"));
  const result = JSON.parse(readFileSync(resultFile, "utf8"));
  assert.equal(result.outcome, "received");
  assert.deepEqual(result.counts, { added: 3, changed: 0, removed: 0, unchanged: 0, submitted: 3, received: 3 });
  assert.deepEqual(result.batches, [{ batch: 1, urls: 3, statuses: [200], outcome: "received" }]);
  assert.equal(result.host, "school.islam.museum");
  // The key itself is not written into the result.
  assert.ok(!readFileSync(resultFile, "utf8").includes(KEY));
});

test("at most 10,000 addresses go in one request", async () => {
  assert.equal(BATCH, 10_000);
  const many = manifest(Object.fromEntries(Array.from({ length: 25_000 }, (_, i) => [`/en/page-${String(i).padStart(5, "0")}/`, `page ${i}`])));
  const { result } = await run({ current: many, doSubmit: true });
  assert.equal(result.outcome, "received");
  assert.deepEqual(posts().map((p) => p.urlList.length), [10_000, 10_000, 5_000]);
  assert.deepEqual(result.batches.map((b) => [b.batch, b.urls, b.outcome]), [[1, 10_000, "received"], [2, 10_000, "received"], [3, 5_000, "received"]]);
  assert.deepEqual(result.counts, { added: 25_000, changed: 0, removed: 0, unchanged: 0, submitted: 25_000, received: 25_000 });
  // Every address was sent exactly once.
  assert.equal(new Set(posts().flatMap((p) => p.urlList)).size, 25_000);
  // A caller cannot raise the limit; exactly 10,000 is one request, one more is two.
  assert.deepEqual(batchesOf(Array.from({ length: 10_001 }, (_, i) => i), 50_000).map((b) => b.length), [10_000, 1]);
  assert.deepEqual(batchesOf(Array.from({ length: 10_000 }, (_, i) => i)).map((b) => b.length), [10_000]);
  assert.deepEqual(batchesOf([]), []);
});

test("202 also means received", async () => {
  script = [202];
  const { result } = await run({ current: ONE, doSubmit: true });
  assert.equal(result.outcome, "received");
  assert.deepEqual(result.batches[0].statuses, [202]);
});

test("429 and 5xx are tried again, waiting longer each time, a bounded number of times", async () => {
  script = [429, 503, 500, 200];
  let { result, sleeps } = await run({ current: ONE, doSubmit: true });
  assert.equal(result.outcome, "received");
  assert.deepEqual(result.batches, [{ batch: 1, urls: 3, statuses: [429, 503, 500, 200], outcome: "received" }]);
  assert.deepEqual(sleeps, [2_000, 4_000, 8_000]);
  assert.equal(posts().length, 4);

  // It gives up after MAX_ATTEMPTS, and says so: the run fails, nothing is claimed.
  server.requests.length = 0;
  script = [503];
  ({ result, sleeps } = await run({ current: ONE, doSubmit: true }));
  assert.equal(MAX_ATTEMPTS, 5);
  assert.equal(result.outcome, "failed");
  assert.deepEqual(result.batches, [{ batch: 1, urls: 3, statuses: [503, 503, 503, 503, 503], outcome: "gave-up" }]);
  assert.deepEqual(sleeps, [2_000, 4_000, 8_000, 16_000]);
  assert.equal(posts().length, 5);
  assert.equal(result.counts.received, 0);

  // The service's own Retry-After is honoured, up to a ceiling.
  server.requests.length = 0;
  script = [429, 429, 200];
  retryAfter = "7";
  ({ result, sleeps } = await run({ current: ONE, doSubmit: true }));
  assert.deepEqual(sleeps, [7_000, 7_000]);
  retryAfter = "86400";
  server.requests.length = 0;
  ({ sleeps } = await run({ current: ONE, doSubmit: true }));
  assert.deepEqual(sleeps, [60_000, 60_000]);
});

test("no answer at all is tried again like a 5xx", async () => {
  let calls = 0;
  const flaky = async (url, init) => {
    calls += 1;
    if (calls <= 2) throw new TypeError("fetch failed");
    return fetch(url, init);
  };
  const records = await submit({ urls: [`${ORIGIN}/en/`], key: KEY, endpoint: `${server.url}/indexnow`, fetch: flaky, sleep: async () => {} });
  assert.deepEqual(records, [{ batch: 1, urls: 1, statuses: [0, 0, 200], outcome: "received" }]);
});

for (const status of [400, 403, 422]) {
  test(`${status} is reported and not tried again`, async () => {
    script = [status];
    const { result, text, sleeps } = await run({ current: ONE, doSubmit: true });
    assert.equal(result.outcome, "failed");
    assert.deepEqual(result.batches, [{ batch: 1, urls: 3, statuses: [status], outcome: "refused" }]);
    assert.equal(posts().length, 1);
    assert.deepEqual(sleeps, []);
    assert.ok(text.includes(`request 1: 3 addresses, refused (HTTP ${status})`));
    assert.match(text, /IndexNow received 0 of 3 addresses: the rest were refused or not sent\./);
  });
}

test("after a refused or abandoned request, the requests after it are not sent", async () => {
  const many = manifest(Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`/en/page-${i}/`, `page ${i}`])));
  script = [200, 403, 200];
  const { result } = await run({ current: many, doSubmit: true, options: { batchSize: 2 } });
  assert.equal(result.outcome, "failed");
  assert.deepEqual(result.batches.map((b) => b.outcome), ["received", "refused"]);
  assert.deepEqual(result.counts, { added: 5, changed: 0, removed: 0, unchanged: 0, submitted: 4, received: 2 });
  assert.equal(posts().length, 2);
});

test("sending needs a key, and the host must already serve the key file", async () => {
  for (const key of [null, undefined, "", "short", "has spaces in it", "a/../../b-c-d-e-f"]) await assert.rejects(run({ current: ONE, doSubmit: true, key }), /--submit needs --key/, String(key));
  assert.deepEqual(server.requests, []);
  // The host answers 404 for the key file (INDEXNOW_KEY not set on the Worker): nothing is sent.
  keyFile = null;
  let { result, text } = await run({ current: ONE, doSubmit: true });
  assert.equal(result.outcome, "key-file-not-served");
  assert.deepEqual(result.keyFile, { served: false, status: 404 });
  assert.match(text, /The host does not serve the key file .* answered 404\): nothing was sent\./);
  // It serves something else at that address.
  keyFile = "another-key-entirely";
  ({ result } = await run({ current: ONE, doSubmit: true }));
  assert.equal(result.outcome, "key-file-not-served");
  assert.equal(posts().length, 0);
  // A key in the file with a line break after it is still the key.
  keyFile = `${KEY}\n`;
  assert.equal((await keyFileServed({ key: KEY, origin: server.url })).served, true);
  // No answer at all.
  assert.deepEqual(await keyFileServed({ key: KEY, origin: server.url, fetch: async () => { throw new TypeError("fetch failed"); } }), { served: false, status: 0 });
  // A redirect is not followed: IndexNow wants the file itself.
  assert.deepEqual(await keyFileServed({ key: KEY, origin: server.url, fetch: async () => new Response(null, { status: 308, headers: { location: "/elsewhere" } }) }), { served: false, status: 308 });
});

test("the command line: exit codes, the key from the environment, and the result file", async () => {
  const dir = tempDir();
  const current = join(dir, "current.json");
  writeFileSync(current, JSON.stringify(ONE));
  const said = [];
  const io = (env = {}) => ({ env, log: (line) => said.push(line), error: (line) => said.push(line), sleep: async () => {} });
  const base = ["--current", current, "--endpoint", `${server.url}/indexnow`, "--key-origin", server.url];
  assert.equal(await main([], io()), 2);
  assert.match(said.join("\n"), /usage: node workers\/school\/tools\/indexnow\.mjs --current/);
  // The key may come from the environment, so it need not appear on a command line.
  assert.equal(await main([...base, "--submit", "--result", join(dir, "a.json")], io({ INDEXNOW_KEY: KEY })), 0);
  assert.equal(JSON.parse(readFileSync(join(dir, "a.json"), "utf8")).outcome, "received");
  // No key: exit 1, nothing sent.
  server.requests.length = 0;
  assert.equal(await main([...base, "--submit"], io()), 1);
  assert.deepEqual(server.requests, []);
  // A refusal by the service: exit 1, and the result file still says what happened.
  script = [403];
  assert.equal(await main([...base, "--submit", "--key", KEY, "--result", join(dir, "b.json")], io()), 1);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, "b.json"), "utf8")).batches, [{ batch: 1, urls: 3, statuses: [403], outcome: "refused" }]);
  // A foreign endpoint, and a manifest that cannot be read: exit 1, no result claimed.
  assert.equal(await main(["--current", current, "--endpoint", "https://example.org/indexnow", "--submit", "--key", KEY, "--result", join(dir, "c.json")], io()), 1);
  assert.ok(!existsSync(join(dir, "c.json")));
  assert.equal(await main(["--current", join(dir, "missing.json")], io()), 1);
  // The manifest must be that of the release just made live, when the workflow names one.
  server.requests.length = 0;
  script = [200];
  assert.equal(await main([...base, "--submit", "--key", KEY, "--expect-release", "20261217-a707db02d7f"], io()), 1);
  assert.match(said.join("\n"), /is the manifest of 20261216-0123456789a, not of 20261217-a707db02d7f: nothing was sent/);
  assert.deepEqual(server.requests, []);
  assert.equal(await main([...base, "--submit", "--key", KEY, "--expect-release", "20261216-0123456789a"], io()), 0);
});

test("it reports what was received and never claims that anything was indexed", async () => {
  const { result, text } = await run({ current: ONE, doSubmit: true });
  assert.equal(result.note, NOTE);
  assert.match(NOTE, /Receiving is not indexing/);
  assert.match(text, /IndexNow received 3 addresses\. Receiving is not indexing\./);
  // In the result: counts of what was submitted and received, HTTP statuses, and no word of indexing but the caveat.
  const said = `${text}\n${JSON.stringify({ ...result, note: "" })}`;
  assert.ok(!/\bindexed\b|\bwill be indexed\b|\branked\b|\blisted in\b/i.test(said), said);
  const source = readFileSync(new URL("../tools/indexnow.mjs", import.meta.url), "utf8");
  assert.ok(!/outcome: "indexed"|"indexed"/.test(source));
});
