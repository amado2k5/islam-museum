// G5 release check: Granada at Medium, 1920x1080, in a visible Chrome — the stills the release
// check owes: the village and mosque by night at about 21:00 and 03:00, and by day the mosque,
// the market, the field workers at the harvest, the prayer rows and the palace court.
// Local host only. Usage: npx tsx --tsconfig tsconfig.json tools/granada-release-check.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: granada-release-check.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });

const shot = async (name: string) => page.screenshot({ path: `${out}/${name}.png` });
const info = () => page.evaluate(`(() => { const i = window.__GR__.stage().info(); return { drawCalls: i.drawCalls, triangles: i.triangles, heapMb: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, kitFigures: i.kitFigures, praying: i.praying, walkers: i.walkers, atWork: i.atWork, models: i.models, failures: i.modelFailures }; })()`);
const pose = (p: object) => page.evaluate(`window.__GR__.stage().setPose(${JSON.stringify(p)}, true)`);
const clock = (hour: number, day: number) => page.evaluate(`window.__GR__.stage().setClock(${hour}, ${day})`);
const look = (l: object) => page.evaluate(`window.__GR__.stage().setLook(${JSON.stringify(l)})`);

await page.goto(served.base + "/games/granada/index.html?lang=en&fresh=1&seed=7&music=off&q=medium&debug=1");
await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
if (await page.locator("#setup").isVisible()) {
  await page.locator("#setup-graphics input[value=medium]").check().catch(() => {});
  await page.locator("#brief-start").click();
} else {
  await page.locator("#brief-start").click();
}
await page.waitForFunction("window.__GR__.threeD === 'on'", undefined, { timeout: 180000 });
await page.waitForFunction("(() => { const i = window.__GR__.stage().info(); return i.models.includes('granada/figures') && i.models.includes('granada/palace'); })()", undefined, { timeout: 180000 });
await page.locator("#view-photo").click();
await page.locator("#photo-hide").click();
await page.waitForTimeout(1500);
await page.evaluate(`document.getElementById("photo-exit").click()`);
await page.waitForTimeout(800);

const results: Record<string, unknown> = {};
const DAY = 300;

// ---- Day: the mosque and its court -------------------------------------------------------
await clock(10.5, DAY);
await pose({ tx: 150, ty: 5, tz: 122, yaw: 0.4, pitch: 0.45, distance: 62 });
await page.waitForTimeout(2500);
await shot("mosque-court-day");
results.mosqueDay = await info();

// ---- Day: the prayer rows at dhuhr --------------------------------------------------------
await clock(12.2, DAY);
await pose({ tx: 150, ty: 5, tz: 119, yaw: 0.4, pitch: 0.5, distance: 48 });
await page.waitForTimeout(3500);
await shot("prayer-rows");
results.prayer = await info();
await pose({ tx: 150, ty: 3.5, tz: 121, yaw: 0.15, pitch: 0.42, distance: 26 });
await page.waitForTimeout(2000);
await shot("prayer-rows-close");

// ---- Day: the market ----------------------------------------------------------------------
await clock(10.5, DAY);
await pose({ tx: 318, ty: 6, tz: 224, yaw: -0.7, pitch: 0.42, distance: 95 });
await page.waitForTimeout(2500);
await shot("market");
results.market = await info();

// ---- Day: the field workers at the harvest -------------------------------------------------
await look({
  season: 2, rain: false, pool: 0.8,
  branches: { intake: "flowing", main: "flowing", west: "flowing", meadow: "flowing" },
  fields: { "mill-field": { crop: "wheat", growth: 1, standing: 0.7, ripe: true, harvesting: true }, "river-meadow": { crop: "vegetables", growth: 1, standing: 0.6, ripe: true, harvesting: true }, "olive-terrace": { crop: "olives", growth: 1, standing: 0.8, ripe: true, harvesting: true } },
  houses: 12, housesUnderWay: 0, granary: "built", busy: 14, selected: null, placed: [],
});
await clock(9.5, DAY);
await pose({ tx: 300, ty: 5, tz: 400, yaw: -0.4, pitch: 0.4, distance: 130 });
await page.waitForTimeout(3000);
await shot("field-workers");
results.fields = await info();
await look({ season: 0, rain: false, pool: 0.8, branches: { intake: "flowing", main: "flowing", west: "flowing", meadow: "flowing" }, fields: {}, houses: 12, housesUnderWay: 0, granary: "built", busy: 12, selected: null, placed: [] });

// ---- Day: the palace court and its nobles ---------------------------------------------------
await clock(11, DAY);
await pose({ tx: 878, ty: 36, tz: -164, yaw: 0.9, pitch: 0.33, distance: 110 });
await page.waitForTimeout(2500);
await shot("palace-court");
results.palace = await info();

// ---- Night: the village and the mosque, about 21:00 -----------------------------------------
await clock(21, DAY);
await pose({ tx: 170, ty: 8, tz: 155, yaw: 0.75, pitch: 0.38, distance: 230 });
await page.waitForTimeout(3000);
await shot("night-village-2100");
results.night2100 = await info();

// ---- Night: the mosque close, about 03:00 ----------------------------------------------------
await clock(3, DAY);
await pose({ tx: 150, ty: 5, tz: 122, yaw: 0.4, pitch: 0.45, distance: 62 });
await page.waitForTimeout(3000);
await shot("night-mosque-0300");
results.night0300 = await info();

// ---- The whole valley for the record ----------------------------------------------------------
await clock(16.5, DAY);
await pose({ tx: 60, ty: 6, tz: 40, yaw: 1.5708, pitch: 0.9, distance: 860 });
await page.waitForTimeout(2500);
await shot("valley-wide");
results.wide = await info();

writeFileSync(`${out}/results.json`, JSON.stringify({ results, errors }, null, 2));
console.log(JSON.stringify({ errors, shots: ["mosque-court-day", "prayer-rows", "prayer-rows-close", "market", "field-workers", "palace-court", "night-village-2100", "night-mosque-0300", "valley-wide"] }));
await browser.close();
await served.close();
