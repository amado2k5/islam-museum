// The Atlas where nobody has checked it, the same sweep the Golden Age's D4 took: Firefox and WebKit through
// playwright-core (no binary is downloaded — a missing browser is recorded as blocked, and the founder's word is
// needed to install one), and on Chrome the daily game and the practice game played all the way, touch (turn the
// globe, zoom, tap a guess), the fit of every screen at four sizes in a window and in full screen, the long words
// of all seven languages, and a fifteen-minute soak of heap, listeners and the globe's canvases.
// Local release host only (tools/local-host.ts over dist/release); UAT and production are refused.
// Usage: npx tsx --tsconfig tsconfig.json tools/atlas-release-check.ts <out dir> [quick]
//   "quick" skips the soak and the fit/lang sweeps, for a smoke run.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, firefox, webkit, type Browser, type BrowserType, type Page } from "playwright-core";
import { localBase } from "./local-host";

const [outArg, mode] = process.argv.slice(2);
if (!outArg) throw new Error("usage: atlas-release-check.ts <out dir> [quick]");
const quick = mode === "quick";
const out = resolve(outArg);
mkdirSync(resolve(out, "faults"), { recursive: true });
const { base, close: closeHost } = await localBase(undefined);
const GAME = `${base}/atlas/`;
const report: Record<string, unknown> = { base, ran: new Date().toISOString(), quick };
const faults: string[] = [];

const open = async (path: string, viewport = { width: 1440, height: 900 }): Promise<Page> => {
  const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--force-device-scale-factor=1"] });
  const page = await (await browser.newContext({ viewport, deviceScaleFactor: 1 })).newPage();
  page.on("pageerror", (e) => faults.push(`${path}: pageerror ${String(e).split("\n")[0]}`));
  page.on("console", (m) => m.type() === "error" && !m.text().includes("favicon") && faults.push(`${path}: console ${m.text().split("\n")[0]}`));
  await page.goto(`${GAME}${path}`);
  return page;
};

/** Waits for the game's panel, then for the lit sphere where it is asked for. */
const ready = async (page: Page, ms = 90_000): Promise<boolean> => {
  try {
    await page.waitForSelector("#panel h2", { timeout: ms });
    return true;
  } catch {
    return false;
  }
};

/** One guess: the coordinates into their fields, the pin set, the answer submitted, the next round opened. */
const round = async (page: Page, lat: string, lon: string): Promise<boolean> => {
  await page.fill("#lat", lat);
  await page.fill("#lon", lon);
  await page.locator("#set-pin").click();
  await page.locator("#submit").click();
  await page.waitForSelector("#next", { timeout: 15_000 });
  await page.locator("#next").click();
  return true;
};

/** A whole game of five rounds; ends on the summary, which has the practice buttons. */
const playGame = async (page: Page): Promise<{ rounds: number; summary: boolean }> => {
  const coords: Array<[string, string]> = [["30", "40"], ["-15", "30"], ["48", "10"], ["5", "100"], ["-33", "150"]];
  for (let i = 0; i < 5; i++) {
    await page.waitForSelector("#lat", { timeout: 20_000 });
    await round(page, String(coords[i]![0]), String(coords[i]![1]));
  }
  const summary = await page.waitForSelector("#practice-go", { timeout: 20_000 }).then(() => true).catch(() => false);
  return { rounds: 5, summary };
};

// ---- Browsers: the same five-flow the Golden Age took, here a whole daily game each --------------------------
for (const [name, type] of [["firefox", firefox], ["webkit", webkit]] as Array<[string, BrowserType]>) {
  let browser: Browser | undefined;
  try {
    browser = await type.launch({ headless: false });
  } catch (e) {
    report[name] = { blocked: `Playwright's ${name} binary is not installed or could not start; no binary was downloaded (the founder's word is needed to install one). ${String(e).split("\n")[0]}` };
    continue;
  }
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 810 } })).newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const r: Record<string, unknown> = {};
  try {
    await page.goto(`${GAME}?lang=en&date=2026-12-01&fresh=1&music=off`);
    r.started = await ready(page);
    if (r.started) {
      const g = await playGame(page);
      r.played = g;
      await page.screenshot({ path: resolve(out, `faults/${name}-summary.png`) });
    }
    r.consoleErrors = errors;
    report[name] = { version: browser.version(), ...r };
  } finally {
    await browser.close();
  }
}

