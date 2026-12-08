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
import { fbm, latticeHash } from "@im/kernel/prng";
import type { Cluster, Eco } from "./types";

export const WORLD_RADIUS = 2000;
export const SUMMIT_RADIUS = 120;
export const SUMMIT_Y = -13;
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
  { eco: "reef", angle: 90, rNear: 190, yNear: -15.5, yFar: -96 },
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

/**
 * The reef is a real reef front, read outward from the summit: a back reef that rises out of the lagoon, a sunlit
 * flat of sand and patch reefs, the crest (the shallowest ground of all, where the spurs begin), the fore-reef
 * falling between spur and groove, the wall, and the talus below it. Distances from the summit, in metres.
 *
 * The flat lies about ten metres down and the crest seven: shallow enough that the sun still has its red, the
 * waves' light is drawn sharp on the sand, and the surface is seen close overhead. (It stood at twenty metres at
 * first, and everything on it was blue: see docs/gaming/dive/ for the measurement.)
 */
export const REEF = { flat: 300, crest: 430, wall: 525, foot: 580 } as const;
function reefY(s: Sector, r: number): number {
  const far = clamp01((r - REEF.foot) / (WORLD_RADIUS - REEF.foot));
  const talus = 1 - (1 - far) * (1 - far) * 0.55 - (1 - far) * 0.45;
  const foot = s.yNear - 30.5;
  const rise = 5.2 * smooth(s.rNear, REEF.flat, r) + 0.8 * clamp01((r - REEF.flat) / 100) + 2 * smooth(REEF.crest - 35, REEF.crest, r);
  return s.yNear + rise - 11.5 * smooth(REEF.crest + 4, REEF.wall, r) - 27 * smooth(REEF.wall - 8, REEF.foot, r) + (s.yFar - foot) * talus;
}

