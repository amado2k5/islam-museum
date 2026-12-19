// The newer animals: the small ones of the bottom (sea stars, urchins, crabs, seahorses, giant clams) and the rules
// of the fishes added with them (the resting shoal, the curious angelfish, the hunting pack, the cleaner's dance).
import { describe, expect, it } from "vitest";
import { type Group, CURIOUS, DANCE, PARTING, behave, groupRandom, hunter, settle, turnHunters } from "../src/view/life/behave";
import { outline } from "../src/view/life/fish";
import { CELL, CLAM, CRAB, DEEP, DENIZENS, EEL, HORSE, type Animal, type SeabedContext, clamGeometry, crabGeometry, denizens, eelGeometry, fanGeometry, horseGeometry, live, slope, standing, starGeometry, urchinGeometry } from "../src/view/life/seabed";
import { UPSTREAM } from "../src/view/life/util";
import { Pool } from "../src/view/life/sim";
import { FISH } from "../src/view/life/species";
import type { Eye } from "../src/view/life/types";

const SEED = 20261208;
/** A gently sloping bottom ten metres down, with one rock on it at (12, 12). */
const ctx: SeabedContext = {
  seed: SEED,
  tier: "high",
  ground: (x, z) => -10 - 0.05 * x + 0.02 * z,
  covered: (x, z) => Math.hypot(x - 12, z - 12) < 1,
  obstacles: (x, z, r) => (Math.hypot(x - 12, z - 12) < r + 1 ? [{ x: 12, y: -9.5, z: 12, r: 1 }] : []),
};
const far: Eye = { x: 500, y: -5, z: 500, fx: 0, fy: 0, fz: -1 };
const all = (): Animal[] => {
  const out: Animal[] = [];
  for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) out.push(...denizens(ctx, i, j));
  return out;
};
/** The same bottom twenty-six metres lower: the deeper slope. */
const low36: SeabedContext = { ...ctx, ground: (x, z) => ctx.ground(x, z) - 26 };
const deep = (): Animal[] => {
  const out: Animal[] = [];
  for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) out.push(...denizens(low36, i, j));
  return out;
};
const rotate = (q: ArrayLike<number>, v: [number, number, number]): [number, number, number] => {
  const [x, y, z, w] = [q[0]!, q[1]!, q[2]!, q[3]!];
  const [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
};

describe("the small animals of the bottom", () => {
  const animals = all();

  it("are of seven kinds, and every kind is found on a stretch of seabed at its own depth", () => {
    expect(DENIZENS).toEqual(["star", "urchin", "crab", "horse", "clam", "eel", "fan"]);
    // ten metres down: the five of the reef's top, and neither of the deep slope's
    for (const kind of DENIZENS) {
      const found = animals.filter((a) => a.kind === kind).length;
      if (kind === "eel" || kind === "fan") expect(found, kind).toBe(0);
      else expect(found, kind).toBeGreaterThan(0);
    }
    // thirty-six metres down: the garden eels and the sea fans, and no clam or seahorse
    const low = deep();
    for (const kind of ["star", "urchin", "crab", "eel", "fan"] as const) expect(low.filter((a) => a.kind === kind).length, kind).toBeGreaterThan(0);
    for (const kind of ["clam", "horse"] as const) expect(low.filter((a) => a.kind === kind).length, kind).toBe(0);
    // and what lives at both depths lies in the same places at both
    const lie = (list: Animal[]) => list.filter((a) => a.kind === "star" || a.kind === "urchin" || a.kind === "crab").map((a) => [a.kind, a.x, a.z, a.size]);
    expect(lie(low)).toEqual(lie(animals));
  });

  it("keeps each to its depth: the line is where the clam and the eel change places", () => {
    expect(DEEP.eel).toBeLessThanOrEqual(DEEP.clam);
    expect(DEEP.fan).toBeGreaterThan(DEEP.eel);
    const at = (y: number) => { const out: Animal[] = []; for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) out.push(...denizens({ ...ctx, ground: () => y }, i, j)); return out; };
    expect(at(DEEP.clam + 0.5).some((a) => a.kind === "clam")).toBe(true);
    expect(at(DEEP.clam - 0.5).some((a) => a.kind === "clam")).toBe(false);
    expect(at(DEEP.eel + 0.5).some((a) => a.kind === "eel")).toBe(false);
    expect(at(DEEP.eel - 0.5).some((a) => a.kind === "eel")).toBe(true);
    expect(at(DEEP.fan + 0.5).some((a) => a.kind === "fan")).toBe(false);
    expect(at(DEEP.fan - 0.5).some((a) => a.kind === "fan")).toBe(true);
    // no eel burrows in what was built
    expect(at(-40).some((a) => a.kind === "eel")).toBe(true);
    const paved: Animal[] = [];
    for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) paved.push(...denizens({ ...ctx, ground: () => -40, built: () => true }, i, j));
    expect(paved.some((a) => a.kind === "eel")).toBe(false);
    expect(paved.some((a) => a.kind === "fan")).toBe(true);
  });

  it("stands the garden eels in colonies, facing the current, and the sea fans across it", () => {
    const low = deep();
    const eels = low.filter((a) => a.kind === "eel");
    expect(eels.length).toBeGreaterThan(40);
    const up = Math.atan2(UPSTREAM.x, UPSTREAM.z);
    for (const a of low.filter((x) => x.kind === "eel" || x.kind === "fan")) expect(Math.abs(a.yaw - up)).toBeLessThan(a.kind === "eel" ? 0.56 : 0.36);
    // (the eels do not all stand alike: some are turned a good way off the stream)
    expect(Math.max(...eels.map((e) => Math.abs(e.yaw - up)))).toBeGreaterThan(0.4);
    for (const e of eels) {
      expect(e.size).toBeGreaterThan(0.25);
      expect(e.size).toBeLessThan(0.47);
      // each has neighbours of its colony within a few metres
      expect(eels.filter((o) => o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 3.6).length).toBeGreaterThan(0);
    }
    for (const f of low.filter((a) => a.kind === "fan")) {
      expect(f.size).toBeGreaterThan(0.39);
      expect(f.size).toBeLessThan(1.36);
      expect([0, 1, 2]).toContain(f.variant);
    }
  });

  it("draws a garden eel down into the sand when the diver comes near, fast, and lets it rise slowly", () => {
    const eel = { ...deep().find((a) => a.kind === "eel")! };
    expect(eel.show).toBe(1);
    const near: Eye = { x: eel.x + EEL.shy - 0.6, y: eel.y + 0.5, z: eel.z, fx: -1, fy: 0, fz: 0 };
    for (let t = 0; t < 1; t += 1 / 30) live(eel, low36, 1 / 30, 50 + t, near);
    expect(eel.show).toBeLessThan(0.12);
    for (let t = 0; t < 1; t += 1 / 30) live(eel, low36, 1 / 30, 51 + t, far);
    expect(eel.show).toBeLessThan(0.5);
    for (let t = 0; t < 25; t += 1 / 30) live(eel, low36, 1 / 30, 52 + t, far);
    expect(eel.show).toBeGreaterThan(0.95);
    // it does not leave its burrow
    expect([eel.x, eel.z]).toEqual([eel.hx, eel.hz]);
  });

  it("builds the eel as a thin body bent at the head and the fan as a flat tree of branches", () => {
    const box = (g: { getAttribute(n: string): { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number } }) => {
      const p = g.getAttribute("position");
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { lo[k] = Math.min(lo[k]!, v); hi[k] = Math.max(hi[k]!, v); });
      return { lo, hi };
    };
    const eel = box(eelGeometry());
    expect(eel.hi[1]!).toBeGreaterThan(0.9);
    expect(eel.hi[1]!).toBeLessThan(1.0);
    expect(eel.hi[0]! - eel.lo[0]!).toBeLessThan(0.09);
    expect(eel.hi[2]!).toBeGreaterThan(0.28);
    const fan = box(fanGeometry());
    expect(fan.hi[1]!).toBeGreaterThan(0.7);
    expect(fan.hi[1]!).toBeLessThan(1.15);
    expect(fan.hi[0]! - fan.lo[0]!).toBeGreaterThan(0.6);
    expect(fan.hi[2]! - fan.lo[2]!).toBeLessThan(0.08);
    // the same fan every time
    expect(Array.from(fanGeometry().getAttribute("position").array as Float32Array)).toEqual(Array.from(fanGeometry().getAttribute("position").array as Float32Array));
  });

  it("are the same at every visit", () => {
    const again = all();
    expect(again.map((a) => [a.kind, a.x, a.y, a.z, a.size, a.variant])).toEqual(animals.map((a) => [a.kind, a.x, a.y, a.z, a.size, a.variant]));
  });

  it("lie on the bottom, inside their own cell of the lattice, never where something stands", () => {
    for (let i = -8; i < 8; i++)
      for (let j = -8; j < 8; j++)
        for (const a of denizens(ctx, i, j)) {
          expect(ctx.covered(a.x, a.z)).toBe(false);
          expect(a.y).toBeCloseTo(ctx.ground(a.x, a.z), 6);
          if (a.kind === "horse") continue; // (a seahorse keeps to its rock, which may be over the cell's edge)
          expect(a.x).toBeGreaterThanOrEqual(i * CELL - 0.6);
          expect(a.x).toBeLessThanOrEqual((i + 1) * CELL + 0.6);
        }
  });

  it("keeps them out of the shallows and off steep ground", () => {
    expect(denizens({ ...ctx, ground: () => -1 }, 0, 0)).toHaveLength(0);
    for (let i = 0; i < 6; i++) expect(denizens({ ...ctx, ground: (x) => -10 - 2 * x }, i, 0).filter((a) => a.kind !== "horse")).toHaveLength(0);
  });

  it("are of the sizes of the living animals", () => {
    for (const a of animals) {
      expect(a.size).toBeGreaterThan(0.04);
      expect(a.size).toBeLessThan(0.35);
    }
  });

  it("keeps a seahorse beside a rock", () => {
    const horses = animals.filter((a) => a.kind === "horse");
    for (const h of horses) expect(Math.hypot(h.hx - 12, h.hz - 12)).toBeLessThan(1.6);
  });

  it("stands an animal on the slope it lies on", () => {
    const n = slope(ctx, 3, 3);
    expect(Math.hypot(...n)).toBeCloseTo(1, 6);
    expect(n[1]).toBeGreaterThan(0.99);
    const q = [0, 0, 0, 1];
    standing(0.7, n, q);
    const up = rotate(q, [0, 1, 0]);
    expect(up[0]).toBeCloseTo(n[0], 5);
    expect(up[1]).toBeCloseTo(n[1], 5);
    expect(up[2]).toBeCloseTo(n[2], 5);
    // on level ground, forward is (sin yaw, cos yaw)
    standing(0.7, [0, 1, 0], q);
    const fwd = rotate(q, [0, 0, 1]);
    expect(fwd[0]).toBeCloseTo(Math.sin(0.7), 5);
    expect(fwd[2]).toBeCloseTo(Math.cos(0.7), 5);
  });
});

