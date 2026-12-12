// The page's account of its frames (src/view/pace.ts), and the making of reef off the frame that the outside
// review of 9 December 2026 asked for (finding E01): the crust's squares by workers, a coral square a little at a
// time, and the same reef whichever way it was made.
import * as THREE from "three/webgpu";
import { describe, expect, it } from "vitest";
import { Terrain } from "../src/data/terrain";
import { Floor } from "../src/view/floor";
import { cellsAt, floorShape } from "../src/view/floor-field";
import type { FloorAsk, FloorInit, FloorMade } from "../src/view/floor.worker";
import { Pace } from "../src/view/pace";
import { type CoralContext, coralsOfCell, growCell } from "../src/view/reef/corals";
import { type Bounds, type BoundsData, COARSE, Crust, FINE, Ground, boundsOf, crustShape } from "../src/view/reef/crust";
import type { CrustAsk, CrustInit, CrustMade } from "../src/view/reef/crust.worker";

const SEED = 20261208;
const terrain = new Terrain(SEED, []);

describe("the page's account of its frames", () => {
  it("sets a long gap beside the work of the frame that made it", () => {
    const pace = new Pace(50);
    pace.frame(0);
    pace.add("draw", 9);
    pace.frame(16.7);
    // this frame's work is what makes the next gap long
    pace.add("reef: coral grown", 180);
    pace.add("draw", 11);
    pace.note("coral -2,8");
    pace.frame(216.7);
    pace.add("draw", 10);
    pace.frame(233.4);
    const r = pace.report();
    expect(r.frames).toBe(3);
    expect(r.over100Ms).toBe(1);
    expect(r.over50Ms).toBe(1);
    expect(r.longs).toHaveLength(1);
    expect(r.longs[0]!.gap).toBe(200);
    expect(r.longs[0]!.cause).toBe("reef: coral grown");
    expect(r.longs[0]!.work).toEqual({ "reef: coral grown": 180, draw: 11 });
    expect(r.longs[0]!.notes).toEqual(["coral -2,8"]);
    expect(r.causes).toEqual({ "reef: coral grown": 1 });
    expect(r.work.draw).toEqual({ count: 3, totalMs: 30, worstMs: 11 });
    expect(r.worstMs).toBe(200);
  });

  it("does not blame the page for a long gap its own work did not fill", () => {
    const pace = new Pace(50);
    pace.frame(0);
    pace.add("draw", 8);
    pace.frame(120);
    const r = pace.report();
    expect(r.longs[0]!.cause).toBe("");
    expect(r.causes).toEqual({ "not the page's own work": 1 });
  });

  it("gives the governor the last frames alone, and begins again when told to", () => {
    const pace = new Pace(50);
    let t = 0;
    pace.frame(t);
    for (let i = 0; i < 100; i++) pace.frame((t += i < 60 ? 16 : 40));
    const recent = pace.recent(40, 33);
    expect(recent.frames).toBe(40);
    expect(recent.meanMs).toBeCloseTo(40, 5);
    expect(recent.shareOver).toBe(1);
    expect(pace.recent(100, 33).shareOver).toBeCloseTo(0.4, 5);
    expect(pace.time("swim", () => 7)).toBe(7);
    pace.reset();
    expect(pace.report().frames).toBe(0);
    expect(pace.report().work).toEqual({});
  });

  it("keeps every gap of a long run", () => {
    const pace = new Pace(50);
    let t = 0;
    pace.frame(t);
    for (let i = 0; i < 10000; i++) pace.frame((t += 10));
    const r = pace.report();
    expect(r.frames).toBe(10000);
    expect(r.medianMs).toBe(10);
    expect(r.framesPerSecond).toBe(100);
  });
});

