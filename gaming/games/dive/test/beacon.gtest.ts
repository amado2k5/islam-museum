// The Light Tower, the seventh historic place: where it stands, how the radar shows it, its plan, what of it is
// solid, where its records are met, what its strings say, how dark it is, and how the light of its fire goes
// through the water.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARRIVAL } from "../src/arrival";
import { baseHeight, sectorOf } from "../src/data/terrain";
import { COLOURS, REACH } from "../src/ui/radar";
import { BEAM, BODY, FLAME, SOURCE, TAKEN, aim, along, bright, clear, light, lit, passed, passing, reach, shaded, spread, turned, wide } from "../src/view/beacon/beam";
import { BASE, DOOR, DOOR_APEX, DUSK, FALLEN, FIRE, KEY, LANTERN, MID, MIRROR, PLAQUES, PLINTH, STEPS, TERRACE, TOP, duskOf, floorOf, solidsOf } from "../src/view/beacon/plan";
import { DUSK_MOST, KNEE } from "../src/view/dusk";
import { KEY as MILL } from "../src/view/mill/plan";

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
const tower = placeOf(KEY);
const others = sources.filter((s) => s.eco === "reef" && s.key !== KEY).map((s) => placeOf(s.key));
const bearing = (from: { x: number; z: number }, to: { x: number; z: number }) => ((Math.atan2(to.x - from.x, -(to.z - from.z)) / DEG) + 360) % 360;
const between = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const solids = solidsOf();
const inside = (x: number, y: number, z: number): boolean => solids.some((s) => Math.abs(x - s.x) < s.rx && Math.abs(y - s.y) < s.ry && Math.abs(z - s.z) < s.rz);

