// The rules of the diver's movement (src/ui/diver.ts): a body in water that gathers speed and glides, and a
// world that is solid to it.
import { describe, expect, it } from "vitest";
import { BODY, CRUISE, Diver, KEEL, TOW, touches, type Heading, type Kick, type Solid, type Waters } from "../src/ui/diver";
import { blocksOf } from "../src/view/court/court";
import { seeded } from "../src/view/reef/rocks";
import { colonyBody, Thicket, WIDEST } from "../src/view/reef/thicket";

const still: Kick = { f: 0, s: 0, u: 0, fast: false };
const ahead: Kick = { f: 1, s: 0, u: 0, fast: false };
const open = (floor = -30, solids: Solid[] = []): Waters => ({ floor: () => floor, solids: () => solids });
/** looking north (toward −z), level */
const north = (x = 0, y = -10, z = 0): Heading => ({ x, y, z, yaw: 0, pitch: 0 });
const swim = (d: Diver, at: Heading, kick: Kick, seconds: number, w: Waters, dt = 1 / 60): void => {
  for (let t = 0; t < seconds - 1e-9; t += dt) d.step(at, kick, dt, w);
};

describe("a body in water", () => {
  it("gathers speed by degrees and settles at a finning pace, faster under tow", () => {
    const d = new Diver();
    const at = north();
    swim(d, at, ahead, 0.2, open());
    expect(d.speed).toBeGreaterThan(0.5);
    expect(d.speed).toBeLessThan(CRUISE * 0.6);
    swim(d, at, ahead, 4, open());
    expect(d.speed).toBeCloseTo(CRUISE, 2);
    swim(d, at, { ...ahead, fast: true }, 5, open());
    expect(d.speed).toBeCloseTo(TOW, 2);
    expect(at.z).toBeLessThan(-20);
    expect(at.x).toBeCloseTo(0, 6);
  });

  it("glides on when the kicking stops, and comes to rest", () => {
    const d = new Diver();
    const at = north();
    swim(d, at, ahead, 4, open());
    const z0 = at.z;
    swim(d, at, still, 1, open());
    expect(d.speed).toBeGreaterThan(CRUISE * 0.3);
    expect(d.speed).toBeLessThan(CRUISE * 0.55);
    expect(z0 - at.z).toBeGreaterThan(1);
    swim(d, at, still, 12, open());
    expect(d.speed).toBe(0);
  });

  it("goes the same way whatever the length of the steps", () => {
    const a = new Diver();
    const b = new Diver();
    const pa = north();
    const pb = north();
    swim(a, pa, { f: 1, s: 0.4, u: 0.2, fast: false }, 3, open(), 1 / 60);
    swim(b, pb, { f: 1, s: 0.4, u: 0.2, fast: false }, 3, open(), 1 / 20);
    expect(pb.x).toBeCloseTo(pa.x, 1);
    expect(pb.y).toBeCloseTo(pa.y, 1);
    expect(pb.z).toBeCloseTo(pa.z, 1);
    expect(b.speed).toBeCloseTo(a.speed, 3);
  });

  it("hangs where it is: no weight, no falling", () => {
    const d = new Diver();
    const at = north(0, -6, 0);
    swim(d, at, still, 5, open());
    expect(at.y).toBe(-6);
  });

  it("stays exactly where it was set down while at rest, even inside a rock", () => {
    const d = new Diver();
    const at = north(0, -10, 0);
    swim(d, at, still, 1, open(-30, [{ x: 0, y: -10, z: 0, rx: 2, ry: 2, rz: 2 }]));
    expect([at.x, at.y, at.z]).toEqual([0, -10, 0]);
  });
});