/** The floor of one slope at a distance from the summit, before any noise. */
function slopeY(s: Sector, r: number): number {
  if (r <= SUMMIT_RADIUS) return SUMMIT_Y;
  if (r < s.rNear) return lerp(SUMMIT_Y, s.yNear, smooth(SUMMIT_RADIUS, s.rNear, r));
  if (s.eco === "reef") return reefY(s, r);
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

/** How thickly patch reefs stand at a point of the reef terrace: they gather in fields and leave sand between. */
const reefDensity = (x: number, z: number, seed: number) => {
  // the reef is richest along the middle of its flat, between the back reef and the crest
  const r = Math.hypot(x, z);
  const heart = smooth(REEF.flat - 70, REEF.flat + 10, r) * (1 - smooth(REEF.crest - 50, REEF.crest - 5, r));
  return Math.min(1, smooth(0.3, 0.52, fbm(x * 0.011 - 5.5, z * 0.011 + 9.2, seed + 523, 3)) + 0.4 * heart);
};
/** 1 on the line of a sand channel that winds across the terrace, 0 away from it. */
const sandChannel = (x: number, z: number, seed: number) => 1 - smooth(0, 0.045, Math.abs(fbm(x * 0.0075 + 3.1, z * 0.0075 - 8.4, seed + 311, 3) - 0.5));

/**
 * Patch reefs: mounds of old reef rock a few metres high, flat-topped and steep-sided, each of its own outline.
 * They are sown on a grid of 22 m with a seeded place in each square, so the same mound is found from any side.
 */
const PATCH = 15;
export interface PatchReef {
  x: number;
  z: number;
  /** radius and height of the mound, metres */
  r: number;
  h: number;
  /** a number of its own, 0..1, for whoever builds on it */
  key: number;
}
/** The patch reef sown in one square of the grid, if that square has one. */
function patchReefIn(i: number, j: number, seed: number): PatchReef | undefined {
  const cx = (i + 0.15 + 0.7 * latticeHash(i, j, seed + 902)) * PATCH;
  const cz = (j + 0.15 + 0.7 * latticeHash(i, j, seed + 903)) * PATCH;
  if (latticeHash(i, j, seed + 901) > reefDensity(cx, cz, seed) * 0.85 + 0.04) return undefined;
  if (sandChannel(cx, cz, seed) > 0.4) return undefined;
  const big = latticeHash(i, j, seed + 904);
  // most are small heads a diver can swim round in a few strokes; a few are great bommies that stand like houses
  return { x: cx, z: cz, r: 2.4 + 8 * big * big * big, h: 1.2 + 4.6 * latticeHash(i, j, seed + 905) * (0.4 + 0.6 * big), key: latticeHash(i, j, seed + 908) };
}
/** Every patch reef whose centre lies in a rectangle of the terrace: for the layer that builds rock and coral on them. */
export function patchReefsIn(x0: number, z0: number, x1: number, z1: number, seed: number): PatchReef[] {
  const out: PatchReef[] = [];
  for (let i = Math.floor(x0 / PATCH) - 1; i <= Math.floor(x1 / PATCH) + 1; i++)
    for (let j = Math.floor(z0 / PATCH) - 1; j <= Math.floor(z1 / PATCH) + 1; j++) {
      const m = patchReefIn(i, j, seed);
      if (!m || m.x < x0 || m.x >= x1 || m.z < z0 || m.z >= z1) continue;
      const r = Math.hypot(m.x, m.z);
      if (reefShare(m.x, m.z) < 0.6 || r > REEF.crest - 10) continue;
      out.push(m);
    }
  return out;
}
function patchReefs(x: number, z: number, seed: number): number {
  const C = PATCH;
  const gx = Math.floor(x / C);
  const gz = Math.floor(z / C);
  let best = 0;
  for (let i = gx - 1; i <= gx + 1; i++)
    for (let j = gz - 1; j <= gz + 1; j++) {
      const m = patchReefIn(i, j, seed);
      if (!m) continue;
      const { x: cx, z: cz, r: R, h: H } = m;
      const d = Math.hypot(x - cx, z - cz);
      if (d > R * 2.1) continue;
      const a = Math.atan2(z - cz, x - cx);
      const wob = 1 + 0.22 * Math.sin(a * 3 + latticeHash(i, j, seed + 906) * 6.283) + 0.12 * Math.sin(a * 7 + latticeHash(i, j, seed + 907) * 6.283);
      const q = d / (R * wob);
      // The ground only swells under a patch reef: a low dome of rubble and an apron round it. The head itself,
      // with its overhangs and hollows, is rock set on the dome by the reef's own layer (a ground that is one
      // height at each point cannot make it, and made cones when it tried).
      const shape = H * 0.3 * (1 - smooth(0.1, 1.15, q)) + H * 0.12 * (1 - smooth(0.75, 1.9, q));
      if (shape > best) best = shape;
    }
  return best;
}

/**
 * The relief of the reef, on top of its profile: sand channels and patch reefs on the terrace, spur and groove on
 * the fore-reef. Three scales on purpose: a diver reads the channels from far off, the mounds from thirty metres,
 * and their lumps from three.
 */
function reefRelief(x: number, z: number, r: number, seed: number): number {
  let y = 0;
  const terrace = 1 - smooth(REEF.crest - 40, REEF.crest + 30, r);
  if (terrace > 0) {
    const ch = sandChannel(x, z, seed);
    y -= ch * 2.3 * terrace;
    y += patchReefs(x, z, seed) * terrace * (1 - ch);
  }
  const fore = smooth(REEF.crest - 70, REEF.crest + 5, r) * (1 - smooth(REEF.foot - 15, REEF.foot + 45, r));
  if (fore > 0) {
    // about a hundred and fifty spurs round the mountain: twenty metres from one to the next at the crest
    const wob = (fbm(x * 0.012 + 1.7, z * 0.012 - 6.1, seed + 71, 3) - 0.5) * 2.6;
    const u = Math.abs(Math.sin(Math.atan2(z, x) * 75 + wob));
    const spur = smooth(0.1, 0.5, u);
    y += fore * (spur * 5.6 - 1.7);
    y += fore * spur * (fbm(x * 0.07 - 2.2, z * 0.07 + 4.4, seed + 99, 3) - 0.5) * 3.2;
  }
  return y;
}

/** How much of the ground at a point is reef (0..1): the reef's own slope, and the whole of the shallow platform round the summit. */
export function reefShare(x: number, z: number): number {
  const { main, other, blend } = sectorAt(x, z);
  return Math.max(main.eco === "reef" ? 1 - blend : other.eco === "reef" ? blend : 0, 1 - smooth(150, 235, Math.hypot(x, z)));
}
/**
 * How far the ground at a point is old reef rock and not sand (0..1): the tops and flanks of patch reefs, the
 * spurs of the fore-reef, the wall. The page paints the floor by it; the steepness of the ground adds its own share there.
 */
export function reefRock(x: number, z: number, seed: number): number {
  const reef = reefShare(x, z);
  if (reef <= 0) return 0;
  const r = Math.hypot(x, z);
  let rock = 0;
  const terrace = 1 - smooth(REEF.crest - 40, REEF.crest + 30, r);
  if (terrace > 0) rock = Math.max(rock, terrace * smooth(0.1, 0.5, patchReefs(x, z, seed)) * (1 - sandChannel(x, z, seed)));
  const fore = smooth(REEF.crest - 70, REEF.crest + 5, r) * (1 - smooth(REEF.foot - 15, REEF.foot + 45, r));
  if (fore > 0) {
    const wob = (fbm(x * 0.012 + 1.7, z * 0.012 - 6.1, seed + 71, 3) - 0.5) * 2.6;
    rock = Math.max(rock, fore * smooth(0.2, 0.55, Math.abs(Math.sin(Math.atan2(z, x) * 75 + wob))));
  }
  rock = Math.max(rock, smooth(REEF.wall - 10, REEF.wall + 10, r) * (1 - smooth(REEF.foot + 20, REEF.foot + 120, r)) * 0.8);
  return rock * reef;
}

/** The floor before clusters level their ground: slopes, the ridges between them, and seeded relief. */
export function baseHeight(x: number, z: number, seed: number): number {
  const r = Math.hypot(x, z);
  const { main, other, blend, edge } = sectorAt(x, z);
  let y = lerp(slopeY(main, r), slopeY(other, r), blend);
  const reef = reefShare(x, z);
  // Ridges mark the border between two slopes, with two passes through each where the ridge sinks to the floor.
  const along = smooth(260, 420, r) * (1 - smooth(WORLD_RADIUS - 160, WORLD_RADIUS, r));
  const passes = 1 - Math.max(Math.exp(-(((r - 560) / 70) ** 2)), Math.exp(-(((r - 980) / 80) ** 2)));
  const ridge = Math.exp(-((edge / 5.5) ** 2)) * along * passes;
  const higher = Math.max(slopeY(main, r), slopeY(other, r));
  y = lerp(y, higher + Math.min(26, -higher * 0.55), ridge * 0.85);
  // Relief: broad swells, then rock, less of both on the summit so the arrival water has a calm floor.
  const calm = smooth(SUMMIT_RADIUS * 0.6, SUMMIT_RADIUS * 2.2, r);
  // (shallow ground swells less than deep ground: a reef terrace must not climb out of the sea)
  y += (fbm(x * 0.0032 + 11.3, z * 0.0032 - 4.1, seed, 4) - 0.5) * Math.min(34, -y * 0.5) * (0.25 + 0.75 * calm);
  y += (fbm(x * 0.021 - 7.7, z * 0.021 + 2.9, seed + 77, 4) - 0.5) * Math.min(7, -y * 0.17) * (0.3 + 0.7 * calm);
  if (reef > 0) {
    y += reef * reefRelief(x, z, r, seed);
    // no reef grows out of the sea: what would rise above seven metres is eased down, and keeps a top five metres under
    if (y > -7) y = lerp(y, -7 + (y + 7) * 0.4, reef);
    // the wall comes down in shelves: level ledges a few metres apart, with a steep face between them
    const wall = reef * smooth(REEF.wall - 20, REEF.wall, r) * (1 - smooth(REEF.foot + 10, REEF.foot + 90, r));
    if (wall > 0) {
      const q = 6.5;
      // (the ledges wander: a wall whose steps ran level and straight read as a flight of stairs)
      const t = y / q + (fbm(x * 0.01 + 8.8, z * 0.01 - 1.9, seed + 613, 2) - 0.5) * 1.4 + (fbm(x * 0.045 - 3.3, z * 0.045 + 6.1, seed + 617, 3) - 0.5) * 1.5;
      const stepped = (Math.floor(t) + smooth(0.32, 0.62, t - Math.floor(t))) * q;
      y = lerp(y, stepped, wall * 0.8);
    }
  }
  // The charted ocean ends in a rising rim, so nobody swims off the edge of the data.
  y += smooth(WORLD_RADIUS - 40, WORLD_RADIUS + 220, r) * 120;
  return Math.min(y, -3.5);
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
      // The eras float over the summit and level nothing. On the reef the ground is a living floor, not a display
      // floor: a landmark keeps a level court at its heart and no more, and a garden only eases the ground it is on.
      if (c.e === "surface") continue;
      const sig = c.key.startsWith("sig:");
      const w = c.e !== "reef" ? 1 - smooth(c.r * 0.92, c.r * 1.9, d) : sig ? 1 - smooth(Math.min(30, c.r * 0.5), Math.min(54, c.r * 0.9), d) : 0.55 * (1 - smooth(c.r * 0.6, c.r * 1.4, d));
      if (w <= 0) continue;
      wMax = Math.max(wMax, w);
      wSum += w;
      ySum += w * c.y;
    }
    return wSum > 0 ? lerp(base, ySum / wSum, wMax) : base;
  }
  /** How far the ground here is rock and not sand; a levelled court is paved by whoever builds on it, so it reads as sand. */
  rock(x: number, z: number): number {
    return reefRock(x, z, this.seed);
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