describe("how the small animals answer the diver", () => {
  const one = (kind: Animal["kind"]): Animal => ({ ...all().find((a) => a.kind === kind)! });
  const run = (a: Animal, eye: Eye, seconds: number): void => {
    for (let t = 0; t < seconds; t += 1 / 30) live(a, ctx, 1 / 30, 100 + t, eye);
  };
  const over = (a: Animal, d: number): Eye => ({ x: a.x, y: a.y + d, z: a.z, fx: 0, fy: -1, fz: 0 });

  it("a giant clam shuts fast when the diver comes over it and opens again slowly", () => {
    const clam = one("clam");
    expect(clam.show).toBe(1);
    run(clam, over(clam, CLAM.shut - 0.5), 1);
    expect(clam.show).toBeLessThan(0.15);
    run(clam, far, 1);
    expect(clam.show).toBeLessThan(0.5);
    run(clam, far, 20);
    expect(clam.show).toBeGreaterThan(0.95);
  });

  it("a crab left alone walks about its home and no further", () => {
    const crab = one("crab");
    let most = 0, walked = 0;
    for (let t = 0; t < 120; t += 1 / 30) {
      const x = crab.x, z = crab.z;
      live(crab, ctx, 1 / 30, t, far);
      walked += Math.hypot(crab.x - x, crab.z - z);
      most = Math.max(most, Math.hypot(crab.x - crab.hx, crab.z - crab.hz));
      expect(crab.y).toBeCloseTo(ctx.ground(crab.x, crab.z), 6);
    }
    expect(walked).toBeGreaterThan(0.5);
    expect(most).toBeLessThan(CRAB.range + 0.01);
    expect(crab.show).toBeLessThan(0.01);
  });

  it("a crab runs from a diver who comes near, sideways, and lifts its claws at one who comes nearer still", () => {
    const crab = one("crab");
    const eye: Eye = { x: crab.x + CRAB.flee - 0.6, y: crab.y + 0.3, z: crab.z, fx: -1, fy: 0, fz: 0 };
    const before = Math.hypot(eye.x - crab.x, eye.z - crab.z);
    run(crab, eye, 2);
    expect(Math.hypot(eye.x - crab.x, eye.z - crab.z)).toBeGreaterThan(before + 0.4);
    // its body is across the way it went: forward (sin yaw, cos yaw) is square to the line from the diver
    const away = [crab.x - eye.x, crab.z - eye.z];
    const l = Math.hypot(away[0]!, away[1]!);
    expect(Math.abs((Math.sin(crab.yaw) * away[0]! + Math.cos(crab.yaw) * away[1]!) / l)).toBeLessThan(0.35);
    // the diver right over it: it stands, turned to them, claws up
    const close: Eye = { x: crab.x + 0.5, y: crab.y + 0.4, z: crab.z, fx: -1, fy: 0, fz: 0 };
    run(crab, close, 2);
    expect(crab.show).toBeGreaterThan(0.9);
    expect(Math.sin(crab.yaw)).toBeGreaterThan(0.9);
    run(crab, far, 3);
    expect(crab.show).toBeLessThan(0.1);
  });

  it("a seahorse hangs over the bottom by its rock, and sinks and turns its back when the diver is close", () => {
    const horse = one("horse");
    run(horse, far, 5);
    const high = horse.y - ctx.ground(horse.x, horse.z);
    expect(high).toBeGreaterThan(0.1);
    expect(high).toBeLessThan(0.35);
    expect(Math.hypot(horse.x - horse.hx, horse.z - horse.hz)).toBeLessThan(HORSE.drift + 0.1);
    const eye: Eye = { x: horse.x + 0.8, y: horse.y + 0.2, z: horse.z, fx: -1, fy: 0, fz: 0 };
    run(horse, eye, 6);
    expect(horse.y - ctx.ground(horse.x, horse.z)).toBeLessThan(high);
    // forward (sin yaw, cos yaw) points away from the diver
    expect(Math.sin(horse.yaw) * (eye.x - horse.x) + Math.cos(horse.yaw) * (eye.z - horse.z)).toBeLessThan(0);
  });
});

