// Screenshots of the graph views, used as the previews on /<lang>/graph/views/.
//   node scripts/graph-view-thumbs.mjs [base-url] [out-dir]
import { chromium } from "playwright";
import { mkdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";

const base = (process.argv[2] || "http://localhost:4321").replace(/\/$/, "");
const out = process.argv[3] || "site/public/media/graph-views";
mkdirSync(out, { recursive: true });

const shots = [
  { name: "workbench", url: "/en/graph/workbench/", sel: ".wb-body", wait: ".wb-canvas canvas", settle: 5000 },
  { name: "3d", url: "/en/graph/views/3d/?root=person%2Fal-shafii&depth=1", sel: ".gv-3d .gv-stage", wait: ".gv-3d canvas", settle: 5000, clipHeight: 600 },
  { name: "timeline", url: "/en/graph/views/timeline/?root=person%2Fmalik-ibn-anas&depth=2", sel: ".gv-timeline .gv-stage", wait: ".gv-life", settle: 2500 },
  { name: "matrix", url: "/en/graph/views/matrix/?root=person%2Fal-shafii", sel: ".gv-matrix .gv-stage", wait: ".gv-cell", settle: 2500 },
  { name: "shape", url: "/en/graph/views/shape/", sel: ".gv-shape .gv-stage", wait: ".gv-shape-chord svg", settle: 2500 },
  { name: "galaxy", url: "/en/graph/views/galaxy/?size=500", sel: ".gv-galaxy .gv-stage", wait: ".gv-galaxy canvas", settle: 8000, clipHeight: 600 },
  { name: "tools", url: "/en/graph/views/tools/", sel: ".gv-about", wait: ".gv-t", settle: 1000 },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
for (const shot of shots) {
  const url = base + shot.url;
  console.log(`shot ${shot.name}: ${url}`);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector(shot.wait, { timeout: 90000 });
  await page.waitForTimeout(shot.settle);
  const loc = page.locator(shot.sel).first();
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  if (!box) throw new Error(`no box for ${shot.name}`);
  const png = `${out}/${shot.name}.png`;
  const webp = `${out}/${shot.name}.webp`;
  await page.screenshot({
    path: png,
    clip: { x: box.x, y: box.y, width: Math.min(1200, box.width), height: Math.min(shot.clipHeight || 675, box.height) },
  });
  const encoded = spawnSync("cwebp", ["-quiet", "-q", "82", png, "-o", webp]);
  if (encoded.status === 0) rmSync(png);
  else console.warn(`cwebp unavailable for ${shot.name}; kept ${png}`);
}
if (errors.length) console.error(errors.join("\n"));
await browser.close();
