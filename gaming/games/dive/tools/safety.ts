// Checks DIVE's behaviour in the visitor's browser (docs/gaming/dive/browser-safety.md), on this machine, in real Chrome.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/safety.ts <out dir> [--q high]
//
// 1. The loading screen: what it says, step by step, with its percentage, sampled every half second, and pictures of it.
// 2. A hidden tab, simulated (see below): the place is kept, and stays kept when it is shown again; a start hidden
//    part way waits, and goes on when shown.
// 2a. A second tab: it is told a dive is open elsewhere; "Dive here instead" moves the dive, and the first tab stops.
// The longest tasks of the page's thread while starting are taken from the browser's Long Tasks API.
// 3. A lost graphics context: DIVE is started through WebGL 2 and its context is lost on purpose
//    (WEBGL_lose_context); the notice and its button must show, the place must be kept, and a start again must put
//    the diver back where they were.
// What it cannot do: lose a WebGPU device the way a driver does (three.js passes over a loss the page caused itself
// with `destroy()`), or let Chrome discard the tab (chrome://discards is not reachable by a test).
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: safety.ts <out dir> [--q tier]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const q = opt("q", "high");

const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--window-size=1600,990", "--window-position=0,0", "--force-device-scale-factor=1", "--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
// (the browser's own record of every task over 50 ms on the page's thread, from the first moment)
await context.addInitScript(`(() => {
  window.__longTasks = [];
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__longTasks.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) }); })
      .observe({ type: "longtask", buffered: true });
  } catch {}
})()`);
const longTasks = (page: Page) => page.evaluate("window.__longTasks") as Promise<{ at: number; ms: number }[]>;
const report: Record<string, unknown> = { q, at: new Date().toISOString(), flags: ["--enable-unsafe-webgpu", "--ignore-gpu-blocklist"] };
const failures: string[] = [];
const check = (ok: boolean, what: string): void => {
  if (!ok) failures.push(what);
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};

const bootState = (page: Page) =>
  page.evaluate(() => ({
    t: Math.round(performance.now()),
    text: document.getElementById("boot-text")?.textContent ?? "",
    step: document.getElementById("boot-step")?.textContent ?? "",
    pct: Number(document.getElementById("boot-meter")?.getAttribute("aria-valuenow") ?? -1),
    advice: [...document.querySelectorAll("#boot-advice li")].map((li) => li.textContent ?? ""),
    shown: !(document.getElementById("boot") as HTMLElement | null)?.hidden,
    ready: Boolean((window as unknown as { __DV__?: { ready?: boolean } }).__DV__?.ready),
  }));