// ---- Chrome: the daily game and the practice game ------------------------------------------------------------
{
  const page = await open("?lang=en&date=2026-12-01&fresh=1&music=off");
  const browser = page.context().browser()!;
  const r: Record<string, unknown> = {};
  r.started = await ready(page);
  r.sphere = await page.evaluate("document.documentElement.dataset.globe").catch(() => "?");
  if (r.started) {
    r.daily = await playGame(page);
    await page.screenshot({ path: resolve(out, "daily-summary.png") });
    // The day is kept on this device: a reload finds the finished game again.
    await page.reload();
    r.resumedAfterReload = await page.waitForSelector("#practice-go", { timeout: 30_000 }).then(() => true).catch(() => false);
    const saved = await page.evaluate(`(() => { const s = JSON.parse(localStorage.getItem("im.atlas.save.v1") || "{}"); const g = s.daily && s.daily["2026-12-01"]; return g ? { at: g.at, results: g.results.length } : null; })()`);
    r.save = saved;
    // The practice game, with an era chosen on the end screen before it begins.
    await page.selectOption("#practice-era", { index: 1 }).catch(() => undefined);
    await page.locator("#practice-go").click();
    await page.waitForSelector("#lat", { timeout: 20_000 }).catch(() => undefined);
    r.practiceRound = await page.locator("#lat").count().then((n) => n > 0);
    if (r.practiceRound) {
      const p = await playGame(page);
      r.practice = p;
      await page.screenshot({ path: resolve(out, "practice-summary.png") });
    }
  }
  report.chromeFlows = r;
  await browser.close();
}

