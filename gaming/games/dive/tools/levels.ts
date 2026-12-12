// What each graphics level draws, costs and fetches on this machine; and what "Auto" does, as it happens.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/levels.ts <out dir> [--levels extreme,ultra,high,balanced,low]
//       [--w 1920] [--h 1080] [--dsf 1] [--stand 15] [--auto 90] [--card]
//
// For every level named (the page opened with ?q=<level>, in a browser that has kept nothing): how long the page
// took to show the sea and what it fetched to do so (so that a lighter level can be seen to fetch no finer copy of
// a photograph than its own); the same five viewpoints photographed at the same moment of sea time, so the levels
// can be laid side by side; what is in the sea to be drawn at each, counted by what it is; and the frames of
// `--stand` seconds standing before the court.
//
// --auto N then opens the page as a visitor has it (no level in the address) on a device remembered as having held
// Ultra, so that Auto starts it at Extreme, stands before the court for N seconds and writes down, second by
// second, what the governor did. --card photographs the card of graphics settings, in English and in Arabic.
//
// The pictures are the page's own, in real Chrome on this machine's GPU. The numbers are this machine's, with
// whatever else it was doing (the load is written down); they are not a claim about any other device.
import { mkdirSync, writeFileSync } from "node:fs";
import { cpus, loadavg, totalmem } from "node:os";
import { resolve } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import { serveWorkspace } from "../../../tools/serve";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : fallback;
};
const outArg = args[0];
if (!outArg || outArg.startsWith("--")) throw new Error("usage: levels.ts <out dir> [--levels a,b] [--w px] [--h px] [--dsf n] [--stand seconds] [--auto seconds] [--card]");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const w = Number(opt("w", "1920"));
const h = Number(opt("h", "1080"));
const dsf = Number(opt("dsf", "1"));
const stand = Number(opt("stand", "15"));
const auto = Number(opt("auto", "0"));
const levels = opt("levels", "extreme,ultra,high,balanced,low").split(",").filter((l) => ["extreme", "ultra", "high", "balanced", "low"].includes(l));
const T = 12;
const deg = Math.PI / 180;

