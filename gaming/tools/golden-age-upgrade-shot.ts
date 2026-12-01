// Captures the Golden Age's seven upgrades beside their plain buildings.
// Loads the what-endures chapter, shoots each upgradable plot plain, then marks every upgradable plot upgraded
// in the live state (the view's own path: looksOf -> lookKey -> rebuild) and shoots each again.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-upgrade-shot.ts <out dir>
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";
import { plotCentre } from "../games/golden-age/src/view/layout";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-upgrade-shot.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });

// plot -> [type, quarter the upgrade is drawn in (0 NE, 1 SE, 2 SW, 3 NW; -1 = default view)]
const PLOTS: Array<[number, string, number]> = [
  [0, "granary", 2],
  [2, "farm", 0],
  [10, "school", 1],
  [11, "bath", 3],
  [13, "workshop", 1],
  [18, "house", 0],
  [27, "market", 1],
];
const UPGRADED = PLOTS.map(([p]) => p);

// Camera yaw that puts the eye on the quarter's side of the plot (eye = target + offset at yaw).
// yaw 0 -> camera south (+z); positive yaw turns clockwise seen from above.
const YAW: Record<number, number> = { 0: (5 * Math.PI) / 4, 1: (-Math.PI) / 4, 2: Math.PI / 4, 3: (3 * Math.PI) / 4 };
const QUARTER_OFF: Record<number, [number, number]> = { 0: [13, -13], 1: [13, 13], 2: [-13, 13], 3: [-13, -13] };

const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1500,950", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });
await page.goto(`${served.base}/games/golden-age/index.html?lang=en&music=off&q=high&scenario=what-endures&seed=7`);
await page.waitForFunction("Boolean(window.__GA__ && window.__GA__.ready)", undefined, { timeout: 60000 });
const begin = page.locator("#brief-begin");
if (await begin.count()) await begin.click();
await page.waitForFunction("Boolean(window.__GA__ && window.__GA__.stage && window.__GA__.stage.flush)", undefined, { timeout: 60000 });
// Let the district kit and figures arrive, then settle every waiting plot rebuild.
await page.waitForTimeout(4000);
await page.evaluate(() => (window as any).__GA__.stage.flush());
await page.waitForTimeout(500);

const shot = async (name: string, plot: number, dir: number) => {
  const [cx, cz] = plotCentre(plot);
  const [qx, qz] = dir >= 0 ? QUARTER_OFF[dir]! : [0, 0];
  await page.evaluate(([tx, tz, yaw]) => {
    (window as any).__GA__.stage.setPose({ tx, tz, yaw, pitch: 0.62, distance: 110 });
  }, [cx + qx * 0.35, cz + qz * 0.35, dir >= 0 ? YAW[dir]! : 0.32]);
  await page.waitForTimeout(500);
  await page.screenshot({ path: resolve(out, `${name}.png`) });
};

for (const [p, type, dir] of PLOTS) await shot(`plain-${type}`, p, dir);

// Mark the plots upgraded through the live state and let the plots rebuild.
await page.evaluate((up) => {
  const g = (window as any).__GA__;
  const s = g.state();
  s.upgraded = [...(s.upgraded ?? []), ...up];
  g.stage.sync(s);
  g.stage.flush();
}, UPGRADED);
await page.waitForTimeout(600);

for (const [p, type, dir] of PLOTS) await shot(`upgraded-${type}`, p, dir);
// A wider view of the whole upgraded district.
await page.evaluate(() => {
  (window as any).__GA__.stage.setPose({ tx: -66, tz: -118, yaw: 0, pitch: 0.9, distance: 520 });
});
await page.waitForTimeout(600);
await page.screenshot({ path: resolve(out, "upgraded-overview.png") });

const info = await page.evaluate(() => (window as any).__GA__.stage.info());
await browser.close();
await served.close();
console.log(JSON.stringify({ out, errors, triangles: (info as any).triangles, drawCalls: (info as any).drawCalls }));