describe("the crust's bounds as plain numbers", () => {
  it("answer as the page's own rules did", () => {
    const clearings = [{ x: 8, z: 383, r: 12.5 }];
    const at = { x: 0.4, z: 444 };
    const along = { x: 0.2, z: 0.98 };
    const data: BoundsData = { clear: clearings.map((c) => ({ x: c.x, z: c.z, r: c.r + 0.6 })), way: { x: at.x, z: at.z, ax: along.x, az: along.z, half: 9 + 1.2, wide: 2.4 + 1.2 } };
    const b = boundsOf(data);
    // (the rules as view/reef/reef.ts and view/reef/arch.ts wrote them before the workers)
    const clear = (x: number, z: number): boolean => clearings.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.6);
    const calm = (x: number, z: number): boolean => {
      const rx = x - at.x;
      const rz = z - at.z;
      return Math.abs(rx * along.x + rz * along.z) < 9 + 1.2 && Math.abs(rx * along.z - rz * along.x) < 2.4 + 1.2;
    };
    for (let x = -30; x <= 30; x += 1.7)
      for (let z = 360; z <= 470; z += 1.3) {
        expect(b.clear(x, z)).toBe(clear(x, z));
        expect(b.calm(x, z)).toBe(calm(x, z));
      }
    expect(boundsOf({ clear: [] }).calm(at.x, at.z)).toBe(false);
  });

  it("a ground handed across threads reads as the one it was made from", () => {
    const g = new Ground(terrain, -COARSE.cell, 425 - COARSE.cell, 25 + COARSE.cell, COARSE.cell * 2, boundsOf({ clear: [] }));
    const again = Ground.of(structuredClone(g.data()));
    expect(again.any).toBe(g.any);
    for (let x = 0; x < 25; x += 2.3) for (let z = 425; z < 450; z += 1.9) {
      expect(again.read(again.h, x, z)).toBe(g.read(g.h, x, z));
      expect(again.read(again.rock, x, z)).toBe(g.read(g.rock, x, z));
      expect(again.node(x, z)).toBe(g.node(x, z));
    }
  });
});

/** A stand-in for the seabed's worker (floor.worker.ts). */
class SeabedHand {
  static waiting: (() => void)[] = [];
  onmessage: ((e: { data: FloorMade }) => void) | null = null;
  onerror: (() => void) | null = null;
  private terrain?: Terrain;
  private under?: Bounds;
  private size = 0;
  postMessage(m: FloorInit | FloorAsk): void {
    if (m.kind === "init") {
      this.terrain = new Terrain(m.ground, m.clusters);
      this.under = m.bounds ? boundsOf(m.bounds) : undefined;
      this.size = m.size;
      return;
    }
    const under = this.under;
    const shape = floorShape(this.terrain!, this.size, m.cx, m.cz, m.cells, under);
    SeabedHand.waiting.push(() => this.onmessage?.({ data: structuredClone({ id: m.id, ms: 1, shape }) }));
  }
  terminate(): void {}
  static deliver(): void {
    for (const answer of SeabedHand.waiting.splice(0)) answer();
  }
}

describe("the seabed made by a worker", () => {
  const data: BoundsData = { clear: [{ x: 8, z: 383, r: 13.1 }] };
  const at = { x: -1.5, z: 430 };
  const arrays = (f: Floor): Record<string, number[]> => {
    const out: Record<string, number[]> = {};
    for (const mesh of f.group.children as THREE.Mesh[]) {
      const g = mesh.geometry;
      const p = g.getAttribute("position");
      // (a square is known by its first corner; its heights, its rock and its faces are summed)
      let y = 0;
      for (let i = 0; i < p.count; i++) y += p.getY(i);
      let rock = 0;
      const r = g.getAttribute("rock");
      for (let i = 0; i < r.count; i++) rock += r.getX(i);
      out[`${p.getX(0)},${p.getZ(0)}`] = [p.count, g.index!.count, y, rock, g.boundingSphere!.radius];
    }
    return out;
  };

  it("is cut as fine as the diver is near", () => {
    expect([0, 23, 24, 89, 90, 239, 240, 900].map(cellsAt)).toEqual([200, 200, 100, 100, 50, 50, 25, 25]);
  });

  it("is the same seabed, and none of it is made on the page's thread while the diver swims", () => {
    const here = new Floor(terrain, 260);
    here.setUnder(boundsOf(data), data);
    for (let i = 0; i < 400 && here.update(at.x, at.z); i++);
    const away = new Floor(terrain, 260);
    away.setUnder(boundsOf(data), data);
    away.work(() => new SeabedHand() as unknown as Worker);
    let frames = 0;
    for (; frames < 400 && away.update(at.x, at.z); frames++) {
      // one square is with the worker at a time, and the sea is drawn meanwhile with what there is
      expect(away.waiting).toBe(true);
      SeabedHand.deliver();
    }
    expect(frames).toBeLessThan(400);
    const a = here.info() as Record<string, number>;
    const b = away.info() as Record<string, number>;
    expect(a.squares).toBeGreaterThan(8);
    expect(b.squares).toBe(a.squares);
    expect(b.triangles).toBe(a.triangles);
    expect(b.thisThreadMs).toBe(0);
    expect(b.madeByWorker).toBe(a.made);
    expect(arrays(away)).toEqual(arrays(here));
    // a picture's seabed is made at once all the same, and the worker's late square for it is not taken twice
    const both = new Floor(terrain, 260);
    both.setUnder(boundsOf(data), data);
    both.work(() => new SeabedHand() as unknown as Worker);
    both.update(at.x, at.z);
    for (let i = 0; i < 400 && both.update(at.x, at.z, true); i++);
    SeabedHand.deliver();
    both.update(at.x, at.z);
    expect((both.info() as Record<string, number>).madeByWorker).toBe(0);
    expect(arrays(both)).toEqual(arrays(here));
    here.dispose();
    away.dispose();
    both.dispose();
  });

  it("is made again when the rule of the reef's rock changes, and a square asked under the old rule is dropped", () => {
    const f = new Floor(terrain, 60);
    f.work(() => new SeabedHand() as unknown as Worker);
    f.update(at.x, at.z);
    expect(f.waiting).toBe(true);
    f.setUnder(boundsOf(data), data);
    SeabedHand.deliver();
    f.update(at.x, at.z);
    expect((f.info() as Record<string, number>).squares).toBe(0);
    for (let i = 0; i < 100 && f.update(at.x, at.z); i++) SeabedHand.deliver();
    const sunk = new Floor(terrain, 60);
    sunk.setUnder(boundsOf(data), data);
    for (let i = 0; i < 100 && sunk.update(at.x, at.z); i++);
    expect(arrays(f)).toEqual(arrays(sunk));
    // a rule that cannot be told to a worker: the page makes the squares itself
    f.setUnder({ clear: () => true });
    expect((f.info() as { worker: boolean }).worker).toBe(false);
    f.dispose();
    sunk.dispose();
  });
});