/** The viewpoints: places of the review route (tools/route.ts), each looking at what is judged there. */
const VIEWS: Record<string, { at: [number, number, number]; look: [number, number, number] }> = {
  "1-reef-from-the-descent": { at: [11.2, -9.7, 467.5], look: [0.4, -8.5, 444] },
  "2-passage": { at: [-1.5, -9.2, 436], look: [-2.6, -9.2, 424] },
  "3-court": { at: [7.9, -7.6, 391], look: [7.9, -6.9, 383.5] },
  "4-coral-at-arms-length": { at: [-0.6, -9.0, 443], look: [-2.4, -9.4, 441.2] },
  "5-court-from-above": { at: [7.9, -3, 398], look: [7.9, -9.85, 378] },
};
const poseOf = (v: { at: [number, number, number]; look: [number, number, number] }) => {
  const dx = v.look[0] - v.at[0];
  const dy = v.look[1] - v.at[1];
  const dz = v.look[2] - v.at[2];
  // (yaw 0 looks north, −z; positive turns toward east)
  return { x: v.at[0], y: v.at[1], z: v.at[2], yaw: Math.atan2(dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
};

type Hook = { ready?: boolean; error?: string; setPose(p: unknown): Promise<void> | void; freeze(t: number | null): void; info(): Record<string, unknown>; census(): unknown; pace(reset?: boolean): unknown; graphics(): Record<string, unknown> };
const served = await serveWorkspace();
const launch = (): Promise<Browser> =>
  chromium.launch({ channel: "chrome", headless: false, args: [`--window-size=${w},${h + 90}`, "--window-position=0,0", `--force-device-scale-factor=${dsf}`, "--enable-unsafe-webgpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
const ready = async (page: Page): Promise<string> => {
  try {
    await page.waitForFunction(() => { const d = (window as unknown as { __DV__?: { ready?: boolean; error?: string } }).__DV__; return d?.ready || d?.error; }, undefined, { timeout: 180000 });
    return (await page.evaluate(() => (window as unknown as { __DV__?: { error?: string } }).__DV__?.error)) ?? "";
  } catch (e) {
    return String(e);
  }
};
const kind = (url: string): string => {
  const u = new URL(url);
  if (/\/media\//.test(u.pathname)) return "photographs and scans";
  if (/\/data\//.test(u.pathname) || u.pathname.endsWith(".json")) return "the compiled ocean";
  return "the page and its code";
};

const report: Record<string, unknown> = {
  taken: new Date().toISOString(),
  machine: { cpu: cpus()[0]?.model, threads: cpus().length, memoryGB: Math.round(totalmem() / 2 ** 30), loadBefore: loadavg().map((n) => Math.round(n * 10) / 10) },
  window: { css: [w, h], devicePixelsPerCssPixel: dsf },
  note: "Served by the development server (unbundled code): the bytes of 'the page and its code' are not a release's. The photographs and scans are the files a release serves.",
  levels: {} as Record<string, unknown>,
};

for (const level of levels) {
  const browser = await launch();
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf })).newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  const fetched: { url: string; kind: string; bytes: number }[] = [];
  page.on("requestfinished", (req) => {
    void req.sizes().then((s) => fetched.push({ url: req.url(), kind: kind(req.url()), bytes: s.responseBodySize })).catch(() => {});
  });
  const t0 = Date.now();
  await page.goto(`${served.base}/games/dive/index.html?q=${level}&t=${T}&hud=off`);
  const failed = await ready(page);
  const startSeconds = (Date.now() - t0) / 1000;
  if (failed) {
    (report.levels as Record<string, unknown>)[level] = { failed, errors };
    await page.screenshot({ path: resolve(out, `${level}-failure.png`) }).catch(() => {});
    await browser.close();
    continue;
  }
  await page.waitForTimeout(500);
  const bytes: Record<string, { files: number; MB: number }> = {};
  for (const f of fetched) {
    const row = (bytes[f.kind] ??= { files: 0, MB: 0 });
    row.files++;
    row.MB += f.bytes / 1048576;
  }
  for (const k of Object.keys(bytes)) bytes[k]!.MB = Math.round(bytes[k]!.MB * 10) / 10;
  const media = fetched.filter((f) => f.kind === "photographs and scans");
  // (a photograph is kept in two copies: "x.webp", 2,048 pixels across, and "x.1k.webp", 1,024; a shape in up to
  // four, ".lod0.glb" the finest)
  const sum = (test: (path: string) => boolean): { files: number; MB: number } => {
    const some = media.filter((f) => test(new URL(f.url).pathname));
    return { files: some.length, MB: Math.round(some.reduce((a, f) => a + f.bytes, 0) / 104857.6) / 10 };
  };
  const copies = {
    "photographs at 2,048": sum((p) => p.endsWith(".webp") && !p.endsWith(".1k.webp")),
    "photographs at 1,024": sum((p) => p.endsWith(".1k.webp")),
    "shapes, finest (lod0)": sum((p) => p.endsWith(".lod0.glb")),
    "shapes, lod1": sum((p) => p.endsWith(".lod1.glb")),
    "shapes, lod2": sum((p) => p.endsWith(".lod2.glb")),
    "shapes, lod3": sum((p) => p.endsWith(".lod3.glb")),
    "other shapes and files": sum((p) => !p.endsWith(".webp") && !/\.lod\d\.glb$/.test(p)),
  };
  const views: Record<string, unknown> = {};
  for (const [name, v] of Object.entries(VIEWS)) {
    await page.evaluate(([p, time]) => { const d = (window as unknown as { __DV__: Hook }).__DV__; d.freeze(time as number); return d.setPose(p); }, [poseOf(v), T] as const);
    await page.waitForTimeout(1200);
    await page.locator("#sea").screenshot({ path: resolve(out, `${level}-${name}.png`) });
    const info = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
    views[name] = { trianglesDrawn: info.triangles, drawCalls: info.drawCalls, pixelRatio: info.pixelRatio, size: info.size };
  }
  // what stands in the sea before the court, counted by what it is; then the frames of a stand there, the sea moving
  await page.evaluate(([p, time]) => { const d = (window as unknown as { __DV__: Hook }).__DV__; d.freeze(time as number); return d.setPose(p); }, [poseOf(VIEWS["3-court"]!), T] as const);
  await page.waitForTimeout(800);
  const census = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.census());
  // (what stands within 40 m, nearer than the least reach of any level: the same at every level if the levels hold one reef)
  const planted = await page.evaluate(() => (window as unknown as { __DV__: { planted(r: number): unknown } }).__DV__.planted(40));
  const info = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
  await page.evaluate(() => { const d = (window as unknown as { __DV__: Hook }).__DV__; d.freeze(null); });
  await page.waitForTimeout(2500);
  await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.pace(true));
  await page.waitForTimeout(stand * 1000);
  const pace = (await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.pace())) as Record<string, unknown>;
  const heap = await page.evaluate(() => (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0);
  (report.levels as Record<string, unknown>)[level] = {
    secondsToTheFirstPicture: Math.round(startSeconds * 10) / 10,
    fetched: bytes,
    photographsAndScans: { files: media.length, MB: Math.round(media.reduce((a, f) => a + f.bytes, 0) / 104857.6) / 10, copies, list: media.map((f) => `${new URL(f.url).pathname.split("/media/")[1] ?? f.url} ${(f.bytes / 1048576).toFixed(2)} MB`).sort() },
    backend: info.backend,
    pixelRatio: info.pixelRatio,
    views,
    standingBeforeTheCourt: { seconds: stand, framesPerSecond: pace.framesPerSecond, medianMs: pace.medianMs, p95Ms: pace.p95Ms, p99Ms: pace.p99Ms, worstMs: pace.worstMs, over33Ms: pace.over33Ms, over100Ms: pace.over100Ms, work: pace.work },
    inTheSeaBeforeTheCourt: census,
    plantedWithin40m: planted,
    heapMB: Math.round(heap / 1048576),
    reef: { rocks: (info.reef as Record<string, unknown>).rocks, corals: (info.reef as Record<string, unknown>).corals, crust: (info.reef as Record<string, unknown>).crust },
    errors,
  };
  console.log(`${level}: ${startSeconds.toFixed(1)} s to the first picture, ${pace.framesPerSecond} frames a second standing, p99 ${pace.p99Ms} ms`);
  await browser.close();
}

// ---- Auto, as it happens
if (auto > 0) {
  const traces: Record<string, unknown> = {};
  const cases: { name: string; device: unknown; settings: unknown; says: string }[] = [
    { name: "auto-from-extreme", device: { held: "ultra" }, settings: null, says: "Auto on a device remembered as having held Ultra: started at Extreme, held to sixty frames a second" },
    { name: "auto-held-to-the-screen", device: {}, settings: { level: "auto", rate: 0 }, says: "Auto on a first visit (started at High), asked to hold as many frames as the screen shows" },
  ];
  for (const c of cases) {
    const browser = await launch();
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
    await context.addInitScript(([device, settings]) => {
      if (!sessionStorage.getItem("levels.set")) {
        sessionStorage.setItem("levels.set", "1");
        localStorage.setItem("dive.graphics.device", JSON.stringify(device));
        if (settings) localStorage.setItem("dive.graphics", JSON.stringify(settings));
      }
    }, [c.device, c.settings] as const);
    const page = await context.newPage();
    const p = poseOf(VIEWS["3-court"]!);
    await page.goto(`${served.base}/games/dive/index.html?help=off&diag&x=${p.x}&y=${p.y}&z=${p.z}&yaw=${p.yaw / deg}&pitch=${p.pitch / deg}`);
    const failed = await ready(page);
    if (failed) { traces[c.name] = { failed }; await browser.close(); continue; }
    const seconds: unknown[] = [];
    for (let s = 0; s < auto; s++) {
      await page.waitForTimeout(1000);
      const g = (await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.graphics())) as { level: string; why: string; levers: unknown; governor: { rung: number; lastSecondMeanMs: number; targetMs: number; screenMs: number; onTrial: boolean; advice: string | null } | null };
      seconds.push({ s: s + 1, level: g.level, rung: g.governor?.rung, meanMs: g.governor?.lastSecondMeanMs, heldToMs: g.governor?.targetMs, screenMs: g.governor?.screenMs, onTrial: g.governor?.onTrial, levers: g.levers, advice: g.governor?.advice });
      if (s === 5 || s === auto - 1) await page.screenshot({ path: resolve(out, `${c.name}-at-${s + 1}s.png`) });
    }
    const end = (await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.graphics())) as Record<string, unknown>;
    const info = await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.info());
    traces[c.name] = { says: c.says, startedAt: end.level, why: end.why, moves: end.moves, advice: (end.governor as { advice: string | null } | null)?.advice ?? null, atTheEnd: { levers: end.levers, pixelRatio: info.pixelRatio, triangles: info.triangles }, noticeShown: await page.locator(".gfx-notice").isVisible().catch(() => false), noticeText: await page.locator(".gfx-notice span").first().textContent().catch(() => null), secondBySecond: seconds };
    console.log(`${c.name}: started at ${String(end.level)}, ${(end.moves as unknown[]).length} moves`);
    await browser.close();
  }
  report.auto = traces;
}

