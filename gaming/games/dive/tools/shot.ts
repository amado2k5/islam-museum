// Takes still pictures of DIVE in real Chrome, on this machine's GPU, from named viewpoints.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/shot.ts <out dir> [--only a,b] [--q high] [--w 1920] [--h 1080] [--t 12] [--query "comfort=1"]
//       [--pose "name=x,y,z,yaw,pitch;..."] [--beside "name=kind,metres[,nth];..."] [--seq 8:250] [--fps] [--opening]
//
// Each viewpoint is a camera pose and a moment of sea time; the page's own test hook (window.__DV__) sets them, so
// a picture can be taken again later and compared. Nothing is drawn by this tool: it only photographs the page.
import { mkdirSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";
import { ARRIVAL, GAP } from "../src/arrival";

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
  eras: { x: 0, y: -9, z: 0, yaw: 0, pitch: 4 },
  // the vertical slice: the Rosette Reef, from arrival to the wall
  // the vertical slice: the Rosette Reef and its court, at the three distances
  // (the arrival is the page's own: src/arrival.ts. The way from it to the court, in the order a diver meets it:
  // the arch, the groove beyond it, the gap where the court is first seen whole, the paved way, the court's front.
  // The court stands at 7.9, 377.9 with its floor at -9.85 since 9 December 2026; it stood at 0, 340, at -10.95.)
  "slice-arrival": { x: ARRIVAL.x, y: ARRIVAL.y, z: ARRIVAL.z, yaw: ARRIVAL.yaw, pitch: ARRIVAL.pitch },
  "slice-arch": { x: 1.4, y: -8.6, z: 451.5, yaw: 335, pitch: 0 },
  "slice-groove": { x: -2.6, y: -9.2, z: 424, yaw: 10, pitch: 0 },
  "slice-found": { x: -1, y: -9.2, z: 414, yaw: 15, pitch: 0 },
  "slice-gap": { x: GAP.x, y: -9.2, z: GAP.z, yaw: 14, pitch: 0 },
  "slice-way": { x: 5.6, y: -9.3, z: 402.5, yaw: 8, pitch: -5 },
  "slice-front": { x: 7, y: -9.3, z: 397, yaw: 5, pitch: -2 },
  "slice-across": { x: -6, y: -5.5, z: 408, yaw: 35, pitch: -18 },
  "slice-court": { x: 10.4, y: -7.3, z: 389.4, yaw: 354, pitch: -2 },
  "slice-court-through": { x: 7.9, y: -8.2, z: 375.4, yaw: 180, pitch: 4 },
  "slice-dado": { x: 4.9, y: -8.5, z: 374.4, yaw: 0, pitch: 2 },
  "slice-cornice": { x: 6.9, y: -6.8, z: 376.3, yaw: 5, pitch: 26 },
  "slice-capital": { x: 10.45, y: -7.05, z: 383.4, yaw: 36, pitch: -8 },
  "slice-head": { x: 6, y: -8.2, z: 268.5, yaw: 180, pitch: -22 },
  "slice-head-close": { x: 6, y: -9, z: 271.6, yaw: 180, pitch: -28 },
  "slice-crest": { x: 10, y: -5.2, z: 418, yaw: 180, pitch: -16 },
  "slice-meadow": { x: -30, y: -9.5, z: 300, yaw: 200, pitch: -18 },
  "slice-channel": { x: 40, y: -8.5, z: 296, yaw: 215, pitch: -2 },
  "slice-up-sun": { x: 7.9, y: -6.9, z: 389.9, yaw: 138, pitch: 45 },
  "slice-forereef": { x: 20, y: -8, z: 462, yaw: 180, pitch: -12 },
  "slice-wall": { x: 14, y: -29, z: 588, yaw: 345, pitch: 2 },
  // the close-up test: what a diver sees from a few metres. A thing that only looks well from far away is not finished.
  "close-gate": { x: 302.4, y: -70.5, z: 265.4, yaw: 79, pitch: 8 },
  "close-hall-door": { x: 0, y: -219, z: -534, yaw: 0, pitch: 8 },
  "close-arcade": { x: 677.3, y: -88, z: 133.8, yaw: 13, pitch: 3 },
  "close-path": { x: 664, y: -88.5, z: 153.3, yaw: 103, pitch: -10 },
  "close-shelves": { x: 58.9, y: -224.5, z: -546, yaw: 120, pitch: 4 },
  "close-astrolabe": { x: 384.5, y: -77.5, z: -222, yaw: 60, pitch: 4 },
  "close-coral": { x: 0, y: -53.5, z: 293, yaw: 180, pitch: -12 },
  "close-lantern": { x: 187.5, y: -65.3, z: 481.8, yaw: 144, pitch: -12 },
  "close-compass": { x: -404, y: -119.5, z: 233, yaw: 240, pitch: -8 },
  "close-well": { x: -557, y: -333.5, z: -321.5, yaw: 300, pitch: 4 },
};

