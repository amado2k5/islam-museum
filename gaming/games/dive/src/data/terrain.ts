// The shape of the ocean: where each ecosystem lies, how deep its floor is, and what the depth gauge reads.
// One function gives the floor's height at any point from the seed and the list of clusters, and the compiler and
// the page both call it, so a landmark the compiler stood on the floor is on the floor the page draws.
//
// The ocean is a seamount with six slopes. A diver arrives over its summit, in the sunlit water, and each slope
// descends into one ecosystem family; going round the mountain from the south the slopes lie deeper and deeper:
//   reef (south) · city (south-east) · inv (north-east) · lib (north, below an escarpment) · abyss (north-west trench)
//   and the trade slope (south-west) climbs from the twilight back toward the reefs.
// Conventions are the workspace's (ADR G-0003): right-handed, Y up, +X east, +Z south, one unit a metre of travel.
//
// The depth a visitor reads is symbolic, as the concept states: it says how much detail lies at a level, not how far
// down a real diver would be. symbolicDepth() maps the world's height to that gauge.
import { fbm } from "@im/kernel/prng";
import type { Cluster, Eco } from "./types";

export const WORLD_RADIUS = 2000;
export const SUMMIT_RADIUS = 120;
export const SUMMIT_Y = -24;
export const SEA_LEVEL = 0;

export interface Sector {
  eco: Exclude<Eco, "surface">;
  /** centre of the slope, degrees from east toward south */
  angle: number;
  /** where the slope's own ground begins, and its height there */
  rNear: number;
  yNear: number;
  /** its height at the edge of the charted ocean */
  yFar: number;
}
const HALF = 30;
export const SECTORS: readonly Sector[] = [
  { eco: "reef", angle: 90, rNear: 190, yNear: -40, yFar: -104 },
  { eco: "city", angle: 30, rNear: 210, yNear: -52, yFar: -142 },
  { eco: "inv", angle: -30, rNear: 240, yNear: -76, yFar: -178 },
  { eco: "lib", angle: -90, rNear: 340, yNear: -214, yFar: -292 },
  { eco: "abyss", angle: -150, rNear: 400, yNear: -318, yFar: -412 },
  { eco: "trade", angle: 150, rNear: 260, yNear: -118, yFar: -196 },
];
export const sectorOf = (eco: Eco): Sector => SECTORS.find((s) => s.eco === eco) ?? SECTORS[0]!;

const DEG = Math.PI / 180;
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** smallest signed difference between two angles in degrees */
const angDiff = (a: number, b: number) => {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
};

/** The floor of one slope at a distance from the summit, before any noise. */
function slopeY(s: Sector, r: number): number {
  if (r <= SUMMIT_RADIUS) return SUMMIT_Y;
  if (r < s.rNear) return lerp(SUMMIT_Y, s.yNear, smooth(SUMMIT_RADIUS, s.rNear, r));
  const t = clamp01((r - s.rNear) / (WORLD_RADIUS - s.rNear));
  // a slope that eases as it goes: most of the fall is in the first half
  return lerp(s.yNear, s.yFar, 1 - (1 - t) * (1 - t) * 0.55 - (1 - t) * 0.45);
}

/** Which slope a point belongs to, and how far (0..1) it is toward the neighbouring one. */
export function sectorAt(x: number, z: number): { main: Sector; other: Sector; blend: number; edge: number } {
  const a = Math.atan2(z, x) / DEG;
  let main = SECTORS[0]!;
  let best = 1e9;
  for (const s of SECTORS) {
    const d = Math.abs(angDiff(a, s.angle));
    if (d < best) { best = d; main = s; }
  }
  const side = angDiff(a, main.angle) >= 0 ? 1 : -1;
  const other = SECTORS.find((s) => Math.abs(angDiff(s.angle, main.angle + side * 2 * HALF)) < 1) ?? main;
  // 0 at the heart of the slope, 0.5 exactly on the boundary with the neighbour
  const edge = HALF - best; // degrees from the boundary
  const blend = 0.5 * (1 - smooth(0, 9, edge));
  return { main, other, blend, edge };
}
export function ecoAt(x: number, z: number): Eco {
  if (Math.hypot(x, z) < SUMMIT_RADIUS * 1.15) return "surface";
  return sectorAt(x, z).main.eco;
}

