// The Dark Chamber, the fifth historic place: where it stands, how the radar shows it, its plan, what of it is
// solid, where its records are met, what its strings say, and where the light of its lamps goes.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARRIVAL } from "../src/arrival";
import { baseHeight, sectorOf } from "../src/data/terrain";
import { COLOURS, REACH, onChart } from "../src/ui/radar";
import { BENCH, DOOR, DOOR_APEX, DUSK, HOLE, KEY, LAMP, LAMPS, PLAQUES, PORTICO, ROOM, SCREEN, TERRACE, floorOf, solidsOf } from "../src/view/chamber/plan";
import { ABSORBED, type P3, apart, core, edge, lit, share, spot, strength } from "../src/view/chamber/rays";
import { BLOCK, KEY as WELL, SHAFT } from "../src/view/measure/plan";
import { KEY as WHEEL } from "../src/view/noria/plan";
import { KEY as OBSERVATORY } from "../src/view/observatory/plan";

const here = dirname(fileURLToPath(import.meta.url));
const SEED = 20261208;
const DEG = Math.PI / 180;
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
const strings = (lang: string) => JSON.parse(readFileSync(join(here, `../i18n/${lang}.json`), "utf8")) as Record<string, string>;

interface Source { key: string; eco: "reef"; offset: number; r: number; radius: number; id: string }
const sources = JSON.parse(readFileSync(join(here, "../data/signatures.json"), "utf8")) as Source[];
const placeOf = (key: string) => {
  const s = sources.find((x) => x.key === key)!;
  const a = (sectorOf(s.eco).angle + s.offset) * DEG;
  const x = Math.cos(a) * s.r, z = Math.sin(a) * s.r;
  return { x, z, y: baseHeight(x, z, SEED), id: s.id };
};
const [court, observatory, wheel, well, chamber] = [placeOf("rosette-reef"), placeOf(OBSERVATORY), placeOf(WHEEL), placeOf(WELL), placeOf(KEY)];
/** The height of the well's top, as that place works it out. */
const wellTop = (() => {
  let high = -1e9;
  for (let x = -SHAFT.half - 1; x <= BLOCK.half; x += 1) for (let z = -SHAFT.half - 1; z <= SHAFT.half + 1; z += 1) high = Math.max(high, baseHeight(well.x + x, well.z + z, SEED));
  return high + 0.4 + SHAFT.deep;
})();
/** The height of the chamber's terrace: a landmark's ground is levelled to the height at its middle, and the terrace is a step over it. */
const terrace = chamber.y + 0.4;
const bearing = (from: { x: number; z: number }, to: { x: number; z: number }) => ((Math.atan2(to.x - from.x, -(to.z - from.z)) / DEG) + 360) % 360;
const between = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

const hole: P3 = [HOLE.x, HOLE.y, HOLE.z];
const lamps = LAMPS.map((l) => [LAMP.x, l.y, l.z] as P3);
const patches = lamps.map((l) => spot(l, hole, SCREEN));
const walls = patches.map((s) => [SCREEN, s.y, s.z] as P3);
const along = (a: P3, b: P3, f: number): P3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];

describe("where the dark chamber stands", () => {
  it("is a landmark of the reef, held by a record that belongs to the reef's slope", () => {
    // (the experiment's own record is an invention; the reef's landmark is held by the record of the glass of
    // which lamps were blown)
    expect(chamber.id).toBe("concept/plant-ash-glass");
    expect(sources.filter((s) => s.key === KEY)).toHaveLength(1);
  });

  it("is far from the four other places", () => {
    for (const other of [court, observatory, wheel, well]) expect(Math.hypot(chamber.x - other.x, chamber.z - other.z)).toBeGreaterThan(REACH * 4);
  });

  it("lies in a fifth direction from the arrival: to the west", () => {
    const to = [court, observatory, wheel, well, chamber].map((p) => bearing(ARRIVAL, p));
    for (let i = 0; i < 4; i++) expect(between(to[4]!, to[i]!), `from place ${i}`).toBeGreaterThan(35);
    expect(between(to[4]!, 270)).toBeLessThan(15);
    // so at the arrival the radar shows five marks, each apart from the others on its rim
    const pose = { x: ARRIVAL.x, z: ARRIVAL.z, yaw: ARRIVAL.yaw * DEG };
    const marks = [court, observatory, wheel, well, chamber].map((p) => onChart(pose, p));
    for (const m of marks) expect(m.r).toBe(1);
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) expect(Math.hypot(marks[i]!.dx - marks[j]!.dx, marks[i]!.dy - marks[j]!.dy)).toBeGreaterThan(0.6);
  });

  it("has its terrace a little deeper than the top of the well of measure", () => {
    expect(terrace).toBeLessThan(wellTop - 1.5);
    expect(terrace).toBeGreaterThan(wellTop - 6);
    // and its sides reach below the ground everywhere under it, down the slope
    let low = 1e9;
    for (let x = TERRACE.x0; x <= TERRACE.x1; x += 1) for (let z = TERRACE.z0; z <= TERRACE.z1; z += 1) low = Math.min(low, baseHeight(chamber.x + x, chamber.z + z, SEED));
    expect(terrace - TERRACE.skirt).toBeLessThan(low);
  });
});

