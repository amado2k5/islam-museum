// Golden Age standing gates: terrain, collision, selection, shadows, z-fighting proxy.
// Uses stage().debug() (localhost + ?debug=1) for per-plot structure boxes and ground contact,
// and real mouse clicks for selection. Writes standing-gates.json.
// Usage: npx tsx --tsconfig tsconfig.json tools/golden-age-standing-gates.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";
import { PLOTS } from "../games/golden-age/src/rules";
import { plotCentre, plotName } from "../games/golden-age/src/view/layout";
import { OVERVIEW_POSE } from "../games/golden-age/src/view/camera";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: golden-age-standing-gates.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });
await page.goto(`${served.base}/games/golden-age/index.html?lang=en&music=off&q=high&seed=7&debug=1`);
await page.waitForFunction("Boolean(window.__GA__ && window.__GA__.ready)", undefined, { timeout: 60000 });
const begin = page.locator("#brief-begin");
if (await begin.count()) await begin.click();
await page.waitForTimeout(500);
// Plots rebuild a few per frame; give the queue time to drain, then confirm debug() answers.
await page.waitForFunction("(() => { const s = window.__GA__ && window.__GA__.stage; return s && s.debug && s.debug() && s.debug().plots.length > 10; })()", undefined, { timeout: 60000 });
await page.waitForTimeout(1000);
// Inspect tool: clicks move the cursor and show the plot card without dispatching a build.
await page.evaluate(`window.__GA__.setTool("inspect")`);

interface Box { min: [number, number, number]; max: [number, number, number] }
interface Plot { name: string; type: string | null; position: [number, number, number]; boundingBox: Box; meshBox: Box; baseHeight: number; grounded: boolean; groundY: number; groundMin: number; props: Array<{ kind: string; x: number; y: number; z: number; scale: number }> }
interface DebugInfo { plots: Plot[]; shadows: { enabled: boolean; mapSize: [number, number] | null } }

const debug = (await page.evaluate(`window.__GA__.stage.debug()`)) as DebugInfo | null;
if (!debug) throw new Error("debug() returned null — is the page on localhost with ?debug=1?");

// The board's datum is y = 0 (view/layout.ts). A building stands on the ground when some of its
// geometry reaches the datum band; quay walls and canal beds legitimately reach far below it, so
// baseHeight is reported but not gated. Farm and orchard plots grow crops above the datum, so
// they are checked on their ground reaching the datum instead.
const TOL = 0.05;
const GROWS = new Set(["farm", "orchard"]);
const terrain = debug.plots.map((p) => {
  const grows = p.type !== null && GROWS.has(p.type);
  const built = p.type !== null && !grows;
  return {
    name: p.name, type: p.type, baseHeight: p.baseHeight, groundMin: p.groundMin, grounded: p.grounded,
    floating: built && !p.grounded,
    fieldLow: grows && p.groundMin > TOL,
    buried: p.meshBox.max[1] < -TOL,
  };
});
const terrainFails = terrain.filter((t) => t.floating || t.fieldLow || t.buried);

// --- Collision: structure meshes (chunks only — boundary trees and stalls may overhang a lane)
// that overlap in all three axes share space they should not.
const overlaps: Array<{ a: string; b: string; overlap: [number, number, number] }> = [];
const meshPairs = new Set<string>();
const boxHits: string[] = [];
const hit = (a: Box, b: Box): [number, number, number] | null => {
  const o: [number, number, number] = [
    Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]),
    Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]),
    Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]),
  ];
  return o[0] > 0.5 && o[1] > 0.5 && o[2] > 0.5 ? o : null;
};
for (let i = 0; i < debug.plots.length; i++) {
  for (let j = i + 1; j < debug.plots.length; j++) {
    const key = `${debug.plots[i]!.name}~${debug.plots[j]!.name}`;
    const mo = hit(debug.plots[i]!.meshBox, debug.plots[j]!.meshBox);
    if (mo) { meshPairs.add(key); overlaps.push({ a: debug.plots[i]!.name, b: debug.plots[j]!.name, overlap: mo }); }
    if (hit(debug.plots[i]!.boundingBox, debug.plots[j]!.boundingBox)) boxHits.push(key);
  }
}
// Pairs whose boxes meet only once props are counted: boundary trees and stalls overhang lanes.
const propOverlaps = boxHits.filter((k) => !meshPairs.has(k));

