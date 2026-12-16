#!/usr/bin/env node
// Tells IndexNow (Bing, Yandex, Naver, Seznam and others) which pages of the school changed with a release.
// The school's own tool: the museum's shared helper (scripts/indexnow.mjs) is not used and not changed.
//
//   node workers/school/tools/indexnow.mjs --current <deploy-manifest.json> [--previous <deploy-manifest.json>]
//        [--key <key>] [--result <file>] [--endpoint <url>] [--key-origin <origin>] [--expect-release <id>] [--submit]
//
//   --current    the deploy manifest of the release that is now live
//   --previous   the deploy manifest of the release last announced with success; without it every page is new
//   --submit     send. Without it this is a dry run: it prints what would be sent, and contacts nothing
//   --key        the IndexNow key (needed to send); the host must already serve it at /<key>.txt
//   --result     write counts and statuses to this file, as JSON
//   --expect-release  stop unless --current is the manifest of this release id (the one just made live)
//
// What it will and will not do:
//   - It announces pages of https://school.islam.museum and of no other host. UAT is never announced: an address on
//     another host, in a manifest or on the command line, stops the run.
//   - INDEXNOW=off in the environment switches it off entirely.
//   - It sends only what changed: pages added, pages whose bytes changed, pages removed. Deploying the same release
//     again sends nothing. Only pages the build offers to search engines count; a preview has none.
//   - At most 10,000 addresses per request. 200 and 202 mean received. 400, 403 and 422 are reported and not tried
//     again. 429 and 5xx are tried again a few times, waiting longer each time, and then given up.
//   - "Received" is all it ever reports. Whether and when a search engine reads or lists a page is that engine's
//     decision, and nothing here claims otherwise.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCT, RELEASE_FORMAT } from "../src/route.js";
import { PRODUCTION_HOST } from "./environment.mjs";
import { releaseIdOf } from "./pack.mjs";

/** The only host this tool announces. */
export const HOST = PRODUCTION_HOST;
export const ORIGIN = `https://${HOST}`;
export const ENDPOINT = "https://api.indexnow.org/indexnow";
/** IndexNow accepts up to 10,000 addresses in one request. */
export const BATCH = 10_000;
export const MAX_ATTEMPTS = 5;
const KEY = /^[A-Za-z0-9-]{8,128}$/;
export const NOTE = "IndexNow received these addresses. Receiving is not indexing: whether and when a search engine reads or lists a page is its own decision.";

export function assertHost(host) {
  if (host !== HOST) throw new Error(`IndexNow is for ${HOST} only: refusing "${host}" (UAT and every other host are never announced)`);
  return host;
}

const isLoopback = (url) => url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
/** The endpoint is the public IndexNow API, or (for tests) a server on this machine. Nothing else is ever sent a list. */
export function assertEndpoint(endpoint) {
  const url = new URL(endpoint);
  if (endpoint !== ENDPOINT && !isLoopback(url)) throw new Error(`refusing the endpoint ${endpoint}: only ${ENDPOINT}, or a test server on this machine`);
  return endpoint;
}
/** Where the key file is looked for: the school's own address, or (for tests) a server on this machine. */
export function assertKeyOrigin(origin) {
  if (origin !== ORIGIN && !(isLoopback(new URL(origin)) && new URL(origin).origin === origin)) throw new Error(`refusing to look for the key file at ${origin}: only ${ORIGIN}, or a test server on this machine`);
  return origin;
}

/** A deploy manifest read from a file, refused unless it is the school's own. */
export function loadManifest(file) {
  let m;
  try {
    m = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    throw new Error(`${file} cannot be read as a deploy manifest`);
  }
  if (!m || m.format !== RELEASE_FORMAT || m.product !== PRODUCT || !Array.isArray(m.files)) throw new Error(`${file} is not a deploy manifest of the school`);
  assertHost(m.host);
  return m;
}

/** The pages a release offers to search engines: address -> SHA-256 of the page. Any address off the host stops the run. */
export function pagesOf(manifest) {
  const pages = new Map();
  if (!manifest || manifest.target !== "release") return pages;
  for (const f of manifest.files) {
    if (f.index !== true) continue;
    let url;
    try {
      url = new URL(f.url);
    } catch {
      throw new Error(`${f.path} has no usable address ("${f.url}")`);
    }
    if (url.protocol !== "https:" || url.port !== "") throw new Error(`${f.url} is not an https address of ${HOST}`);
    assertHost(url.hostname);
    pages.set(f.url, f.sha256);
  }
  return pages;
}

