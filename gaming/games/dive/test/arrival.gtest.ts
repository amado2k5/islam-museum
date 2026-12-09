// The arrival: where a visit begins, and that the court is found on the way in and not shown at once.
// (The outside review of 8 December 2026, D06: the visit began on open sand before the court's front, a stage set.)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARCH, ARRIVAL, GAP } from "../src/arrival";
import { REEF, Terrain, baseHeight, sectorOf } from "../src/data/terrain";
import { COLUMNS, Court, WAY, wayAt } from "../src/view/court/court";

const here = dirname(fileURLToPath(import.meta.url));
const SEED = 20261208;
const DEG = Math.PI / 180;
const round1 = (v: number) => Math.round(v * 10) / 10;

/** The court's place, worked out as the compiler does from the list of landmarks. */
const source = (JSON.parse(readFileSync(join(here, "../data/signatures.json"), "utf8")) as { key: string; eco: "reef"; offset: number; r: number; radius: number }[]).find((s) => s.key === "rosette-reef")!;
const bearing = (sectorOf(source.eco).angle + source.offset) * DEG;
const court = { x: round1(Math.cos(bearing) * source.r), z: round1(Math.sin(bearing) * source.r) };
const terrain = new Terrain(SEED, [{ key: "sig:rosette-reef", e: "reef", x: court.x, z: court.z, y: round1(baseHeight(court.x, court.z, SEED)), r: source.radius, n: 1 }]);
/** A place of the court's own plan, in the world (the court is turned to face the reef's crest). */
const world = (lx: number, lz: number) => ({ x: court.x - lx, z: court.z - lz });
/** How near a straight line from a to b passes to a point. */
const passes = (a: { x: number; z: number }, b: { x: number; z: number }, p: { x: number; z: number }) => {
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2)));
  return Math.hypot(a.x + (b.x - a.x) * t - p.x, a.z + (b.z - a.z) * t - p.z);
};
const between = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe("where a visit begins", () => {
  it("is on the fore-reef outside the crest, in open water over the sand of a groove, between two spurs", () => {
    const r = Math.hypot(ARRIVAL.x, ARRIVAL.z);
    expect(r).toBeGreaterThan(REEF.crest + 20);
    expect(r).toBeLessThan(REEF.wall);
    const ground = terrain.height(ARRIVAL.x, ARRIVAL.z);
    expect(ARRIVAL.y - ground).toBeGreaterThan(1.5);
    expect(ARRIVAL.y - ground).toBeLessThan(5);
    expect(ARRIVAL.y).toBeLessThan(-5);
    // across the way it faces, the reef stands up on both hands within a few strokes
    const across = { x: Math.cos(ARRIVAL.yaw * DEG), z: Math.sin(ARRIVAL.yaw * DEG) };
    for (const side of [-1, 1]) {
      let top = -1e9;
      for (let d = 4; d <= 14; d += 1) top = Math.max(top, terrain.height(ARRIVAL.x + across.x * d * side, ARRIVAL.z + across.z * d * side));
      expect(top, side < 0 ? "the spur on the left" : "the spur on the right").toBeGreaterThan(ground + 3);
    }
  });

  it("faces into the groove, toward the arch, with the court far out of sight beyond it", () => {
    const facing = { x: Math.sin(ARRIVAL.yaw * DEG), z: -Math.cos(ARRIVAL.yaw * DEG) };
    const toArch = { x: ARCH.x - ARRIVAL.x, z: ARCH.z - ARRIVAL.z };
    const cos = (facing.x * toArch.x + facing.z * toArch.z) / Math.hypot(toArch.x, toArch.z);
    expect(Math.acos(cos) / DEG).toBeLessThan(20);
    // (the water lets a diver see some fifty metres)
    expect(between(ARRIVAL, court)).toBeGreaterThan(80);
    expect(between(ARCH, court)).toBeGreaterThan(55);
    // and the way is in that order: the arch, the gap, the court
    expect(between(ARRIVAL, ARCH)).toBeLessThan(between(ARRIVAL, GAP));
    expect(between(ARRIVAL, GAP)).toBeLessThan(between(ARRIVAL, court));
  });

  it("is where the page begins, with no other heading of its own", () => {
    const page = readFileSync(join(here, "../src/main.ts"), "utf8");
    expect(page).toContain("x: ARRIVAL.x, y: ARRIVAL.y, z: ARRIVAL.z");
    expect(page).toContain('num("yaw", ARRIVAL.yaw)');
    expect(page).toContain('num("pitch", ARRIVAL.pitch)');
    expect(page).toContain("{ x: ARCH.x, z: ARCH.z }");
  });
});