/** A stand-in for a worker: it makes the square as the real one does (crust.worker.ts) and answers when told to. */
class Hand {
  static waiting: (() => void)[] = [];
  static asked = 0;
  onmessage: ((e: { data: CrustMade }) => void) | null = null;
  onerror: (() => void) | null = null;
  private terrain?: Terrain;
  private bounds?: Bounds;
  private seed = 0;
  postMessage(m: CrustInit | CrustAsk): void {
    if (m.kind === "init") {
      this.terrain = new Terrain(m.ground, m.clusters);
      this.bounds = boundsOf(m.bounds);
      this.seed = m.seed;
      return;
    }
    Hand.asked++;
    const { shape, ground } = crustShape(this.terrain!, this.seed, m.level === "fine" ? FINE : COARSE, m.i, m.j, this.bounds!);
    Hand.waiting.push(() => this.onmessage?.({ data: structuredClone({ id: m.id, ms: 1, shape, ground: ground.data() }) }));
  }
  terminate(): void {}
  /** The answers come back (in a browser: between two frames). */
  static deliver(): void {
    const all = Hand.waiting.splice(0);
    for (const answer of all) answer();
  }
}

describe("the crust made by workers", () => {
  const stone = { c: new THREE.Texture(), n: new THREE.Texture() };
  const data: BoundsData = { clear: [{ x: 8, z: 383, r: 13.1 }] };
  const reach = { fine: 8, coarse: 16, keep: 150 };
  const here = new Crust(terrain, SEED, stone, boundsOf(data), reach);
  here.fill(0.4, 444);
  // (what the page makes for this place, read before any later question makes it more)
  const first = here.info() as Record<string, number>;
  const away = new Crust(terrain, SEED, stone, boundsOf(data), reach, { workers: 2, bounds: data, start: () => new Hand() as unknown as Worker });

  it("asks and takes, and makes nothing on the page's own thread while the diver swims", () => {
    expect(away.hands).toBe(2);
    let frames = 0;
    let most = 0;
    for (; frames < 4000; frames++) {
      const before = (away.info() as { fine: number; coarse: number }).fine + (away.info() as { coarse: number }).coarse;
      const more = away.update(0.4, 444);
      const after = (away.info() as { fine: number }).fine + (away.info() as { coarse: number }).coarse;
      most = Math.max(most, after - before);
      if (!more && !away.waiting) break;
      Hand.deliver();
    }
    expect(frames).toBeLessThan(4000);
    // no more than the stated number of squares is taken up in one frame
    expect(most).toBeLessThanOrEqual(Crust.TAKE);
    const info = away.info() as Record<string, number>;
    expect(info.thisThreadMs).toBe(0);
    expect(info.madeByWorkers).toBeGreaterThan(4);
    expect(Hand.asked).toBe(info.madeByWorkers);
  });

  it("is the same rock as the page would have made itself", () => {
    const a = here.info() as Record<string, number>;
    const b = away.info() as Record<string, number>;
    expect(b.fine).toBe(a.fine);
    expect(b.coarse).toBe(a.coarse);
    expect(b.triangles).toBe(a.triangles);
    expect(b.fineShown).toBe(a.fineShown);
    expect(b.coarseShown).toBe(a.coarseShown);
    for (let i = 0; i < 60; i++) expect(away.floor(0.4 + i * 0.15, 444)).toBe(here.floor(0.4 + i * 0.15, 444));
  });

  it("tells a coral square to wait for rock that is not made, asks for it, and then gives the same footings", () => {
    // a square of the map well beyond the crust's own reach from where the diver is
    const box = [0, 480, 48, 528] as const;
    expect(away.ready(...box)).toBe(false);
    const made = (away.info() as { made: number }).made;
    // (asking whether a place is covered reads its ground alone and makes no square)
    const covered = away.covers(20, 500);
    expect((away.info() as { made: number }).made).toBe(made);
    let frames = 0;
    for (; frames < 400 && !away.ready(...box); frames++) {
      away.update(0.4, 444);
      Hand.deliver();
    }
    expect(frames).toBeLessThan(400);
    expect((away.info() as { thisThreadMs: number }).thisThreadMs).toBe(0);
    const spots = away.spots(...box);
    expect(spots.length).toBeGreaterThan(50);
    expect(spots).toEqual(here.spots(...box));
    expect(here.covers(20, 500)).toBe(covered);
  });

  it("makes a picture's squares at once all the same, and drops a worker's late answer for one of them", () => {
    const both = new Crust(terrain, SEED, stone, boundsOf(data), reach, { workers: 1, bounds: data, start: () => new Hand() as unknown as Worker });
    both.update(0.4, 444);
    expect(both.waiting).toBe(1);
    both.fill(0.4, 444);
    const filled = both.info() as Record<string, number>;
    expect(filled.fine).toBe(first.fine);
    Hand.deliver();
    both.update(0.4, 444);
    const after = both.info() as Record<string, number>;
    expect(after.made).toBe(filled.made);
    expect(after.madeByWorkers).toBe(0);
    expect(after.triangles).toBe(first.triangles);
  });
});

