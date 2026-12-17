#!/usr/bin/env node
// The smoke test the deploy workflow runs after a release or a rollback: a handful of plain GET requests to the
// school's host, asking whether it answers the way the host's rules say. It reads public pages and writes nothing.
//
//   node workers/school/tools/smoke.mjs --site <https://school.islam.museum | https://uat-school.islam.museum>
//        --robots <noindex|allow> [--release-id <id>] [--wait-seconds <n>]
//
//   --robots       the ROBOTS setting the Worker was deployed with (workers/school/wrangler.production.toml)
//   --release-id   the release that should be live (after a release run)
//   --wait-seconds how long to wait for the host to name that release (a new Custom Domain's DNS record and
//                  certificate take a few minutes on the first deploy; a running Worker trusts the pointer for 30 s)
//
// It asks only the school's two hosts (or, for the tests, a server on this machine), never any other address.
// No agent runs it against a real host: every check of the school by an agent is local (test/smoke.test.mjs).
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HOME, IMMUTABLE, NOINDEX, NO_CACHE, SECURITY_HEADERS } from "../src/route.js";
import { ENVIRONMENTS } from "./environment.mjs";

const SITES = Object.values(ENVIRONMENTS).map((e) => `https://${e.host}`);
export function assertSite(site) {
  const url = new URL(site);
  const local = url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if (url.origin !== site || (!SITES.includes(site) && !local)) throw new Error(`refusing to test ${site}: only ${SITES.join(", ")}, or a test server on this machine`);
  return site;
}

export const SETTLE_MS = 120_000;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Runs every check and returns { ok, checks: [{ name, ok, detail }] }. */
export async function smoke({ site, robots = "noindex", releaseId = null, waitSeconds = 0, fetch: f = fetch, sleep = wait, now = Date.now }) {
  assertSite(site);
  const get = (path) => f(`${site}${path}`, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
  const checks = [];
  const check = (name, ok, detail = "") => checks.push({ name, ok: Boolean(ok), detail: ok ? "" : detail });

  // Which release does the host say is live? Asked again until it names the expected one, or the time is up.
  const deadline = now() + waitSeconds * 1000;
  let channel = null;
  let seen = "no answer";
  for (;;) {
    try {
      const response = await get("/_channel");
      seen = `HTTP ${response.status}`;
      channel = response.status === 200 ? await response.json() : null;
      if (channel) seen = `release ${channel.current}`;
    } catch (e) {
      seen = `no answer (${e.cause?.code ?? e.name})`;
    }
    if ((channel && (!releaseId || channel.current === releaseId)) || now() >= deadline) break;
    await sleep(10_000);
  }
  check("the host says which release is live", channel !== null, seen);
  if (releaseId) check(`the live release is ${releaseId}`, channel?.current === releaseId, seen);
  if (!channel) return { ok: false, checks };

  // A Worker just deployed takes a little while to answer everywhere: for a few seconds the one before it, with its
  // own settings, can still reply. So the rest is asked again until it passes, within the same wait and at most
  // SETTLE_MS. A host that is really wrong still fails.
  const settled = Math.min(deadline, now() + SETTLE_MS);
  const first = checks.length;
  for (;;) {
    checks.length = first;
    await hostChecks({ get, check, robots, channel });
    if (checks.every((c) => c.ok) || now() >= settled) break;
    await sleep(10_000);
  }
  return { ok: checks.every((c) => c.ok), checks };
}

async function hostChecks({ get, check, robots, channel }) {
  const root = await get("/");
  check("/ redirects (308) to /en/", root.status === 308 && root.headers.get("location") === HOME, `HTTP ${root.status}, location ${root.headers.get("location")}`);

  const home = await get(HOME);
  const html = home.status === 200 ? await home.text() : "";
  check("/en/ answers 200 with a page", home.status === 200 && (home.headers.get("content-type") ?? "").startsWith("text/html") && html.includes("<html"), `HTTP ${home.status}, ${home.headers.get("content-type")}`);
  check("pages are checked with the host every time (no-cache)", home.headers.get("cache-control") === NO_CACHE, `cache-control: ${home.headers.get("cache-control")}`);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) check(`security header ${name}`, home.headers.get(name) === value, `got: ${home.headers.get(name)}`);
  check("no cookie is set", home.headers.get("set-cookie") === null, "the response sets a cookie");

  // A draft is never offered to a search engine: closed unless the setting says allow AND a reviewed release is live.
  const closed = robots !== "allow" || channel.target !== "release";
  check(closed ? "X-Robots-Tag keeps search engines out" : "no X-Robots-Tag on an open, reviewed release", home.headers.get("x-robots-tag") === (closed ? NOINDEX : null), `x-robots-tag: ${home.headers.get("x-robots-tag")}`);

  const missing = await get("/no-such-page-smoke-test/");
  check("an unknown address answers 404, not 200", missing.status === 404, `HTTP ${missing.status}`);
  await missing.body?.cancel?.();

  const robotsFile = await get("/robots.txt");
  const robotsText = robotsFile.status === 200 ? await robotsFile.text() : "";
  check("/robots.txt answers 200 as text", robotsFile.status === 200 && (robotsFile.headers.get("content-type") ?? "").startsWith("text/plain"), `HTTP ${robotsFile.status}, ${robotsFile.headers.get("content-type")}`);
  check(closed ? "/robots.txt closes the whole site" : "/robots.txt opens the site", /^Disallow:\s*\/\s*$/m.test(robotsText) === closed, robotsText.slice(0, 120));

  const asset = (/(?:href|src)="(\/assets\/[^"]+)"/.exec(html) ?? [])[1];
  if (!asset) check("the home page loads a file from /assets/", false, "no /assets/ address found in /en/");
  else {
    const file = await get(asset);
    check(`${asset} answers 200 and is kept for a year`, file.status === 200 && file.headers.get("cache-control") === IMMUTABLE, `HTTP ${file.status}, cache-control: ${file.headers.get("cache-control")}`);
    await file.body?.cancel?.();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args[i + 1] : undefined;
  };
  if (!opt("site") || !["noindex", "allow"].includes(opt("robots"))) {
    console.error("usage: node workers/school/tools/smoke.mjs --site <https://school.islam.museum | https://uat-school.islam.museum> --robots <noindex|allow> [--release-id <id>] [--wait-seconds <n>]");
    process.exit(2);
  }
  try {
    const { ok, checks } = await smoke({ site: opt("site"), robots: opt("robots"), releaseId: opt("release-id") || null, waitSeconds: Number(opt("wait-seconds") ?? 0) });
    for (const c of checks) console.log(`${c.ok ? "ok  " : "FAIL"}  ${c.name}${c.ok ? "" : `  (${c.detail})`}`);
    if (!ok) {
      console.error(`::error::${checks.filter((c) => !c.ok).length} of ${checks.length} smoke-test checks failed on ${opt("site")}`);
      process.exit(1);
    }
    console.log(`all ${checks.length} smoke-test checks passed on ${opt("site")}`);
  } catch (e) {
    console.error(`::error::${e.message}`);
    process.exit(1);
  }
}
