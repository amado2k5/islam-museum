// Captures the real pages of the graph service for the film, frame by frame, into assets/footage/.
//
//   node marketing/neo4j-film/scripts/capture.mjs [--site http://localhost:4371] [--only v3d,whole,...]
//
// Run from the repository root (it uses the repository's Playwright). The pages are opened in their dark theme at
// 1920 x 1080. A scene that moves is captured under a controlled clock (Playwright's page.clock), one photograph per
// film frame, so the motion is even however slow the machine is; the photographs become an H.264 file. A still scene
// is one photograph at twice the size. Nothing is drawn onto the page: what is captured is what the page shows.
// Every capture also writes the boxes of the things the film points at (the drawing, a button, a field) to
// assets/footage/boxes.json, in film pixels at scale 1.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/");
const { chromium } = require("playwright");

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const SITE = arg("site", "http://localhost:4371").replace(/\/+$/, ""), ONLY = arg("only", "").split(",").filter(Boolean);
const OUT = join(HERE, "assets", "footage"); mkdirSync(OUT, { recursive: true });
const VIEW = { width: 1920, height: 1080 }, FPS = 30, TOP = 110; // the view's own block starts 110 px under the top edge
const boxesPath = join(OUT, "boxes.json"), boxes = existsSync(boxesPath) ? JSON.parse(readFileSync(boxesPath, "utf8")) : {};

const ready = (page) => page.waitForFunction(() => {
  const wb = document.querySelector("[data-workbench]"), gv = document.querySelector("[data-graph-view]"), root = wb ?? gv;
  const status = document.querySelector(wb ? "[data-wb-status]" : "[data-gv-status]")?.textContent ?? "";
  return root && !root.hidden && !root.classList.contains("is-busy") && /\d/.test(status);
}, null, { timeout: 90000 });
const frameIt = async (page, sel, top = TOP) => { await page.evaluate(([s, t]) => { const el = document.querySelector(s); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - t, behavior: "instant" }); }, [sel, top]); await page.waitForTimeout(400); };
const measure = (page, map) => page.evaluate((m) => Object.fromEntries(Object.entries(m).map(([k, sel]) => { const el = document.querySelector(sel); if (!el) return [k, null]; const b = el.getBoundingClientRect(); return [k, [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]]; })), map);
// Frames the view's block and measures it, and does not go on until the block sits where it was put: a page that is
// still settling its scroll gives a recording whose first frames (and whose boxes) are of another framing.
const settle = async (page, sel, map) => {
  for (let i = 0; i < 4; i++) {
    await frameIt(page, sel);
    const b = await measure(page, map);
    if (b.root && Math.abs(b.root[1] - TOP) <= 2) return b;
    await page.waitForTimeout(1500);
  }
  throw new Error(`the page did not settle with ${sel} at ${TOP} px from the top`);
};
const status = (page) => page.evaluate(() => (document.querySelector("[data-wb-status]") ?? document.querySelector("[data-gv-status]"))?.textContent?.trim() ?? "");

async function open(browser, path, scale, view = VIEW) {
  const page = await (await browser.newContext({ viewport: view, deviceScaleFactor: scale, colorScheme: "dark", reducedMotion: "no-preference" })).newPage();
  await page.goto(SITE + path, { waitUntil: "load" }); await ready(page);
  return page;
}
function encode(id, n) {
  const dir = join(OUT, `${id}-frames`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", join(dir, "f%04d.jpg"), "-vf", "scale=3072:1728:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "13", "-g", "15", "-movflags", "+faststart", join(OUT, `${id}.mp4`)]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`${id}: ${n} frames, ${(n / FPS).toFixed(2)} s`);
}

