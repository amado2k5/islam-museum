// Where a frame's time goes on the page's own thread: a sampling profile of the page standing in one place.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/profile.ts <out dir> [--levels high,balanced] [--seconds 10]
//       [--view court|passage|reef] [--w 1920] [--h 1080] [--dsf 1]
//
// For every level named the page is opened with ?q=<level> (so nothing is governed), set down at the viewpoint with
// the sea moving, and Chrome's own sampling profiler is run on the page's thread for `--seconds`. The report says
// how much of the time the thread was idle (waiting for the next tick of the screen, or for the graphics process),
// how much went to each file and each function (self time, and time with everything it called), and the page's own
// account of its frames over the same seconds. It is how "the draw takes 12 ms" is taken apart.
//
// The profile is of unbundled code from the development server, so functions keep their names. A profiler costs a
// little itself; the frames of a profiled run are not frame-time evidence. This machine's numbers, with whatever
// else it was doing (the load is written down).
import { mkdirSync, writeFileSync } from "node:fs";
import { cpus, loadavg, totalmem } from "node:os";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: profile.ts <out dir> [--levels a,b] [--seconds n] [--view court|passage|reef] [--w px] [--h px] [--dsf n]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const w = Number(opt("w", "1920"));
const h = Number(opt("h", "1080"));
const dsf = Number(opt("dsf", "1"));
const seconds = Number(opt("seconds", "10"));
const levels = opt("levels", "high").split(",").filter((l) => ["extreme", "ultra", "high", "balanced", "low"].includes(l));
const viewName = opt("view", "court");
const T = 12;

