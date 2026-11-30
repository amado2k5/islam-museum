// Probes the N7 waterfall in the live scene: finds the curtain mesh, reports its bounds, where it lands on
// screen, and whether the camera's centre ray reaches it unobstructed. Usage:
//   npx tsx --tsconfig tsconfig.json tools/granada-n7-falls.ts [pose JSON]
import { chromium } from "playwright-core";
import { serveWorkspace } from "./serve";

const poseArg = process.argv[2];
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
await page.waitForTimeout(9000);
if (poseArg) {
  await page.evaluate(`window.__GR__.stage().setPose(${poseArg}, true)`);
  await page.waitForTimeout(1200);
}

const result = await page.evaluate(`(() => {
  const st = window.__GR__.stage();
  const r = st.renderer;
  const scene = r.scene, camera = r.camera;
  const Vec3 = camera.position.constructor;
  let falls = null;
  scene.traverse((o) => {
    if (o.isMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count === 77 && o.geometry.attributes.uv) falls = o;
  });
  if (!falls) return { found: false };
  falls.geometry.computeBoundingBox();
  const bb = falls.geometry.boundingBox;
  const c = bb.getCenter(new Vec3());
  const v = c.clone().project(camera);
  const centre = {
    found: true,
    verts: falls.geometry.attributes.position.count,
    tris: falls.geometry.index ? falls.geometry.index.count / 3 : -1,
    min: bb.min.toArray().map((n) => +n.toFixed(2)),
    max: bb.max.toArray().map((n) => +n.toFixed(2)),
    material: falls.material.type,
    side: falls.material.side,
    screen: { x: +(v.x * 960 + 960).toFixed(0), y: +(-v.y * 540 + 540).toFixed(0), ndcZ: +v.z.toFixed(3) },
    // True pixel rect of the curtain on the 1920x927 canvas, for pixel-diff probes.
    screenRect: (() => {
      const pts = [];
      for (const cx of [bb.min.x, bb.max.x]) for (const cy of [bb.min.y, bb.max.y]) for (const cz of [bb.min.z, bb.max.z]) {
        const p = new Vec3(cx, cy, cz).project(camera);
        pts.push([((p.x + 1) / 2) * 1920, ((1 - p.y) / 2) * 927]);
      }
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    })(),
    inFront: v.z < 1 && v.x > -1 && v.x < 1 && v.y > -1 && v.y < 1,
  };
  // Centre ray: does the line from the camera through the falls' centre meet the curtain before anything else?
  const dir = c.clone().sub(camera.position).normalize();
  const along = camera.position.distanceTo(c);
  const curtainPoint = camera.position.clone().add(dir.clone().multiplyScalar(along));
  const toCurtain = curtainPoint.distanceTo(c);
  // Nearest other-mesh hit along the same ray within 5% of the curtain distance would mean it is hidden.
  let blockers = 0;
  scene.traverse((o) => {
    if (!o.isMesh || o === falls || !o.geometry?.boundingBox && !o.geometry?.computeBoundingBox) return;
    if (!o.visible) return;
    o.geometry.computeBoundingBox();
    const obb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
    // slab test of the ray against the world box
    let t0 = 0, t1 = along;
    let ok = true;
    for (const ax of ["x", "y", "z"]) {
      const o0 = obb.min[ax], o1 = obb.max[ax];
      const d = dir[ax], p = camera.position[ax];
      if (Math.abs(d) < 1e-8) { if (p < o0 || p > o1) { ok = false; break; } continue; }
      let a = (o0 - p) / d, b = (o1 - p) / d;
      if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
      if (t0 > t1) { ok = false; break; }
    }
    if (ok && t0 > 0.5 && t0 < along - 0.5) blockers++;
  });
  centre.curtainDist = +along.toFixed(1);
  centre.rayMissToCentre = +toCurtain.toFixed(2);
  centre.blockersBeforeCurtain = blockers;
  centre.camPos = camera.position.toArray().map((n) => +n.toFixed(0));
  return centre;
})()`);
console.log(JSON.stringify(result));
console.log("errors:", JSON.stringify(errors.slice(0, 8)));
const shots = process.env.SHOTS;
if (shots && (result as { found?: boolean }).found) {
  const { mkdirSync } = await import("node:fs");
  const { resolve } = await import("node:path");
  mkdirSync(shots, { recursive: true });
  // Two frames ~0.8 s apart: the scrolling skin must move the pixels under the curtain.
  await page.locator("canvas.scene").screenshot({ path: resolve(shots, "falls-f1.png") });
  await page.waitForTimeout(800);
  await page.locator("canvas.scene").screenshot({ path: resolve(shots, "falls-f2.png") });
}
await browser.close();
await served.close();
