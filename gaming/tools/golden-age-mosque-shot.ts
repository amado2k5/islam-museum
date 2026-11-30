// Captures the Golden Age's authored Friday mosque in real Chrome, near and far (its two makings), with the
// renderer's own counts. Evidence for the mosque work, not a gate.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-mosque-shot.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-mosque-shot.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1360,890", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await page.goto(`${served.base}/games/golden-age/index.html?lang=en&music=off`);
await page.waitForFunction(() => (window as unknown as { __GA__?: { ready?: boolean } }).__GA__?.ready, undefined, { timeout: 60000 });
await page.waitForTimeout(2500);
// The mosque's court centre is MOSQUE_AT = [0, BOARD.z0 - 34]; BOARD.z0 is -264, so the court stands at z -298.
const poses: Record<string, { tx: number; tz: number; yaw: number; pitch: number; distance: number }> = {
  close: { tx: 0, tz: -298, yaw: 0.15, pitch: 0.5, distance: 120 },
  side: { tx: -60, tz: -298, yaw: 1.2, pitch: 0.45, distance: 170 },
  court: { tx: 0, tz: -306, yaw: 0, pitch: 0.62, distance: 95 },
  overview: { tx: 0, tz: -160, yaw: 0, pitch: 0.9, distance: 560 },
};
const lod = () =>
  page.evaluate(() => {
    const r = (window as unknown as { __GA__: { stage: { renderer: { mosqueNear: { visible: boolean }[]; mosqueFar: { visible: boolean }[] } } } }).__GA__.stage.renderer;
    return { near: r.mosqueNear.length, nearVisible: r.mosqueNear.filter((m) => m.visible).length, far: r.mosqueFar.length, farVisible: r.mosqueFar.filter((m) => m.visible).length };
  });
const views: Record<string, unknown> = {};
for (const [name, pose] of Object.entries(poses)) {
  await page.evaluate((p) => (window as unknown as { __GA__: { stage: { setPose(p: unknown): void } } }).__GA__.stage.setPose(p), pose);
  await page.waitForTimeout(1100);
  const info = (await page.evaluate(() => (window as unknown as { __GA__: { stage: { info(): unknown } } }).__GA__.stage.info())) as Record<string, unknown>;
  views[name] = { ...info, lod: await lod() };
  await page.screenshot({ path: resolve(out, `${name}.png`) });
}
const failures = await page.evaluate(() => (window as unknown as { __GA__: { stage: { renderer: { modelFailures?: string[] } } } }).__GA__.stage.renderer.modelFailures ?? []);
const report = { measured: new Date().toISOString(), views, modelFailures: failures, pageErrors: errors };
writeFileSync(resolve(out, "report.json"), `${JSON.stringify(report, null, 1)}\n`);
await browser.close();
await served.close();
console.log(JSON.stringify(report, null, 1));
