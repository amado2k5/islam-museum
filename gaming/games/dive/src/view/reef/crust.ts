// The rock of the reef as a body with a shape of its own, where the ground was a painted slope.
//
// The ground of data/terrain.ts is a field of heights: one height at each point, a metre apart under the diver. It
// gives the reef its plan (where the spurs lie and how the grooves wind) and cannot give it a face: a wall of it is
// a flat ramp with a photograph of rubble on it, and nothing on it can overhang. The outside review of 8 December
// 2026 named exactly that (findings D01 and D07): a picture of cracks on a shape that has none.
//
// So wherever the ground is reef rock and steep (the walls of the grooves, their rims, the drop of the reef), the
// rock is built again as a solid: a crust of limestone over the ground, thick and thin in lumps at three sizes,
// stepped out in shelves that overhang the wall beneath them. The crust is defined at every point of space (is
// this point rock or water?), and its surface is found by cutting space into small cubes and joining the points
// where rock meets water: so a shelf can jut out and a hollow can run in under it. Where it stands the painted
// ground is sunk out of sight beneath it (view/floor.ts), so a wall is this rock and nothing else; where the
// ground levels out it ends in a low lip of rock; and it leaves the sand and the flat of the reef alone (there
// the ground lies as a height should, and the stones and colonies that stand on it stay where they are).
//
// It is made in squares, the nearest first, at two finenesses: cubes a third of a metre across round the diver,
// twice that farther off. The same rule gives the same rock on every machine: it depends on the place and the seed.
//
// What stands on a wall stands on this, not on the ground under it: the corals take their footing from its
// surface (`spots`), and a diver is stopped by it (`floor`: the top of the rock at a place, so no one swims in
// under a shelf, which is a matter for a later day).
import * as THREE from "three/webgpu";
import type { Terrain } from "../../data/terrain";
import type { Pair } from "../media";
import { fbm3 } from "./forms";
import { builtRockMaterial } from "./rocks";

/** The measures of the crust, metres. */
export const CRUST = {
  /** how thick it lies on rock before its lumps, and the least it is anywhere */
  base: 0.34,
  least: 0.12,
  lump: 0.56,
  knob: 0.22,
  pit: 0.07,
  /** how far a shelf steps out from a wall, at most */
  shelf: 0.8,
  /** from one shelf up to the next, about */
  storey: 2.1,
  /** how deep under the ground its surface is put where it does not stand (and so is never seen), and below
   * what depth its faces are not made at all; how far the painted ground is sunk beneath it where it does */
  sunk: 1.6,
  unmade: 1.3,
  under: 1,
  /** the cosine below which a slope is counted no steeper: so no spike of rock stands on a sheer place */
  steepest: 0.45,
  /** metres: how far to either side "how steep is the ground" is read (near, so that the two walls of a narrow
   * groove do not cancel each other), and between which slopes the crust comes in */
  wide: 1,
  slope: [0.4, 0.85],
} as const;
/** The most the crust can stand above the ground beneath it, metres (measured upward, on the steepest ground). */
const REACH = (CRUST.base + CRUST.lump * 0.5 + CRUST.knob * 0.5 + CRUST.pit * 0.5) / CRUST.steepest + 0.25;

const clamp01 = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);
const smooth = (a: number, b: number, v: number): number => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * How far the rock steps out at a height, on ground steep enough to carry a shelf: nothing just under a shelf,
 * its full reach at the shelf's lip, easing back to the wall above it. Shelves wander up and down along a wall
 * and come and go, so no line of them runs level round a spur.
 */