describe("the dark chamber on the radar", () => {
  it("has a colour of its own, well apart from the other four", () => {
    const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const c = rgb(COLOURS.chamber);
    for (const other of [COLOURS.court, COLOURS.observatory, COLOURS.wheel, COLOURS.well]) {
      const o = rgb(other);
      expect(Math.hypot(c[0]! - o[0]!, c[1]! - o[1]!, c[2]! - o[2]!)).toBeGreaterThan(100);
    }
  });

  it("is named, and its three records explained, in all seven languages", () => {
    for (const lang of LANGS) {
      const t = strings(lang);
      for (const key of ["radar_chamber", "own_lamps", "own_chamber", "own_terrace"]) {
        expect(t[key], `${lang} ${key}`).toBeTruthy();
        if (lang === "ar" || lang === "ur") expect(t[key]).not.toMatch(/[()ﷺ]/);
      }
    }
  });
});

describe("the plan of the dark chamber", () => {
  it("has a closed room on the terrace with one door a diver can pass and one hole no diver can", () => {
    expect(ROOM.x0).toBeGreaterThan(TERRACE.x0);
    expect(ROOM.z1).toBeLessThan(TERRACE.z1 - 2);
    expect(DOOR.half * 2).toBeGreaterThanOrEqual(1.8);
    expect(DOOR_APEX).toBeGreaterThan(2.8);
    expect(DOOR_APEX).toBeLessThan(ROOM.high - 0.8);
    expect(HOLE.half * 2).toBeLessThan(0.3);
    // the hole is through the eastern wall, and the door is not in the wall the light falls on nor the one it enters by
    expect(HOLE.x).toBeGreaterThan(ROOM.x1 - ROOM.wall);
    expect(HOLE.x).toBeLessThan(ROOM.x1);
    expect(SCREEN).toBeCloseTo(ROOM.x0 + ROOM.wall);
  });

  it("has five lamps on their bench east of the hole, each at its own height and its own place in the row", () => {
    expect(LAMPS).toHaveLength(5);
    expect(new Set(LAMPS.map((l) => l.y)).size).toBe(5);
    expect(new Set(LAMPS.map((l) => l.z)).size).toBe(5);
    for (const l of LAMPS) {
      // (each on a pier of its own height, under its foot)
      expect(l.y - LAMP.foot).toBeGreaterThan(BENCH.high + 0.3);
      expect(l.y - LAMP.foot).toBeLessThan(l.y - LAMP.r);
      expect(l.z).toBeGreaterThan(BENCH.z0);
      expect(l.z).toBeLessThan(BENCH.z1);
      expect(floorOf(LAMP.x, l.z)).toBe(0);
    }
    expect(LAMP.x).toBeGreaterThan(ROOM.x1 + 4);
    // the portico is on the terrace, clear of the lamps' light
    for (const x of PORTICO.xs) expect(floorOf(x, PORTICO.z)).toBe(0);
    expect(Math.abs(PORTICO.z)).toBeGreaterThan(Math.abs(BENCH.z0) + 2);
  });
});

