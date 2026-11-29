// One-off: near/far draw calls and LOD visibility for the town kit on the built release.
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { startLocalHost } from "./local-host";

const root = resolve(import.meta.dirname, "../..");
const served = await startLocalHost(resolve(root, "gaming/dist/release"));
if (!served.withModels) { served.close(); throw new Error("Build with build:release:media first."); }
const browser = await chromium.launch({ channel: "chrome", headless: false,
  args: ["--mute-audio", "--window-size=1960,1200", "--window-position=0,0", "--force-device-scale-factor=1"] });
try {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(`${served.base}/granada/?difficulty=medium&lang=en&seed=7&music=off&fresh=1&q=high&debug=1&counters=1`);
  await page.waitForFunction(() => Boolean((window as any).__GR__?.ready));
  await page.locator("#brief-start").click();
  await page.waitForFunction(() => (window as any).__GR__.threeD !== "pending", undefined, { timeout: 180_000 });
  await page.waitForFunction(() => (window as any).__GR__.stage().info().models.includes("granada/town"), undefined, { timeout: 60_000 });
  const shot = async (name: string, pose: object) => {
    await page.evaluate((p) => (window as any).__GR__.stage().setPose(p, true), pose);
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const s = (window as any).__GR__.stage();
      return { info: s.info(), lod: s.debug()?.lod ?? null };
    });
    console.log(name, JSON.stringify({ draws: r.info.drawCalls, tris: r.info.triangles, lod: r.lod }));
  };
  await shot("near", { tx: 150, ty: 20, tz: 132, yaw: 0.5, pitch: 0.4, distance: 80 });
  await shot("mid", { tx: 150, ty: 60, tz: 0, yaw: 0.5, pitch: 0.5, distance: 250 });
  await shot("far", { tx: 150, ty: 200, tz: -300, yaw: 0.5, pitch: 0.5, distance: 500 });
} finally { await browser.close(); served.close(); }