// --pose "name=x,y,z,yaw,pitch;other=..." adds viewpoints for one run, without writing them into this file
for (const part of opt("pose", "").split(";").filter(Boolean)) {
  const [name, numbers] = part.split("=");
  const [x, y, z, yaw, pitch] = (numbers ?? "").split(",").map(Number);
  if (!name || [x, y, z, yaw, pitch].some((n) => n === undefined || Number.isNaN(n))) throw new Error(`--pose wants name=x,y,z,yaw,pitch, got ${part}`);
  VIEWS[name] = { x: x!, y: y!, z: z!, yaw: yaw!, pitch: pitch! };
}
// --swim "name=forward,sideways,up,seconds[,fast];..." has the diver kick from that viewpoint for so long before the
// picture is taken: where the diver came to is written beside the view as `swam` (a check that the world is solid)
const swims: Record<string, { f: number; s: number; u: number; seconds: number; fast: boolean }> = {};
for (const part of opt("swim", "").split(";").filter(Boolean)) {
  const [name, numbers] = part.split("=");
  const [f, s, u, seconds, fast] = (numbers ?? "").split(",");
  if (!name || [f, s, u, seconds].some((n) => n === undefined || Number.isNaN(Number(n)))) throw new Error(`--swim wants name=forward,sideways,up,seconds[,fast], got ${part}`);
  swims[name] = { f: Number(f), s: Number(s), u: Number(u), seconds: Number(seconds), fast: fast === "fast" };
}
// --beside "name=kind,metres[,nth];..." then moves the camera from that viewpoint to the flank of the nearest animal
// of that kind (the nth nearest, from 0), so many metres off, in open water, looking at it. Animals move, and where
// they are depends on what was visited before: a picture of one is taken by going to it, not to where it once was.
// What was found is written beside the view as `beside` (null: no such animal near, or no open water beside it).
// A kind that begins `coral:` is a kind of coral colony instead (`coral:fan`, `coral:whips`, `coral:barrel`, or a
// scan by its name, `coral:pavona-cactus`): the camera goes to the
// nth nearest colony of that kind that is at least 0.45 m tall and stands so many of the colony's own heights off
// (not metres: a colony is judged by its size), looking down at it from open water.
const besides: Record<string, { kind: string; metres: number; nth: number }> = {};
for (const part of opt("beside", "").split(";").filter(Boolean)) {
  const [name, rest] = part.split("=");
  const [kind, metres, nth] = (rest ?? "").split(",");
  if (!name || !kind || Number.isNaN(Number(metres))) throw new Error(`--beside wants name=kind,metres[,nth], got ${part}`);
  besides[name] = { kind, metres: Number(metres), nth: Number(nth ?? 0) };
}
const only = opt("only", "").split(",").filter(Boolean);
const names = only.length ? only : Object.keys(VIEWS);
// --seq 8:250 after each still lets the sea run and takes that many more pictures, that many milliseconds apart:
// a sequence of the same view in motion. --fps measures how many frames the page draws in two seconds of running.
const [seqCount, seqGap] = opt("seq", "0:250").split(":").map(Number);
const measure = args.includes("--fps");
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: [`--window-size=${w},${h + 90}`, "--window-position=0,0", "--force-device-scale-factor=1", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`);
});
const t = Number(opt("t", "12"));
// (the sea is photographed without what is written over it, unless --hud asks for the page as a visitor has it)
await page.goto(`${served.base}/games/dive/index.html?q=${opt("q", "high")}&t=${t}${args.includes("--hud") ? "" : "&hud=off"}&${opt("query", "")}`);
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
// --opening first photographs the page as it opened, before any viewpoint is set: where a visitor really begins
if (args.includes("--opening")) {
  await page.evaluate((time) => (window as unknown as { __DV__: Hook }).__DV__.freeze(time), t);
  await page.waitForTimeout(1500);
  await page.locator("#sea").screenshot({ path: resolve(out, "opening.png") });
  report.opening = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
}
// what these pictures were taken with: the graphics adapter the browser gave the page, and the page's own settings
const machine = await page.evaluate(async () => {
  const gpu = (navigator as unknown as { gpu?: { requestAdapter(): Promise<{ info?: Record<string, unknown>; isFallbackAdapter?: boolean } | null> } }).gpu;
  const adapter = gpu ? await gpu.requestAdapter() : null;
  const info = adapter?.info ?? {};
  const canvas = document.getElementById("sea") as HTMLCanvasElement;
  return { webgpu: !!gpu, adapter: adapter ? { vendor: info.vendor, architecture: info.architecture, device: info.device, description: info.description, fallback: adapter.isFallbackAdapter ?? info.isFallbackAdapter ?? false } : null, devicePixelRatio, canvas: [canvas.width, canvas.height], css: [canvas.clientWidth, canvas.clientHeight], userAgent: navigator.userAgent.replace(/\s*\(.*?\)/, "") };
});
for (const name of names) {
  const v = VIEWS[name];
  if (!v) throw new Error(`no viewpoint named ${name}`);
  await page.evaluate(([p, time]) => {
    const d = (window as unknown as { __DV__: Hook }).__DV__;
    d.freeze(time as number);
    return d.setPose(p);
  }, [{ x: v.x, y: v.y, z: v.z, yaw: v.yaw * deg, pitch: v.pitch * deg, ...(v.above !== undefined ? { above: v.above } : {}) }, v.t ?? t] as const);
  const swim = swims[name];
  const swam = swim ? await page.evaluate((k) => (window as unknown as { __DV__: { swim(kick: unknown, seconds: number): unknown } }).__DV__.swim({ f: k.f, s: k.s, u: k.u, fast: k.fast }, k.seconds), swim) : undefined;
  const by = besides[name];
  let found: unknown;
  if (by) {
    // (a moment first, so that the animals of the place are made and settled before one is looked for)
    await page.waitForTimeout(1200);
    found = await page.evaluate((b) => (window as unknown as { __DV__: { beside(kind: string, metres: number, nth: number): Promise<unknown> } }).__DV__.beside(b.kind, b.metres, b.nth), by);
  }
  await page.waitForTimeout(900);
  await page.locator("#sea").screenshot({ path: resolve(out, `${name}.png`) });
  report[name] = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
  if (swam) (report[name] as Record<string, unknown>).swam = swam;
  if (by) (report[name] as Record<string, unknown>).beside = found ?? null;
  if (seqCount || measure) {
    await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.freeze(null));
    for (let i = 1; i <= (seqCount ?? 0); i++) {
      await page.waitForTimeout(seqGap ?? 250);
      await page.locator("#sea").screenshot({ path: resolve(out, `${name}.${String(i).padStart(2, "0")}.png`) });
    }
    if (measure) {
      // (given as text: a function with a name in it is rewritten by the tool that runs this file, and the page does not know the helper)
      const frames = (await page.evaluate("new Promise((done) => { let n = 0; const t0 = performance.now(); function tick() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(tick); else done((n * 1000) / (performance.now() - t0)); } requestAnimationFrame(tick); })")) as number;
      (report[name] as Record<string, unknown>).framesPerSecond = Number(frames.toFixed(1));
    }
  }
}
// (`load`: the machine's load averages over 1, 5 and 15 minutes as the run ended. A frame rate measured while other
// work was running on the machine is a measurement of that, not of the page: read the two together.)
writeFileSync(resolve(out, "report.json"), `${JSON.stringify({ taken: new Date().toISOString(), size: [w, h], tier: opt("q", "high"), load: loadavg().map((n) => Number(n.toFixed(1))), machine, views: report, errors: [...new Set(errors)].slice(0, 40) }, null, 1)}\n`);
await browser.close();
await served.close();
console.log(JSON.stringify({ out, views: names.length, errors: [...new Set(errors)].slice(0, 12) }, null, 1));