export function shelfAt(x: number, y: number, z: number, seed: number): number {
  // (in stretches of a few metres; and a shelf climbs and dips by more than its own height along ten metres of
  // wall, so that none is a level line drawn round a spur)
  const there = smooth(0.42, 0.6, fbm3(x * 0.21, y * 0.11, z * 0.21, seed + 309, 2));
  if (there <= 0) return 0;
  const t = y / CRUST.storey + fbm3(x * 0.09, 0.5, z * 0.09, seed + 307, 2) * 2.6;
  const f = t - Math.floor(t);
  // (the underside rises over a third of the storey: steeper than that, and cubes of this size cannot hold its face)
  // (and it juts by a different amount every half metre along it: its edge is broken, not ruled)
  const broken = 0.35 + 0.9 * fbm3(x * 1.1, y * 0.7, z * 1.1, seed + 311, 2);
  return CRUST.shelf * there * broken * smooth(0, 0.32, f) * (1 - smooth(0.4, 1, f));
}
/** How thick the crust lies at a point, measured square to the ground, and how deep in a hollow the point is (0..1). */
export function thickAt(x: number, y: number, z: number, seed: number): { thick: number; cavity: number } {
  const lump = fbm3(x * 0.33, y * 0.33, z * 0.33, seed + 301, 2) - 0.5;
  const knob = fbm3(x * 1.13, y * 1.13, z * 1.13, seed + 303, 2) - 0.5;
  const pit = fbm3(x * 3.1, y * 3.1, z * 3.1, seed + 305, 1) - 0.5;
  // (ridges: the crust is creased where two lumps meet, as rock that grew in heads is)
  const crease = Math.abs(fbm3(x * 0.71, y * 0.71, z * 0.71, seed + 311, 2) - 0.5);
  return {
    // (never thinner than a hand: the ground beneath does not show through its rock)
    thick: Math.max(CRUST.least, CRUST.base + lump * CRUST.lump + knob * CRUST.knob + pit * CRUST.pit - smooth(0.05, 0, crease) * 0.14),
    cavity: clamp01(0.42 - knob * 1.5 - pit * 1.7 - lump * 0.5 + smooth(0.06, 0, crease) * 0.4),
  };
}

interface Level {
  /** the side of one cube, metres */
  cell: number;
  /** cubes along one side of a square */
  cells: number;
}
/**
 * How much of the crust stands at a place (0..1), by the ground alone: reef rock (`rock` is the ground's own share
 * of it there, data/terrain.ts), and steep as read over `CRUST.wide` to either side.
 */
export function crustShare(height: (x: number, z: number) => number, rock: number, x: number, z: number): number {
  const r = smooth(0.3, 0.6, rock);
  if (r <= 0) return 0;
  const W = CRUST.wide;
  const wx = (height(x + W, z) - height(x - W, z)) / (2 * W);
  const wz = (height(x, z + W) - height(x, z - W)) / (2 * W);
  return r * smooth(CRUST.slope[0], CRUST.slope[1], Math.hypot(wx, wz));
}
/** How present the crust is for a share: it comes up out of the ground between these. */
const present = (share: number): number => smooth(0.45, 0.6, share);
/** And how much of its thickness it has: none where it comes up, all of it where the ground is fully its own, so
 * that it swells out of the reef toward a rim and does not end there in a kerb. */
const swollen = (share: number): number => smooth(0.58, 0.97, share);
/** How far the painted ground is sunk beneath the crust for a share (only where the crust stands whole above it). */
export const sunkUnder = (share: number): number => CRUST.under * smooth(0.82, 0.97, share);
/**
 * How far one point of the painted ground goes down, given the crust's share at every point of its lattice (`w` to
 * a side): by the least share among the point and the eight round it. A point next to sand therefore stays where
 * it is, and no face of the ground slopes down from the sand's edge into a moat that the rock does not cover.
 */
export function sunkAmong(share: ArrayLike<number>, w: number, i: number, j: number): number {
  let least = 1;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) least = Math.min(least, share[(j + b) * w + i + a] ?? 0);
  return sunkUnder(least);
}

/** Round the diver, and farther off: a square of the second is four of the first. */
export const FINE: Level = { cell: 0.25, cells: 50 };
export const COARSE: Level = { cell: 0.5, cells: 50 };