// --- Z-fighting proxy: two props of a kind standing on (nearly) the same spot draw coplanar.
const duplicates: Array<{ a: string; b: string; kind: string; distance: number }> = [];
const seen = new Map<string, Array<{ plot: string; x: number; y: number; z: number }>>();
for (const p of debug.plots) {
  for (const pr of p.props) {
    const key = `${pr.kind}|${Math.round(pr.x * 2)}|${Math.round(pr.z * 2)}`;
    const list = seen.get(key) ?? [];
    for (const q of list) {
      const d = Math.hypot(pr.x - q.x, pr.y - q.y, pr.z - q.z);
      if (d < 0.3) duplicates.push({ a: q.plot, b: p.name, kind: pr.kind, distance: d });
    }
    list.push({ plot: p.name, x: pr.x, y: pr.y, z: pr.z });
    seen.set(key, list);
  }
}

// --- Selection: real clicks on plot centres; the inspect tool moves the cursor and the
// city tab's #selected card names the plot under it.
await page.evaluate(`window.__GA__.stage.setPose(${JSON.stringify(OVERVIEW_POSE)})`);
await page.waitForTimeout(1200);
const viewport = page.viewportSize()!;
const selection: Array<{ target: string; ok: boolean | null; note?: string }> = [];
// Spread the clicks over the board: every sixth plot plus the first and last.
const picks = Array.from(new Set([0, Math.floor(PLOTS / 2), PLOTS - 1, ...Array.from({ length: 8 }, (_, i) => Math.floor((i * PLOTS) / 9))])).slice(0, 12);
let aimed = false;
for (const p of picks) {
  if (aimed) {
    await page.evaluate(`window.__GA__.stage.setPose(${JSON.stringify(OVERVIEW_POSE)})`);
    await page.waitForTimeout(700);
    aimed = false;
  }
  const name = plotName(p);
  let at = (await page.evaluate(`window.__GA__.stage.screenOfPlot(${p})`)) as [number, number] | null;
  const inside = () => at && at[0] >= 0 && at[0] <= viewport.width && at[1] >= 0 && at[1] <= viewport.height;
  if (!inside() || !at) { selection.push({ target: `plot-${p} (${name})`, ok: null, note: `off screen${at ? ` at ${Math.round(at[0])},${Math.round(at[1])}` : ""}` }); continue; }
  const coverAt = (x: number, y: number) => page.evaluate(`(() => { const el = document.elementFromPoint(${x}, ${y}); return el ? el.tagName + (el.id ? "#" + el.id : "") + "." + el.className : "none"; })()`) as Promise<string>;
  let cover = await coverAt(at[0], at[1]);
  // A plot under the side panel cannot be clicked there; re-aim the overview at it and try once more.
  if (!cover.includes("CANVAS")) {
    const [cx, cz] = plotCentre(p);
    await page.evaluate(`window.__GA__.stage.setPose(${JSON.stringify({ ...OVERVIEW_POSE, tx: cx, tz: cz })})`);
    await page.waitForTimeout(900);
    aimed = true;
    at = (await page.evaluate(`window.__GA__.stage.screenOfPlot(${p})`)) as [number, number] | null;
    cover = inside() && at ? await coverAt(at[0], at[1]) : "off-screen";
  }
  if (!inside() || !at || !cover.includes("CANVAS")) { selection.push({ target: `plot-${p} (${name})`, ok: null, note: `covered by ${cover}` }); continue; }
  await page.mouse.click(at[0], at[1]);
  await page.waitForTimeout(350);
  const shown = (await page.evaluate(`(() => { const el = document.getElementById("selected"); return el ? el.textContent ?? "" : ""; })()`)) as string;
  const ok = shown.includes(name);
  selection.push({ target: `plot-${p} (${name})`, ok, note: ok ? undefined : `shown=${shown.slice(0, 60)}` });
}

const result = {
  terrain: { checked: terrain.length, fails: terrainFails, tolerance: TOL, detail: terrainFails.slice(0, 20), all: terrain },
  collisions: { checked: (debug.plots.length * (debug.plots.length - 1)) / 2, meshOverlaps: overlaps, propBoxOverlaps: propOverlaps },
  duplicates,
  selection,
  shadows: debug.shadows,
  plots: debug.plots.length,
  errors,
  out,
};
writeFileSync(`${out}/standing-gates.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify({ ...result, terrain: { ...result.terrain, all: undefined } }, null, 2));
await browser.close();
await served.close();
