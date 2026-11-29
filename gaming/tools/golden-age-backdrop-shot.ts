// Measures and captures The Golden Age's painted backdrop: the season skies and the far-land ring.
// Usage: npx tsx tools/golden-age-backdrop-shot.ts <out dir> [before|after]
// "before" withholds the two new media files (the game's defined fallback: the made sky, no ring),
// "after" lets them load. Each run shoots the overview pose once a season and records draw calls,
// triangles, texture and geometry counts and the JS heap.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const [outArg, mode = "after"] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-backdrop-shot.ts <out dir> [before|after]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--window-size=1920,1170", "--window-position=0,0", "--force-device-scale-factor=1"] });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
if (mode === "before") {
  await context.route("**/media/models/golden-age/sky-*", (route) => route.fulfill({ status: 404, body: "withheld for the before measurement" }));
  await context.route("**/media/models/golden-age/far-land-*", (route) => route.fulfill({ status: 404, body: "withheld for the before measurement" }));
}
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await page.goto(`${served.base}/games/golden-age/index.html?debug=1`);
try {
  await page.waitForFunction(() => (window as unknown as { __GA__?: { ready?: boolean } }).__GA__?.ready, undefined, { timeout: 60000 });
} catch (e) {
  console.log("errors:", errors.join("\n"));
  await page.screenshot({ path: resolve(out, "failure.png") });
  await browser.close();
  await served.close();
  throw e;
}
// Let the authored buildings and the backdrop media arrive.
await page.waitForTimeout(6000);
// Two poses a season: the overview the game opens on, and the low horizon view where the painted far land reads.
const poses = {
  overview: { tx: 0, tz: -118, yaw: 0, pitch: (52 * Math.PI) / 180, distance: 540 },
  horizon: { tx: 0, tz: -118, yaw: 0, pitch: (24 * Math.PI) / 180, distance: 620 },
};
const seasons = ["spring", "summer", "autumn", "winter"];
const rows: Array<Record<string, unknown>> = [];
for (let s = 0; s < 4; s++) {
  if (s > 0) {
    await page.evaluate(() => (window as unknown as { __GA__: { dispatch(c: unknown): void } }).__GA__.dispatch({ type: "end-season" }));
    await page.waitForTimeout(2500);
  }
  for (const [poseName, pose] of Object.entries(poses)) {
    await page.evaluate((p) => (window as unknown as { __GA__: { stage: { setPose(p: unknown): void } } }).__GA__.stage.setPose(p), pose);
    await page.waitForTimeout(900);
    const row = await page.evaluate(() => {
      const ga = (window as unknown as { __GA__: { stage: { info(): Record<string, unknown> } } }).__GA__;
      const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
      return { ...ga.stage.info(), heapMB: mem ? Math.round(mem.usedJSHeapSize / 1048576) : null };
    });
    rows.push({ season: seasons[s], pose: poseName, ...row });
    await page.screenshot({ path: resolve(out, `${mode}-${seasons[s]}-${poseName}.png`) });
  }
}
const failures = await page.evaluate(() => (window as unknown as { __GA__: { stage: { info(): { modelFailures: string[] } } } }).__GA__.stage.info().modelFailures);
writeFileSync(resolve(out, `${mode}.json`), JSON.stringify({ mode, rows, modelFailures: failures, errors }, null, 1));
console.log(JSON.stringify({ mode, rows: rows.map((r) => ({ season: r.season, drawCalls: r.drawCalls, triangles: r.triangles, textures: r.textures, heapMB: r.heapMB })), modelFailures: failures, errors }, null, 1));
await browser.close();
await served.close();
