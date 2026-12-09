// The ground of the fore-reef and the rock that stands on its walls.
//
// The outside review of 8 December 2026 found the grooves of the reef to be cut trenches: evenly spaced, straight,
// of one section, with painted slopes for walls. These hold the ground to what replaced them (data/terrain.ts:
// spurs as lobes of unequal size, grooves between them with floors of sand) and the walls to having a body of
// their own (view/reef/crust.ts: rock that overhangs, joins across the squares it is made in, and is what a diver
// and a coral meet).
import * as THREE from "three/webgpu";
import { describe, expect, it } from "vitest";
import { Terrain, grooveAt, reefShare } from "../src/data/terrain";
import { COARSE, CRUST, Crust, crustOf, crustShare, FINE, sunkAmong, sunkUnder } from "../src/view/reef/crust";

const SEED = 20261208;
const OPEN = { clear: () => false, calm: () => false };
const terrain = new Terrain(SEED, []);

/** The grooves crossed by an arc of the fore-reef at a distance from the middle of the sea: where, and how wide (metres along the arc). */
function crossed(r: number): { mid: number[]; wide: number[] } {
  const mid: number[] = [];
  const wide: number[] = [];
  let from: number | undefined;
  for (let a = Math.PI / 2 - 0.5; a <= Math.PI / 2 + 0.5; a += 0.0005) {
    const g = grooveAt(Math.cos(a) * r, Math.sin(a) * r, r, SEED);
    const low = g.rise < 0.5 && g.depth > 2;
    if (low && from === undefined) from = a;
    else if (!low && from !== undefined) {
      mid.push(((a + from) / 2) * r);
      wide.push((a - from) * r);
      from = undefined;
    }
  }
  return { mid, wide };
}
const spread = (v: number[]): number => {
  const mean = v.reduce((s, x) => s + x, 0) / v.length;
  return Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / v.length) / mean;
};

describe("the grooves of the fore-reef", () => {
  it("are not a row of equal trenches: their spacing and their width vary along the reef", () => {
    for (const r of [470, 490]) {
      const { mid, wide } = crossed(r);
      expect(mid.length).toBeGreaterThan(15);
      const gaps = mid.slice(1).map((m, i) => m - mid[i]!);
      expect(spread(gaps)).toBeGreaterThan(0.15);
      expect(spread(wide)).toBeGreaterThan(0.3);
      expect(Math.max(...wide)).toBeGreaterThan(2.5 * Math.min(...wide));
    }
  });

  it("do not run straight down the slope: a groove is not where it was forty metres farther up", () => {
    // each groove at one distance, and how far along the reef the nearest groove at the other distance lies from
    // the place straight down the slope from it
    const up = crossed(460);
    const down = crossed(500);
    const shifts = up.mid.map((m) => Math.min(...down.mid.map((d) => Math.abs(d / 500 - m / 460) * 480)));
    const mean = shifts.reduce((s, v) => s + v, 0) / shifts.length;
    expect(mean).toBeGreaterThan(1.5);
    expect(Math.max(...shifts)).toBeGreaterThan(5);
  });

  it("have floors of sand between walls of rock, deep enough to swim in", () => {
    let floors = 0;
    let tops = 0;
    let depth = 0;
    for (const r of [455, 470, 490]) {
      for (let a = Math.PI / 2 - 0.5; a <= Math.PI / 2 + 0.5; a += 0.0005) {
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const g = grooveAt(x, z, r, SEED);
        if (g.across < g.floor - 0.7) {
          floors++;
          depth += g.depth;
          expect(terrain.rock(x, z)).toBeLessThan(0.3);
          expect(g.depth).toBeGreaterThan(2.5);
        } else if (g.rise > 0.95 && reefShare(x, z) === 1) {
          tops++;
          expect(terrain.rock(x, z)).toBeGreaterThan(0.6);
        }
      }
    }
    expect(floors).toBeGreaterThan(300);
    expect(tops).toBeGreaterThan(2000);
    expect(depth / floors).toBeGreaterThan(4);
  });

  it("are one unbroken ground: no step in it is a tear", () => {
    let worst = 0;
    for (let x = -60; x <= 60; x += 0.5)
      for (let z = 432; z <= 505; z += 0.25) {
        const h = terrain.height(x, z);
        worst = Math.max(worst, Math.abs(terrain.height(x + 0.25, z) - h), Math.abs(terrain.height(x, z + 0.25) - h));
      }
    // (the walls are stepped in ledges, and a ledge's riser is steep; a tear would be many metres)
    expect(worst).toBeLessThan(3);
  });

  it("are the same grooves every time they are asked for", () => {
    const a = { ...grooveAt(12.5, 470.25, Math.hypot(12.5, 470.25), SEED) };
    grooveAt(-30, 455, Math.hypot(-30, 455), SEED);
    expect(grooveAt(12.5, 470.25, Math.hypot(12.5, 470.25), SEED)).toEqual(a);
    expect(new Terrain(SEED, []).height(12.5, 470.25)).toBe(terrain.height(12.5, 470.25));
  });
});

