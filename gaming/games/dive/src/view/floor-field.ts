// The shape of one square of the seabed, as plain numbers.
//
// A square of the finest seabed is forty thousand heights of the ground, as many readings of its rock, and under the
// reef the sinking of the ground beneath the rock that is built over it: a third of a second on the thread that
// draws the sea, which a visitor felt as a stall each time a square under them was made finer (the outside review of
// 9 December 2026, finding E01; measured that day at 340 to 370 ms). Nothing in it needs the renderer, so it is
// written here apart, and a worker makes it (floor.worker.ts) while the page goes on drawing. The same square comes
// out whichever thread makes it.
import { type Terrain, sectorAt } from "../data/terrain";
import type { Eco } from "../data/types";
import { crustShare, sunkAmong } from "./reef/crust-field";

/** The colour of the ground of each slope, before the water takes the red out of it. */
export const GROUND: Record<Eco, readonly [number, number, number]> = {
  surface: [0.86, 0.81, 0.7],
  reef: [0.86, 0.81, 0.7],
  city: [0.74, 0.68, 0.56],
  inv: [0.62, 0.6, 0.54],
  lib: [0.44, 0.47, 0.5],
  abyss: [0.2, 0.21, 0.25],
  trade: [0.76, 0.64, 0.46],
};

/** How many cells a side a square has, by how far its nearest edge is from the diver: a metre between samples under the diver, where a patch reef's flank and a groove's edge are read from close. */
export const cellsAt = (d: number): number => (d < 24 ? 200 : d < 90 ? 100 : d < 240 ? 50 : 25);

export interface FloorShape {
  position: Float32Array;
  normal: Float32Array;
  colour: Float32Array;
  rock: Float32Array;
  index: Uint32Array;
  /** the sphere the square lies in */
  centre: [number, number, number];
  radius: number;
}

/**
 * The square `cx, cz` of the seabed, `size` metres a side and `cells` cells across. Where `under` is given the
 * ground is sunk beneath the reef's built rock (view/reef/crust-field.ts), all but where it says the rock is kept away.
 */
export function floorShape(terrain: Terrain, size: number, cx: number, cz: number, cells: number, under?: { clear(x: number, z: number): boolean }): FloorShape {
  const step = size / cells;
  const x0 = cx * size;
  const z0 = cz * size;
  const n = cells + 1;
  // heights one sample past every edge, for the normals
  const w = n + 2;
  const h = new Float32Array(w * w);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) h[j * w + i] = terrain.height(x0 + (i - 1) * step, z0 + (j - 1) * step);
  const ring = 4 * cells;
      // the rock's share of every point, one past every edge as the heights are (asked for only where the ground is
  // rock, and then for the four places the steepness is read from), and the ground's rock itself
  const height = (x: number, z: number): number => terrain.height(x, z);
  const rocks = new Float32Array(w * w);
  const share = under ? new Float32Array(w * w) : undefined;
  for (let j = 0; j < w; j++)
    for (let i = 0; i < w; i++) {
      const x = x0 + (i - 1) * step;
      const z = z0 + (j - 1) * step;
      const rocky = terrain.rock(x, z);
      rocks[j * w + i] = rocky;
      if (share && under && rocky > 0.3 && !under.clear(x, z)) share[j * w + i] = crustShare(height, rocky, x, z);
    }
  const positions = new Float32Array((n * n + ring) * 3);
  const normals = new Float32Array((n * n + ring) * 3);
  const colours = new Float32Array((n * n + ring) * 3);
  const rock = new Float32Array(n * n + ring);
  let min = Infinity;
  let max = -Infinity;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const o = (j * n + i) * 3;
      const x = x0 + i * step;
      const z = z0 + j * step;
      let y = h[(j + 1) * w + i + 1]!;
      const rocky = rocks[(j + 1) * w + i + 1]!;
      if (share) y -= sunkAmong(share, w, i + 1, j + 1);
      positions[o] = x;
      positions[o + 1] = y;
      positions[o + 2] = z;
      min = Math.min(min, y);
      max = Math.max(max, y);
      const dx = h[(j + 1) * w + i + 2]! - h[(j + 1) * w + i]!;
      const dz = h[(j + 2) * w + i + 1]! - h[j * w + i + 1]!;
      const l = Math.hypot(dx, 2 * step, dz);
      normals[o] = -dx / l;
      normals[o + 1] = (2 * step) / l;
      normals[o + 2] = -dz / l;
      rock[j * n + i] = rocky;
      const s = sectorAt(x, z);
      const a = Math.hypot(x, z) < 150 ? GROUND.surface : GROUND[s.main.eco];
      const b = GROUND[s.other.eco];
      const t = Math.hypot(x, z) < 150 ? 0 : s.blend;
      colours[o] = a[0] + (b[0] - a[0]) * t;
      colours[o + 1] = a[1] + (b[1] - a[1]) * t;
      colours[o + 2] = a[2] + (b[2] - a[2]) * t;
    }
  const index = new Uint32Array((cells * cells + ring) * 6);
  let q = 0;
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++) {
      const a = j * n + i;
      index[q++] = a;
      index[q++] = a + n;
      index[q++] = a + 1;
      index[q++] = a + 1;
      index[q++] = a + n;
      index[q++] = a + n + 1;
    }
  // the skirt: the edge again, a few metres lower, joined to the edge
  const edge: number[] = [];
  for (let i = 0; i < cells; i++) edge.push(i);
  for (let j = 0; j < cells; j++) edge.push(j * n + cells);
  for (let i = cells; i > 0; i--) edge.push(cells * n + i);
  for (let j = cells; j > 0; j--) edge.push(j * n);
  const drop = step * 1.6 + 1;
  edge.forEach((v, e) => {
    const o = (n * n + e) * 3;
    positions[o] = positions[v * 3]!;
    positions[o + 1] = positions[v * 3 + 1]! - drop;
    positions[o + 2] = positions[v * 3 + 2]!;
    normals.set(normals.subarray(v * 3, v * 3 + 3), o);
    colours.set(colours.subarray(v * 3, v * 3 + 3), o);
    rock[n * n + e] = rock[v]!;
  });
  for (let e = 0; e < ring; e++) {
    const a = edge[e]!;
    const b = edge[(e + 1) % ring]!;
    const c = n * n + e;
    const d = n * n + ((e + 1) % ring);
    index[q++] = a;
    index[q++] = b;
    index[q++] = c;
    index[q++] = b;
    index[q++] = d;
    index[q++] = c;
  }
  return { position: positions, normal: normals, colour: colours, rock, index, centre: [x0 + size / 2, (min + max) / 2 - drop / 2, z0 + size / 2], radius: Math.hypot(size * 0.71, (max - min) / 2 + drop) };
}
