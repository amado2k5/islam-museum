// The Golden Age where nobody has checked it: Firefox and WebKit through playwright-core (no binary is
// downloaded — a missing browser is recorded as blocked, and the founder's word is needed to install one),
// and touch on Chrome: one finger moves the view, two fingers zoom and turn, a tap chooses a plot.
// Local release host only (tools/local-host.ts over dist/release); UAT and production are refused.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-release-check.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, firefox, webkit, type Browser, type BrowserType, type Page } from "playwright-core";
import { localBase } from "./local-host";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-release-check.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const { base, close: closeHost } = await localBase(undefined);
const GAME = `${base}/golden-age/`;
const report: Record<string, unknown> = { base, ran: new Date().toISOString() };

type Hook = {
  ready?: boolean; error?: string; no3d?: string;
  state(): { season: number; treasury: number; canals: unknown[]; plots: Array<string | null>; outcome: string; research: unknown; last: unknown };
  dispatch(c: unknown): void;
  screenOfPlot?(p: number): [number, number] | null;
  stage?: { getPose(): { tx: number; tz: number; yaw: number; pitch: number; distance: number }; setPose(p: unknown): void; info(): { modelFailures: string[] } };
};
const ga = <T>(page: Page, fn: (h: Hook) => T): Promise<T> =>
  page.evaluate((f) => (0, eval)(`(${f})`)((window as unknown as { __GA__: Hook }).__GA__), fn.toString()) as Promise<T>;

async function waitReady(page: Page, ms = 90000): Promise<string | null> {
  for (const end = Date.now() + ms; Date.now() < end; ) {
    const err = await page.evaluate(() => (window as unknown as { __GA__?: { error?: string } }).__GA__?.error);
    if (err) return String(err);
    if (await page.evaluate(() => Boolean((window as unknown as { __GA__?: { ready?: boolean } }).__GA__?.ready))) return null;
    await page.waitForTimeout(250);
  }
  return "timeout";
}

async function begin(page: Page): Promise<void> {
  const b = page.locator("#brief-begin");
  if (await b.count()) await b.click();
  await page.waitForTimeout(500);
}

/** The browser flow the task names: a season played, a building placed, a canal dug, the ledger opened, a reload. */
async function playThrough(page: Page, name: string): Promise<Record<string, unknown>> {
  const r: Record<string, unknown> = {};
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${GAME}?lang=en&music=off&seed=3`);
  const err = await waitReady(page);
  if (err) return { ...r, failed: `start: ${err}`, consoleErrors: errors };
  await page.screenshot({ path: resolve(out, `${name}-0-start.png`) });
  await begin(page);
  const s0 = await ga(page, (h) => h.state());
  r.start = { season: s0.season, treasury: s0.treasury, canals: s0.canals.length };
  // A season played: the end-season button runs the season and opens its report.
  await page.locator("#end-season").click();
  await page.waitForTimeout(700);
  const s1 = await ga(page, (h) => h.state());
  r.seasonPlayed = s1.season === s0.season + 1 && Boolean(s1.last);
  await page.screenshot({ path: resolve(out, `${name}-1-season.png`) });
  // A building placed and a canal dug from the plan view — the same board as buttons, no 3D needed.
  const builtBefore = s1.plots.filter(Boolean).length;
  await page.keyboard.press("m");
  await page.waitForSelector("#pgrid", { timeout: 10000 });
  await page.keyboard.press("1"); // the house tool
  const free = await page.evaluate(() => {
    const pick = (sel: string) => document.querySelector<HTMLElement>(`#pgrid button.pplot.empty${sel}`);
    const b = pick(".served") ?? pick(".wet") ?? pick("");
    return b ? b.id : null;
  });
  if (free) {
    await page.locator(`#${free}`).click();
    await page.waitForTimeout(400);
  }
  const s2 = await ga(page, (h) => h.state());
  r.buildingPlaced = free ? s2.plots.filter(Boolean).length === builtBefore + 1 : null;
  const link = page.locator(".plink.ok").first();
  const canalsBefore = s2.canals.length;
  if (await link.count()) {
    await link.click();
    await page.waitForTimeout(400);
  }
  const s3 = await ga(page, (h) => h.state());
  r.canalDug = (await link.count()) ? s3.canals.length === canalsBefore + 1 : null;
  await page.screenshot({ path: resolve(out, `${name}-2-built.png`) });
  // The ledger opened.
  await page.keyboard.press("m");
  await page.waitForTimeout(300);
  await page.locator("#tab-ledger").click();
  await page.waitForTimeout(300);
  r.ledgerOpened = await page.locator("#tabpanel .group, #tabpanel details, #tabpanel .lines").count().then((n) => n > 0);
  await page.screenshot({ path: resolve(out, `${name}-3-ledger.png`) });
  // A reload: the saved game comes back.
  const before = await ga(page, (h) => h.state());
  await page.goto(`${GAME}?lang=en&music=off&seed=3`);
  const err2 = await waitReady(page);
  if (err2) return { ...r, failed: `reload: ${err2}`, consoleErrors: errors };
  const after = await ga(page, (h) => h.state());
  r.reloadRestored = after.season === before.season && after.treasury === before.treasury && after.canals.length === before.canals.length;
  r.consoleErrors = errors;
  await page.screenshot({ path: resolve(out, `${name}-4-reloaded.png`) });
  return r;
}

