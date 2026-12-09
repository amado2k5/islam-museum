// The rules of the diver's movement (src/ui/diver.ts): a body in water that gathers speed and glides, and a
// world that is solid to it.
import { describe, expect, it } from "vitest";
import { BODY, CRUISE, Diver, KEEL, TOW, type Heading, type Kick, type Solid, type Waters } from "../src/ui/diver";
import { blocksOf } from "../src/view/court/court";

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