/** Where the crust is not wanted, and where it is to stand without shelves (the way through a passage). */
export interface Bounds {
  clear(x: number, z: number): boolean;
  calm(x: number, z: number): boolean;
}

/** The ground under and round one square, read once: its height, how much of it carries crust, how steep, and which way is uphill. */
export class Ground {
  readonly step: number;
  readonly x0: number;
  readonly z0: number;
  readonly n: number;
  readonly h: Float32Array;
  /** 0..1: how much of the crust stands here (reef rock, and steep) */
  readonly rock: Float32Array;
  readonly cos: Float32Array;
  readonly ux: Float32Array;
  readonly uz: Float32Array;
  readonly shelfy: Float32Array;
  readonly low: Float32Array;
  readonly high: Float32Array;
  readonly most: Float32Array;
  any = false;
  constructor(terrain: Terrain, x0: number, z0: number, size: number, step: number, bounds: Bounds) {
    // (far enough past the square that a shelf read from uphill, and the slope read round it, see the same ground
    // from either side of the line between two squares)
    const W = Math.round(CRUST.wide / step);
    const M = W + 4;
    this.step = step;
    this.x0 = x0 - M * step;
    this.z0 = z0 - M * step;
    const n = (this.n = Math.round(size / step) + 1 + 2 * M);
    this.h = new Float32Array(n * n);
    this.rock = new Float32Array(n * n);
    this.cos = new Float32Array(n * n);
    this.ux = new Float32Array(n * n);
    this.uz = new Float32Array(n * n);
    this.shelfy = new Float32Array(n * n);
    this.low = new Float32Array(n * n);
    this.high = new Float32Array(n * n);
    this.most = new Float32Array(n * n);
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        const x = this.x0 + a * step;
        const z = this.z0 + b * step;
        this.h[b * n + a] = terrain.height(x, z);
        this.rock[b * n + a] = bounds.clear(x, z) ? 0 : smooth(0.3, 0.6, terrain.rock(x, z));
        this.shelfy[b * n + a] = bounds.calm(x, z) ? 0 : 1;
      }
    const at = (a: number, b: number): number => this.h[Math.min(n - 1, Math.max(0, b)) * n + Math.min(n - 1, Math.max(0, a))]!;
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        const k = b * n + a;
        const gx = (at(a + 1, b) - at(a - 1, b)) / (2 * step);
        const gz = (at(a, b + 1) - at(a, b - 1)) / (2 * step);
        this.cos[k] = Math.max(CRUST.steepest, 1 / Math.sqrt(1 + gx * gx + gz * gz));
        // how steep, and which way is uphill, read over a wider reach: so that the rim of a wall and the sand at
        // its foot know the wall is there
        const wx = (at(a + W, b) - at(a - W, b)) / (2 * W * step);
        const wz = (at(a, b + W) - at(a, b - W)) / (2 * W * step);
        const w = Math.hypot(wx, wz);
        const m = w > 1e-6 ? smooth(0.28, 0.95, w) / w : 0;
        this.ux[k] = wx * m;
        this.uz[k] = wz * m;
        this.rock[k]! *= smooth(CRUST.slope[0], CRUST.slope[1], w);
        if (this.rock[k]! > 0) this.any = true;
      }
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        let lo = 1e9;
        let hi = -1e9;
        let most = 0;
        for (let j = -2; j <= 2; j++)
          for (let i = -2; i <= 2; i++) {
            const v = at(a + i, b + j);
            if (v < lo) lo = v;
            if (v > hi) hi = v;
            most = Math.max(most, this.rock[Math.min(n - 1, Math.max(0, b + j)) * n + Math.min(n - 1, Math.max(0, a + i))]!);
          }
        const k = b * n + a;
        this.low[k] = lo;
        this.high[k] = hi;
        this.most[k] = most;
      }
  }
  /** One of the fields at a place between the points it was read at. */
  read(field: Float32Array, x: number, z: number): number {
    const n = this.n;
    const fa = Math.min(n - 1.001, Math.max(0, (x - this.x0) / this.step));
    const fb = Math.min(n - 1.001, Math.max(0, (z - this.z0) / this.step));
    const a = Math.floor(fa);
    const b = Math.floor(fb);
    const u = fa - a;
    const v = fb - b;
    const k = b * n + a;
    return (field[k]! * (1 - u) + field[k + 1]! * u) * (1 - v) + (field[k + n]! * (1 - u) + field[k + n + 1]! * u) * v;
  }
  /** The nearest point the ground was read at. */
  node(x: number, z: number): number {
    const n = this.n;
    return Math.min(n - 1, Math.max(0, Math.round((z - this.z0) / this.step))) * n + Math.min(n - 1, Math.max(0, Math.round((x - this.x0) / this.step)));
  }
}

