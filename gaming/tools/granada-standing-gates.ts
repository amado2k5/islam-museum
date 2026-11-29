// Granada standing gates: terrain, collision, selection, shadows, z-fighting proxy.
// Uses stage().debug() (localhost + ?debug=1) for building boxes and ground heights,
// and real mouse clicks for selection. Writes standing-gates.json + notes.md.
// Usage: npx tsx --tsconfig tsconfig.json tools/granada-standing-gates.ts <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";
import { FIELDS, MARKET, STORE, heightAt } from "../games/granada/src/view/valley";

const [outArg] = process.argv.slice(2);
if (!outArg) throw new Error("usage: granada-standing-gates.ts <out dir>");
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0", "--force-device-scale-factor=1"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text()); });
await page.goto(served.base + "/games/granada/index.html?difficulty=medium&lang=en&fresh=1&seed=7&music=off&q=high&debug=1");
await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
await page.locator("#brief-start").click();
await page.waitForFunction("window.__GR__.threeD === 'on'", undefined, { timeout: 180000 });
await page.waitForFunction("(() => { const i = window.__GR__.stage().info(); return i.models.includes('granada/town'); })()", undefined, { timeout: 60000 });
// Photo mode swallows land clicks; make sure it is off.
await page.evaluate(`(() => { const b = document.getElementById('photo-hide'); if (b && !b.hidden) b.click(); })()`);
await page.waitForTimeout(500);

interface Box { min: [number, number, number]; max: [number, number, number] }
interface Bldg { name: string; position: [number, number, number]; boundingBox: Box; baseHeight: number; groundY: number }
interface DebugInfo { buildings: Bldg[]; lod: { active: boolean; lod0Visible: number; lod0Hidden: number; lod1Visible: number; lod1Hidden: number }; shadows: { enabled: boolean; mapSize: [number, number] | null } }

const debug = (await page.evaluate(`window.__GR__.stage().debug()`)) as DebugInfo | null;
if (!debug) throw new Error("debug() returned null — is the page on localhost with ?debug=1?");

// --- Terrain: a building's lowest point should sit on the lowest ground under its footprint.
// The reference is the lowest heightAt over the box's four footprint corners, so a sloped
// plot passes when the base touches its lowest corner. Tolerance is 5 cm, not metres.
const TERRAIN_TOLERANCE = 0.05; // metres
const footprintMin = (b: Bldg): number => {
  const { min, max } = b.boundingBox;
  let lo = Infinity;
  for (const cx of [min[0], max[0]]) for (const cz of [min[2], max[2]]) lo = Math.min(lo, heightAt(cx, cz, 7));
  return lo;
};
const terrain = debug.buildings.map((b) => {
  const ref = footprintMin(b);
  const gap = b.baseHeight - ref; // negative = base below the lowest corner's ground
  return { name: b.name, position: b.position, baseHeight: b.baseHeight, groundY: b.groundY, refGround: ref, gap, floating: gap > TERRAIN_TOLERANCE, buried: gap < -TERRAIN_TOLERANCE };
});
const terrainFails = terrain.filter((t) => t.floating || t.buried);

// --- Collision: bounding boxes that overlap in all three axes share space they should not.
const overlaps: Array<{ a: string; b: string; overlap: [number, number, number] }> = [];
for (let i = 0; i < debug.buildings.length; i++) {
  for (let j = i + 1; j < debug.buildings.length; j++) {
    const a = debug.buildings[i]!.boundingBox, b = debug.buildings[j]!.boundingBox;
    const o: [number, number, number] = [
      Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]),
      Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]),
      Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]),
    ];
    if (o[0] > 0.5 && o[1] > 0.5 && o[2] > 0.5) overlaps.push({ a: debug.buildings[i]!.name, b: debug.buildings[j]!.name, overlap: o });
  }
}

// --- Z-fighting proxy: two buildings standing on (nearly) the same spot would draw coplanar.
const duplicates: Array<{ a: string; b: string; distance: number }> = [];
for (let i = 0; i < debug.buildings.length; i++) {
  for (let j = i + 1; j < debug.buildings.length; j++) {
    const a = debug.buildings[i]!.position, b = debug.buildings[j]!.position;
    const d = Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (d < 1) duplicates.push({ a: debug.buildings[i]!.name, b: debug.buildings[j]!.name, distance: d });
  }
}

// --- Selection: real clicks. The valley's own buildings (store, market) and fields.
await page.evaluate(`window.__GR__.stage().setPose(${JSON.stringify({ tx: 60, ty: 6, tz: 40, yaw: 1.5708, pitch: 0.9, distance: 860 })}, true)`);
await page.waitForTimeout(1200);
// screenOf/fieldOnScreen already return viewport (CSS pixel) coordinates.
const clickAt = async (x: number, z: number, lift = 5): Promise<{ sx: number; sy: number } | null> => {
  const p = (await page.evaluate(`window.__GR__.stage().screenOf(${x}, ${heightAt(x, z, 7) + lift}, ${z})`)) as [number, number] | null;
  if (!p) return null;
  await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(400);
  return { sx: p[0], sy: p[1] };
};
// #field-pop is the card a pick opens, for fields and for the valley's own buildings alike.
const popShown = () => page.evaluate(`(() => { const el = document.getElementById('field-pop'); return !!el && !el.hidden && el.children.length > 0; })()`) as Promise<boolean>;
const closePop = () => page.evaluate(`(() => { const c = document.querySelector('#field-pop [data-pop="close"]'); if (c) c.click(); else { const el = document.getElementById('field-pop'); if (el) el.hidden = true; } })()`);

const selection: Array<{ target: string; ok: boolean | null; note?: string }> = [];
for (const [name, x, z] of [["store", STORE[0], STORE[1]], ["market", MARKET[0], MARKET[1]]] as const) {
  const at = await clickAt(x, z);
  if (!at) { selection.push({ target: name, ok: null, note: "off screen" }); continue; }
  selection.push({ target: name, ok: await popShown() });
  await closePop();
  await page.waitForTimeout(200);
}
// Fields: each field's centre projected to the screen and clicked. Off-screen fields are skipped.
const fieldIds = Object.keys(FIELDS);
let fieldsTested = 0, fieldsOk = 0, fieldsOffscreen = 0;
for (const id of fieldIds.slice(0, 12)) {
  const p = (await page.evaluate(`window.__GR__.stage().fieldOnScreen(${JSON.stringify(id)})`)) as [number, number] | null;
  if (!p) { fieldsOffscreen++; continue; }
  fieldsTested++;
  await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(350);
  if (await popShown()) fieldsOk++;
  await closePop();
}
selection.push({ target: `fields (${fieldsOk}/${fieldsTested} clicked, ${fieldsOffscreen} off-screen of ${fieldIds.length})`, ok: fieldsTested > 0 ? fieldsOk === fieldsTested : null });

const result = {
  terrain: { checked: terrain.length, fails: terrainFails, tolerance: TERRAIN_TOLERANCE, worstGap: Math.min(...terrain.map((t) => t.gap)), detail: terrainFails.slice(0, 20) },
  collisions: { checked: debug.buildings.length * (debug.buildings.length - 1) / 2, overlaps },
  duplicates,
  selection,
  shadows: debug.shadows,
  lod: debug.lod,
  buildings: debug.buildings.length,
  errors,
  out,
};
writeFileSync(`${out}/standing-gates.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
await served.close();