/** The floor before clusters level their ground: slopes, the ridges between them, and seeded relief. */
export function baseHeight(x: number, z: number, seed: number): number {
  const r = Math.hypot(x, z);
  const { main, other, blend, edge } = sectorAt(x, z);
  let y = lerp(slopeY(main, r), slopeY(other, r), blend);
  // Ridges mark the border between two slopes, with two passes through each where the ridge sinks to the floor.
  const along = smooth(260, 420, r) * (1 - smooth(WORLD_RADIUS - 160, WORLD_RADIUS, r));
  const passes = 1 - Math.max(Math.exp(-(((r - 560) / 70) ** 2)), Math.exp(-(((r - 980) / 80) ** 2)));
  const ridge = Math.exp(-((edge / 5.5) ** 2)) * along * passes;
  const higher = Math.max(slopeY(main, r), slopeY(other, r));
  y = lerp(y, higher + 26, ridge * 0.85);
  // Relief: broad swells, then rock, less of both on the summit so the arrival water has a calm floor.
  const calm = smooth(SUMMIT_RADIUS * 0.6, SUMMIT_RADIUS * 2.2, r);
  y += (fbm(x * 0.0032 + 11.3, z * 0.0032 - 4.1, seed, 4) - 0.5) * 34 * (0.25 + 0.75 * calm);
  y += (fbm(x * 0.021 - 7.7, z * 0.021 + 2.9, seed + 77, 4) - 0.5) * 7 * (0.3 + 0.7 * calm);
  // The charted ocean ends in a rising rim, so nobody swims off the edge of the data.
  y += smooth(WORLD_RADIUS - 40, WORLD_RADIUS + 220, r) * 120;
  return Math.min(y, -6);
}

const CELL = 256;
/** The ocean floor, with the levelled ground of every cluster. */
export class Terrain {
  private readonly grid = new Map<string, Cluster[]>();
  constructor(readonly seed: number, readonly clusters: readonly Cluster[]) {
    for (const c of clusters) {
      const reach = c.r * 1.9;
      for (let gx = Math.floor((c.x - reach) / CELL); gx <= Math.floor((c.x + reach) / CELL); gx++)
        for (let gz = Math.floor((c.z - reach) / CELL); gz <= Math.floor((c.z + reach) / CELL); gz++) {
          const k = `${gx},${gz}`;
          const cell = this.grid.get(k);
          if (cell) cell.push(c);
          else this.grid.set(k, [c]);
        }
    }
  }
  near(x: number, z: number): readonly Cluster[] {
    return this.grid.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? [];
  }
  height(x: number, z: number): number {
    const base = baseHeight(x, z, this.seed);
    let wMax = 0;
    let wSum = 0;
    let ySum = 0;
    for (const c of this.near(x, z)) {
      const d = Math.hypot(x - c.x, z - c.z);
      const w = 1 - smooth(c.r * 0.92, c.r * 1.9, d);
      if (w <= 0) continue;
      wMax = Math.max(wMax, w);
      wSum += w;
      ySum += w * c.y;
    }
    return wSum > 0 ? lerp(base, ySum / wSum, wMax) : base;
  }
  /** Unit normal of the floor, by central differences. */
  normal(x: number, z: number, step = 1.5): [number, number, number] {
    const dx = this.height(x + step, z) - this.height(x - step, z);
    const dz = this.height(x, z + step) - this.height(x, z - step);
    const n: [number, number, number] = [-dx, 2 * step, -dz];
    const l = Math.hypot(n[0], n[1], n[2]);
    return [n[0] / l, n[1] / l, n[2] / l];
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The depth gauge

/** [world depth below the surface, symbolic metres] */
const GAUGE: readonly [number, number][] = [[0, 0], [30, 50], [110, 200], [200, 500], [300, 1000], [430, 1700]];
/** What the gauge reads at a world height. Symbolic: a measure of detail, not of real water. */
export function symbolicDepth(y: number): number {
  const d = Math.max(0, SEA_LEVEL - y);
  for (let i = 1; i < GAUGE.length; i++) {
    const [d1, s1] = GAUGE[i]!;
    const [d0, s0] = GAUGE[i - 1]!;
    if (d <= d1) return s0 + ((d - d0) / (d1 - d0)) * (s1 - s0);
  }
  const [dl, sl] = GAUGE[GAUGE.length - 1]!;
  return sl + (d - dl) * 5;
}
/** The world height at which the gauge reads a symbolic depth: the inverse of symbolicDepth. */
export function worldY(symbolic: number): number {
  const s = Math.max(0, symbolic);
  for (let i = 1; i < GAUGE.length; i++) {
    const [d1, s1] = GAUGE[i]!;
    const [d0, s0] = GAUGE[i - 1]!;
    if (s <= s1) return -(d0 + ((s - s0) / (s1 - s0)) * (d1 - d0));
  }
  const [dl, sl] = GAUGE[GAUGE.length - 1]!;
  return -(dl + (s - sl) / 5);
}
export const LAYERS = ["surface", "coral", "twilight", "archives", "abyss"] as const;
export type Layer = (typeof LAYERS)[number];
export function layerOf(symbolic: number): Layer {
  return symbolic < 50 ? "surface" : symbolic < 200 ? "coral" : symbolic < 500 ? "twilight" : symbolic < 1000 ? "archives" : "abyss";
}
