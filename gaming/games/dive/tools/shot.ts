// Takes still pictures of DIVE in real Chrome, on this machine's GPU, from named viewpoints.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/shot.ts <out dir> [--only a,b] [--q high] [--w 1920] [--h 1080] [--t 12] [--query "comfort=1"]
//
// Each viewpoint is a camera pose and a moment of sea time; the page's own test hook (window.__DV__) sets them, so
// a picture can be taken again later and compared. Nothing is drawn by this tool: it only photographs the page.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: shot.ts <out dir> [--only a,b] [--q tier] [--w px] [--h px] [--t seconds] [--query text]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const w = Number(opt("w", "1920"));
const h = Number(opt("h", "1080"));
const deg = Math.PI / 180;

export interface View {
  x: number;
  y: number;
  z: number;
  /** degrees: 0 north, 90 east */
  yaw: number;
  /** degrees: positive up */
  pitch: number;
  t?: number;
  /** metres over the sea surface as it stands at that moment; replaces y */
  above?: number;
}
/** The viewpoints. The sun stands in the south-east (bearing 138°), so yaw 138 looks toward it. */
export const VIEWS: Record<string, View> = {
  "above-toward-sun": { x: 0, y: 1.7, z: 40, yaw: 138, pitch: -4 },
  "above-away": { x: 0, y: 1.7, z: 40, yaw: 318, pitch: -6 },
  "above-low": { x: 0, y: 0.55, z: 40, yaw: 100, pitch: 0 },
  waterline: { x: 0, y: 0, above: 0.0, z: 40, yaw: 120, pitch: 2 },
  "waterline-high": { x: 0, y: 0, above: 0.05, z: 40, yaw: 120, pitch: 2 },
  "waterline-low": { x: 0, y: 0, above: -0.05, z: 40, yaw: 120, pitch: 2 },
  "just-under-up": { x: 0, y: -2.2, z: 40, yaw: 138, pitch: 62 },
  "snell-window": { x: 0, y: -7, z: 40, yaw: 138, pitch: 84 },
  "shallow-forward": { x: 0, y: -8, z: 40, yaw: 150, pitch: -4 },
  "summit-floor": { x: 10, y: -21, z: 30, yaw: 160, pitch: -14 },
  "summit-rays": { x: 10, y: -19, z: 30, yaw: 138, pitch: 26 },
  "reef-slope": { x: 0, y: -50, z: 300, yaw: 180, pitch: -8 },
  "open-blue": { x: 0, y: -30, z: 150, yaw: 250, pitch: 0 },
  twilight: { x: -380, y: -112, z: 230, yaw: 240, pitch: -6 },
  archives: { x: 0, y: -216, z: -560, yaw: 0, pitch: -4 },
  abyss: { x: -560, y: -330, z: -322, yaw: 300, pitch: -8 },
  // the seven landmarks, each from where a diver first makes it out
  "rosette-reef": { x: 0, y: -41, z: 282, yaw: 180, pitch: -14 },
  "round-city-gate": { x: 290.6, y: -66, z: 267.6, yaw: 79, pitch: 2 },
  "round-city-hall": { x: 346, y: -62, z: 233.5, yaw: 124, pitch: 4 },
  "andalus-gardens": { x: 643.1, y: -84.5, z: 148.5, yaw: 103, pitch: -6 },
  "great-astrolabe": { x: 362, y: -79.5, z: -209, yaw: 60, pitch: 6 },
  "great-hall": { x: 0, y: -214, z: -502, yaw: 0, pitch: 8 },
  stacks: { x: 52, y: -223, z: -550, yaw: 120, pitch: 6 },
  "compass-of-routes": { x: -370.7, y: -102.8, z: 214, yaw: 240, pitch: -24 },
  "well-of-questions": { x: -533.5, y: -328.2, z: -308, yaw: 300, pitch: 6 },
  // a field of records in each ecosystem: the densest cluster, seen from its uphill side
  "garden-reef": { x: 189.1, y: -64.3, z: 451.7, yaw: 157, pitch: -7 },
  "garden-city": { x: 844.9, y: -98.3, z: 508.4, yaw: 121, pitch: -7 },
  "garden-inv": { x: 564.1, y: -101.3, z: -141.4, yaw: 76, pitch: -7 },
  "garden-lib": { x: 230.4, y: -247.5, z: -715.5, yaw: 18, pitch: -7 },
  "garden-trade": { x: -193.4, y: -106.5, z: 257.0, yaw: 217, pitch: -7 },
  "garden-abyss": { x: -445.6, y: -327.3, z: -120.4, yaw: 285, pitch: -7 },
  eras: { x: 0, y: -13, z: 0, yaw: 0, pitch: 4 },
};

const only = opt("only", "").split(",").filter(Boolean);
const names = only.length ? only : Object.keys(VIEWS);
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: [`--window-size=${w},${h + 90}`, "--window-position=0,0", "--force-device-scale-factor=1", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`);
});
const t = Number(opt("t", "12"));
await page.goto(`${served.base}/games/dive/index.html?q=${opt("q", "high")}&t=${t}&${opt("query", "")}`);
type Hook = { ready?: boolean; error?: string; setPose(p: unknown): Promise<void> | void; freeze(t: number | null): void; info(): unknown };
const hook = () => (window as unknown as { __DV__?: Hook }).__DV__;
let failed = "";
try {
  await page.waitForFunction(() => { const d = (window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__; return d?.ready || d?.error; }, undefined, { timeout: 120000 });
  failed = (await page.evaluate(() => (window as unknown as { __DV__?: { error?: string } }).__DV__?.error)) ?? "";
} catch (e) {
  failed = String(e);
}
void hook;
if (failed) {
  await page.screenshot({ path: resolve(out, "failure.png") });
  console.log(JSON.stringify({ failed, errors }, null, 1));
  await browser.close();
  await served.close();
  process.exit(1);
}
const report: Record<string, unknown> = {};
for (const name of names) {
  const v = VIEWS[name];
  if (!v) throw new Error(`no viewpoint named ${name}`);
  await page.evaluate(([p, time]) => {
    const d = (window as unknown as { __DV__: Hook }).__DV__;
    d.freeze(time as number);
    return d.setPose(p);
  }, [{ x: v.x, y: v.y, z: v.z, yaw: v.yaw * deg, pitch: v.pitch * deg, ...(v.above !== undefined ? { above: v.above } : {}) }, v.t ?? t] as const);
  await page.waitForTimeout(900);
  await page.locator("#sea").screenshot({ path: resolve(out, `${name}.png`) });
  report[name] = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
}
writeFileSync(resolve(out, "report.json"), `${JSON.stringify({ taken: new Date().toISOString(), size: [w, h], views: report, errors: [...new Set(errors)].slice(0, 40) }, null, 1)}\n`);
await browser.close();
await served.close();
console.log(JSON.stringify({ out, views: names.length, errors: [...new Set(errors)].slice(0, 12) }, null, 1));