/** Rock or water? Less than zero in rock, more in water, and near zero the distance to the rock's face in metres, roughly. */
function field(g: Ground, seed: number, x: number, y: number, z: number, bare: boolean): number {
  if (bare) return (y - g.read(g.h, x, z) + CRUST.sunk) * g.read(g.cos, x, z);
  // a shelf: the wall is read from farther into the hill, and so stands farther out here
  const s = shelfAt(x, y, z, seed) * g.read(g.shelfy, x, z);
  const qx = x + g.read(g.ux, x, z) * s;
  const qz = z + g.read(g.uz, x, z) * s;
  // (it stands wherever the place itself or the place uphill of it is its ground: so a shelf may hang out over the
  // sand at a wall's foot, and the rim of a wall is not left bare where a shelf reads past it)
  // (and its edge wanders: no line of it runs true along a rim)
  const share = Math.max(g.read(g.rock, x, z), g.read(g.rock, qx, qz)) + (fbm3(x * 0.6, 0.3, z * 0.6, seed + 313, 2) - 0.5) * 0.3;
  const p = present(share);
  const cos = g.read(g.cos, qx, qz);
  const over = (y - g.read(g.h, qx, qz)) * cos;
  if (p <= 0) return over + CRUST.sunk * cos;
  return over - (p * thickAt(x, y, z, seed).thick * swollen(share) - (1 - p) * CRUST.sunk * cos);
}

const rockAt = (g: Ground, seed: number, x: number, y: number, z: number): number => field(g, seed, x, y, z, false);

let scratch = new Float32Array(0);
let cellVertex = new Int32Array(0);

/**
 * The crust of one square as a shape: its surface found among cubes of `level.cell`. Null where the square has no
 * rock. Squares side by side share the cubes along their common edge and compute the same points on it, so the
 * crust is one surface across them.
 */