async function touchCheck(page: Page): Promise<Record<string, unknown>> {
  const r: Record<string, unknown> = { viewport: "1280x800", hasTouch: true, isMobile: false, preflightOff: true };
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const cdp = await page.context().newCDPSession(page);
  // A touchscreen laptop: fine pointer (mouse/trackpad) with touch still present. Without this the platform's
  // device gate reads the coarse pointer and refuses the page as an untested tablet before the game loads.
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "fine" }] }).catch(() => undefined);
  const pose = () => ga(page, (h) => h.stage?.getPose() ?? null);
  const touch = async (type: "touchStart" | "touchMove" | "touchEnd", points: Array<{ x: number; y: number; id: number }>) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  const drag = async (from: [number, number], to: [number, number], steps = 8) => {
    await touch("touchStart", [{ x: from[0], y: from[1], id: 1 }]);
    for (let i = 1; i <= steps; i++)
      await touch("touchMove", [{ x: from[0] + ((to[0] - from[0]) * i) / steps, y: from[1] + ((to[1] - from[1]) * i) / steps, id: 1 }]);
    await touch("touchEnd", []);
  };
  const pinch = async (a0: [number, number], b0: [number, number], a1: [number, number], b1: [number, number], steps = 8) => {
    await touch("touchStart", [
      { x: a0[0], y: a0[1], id: 1 },
      { x: b0[0], y: b0[1], id: 2 },
    ]);
    for (let i = 1; i <= steps; i++)
      await touch("touchMove", [
        { x: a0[0] + ((a1[0] - a0[0]) * i) / steps, y: a0[1] + ((a1[1] - a0[1]) * i) / steps, id: 1 },
        { x: b0[0] + ((b1[0] - b0[0]) * i) / steps, y: b0[1] + ((b1[1] - b0[1]) * i) / steps, id: 2 },
      ]);
    await touch("touchEnd", []);
  };

  // The platform gate refuses every tablet until one has been tested on a real device (preflight.ts
  // BASE_NEEDS.tablets = false), and a hasTouch context reads as one. ?preflight=off is the gate's own testing
  // override, honoured on localhost only — the touch mechanics are what is being checked here.
  await page.goto(`${GAME}?lang=en&music=off&seed=3&preflight=off`);
  const err = await waitReady(page);
  if (err) return { ...r, failed: `start: ${err}`, note: "with preflight=off the game still refused to start" };
  await begin(page);
  await ga(page, (h) => h.stage?.setPose({ tx: -66, tz: -88, yaw: 0.3, pitch: 0.66, distance: 330 }));
  await page.waitForTimeout(800);

  // One finger moves the view.
  const p0 = await pose();
  await drag([640, 400], [820, 430]);
  await page.waitForTimeout(600);
  const p1 = await pose();
  r.oneFingerMovesView = Boolean(p0 && p1 && (p0.tx !== p1.tx || p0.tz !== p1.tz || p0.yaw !== p1.yaw));
  r.poseAfterDrag = { before: p0, after: p1 };

  // Two fingers zoom (pinch out) and turn (twist).
  const z0 = await pose();
  await pinch([560, 400], [720, 400], [480, 400], [800, 400]);
  await page.waitForTimeout(600);
  const z1 = await pose();
  r.twoFingerZoom = Boolean(z0 && z1 && z0.distance !== z1.distance);
  const t0 = await pose();
  await pinch([540, 380], [700, 420], [660, 340], [540, 460]);
  await page.waitForTimeout(600);
  const t1 = await pose();
  r.twoFingerTurn = Boolean(t0 && t1 && t0.yaw !== t1.yaw);
  r.poseZoomTurn = { zoom: { before: z0, after: z1 }, turn: { before: t0, after: t1 } };

  // Back to the overview pose so plots sit in the open middle of the screen, not under the toolbar or panels.
  await ga(page, (h) => h.stage?.setPose({ tx: 0, tz: -118, yaw: 0, pitch: 0.9, distance: 540 }));
  await page.waitForTimeout(800);
  // A tap chooses a plot: with the inspect tool a tap sets the cursor and the side card names the plot.
  // Keep only plots whose screen point lands on the canvas itself — a point under a panel is not a plot tap.
  const spots = (await page.evaluate(`(() => {
    const ga = window.__GA__;
    const canvas = document.querySelector("canvas");
    const out = [];
    for (let p = 0; p < 400; p++) {
      const s = ga.screenOfPlot && ga.screenOfPlot(p);
      if (!s) continue;
      const e = document.elementFromPoint(s[0], s[1]);
      if (e === canvas) out.push([s[0], s[1], p]);
      if (out.length >= 12) break;
    }
    return out;
  })()`)) as Array<[number, number, number]>;
  const named = () => page.locator("#selected h2").innerText().catch(() => "");
  let tapResult: unknown = { note: "fewer than two plots on screen", spots };
  if (spots.length >= 2) {
    const [a, b] = [spots[0]!, spots[spots.length - 1]!];
    // Probe: what is under each point, and do pointerdown/up reach the canvas.
    const probe = await page.evaluate(`((pts) => {
      const w = window;
      w.__tapProbe = { down: 0, up: 0 };
      const canvas = document.querySelector("canvas");
      canvas && canvas.addEventListener("pointerdown", () => w.__tapProbe.down++, true);
      canvas && canvas.addEventListener("pointerup", () => w.__tapProbe.up++, true);
      const el = (x, y) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + "." + String(e.className).slice(0, 40) : "none"; };
      return { atA: el(pts[0][0], pts[0][1]), atB: el(pts[1][0], pts[1][1]), canvas: !!canvas };
    })(${JSON.stringify([[a[0], a[1]], [b[0], b[1]]])})`);
    await page.touchscreen.tap(a[0], a[1]);
    await page.waitForTimeout(500);
    const nameA = await named();
    await page.touchscreen.tap(b[0], b[1]);
    await page.waitForTimeout(500);
    const nameB = await named();
    const counts = await page.evaluate("window.__tapProbe");
    tapResult = { tapped: [a[2], b[2]], probe, pointerCounts: counts, nameA, nameB, pass: nameA.length > 0 && nameB.length > 0 && nameA !== nameB };
  }
  r.tapChoosesPlot = tapResult;
  r.tapPass = (tapResult as { pass?: boolean }).pass === true;
  await page.screenshot({ path: resolve(out, "touch-final.png") });
  r.consoleErrors = errors;
  return r;
}

// ---- Browsers ---------------------------------------------------------------------------------
for (const [name, type] of [["firefox", firefox], ["webkit", webkit]] as Array<[string, BrowserType]>) {
  let browser: Browser | undefined;
  try {
    browser = await type.launch({ headless: false });
  } catch (e) {
    report[name] = { blocked: `Playwright's ${name} binary is not installed or could not start; no binary was downloaded (the founder's word is needed to install one). ${String(e).split("\n")[0]}` };
    continue;
  }
  try {
    report[name] = { version: browser.version(), ...(await playThrough(await (await browser.newContext({ viewport: { width: 1440, height: 810 } })).newPage(), name)) };
  } finally {
    await browser.close();
  }
}

// ---- Touch on Chrome ----------------------------------------------------------------------------
{
  const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1360,890", "--force-device-scale-factor=1"] });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, hasTouch: true, isMobile: false });
    report.touch = await touchCheck(await context.newPage());
  } finally {
    await browser.close();
  }
}

writeFileSync(resolve(out, "release-check.json"), `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify(report, null, 1));
await closeHost();