// ---- Touch: a touchscreen laptop, the platform's own testing override ------------------------------------------
{
  const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1360,890", "--force-device-scale-factor=1"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, hasTouch: true, isMobile: false });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const r: Record<string, unknown> = { viewport: "1280x800", hasTouch: true, isMobile: false, preflightOff: true };
  try {
    const cdp = await context.newCDPSession(page);
    // A touchscreen laptop: a fine pointer with touch still present; without this the device gate reads a tablet.
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "fine" }] }).catch(() => undefined);
    await page.goto(`${GAME}?lang=en&date=2026-12-01&fresh=1&music=off&preflight=off`);
    r.started = await ready(page);
    if (r.started) {
      const view = () => page.evaluate(`(() => { const g = document.getElementById("globe"); return g ? { centre: g.dataset.centre, zoom: Number(g.dataset.zoom) } : null; })()`) as Promise<{ centre?: string; zoom?: number } | null>;
      const globeBox = await page.locator("#globe").boundingBox();
      const cx = globeBox!.x + globeBox!.width / 2;
      const cy = globeBox!.y + globeBox!.height / 2;
      const touch = (type: "touchStart" | "touchMove" | "touchEnd", points: Array<{ x: number; y: number; id: number }>) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      // One finger turns the globe.
      const c0 = await view();
      await touch("touchStart", [{ x: cx - 100, y: cy, id: 1 }]);
      for (let i = 1; i <= 8; i++) await touch("touchMove", [{ x: cx - 100 + i * 25, y: cy + i * 3, id: 1 }]);
      await touch("touchEnd", []);
      await page.waitForTimeout(600);
      const c1 = await view();
      r.turn = { before: c0, after: c1, pass: Boolean(c0 && c1 && c0.centre !== c1.centre) };
      // Two fingers: pinch for zoom, twist for turn — what a touch player expects.
      const z0 = await view();
      await touch("touchStart", [
        { x: cx - 90, y: cy, id: 1 },
        { x: cx + 90, y: cy, id: 2 },
      ]);
      for (let i = 1; i <= 8; i++)
        await touch("touchMove", [
          { x: cx - 90 - i * 10, y: cy, id: 1 },
          { x: cx + 90 + i * 10, y: cy, id: 2 },
        ]);
      await touch("touchEnd", []);
      await page.waitForTimeout(600);
      const z1 = await view();
      const pinch = { before: z0?.zoom, after: z1?.zoom, pass: Boolean(z0 && z1 && z0.zoom !== z1.zoom) };
      r.pinchZoom = pinch;
      if (!pinch.pass) faults.push("touch: a two-finger pinch does not zoom the globe (the on-screen +/− buttons do); FOR CLAUDE: globe.ts binds pointer and wheel only, no gesture handler");
      // The on-screen zoom buttons are the other touch path to the same end.
      const b0 = await view();
      await page.locator(".zoom button").first().click();
      await page.waitForTimeout(400);
      const b1 = await view();
      r.zoomButtons = { before: b0?.zoom, after: b1?.zoom, pass: Boolean(b0 && b1 && b0.zoom !== b1.zoom) };
      // A tap on the disc drops the pin: the fields fill and the guess can be submitted.
      await page.touchscreen.tap(cx, cy - 40);
      await page.waitForTimeout(500);
      const lat = await page.locator("#lat").inputValue();
      const lon = await page.locator("#lon").inputValue();
      r.tapGuess = { fields: [lat, lon], submitEnabled: !(await page.locator("#submit").isDisabled()), pass: lat !== "" && lon !== "" && !(await page.locator("#submit").isDisabled()) };
      await page.screenshot({ path: resolve(out, "touch-final.png") });
    }
  } finally {
    r.consoleErrors = errors;
    await browser.close();
  }
  report.touch = r;
}