export function crustOf(terrain: Terrain, seed: number, level: Level, ix: number, iz: number, bounds: Bounds): { geometry: THREE.BufferGeometry | null; ground: Ground } {
  const { cell, cells: N } = level;
  const size = cell * N;
  const x0 = ix * size;
  const z0 = iz * size;
  const g = new Ground(terrain, x0 - cell, z0 - cell, size + cell, cell * 2, bounds);
  if (!g.any) return { geometry: null, ground: g };
  let lo = 1e9;
  let hi = -1e9;
  for (let k = 0; k < g.h.length; k++) {
    if (g.h[k]! < lo) lo = g.h[k]!;
    if (g.h[k]! > hi) hi = g.h[k]!;
  }
  // the heights of the cubes are the same in every square: a whole number of cells from the sea's level
  const reach = REACH;
  const k0 = Math.floor((lo - CRUST.sunk - 0.8) / cell);
  const NY = Math.ceil((hi + reach) / cell) - k0 + 1;
  // samples: i and j from 0 (one cube before the square) to N + 1, k from 0 to NY
  const SX = N + 2;
  const SY = NY + 1;
  const count = SX * SX * SY;
  if (scratch.length < count) scratch = new Float32Array(count);
  const F = scratch;
  const S = (i: number, j: number, k: number): number => (j * SX + i) * SY + k;
  for (let j = 0; j < SX; j++)
    for (let i = 0; i < SX; i++) {
      const x = x0 + (i - 1) * cell;
      const z = z0 + (j - 1) * cell;
      const node = g.node(x, z);
      const bare = g.most[node]! <= 0;
      const from = g.low[node]! - CRUST.sunk - 0.8;
      const to = g.high[node]! + reach;
      const o = (j * SX + i) * SY;
      for (let k = 0; k < SY; k++) {
        const y = (k0 + k) * cell;
        F[o + k] = y < from ? -1 : y > to ? 1 : field(g, seed, x, y, z, bare);
      }
    }
  // a point in every cube the surface passes through: the middle of where its edges cross the surface
  const CX = N + 1;
  const cubes = CX * CX * NY;
  if (cellVertex.length < cubes) cellVertex = new Int32Array(cubes);
  const V = cellVertex;
  const C = (i: number, j: number, k: number): number => (j * CX + i) * NY + k;
  const positions: number[] = [];
  const normals: number[] = [];
  const below: boolean[] = [];
  const corner = new Float32Array(8);
  for (let j = 0; j < CX; j++)
    for (let i = 0; i < CX; i++)
      for (let k = 0; k < NY; k++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const v = F[S(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))]!;
          corner[c] = v;
          if (v < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) {
          V[C(i, j, k)] = -1;
          continue;
        }
        let px = 0;
        let py = 0;
        let pz = 0;
        let crossings = 0;
        for (let e = 0; e < 12; e++) {
          const a = EDGE_A[e]!;
          const b = EDGE_B[e]!;
          const fa = corner[a]!;
          const fb = corner[b]!;
          if (fa < 0 === fb < 0) continue;
          const t = fa / (fa - fb);
          px += (a & 1) + ((b & 1) - (a & 1)) * t;
          pz += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          py += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
          crossings++;
        }
        const x = x0 + (i - 1 + px / crossings) * cell;
        const y = (k0 + k + py / crossings) * cell;
        const z = z0 + (j - 1 + pz / crossings) * cell;
        // which way the rock faces here: toward the water, by how the eight corners differ
        const nx = corner[1]! + corner[3]! + corner[5]! + corner[7]! - corner[0]! - corner[2]! - corner[4]! - corner[6]!;
        const nz = corner[2]! + corner[3]! + corner[6]! + corner[7]! - corner[0]! - corner[1]! - corner[4]! - corner[5]!;
        const ny = corner[4]! + corner[5]! + corner[6]! + corner[7]! - corner[0]! - corner[1]! - corner[2]! - corner[3]!;
        const nl = Math.hypot(nx, ny, nz) || 1;
        V[C(i, j, k)] = positions.length / 3;
        positions.push(x, y, z);
        normals.push(nx / nl, ny / nl, nz / nl);
        below.push(y < g.read(g.h, x, z) - CRUST.unmade);
      }
  if (!positions.length) return { geometry: null, ground: g };
  // a face wherever an edge between two samples crosses the surface: the four cubes round that edge are joined.
  // Each edge belongs to the square its lower sample lies in, so no face is made twice.
  const index: number[] = [];
  // (the four are listed anticlockwise as seen from the far end of the edge's axis: so the face looks that way
  // when the rock is at the edge's near end, and is turned over when the rock is at its far end)
  const quad = (a: number, b: number, c: number, d: number, rockNear: boolean): void => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (below[a] && below[b] && below[c] && below[d]) return;
    if (rockNear) index.push(a, b, c, a, c, d);
    else index.push(a, c, b, a, d, c);
  };
  for (let j = 1; j <= N; j++)
    for (let i = 1; i <= N; i++)
      for (let k = 1; k < NY; k++) {
        const here = F[S(i, j, k)]! < 0;
        if (here !== F[S(i + 1, j, k)]! < 0) quad(V[C(i, j - 1, k - 1)]!, V[C(i, j - 1, k)]!, V[C(i, j, k)]!, V[C(i, j, k - 1)]!, here);
        if (here !== F[S(i, j + 1, k)]! < 0) quad(V[C(i - 1, j, k - 1)]!, V[C(i, j, k - 1)]!, V[C(i, j, k)]!, V[C(i - 1, j, k)]!, here);
        if (here !== F[S(i, j, k + 1)]! < 0) quad(V[C(i - 1, j - 1, k)]!, V[C(i - 1, j, k)]!, V[C(i, j, k)]!, V[C(i, j - 1, k)]!, here);
      }
  if (!index.length) return { geometry: null, ground: g };
  // only the points a face uses are kept
  const used = new Int32Array(positions.length / 3).fill(-1);
  let n = 0;
  for (const v of index) if (used[v] === -1) used[v] = n++;
  const P = new Float32Array(n * 3);
  const Nn = new Float32Array(n * 3);
  const cavity = new Float32Array(n);
  for (let v = 0; v < used.length; v++) {
    const u = used[v]!;
    if (u < 0) continue;
    P.set(positions.slice(v * 3, v * 3 + 3), u * 3);
    Nn.set(normals.slice(v * 3, v * 3 + 3), u * 3);
    // the underside of a shelf is a hollow too: what looks down sees little of the sky
    cavity[u] = clamp01(thickAt(positions[v * 3]!, positions[v * 3 + 1]!, positions[v * 3 + 2]!, seed).cavity + smooth(0.1, -0.5, normals[v * 3 + 1]!) * 0.25);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(P, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(Nn, 3));
  geometry.setAttribute("cavity", new THREE.BufferAttribute(cavity, 1));
  geometry.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(index, (v) => used[v]!) : Uint16Array.from(index, (v) => used[v]!), 1));
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return { geometry, ground: g };
}
// the twelve edges of a cube, by the numbers of their two corners (bit 0: x, bit 1: z, bit 2: y)
const EDGE_A = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3];
const EDGE_B = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];

