// Sequential visible-Chrome measurements against the built local release. Never updates the baseline.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { startLocalHost } from "./local-host";
import { comparePerformance, type PerfBaseline, type PerfRecord } from "./copilot-granada-perf-compare";

const root = resolve(import.meta.dirname, "../..");
const evidence = resolve(root, "docs/gaming/evidence/copilot/granada");
mkdirSync(evidence, { recursive: true });
const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const served = await startLocalHost(resolve(root, "gaming/dist/release"));
if (!served.withModels) { served.close(); throw new Error("Build with build:release:media and provide local models before measuring."); }
const records: Array<PerfRecord & { loaded: PerfRecord["counters"]; debug: unknown }> = [];
const browser = await chromium.launch({ channel: "chrome", headless: false,
  args: ["--mute-audio", "--window-size=1960,1200", "--window-position=0,0", "--force-device-scale-factor=1"] });
try {
  for (const [width, height] of [[1280, 800], [1920, 1080]]) for (const preset of ["low", "medium", "high"]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    try {
      const page = await context.newPage();
      await page.goto(`${served.base}/granada/?difficulty=medium&lang=en&seed=7&music=off&fresh=1&q=${preset}&debug=1&counters=1`);
      await page.waitForFunction(() => Boolean((window as any).__GR__?.ready));
      await page.locator("#brief-start").click();
      await page.waitForFunction(() => (window as any).__GR__.threeD !== "pending", undefined, { timeout: 180_000 });
      const state = await page.evaluate(() => (window as any).__GR__.threeD);
      if (state !== "on") throw new Error(`3D unavailable at ${width}x${height}/${preset}: ${state}`);
      await page.waitForFunction(() => (window as any).__GR__.stage().info().models.includes("granada/town"), undefined, { timeout: 60_000 });
      const loaded = await page.evaluate(() => (window as any).__GR__.counters()) as PerfRecord["counters"];
      await page.locator("#speed-2").click();
      // Reset the actual counters recorder; takeFrameStats resets a different stage recorder.
      await page.evaluate(() => (window as any).__GR__.countersStartOver());
      console.log(`Measuring ${width}x${height}/${preset}: 60 seconds at fast speed`);
      await page.waitForTimeout(60_000);
      const counters = await page.evaluate(() => (window as any).__GR__.counters()) as PerfRecord["counters"];
      const debug = await page.evaluate(() => (window as any).__GR__.stage().debug());
      records.push({ width, height, preset, loaded, counters, debug });
      writeFileSync(resolve(evidence, `perf-${date}.partial.json`), JSON.stringify(records, null, 2) + "\n");
      console.log(JSON.stringify({ width, height, preset, renderer: counters.provided?.renderer }));
    } finally { await context.close(); }
  }
} finally { await browser.close(); served.close(); }

const baseline = JSON.parse(readFileSync(new URL("./copilot-granada-perf-baseline.json", import.meta.url), "utf8")) as PerfBaseline[];
const comparisons = comparePerformance(baseline, records);
writeFileSync(resolve(evidence, `perf-${date}.json`), JSON.stringify(records, null, 2) + "\n");
const lines = ["# Granada performance", "", `Date: ${date} (America/Toronto). Release commit: ${served.manifest.commit}.`,
  "Visible Chrome, one context at a time. Six preset/size pairs, seed 7. Each sample covers 60 seconds at fast speed after 3D and the town model load. Startup counters and stage debug data are saved separately in JSON. Baseline unchanged.", "",
  "| Viewport | Preset | Draw calls | Triangles | Textures | Geometries | Heap MB | p50 ms | p95 ms | p99 ms | >33 ms |",
  "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|"];
for (const r of records) {
  const renderer = r.counters.provided!.renderer!, frames = r.counters.frames;
  lines.push(`| ${r.width}x${r.height} | ${r.preset} | ${renderer.drawCalls} | ${renderer.triangles} | ${renderer.textures ?? "n/a"} | ${renderer.geometries ?? "n/a"} | ${r.counters.heapMb ?? "n/a"} | ${frames?.p50Ms ?? "n/a"} | ${frames?.p95Ms ?? "n/a"} | ${frames?.p99Ms ?? "n/a"} | ${frames?.over33_3 ?? "n/a"} |`);
  if (renderer.modelFailures?.length) lines.push(`Model-load faults for ${r.width}x${r.height}/${r.preset}: ${renderer.modelFailures.join("; ")}`);
}
lines.push("", "## Baseline comparison", "", "| Pair | Metric | Baseline | Measured | Change |", "|---|---|---:|---:|---:|");
for (const c of comparisons) lines.push(`| ${c.pair} | ${c.metric} | ${c.before} | ${c.after} | ${c.percent.toFixed(2)}%${c.changed ? " — FOR DEVIN" : ""} |`);
lines.push("", comparisons.some(c => c.regression) ? "Performance guard: FAIL (growth above 15%). Baseline preserved for the model/code owner." : "Performance guard: PASS (no growth above 15%).");
writeFileSync(resolve(evidence, `perf-${date}.md`), lines.join("\n") + "\n");
console.log(JSON.stringify({ changed: comparisons.filter(c => c.changed), regressions: comparisons.filter(c => c.regression) }));
if (comparisons.some(c => c.regression)) process.exitCode = 1;