/** What changed between the release last announced and the one now live. Each list is sorted. */
export function diffPages(previous, current) {
  const before = pagesOf(previous);
  const after = pagesOf(current);
  const added = [...after.keys()].filter((u) => !before.has(u)).sort();
  const changed = [...after.keys()].filter((u) => before.has(u) && before.get(u) !== after.get(u)).sort();
  const removed = [...before.keys()].filter((u) => !after.has(u)).sort();
  return { added, changed, removed, unchanged: after.size - added.length - changed.length };
}

export function batchesOf(urls, size = BATCH) {
  const n = Math.min(Math.max(1, size), BATCH);
  const out = [];
  for (let i = 0; i < urls.length; i += n) out.push(urls.slice(i, i + n));
  return out;
}

/** True when the host answers /<key>.txt with the key itself, status 200 and no redirect: what IndexNow will look for. */
export async function keyFileServed({ key, origin = ORIGIN, fetch: get = fetch }) {
  try {
    const response = await get(`${origin}/${key}.txt`, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
    const body = response.status === 200 ? (await response.text()).trim() : "";
    return { served: response.status === 200 && body === key, status: response.status };
  } catch {
    return { served: false, status: 0 };
  }
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/**
 * Sends the addresses, one request per batch. Stops at the first batch that is refused or given up, so a failing
 * service is not asked again and again. Returns one record per batch sent.
 */
export async function submit({ urls, key, endpoint = ENDPOINT, fetch: post = fetch, sleep = wait, maxAttempts = MAX_ATTEMPTS, baseDelayMs = 2_000, maxDelayMs = 60_000, batchSize = BATCH }) {
  const records = [];
  const all = batchesOf(urls, batchSize);
  for (const [i, batch] of all.entries()) {
    const record = { batch: i + 1, urls: batch.length, statuses: [], outcome: "gave-up" };
    records.push(record);
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      let status = 0;
      let retryAfter = null;
      try {
        const response = await post(endpoint, { method: "POST", redirect: "manual", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList: batch }), signal: AbortSignal.timeout(60_000) });
        status = response.status;
        retryAfter = Number(response.headers.get("retry-after"));
        await response.body?.cancel?.();
      } catch {
        // No answer at all (a dropped connection, a timeout) is treated like a 5xx: worth another try.
      }
      record.statuses.push(status);
      if (status === 200 || status === 202) {
        record.outcome = "received";
        break;
      }
      const again = status === 0 || status === 429 || status >= 500;
      if (!again) {
        // 400 bad request, 403 key not valid, 422 addresses that do not belong to the host or key: trying again cannot help.
        record.outcome = "refused";
        break;
      }
      if (attempt < maxAttempts) await sleep(Math.min(maxDelayMs, Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : baseDelayMs * 2 ** (attempt - 1)));
    }
    if (record.outcome !== "received") break;
  }
  return records;
}

/**
 * One run. Returns the result that --result writes. `outcome` is one of:
 *   off, skipped-preview, nothing-to-send, dry-run, received, key-file-not-served, failed
 */
