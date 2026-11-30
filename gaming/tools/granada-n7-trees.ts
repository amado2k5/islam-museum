// Probes the N7 trees kit in the live scene: waits for granada/trees, counts the grove
// InstancedMeshes now carrying authored geometry, and shoots the species' grounds —
// the olive terraces, the river's poplars, the village gardens (vines and oranges),
// the cypress lines and the dry hills' pines. Usage:
//   npx tsx --tsconfig tsconfig.json tools/granada-n7-trees.ts [outdir]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { serveWorkspace } from "./serve";

const out = process.argv[2] ?? "../docs/gaming/evidence/granada/ns-n7/trees";
mkdirSync(out, { recursive: true });
const served = await serveWorkspace();
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--mute-audio", "--window-size=1960,1160", "--window-position=0,0"] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("404")) errors.push(m.text());
});
await page.goto(`${served.base}/games/granada/index.html?difficulty=medium&lang=en&fresh=1&seed=7&music=off`);
await page.waitForFunction("Boolean(window.__GR__ && window.__GR__.ready)");
await page.locator("#brief-start").click();
await page.waitForFunction("window.__GR__.threeD !== 'pending'", undefined, { timeout: 120_000 });
// The kit is media: it can take a while on a cold fetch.
await page.waitForFunction("window.__GR__.stage().info().models.includes('granada/trees') || window.__GR__.stage().info().modelFailures.some((f) => f.startsWith('granada/trees'))", undefined, { timeout: 120_000 });
await page.waitForTimeout(6000);

const scene = await page.evaluate(`(() => {
  const st = window.__GR__.stage();
  const info = st.info();
  const r = st.renderer;
  const authored = [];
  const seen = new Set();
  r.scene.traverse((o) => {
    if (!o.isInstancedMesh) return;
    const g = o.geometry;
    const pos = g.attributes.position, col = g.attributes.color;
    if (!pos || !col) return;
    // Authored trees are the only instanced foliage whose geometry carries more than
    // ~300 vertices and a real (non-uniform) vertex colour.
    if (pos.count < 300) return;
    let mn = 1e9, mx = -1e9;
    for (let i = 0; i < Math.min(pos.count, 400); i++) { const v = col.getX(i); if (v < mn) mn = v; if (v > mx) mx = v; }
    if (mx - mn < 0.15) return;
    const key = pos.count;
    if (seen.has(key)) return;
    seen.add(key);
    authored.push({ verts: pos.count, instances: o.count, tris: g.index ? g.index.count / 3 : -1 });
  });
  const names = [];
  try { st.treesModel?.traverse((o) => names.push(o.type + ':' + o.name)); } catch (e) { names.push(String(e)); }
  return { info, authored, names: names.slice(0, 40) };
})()`);
console.log(JSON.stringify(scene, null, 1));

const poses: Array<[string, unknown]> = [
  ["overview", { tx: 60, ty: 6, tz: 40, yaw: Math.PI / 2, pitch: (52 * Math.PI) / 180, distance: 860 }],
  ["olive-terraces", { tx: 330, ty: 20, tz: 100, yaw: Math.PI / 2 - 0.5, pitch: (24 * Math.PI) / 180, distance: 120 }],
  ["river-poplar", { tx: 500, ty: 4, tz: 60, yaw: Math.PI / 2 + 0.4, pitch: (18 * Math.PI) / 180, distance: 90 }],
  ["village-gardens", { tx: 160, ty: 8, tz: 190, yaw: Math.PI / 2 - 0.9, pitch: (30 * Math.PI) / 180, distance: 110 }],
  ["cypress-channels", { tx: 240, ty: 6, tz: 60, yaw: Math.PI / 2 - 0.2, pitch: (26 * Math.PI) / 180, distance: 100 }],
  ["scrub-hills", { tx: -120, ty: 10, tz: 160, yaw: Math.PI / 2 + 0.7, pitch: (30 * Math.PI) / 180, distance: 160 }],
];
for (const [name, pose] of poses) {
  await page.evaluate(`window.__GR__.stage().setPose(${JSON.stringify(pose)}, true)`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log("shot", name);
}
console.log("errors:", errors.length ? errors.slice(0, 10) : "none");
await browser.close();
await served.close();