/** The same places as tools/levels.ts. */
const VIEWS: Record<string, { at: [number, number, number]; look: [number, number, number] }> = {
  reef: { at: [11.2, -9.7, 467.5], look: [0.4, -8.5, 444] },
  passage: { at: [-1.5, -9.2, 436], look: [-2.6, -9.2, 424] },
  court: { at: [7.9, -7.6, 391], look: [7.9, -6.9, 383.5] },
};
const view = VIEWS[viewName];
if (!view) throw new Error(`no such view: ${viewName}`);
const dx = view.look[0] - view.at[0];
const dy = view.look[1] - view.at[1];
const dz = view.look[2] - view.at[2];
const pose = { x: view.at[0], y: view.at[1], z: view.at[2], yaw: Math.atan2(dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };

type Hook = { ready?: boolean; error?: string; setPose(p: unknown): Promise<void> | void; freeze(t: number | null): void; info(): Record<string, unknown>; pace(reset?: boolean): unknown };
type Node = { id: number; callFrame: { functionName: string; url: string; lineNumber: number }; children?: number[] };
type Profile = { nodes: Node[]; samples?: number[]; timeDeltas?: number[]; startTime: number; endTime: number };

const ready = async (page: Page): Promise<string> => {
  try {
    await page.waitForFunction(() => { const d = (window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__; return d?.ready || d?.error; }, undefined, { timeout: 180000 });
    return (await page.evaluate(() => (window as unknown as { __DV__?: { error?: string } }).__DV__?.error)) ?? "";
  } catch (e) {
    return String(e);
  }
};

/** A file's short name: the page's own code by its path under src/, a dependency by its package. */
const fileOf = (url: string): string => {
  if (!url) return "(the browser)";
  const u = url.replace(/\?.*$/, "");
  const src = u.match(/\/games\/dive\/(src\/.*)$/);
  if (src) return src[1]!;
  const dep = u.match(/\/node_modules\/\.vite\/deps\/([^/]+)$/) ?? u.match(/\/node_modules\/((?:@[^/]+\/)?[^/]+)\//);
  if (dep) return `dependency: ${dep[1]}`;
  return u.replace(/^https?:\/\/[^/]+/, "");
};

const round = (n: number): number => Math.round(n * 10) / 10;

const read = (profile: Profile): Record<string, unknown> => {
  const byId = new Map<number, Node>();
  const parent = new Map<number, number>();
  for (const n of profile.nodes) {
    byId.set(n.id, n);
    for (const c of n.children ?? []) parent.set(c, n.id);
  }
  // self time of every node, in ms: each sample is given the time since the one before it
  const self = new Map<number, number>();
  const samples = profile.samples ?? [];
  const deltas = profile.timeDeltas ?? [];
  let total = 0;
  for (let i = 0; i < samples.length; i++) {
    const ms = (deltas[i] ?? 0) / 1000;
    self.set(samples[i]!, (self.get(samples[i]!) ?? 0) + ms);
    total += ms;
  }
  const nameOf = (n: Node): string => {
    const f = n.callFrame;
    if (!f.url) return f.functionName || "(anonymous)";
    return `${f.functionName || "(anonymous)"}  [${fileOf(f.url)}:${f.lineNumber + 1}]`;
  };
  const bySelf = new Map<string, number>();
  const byFile = new Map<string, number>();
  const byWhole = new Map<string, number>();
  for (const [id, ms] of self) {
    const n = byId.get(id)!;
    const key = nameOf(n);
    bySelf.set(key, (bySelf.get(key) ?? 0) + ms);
    const file = n.callFrame.url ? fileOf(n.callFrame.url) : n.callFrame.functionName || "(the browser)";
    byFile.set(file, (byFile.get(file) ?? 0) + ms);
    // the time of every function with all it called: this sample counts once for each different function above it
    const seen = new Set<string>();
    let at: number | undefined = id;
    while (at !== undefined) {
      const k = nameOf(byId.get(at)!);
      if (!seen.has(k)) {
        seen.add(k);
        byWhole.set(k, (byWhole.get(k) ?? 0) + ms);
      }
      at = parent.get(at);
    }
  }
  const top = (m: Map<string, number>, count: number): { what: string; ms: number; share: string }[] =>
    [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, count).map(([what, ms]) => ({ what, ms: Math.round(ms), share: `${round((ms / total) * 100)}%` }));
  const idle = (bySelf.get("(idle)") ?? 0);
  return {
    profiledMs: Math.round(total),
    idleMs: Math.round(idle),
    idleShare: `${round((idle / total) * 100)}%`,
    busyMs: Math.round(total - idle),
    byFile: top(byFile, 24),
    selfTime: top(bySelf, 45),
    withAllItCalled: top(byWhole, 70).filter((r) => !["(root)", "(idle)"].includes(r.what)),
  };
};

const served = await serveWorkspace();
const report: Record<string, unknown> = {
  taken: new Date().toISOString(),
  machine: { cpu: cpus()[0]?.model, threads: cpus().length, memoryGB: Math.round(totalmem() / 2 ** 30), loadBefore: loadavg().map((n) => Math.round(n * 10) / 10) },
  window: { css: [w, h], devicePixelsPerCssPixel: dsf },
  view: viewName,
  seconds,
  note: "A sampling profile of the page's thread, unbundled code from the development server. The profiler costs a little itself; these frames are not frame-time evidence.",
  levels: {} as Record<string, unknown>,
};

try {
  for (const level of levels) {
    const browser = await chromium.launch({ channel: "chrome", headless: false, args: [`--window-size=${w},${h + 90}`, "--window-position=0,0", `--force-device-scale-factor=${dsf}`, "--enable-unsafe-webgpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
    try {
      const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf })).newPage();
      await page.goto(`${served.base}/games/dive/index.html?q=${level}&t=${T}&hud=off&help=off`);
      const failed = await ready(page);
      if (failed) {
        (report.levels as Record<string, unknown>)[level] = { failed };
        continue;
      }
      await page.evaluate(([p, time]) => { const d = (window as unknown as { __DV__: Hook }).__DV__; d.freeze(time as number); return d.setPose(p); }, [pose, T] as const);
      await page.waitForTimeout(1500);
      await page.evaluate(() => { const d = (window as unknown as { __DV__: Hook }).__DV__; d.freeze(null); });
      await page.waitForTimeout(4000);
      const info = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Profiler.enable");
      await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
      await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.pace(true));
      await cdp.send("Profiler.start");
      await page.waitForTimeout(seconds * 1000);
      const { profile } = (await cdp.send("Profiler.stop")) as unknown as { profile: Profile };
      const pace = (await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.pace())) as Record<string, unknown>;
      const r = read(profile);
      (report.levels as Record<string, unknown>)[level] = {
        triangles: info.triangles,
        drawCalls: info.drawCalls,
        pixelRatio: info.pixelRatio,
        frames: { count: pace.frames, framesPerSecond: pace.framesPerSecond, medianMs: pace.medianMs, p95Ms: pace.p95Ms, work: pace.work },
        ...r,
      };
      const frames = Number(pace.frames) || 1;
      console.log(`${level}: ${r.busyMs} ms busy of ${r.profiledMs} (${r.idleShare} idle), ${frames} frames, ${round(Number(r.busyMs) / frames)} ms busy a frame`);
      for (const row of (r.byFile as { what: string; ms: number; share: string }[]).slice(0, 8)) console.log(`   ${row.share.padStart(6)}  ${round(row.ms / frames)} ms a frame  ${row.what}`);
    } finally {
      await browser.close();
    }
  }
} finally {
  (report.machine as Record<string, unknown>).loadAfter = loadavg().map((n) => Math.round(n * 10) / 10);
  writeFileSync(resolve(out, "profile.json"), `${JSON.stringify(report, null, 1)}\n`);
  console.log(`written: ${resolve(out, "profile.json")}`);
  await served.close();
}