describe("the way in", () => {
  it("is a groove: a floor of sand a diver can follow from the arch to the gap, with the reef high on both sides", () => {
    const line: [number, number][] = [[ARCH.x, ARCH.z], [-3, 430], [-3, 414], [GAP.x, GAP.z]];
    for (let k = 0; k + 1 < line.length; k++) {
      const [ax, az] = line[k]!;
      const [bx, bz] = line[k + 1]!;
      const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2);
      for (let i = 0; i <= n; i++) {
        const x = ax + ((bx - ax) * i) / n;
        const z = az + ((bz - az) * i) / n;
        let floor = 0;
        for (let d = -3; d <= 3; d += 0.5) floor = Math.min(floor, terrain.height(x + d, z));
        // a diver at nine metres has water under them all the way
        expect(floor, `the floor at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeLessThan(-10);
      }
    }
    for (let z = 416; z <= 444; z += 4) {
      let floor = 0;
      let at = 0;
      for (let x = -8; x <= 8; x += 0.5) if (terrain.height(x, z) < floor) { floor = terrain.height(x, z); at = x; }
      expect(terrain.height(at - 12, z), `the western spur at ${z}`).toBeGreaterThan(floor + 2.5);
      expect(terrain.height(at + 12, z), `the eastern spur at ${z}`).toBeGreaterThan(floor + 2.5);
    }
  });

  it("opens on the court: near enough to be found from the gap, on ground of its own a little above the sand", () => {
    const front = world(0, -4.4);
    expect(between(GAP, front)).toBeGreaterThan(15);
    expect(between(GAP, front)).toBeLessThan(32);
    // the court's ground is level to its corners and no farther: the reef's own ground is whole thirty metres off
    const level = terrain.height(court.x, court.z);
    for (const [lx, lz] of [[8.6, 6.2], [-8.6, 6.2], [8.6, -6.2], [-8.6, -6.2]] as const) expect(terrain.height(world(lx, lz).x, world(lx, lz).z)).toBeCloseTo(level, 6);
    for (const [dx, dz] of [[30, 0], [-30, 0], [0, 30], [0, -30]] as const) expect(terrain.height(court.x + dx, court.z + dz)).toBe(baseHeight(court.x + dx, court.z + dz, SEED));
    expect(level).toBeGreaterThan(terrain.height(GAP.x, GAP.z) + 0.4);
    // and it stands off the groove's line, so that it is not met square on
    expect(Math.abs(court.x - -3)).toBeGreaterThan(8);
  });

  it("has a head of reef between the gap and the court's western end, clear of the paved way", () => {
    const heads = Court.bommies(court);
    const head = heads[0]!;
    // from the gap, the line of sight to the foot of the westernmost standing column passes through the head
    expect(passes(GAP, world(COLUMNS[COLUMNS.length - 1]!, -4.4), head)).toBeLessThan(head.r);
    // but not the line to the easternmost column: the eastern bays are seen beside it
    expect(passes(GAP, world(COLUMNS[0], -4.4), head)).toBeGreaterThan(head.r + 1);
    // the walk keeps clear of every head's crown
    for (let i = 0; i <= 40; i++) {
      const [lx, lz] = wayAt(i / 40);
      for (const h of heads) expect(between(world(lx, lz), h), `the walk at ${(i / 40).toFixed(2)}`).toBeGreaterThan(h.r + WAY.wide / 2);
    }
  });

  it("is marked by what is left of a paved walk, from the foot of the steps down toward the gap", () => {
    const [x0, z0] = wayAt(0);
    const [x1, z1] = wayAt(1);
    // it begins before the steps, on the court's own level ground
    expect(Math.abs(x0)).toBeLessThan(1);
    expect(-z0).toBeCloseTo(WAY.from, 6);
    expect(Math.hypot(x0, z0)).toBeLessThan(13);
    // it ends near the gap, lower down, and short of the reef's rock
    expect(between(world(x1, z1), GAP)).toBeLessThan(6);
    expect(terrain.height(world(x1, z1).x, world(x1, z1).z)).toBeLessThan(terrain.height(world(x0, z0).x, world(x0, z0).z) - 0.5);
    // and it bends toward the gap, which lies west of the court's middle
    expect(GAP.x).toBeLessThan(court.x);
    expect(world(x1, z1).x).toBeLessThan(world(x0, z0).x - 1);
  });
});
