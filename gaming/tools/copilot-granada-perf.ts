// Measures Granada renderer and frame counters at all presets and target viewports.
// Usage: npm --prefix gaming run checks:granada-perf
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const root = resolve(import.meta.dirname, "../..");
const evidence = resolve(root, "docs/gaming/evidence/copilot/granada");
mkdirSync(evidence, { recursive: true });
const date = new Date().toISOString().slice(0, 10);
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio","--force-device-scale-factor=1"] });
const records: unknown[] = [];
for (const [width,height] of [[1280,800],[1920,1080]]) {
  for (const preset of ["low","medium","high"]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(`${served.base}/games/granada/index.html?lang=en&seed=7&music=off&fresh=1&q=${preset}&debug=1&counters=1`);
    await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
    await page.locator("#brief-start").click();
    await page.waitForFunction("window.__GR__.threeD !== 'pending'", undefined, { timeout: 180000 });
    await page.evaluate("window.__GR__.stage().takeFrameStats()");
    await page.locator("#speed-2").click();
    await page.waitForTimeout(60_000);
    const c = await page.evaluate("window.__GR__.counters()");
    records.push({ width, height, preset, counters: c });
    await context.close();
  }
}
await browser.close();
await served.close();
writeFileSync(resolve(evidence, `perf-${date}.json`), JSON.stringify(records, null, 2));
const md = ["# Granada performance", "", `Date: ${date}`, "", "| Viewport | Preset | Draw calls | Triangles | Textures | Geometries | Heap MB | p50 ms | p95 ms | p99 ms | >33 ms |", "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|"];
for (const r of records as any[]) md.push(`| ${r.width}x${r.height} | ${r.preset} | ${r.counters.provided?.renderer?.drawCalls ?? "n/a"} | ${r.counters.provided?.renderer?.triangles ?? "n/a"} | ${r.counters.provided?.renderer?.textures ?? "n/a"} | ${r.counters.provided?.renderer?.geometries ?? "n/a"} | ${r.counters.heapMb ?? "n/a"} | ${r.counters.frames?.p50Ms ?? "n/a"} | ${r.counters.frames?.p95Ms ?? "n/a"} | ${r.counters.frames?.p99Ms ?? "n/a"} | ${r.counters.frames?.over33_3 ?? "n/a"} |`);
writeFileSync(resolve(evidence, `perf-${date}.md`), md.join("\n") + "\n");