describe("the rock of the walls", () => {
  // (a square that holds a wall of the groove the passage stands in, and the one beside it)
  const size = FINE.cell * FINE.cells;
  const ix = Math.floor(0.4 / size);
  const iz = Math.floor(444 / size);
  const wall = crustOf(terrain, SEED, FINE, ix, iz, OPEN);

  it("stands where the reef is steep rock, and nowhere else", () => {
    expect(wall.geometry).not.toBeNull();
    expect(wall.geometry!.index!.count / 3).toBeGreaterThan(1500);
    // the terrace before the court is sand and flat rock: none there, nor where a ruin has been given the ground
    expect(crustOf(terrain, SEED, FINE, Math.floor(3 / size), Math.floor(362 / size), OPEN).geometry).toBeNull();
    expect(crustOf(terrain, SEED, FINE, ix, iz, { clear: () => true, calm: () => false }).geometry).toBeNull();
  });

  it("keeps to the ground it stands on", () => {
    const p = wall.geometry!.getAttribute("position");
    for (let v = 0; v < p.count; v++) {
      const x = p.getX(v);
      const z = p.getZ(v);
      let top = terrain.height(x, z);
      for (let a = 0; a < 8; a++) top = Math.max(top, terrain.height(x + Math.cos(a * 0.785) * 1.3, z + Math.sin(a * 0.785) * 1.3));
      expect(p.getY(v)).toBeLessThan(top + 2.2);
      // (where it ends it goes down into the ground, under the painted floor, and is not made below that)
      expect(p.getY(v)).toBeGreaterThan(terrain.height(x, z) - CRUST.sunk - 0.6);
    }
  });

  it("has shelves that overhang, which a height over the ground cannot have", () => {
    const n = wall.geometry!.getAttribute("normal");
    let down = 0;
    for (let v = 0; v < n.count; v++) {
      expect(Math.hypot(n.getX(v), n.getY(v), n.getZ(v))).toBeCloseTo(1, 3);
      if (n.getY(v) < -0.2) down++;
    }
    expect(down / n.count).toBeGreaterThan(0.01);
    // and with the shelves taken off (the way through a passage), far fewer of its faces look down
    const calm = crustOf(terrain, SEED, FINE, ix, iz, { clear: () => false, calm: () => true }).geometry!;
    const cn = calm.getAttribute("normal");
    let calmDown = 0;
    for (let v = 0; v < cn.count; v++) if (cn.getY(v) < -0.2) calmDown++;
    expect(calmDown).toBeLessThan(down * 0.5);
  });

  it("is one surface across the squares it is made in", () => {
    // (the next square down the groove: the wall runs across the line between them)
    const beside = crustOf(terrain, SEED, FINE, ix, iz + 1, OPEN);
    expect(beside.geometry).not.toBeNull();
    const seam = (iz + 1) * size;
    const x0 = ix * size;
    // every edge of the two squares together, by the places of its ends (to a millimetre), and how many faces use it
    const edges = new Map<string, { n: number; a: number[]; b: number[] }>();
    for (const g of [wall.geometry!, beside.geometry!]) {
      const p = g.getAttribute("position");
      const index = g.index!;
      const at = (v: number): number[] => [p.getX(v), p.getY(v), p.getZ(v)];
      const name = (q: number[]): string => q.map((c) => Math.round(c * 1000)).join(",");
      for (let t = 0; t < index.count; t += 3)
        for (let e = 0; e < 3; e++) {
          const a = at(index.getX(t + e));
          const b = at(index.getX(t + ((e + 1) % 3)));
          const key = [name(a), name(b)].sort().join("|");
          const edge = edges.get(key) ?? { n: 0, a, b };
          edge.n++;
          edges.set(key, edge);
        }
    }
    let shared = 0;
    let open = 0;
    let pinched = 0;
    for (const e of edges.values()) {
      const near = (q: number[]): boolean => Math.abs(q[2]! - seam) < FINE.cell * 1.5 && q[0]! > x0 + FINE.cell * 2 && q[0]! < x0 + size - FINE.cell * 2;
      if (!near(e.a) || !near(e.b)) continue;
      if (e.n === 2) shared++;
      // an edge with one face is an end of the rock: allowed only where the rock has gone into the ground
      else if (e.n === 1 && [e.a, e.b].some((q) => q[1]! > terrain.height(q[0]!, q[2]!) - CRUST.unmade + 0.15)) open++;
      // an edge with more than two is where two sheets of thin rock touch: no opening, and there are few of them
      else if (e.n > 2) pinched++;
    }
    expect(shared).toBeGreaterThan(40);
    expect(open).toBe(0);
    expect(pinched).toBeLessThan(shared * 0.02);
  });

  it("has the painted ground sunk beneath it, and only beneath it", () => {
    const height = (x: number, z: number): number => terrain.height(x, z);
    let under = 0;
    let beside = 0;
    for (let x = 0.4; x < 9; x += 0.25) {
      const share = crustShare(height, terrain.rock(x, 444), x, 444);
      const sunk = sunkUnder(share);
      expect(sunk).toBeGreaterThanOrEqual(0);
      expect(sunk).toBeLessThanOrEqual(CRUST.under);
      if (sunk > 0.9) under++;
      // the sand of the groove's floor is left where it lies
      if (terrain.rock(x, 444) < 0.2) {
        expect(sunk).toBe(0);
        beside++;
      }
    }
    expect(under).toBeGreaterThan(3);
    expect(beside).toBeGreaterThan(1);
    // and the flat of the reef terrace, though rock, is not sunk: no crust stands there
    expect(sunkUnder(crustShare(height, 1, 3, 362))).toBe(0);
    // a point of the painted ground goes down only if the rock stands at every point round it: one neighbour on
    // sand, and it stays, so that no face of the ground slopes down from the sand into a moat
    const w = 5;
    const shares = new Float32Array(w * w).fill(1);
    expect(sunkAmong(shares, w, 2, 2)).toBe(CRUST.under);
    shares[1 * w + 3] = 0.3;
    expect(sunkAmong(shares, w, 2, 2)).toBe(0);
    expect(sunkAmong(shares, w, 1, 1)).toBe(CRUST.under);
  });

  it("is the same rock every time, at either fineness", () => {
    const again = crustOf(terrain, SEED, FINE, ix, iz, OPEN).geometry!;
    expect(Array.from(again.getAttribute("position").array)).toEqual(Array.from(wall.geometry!.getAttribute("position").array));
    const big = COARSE.cell * COARSE.cells;
    const far = crustOf(terrain, SEED, COARSE, Math.floor(0.4 / big), Math.floor(444 / big), OPEN).geometry;
    expect(far).not.toBeNull();
    // the same rock seen from farther: fewer faces over four times the ground
    expect(far!.index!.count).toBeLessThan(wall.geometry!.index!.count * 2.5);
  });
});