// ---- the card of graphics settings, as a visitor has it; a change of level keeping the diver's place; safe recovery
if (args.includes("--card")) {
  type G = { chosen: string; level: string; why: string; levers: unknown };
  const graphicsOf = (page: Page): Promise<G> => page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.graphics()) as Promise<G>;
  const placeOf = (page: Page): Promise<number[]> => page.evaluate(() => { const p = (window as unknown as { __DV__: { info(): { pose: { x: number; y: number; z: number } } } }).__DV__.info().pose; return [p.x, p.y, p.z].map((n) => Math.round(n * 10) / 10); });
  {
    // a visitor before the court chooses Balanced and applies it: the sea is built again, and they are where they were
    const browser = await launch();
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })).newPage();
    const p = poseOf(VIEWS["3-court"]!);
    await page.goto(`${served.base}/games/dive/index.html?help=off&x=${p.x}&y=${p.y}&z=${p.z}&yaw=${p.yaw / deg}&pitch=${p.pitch / deg}`);
    const out1: Record<string, unknown> = { failed: await ready(page) };
    if (!out1.failed) {
      // (swum a little way first, so that the place kept is the place reached and not the place named in the address)
      await page.locator("#sea").click({ position: { x: 300, y: 500 } });
      await page.keyboard.down("KeyW");
      await page.waitForTimeout(2500);
      await page.keyboard.up("KeyW");
      await page.waitForTimeout(400);
      out1.before = { graphics: await graphicsOf(page), place: await placeOf(page) };
      await page.locator(".hud-gfx").click();
      await page.locator("#gfx-level").selectOption("balanced");
      await page.locator(".gfx-apply").click();
      await page.waitForFunction(() => !(window as unknown as { __DV__?: { ready?: boolean } }).__DV__?.ready, undefined, { timeout: 20000 }).catch(() => {});
      // the address still names the first place: the place kept must win over nothing, so the address is cleared of it
      out1.failedAfter = await ready(page);
      out1.after = { graphics: await graphicsOf(page), place: await placeOf(page), kept: await page.evaluate(() => localStorage.getItem("dive.graphics")), address: page.url().replace(served.base, "") };
      await page.screenshot({ path: resolve(out, "applied-balanced.png") });
    }
    (report as Record<string, unknown>)["apply-keeps-the-place"] = out1;
    await browser.close();
  }
  {
    // two starts that never reached a steady picture, at a level the visitor chose: the page begins at its lightest, and says so
    const browser = await launch();
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    await context.addInitScript(() => {
      if (!sessionStorage.getItem("levels.set")) {
        sessionStorage.setItem("levels.set", "1");
        localStorage.setItem("dive.graphics", JSON.stringify({ level: "ultra" }));
        localStorage.setItem("dive.graphics.device", JSON.stringify({ unfinished: 2, unfinishedAt: "ultra" }));
      }
    });
    const page = await context.newPage();
    const p = poseOf(VIEWS["3-court"]!);
    await page.goto(`${served.base}/games/dive/index.html?help=off&x=${p.x}&y=${p.y}&z=${p.z}&yaw=${p.yaw / deg}&pitch=${p.pitch / deg}`);
    const out2: Record<string, unknown> = { failed: await ready(page) };
    if (!out2.failed) {
      await page.waitForTimeout(800);
      out2.graphics = await graphicsOf(page);
      out2.notice = await page.locator(".gfx-notice span").first().textContent().catch(() => null);
      out2.buttons = await page.locator(".gfx-notice button").allTextContents();
      await page.screenshot({ path: resolve(out, "recovery.png") });
      await page.waitForTimeout(4000);
      out2.rememberedOnceSteady = await page.evaluate(() => localStorage.getItem("dive.graphics.device"));
      await page.locator(".gfx-notice button").first().click();
      await page.waitForFunction(() => !(window as unknown as { __DV__?: { ready?: boolean } }).__DV__?.ready, undefined, { timeout: 20000 }).catch(() => {});
      out2.failedAfter = await ready(page);
      out2.afterUseMySetting = await graphicsOf(page);
    }
    (report as Record<string, unknown>)["safe-recovery"] = out2;
    await browser.close();
  }
  for (const lang of ["en", "ar"]) {
    const browser = await launch();
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 })).newPage();
    const p = poseOf(VIEWS["3-court"]!);
    await page.goto(`${served.base}/games/dive/index.html?help=off&lang=${lang}&t=${T}&x=${p.x}&y=${p.y}&z=${p.z}&yaw=${p.yaw / deg}&pitch=${p.pitch / deg}`);
    if (!(await ready(page))) {
      await page.locator(".hud-gfx").click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: resolve(out, `card-${lang}.png`) });
      // the card is worked by the keyboard alone: a level is chosen in the list and "apply" appears
      await page.locator("#gfx-level").selectOption("extreme");
      await page.locator("#gfx-scale").selectOption("0.75");
      await page.waitForTimeout(400);
      await page.screenshot({ path: resolve(out, `card-${lang}-changed.png`) });
      (report as Record<string, unknown>)[`card-${lang}`] = { applyShown: await page.locator(".gfx-apply").isVisible(), kept: await page.evaluate(() => localStorage.getItem("dive.graphics")), graphics: await page.evaluate(() => (window as unknown as { __DV__: Hook }).__DV__.graphics()) };
    }
    await browser.close();
  }
}

{
  // one reef at every level: the same rocks and colonies in the same places
  const sums = Object.entries(report.levels as Record<string, { plantedWithin40m?: { rocks: number; colonies: number; sum: string } }>).filter(([, v]) => v.plantedWithin40m).map(([k, v]) => [k, v.plantedWithin40m!] as const);
  if (sums.length > 1) report.oneReefAtEveryLevel = { same: sums.every(([, p]) => p.sum === sums[0]![1].sum && p.rocks === sums[0]![1].rocks && p.colonies === sums[0]![1].colonies), levels: Object.fromEntries(sums) };
}
(report.machine as Record<string, unknown>).loadAfter = loadavg().map((n) => Math.round(n * 10) / 10);
writeFileSync(resolve(out, "levels.json"), JSON.stringify(report, null, 1));
await served.close();
console.log(`written: ${resolve(out, "levels.json")}`);