describe("where the light of the lamps goes", () => {
  it("falls on the wall in the order of the lamps turned about: north to south, and high to low", () => {
    for (let i = 1; i < lamps.length; i++) {
      // (the lamps run north to south and rise; their lights run south to north and fall)
      expect(lamps[i]![2]).toBeGreaterThan(lamps[i - 1]![2]);
      expect(patches[i]!.z).toBeLessThan(patches[i - 1]!.z);
      expect(lamps[i]![1]).toBeGreaterThan(lamps[i - 1]![1]);
      expect(patches[i]!.y).toBeLessThan(patches[i - 1]!.y);
    }
    // the lamp level with the hole lights the wall level with it; each line is straight through the hole
    expect(patches[2]!.y).toBeCloseTo(HOLE.y);
    expect(patches[2]!.z).toBeCloseTo(HOLE.z);
    lamps.forEach((l, i) => expect(apart(hole, l, walls[i]!)).toBeLessThan(1e-9));
  });

  it("gives each lamp a patch of its own on the wall: wholly lit at its heart, soft at its edge, apart from the next", () => {
    const inner = (ROOM.z1 - ROOM.z0) / 2 - ROOM.wall;
    patches.forEach((s, i) => {
      const [c, e] = [core(HOLE.half, LAMP.r, s.t), edge(HOLE.half, LAMP.r, s.t)];
      expect(c).toBeGreaterThan(0.05);
      expect(e).toBeGreaterThan(c * 2);
      expect(Math.abs(s.z) + e).toBeLessThan(inner);
      expect(s.y - e).toBeGreaterThan(0.3);
      expect(s.y + e).toBeLessThan(ROOM.high);
      if (i > 0) expect(Math.hypot(s.y - patches[i - 1]!.y, s.z - patches[i - 1]!.z)).toBeGreaterThan(e * 2);
    });
    // a point lamp and a point hole would give a point; a larger hole or a larger lamp, a wider and softer patch
    expect(edge(0, 0, 1.3)).toBe(0);
    expect(edge(0.2, 0.1, 1.3)).toBeGreaterThan(edge(0.1, 0.1, 1.3));
    expect(core(0.1, 0.3, 1.3)).toBe(0);
    // the hole is square and the lamp round, so the patch is a square with round corners: whole at its heart and
    // into the corners of that square, gone at its edge, and gone sooner toward a corner than along a side
    const [t, c, e] = [patches[0]!.t, core(HOLE.half, LAMP.r, patches[0]!.t), edge(HOLE.half, LAMP.r, patches[0]!.t)];
    expect(share(0, 0, HOLE.half, LAMP.r, t)).toBe(1);
    expect(share(c * 0.99, c * 0.99, HOLE.half, LAMP.r, t)).toBe(1);
    expect(share(e, 0, HOLE.half, LAMP.r, t)).toBe(0);
    const mid = (c + e) / 2;
    expect(share(mid, 0, HOLE.half, LAMP.r, t)).toBeCloseTo(0.5);
    expect(share(mid, mid, HOLE.half, LAMP.r, t)).toBeLessThan(share(mid, 0, HOLE.half, LAMP.r, t));
    expect(share(0, mid, HOLE.half, LAMP.r, t)).toBeCloseTo(share(mid, 0, HOLE.half, LAMP.r, t));
  });

  it("thins as the square of the distance, and the sea takes a share with every metre besides", () => {
    expect(strength(2) / strength(4)).toBeCloseTo(4 * Math.exp(ABSORBED * 2));
    expect(strength(4)).toBeLessThan(strength(2) / 4);
    expect(ABSORBED).toBeGreaterThan(0.02);
    expect(ABSORBED).toBeLessThan(0.3);
  });

  it("goes out for one lamp alone when a diver is in the way of that lamp, before the hole or after it", () => {
    for (let i = 0; i < lamps.length; i++) {
      for (const at of [along(lamps[i]!, hole, 0.3), along(hole, walls[i]!, 0.85)]) {
        const levels = lamps.map((l, j) => lit(at, l, hole, walls[j]!));
        expect(levels[i], `lamp ${i}`).toBe(0);
        levels.forEach((v, j) => { if (j !== i) expect(v, `lamp ${j} with ${i} covered`).toBe(1); });
      }
    }
    // in the hole every light is in the same place, and a body there darkens them all; far off, none
    expect(lamps.map((l, j) => lit(hole, l, hole, walls[j]!))).toEqual([0, 0, 0, 0, 0]);
    expect(lamps.map((l, j) => lit([8, 2, 6], l, hole, walls[j]!))).toEqual([1, 1, 1, 1, 1]);
    // and it comes back by degrees as the diver draws clear
    const part = lit([lamps[2]![0] - 2, lamps[2]![1] + 0.55, lamps[2]![2]], lamps[2]!, hole, walls[2]!);
    expect(part).toBeGreaterThan(0);
    expect(part).toBeLessThan(1);
  });
});