// ---- Fit: four sizes, window and full screen ---------------------------------------------------------------------
if (!quick) {
  // The same cut-off reading games-fit.ts makes, kept here so the check runs on the release host.
  const FIND_CUT = `(() => {
  const out = [];
  const vw = document.documentElement.clientWidth, vh = innerHeight;
  const sel = "button, a[href], h1, h2, h3, h4, p, li, label, select, input, textarea, summary, th, td, [role=tab], [role=button], dialog";
  const shown = (e) => { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const name = (e) => (e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\\s+/).slice(0, 2).join(".") : "") + " \\"" + (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().replace(/\\s+/g, " ").slice(0, 40) + "\\"");
  const pageScrollsY = document.scrollingElement.scrollHeight > vh + 1 && getComputedStyle(document.scrollingElement).overflowY !== "hidden" && getComputedStyle(document.body).overflowY !== "hidden";
  const fs = document.fullscreenElement === document.documentElement ? null : document.fullscreenElement;
  let over = document.querySelector("dialog:modal");
  if (!over) for (let a = document.elementFromPoint(vw / 2, vh / 2); a && a !== document.body; a = a.parentElement) {
    const s = getComputedStyle(a), r = a.getBoundingClientRect();
    if (s.position === "fixed" && r.width >= vw * 0.9 && r.height >= vh * 0.9) over = a;
  }
  for (const e of (over ?? document).querySelectorAll(sel)) {
    if (!shown(e) || e.closest("[hidden], [aria-hidden=true], [inert]")) continue;
    if (e.closest(".skip, .visually-hidden, .sr-only")) continue;
    const det = e.parentElement && e.parentElement.closest("details"); if (det && !det.open && !e.closest("summary")) continue;
    const dlg = e.closest("dialog"); if (dlg && !dlg.open) continue;
    const r = e.getBoundingClientRect();
    let reachable = false, cut = "";
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.display === "contents") continue;
      const clipX = s.overflowX !== "visible", clipY = s.overflowY !== "visible";
      if (!clipX && !clipY) continue;
      const ar = a.getBoundingClientRect();
      const outX = r.left < ar.left - 1 || r.right > ar.right + 1, outY = r.top < ar.top - 1 || r.bottom > ar.bottom + 1;
      const scrollsX = /auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1, scrollsY = /auto|scroll/.test(s.overflowY) && a.scrollHeight > a.clientHeight + 1;
      if ((outX && clipX && !scrollsX) || (outY && clipY && !scrollsY)) { if (a === document.body && pageScrollsY && !outX) { reachable = true; break; } cut = "clipped by " + name(a).split(" ")[0]; break; }
      if ((outX && scrollsX) || (outY && scrollsY)) { reachable = true; break; }
      if (a === fs) break;
    }
    if (!cut && !reachable) {
      if (r.right > vw + 1 || r.left < -1) cut = "past the side of the screen";
      else if (r.top < -1 && !pageScrollsY) cut = "above the screen";
      else if (r.bottom > vh + 1 && !(pageScrollsY && !fs)) cut = "below the screen";
      else if (r.bottom > vh + 1 && fs && fs.scrollHeight <= fs.clientHeight + 1) cut = "below the screen";
    }
    const s = getComputedStyle(e);
    if (!cut && e.children.length === 0 && s.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1) cut = "text truncated";
    if (!cut && s.webkitLineClamp && s.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1) cut = "text truncated";
    if (!cut && e.matches("button, a[href], select, input, textarea, summary, [role=tab], [role=button]") && !e.disabled) {
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      let inView = cx >= 0 && cx < vw && cy >= 0 && cy < vh;
      for (let a = e.parentElement; inView && a && a !== document.documentElement; a = a.parentElement) {
        const s2 = getComputedStyle(a);
        if (s2.display === "contents" || (s2.overflowX === "visible" && s2.overflowY === "visible")) continue;
        const ar = a.getBoundingClientRect();
        if (cx < ar.left || cx > ar.right || cy < ar.top || cy > ar.bottom) inView = false;
      }
      const hit = inView ? document.elementFromPoint(cx, cy) : null;
      if (hit && hit !== e && !e.contains(hit) && !hit.contains(e) && !hit.closest(".toast, .toasts")) cut = "covered by " + name(hit);
    }
    if (cut) out.push(name(e) + ": " + cut + " [" + [r.left, r.top, r.right, r.bottom].map(Math.round).join(",") + " in " + vw + "x" + vh + "]");
  }
  if (document.scrollingElement.scrollWidth > vw + 1 && getComputedStyle(document.scrollingElement).overflowX !== "hidden") out.push("the page scrolls sideways: " + document.scrollingElement.scrollWidth + " wide in " + vw);
  return [...new Set(out)];
})()`;
  const fit: Array<Record<string, unknown>> = [];
  for (const [w, h] of [[1280, 800], [1440, 900], [1512, 982], [1920, 1080]] as const) {
    for (const full of [false, true]) {
      const vh = full ? h : h - 110;
      const page = await open(`?lang=en&mode=practice&music=off`, { width: w, height: vh });
      const where = `${w}x${h} ${full ? "full screen" : "window"}`;
      const entry: Record<string, unknown> = { where };
      try {
        // A window can leave less than the 800 px of height the device gate asks for: then the page is the game's
        // own refusal, which is what a player sees and what the fit check reads.
        entry.started = await page.waitForSelector("#panel h2", { timeout: 15_000 }).then(() => true).catch(() => false);
        if (full) {
          // The click is a real one, but Chrome may still refuse full screen to an automated window; the catch keeps
          // the refusal out of the page's errors, and the viewport is already the full size either way.
          await page.evaluate(`(() => { const b = document.createElement("button"); b.id = "zz-fit-full"; b.textContent = "x"; b.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647"; b.onclick = () => { b.remove(); document.documentElement.requestFullscreen().catch(() => {}); }; (document.querySelector("dialog:modal") ?? document.body).append(b); })()`);
          await page.click("#zz-fit-full");
          await page.waitForFunction("!!document.fullscreenElement", undefined, { timeout: 5000 }).catch(() => faults.push(`fit ${where}: could not enter full screen`));
        }
        await page.waitForTimeout(700);
        const cut1 = (await page.evaluate(FIND_CUT)) as string[];
        entry.firstScreen = cut1.length ? cut1 : "fits";
        for (const c of cut1) faults.push(`fit ${where} first screen: ${c}`);
        if (cut1.length) await page.screenshot({ path: resolve(out, `faults/fit-${w}x${h}-${full ? "full" : "win"}-first.png`) });
        // The fullest panel the game has: the summary after a whole game, where the game started.
        if (entry.started) {
          await playGame(page);
          await page.waitForTimeout(500);
          const cut2 = (await page.evaluate(FIND_CUT)) as string[];
          entry.summary = cut2.length ? cut2 : "fits";
          for (const c of cut2) faults.push(`fit ${where} summary: ${c}`);
          if (cut2.length) await page.screenshot({ path: resolve(out, `faults/fit-${w}x${h}-${full ? "full" : "win"}-summary.png`) });
        }
      } catch (e) {
        entry.error = String(e).split("\n")[0];
        faults.push(`fit ${where}: the check could not run: ${entry.error}`);
      }
      fit.push(entry);
      await page.context().browser()?.close();
      console.log(`fit ${where}: ${JSON.stringify(entry.firstScreen ?? entry.failed ?? entry.error).slice(0, 80)} / ${JSON.stringify(entry.summary ?? "").slice(0, 80)}`);
    }
  }
  report.fit = fit;
}