describe("a solid world", () => {
  it("keeps the mask off the seabed and does not rise out of the sea", () => {
    const d = new Diver();
    const at: Heading = { x: 0, y: -10, z: 0, yaw: 0, pitch: -1.2 };
    swim(d, at, ahead, 8, open(-14));
    expect(at.y).toBeCloseTo(-14 + KEEL, 6);
    const up: Heading = { x: 0, y: -2, z: 0, yaw: 0, pitch: 1.3 };
    const e = new Diver();
    swim(e, up, { ...ahead, fast: true }, 6, open(-14));
    expect(up.y).toBeLessThanOrEqual(3);
  });

  it("rides up a gentle slope but is held at the foot of a wall of ground, and slides along it", () => {
    // a slope of one in five northward
    const slope: Waters = { floor: (_x, z) => -20 - z * 0.2, solids: () => [] };
    const d = new Diver();
    const at = north(0, -19.4, 0);
    swim(d, at, ahead, 6, slope);
    expect(at.z).toBeLessThan(-10);
    expect(at.y).toBeGreaterThanOrEqual(slope.floor(at.x, at.z) + KEEL - 1e-6);
    // a wall of ground eight metres high across the way at z = −5
    const wall: Waters = { floor: (_x, z) => (z < -5 ? -12 : -20), solids: () => [] };
    const e = new Diver();
    const pe: Heading = { x: 0, y: -19, z: 0, yaw: 0.5, pitch: 0 };
    swim(e, pe, ahead, 2.5, wall);
    expect(pe.z).toBeGreaterThan(-5.05);
    expect(pe.y).toBeLessThan(-15);
    expect(pe.x).toBeGreaterThan(1.5);
  });

  it("is turned aside by a rock and slides round it", () => {
    const rock: Solid = { x: 0.6, y: -10, z: -6, rx: 1.5, ry: 1.2, rz: 1.5 };
    const w = open(-30, [rock]);
    const d = new Diver();
    const at = north();
    let nearest = 1e9;
    for (let t = 0; t < 8; t += 1 / 60) {
      d.step(at, ahead, 1 / 60, w);
      const u = Math.hypot((at.x - rock.x) / (rock.rx + BODY), (at.y - rock.y) / (rock.ry + BODY), (at.z - rock.z) / (rock.rz + BODY));
      nearest = Math.min(nearest, u);
    }
    expect(nearest).toBeGreaterThan(0.999);
    // past it, and pushed to the side it was nearer
    expect(at.z).toBeLessThan(-9);
    expect(at.x).toBeLessThan(-0.5);
  });

  it("does not pass a wall of blocks, keeps its speed along it, and finds the doorway", () => {
    // a wall across the way at z = −4, 0.6 thick, with a doorway 1.8 wide and 2.4 high in the middle
    const outline: [number, number][] = [[-8, 0], [-0.9, 0], [-0.9, 2.4], [0.9, 2.4], [0.9, 0], [8, 0], [8, 4.5], [-8, 4.5]];
    const blocks: Solid[] = blocksOf(outline).map(([a, b, low, top]) => ({ x: (a + b) / 2, y: -20 + (low + top) / 2, z: -4.3, rx: (b - a) / 2, ry: (top - low) / 2, rz: 0.3, box: true }));
    const w = open(-20, blocks);
    // straight at the masonry beside the door: stopped at its face
    const d = new Diver();
    const at = north(4, -18.5, 0);
    swim(d, at, ahead, 5, w);
    expect(at.z).toBeCloseTo(-4 + BODY, 2);
    expect(d.speed).toBeLessThan(0.05);
    // at a slant: held at the face, carried along it
    const e = new Diver();
    const pe: Heading = { x: 3, y: -18.5, z: 0, yaw: 0.7, pitch: 0 };
    swim(e, pe, ahead, 3, w);
    expect(pe.z).toBeGreaterThan(-4 + BODY - 0.01);
    expect(pe.x).toBeGreaterThan(5);
    // through the doorway
    const f = new Diver();
    const pf = north(0, -19, 0);
    swim(f, pf, ahead, 5, w);
    expect(pf.z).toBeLessThan(-8);
    // over the door's head the wall is whole
    const g = new Diver();
    const pg = north(0, -16.6, 0);
    swim(g, pg, ahead, 5, w);
    expect(pg.z).toBeGreaterThan(-4);
  });

  it("is not carried through a thin wall under tow or by a slow frame", () => {
    const wall: Solid = { x: 0, y: -10, z: -6, rx: 6, ry: 4, rz: 0.15, box: true };
    const d = new Diver();
    const at = north();
    swim(d, at, { ...ahead, fast: true }, 4, open(-30, [wall]), 0.1);
    expect(at.z).toBeGreaterThan(-6 + 0.15 + BODY - 0.01);
  });

  it("meets a turned solid as it is turned", () => {
    // a thin disc facing north-east: from the north-east it is met at its face, edge-on it is passed close by
    const disc: Solid = { x: 0, y: -10, z: -5, rx: 0.5, ry: 0.5, rz: 0.06, yaw: Math.PI / 4 };
    const d = new Diver();
    const at: Heading = { x: 0.2, y: -10, z: 0, yaw: 0, pitch: 0 };
    swim(d, at, ahead, 6, open(-30, [disc]));
    expect(at.z).toBeLessThan(-8);
    const far = Math.hypot(at.x - 0.2, 0);
    expect(far).toBeGreaterThan(0.05);
  });
});

