// The Golden Age's roofs in every season at both quality tiers: stills from the usual three-quarter camera and
// from far out, with the season set through the live state (the view's own sync path). Pixel metrics are measured
// from the PNGs afterwards — this tool only captures.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-roof-seasons.ts <out dir> <low|high>
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const [outArg, quality = "high"] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-roof-seasons.ts <out dir> <low|high>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const deg = Math.PI / 180;
const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
const POSES: Record<string, unknown> = {
  threeQuarter: { tx: -66, tz: -88, yaw: 0.32, pitch: 38 * deg, distance: 330 },
  far: { tx: 0, tz: -118, yaw: 0, pitch: 52 * deg, distance: 600 },
};

const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text());
});
await page.goto(`${served.base}/games/golden-age/index.html?lang=en&music=off&seed=3&q=${quality}`);
await page.waitForFunction(() => (window as any).__GA__?.ready, undefined, { timeout: 90000 });
const begin = page.locator("#brief-begin");
if (await begin.count()) await begin.click();
// Let the district kit and figures arrive.
await page.waitForTimeout(5000);
await page.evaluate(`window.__GA__.stage.flush()`);

for (let season = 0; season < 4; season++) {
  await page.evaluate(`(() => { const G = window.__GA__; const s = G.state(); s.season = ${season}; G.stage.sync(s); G.stage.flush(); })()`);
  await page.waitForTimeout(1200);
  for (const [poseName, pose] of Object.entries(POSES)) {
    await page.evaluate(`window.__GA__.stage.setPose(${JSON.stringify(pose)})`);
    await page.waitForTimeout(900);
    await page.screenshot({ path: resolve(out, `${quality}-${SEASONS[season]}-${poseName}.png`) });
  }
}
const info = await page.evaluate(`window.__GA__.stage.info()`);
await browser.close();
await served.close();
console.log(JSON.stringify({ out, quality, info, errors }));