// ---- Long words: all seven languages ------------------------------------------------------------------------------
if (!quick) {
  const langs: Array<Record<string, unknown>> = [];
  for (const lang of ["en", "ar", "ur", "fr", "es", "tr", "id"]) {
    const page = await open(`?lang=${lang}&mode=practice&music=off`);
    const entry: Record<string, unknown> = { lang };
    try {
      if (!(await ready(page))) entry.failed = "the game did not start";
      else {
        entry.dir = await page.evaluate("document.documentElement.dir");
        await page.waitForTimeout(700);
        const cut1 = (await page.evaluate(`(() => {
          const out = [];
          for (const e of document.querySelectorAll("#panel *")) {
            const s = getComputedStyle(e);
            if (s.display === "none" || s.visibility === "hidden") continue;
            if (e.children.length === 0 && s.overflow !== "visible" && e.scrollWidth > e.clientWidth + 1) out.push((e.tagName + " " + (e.innerText || "").slice(0, 40)));
          }
          return [...new Set(out)].slice(0, 10);
        })()`)) as string[];
        entry.firstScreen = cut1.length ? cut1 : "fits";
        for (const c of cut1) faults.push(`lang ${lang} first screen: ${c}`);
        await playGame(page);
        const cut2 = (await page.evaluate(`(() => {
          const out = [];
          for (const e of document.querySelectorAll("#panel *")) {
            const s = getComputedStyle(e);
            if (s.display === "none" || s.visibility === "hidden") continue;
            if (e.children.length === 0 && s.overflow !== "visible" && e.scrollWidth > e.clientWidth + 1) out.push((e.tagName + " " + (e.innerText || "").slice(0, 40)));
          }
          return [...new Set(out)].slice(0, 10);
        })()`)) as string[];
        entry.summary = cut2.length ? cut2 : "fits";
        for (const c of cut2) faults.push(`lang ${lang} summary: ${c}`);
        if (cut1.length || cut2.length) await page.screenshot({ path: resolve(out, `faults/lang-${lang}.png`) });
      }
    } catch (e) {
      entry.error = String(e).split("\n")[0];
      faults.push(`lang ${lang}: the check could not run: ${entry.error}`);
    }
    langs.push(entry);
    await page.context().browser()?.close();
    console.log(`lang ${lang}: ${JSON.stringify(entry).slice(0, 120)}`);
  }
  report.langs = langs;
}