const ready = (page: Page) => page.waitForFunction(() => Boolean((window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__?.ready || (window as unknown as { __DV__?: { error?: string } }).__DV__?.error), null, { timeout: 180_000 });
const pose = (page: Page) => page.evaluate(() => (window as unknown as { __DV__: { info: () => { pose: { x: number; y: number; z: number } } } }).__DV__.info().pose);
const kept = (page: Page) => page.evaluate(() => sessionStorage.getItem("dive.resume"));

// ---- 1. the loading screen
{
  const page = await context.newPage();
  await page.goto(`${served.base}/games/dive/index.html?q=${q}&help=off`);
  const samples: Awaited<ReturnType<typeof bootState>>[] = [];
  const shots = new Set([1, 4, 8, 14]);
  for (let i = 0; i < 360; i++) {
    const s = await bootState(page);
    samples.push(s);
    if (shots.has(i / 2)) await page.screenshot({ path: `${out}/loading-${String(i / 2).padStart(2, "0")}s.png` });
    if (s.ready) break;
    await page.waitForTimeout(500);
  }
  await ready(page);
  const info = await page.evaluate(() => (window as unknown as { __DV__: { info: () => { boot?: unknown } } }).__DV__.info().boot);
  // what the start planted around the diver: the same sum as a start that made the reef whole (tools/levels.ts)
  const planted = await page.evaluate("window.__DV__.planted(40)");
  const tasks = await longTasks(page);
  report.loading = { samples, stepsBegan: info, plantedWithin40m: planted, longTasks: tasks };
  const longest = Math.max(0, ...tasks.filter((x) => x.at < (samples.at(-1)?.t ?? 1e9)).map((x) => x.ms));
  report.longestTaskWhileLoadingMs = longest;
  console.log(`     longest task while loading (Long Tasks API): ${longest} ms; tasks over 50 ms: ${tasks.length}`);
  console.log(`     planted within 40 m: ${JSON.stringify(planted)}`);
  const pcts = samples.map((s) => s.pct).filter((p) => p >= 0);
  check(pcts.every((p, i) => i === 0 || p >= pcts[i - 1]!), "the percentage never goes back");
  check(new Set(samples.map((s) => s.text)).size >= 4, "the loading screen named at least four steps as they came");
  const gaps = samples.slice(1).map((s, i) => s.t - samples[i]!.t);
  report.longestWithoutAnswerMs = Math.max(...gaps);
  console.log(`     the page answered at least every ${Math.max(...gaps)} ms while loading`);
  check(samples.some((s) => s.advice.length === 3 && s.advice.every((a) => a.length > 20)), "the three lines of advice are shown");
  check(samples.length > 1 && samples.slice(0, -1).every((s) => s.pct < 100), "the bar is not full before the sea is shown");

  // ---- 2. a hidden tab
  await page.waitForTimeout(3000);
  // (Chrome as Playwright starts it keeps a page counted as visible even when its window is minimised or another
  // window is in front, so the change is simulated in the page: the browser's own event, with its state set as Chrome
  // would set it. What this tests is DIVE's answer to the event, not Chrome's sending of it.)
  const setHidden = (h: boolean) =>
    page.evaluate(`(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get() { return ${h}; } });
      Object.defineProperty(document, "visibilityState", { configurable: true, get() { return "${h ? "hidden" : "visible"}"; } });
      document.dispatchEvent(new Event("visibilitychange"));
    })()`);
  await setHidden(true);
  await page.waitForTimeout(500);
  const whileHidden = await kept(page);
  report.hidden = { simulated: true, kept: whileHidden };
  check(whileHidden !== null, "the place is kept when the page is told it is hidden (simulated)");
  await setHidden(false);
  await page.waitForTimeout(500);
  check((await kept(page)) !== null, "the kept place stays kept when it is shown again (simulated)");
  await page.close();
}

// ---- the same start with the reef made whole (?slices=off): what is planted must be the same
  {
    const whole = await context.newPage();
    await whole.goto(`${served.base}/games/dive/index.html?q=${q}&help=off&slices=off`);
    await ready(whole);
    const plantedWhole = await whole.evaluate("window.__DV__.planted(40)");
    (report.loading as Record<string, unknown>).plantedWhole = plantedWhole;
    check(JSON.stringify((report.loading as Record<string, unknown>).plantedWithin40m) === JSON.stringify(plantedWhole), `the reef made in slices is the reef made whole (${JSON.stringify(plantedWhole)})`);
    await whole.close();
  }

// ---- 2b. a start hidden part way waits, and goes on when shown (simulated as above)
{
  const page = await context.newPage();
  await page.goto(`${served.base}/games/dive/index.html?q=${q}&help=off`);
  await page.waitForFunction(() => Number(document.getElementById("boot-meter")?.getAttribute("aria-valuenow") ?? 0) >= 3, null, { timeout: 60_000 });
  const hide = (h: boolean) =>
    page.evaluate(`(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get() { return ${h}; } });
      document.dispatchEvent(new Event("visibilitychange"));
    })()`);
  await hide(true);
  await page.waitForTimeout(1000);
  const a = await bootState(page);
  await page.waitForTimeout(4000);
  const b = await bootState(page);
  report.hiddenStart = { simulated: true, at: a, fourSecondsLater: b };
  check(a.text === b.text && !b.ready, `a start hidden part way waits (${a.text} → ${b.text})`);
  await hide(false);
  await ready(page);
  check(Boolean(await page.evaluate("window.__DV__.ready")), "and goes on to the sea when shown again");
  await page.close();
}

// ---- 2a. a second tab: one dive at a time
{
  const first = await context.newPage();
  await first.goto(`${served.base}/games/dive/index.html?q=${q}&help=off`);
  await ready(first);
  const second = await context.newPage();
  await second.goto(`${served.base}/games/dive/index.html?q=${q}&help=off`);
  await second.waitForSelector(".boot-again", { timeout: 30_000 });
  const told = await second.evaluate(() => ({ text: document.getElementById("boot-text")?.textContent ?? "", button: document.querySelector(".boot-again")?.textContent ?? "" }));
  await second.screenshot({ path: `${out}/second-tab.png` });
  check(told.text.length > 20 && told.button.length > 0, `a second tab is told a dive is open elsewhere ("${told.button}")`);
  await second.click(".boot-again");
  await ready(second);
  await first.waitForSelector(".boot-again", { timeout: 15_000 });
  const firstNow = await first.evaluate(() => ({ text: document.getElementById("boot-text")?.textContent ?? "", error: (window as unknown as { __DV__?: { error?: string } }).__DV__?.error ?? null }));
  const presented = async (p: Page) => Number(await p.evaluate("window.__DV__.presented ?? 0"));
  const f0 = await presented(first);
  const s0 = await presented(second);
  await first.bringToFront();
  await first.waitForTimeout(1500);
  const f1 = await presented(first);
  await second.bringToFront();
  await second.waitForTimeout(1500);
  const s1 = await presented(second);
  report.secondTab = { told, firstAfter: firstNow, firstFrames: [f0, f1], secondFrames: [s0, s1] };
  check(Boolean(await second.evaluate("window.__DV__.ready")), "the dive moves to the second tab");
  check(firstNow.error === "dive stopped: moved" && f1 === f0, "and the first tab stops drawing and says where it went");
  check(s1 > s0, "while the second draws");
  await first.screenshot({ path: `${out}/first-tab-after-move.png` });
  await first.close();
  await second.close();
}

// ---- 3. a lost graphics context, through WebGL 2
{
  const page = await context.newPage();
  await page.goto(`${served.base}/games/dive/index.html?q=${q}&help=off&backend=webgl2`);
  await ready(page);
  await page.waitForTimeout(2000);
  const before = await pose(page);
  const lost = await page.evaluate(() => {
    const canvas = document.getElementById("sea") as HTMLCanvasElement;
    const gl = canvas.getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_lose_context");
    if (!ext) return false;
    ext.loseContext();
    return true;
  });
  check(lost, "the WebGL 2 context could be lost on purpose");
  await page.waitForTimeout(1500);
  const notice = await page.evaluate(() => ({
    shown: !(document.getElementById("boot") as HTMLElement).hidden,
    text: document.getElementById("boot-text")?.textContent ?? "",
    button: document.querySelector(".boot-again")?.textContent ?? null,
    kept: sessionStorage.getItem("dive.resume"),
    error: (window as unknown as { __DV__?: { error?: string } }).__DV__?.error ?? null,
  }));
  await page.screenshot({ path: `${out}/device-lost.png` });
  report.lost = { before, notice };
  check(notice.shown && notice.text.length > 20, "the visitor is told the graphics stopped");
  check(Boolean(notice.button), "a button to start again is offered");
  check(notice.kept !== null, "the place is kept when the graphics are lost");
  await page.click(".boot-again");
  await ready(page);
  const after = await pose(page);
  report.lost = { before, notice, after };
  check(Math.hypot(after.x - before.x, after.y - before.y, after.z - before.z) < 0.5, "starting again puts the diver back where they were");
  await page.screenshot({ path: `${out}/after-start-again.png` });
  await page.close();
}

report.failures = failures;
writeFileSync(`${out}/safety.json`, JSON.stringify(report, null, 1));
await browser.close();
await served.close();
console.log(failures.length ? `${failures.length} failed` : "all passed");
process.exit(failures.length ? 1 : 0);
