// Opens a built release of DIVE in real Chrome, on this machine, behind the DIVE host's own code (local-host.ts), and
// checks that it comes up as a visitor would get it: the page, its script and style, the ocean and (when the media
// pack is on this machine) the scanned reef, all from the one host, under the host's content security policy, with
// nothing refused, nothing missing and nothing asked of another origin.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/release-smoke.ts [release dir=dist/dive] [--shot <file.png>]
//
// It never opens UAT or production (founder rule, 28 November 2026): it starts its own host on 127.0.0.1.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { checkDiveHost, startDiveHost } from "./local-host";

const args = process.argv.slice(2);
const releaseDir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--shot") ?? "dist/dive";
const shot = args.includes("--shot") ? args[args.indexOf("--shot") + 1] : undefined;

const host = await startDiveHost(releaseDir, 0);
const problems = await checkDiveHost(host, releaseDir);
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--window-size=1280,810", "--window-position=0,0", "--force-device-scale-factor=1", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });
let told: unknown = null;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const asked: { url: string; status: number }[] = [];
  page.on("pageerror", (e) => problems.push(`the page threw: ${String(e).slice(0, 300)}`));
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`the console reported: ${m.text().slice(0, 300)}`);
  });
  page.on("requestfailed", (r) => problems.push(`${r.url()} failed: ${r.failure()?.errorText ?? "unknown"}`));
  page.on("response", (r) => asked.push({ url: r.url(), status: r.status() }));
  await page.goto(`${host.base}/?q=high&hud=off&t=12`);
  type Hook = { ready?: boolean; error?: string; info(): unknown };
  await page.waitForFunction(() => { const d = (window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__; return d?.ready || d?.error; }, undefined, { timeout: 180000 });
  const state = await page.evaluate(() => { const d = (window as unknown as { __DV__: Hook }).__DV__; return { ready: !!d.ready, error: d.error ?? null }; });
  if (!state.ready) problems.push(`the page did not come up: ${state.error}`);
  else {
    await page.waitForTimeout(2500);
    told = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
    if (shot) await page.screenshot({ path: shot });
  }
  // Everything came from the one host, and nothing was refused or missing.
  const elsewhere = asked.filter((a) => !a.url.startsWith(host.base) && !a.url.startsWith("data:") && !a.url.startsWith("blob:"));
  if (elsewhere.length) problems.push(`the page asked another origin: ${elsewhere.slice(0, 3).map((a) => a.url).join(", ")}`);
  const failed = asked.filter((a) => a.status >= 400);
  if (failed.length) problems.push(`${failed.length} requests were refused or missing, the first: ${failed.slice(0, 4).map((a) => `${a.status} ${a.url.replace(host.base, "")}`).join(", ")}`);
  const from = (prefix: string): number => asked.filter((a) => a.url.startsWith(`${host.base}${prefix}`) && a.status < 400).length;
  if (from("/data/") < 2) problems.push("the page did not read the ocean from /data/");
  if (host.withMedia && from("/media/") < 10) problems.push(`the media pack is on this machine but the page read only ${from("/media/")} files from /media/`);
  console.log(`release ${host.releaseId}: ${asked.length} requests (${from("/assets/")} assets, ${from("/data/")} of the ocean, ${from("/media/")} media)${host.withMedia ? "" : "; no media pack on this machine"}`);
} finally {
  await browser.close();
  host.close();
}
const info = told as { media?: unknown; court?: unknown; hoard?: unknown; records?: unknown } | null;
if (info) console.log(JSON.stringify({ media: info.media, court: info.court, hoard: info.hoard }).slice(0, 600));
if (shot && info) writeFileSync(`${shot}.json`, `${JSON.stringify(info, null, 1)}\n`);
for (const p of [...new Set(problems)]) console.error(`PROBLEM  ${p}`);
if (problems.length) process.exit(1);
console.log("the release comes up in Chrome behind the host's own code");