export async function notify({ current, previous = null, key = null, doSubmit = false, endpoint = ENDPOINT, keyOrigin = ORIGIN, env = process.env, fetch: f = fetch, sleep = wait, log = console.log, options = {} }) {
  const result = { tool: "workers/school/tools/indexnow.mjs", host: HOST, endpoint, mode: doSubmit ? "submit" : "dry-run", outcome: null, current: null, previous: null, counts: { added: 0, changed: 0, removed: 0, unchanged: 0, submitted: 0, received: 0 }, keyFile: null, batches: [], note: NOTE };
  if (String(env.INDEXNOW ?? "").toLowerCase() === "off") {
    log("IndexNow is switched off (INDEXNOW=off): nothing was read, nothing was sent.");
    return { ...result, mode: "off", outcome: "off" };
  }
  assertEndpoint(endpoint);
  assertKeyOrigin(keyOrigin);
  assertHost(current.host);
  if (previous) assertHost(previous.host);
  result.current = releaseIdOf(current);
  result.previous = previous ? releaseIdOf(previous) : null;
  if (current.target !== "release") {
    log(`${result.current} is a preview: its pages are drafts, closed to search engines, and none is announced.`);
    return { ...result, outcome: "skipped-preview" };
  }
  const diff = diffPages(previous, current);
  const urls = [...diff.added, ...diff.changed, ...diff.removed];
  result.counts = { added: diff.added.length, changed: diff.changed.length, removed: diff.removed.length, unchanged: diff.unchanged, submitted: 0, received: 0 };
  log(`IndexNow for ${HOST}: release ${result.current}, last announced ${result.previous ?? "none (first announcement: every page is new)"}`);
  log(`  added ${diff.added.length}, changed ${diff.changed.length}, removed ${diff.removed.length}, unchanged ${diff.unchanged}`);
  for (const [mark, list] of [["+", diff.added], ["~", diff.changed], ["-", diff.removed]]) {
    for (const url of list.slice(0, 50)) log(`  ${mark} ${url}`);
    if (list.length > 50) log(`  ${mark} … and ${list.length - 50} more`);
  }
  if (!urls.length) {
    log("Nothing changed since the last announcement: nothing to send.");
    return { ...result, outcome: "nothing-to-send" };
  }
  if (!doSubmit) {
    log(`Dry run: ${urls.length} address${urls.length === 1 ? "" : "es"} would be sent in ${batchesOf(urls, options.batchSize).length} request(s). Nothing was sent. Add --submit to send.`);
    return { ...result, outcome: "dry-run" };
  }
  if (typeof key !== "string" || !KEY.test(key)) throw new Error("--submit needs --key, the IndexNow key (8 to 128 letters, digits or dashes)");
  // IndexNow will fetch the key file to check that the sender runs the host. If the host does not serve it, every
  // request would be refused, so none is made.
  result.keyFile = await keyFileServed({ key, origin: keyOrigin, fetch: f });
  if (!result.keyFile.served) {
    log(`The host does not serve the key file (${ORIGIN}/<key>.txt answered ${result.keyFile.status || "nothing"}): nothing was sent.`);
    return { ...result, outcome: "key-file-not-served" };
  }
  result.batches = await submit({ urls, key, endpoint, fetch: f, sleep, ...options });
  result.counts.submitted = result.batches.reduce((n, b) => n + b.urls, 0);
  result.counts.received = result.batches.filter((b) => b.outcome === "received").reduce((n, b) => n + b.urls, 0);
  for (const b of result.batches) log(`  request ${b.batch}: ${b.urls} addresses, ${b.outcome} (HTTP ${b.statuses.join(", ")})`);
  const ok = result.counts.received === urls.length;
  log(ok ? `IndexNow received ${urls.length} address${urls.length === 1 ? "" : "es"}. Receiving is not indexing.` : `IndexNow received ${result.counts.received} of ${urls.length} addresses: the rest were refused or not sent.`);
  return { ...result, outcome: ok ? "received" : "failed" };
}

const FINE = new Set(["off", "skipped-preview", "nothing-to-send", "dry-run", "received"]);

/** The command line. Returns the exit code. `io` is replaced in tests. */
export async function main(argv, io = {}) {
  const { env = process.env, log = console.log, error = console.error } = io;
  const opt = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  try {
    if (opt("host") !== undefined) assertHost(opt("host"));
    const resultFile = opt("result");
    const save = (result) => {
      if (resultFile) writeFileSync(resolve(resultFile), `${JSON.stringify(result, null, 1)}\n`);
      return FINE.has(result.outcome) ? 0 : 1;
    };
    if (String(env.INDEXNOW ?? "").toLowerCase() === "off") return save(await notify({ current: null, env, log }));
    if (!opt("current")) {
      error("usage: node workers/school/tools/indexnow.mjs --current <deploy-manifest.json> [--previous <deploy-manifest.json>] [--key <key>] [--result <file>] [--endpoint <url>] [--key-origin <origin>] [--expect-release <id>] [--submit]");
      return 2;
    }
    const current = loadManifest(resolve(opt("current")));
    const previous = opt("previous") ? loadManifest(resolve(opt("previous"))) : null;
    // The deploy workflow names the release it has just made live; a manifest of any other release is not announced.
    if (opt("expect-release") !== undefined && releaseIdOf(current) !== opt("expect-release")) throw new Error(`${opt("current")} is the manifest of ${releaseIdOf(current)}, not of ${opt("expect-release")}: nothing was sent`);
    return save(await notify({ current, previous, key: opt("key") ?? env.INDEXNOW_KEY ?? null, doSubmit: argv.includes("--submit"), endpoint: opt("endpoint") ?? ENDPOINT, keyOrigin: opt("key-origin") ?? ORIGIN, env, log, fetch: io.fetch ?? fetch, sleep: io.sleep ?? wait, options: io.options ?? {} }));
  } catch (e) {
    error(`::error::${e.message}`);
    return 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exit(await main(process.argv.slice(2)));