describe("the small animals' bodies", () => {
  const sound = (g: { getAttribute(n: string): { count: number; array: ArrayLike<number> }; getIndex(): { count: number } | null }) => {
    const p = g.getAttribute("position");
    const n = g.getAttribute("normal");
    let lo = 1e9, hi = -1e9, wide = 0;
    for (let i = 0; i < p.count; i++) {
      expect(Number.isFinite(p.array[i * 3]! + p.array[i * 3 + 1]! + p.array[i * 3 + 2]!)).toBe(true);
      expect(Math.hypot(n.array[i * 3]!, n.array[i * 3 + 1]!, n.array[i * 3 + 2]!)).toBeCloseTo(1, 3);
      lo = Math.min(lo, p.array[i * 3 + 1]!);
      hi = Math.max(hi, p.array[i * 3 + 1]!);
      wide = Math.max(wide, Math.hypot(p.array[i * 3]!, p.array[i * 3 + 2]!));
    }
    return { triangles: g.getIndex()!.count / 3, lo, hi, wide };
  };

  it("a sea star has five arms of its measure, lying flat", () => {
    const s = sound(starGeometry());
    expect(s.wide).toBeCloseTo(1, 1);
    expect(s.hi).toBeLessThan(0.25);
    expect(s.triangles).toBe(5 * 7 * 4 * 2);
  });

  it("an urchin's spines reach about its measure and stand on the ground", () => {
    const s = sound(urchinGeometry());
    expect(s.wide).toBeGreaterThan(0.7);
    expect(s.wide).toBeLessThan(1.1);
    expect(s.lo).toBeGreaterThan(-0.2);
  });

  it("a crab is as wide as its measure across the shell, its feet on the ground, eight legs and two claws", () => {
    const g = crabGeometry();
    const s = sound(g);
    expect(s.lo).toBeGreaterThan(-0.03);
    expect(s.lo).toBeLessThan(0.03);
    const fin = g.getAttribute("fin");
    const phases = new Set<string>();
    let claws = 0;
    for (let i = 0; i < fin.count; i++) {
      if (fin.getX(i) === 1) phases.add(fin.getZ(i).toFixed(3));
      if (fin.getX(i) === 2) claws++;
    }
    // the legs step in two sets, alternately
    expect(phases.size).toBe(2);
    expect(claws).toBe(2 * 5 * 5);
  });

  it("a seahorse stands upright, as tall as its measure, and a clam is as long as its measure", () => {
    const h = sound(horseGeometry());
    expect(h.hi).toBeCloseTo(1, 1);
    expect(h.lo).toBeGreaterThan(-0.05);
    const c = sound(clamGeometry());
    expect(c.wide).toBeGreaterThan(0.45);
    expect(c.wide).toBeLessThan(0.6);
  });
});

