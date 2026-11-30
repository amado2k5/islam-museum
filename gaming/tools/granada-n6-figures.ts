// N6 check: Granada at Medium, 1920x1080, in a visible Chrome — the market's figures, a street, and the
// harvest once a plot is brought in. Reports draw calls, triangles and the heap, and saves stills.
// Local host only. Usage: npx tsx --tsconfig tsconfig.json tools/granada-n6-figures.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: granada-n6-figures.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });

const shot = async (name: string) => page.screenshot({ path: `${out}/${name}.png` });
const info = () => page.evaluate(`(() => { const i = window.__GR__.stage().info(); return { drawCalls: i.drawCalls, triangles: i.triangles, models: i.models.filter(m => m.includes('figures')), failures: i.modelFailures, heapMb: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, walkers: i.walkers, atWork: i.atWork, kitFigures: i.kitFigures }; })()`);
const pose = (p: object) => page.evaluate(`window.__GR__.stage().setPose(${JSON.stringify(p)}, true)`);

await page.goto(served.base + "/games/granada/index.html?lang=en&fresh=1&seed=7&music=off&q=medium&debug=1");
await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
if (await page.locator("#setup").isVisible()) {
  await page.locator("#setup-graphics input[value=medium]").check().catch(() => {});
  await page.locator("#brief-start").click();
} else {
  await page.locator("#brief-start").click();
}
await page.waitForFunction("window.__GR__.threeD === 'on'", undefined, { timeout: 180000 });
await page.waitForFunction("(() => { const i = window.__GR__.stage().info(); return i.models.includes('granada/figures'); })()", undefined, { timeout: 180000 });
await page.locator("#view-photo").click();
await page.locator("#photo-hide").click();
await page.waitForTimeout(1500);
// Photo mode freezes the game and refuses orders; leave it before the harvest is asked for.

// The market square: sellers, townsfolk, banners and the goods stalls.
await pose({ tx: 318, ty: 3, tz: 224, yaw: 2.2, pitch: 0.42, distance: 55 });
await page.waitForTimeout(2500);
await shot("market");
const market = await info();

// A street in the village, figures walking.
await pose({ tx: 120, ty: 4, tz: 60, yaw: -0.6, pitch: 0.4, distance: 70 });
await page.waitForTimeout(2500);
await shot("street");

// Back to the live game for the harvest order, then into photo mode again for its stills.
await page.evaluate(`document.getElementById("photo-exit").click()`);
await page.waitForTimeout(800);
// The harvest: bring the olive terrace in by hand, then look at the pickers by the estate.
await page.evaluate(`(() => {
  const st = window.__GR__.state();
  const p = st.plots['olive-terrace'];
  if (p) { p.crop = 'olives'; p.ripeSince = 1; p.standing = 80; p.yielded = 80; p.harvesting = null; p.growth = 1; }
  window.__GR__.order({ kind: 'harvest', plot: 'olive-terrace', rest: 'wait' });
})()`);
await page.waitForTimeout(3000);
await pose({ tx: 640, ty: 6, tz: 330, yaw: 2.6, pitch: 0.45, distance: 90 });
await page.waitForTimeout(3000);
await page.locator("#view-photo").click();
await page.locator("#photo-hide").click();
await page.waitForTimeout(800);
await shot("harvest");
const harvest = await info();

// A close look at one market figure for scale and pose.
await pose({ tx: 313, ty: 2, tz: 220, yaw: 0.4, pitch: 0.3, distance: 18 });
await page.waitForTimeout(2000);
await shot("figure-close");

const result = { market, street: await info(), harvest, errors, out };
writeFileSync(`${out}/n6-figures.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
await browser.close();
await served.close();