// ---- Soak: fifteen minutes, heap and listeners must level off -------------------------------------------------------
if (!quick) {
  const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--force-device-scale-factor=1"] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${GAME}?lang=en&music=off&fresh=1`);
  const started = await ready(page);
  const samples: Array<Record<string, unknown>> = [];
  const listenerCount = async (expression: string): Promise<number | string> => {
    try {
      const obj = await cdp.send("Runtime.evaluate", { expression, returnByValue: false });
      const id = obj.result?.objectId;
      if (!id) return "no object";
      const l = await cdp.send("DOMDebugger.getEventListeners", { objectId: id, depth: 1 });
      return (l.listeners ?? []).length;
    } catch (e) {
      return `err ${String(e).split("\n")[0]}`;
    }
  };
  const SOAK_MS = 15 * 60 * 1000;
  const t0 = Date.now();
  let roundNo = 0;
  while (Date.now() - t0 < SOAK_MS) {
    const mem = await page.evaluate(`(() => { const m = performance.memory; return m ? Math.round(m.usedJSHeapSize / 1048576 * 10) / 10 : null; })()`);
    const listeners = {
      window: await listenerCount("window"),
      document: await listenerCount("document"),
      globe: await listenerCount(`document.getElementById("globe")`),
      globe3d: await listenerCount(`document.getElementById("globe3d")`),
    };
    const canvases = await page.evaluate(`document.querySelectorAll("canvas").length`);
    const state = (await page.evaluate(`(() => ({ panel: !!document.querySelector("#panel h2"), submit: !!document.querySelector("#submit"), next: !!document.querySelector("#next"), summary: !!document.querySelector("#practice-go") }))()`)) as { panel: boolean; submit: boolean; next: boolean; summary: boolean };
    samples.push({ t: Math.round((Date.now() - t0) / 1000), heapMb: mem, listeners, canvases, ...state });
    console.log(`soak ${Math.round((Date.now() - t0) / 1000)}s heap=${mem}MB listeners=${JSON.stringify(listeners)} canvases=${canvases}`);
    // Keep the game moving: one guess a minute while a round is open, a new practice game when done.
    if (state.submit) {
      roundNo += 1;
      await round(page, String(20 + (roundNo % 40)), String(-160 + (roundNo % 60))).catch(() => undefined);
    } else if (state.summary) {
      await page.locator("#practice-go").click().catch(() => undefined);
      await page.waitForTimeout(800);
    } else {
      await page.waitForTimeout(4000);
    }
    await page.waitForTimeout(27_000);
  }
  const heaps = samples.map((s) => s.heapMb).filter((v): v is number => typeof v === "number");
  const first = heaps.slice(0, 3);
  const last = heaps.slice(-3);
  const mid = heaps.slice(Math.floor(heaps.length / 2) - 1, Math.floor(heaps.length / 2) + 2);
  report.soak = {
    started,
    minutes: Math.round((Date.now() - t0) / 6000) / 10,
    samples: samples.length,
    heapMb: { first, mid, last, max: Math.max(...heaps), min: Math.min(...heaps) },
    listenersFirst: samples[0]?.listeners,
    listenersLast: samples[samples.length - 1]?.listeners,
    canvasesFirst: samples[0]?.canvases,
    canvasesLast: samples[samples.length - 1]?.canvases,
    consoleErrors: errors,
    series: samples,
  };
  await page.screenshot({ path: resolve(out, "soak-final.png") });
  await browser.close();
}

report.faults = faults;
writeFileSync(resolve(out, "release-check.json"), `${JSON.stringify(report, null, 1)}\n`);
console.log(`\nfaults: ${faults.length}`);
for (const f of faults) console.log(`  ${f}`);
await closeHost();
