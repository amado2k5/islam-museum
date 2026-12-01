// Measures the Atlas lit globe with and without its served pictures (atlas/globe/*.webp in the games' media).
// "painted" aborts those requests so the sphere falls back to the map it paints itself — the globe before the
// pictures — and "textured" lets them through. At each viewport it waits for the sphere, keeps a screenshot, then
// turns the globe with the pointer while sampling requestAnimationFrame deltas, and reports the frame-time p95.
// It reads only; hosted addresses are refused.
// Usage: npx tsx --tsconfig tsconfig.json tools/atlas-globe-check.ts <out dir> [painted|textured] [width=1280] [height=800]
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { localBase } from "./local-host";

const [outArg, mode = "textured", wArg = "1280", hArg = "800"] = process.argv.slice(2);
if (!outArg) throw new Error("usage: atlas-globe-check.ts <out dir> [painted|textured] [width] [height]");
if (mode !== "painted" && mode !== "textured") throw new Error(`mode is painted or textured, not ${mode}`);
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const width = Number(wArg);
const height = Number(hArg);

const { base, close } = await localBase(undefined);
const browser = await chromium.launch({ channel: "chrome", headless: false, args: [`--window-size=${width},${height + 90}`, "--window-position=0,0", "--force-device-scale-factor=1"] });
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
// ATLAS_LOW_MEM=1 reports 4 GB of device memory, so the sphere takes its 2048-across pictures and painted half-map.
if (process.env.ATLAS_LOW_MEM) await context.addInitScript(`Object.defineProperty(navigator, "deviceMemory", { value: 4 })`);
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
if (mode === "painted") await page.route("**/atlas/globe/*.webp", (route) => route.abort());

await page.goto(`${base}/atlas/?lang=en&music=off&fresh=1`);
await page.waitForSelector("#globe", { timeout: 60_000 });
const globeKind = () => page.evaluate("document.documentElement.dataset.globe").catch(() => "");
for (const end = Date.now() + 60_000; (await globeKind()) !== "3d"; ) {
  if (Date.now() > end) break;
  await page.waitForTimeout(150);
}
const globe = (await globeKind()) as string;
const engine = (await page.evaluate("document.documentElement.dataset.globeEngine")) as string | undefined;
await page.waitForTimeout(1500);
await page.screenshot({ path: resolve(out, `atlas-globe-${mode}-${width}x${height}.png`) });

// Turn the globe for six seconds while the page's frames are timed.
const box = await page.locator("#globe").boundingBox();
if (!box) throw new Error("no #globe on the page");
const cx = box.x + box.width / 2;
const cy = box.y + box.height / 2;
const sampling = page.evaluate(`new Promise((done) => {
  const deltas = [];
  let last = performance.now();
  const end = last + 6000;
  const tick = (t) => { deltas.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); else done(deltas); };
  requestAnimationFrame(tick);
})`) as Promise<number[]>;
await page.mouse.move(cx - 120, cy);
await page.mouse.down();
for (let i = 0; i < 60; i++) {
  await page.mouse.move(cx - 120 + Math.cos(i / 10) * 120, cy + Math.sin(i / 10) * 60, { steps: 2 });
  await page.waitForTimeout(90);
}
await page.mouse.up();
const deltas = await sampling;
const sorted = [...deltas].sort((a, b) => a - b);
const p = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))]!;
const result = {
  mode,
  viewport: { width, height },
  globe,
  engine,
  frames: deltas.length,
  frameMs: { p50: +p(0.5).toFixed(2), p95: +p(0.95).toFixed(2), max: +sorted[sorted.length - 1]!.toFixed(2) },
  errors,
};
writeFileSync(resolve(out, `atlas-globe-${mode}-${width}x${height}.json`), JSON.stringify(result, null, 1) + "\n");
console.log(JSON.stringify(result));
await browser.close();
await close();
