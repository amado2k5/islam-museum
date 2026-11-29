// Local camera/LOD regression check for the static town batches. Screenshots stay outside git.
// Usage: npx tsx --tsconfig tsconfig.json tools/copilot-granada-town-check.ts <screenshot directory>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import { startLocalHost } from "./local-host";

if (!process.argv[2]) throw new Error("Supply a screenshot directory outside git.");
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const root = resolve(import.meta.dirname, "../..");
const host = await startLocalHost(resolve(root, "gaming/dist/release"));
if (!host.withModels) { host.close(); throw new Error("Build with local media before checking town batches."); }
const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const browser = await chromium.launch({ channel: "chrome", headless: false,
  args: ["--mute-audio", "--window-size=1540,1000", "--force-device-scale-factor=1"] });
const errors: string[] = [], snapshots: unknown[] = [];
try {
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 860 }, deviceScaleFactor: 1, reducedMotion: "no-preference" })).newPage();
  page.on("pageerror", e => errors.push(String(e)));
  await page.goto(`${host.base}/granada/?difficulty=medium&lang=en&fresh=1&seed=7&music=off&q=high&debug=1`);
  await page.waitForFunction(() => Boolean((window as any).__GR__?.ready));
  await page.locator("#brief-start").click();
  await page.waitForFunction(() => (window as any).__GR__.threeD === "on", undefined, { timeout: 180_000 });
  await page.waitForFunction(() => (window as any).__GR__.stage().info().models.includes("granada/catalogue-castle-lod1"), undefined, { timeout: 60_000 });
  const wheelBefore = await page.evaluate(() => (window as any).__GR__.stage().renderer.worksWheels.map((w: any) => w.rotation.x)) as number[];
  await page.waitForFunction(before => {
    const wheels = (window as any).__GR__.stage().renderer.worksWheels;
    return wheels.length === 2 && wheels.every((w: any, i: number) => Math.abs(w.rotation.x - before[i]) > 0.01);
  }, wheelBefore, { timeout: 15_000 });
  const wheelAfter = await page.evaluate(() => (window as any).__GR__.stage().renderer.worksWheels.map((w: any) => w.rotation.x)) as number[];
  const wheelMotion = { before: wheelBefore, after: wheelAfter,
    passed: wheelBefore.length === 2 && wheelAfter.length === 2 && wheelAfter.every((angle, i) => Math.abs(angle - wheelBefore[i]) > 0.01) };
  if (!wheelMotion.passed) throw new Error(`The N3 river wheels must remain independently animated: ${JSON.stringify(wheelMotion)}`);
  await page.locator("#view-photo").click();
  await page.locator("#photo-hide").click();
  const centres = await page.evaluate(() => {
    const cells = new Map<string, { x: number; z: number }>();
    for (const m of (window as any).__GR__.stage().renderer.townInstances) {
      if (m.userData.lod1) cells.set(m.userData.groupKey, { x: m.userData.lodCenter.x, z: m.userData.lodCenter.z });
    }
    return [...cells.values()];
  });
  let nearPose: { tx: number; ty: number; tz: number; yaw: number; pitch: number; distance: number } | undefined;
  for (const centre of centres) {
    const pose = { tx: centre.x, ty: 0, tz: centre.z, yaw: 0.5, pitch: 0.13, distance: 70 };
    await page.evaluate(p => (window as any).__GR__.stage().setPose(p, true), pose);
    await page.waitForTimeout(350);
    const close = await page.evaluate(c => {
      const camera = (window as any).__GR__.stage().renderer.camera.position;
      return Math.hypot(camera.x - c.x, camera.y, camera.z - c.z) < 80;
    }, centre);
    if (close) { nearPose = pose; break; }
  }
  if (!nearPose) throw new Error("No town cell could be reached within the full-detail threshold.");
  for (const [name, pose] of [
    ["near", nearPose],
    ["far", { tx: 0, ty: 200, tz: -300, yaw: 0.5, pitch: 0.5, distance: 500 }],
    ["near-again", nearPose],
  ] as const) {
    await page.evaluate(p => (window as any).__GR__.stage().setPose(p, true), pose);
    await page.waitForTimeout(1500);
    const result = await page.evaluate(() => {
      const s = (window as any).__GR__.stage(), renderer = s.renderer;
      // Read the actual drawn meshes, not only a total which could hide a vanished LOD counterpart.
      const units = new Map<string, { near: any[]; far: any[]; distance: number }>();
      for (const mesh of renderer.townInstances) {
        const key = `${mesh.userData.groupKey}|${mesh.userData.pieceName}`;
        const unit = units.get(key) ?? { near: [], far: [], distance: renderer.camera.position.distanceTo(mesh.userData.lodCenter) };
        (mesh.userData.lod1 ? unit.far : unit.near).push(mesh);
        units.set(key, unit);
      }
      const faults: string[] = [];
      for (const [key, u] of units) {
        if (!u.far.length) {
          if (u.near.some(m => !m.visible)) faults.push(`${key}: a piece without LOD1 vanished`);
        } else {
          const near = u.near.every(m => m.visible) && u.far.every(m => !m.visible);
          const far = u.far.every(m => m.visible) && u.near.every(m => !m.visible);
          if (!(near || far)) faults.push(`${key}: partial, missing or overlapping distance levels`);
          if (u.distance < 80 && !near) faults.push(`${key}: full detail absent near the camera`);
          if (u.distance > 120 && !far) faults.push(`${key}: distance detail absent far from the camera`);
        }
      }
      return { info: s.info(), lod: s.debug().lod, faults, units: units.size };
    });
    snapshots.push({ name, pose, ...result });
    await page.screenshot({ path: resolve(out, `${name}.png`) });
    if (result.faults.length || result.info.modelFailures.length) throw new Error(JSON.stringify(result));
    if (name.startsWith("near") && result.lod.lod0Visible === 0) throw new Error("Near camera did not exercise full-detail town geometry.");
    if (name === "far" && result.lod.lod1Visible === 0) throw new Error("Far camera did not exercise distance geometry.");
  }
  if (errors.length) throw new Error(errors.join("\n"));
  const report = { releaseCommit: host.manifest.commit, passed: true, wheelMotion, snapshots, errors };
  writeFileSync(resolve(root, `docs/gaming/evidence/copilot/granada/town-batches-${date}.json`), JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report));
} finally { await browser.close(); host.close(); }