describe("the rock round a diver", () => {
  const stone = { c: new THREE.Texture(), n: new THREE.Texture() };
  const crust = new Crust(terrain, SEED, stone, OPEN, { fine: 8, coarse: 16, keep: 150 });
  crust.fill(0.4, 444);
  // across the groove the passage stands in, from the sand of its floor up one wall
  const across = Array.from({ length: 60 }, (_, i) => ({ x: 0.4 + i * 0.15, z: 444 }));

  it("is made near the diver, the finer squares nearest", () => {
    const info = crust.info() as { fine: number; coarse: number; triangles: number };
    expect(info.fine).toBeGreaterThan(3);
    expect(info.coarse).toBeGreaterThan(0);
    expect(info.triangles).toBeGreaterThan(5000);
  });

  it("stops a diver at its top, and is not there on the sand", () => {
    let raised = 0;
    let open = 0;
    for (const p of across) {
      const h = terrain.height(p.x, p.z);
      const f = crust.floor(p.x, p.z);
      expect(f).toBeGreaterThanOrEqual(h);
      expect(f).toBeLessThan(h + 6);
      if (f > h + 0.15) raised++;
      // (on the open sand; near a wall's foot a shelf of the wall may hang over the sand, and its top is the floor there)
      if ([-0.9, 0, 0.9].every((d) => terrain.rock(p.x + d, p.z) < 0.2)) {
        expect(f).toBe(h);
        open++;
      }
    }
    expect(raised).toBeGreaterThan(5);
    expect(open).toBeGreaterThan(0);
    expect(crust.covers(across[0]!.x, across[0]!.z)).toBe(false);
    expect(across.some((p) => crust.covers(p.x, p.z))).toBe(true);
  });

  it("gives the corals footings on its own surface, the same ones every time", () => {
    const spots = crust.spots(-8, 436, 8, 452);
    expect(spots.length).toBeGreaterThan(100);
    for (const s of spots) {
      expect(Math.hypot(s.nx, s.ny, s.nz)).toBeCloseTo(1, 3);
      expect(s.x).toBeGreaterThanOrEqual(-8);
      expect(s.x).toBeLessThan(8);
    }
    // they stand clear of the ground: on the rock, not in it
    const clear = spots.filter((s) => s.y > terrain.height(s.x, s.z) + 0.1).length;
    expect(clear / spots.length).toBeGreaterThan(0.6);
    expect(crust.spots(-8, 436, 8, 452)).toEqual(spots);
  });
});