describe("a coral square grown a little at a time", () => {
  // two made-up kinds and a grass, on rock that is the crust's alone (no scans stand in this square)
  const species = [
    { name: "a", kind: 0, size: [0.3, 0.9], unit: 1, along: 0.3, sink: 0.08, bulk: 1.2, foot: 0.5, palette: [[0.5, 0.3, 0.2], [0.3, 0.3, 0.5]], habit: "top", zone: [1, 0.6, 0.2], patch: [1, 2.5] },
    { name: "b", kind: 1, size: [0.2, 0.5], unit: 1, along: 0.6, sink: 0.1, bulk: 0.9, foot: 0.4, palette: [[0.4, 0.4, 0.2]], habit: "flank", zone: [0.4, 1, 0.8], variants: 3 },
  ];
  const stone = { c: new THREE.Texture(), n: new THREE.Texture() };
  const crust = new Crust(terrain, SEED, stone, boundsOf({ clear: [] }), { fine: 8, coarse: 16, keep: 150 });
  const ctx = { terrain, seed: SEED, rocks: { shapes: [], by: {} }, samples: [], set: { kinds: [], species, grass: 2 }, keepClear: () => false, crust } as unknown as CoralContext;

  it("is the same square as one grown whole", () => {
    const whole = coralsOfCell(ctx, 0, 9, 48, []);
    expect(whole.length).toBeGreaterThan(200);
    const turn = growCell(ctx, 0, 9, 48, []);
    let stops = 0;
    let step = turn.next();
    while (!step.done) {
      stops++;
      // (other work is done between two turns, as in a frame of a swim: another square, begun and left)
      if (stops % 7 === 0) growCell(ctx, 1, 9, 48, []).next();
      step = turn.next();
    }
    expect(stops).toBeGreaterThan(20);
    expect(step.value.length).toBe(whole.length);
    for (let i = 0; i < whole.length; i++) {
      expect(step.value[i]!.kind).toBe(whole[i]!.kind);
      expect(Array.from(step.value[i]!.matrix)).toEqual(Array.from(whole[i]!.matrix));
      expect(step.value[i]!.tone).toEqual(whole[i]!.tone);
      expect(step.value[i]!.aux).toEqual(whole[i]!.aux);
    }
  });
});
