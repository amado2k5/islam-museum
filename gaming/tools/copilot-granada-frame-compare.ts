// Matched A/B/B/A frame measurements on the same machine, media and browser, one context at a time.
// Usage: npx tsx --tsconfig tsconfig.json tools/copilot-granada-frame-compare.ts <before release> <after release>
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { startLocalHost } from "./local-host";

if (!process.argv[2] || !process.argv[3]) throw new Error("Supply before and after local release folders.");
const before = await startLocalHost(resolve(process.argv[2]));
const after = await startLocalHost(resolve(process.argv[3]));
if (!before.withModels || !after.withModels) { before.close(); after.close(); throw new Error("Both releases must use local models."); }
const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const browser = await chromium.launch({ channel: "chrome", headless: false,
  args: ["--mute-audio", "--window-size=1960,1200", "--force-device-scale-factor=1"] });
const samples: unknown[] = [];
try {
  for (const [name, host] of [["before", before], ["after", after], ["after", after], ["before", before]] as const) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    try {
      const page = await context.newPage();
      await page.goto(`${host.base}/granada/?difficulty=medium&lang=en&fresh=1&seed=7&music=off&q=medium&debug=1&counters=1`);
      await page.waitForFunction(() => Boolean((window as any).__GR__?.ready));
      await page.locator("#brief-start").click();
      await page.waitForFunction(() => (window as any).__GR__.threeD === "on", undefined, { timeout: 180_000 });
      await page.waitForFunction(() => (window as any).__GR__.stage().info().models.includes("granada/catalogue-castle-lod1"), undefined, { timeout: 60_000 });
      await page.waitForTimeout(5000);
      await page.locator("#speed-2").click();
      await page.evaluate(() => (window as any).__GR__.countersStartOver());
      console.log(`${name}: measuring 30 seconds`);
      await page.waitForTimeout(30_000);
      const counters = await page.evaluate(() => (window as any).__GR__.counters());
      samples.push({ name, releaseCommit: host.manifest.commit, counters });
      console.log(JSON.stringify({ name, counters }));
    } finally { await context.close(); }
  }
} finally { await browser.close(); before.close(); after.close(); }
writeFileSync(resolve(import.meta.dirname, `../../docs/gaming/evidence/copilot/granada/frame-comparison-${date}.json`),
  JSON.stringify({ viewport: [1920, 1080], preset: "medium", seed: 7, seconds: 30, warmupSeconds: 5, order: "before/after/after/before", samples }, null, 2) + "\n");
