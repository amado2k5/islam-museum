// Captures The Golden Age's authored animals: the ox-carts on the lanes and the donkey and camel grazing on the
// river's south bank, with Granada's animal models in place of the code-made shapes.
// Usage: npx tsx tools/golden-age-animals-shot.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const [outArg, mode = "after"] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-animals-shot.ts <out dir> [before|after]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--window-size=1920,1170", "--window-position=0,0", "--force-device-scale-factor=1"] });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
if (mode === "before") {
  await context.route("**/media/models/granada/animals/*", (route) => route.fulfill({ status: 404, body: "withheld for the before measurement" }));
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
// Let the authored buildings, backdrop, surfaces and animals arrive.
await page.waitForTimeout(9000);
const poses = {
  grazing: { tx: 0, tz: 30, yaw: 0, pitch: (24 * Math.PI) / 180, distance: 300 },
  bank: { tx: 30, tz: 35, yaw: -0.2, pitch: (26 * Math.PI) / 180, distance: 200 },
  lanes: { tx: 0, tz: -110, yaw: 0, pitch: (36 * Math.PI) / 180, distance: 150 },
};
const rows: Array<Record<string, unknown>> = [];
for (const [poseName, pose] of Object.entries(poses)) {
  await page.evaluate((p) => (window as unknown as { __GA__: { stage: { setPose(p: unknown): void } } }).__GA__.stage.setPose(p), pose);
  await page.waitForTimeout(1500);
  const row = await page.evaluate(() => {
    const ga = (window as unknown as { __GA__: { stage: { info(): Record<string, unknown>; debug(): { animals?: unknown } | null } } }).__GA__;
    return { ...ga.stage.info(), animals: ga.stage.debug()?.animals ?? null };
  });
  rows.push({ pose: poseName, ...row });
  await page.screenshot({ path: resolve(out, `${mode}-${poseName}.png`) });
}
const failures = await page.evaluate(() => (window as unknown as { __GA__: { stage: { info(): { modelFailures: string[] } } } }).__GA__.stage.info().modelFailures);
writeFileSync(resolve(out, `${mode}.json`), JSON.stringify({ mode, rows, modelFailures: failures, errors }, null, 1));
console.log(JSON.stringify({ rows: rows.map((r) => ({ pose: r.pose, drawCalls: r.drawCalls, triangles: r.triangles })), modelFailures: failures, errors }, null, 1));
await browser.close();
await served.close();