describe("the fishes added to the reef", () => {
  const NEW = ["snapper", "angel", "trevally", "cleaner"] as const;

  it("are four more species, each with its own measures", () => {
    for (const k of NEW) {
      const sp = FISH[k]!;
      expect(sp.name).toMatch(/\(/);
      expect(sp.burst).toBeGreaterThan(sp.cruise);
      const o = outline(sp.shape);
      for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        expect(o.up(t)).toBeGreaterThan(0);
        expect(o.down(t)).toBeGreaterThan(0);
        expect(o.w(t)).toBeGreaterThan(0);
      }
      // every colour the painter gives is a colour
      for (const t of [0.05, 0.3, 0.6, 0.95])
        for (const y of [-0.1, 0, 0.1]) for (const c of sp.paint.body(t, y, 0, o)) { expect(c).toBeGreaterThanOrEqual(0); expect(c).toBeLessThanOrEqual(1.0001); }
    }
    // the angelfish is a tall disc, the cleaner a finger of a fish, the trevally the largest
    expect(outline(FISH.angel!.shape).H).toBeGreaterThan(outline(FISH.cleaner!.shape).H * 2.5);
    expect(FISH.trevally!.length).toBeGreaterThan(FISH.snapper!.length);
    expect(FISH.cleaner!.length).toBeLessThan(0.12);
  });

  const group = (kind: Group["kind"], species: string, n: number, extra: Partial<Group> = {}): Group => {
    const pool = new Pool(FISH[species]!, 64);
    const members: number[] = [];
    for (let k = 0; k < n; k++) { const i = pool.take(); pool.size[i] = FISH[species]!.length; members.push(i); }
    const g: Group = { key: 77, kind, pool, members, x: 0, y: -8, z: 0, r: 1.5, floor: -12, obstacles: [], dir: 0, a: 1, b: 0, fear: 0, rnd: groupRandom(77), tick: 0, ...extra };
    settle(g);
    return g;
  };
  const steps = (g: Group, eye: Eye, seconds: number, t0 = 0): void => {
    for (let t = 0; t < seconds; t += 1 / 30) { turnHunters(); behave(g, 1 / 30, t0 + t, eye, 0, 0, () => -12); }
  };

  it("a resting shoal hardly moves, and opens round a diver who swims into it", () => {
    const g = group("hang", "snapper", 40);
    const p = g.pool;
    steps(g, far, 6);
    let speed = 0;
    for (const i of g.members) speed = Math.max(speed, Math.hypot(p.vx[i]!, p.vy[i]!, p.vz[i]!));
    expect(speed).toBeLessThan(0.25);
    for (const i of g.members) expect(Math.hypot(p.px[i]! - g.x, p.pz[i]! - g.z)).toBeLessThan(g.r + 0.6);
    // the diver in its middle
    const eye: Eye = { x: 0, y: -8, z: 0, fx: 0, fy: 0, fz: -1 };
    steps(g, eye, 6, 6);
    for (const i of g.members) expect(Math.hypot(p.px[i]! - eye.x, p.py[i]! - eye.y, p.pz[i]! - eye.z)).toBeGreaterThan(PARTING * 0.6);
    // and it closes again
    steps(g, far, 8, 12);
    let near = 0;
    for (const i of g.members) if (Math.hypot(p.px[i]!, p.py[i]! + 8, p.pz[i]!) < PARTING * 0.6) near++;
    expect(near).toBeGreaterThan(0);
  });

  it("an angelfish comes to look at a diver who is near, and does not come too close", () => {
    const g = group("roam", "angel", 1, { r: 10 });
    const p = g.pool;
    const i = g.members[0]!;
    const eye: Eye = { x: p.px[i]! + 5, y: -9, z: p.pz[i]!, fx: -1, fy: 0, fz: 0 };
    let least = 1e9, looked = false;
    for (let t = 0; t < 30; t += 1 / 30) {
      turnHunters();
      behave(g, 1 / 30, t, eye, 0, 0, () => -12);
      const d = Math.hypot(p.px[i]! - eye.x, p.py[i]! - eye.y, p.pz[i]! - eye.z);
      least = Math.min(least, d);
      if (p.mode[i] === 3) looked = true;
    }
    expect(looked).toBe(true);
    expect(least).toBeLessThan(CURIOUS.to + 1);
    expect(least).toBeGreaterThan(0.8);
    // having looked, it does not look again at once
    expect(p.fear[i]).toBeGreaterThan(0);
  });

  it("a hunting pack goes round its loop without ever turning back, now idling and now running", () => {
    const g = group("hunt", "trevally", 5, { a: 30, b: 8 });
    let last = Math.atan2(hunter(g, 0)[2] / 8, hunter(g, 0)[0] / 30);
    let lo = 1, hi = 0, round = 0;
    for (let t = 0.25; t < 400; t += 0.25) {
      const [x, , z, run] = hunter(g, t);
      const a = Math.atan2(z / 8, x / 30);
      let d = a - last;
      if (d < -Math.PI) d += Math.PI * 2;
      expect(d).toBeGreaterThanOrEqual(-1e-9);
      round += d;
      last = a;
      lo = Math.min(lo, run);
      hi = Math.max(hi, run);
    }
    expect(round).toBeGreaterThan(Math.PI * 2);
    expect(lo).toBeLessThan(0.05);
    expect(hi).toBeGreaterThan(0.95);
  });

  it("the small fish of a head take cover when the pack comes by", () => {
    const pack = group("hunt", "trevally", 4, { x: 0, y: -8, z: 0, a: 0.5, b: 0.5 });
    const cloud = group("cloud", "anthias", 12, { x: 0, y: -8.5, z: 0, r: 2 });
    for (let t = 0; t < 4; t += 1 / 30) {
      turnHunters();
      behave(pack, 1 / 30, t, far, 0, 0, () => -12);
      behave(cloud, 1 / 30, t, far, 0, 0, () => -12);
    }
    expect(cloud.fear).toBeGreaterThan(0.6);
    // and are calm again when it has gone
    for (let t = 4; t < 14; t += 1 / 30) { turnHunters(); behave(cloud, 1 / 30, t, far, 0, 0, () => -12); }
    expect(cloud.fear).toBeLessThan(0.1);
  });

  it("a cleaner wrasse dances at its station, and comes out to a diver who waits close by", () => {
    const g = group("clean", "cleaner", 1, { r: 2 });
    const p = g.pool;
    const i = g.members[0]!;
    steps(g, far, 6);
    const sx = p.sx[i]!, sy = p.sy[i]!, sz = p.sz[i]!;
    expect(Math.hypot(p.px[i]! - sx, p.py[i]! - sy, p.pz[i]! - sz)).toBeLessThan(0.5);
    // the bob: its wanted pitch goes both ways within two beats
    let up = false, down = false;
    for (let t = 6; t < 6 + 2 / DANCE.beat; t += 1 / 30) {
      turnHunters();
      behave(g, 1 / 30, t, far, 0, 0, () => -12);
      if (p.fy[i]! > 0.2) up = true;
      if (p.fy[i]! < -0.6) down = true;
    }
    expect(up && down).toBe(true);
    const eye: Eye = { x: sx + 2, y: sy + 0.3, z: sz, fx: -1, fy: 0, fz: 0 };
    steps(g, eye, 8, 10);
    const d = Math.hypot(p.px[i]! - eye.x, p.py[i]! - eye.y, p.pz[i]! - eye.z);
    expect(d).toBeLessThan(1.3);
  });
});