describe("what is solid in the dark chamber", () => {
  const solids = solidsOf();
  const inside = (x: number, y: number, z: number) => solids.some((s) => Math.abs(x - s.x) < s.rx && Math.abs(y - s.y) < s.ry && Math.abs(z - s.z) < s.rz);

  it("leaves open the door, the room within, and the way of every lamp's light", () => {
    for (const y of [0.5, 1.5, 2.5]) for (const z of [ROOM.z1 + 0.5, ROOM.z1 - ROOM.wall / 2, ROOM.z1 - ROOM.wall - 0.5]) expect(inside(DOOR.x, y, z), `door ${y},${z}`).toBe(false);
    for (const [x, y, z] of [[-7, 2, 0], [-10.5, 1, -3], [-3.5, 4, 3]] as const) expect(inside(x, y, z)).toBe(false);
    lamps.forEach((l, i) => {
      for (const f of [0.05, 0.3, 0.6, 0.85]) { const p = along(l, hole, f); expect(inside(p[0], p[1], p[2]), `lamp ${i} before the hole at ${f}`).toBe(false); }
      for (const f of [0.1, 0.5, 0.95]) { const p = along(hole, walls[i]!, f); expect(inside(p[0], p[1], p[2]), `lamp ${i} within at ${f}`).toBe(false); }
    });
  });

  it("stops a diver at the walls, the roof, the hole, the bench, the columns and the terrace's own body", () => {
    expect(inside(-7, 2, ROOM.z0 + 0.4)).toBe(true);
    expect(inside(ROOM.x0 + 0.4, 2, 0)).toBe(true);
    expect(inside(HOLE.x, HOLE.y, 1.5)).toBe(true);
    expect(inside(HOLE.x, HOLE.y, HOLE.z)).toBe(true);
    expect(inside(DOOR.x, ROOM.high - 0.4, ROOM.z1 - 0.4)).toBe(true);
    expect(inside(-7, ROOM.high + 0.3, 0)).toBe(true);
    expect(inside(BENCH.x, 0.5, 0)).toBe(true);
    expect(inside(LAMP.x, BENCH.high + 0.4, LAMPS[4].z)).toBe(true);
    expect(inside(PORTICO.xs[0], 3, PORTICO.z)).toBe(true);
    expect(inside(PORTICO.xs[1], 3, PORTICO.z)).toBe(false);
    expect(inside(TERRACE.x0 + 0.5, -10, 0)).toBe(true);
  });

  it("opens each record where a diver can be, in open water", () => {
    expect(PLAQUES.map((p) => p.id)).toEqual(["invention/camera-obscura", "person/ibn-al-haytham", "concept/plant-ash-glass"]);
    for (const p of PLAQUES) {
      let open = false;
      for (let a = 0; a < 16 && !open; a++) for (const r of [0, 0.5, 0.9]) {
        const [x, z] = [p.x + Math.cos((a / 16) * Math.PI * 2) * p.r * r, p.z + Math.sin((a / 16) * Math.PI * 2) * p.r * r];
        const ground = floorOf(x, z);
        if (ground !== null && p.y > ground && !inside(x, p.y, z)) open = true;
      }
      expect(open, p.id).toBe(true);
      expect(new Set([p.id, ...p.also]).size).toBe(p.also.length + 1);
    }
    // the first is met before the lamps, the second within the room
    expect(PLAQUES[0].x).toBeGreaterThan(BENCH.x);
    expect(PLAQUES[1].x).toBeGreaterThan(SCREEN);
    expect(PLAQUES[1].x).toBeLessThan(ROOM.x1 - ROOM.wall);
    expect(DUSK.far).toBeGreaterThan(DUSK.near);
  });
});
