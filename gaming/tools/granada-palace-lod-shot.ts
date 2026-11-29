// Measures the palace's LOD swap: aims the camera at the hill (930,-150) near, mid and far,
// and records draw calls, triangles and the LOD cluster counts at each.
// Usage: npx tsx --tsconfig tsconfig.json tools/granada-palace-lod-shot.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";
const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: granada-palace-lod-shot.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(served.base + "/games/granada/index.html?difficulty=medium&lang=en&fresh=1&seed=7&music=off&q=high&debug=1");
await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
await page.locator("#brief-start").click();
await page.waitForFunction("window.__GR__.threeD === 'on'", undefined, { timeout: 180000 });
await page.waitForFunction("(() => { const i = window.__GR__.stage().info(); return i.models.includes('granada/palace-lod1'); })()", undefined, { timeout: 60000 });
await page.locator("#view-photo").click();
await page.locator("#photo-hide").click();
const grab = async (label: string, pose: object) => {
  await page.evaluate(`window.__GR__.stage().setPose(${JSON.stringify(pose)}, true)`);
  await page.waitForTimeout(2500);
  const r = (await page.evaluate(`(() => { const s = window.__GR__.stage(); return { info: s.info(), lod: s.debug()?.lod ?? null }; })()`)) as { info: { drawCalls: number; triangles: number }; lod: unknown };
  console.log(label, JSON.stringify({ drawCalls: r.info.drawCalls, triangles: r.info.triangles, lod: r.lod }));
  return r;
};
const result: Record<string, unknown> = {};
// Aim at the hill/palace (930,-150): near enough for LOD0, then past the threshold for LOD1.
result.near = await grab("palace-near", { tx: 930, ty: 95, tz: -150, yaw: 0.6, pitch: 0.35, distance: 60 });
result.mid = await grab("palace-mid", { tx: 930, ty: 95, tz: -150, yaw: 0.6, pitch: 0.35, distance: 200 });
result.far = await grab("palace-far", { tx: 930, ty: 95, tz: -150, yaw: 0.6, pitch: 0.35, distance: 700 });
result.errors = errors;
writeFileSync(`${out}/palace-lod.json`, JSON.stringify(result, null, 2));
await browser.close();
await served.close();