interface Square {
  mesh: THREE.Mesh | null;
  ground: Ground;
  /** the points of its surface that stand clear of the ground: x, y, z and which way the rock faces, six numbers each */
  spots?: Float32Array;
}
export interface Spot {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
}

/** The crust round the diver: squares made one at a time, the nearest first, and let go when left behind. */
export class Crust {
  readonly group = new THREE.Group();
  private readonly material: THREE.MeshStandardNodeMaterial;
  private readonly fine = new Map<string, Square>();
  private readonly coarse = new Map<string, Square>();
  /** milliseconds the slowest square took to make, and how many were made */
  slowest = 0;
  made = 0;
  private at = { x: 1e9, z: 1e9 };
  constructor(
    private readonly terrain: Terrain,
    private readonly seed: number,
    stone: Pair,
    readonly bounds: Bounds,
    /** metres: within `fine` the finer squares; within `coarse` squares are made as the diver nears; none is kept past `keep` */
    private readonly reach: { fine: number; coarse: number; keep: number },
  ) {
    this.group.name = "crust";
    this.material = builtRockMaterial(stone, 0.85, 0.16);
  }

  private make(level: Level, i: number, j: number): Square {
    const squares = level === FINE ? this.fine : this.coarse;
    const key = `${i},${j}`;
    const have = squares.get(key);
    if (have) return have;
    const t0 = performance.now();
    const { geometry, ground } = crustOf(this.terrain, this.seed, level, i, j, this.bounds);
    let mesh: THREE.Mesh | null = null;
    if (geometry) {
      mesh = new THREE.Mesh(geometry, this.material);
      mesh.name = `crust:${level === FINE ? "fine" : "coarse"}:${key}`;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      mesh.visible = level === COARSE;
      this.group.add(mesh);
      this.slowest = Math.max(this.slowest, performance.now() - t0);
      this.made++;
    }
    const square: Square = { mesh, ground };
    squares.set(key, square);
    return square;
  }