describe("a wall's outline as blocks", () => {
  it("fills the masonry and leaves the openings", () => {
    const outline: [number, number][] = [[0, 0], [2, 0], [2, 2], [3, 2], [3, 0], [6, 0], [6, 3], [0, 3]];
    const blocks = blocksOf(outline, 0.25);
    const solid = (x: number, y: number): boolean => blocks.some(([a, b, low, top]) => x >= a && x <= b && y >= low && y <= top);
    expect(solid(1, 1)).toBe(true);
    expect(solid(2.5, 1)).toBe(false);
    expect(solid(2.5, 2.5)).toBe(true);
    expect(solid(5, 0.2)).toBe(true);
    let area = 0;
    for (const [a, b, low, top] of blocks) area += (b - a) * (top - low);
    expect(area).toBeCloseTo(6 * 3 - 2, 1);
    // rows are joined: far fewer blocks than cells
    expect(blocks.length).toBeLessThan(30);
  });
});

describe("setting a camera down", () => {
  it("knows open water from the inside of a rock, a block and a turned block", () => {
    const rock: Solid = { x: 0, y: -10, z: 0, rx: 2, ry: 1, rz: 1 };
    expect(touches(rock, 0, -10, 0, 0)).toBe(true);
    expect(touches(rock, 1.9, -10, 0, 0)).toBe(true);
    expect(touches(rock, 2.2, -10, 0, 0)).toBe(false);
    // a ball of 0.3 m reaches it from 2.2 m, not from 2.4 m
    expect(touches(rock, 2.2, -10, 0, 0.3)).toBe(true);
    expect(touches(rock, 2.4, -10, 0, 0.3)).toBe(false);
    expect(touches(rock, 0, -8.6, 0, 0.3)).toBe(false);
    const block: Solid = { x: 0, y: -10, z: 0, rx: 2, ry: 1, rz: 0.2, box: true };
    expect(touches(block, 1.99, -9.01, 0.19, 0)).toBe(true);
    expect(touches(block, 0, -10, 0.45, 0.2)).toBe(false);
    expect(touches(block, 0, -10, 0.35, 0.2)).toBe(true);
    // the same block turned a quarter: long in z now, thin in x
    const turned: Solid = { ...block, yaw: Math.PI / 2 };
    expect(touches(turned, 0, -10, 1.8, 0)).toBe(true);
    expect(touches(turned, 1.8, -10, 0, 0)).toBe(false);
  });

  it("agrees with the diver: wherever a swim ends, the mask touches nothing", () => {
    const solids: Solid[] = [
      { x: 0, y: -11, z: -5, rx: 1.2, ry: 0.9, rz: 0.8, yaw: 0.6 },
      { x: 1.5, y: -11.2, z: -7.5, rx: 0.5, ry: 0.5, rz: 0.5, over: true },
      { x: -1, y: -10.5, z: -9, rx: 2, ry: 1.5, rz: 0.15, box: true, yaw: -0.3 },
    ];
    for (const x of [-1.2, -0.4, 0, 0.7, 1.6]) {
      const at = north(x, -10.9, 0);
      const d = new Diver();
      for (let n = 0; n < 60 * 8; n++) {
        d.step(at, ahead, 1 / 60, { floor: () => -12, solids: () => solids });
        for (const s of solids) expect(touches(s, at.x, at.y, at.z, 0)).toBe(false);
      }
    }
  });
});