describe("the Light Tower: where it stands", () => {
  it("is the deepest of the places, a little deeper than the mill of the winds", () => {
    const mill = placeOf(MILL);
    for (const o of others) expect(tower.y).toBeLessThan(o.y);
    expect(mill.y - tower.y).toBeGreaterThan(2);
    expect(mill.y - tower.y).toBeLessThan(10);
  });
  it("lies in a direction of its own from the arrival", () => {
    const b = bearing(ARRIVAL, tower);
    for (const o of others) expect(between(b, bearing(ARRIVAL, o))).toBeGreaterThan(15);
  });
  it("is beyond the radar's reach from the arrival, so it is met as a mark on the rim", () => {
    expect(Math.hypot(tower.x - ARRIVAL.x, tower.z - ARRIVAL.z)).toBeGreaterThan(REACH);
  });
  it("has a colour of its own on the radar", () => {
    const all = Object.values(COLOURS);
    expect(new Set(all).size).toBe(all.length);
    expect(COLOURS.tower).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("the Light Tower: its plan", () => {
  it("rises in three stages, each narrower than the last, with the lantern on top", () => {
    expect(MID.half).toBeLessThan(BASE.half);
    expect(TOP.half).toBeLessThan(MID.half);
    expect(MID.y0).toBe(BASE.y1);
    expect(TOP.y0).toBe(MID.y1);
    expect(LANTERN.y0).toBe(TOP.y1);
    expect(FIRE.y).toBeGreaterThan(LANTERN.y0);
    expect(FIRE.y).toBeLessThan(LANTERN.y1);
  });
  it("stands wholly on its terrace, and the terrace on a footing", () => {
    expect(BASE.half).toBeLessThan(TERRACE.x1 - 3);
    expect(STEPS[1].out).toBeGreaterThan(STEPS[0].out);
    expect(STEPS[1].down).toBeGreaterThan(STEPS[0].down);
    expect(floorOf(0, 0)).toBe(0);
    expect(floorOf(TERRACE.x1 + 1, 0)).toBeNull();
  });
  it("leaves its door and its room open, and is solid above them", () => {
    expect(inside(DOOR.x, 1, -BASE.half + BASE.wall / 2)).toBe(false);
    expect(inside(0, 1.5, 0)).toBe(false);
    expect(inside(DOOR.x, DOOR_APEX + 0.5, -BASE.half + BASE.wall / 2)).toBe(true);
    expect(inside(0, BASE.room + 1, 0)).toBe(true);
    expect(inside(0, (MID.y0 + MID.y1) / 2, 0)).toBe(true);
  });
  it("leaves the lantern open about the fire", () => {
    expect(inside(0, FIRE.y, 0)).toBe(false);
    expect(inside(1.2, FIRE.y, 0)).toBe(false);
  });
  it("puts each record where a diver can come, and names records of the sea", () => {
    const index = JSON.parse(readFileSync(join(here, "../data/generated/index.json"), "utf8")) as { ids: string[] };
    const ids = new Set(index.ids);
    for (const p of PLAQUES) {
      expect(inside(p.x, p.y, p.z)).toBe(false);
      expect(ids.has(p.id)).toBe(true);
      for (const a of p.also) expect(ids.has(a)).toBe(true);
    }
    expect(ids.has(tower.id)).toBe(true);
  });
  it("says what is DIVE's own, in every language, with no typed parenthesis", () => {
    for (const lang of LANGS) {
      const t = strings(lang);
      for (const key of ["radar_tower", ...PLAQUES.map((p) => p.note)]) {
        expect(t[key], `${lang} ${key}`).toBeTruthy();
        expect(t[key]).not.toMatch(/[()]/);
      }
      for (const p of PLAQUES) expect(t[p.note]).toContain("DIVE");
    }
  });
});

describe("the Light Tower: its dark", () => {
  it("is the pitch dark at its foot: the most dusk there is", () => {
    expect(DUSK.deep).toBe(DUSK_MOST);
    expect(DUSK.near).toBeGreaterThan(TERRACE.x1);
  });
  it("thins with height, so that the fire is met in dim water", () => {
    expect(DUSK.high).toBeLessThan(DUSK.low);
    // the fire stands above where the place's dark ends; the terrace is below where it is whole
    const terrace = tower.y + 0.4;
    expect(-(terrace + FIRE.y)).toBeLessThan(DUSK.high);
    expect(-terrace).toBeGreaterThan(DUSK.low);
  });
  it("leaves the fire in dim water: not in black, and not in the bright day of its depth", () => {
    const terrace = tower.y + 0.4;
    const fire = duskOf(0, -(terrace + FIRE.y));
    // dim: enough to halve what the eye takes in, and short of where the dark comes on fast
    expect(fire).toBeGreaterThan(1);
    expect(fire).toBeLessThan(KNEE);
    // the foot is pitch dark; far from the tower, and near the surface, the place adds nothing
    expect(duskOf(0, -terrace)).toBe(DUSK.deep);
    expect(duskOf(DUSK.far + 1, -terrace)).toBe(0);
    expect(duskOf(0, DUSK.top)).toBe(0);
    expect(duskOf(0, 5)).toBe(0);
  });
  it("never lightens on the way down, and has no step in it", () => {
    for (const away of [0, 12, 30, 60]) {
      let last = 0;
      for (let depth = 0; depth <= 60; depth += 0.1) {
        const d = duskOf(away, depth);
        expect(d).toBeGreaterThanOrEqual(last - 1e-12);
        expect(d - last).toBeLessThan(0.08);
        last = d;
      }
    }
    for (const depth of [25, 35, 50]) for (let away = 0; away < DUSK.far + 5; away += 1) expect(duskOf(away, depth)).toBeGreaterThanOrEqual(duskOf(away + 1, depth) - 1e-12);
  });
  it("has a floor to its room: the top of the plinth the stage stands on", () => {
    expect(PLINTH).toBeGreaterThan(0.3);
    expect(PLINTH).toBeLessThan(DOOR.spring);
    const under = solidsOf().find((s) => s.y + s.ry === PLINTH && s.rx > BASE.half);
    expect(under).toBeDefined();
  });
});

describe("the light of the fire in the water", () => {
  it("turns once in the mirror's period, and is aimed a little below level", () => {
    expect(turned(MIRROR.period) - turned(0)).toBeCloseTo(Math.PI * 2, 9);
    const u = aim(3);
    expect(Math.hypot(...u)).toBeCloseTo(1, 9);
    expect(u[1]).toBeLessThan(0);
    expect(SOURCE[1]).toBe(FIRE.y);
  });
  it("spreads: the same light crosses a wider disc farther out", () => {
    expect(wide(0)).toBe(MIRROR.r);
    expect(wide(20)).toBeGreaterThan(wide(10));
    expect(spread(0)).toBe(1);
    // the light through the whole disc is the same at any distance, the water aside
    for (const d of [5, 20, 40]) expect(spread(d) * wide(d) ** 2).toBeCloseTo(MIRROR.r ** 2, 9);
  });
  it("loses its red first: the water takes most of the red and least of the blue-green", () => {
    expect(TAKEN[0]).toBeGreaterThan(TAKEN[1]);
    expect(TAKEN[1]).toBeGreaterThan(TAKEN[2]);
    // Beer and Lambert: two lengths of water pass on the square of what one passes
    expect(passed(8, 0)).toBeCloseTo(passed(4, 0) ** 2, 12);
    const [near, far] = [light(0.5), light(15)];
    expect(near[0]).toBeGreaterThan(near[1]);
    expect(far[1]).toBeGreaterThan(far[0]);
    expect(FLAME[0]).toBeGreaterThan(FLAME[2]);
  });
  it("is gone within some tens of metres, and is not drawn past where it has faded", () => {
    expect(bright(10)).toBeLessThan(bright(5));
    const tenth = reach(0.1);
    expect(tenth).toBeGreaterThan(3);
    expect(tenth).toBeLessThan(30);
    expect(bright(BEAM.reach)).toBeLessThan(bright(0) * 0.01);
  });
  it("lights what is in its cone and nothing beside it", () => {
    const t = 7;
    const u = aim(t);
    const on = [SOURCE[0] + u[0] * 12, SOURCE[1] + u[1] * 12, SOURCE[2] + u[2] * 12] as const;
    expect(lit(on, t)).toBe(true);
    expect(along(on, t).off).toBeCloseTo(0, 9);
    expect(lit([on[0], on[1] + wide(12) + 0.2, on[2]], t)).toBe(false);
    expect(lit([SOURCE[0] - u[0] * 5, SOURCE[1] - u[1] * 5, SOURCE[2] - u[2] * 5], t)).toBe(false);
    // half a turn later the same water is dark
    expect(lit(on, t + MIRROR.period / 2)).toBe(false);
  });
  it("is dark behind a diver who swims into it, and not before", () => {
    const u = aim(0);
    const at = (d: number) => [SOURCE[0] + u[0] * d, SOURCE[1] + u[1] * d, SOURCE[2] + u[2] * d] as const;
    expect(shaded(at(14), at(8))).toBe(true);
    expect(shaded(at(5), at(8))).toBe(false);
    const beside = at(8);
    expect(shaded(at(14), [beside[0], beside[1] + BODY * 3, beside[2]])).toBe(false);
  });
  it("flickers as it sweeps behind the lantern's piers, and more gets out where a pier has fallen", () => {
    const pier = (k: number) => ((k + 0.5) / LANTERN.piers) * Math.PI * 2;
    expect(clear(pier(FALLEN))).toBeGreaterThan(clear(pier(4)));
    // through the gap the fallen pier left, all of it gets out
    expect(clear(pier(FALLEN))).toBe(1);
    let [least, most] = [1, 0];
    for (let a = 0; a < Math.PI * 2; a += 0.01) {
      const c = clear(a);
      expect(c).toBeGreaterThan(0.5);
      expect(c).toBeLessThanOrEqual(1);
      expect(Math.abs(clear(a + 0.01) - c)).toBeLessThan(0.05);
      [least, most] = [Math.min(least, c), Math.max(most, c)];
    }
    expect(most - least).toBeGreaterThan(0.05);
    // a whole turn on, the same; and the same from one whole pier to the next
    expect(clear(1.3 + Math.PI * 2)).toBeCloseTo(clear(1.3), 9);
    expect(clear(pier(4))).toBeCloseTo(clear(pier(5)), 9);
  });
  it("passes over a place more quickly the farther out it is", () => {
    expect(passing(30)).toBeLessThan(passing(10));
    expect(passing(10)).toBeLessThan(MIRROR.period);
  });
});