  /** Make at most one square (the nearest that is wanted and missing). Returns true while more are wanted. */
  update(x: number, z: number): boolean {
    this.at = { x, z };
    const big = COARSE.cell * COARSE.cells;
    const small = FINE.cell * FINE.cells;
    const span = Math.ceil(this.reach.coarse / big);
    const cx = Math.floor(x / big);
    const cz = Math.floor(z / big);
    const wantFine = new Set<string>();
    let best: { level: Level; i: number; j: number; d: number } | undefined;
    let pending = 0;
    const far = (i: number, j: number, size: number): number => Math.hypot(Math.max(i * size - x, 0, x - (i + 1) * size), Math.max(j * size - z, 0, z - (j + 1) * size));
    for (let i = cx - span; i <= cx + span; i++)
      for (let j = cz - span; j <= cz + span; j++) {
        const d = far(i, j, big);
        if (d > this.reach.coarse) continue;
        const have = this.coarse.get(`${i},${j}`);
        if (!have) {
          pending++;
          if (!best || d < best.d) best = { level: COARSE, i, j, d };
        }
        // close by, the square is wanted as its four finer squares; it stands until all four are made
        if (d >= this.reach.fine) continue;
        let ready = have !== undefined;
        for (let a = 0; a < 2; a++)
          for (let b = 0; b < 2; b++) {
            const fi = i * 2 + a;
            const fj = j * 2 + b;
            const fk = `${fi},${fj}`;
            wantFine.add(fk);
            if (this.fine.has(fk)) continue;
            ready = false;
            pending++;
            const fd = far(fi, fj, small) + (have ? 0 : 1e3);
            if (!best || fd < best.d) best = { level: FINE, i: fi, j: fj, d: fd };
          }
        if (have?.mesh) have.mesh.visible = !ready;
        for (let a = 0; a < 2; a++)
          for (let b = 0; b < 2; b++) {
            const sq = this.fine.get(`${i * 2 + a},${j * 2 + b}`);
            if (sq?.mesh) sq.mesh.visible = ready;
          }
      }
    // what is left behind is let go: the finer squares as soon as the diver is past them, the others far off
    for (const [key, sq] of this.fine) if (!wantFine.has(key)) this.drop(this.fine, key, sq);
    for (const [key, sq] of this.coarse) {
      const [i, j] = key.split(",").map(Number) as [number, number];
      const d = far(i, j, big);
      if (d > this.reach.keep) this.drop(this.coarse, key, sq);
      else if (d >= this.reach.fine && sq.mesh) sq.mesh.visible = true;
    }
    if (best) this.make(best.level, best.i, best.j);
    return pending > 1;
  }

  /** Make every square wanted round a place, now (for a picture, or the first sight of the sea: not while swimming). */
  fill(x: number, z: number): void {
    for (let i = 0; i < 400 && this.update(x, z); i++);
    this.update(x, z);
  }

  private drop(squares: Map<string, Square>, key: string, sq: Square): void {
    if (sq.mesh) {
      this.group.remove(sq.mesh);
      sq.mesh.geometry.dispose();
    }
    squares.delete(key);
  }

  /** The ground as the crust read it at a place: from the finer square if that is made, else the other (made if it is not). */
  private groundAt(x: number, z: number): Ground {
    const small = FINE.cell * FINE.cells;
    const fine = this.fine.get(`${Math.floor(x / small)},${Math.floor(z / small)}`);
    if (fine) return fine.ground;
    const big = COARSE.cell * COARSE.cells;
    return this.make(COARSE, Math.floor(x / big), Math.floor(z / big)).ground;
  }

  /** True where the rock stands as a body of its own over the ground: what would stand on the ground here stands on that instead. */
  covers(x: number, z: number): boolean {
    const big = COARSE.cell * COARSE.cells;
    const g = this.make(COARSE, Math.floor(x / big), Math.floor(z / big)).ground;
    return g.any && g.read(g.rock, x, z) > 0.55;
  }

