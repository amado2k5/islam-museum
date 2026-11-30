// G2b check: Granada at Medium, 1920x1080, in a visible Chrome — the mosque court's
// congregation through a prayer: the muezzin's call on the approach, then the imam and
// the rows folded in prayer, and the court empty again after. Reports draw calls,
// triangles, heap and the praying flag, and saves stills.
// Local host only. Usage: npx tsx --tsconfig tsconfig.json tools/granada-g2b-prayer.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: granada-g2b-prayer.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });

const shot = async (name: string) => page.screenshot({ path: `${out}/${name}.png` });
const info = () => page.evaluate(`(() => { const i = window.__GR__.stage().info(); return { drawCalls: i.drawCalls, triangles: i.triangles, heapMb: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, kitFigures: i.kitFigures, praying: i.praying, failures: i.modelFailures }; })()`);
const pose = (p: object) => page.evaluate(`window.__GR__.stage().setPose(${JSON.stringify(p)}, true)`);
const clock = (hour: number, day: number) => page.evaluate(`window.__GR__.stage().setClock(${hour}, ${day})`);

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
await page.evaluate(`document.getElementById("photo-exit").click()`);
await page.waitForTimeout(800);

// The mosque court from the village side, looking north at the rows.
await pose({ tx: 150, ty: 5, tz: 119, yaw: 0.4, pitch: 0.5, distance: 48 });
await page.waitForTimeout(1200);

const results: Record<string, unknown> = {};

// Midday, between prayers: the court is as it always is.
await clock(10.5, 300);
await page.waitForTimeout(2500);
await shot("court-between-prayers");
results.between = await info();

// The approach to dhuhr (12.07): the muezzin calls from by the minaret.
await clock(11.9, 300);
await page.waitForTimeout(3000);
await shot("court-call");
results.calling = await info();

// Inside the prayer: the imam and the rows folded toward the qibla.
await clock(12.2, 300);
await page.waitForTimeout(3500);
await shot("court-prayer-a");
await page.waitForTimeout(2400);
await shot("court-prayer-b");
results.praying = await info();

// A closer still of the front rows.
await pose({ tx: 150, ty: 3.5, tz: 121, yaw: 0.15, pitch: 0.42, distance: 26 });
await page.waitForTimeout(2000);
await shot("court-rows-close");
results.close = await info();

// After the prayer the court empties again.
await clock(13.0, 300);
await page.waitForTimeout(2500);
await shot("court-after");
results.after = await info();

results.errors = errors;
writeFileSync(`${out}/g2b-prayer.json`, JSON.stringify(results, null, 1) + "\n");
console.log(JSON.stringify(results, null, 1));
await browser.close();
await served.close();
