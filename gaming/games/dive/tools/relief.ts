// A map of the ground, drawn from the terrain's own code: for judging the shape of the sea floor before a single
// picture is taken in the page. It draws no water, no rock and no coral: only the field of heights that everything
// else stands on, lit from the north-west, with sand pale and reef rock grey, and below it the ground cut across
// along a few lines, to the same scale up as along.
//
//   npx tsx --tsconfig tsconfig.json games/dive/tools/relief.ts <out.ppm> [--box x0,z0,x1,z1] [--step 0.5] [--cut z,z,...] [--seed n]
//
// The file is a plain PPM (convert it with any picture tool). Nothing here is evidence of how DIVE looks.
import { writeFileSync } from "node:fs";
import { baseHeight, reefRock } from "../src/data/terrain";

const args = process.argv.slice(2);
const opt = (name: string, otherwise: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1]! : otherwise;
};
const out = args[0];
if (!out || out.startsWith("--")) throw new Error("relief.ts wants the file to write first");
const [x0, z0, x1, z1] = opt("box", "-70,385,70,560").split(",").map(Number) as [number, number, number, number];
const step = Number(opt("step", "0.5"));
const seed = Number(opt("seed", "20261208"));
const cuts = opt("cut", "").split(",").filter(Boolean).map(Number);

const w = Math.round((x1 - x0) / step);
const h = Math.round((z1 - z0) / step);
const height = new Float32Array((w + 2) * (h + 2));
for (let j = 0; j < h + 2; j++) for (let i = 0; i < w + 2; i++) height[j * (w + 2) + i] = baseHeight(x0 + (i - 1) * step, z0 + (j - 1) * step, seed);
const at = (i: number, j: number): number => height[(j + 1) * (w + 2) + i + 1]!;

// the cuts are drawn under the map, each in a band of its own, a metre of height to a metre of length
const SCALE = 1 / step;
const BAND = Math.round(16 * SCALE);
const H = h + cuts.length * BAND;
const px = new Uint8Array(w * H * 3);
const set = (i: number, j: number, r: number, g: number, b: number): void => {
  if (i < 0 || j < 0 || i >= w || j >= H) return;
  const o = (j * w + i) * 3;
  px[o] = r;
  px[o + 1] = g;
  px[o + 2] = b;
};
const light = [-0.5, 0.68, -0.53];
for (let j = 0; j < h; j++)
  for (let i = 0; i < w; i++) {
    const dx = (at(i + 1, j) - at(i - 1, j)) / (2 * step);
    const dz = (at(i, j + 1) - at(i, j - 1)) / (2 * step);
    const l = Math.hypot(dx, 1, dz);
    const lit = Math.max(0, (-dx * light[0]! + light[1]! - dz * light[2]!) / l);
    const rock = reefRock(x0 + i * step, z0 + j * step, seed);
    const shade = 0.25 + 0.95 * lit;
    const deep = Math.max(0.55, 1 + at(i, j) / 90);
    set(i, j, Math.min(255, (232 - 96 * rock) * shade * deep), Math.min(255, (222 - 84 * rock) * shade * deep), Math.min(255, (196 - 50 * rock) * shade));
  }
cuts.forEach((z, k) => {
  const j = Math.round((z - z0) / step);
  for (let i = 0; i < w; i++) set(i, j, 255, 60, 40);
  const top = h + k * BAND;
  let high = -1e9;
  for (let i = 0; i < w; i++) high = Math.max(high, at(i, j));
  for (let i = 0; i < w; i++) {
    const y = Math.round((high - at(i, j)) * SCALE) + 4;
    for (let v = 0; v < BAND; v++) {
      const ground = v >= y;
      const rock = reefRock(x0 + i * step, z, seed) > 0.5;
      if (v === 0) set(i, top + v, 255, 60, 40);
      else if (ground) set(i, top + v, rock ? 120 : 214, rock ? 116 : 200, rock ? 110 : 160);
      else set(i, top + v, 24, 70, 110);
    }
  }
});
writeFileSync(out, Buffer.concat([Buffer.from(`P6\n${w} ${H}\n255\n`), Buffer.from(px.buffer)]));
let low = 1e9;
let top = -1e9;
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  low = Math.min(low, at(i, j));
  top = Math.max(top, at(i, j));
}
console.log(`relief ${w}x${H} px at ${step} m: x ${x0}..${x1}, z ${z0}..${z1}, ground from ${low.toFixed(1)} to ${top.toFixed(1)} m; cuts at z = ${cuts.join(", ") || "none"}`);