describe("what grows on the reef is solid too", () => {
  it("gives a body to a colony big enough to stop a diver, and none to a small one", () => {
    expect(colonyBody(0, -10, 0, 0, 1, 0, 0.2, 1, 0.2)).toBeNull();
    const b = colonyBody(3, -10, 5, 0, 1, 0, 1, 1.3, 1.5)!;
    // it stands on its foot and reaches nearly its own height
    expect(b.x).toBe(3);
    expect(b.z).toBe(5);
    expect(b.y - b.ry).toBeCloseTo(-10, 6);
    expect(b.y + b.ry).toBeGreaterThan(-10 + 0.9);
    expect(b.y + b.ry).toBeLessThan(-10 + 1);
  });

  it("keeps the mask outside the ground the colony takes, whatever its size", () => {
    for (const size of [0.3, 0.5, 0.85, 1.25, 1.5])
      for (const foot of [0.25, 0.55, 1, 1.3, 1.75, 2.6]) {
        const b = colonyBody(0, 0, 0, 0, 1, 0, size, foot, 1)!;
        expect(b.rx).toBeLessThanOrEqual(WIDEST);
        // (the ground a colony claims when it is planted is 0.36 of its size times its foot)
        expect(BODY + b.rx).toBeGreaterThan(Math.min(size * foot * 0.36, WIDEST + BODY - 0.01));
      }
  });

  it("lets a colony on a face reach out from it and not up", () => {
    const up = colonyBody(0, 0, 0, 0, 1, 0, 1, 0.3, 1)!;
    const out = colonyBody(0, 0, 0, 1, 0, 0, 1, 0.3, 1)!;
    expect(up.ry).toBeGreaterThan(up.rx);
    expect(out.rx).toBeGreaterThan(out.ry);
    expect(out.x).toBeGreaterThan(0.4);
    expect(out.y).toBe(0);
  });

  it("finds exactly the bodies within reach, and forgets a square that is taken away", () => {
    const rnd = seeded(77);
    const all: Solid[] = [];
    const t = new Thicket();
    for (const key of ["0,0", "1,0", "0,-1"]) {
      const [ci, cj] = key.split(",").map(Number) as [number, number];
      const cell: Solid[] = [];
      for (let n = 0; n < 700; n++) {
        const r = 0.08 + rnd() * (WIDEST - 0.08);
        cell.push({ x: (ci + rnd()) * 48, y: -12 + rnd() * 6, z: (cj + rnd()) * 48, rx: r, ry: 0.1 + rnd() * 0.6, rz: r });
      }
      t.add(key, cell);
      all.push(...cell);
    }
    expect(t.size).toBe(2100);
    for (let q = 0; q < 60; q++) {
      const x = -10 + rnd() * 110;
      const y = -12 + rnd() * 6;
      const z = -58 + rnd() * 110;
      const found: Solid[] = [];
      t.near(x, y, z, 2.5, found);
      const want = all.filter((b) => Math.abs(b.x - x) < 2.5 + b.rx && Math.abs(b.y - y) < 2.5 + b.ry && Math.abs(b.z - z) < 2.5 + b.rz);
      expect(new Set(found)).toEqual(new Set(want));
      expect(found.length).toBe(want.length);
    }
    t.remove("1,0");
    expect(t.size).toBe(1400);
    const left: Solid[] = [];
    t.near(72, -9, 24, 30, left);
    expect(left.every((b) => b.x < 48)).toBe(true);
  });

  it("carries a diver up and over a colony met head-on, where a rock of the same shape stops them", () => {
    const run = (over: boolean) => {
      // (met exactly at its middle height: the hardest case, with no slope of its own to slide up)
      const body: Solid = { x: 0, y: -11, z: -6, rx: 0.5, ry: 0.5, rz: 0.5, ...(over ? { over: true } : {}) };
      const at = north(0, -11, 0);
      const d = new Diver();
      let entered = 0;
      for (let n = 0; n < 60 * 6; n++) {
        d.step(at, ahead, 1 / 60, { floor: () => -12, solids: () => [body] });
        if (Math.hypot(at.x - body.x, at.y - body.y, at.z - body.z) < 0.5) entered++;
      }
      return { at, speed: d.speed, entered };
    };
    const rock = run(false);
    expect(rock.at.z).toBeGreaterThan(-6);
    expect(rock.speed).toBeLessThan(0.2);
    const coral = run(true);
    expect(coral.entered).toBe(0);
    expect(coral.at.z).toBeLessThan(-9);
    expect(coral.speed).toBeGreaterThan(CRUISE * 0.8);
    // it went over, and no higher than it had to
    expect(coral.at.y).toBeGreaterThan(-11);
    expect(coral.at.y).toBeLessThan(-8.5);
  });

  it("turns a diver aside from a thicket: the mask never enters a colony", () => {
    const rnd = seeded(5);
    const t = new Thicket();
    const colonies: { x: number; y: number; z: number; size: number; foot: number }[] = [];
    const bodies: Solid[] = [];
    for (let n = 0; n < 90; n++) {
      const c = { x: -6 + rnd() * 12, y: -12, z: -14 + rnd() * 8, size: 0.35 + rnd() * 0.9, foot: 0.3 + rnd() * 1.2 };
      colonies.push(c);
      const b = colonyBody(c.x, c.y, c.z, 0, 1, 0, c.size, c.foot, c.size);
      if (b) bodies.push(b);
    }
    t.add("0,0", bodies);
    const close: Solid[] = [];
    const at = north(0, -11.4, 0);
    const w: Waters = { floor: () => -12, solids: () => close };
    const d = new Diver();
    let entered = 0;
    for (let n = 0; n < 60 * 14; n++) {
      close.length = 0;
      t.near(at.x, at.y, at.z, 2.5, close);
      d.step(at, { f: 1, s: n % 240 < 120 ? 0.3 : -0.3, u: 0, fast: n > 400 }, 1 / 60, w);
      for (const c of colonies) {
        const reach = c.size * c.foot * 0.36;
        if (at.y < c.y + c.size && Math.hypot(at.x - c.x, at.z - c.z) < Math.min(reach, 0.2)) entered++;
      }
    }
    expect(entered).toBe(0);
    // and it came out the far side: a thicket is gone round or over, it is not a wall
    expect(at.z).toBeLessThan(-14);
  });
});
