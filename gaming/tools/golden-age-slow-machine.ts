// The Golden Age on a slow machine: Chrome with the CPU throttled 4x through CDP
// (Emulation.setCPUThrottlingRate), at 1280x800, on a local release host — never UAT or production.
// Per quality tier (q=low, q=high) it records the time to the first frame and to the game's ready,
// a 30-second steady-play frame window, and a window around one season's end played by the balanced
// policy, plus the heap and the renderer's own counts. Evidence for the slow-machine reading, not a gate.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-slow-machine.ts <base url> [out.json]
import { writeFileSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";
import { summarize, type FrameSummary } from "@im/kernel/framestats";
import { Rng } from "@im/kernel/prng";
import { makePolicies } from "../games/golden-age/src/policies";
import { step, type Command, type State } from "../games/golden-age/src/rules";
import { FAILING_CANAL } from "../games/golden-age/src/scenarios";

const [base, outFile] = process.argv.slice(2);
if (!base) throw new Error("usage: golden-age-slow-machine.ts <base url> [out.json]");
const WIDTH = 1280;
const HEIGHT = 800;
const THROTTLE = 4;
const GAME = `${base.replace(/\/$/, "")}/golden-age/`;

type Hook = {
  ready?: boolean;
  state(): State;
  dispatch(c: Command): void;
  counters?(): { heapMb: number | null; listeners: number };
  stage?: { info(): { drawCalls: number; triangles: number; geometries: number | null; textures: number | null; modelFailures: string[] } };
};
const ga = <T>(page: Page, fn: (h: Hook, arg: never) => T, arg?: unknown): Promise<T> =>
  page.evaluate(([f, a]) => (0, eval)(`(${f})`)((window as unknown as { __GA__: Hook }).__GA__, a), [fn.toString(), arg] as const) as Promise<T>;

const INIT = `
  window.__firstFrame = new Promise((res) => requestAnimationFrame((t) => res(t)));
  window.__readyAt = new Promise((res) => { const tick = () => (window.__GA__ && window.__GA__.ready ? res(performance.now()) : requestAnimationFrame(tick)); tick(); });
  window.__ft = [];
  let __last = 0;
  const __tick = (t) => { if (__last) window.__ft.push(t - __last); __last = t; if (window.__ft.length < 400000) requestAnimationFrame(__tick); };
  requestAnimationFrame(__tick);
`;

async function coldLoad(browser: Browser, q: string): Promise<{ firstFrameMs: number; readyMs: number }> {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: THROTTLE });
  await page.addInitScript(INIT);
  await page.goto(`${GAME}?lang=en&music=off&q=${q}&seed=3&counters`);
  const firstFrameMs = (await page.evaluate("window.__firstFrame")) as number;
  const readyMs = (await page.evaluate("window.__readyAt")) as number;
  await context.close();
  return { firstFrameMs: Math.round(firstFrameMs), readyMs: Math.round(readyMs) };
}

async function frameWindow(page: Page, ms: number): Promise<FrameSummary> {
  await page.evaluate("window.__ft.length = 0");
  await page.waitForTimeout(ms);
  const intervals = (await page.evaluate("window.__ft.slice()")) as number[];
  return summarize(intervals);
}

async function measureQuality(browser: Browser, q: "low" | "high"): Promise<Record<string, unknown>> {
  // Time to first frame and to ready: three cold loads, the same count the unthrottled tool takes.
  const cold: unknown[] = [];
  for (let run = 0; run < 3; run++) cold.push({ run, ...(await coldLoad(browser, q)) });

  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: THROTTLE });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text());
  });
  await page.addInitScript(INIT);
  await page.goto(`${GAME}?lang=en&music=off&q=${q}&seed=3&counters`);
  await page.waitForFunction(() => (window as unknown as { __GA__?: { ready?: boolean } }).__GA__?.ready, undefined, { timeout: 180000 });
  const begin = page.locator("#brief-begin");
  if (await begin.count()) await begin.click();
  // The authored models keep arriving after ready; give them a slow machine's worth of time.
  await page.waitForTimeout(20000);

  // A steady-play window: the district as the player left it, nothing dispatched.
  const steady = await frameWindow(page, 30000);

  // A season's end: the balanced policy plans the season (its last command is end-season); the frame
  // recorder is cleared just before the dispatch and read again ten seconds after the season turns.
  const policy = makePolicies(step).find((p) => p.name === "balanced")!;
  const rng = new Rng(`lab:slow-machine:${q}`);
  const before = (await ga(page, (h) => h.state())) as State;
  const plan = policy.plan(FAILING_CANAL, before, rng);
  await page.evaluate("window.__ft.length = 0");
  const seasonStart = Date.now();
  let cur = before;
  for (const cmd of plan) {
    await ga(page, (h, c: Command) => h.dispatch(c), cmd);
    cur = (await ga(page, (h) => h.state())) as State;
  }
  const dispatchMs = Date.now() - seasonStart;
  // The season has turned when state.season moves past the one it started on, or the outcome ends play.
  const seasonWallStart = Date.now();
  for (const end = Date.now() + 180000; cur.season === before.season && cur.outcome === "playing" && Date.now() < end; ) {
    await page.waitForTimeout(500);
    cur = (await ga(page, (h) => h.state())) as State;
  }
  const seasonWallMs = Date.now() - seasonWallStart;
  await page.waitForTimeout(10000);
  const seasonEnd = summarize((await page.evaluate("window.__ft.slice()")) as number[]);

  const counters = await ga(page, (h) => h.counters?.() ?? { heapMb: null, listeners: -1 });
  const info = await ga(page, (h) => h.stage?.info() ?? null);
  const state = await ga(page, (h) => h.state());
  await context.close();
  return {
    quality: q,
    viewport: `${WIDTH}x${HEIGHT}`,
    cpuThrottle: THROTTLE,
    coldLoads: cold,
    steady30s: steady,
    seasonEnd: { windowNote: "frames from just before the season's commands through ten seconds after the season turned", dispatchMs, seasonWallMs, season: cur.season, outcome: cur.outcome, frames: seasonEnd },
    heapMb: counters.heapMb,
    listeners: counters.listeners,
    renderer: info,
    pageErrors: errors,
  };
}

const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-position=0,0", "--force-device-scale-factor=1", `--window-size=${WIDTH + 40},${HEIGHT + 140}`] });
const report = {
  base: GAME,
  measured: new Date().toISOString(),
  machine: "the developer's machine, CPU throttled 4x through CDP; not one of the minimum machines, and passes no gate by itself",
  browser: `chrome ${browser.version()}`,
  qualities: [] as unknown[],
};
for (const q of ["low", "high"] as const) report.qualities.push(await measureQuality(browser, q));
await browser.close();
console.log(JSON.stringify(report, null, 1));
if (outFile) writeFileSync(outFile, `${JSON.stringify(report, null, 1)}\n`);