  /**
   * The points of the rock's surface within a rectangle of the map, in an order that is the same every time: where
   * a colony can take hold of a wall, a rim or the top of a shelf. From the coarser squares, so that the same
   * footings are found whether or not the diver is near (a hand's breadth from the finer surface, no more).
   */
  spots(x0: number, z0: number, x1: number, z1: number): Spot[] {
    const big = COARSE.cell * COARSE.cells;
    const out: Spot[] = [];
    for (let i = Math.floor(x0 / big); i <= Math.floor((x1 - 1e-6) / big); i++)
      for (let j = Math.floor(z0 / big); j <= Math.floor((z1 - 1e-6) / big); j++) {
        const sq = this.make(COARSE, i, j);
        if (!sq.mesh) continue;
        if (!sq.spots) {
          const p = sq.mesh.geometry.getAttribute("position");
          const n = sq.mesh.geometry.getAttribute("normal");
          const kept: number[] = [];
          for (let v = 0; v < p.count; v++) {
            const x = p.getX(v);
            const y = p.getY(v);
            const z = p.getZ(v);
            if (y < sq.ground.read(sq.ground.h, x, z) + 0.04) continue;
            kept.push(x, y, z, n.getX(v), n.getY(v), n.getZ(v));
          }
          sq.spots = Float32Array.from(kept);
        }
        const s = sq.spots;
        for (let k = 0; k < s.length; k += 6) {
          if (s[k]! < x0 || s[k]! >= x1 || s[k + 2]! < z0 || s[k + 2]! >= z1) continue;
          out.push({ x: s[k]!, y: s[k + 1]!, z: s[k + 2]!, nx: s[k + 3]!, ny: s[k + 4]!, nz: s[k + 5]! });
        }
      }
    return out;
  }

  /**
   * No lower than this may a diver go at a place: the top of the rock there, found by coming down on it from
   * above (so the lip of a shelf stops a diver as a wall does, and no one is let in beneath it).
   */
  floor(x: number, z: number): number {
    const h = this.terrain.height(x, z);
    if (Math.hypot(x - this.at.x, z - this.at.z) > this.reach.coarse) return h;
    const g = this.groundAt(x, z);
    if (!g.any) return h;
    const node = g.node(x, z);
    if (g.most[node]! <= 0) return h;
    const STEP = 0.12;
    let above = g.high[node]! + REACH;
    if (rockAt(g, this.seed, x, above, z) < 0) return above;
    for (let y = above - STEP; y > h - STEP; y -= STEP) {
      if (rockAt(g, this.seed, x, y, z) >= 0) {
        above = y;
        continue;
      }
      // (between the last water and the first rock: halved four times, to under a centimetre)
      let lo = y;
      let hi = above;
      for (let i = 0; i < 4; i++) {
        const mid = (lo + hi) / 2;
        if (rockAt(g, this.seed, x, mid, z) < 0) lo = mid;
        else hi = mid;
      }
      return Math.max(h, hi);
    }
    return h;
  }

  get triangles(): number {
    let n = 0;
    for (const sq of [...this.fine.values(), ...this.coarse.values()]) if (sq.mesh?.visible) n += (sq.mesh.geometry.index?.count ?? 0) / 3;
    return n;
  }

  info(): Record<string, unknown> {
    const shown = (m: Map<string, Square>): number => [...m.values()].filter((s) => s.mesh?.visible).length;
    return { fine: this.fine.size, coarse: this.coarse.size, fineShown: shown(this.fine), coarseShown: shown(this.coarse), triangles: this.triangles, made: this.made, slowestMs: Math.round(this.slowest) };
  }

  dispose(): void {
    for (const [key, sq] of this.fine) this.drop(this.fine, key, sq);
    for (const [key, sq] of this.coarse) this.drop(this.coarse, key, sq);
    this.material.dispose();
  }
}