const SCENES = {
  // The 3D view: the cloud is brought nearer with the wheel, then "Turn slowly" is pressed and it turns.
  async v3d(browser) {
    const page = await open(browser, "/en/graph/views/3d/", 1.6);
    await page.waitForTimeout(7000);
    const b = await settle(page, "[data-graph-view]", { stage: "[data-gv-stage]", spin: "[data-gv-spin]", root: "[data-graph-view]" });
    await page.mouse.move(b.stage[0] + b.stage[2] / 2, b.stage[1] + b.stage[3] / 2);
    for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, -120); await page.waitForTimeout(250); }
    await page.waitForTimeout(1200); await page.mouse.move(40, 1040);
    const dir = join(OUT, "v3d-frames"); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
    await page.clock.install();
    const LEAD = 24, N = 240, STEP = 14; // 14 ms of the page's time per film frame: the turn at a little under half speed
    for (let i = 0; i < N; i++) {
      if (i === LEAD) await page.click("[data-gv-spin]", { noWaitAfter: true });
      await page.clock.runFor(STEP);
      await page.screenshot({ path: join(dir, `f${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 93 });
    }
    boxes.v3d = { ...b, click: LEAD / FPS, seconds: N / FPS, status: await status(page) };
    await page.close(); encode("v3d", N);
  },
  // The whole graph: "Baghdad" is typed into "Find on the map" and the map flies to it.
  async whole(browser) {
    const page = await open(browser, "/en/graph/views/galaxy/", 1.6);
    await page.waitForTimeout(9000);
    const b = await settle(page, "[data-graph-view]", { stage: "[data-gv-stage]", find: "[data-gv-find]", root: "[data-graph-view]" });
    const dir = join(OUT, "whole-frames"); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
    await page.clock.install();
    let n = 0; const shot = async (ms = 1000 / FPS) => { await page.clock.runFor(ms); await page.screenshot({ path: join(dir, `f${String(n++).padStart(4, "0")}.jpg`), type: "jpeg", quality: 93 }); };
    for (let i = 0; i < 30; i++) await shot();
    await page.click("[data-gv-find]", { noWaitAfter: true }); const typeAt = n / FPS;
    for (const ch of "Baghdad") { await page.keyboard.type(ch); await shot(); await shot(); await shot(); }
    for (let i = 0; i < 6; i++) await shot();
    await page.keyboard.press("Enter"); const flyAt = n / FPS;
    for (let i = 0; i < 150; i++) await shot();
    boxes.whole = { ...b, type: typeAt, fly: flyAt, seconds: n / FPS, status: await status(page) };
    await page.close(); encode("whole", n);
    // The scene holds the recording's first frame before the recording starts (compositions/whole.html).
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(OUT, "whole.mp4"), "-frames:v", "1", join(OUT, "whole-first.png")]);
  },
  // Stills, at twice the size, each framed on the view's own block.
  async stills(browser) {
    const LIST = [
      ["years", "/en/graph/views/timeline/", "[data-graph-view]", { stage: "[data-gv-stage]", root: "[data-graph-view]" }],
      ["grid", "/en/graph/views/matrix/", "[data-graph-view]", { stage: "[data-gv-stage]", root: "[data-graph-view]" }],
      ["shape", "/en/graph/views/shape/", "[data-graph-view]", { stage: "[data-gv-stage]", root: "[data-graph-view]" }],
      ["chain", "/en/graph/workbench/?mode=trace&from=person/malik-ibn-anas&to=person/ahmad-ibn-hanbal&pm=scholarly_chain&view=chain", "[data-workbench]", { root: "[data-workbench]", form: "[data-wb-form]", canvas: "[data-wb-canvas]", panel: "[data-wb-inspector]" }],
      ["positions", "/en/graph/workbench/?mode=viewpoints&topic=concept/adalat-al-sahaba", "[data-workbench]", { root: "[data-workbench]", form: "[data-wb-form]", canvas: "[data-wb-canvas]", panel: "[data-wb-inspector]" }],
      ["arabic", "/ar/graph/workbench/", "[data-workbench]", { root: "[data-workbench]" }],
    ];
    for (const [id, path, sel, map] of LIST) {
      if (ONLY.length && !ONLY.includes(id) && !ONLY.includes("stills")) continue;
      const page = await open(browser, path, 2, { width: 1920, height: 2000 });
      await page.waitForTimeout(3500); await frameIt(page, sel);
      await page.waitForTimeout(500);
      if (id === "positions") {
        // The first recorded position (the Sunni one) is chosen, so the reading panel shows it with its sources and the
        // page's own line that the museum gives no verdict. The point is where the workbench's layout puts that record.
        const c = (await measure(page, { canvas: "[data-wb-canvas]" })).canvas;
        await page.waitForTimeout(2500);
        const read = () => page.evaluate(() => document.querySelector("[data-wb-inspector]")?.innerText ?? "");
        const tries = [[445, 305]]; for (let y = 120; y <= 520; y += 36) for (let x = 60; x <= 540; x += 36) tries.push([x, y]);
        let panel = "";
        for (const [x, y] of tries) { await page.mouse.click(c[0] + x, c[1] + y); await page.waitForTimeout(350); panel = await read(); if (/Tradition: sunni/i.test(panel)) { boxes.positionsClick = [c[0] + x, c[1] + y]; break; } }
        await page.mouse.move(40, 40); await page.waitForTimeout(500);
        if (!/Tradition: sunni/i.test(panel) || !/gives no verdict/i.test(panel)) throw new Error("the positions scene did not open the Sunni position: " + panel.slice(0, 120));
      }
      const lines = await page.evaluate(() => {
        // the boxes of single lines the film points at: the chain's steps, and the no-verdict line
        const out = {}, box = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
        const bench = document.querySelector("[data-workbench]"); if (!bench) return out; // a view's page has no such lines
        const walk = document.createTreeWalker(bench, NodeFilter.SHOW_ELEMENT);
        for (let el = walk.nextNode(); el; el = walk.nextNode()) {
          const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
          if (/gives no verdict/i.test(own)) out.verdict = box(el);
          if (/^\d+ steps?$/i.test(own)) { out.steps = box(el); out.stepsList = box(el.parentElement); }
          if (/^Step \d+$/i.test(own)) (out.step ??= []).push(box(el.parentElement));
        }
        return out;
      });
      boxes[id] = { ...(await measure(page, map)), ...lines, status: await status(page) };
      await page.screenshot({ path: join(OUT, `${id}.png`) });
      console.log(`${id}: still, ${boxes[id].status}`);
      await page.close();
    }
  },
};

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
for (const [id, run] of Object.entries(SCENES)) {
  if (ONLY.length && !ONLY.includes(id) && !(id === "stills" && ONLY.some((o) => ["years", "grid", "shape", "chain", "positions", "arabic"].includes(o)))) continue;
  const t0 = Date.now(); await run(browser); console.log(`  (${id} took ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  writeFileSync(boxesPath, JSON.stringify(boxes, null, 2) + "\n");
}
await browser.close();
