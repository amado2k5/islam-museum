// The Wheel of Waters, the third historic place: where it stands, how the radar shows it, what of it is solid, where
// its records are met, and what its strings say. The numbers come from its plan (src/view/noria/plan.ts).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARRIVAL } from "../src/arrival";
import { baseHeight, sectorOf } from "../src/data/terrain";
import { COLOURS, REACH, onChart } from "../src/ui/radar";
import { APEX, AQUEDUCT, BASIN, DUSK, FLUME, KEY, PARAPET, PIER, PLAQUES, PUMP, QUAY, RACE, TOWER, WHEEL, floorOf, inBasin, inRace, piers, solidsOf } from "../src/view/noria/plan";
import { PARTS, STIRS, Stirred, flow, jetHalfWidth, jetSpeed, lifted, pulse, settling, swirl } from "../src/view/noria/stir";
import { DUSK as OBSERVATORY_DUSK, KEY as OBSERVATORY } from "../src/view/observatory/plan";

const here = dirname(fileURLToPath(import.meta.url));
const SEED = 20261208;
const DEG = Math.PI / 180;
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
const strings = (lang: string) => JSON.parse(readFileSync(join(here, `../i18n/${lang}.json`), "utf8")) as Record<string, string>;

interface Source { key: string; eco: "reef"; offset: number; r: number; radius: number; id: string }
const sources = JSON.parse(readFileSync(join(here, "../data/signatures.json"), "utf8")) as Source[];
/** A landmark's place, worked out as the compiler does from the list of landmarks. */
const placeOf = (key: string) => {
  const s = sources.find((x) => x.key === key)!;
  const a = (sectorOf(s.eco).angle + s.offset) * DEG;
  const x = Math.cos(a) * s.r, z = Math.sin(a) * s.r;
  return { x, z, y: baseHeight(x, z, SEED), id: s.id };
};
const court = placeOf("rosette-reef");
const observatory = placeOf(OBSERVATORY);
const wheel = placeOf(KEY);
/** The height of its quay, as the place works it out: a step over the highest ground under it. */
const quay = (() => {
  let high = -1e9;
  for (let x = QUAY.x0; x <= QUAY.x1; x += 2) for (let z = QUAY.z0; z <= QUAY.z1; z += 2) high = Math.max(high, baseHeight(wheel.x + x, wheel.z + z, SEED));
  return high + 0.3;
})();
const bearing = (from: { x: number; z: number }, to: { x: number; z: number }) => ((Math.atan2(to.x - from.x, -(to.z - from.z)) / DEG) + 360) % 360;
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe("where the wheel of waters stands", () => {
  it("is a landmark of the reef, held by a record that belongs to the reef's slope", () => {
    // (the wheels' own record is an invention and lives on the slope of inventions; the reef's landmark is held by
    // the record of the sabil, the public fountain to which such water was led)
    expect(wheel.id).toBe("concept/sabil");
    expect(sources.filter((s) => s.key === KEY)).toHaveLength(1);
  });

  it("is far from both the other places: more than three times the radar's reach", () => {
    expect(Math.hypot(wheel.x - court.x, wheel.z - court.z)).toBeGreaterThan(REACH * 5);
    expect(Math.hypot(wheel.x - observatory.x, wheel.z - observatory.z)).toBeGreaterThan(REACH * 3);
    // and its dusk does not run into the observatory's
    expect(Math.hypot(wheel.x - observatory.x, wheel.z - observatory.z)).toBeGreaterThan(DUSK.far + OBSERVATORY_DUSK.far);
  });

  it("lies in a third direction from the arrival, west of it where the observatory is east", () => {
    const [toCourt, toObservatory, toWheel] = [bearing(ARRIVAL, court), bearing(ARRIVAL, observatory), bearing(ARRIVAL, wheel)];
    expect(apart(toWheel, toObservatory)).toBeGreaterThan(60);
    expect(apart(toWheel, toCourt)).toBeGreaterThan(60);
    expect(wheel.x).toBeLessThan(ARRIVAL.x - 60);
    expect(observatory.x).toBeGreaterThan(ARRIVAL.x);
    // so at the arrival the radar shows three marks, well apart on its rim
    const pose = { x: ARRIVAL.x, z: ARRIVAL.z, yaw: ARRIVAL.yaw * DEG };
    const marks = [court, observatory, wheel].map((p) => onChart(pose, p));
    for (const m of marks) expect(m.r).toBe(1);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(Math.hypot(marks[i]!.dx - marks[j]!.dx, marks[i]!.dy - marks[j]!.dy)).toBeGreaterThan(0.9);
  });

  it("is a little deeper than the observatory, and still within a diver's range", () => {
    expect(quay).toBeLessThan(observatory.y - 4);
    expect(quay).toBeGreaterThan(observatory.y - 12);
    expect(quay).toBeGreaterThan(-40);
    // and its quay's sides reach the ground everywhere under it
    let low = 1e9;
    for (let x = QUAY.x0; x <= QUAY.x1; x += 2) for (let z = QUAY.z0; z <= QUAY.z1; z += 2) low = Math.min(low, baseHeight(wheel.x + x, wheel.z + z, SEED));
    expect(quay - QUAY.skirt).toBeLessThan(low);
  });
});

describe("the wheel of waters on the radar", () => {
  it("has a colour of its own, well apart from the other two", () => {
    const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const c = rgb(COLOURS.wheel);
    for (const other of [COLOURS.court, COLOURS.observatory]) {
      const o = rgb(other);
      expect(Math.hypot(c[0]! - o[0]!, c[1]! - o[1]!, c[2]! - o[2]!)).toBeGreaterThan(100);
    }
  });

  it("is named, and its three records explained, in all seven languages", () => {
    for (const lang of LANGS) {
      const t = strings(lang);
      for (const key of ["radar_wheel", "own_wheel", "own_aqueduct", "own_pump"]) expect(t[key], `${lang} ${key}`).toBeTruthy();
      // no parenthesis in Arabic script (it would need isolating), and no honorific
      if (lang === "ar" || lang === "ur") for (const key of ["radar_wheel", "own_wheel", "own_aqueduct", "own_pump"]) expect(t[key]).not.toMatch(/[()ﷺ]/);
    }
  });
});

describe("the plan of the wheel of waters", () => {
  it("stands its aqueduct, tower, wheel and pier in a line on the quay, none in another", () => {
    expect(AQUEDUCT.x0).toBeGreaterThan(QUAY.x0);
    expect(AQUEDUCT.x1).toBe(TOWER.x0);
    expect(TOWER.x1).toBeLessThanOrEqual(RACE.x0);
    expect(WHEEL.x - WHEEL.wide / 2).toBeGreaterThan(RACE.x0);
    expect(WHEEL.x + WHEEL.wide / 2).toBeLessThan(RACE.x1);
    expect(PIER.x0).toBeGreaterThan(RACE.x1);
    expect(PIER.x1).toBeLessThan(QUAY.x1);
    // the basin is clear of the aqueduct's foot and inside the quay
    expect(BASIN.x + BASIN.r).toBeLessThan(AQUEDUCT.x0);
    expect(BASIN.x - BASIN.r).toBeGreaterThan(QUAY.x0);
    expect(BASIN.r).toBeLessThan(QUAY.z1);
  });

  it("has a wheel of the size of the great wheels of Hama, its foot in the race and clear of its floor", () => {
    expect(WHEEL.r * 2).toBeGreaterThanOrEqual(15);
    expect(WHEEL.r * 2).toBeLessThanOrEqual(21);
    expect(WHEEL.y - WHEEL.r).toBeLessThan(0);
    expect(WHEEL.y - WHEEL.r - 0.8).toBeGreaterThan(-RACE.deep);
    // its top stands over the tower, so that the water it lifts can fall into the tank
    expect(WHEEL.y + WHEEL.r).toBeGreaterThan(TOWER.high);
    expect(TOWER.high).toBeGreaterThan(AQUEDUCT.high);
    expect(WHEEL.quick).toBeGreaterThan(WHEEL.slow);
    expect(WHEEL.slow).toBeGreaterThan(0);
  });

  it("has a flume on the tower that the wheel's boxes pass over, clear of the wheel, and a tower nearly as high as the wheel", () => {
    // the flume lies between the tower and the wheel's rim boxes, which hang on the wheel's tower side
    expect(TOWER.x1 + FLUME.wide).toBeLessThan(WHEEL.x - WHEEL.wide / 2 - 0.5);
    // at the flume's height the rim is over its two ends or beyond them: the boxes come over it as they tip
    const reach = Math.sqrt(WHEEL.r ** 2 - (FLUME.y - WHEEL.y) ** 2);
    expect(reach).toBeGreaterThan(FLUME.long / 2);
    expect(FLUME.y).toBeGreaterThan(WHEEL.y + WHEEL.r * 0.6);
    expect(FLUME.y).toBeLessThan(TOWER.high);
    // what is left of the parapet stands on the quay, clear of the aqueduct and the race
    for (const [x0, x1] of PARAPET.runs) {
      expect(x0).toBeGreaterThanOrEqual(QUAY.x0);
      expect(x1).toBeLessThan(RACE.x0);
      expect(x1 - x0).toBeGreaterThan(3);
    }
    expect(PARAPET.z - PARAPET.thick / 2).toBeGreaterThanOrEqual(QUAY.z0);
    expect(PARAPET.z + PARAPET.thick / 2).toBeLessThan(-AQUEDUCT.half - 3);
  });

  it("has five pointed arches, one of them fallen, each wide and high enough to swim through", () => {
    expect(AQUEDUCT.arches).toHaveLength(5);
    expect(APEX).toBeGreaterThan(AQUEDUCT.open.spring + AQUEDUCT.open.half);
    expect(APEX).toBeLessThan(AQUEDUCT.high - 1);
    expect(AQUEDUCT.open.half * 2).toBeGreaterThan(3);
    const fallen = AQUEDUCT.arches[AQUEDUCT.fallen]!;
    expect(AQUEDUCT.gap[0]).toBeLessThan(fallen - AQUEDUCT.open.half);
    expect(AQUEDUCT.gap[1]).toBeGreaterThan(fallen + AQUEDUCT.open.half);
    expect(piers()).toHaveLength(6);
    for (const p of piers()) expect(p.x1 - p.x0).toBeGreaterThan(0.9);
  });

  it("gives a floor: the quay, the race and the basin below it, nothing outside", () => {
    expect(floorOf(0, 5)).toBe(0);
    expect(floorOf(WHEEL.x, 6)).toBe(-RACE.deep);
    expect(inRace(WHEEL.x, 0)).toBe(true);
    expect(floorOf(BASIN.x + 2.5, BASIN.z)).toBe(-BASIN.deep);
    expect(inBasin(BASIN.x + BASIN.r - 0.1, BASIN.z)).toBe(false);
    expect(floorOf(QUAY.x1 + 1, 0)).toBeNull();
    expect(floorOf(0, QUAY.z1 + 1)).toBeNull();
  });
});

describe("what is solid in the wheel of waters", () => {
  const solids = solidsOf();
  const inside = (x: number, y: number, z: number) => solids.some((s) => Math.abs(x - s.x) < s.rx && Math.abs(y - s.y) < s.ry && Math.abs(z - s.z) < s.rz);

  it("leaves the four standing arches and the fallen one open", () => {
    for (const c of AQUEDUCT.arches) for (const y of [0.9, 2.5, 4.2]) expect(inside(c, y, 0), `arch at ${c}, ${y} m up`).toBe(false);
    // (the fallen arch is open to the sky)
    expect(inside(AQUEDUCT.arches[AQUEDUCT.fallen]!, AQUEDUCT.high - 0.5, 0)).toBe(false);
  });

  it("stops a diver at the piers, the wall over the arches, the tower, the wheel, the pier and the pump", () => {
    for (const p of piers()) expect(inside((p.x0 + p.x1) / 2, 2, 0)).toBe(true);
    expect(inside(AQUEDUCT.arches[3]!, AQUEDUCT.high - 0.6, 0)).toBe(true);
    expect(inside((TOWER.x0 + TOWER.x1) / 2, 6, 0)).toBe(true);
    expect(inside(WHEEL.x, WHEEL.y, 3)).toBe(true);
    expect(inside((PIER.x0 + PIER.x1) / 2, 4, 0)).toBe(true);
    expect(inside(PUMP.x, PUMP.y + 0.5, PUMP.z)).toBe(true);
  });

  it("opens each record where a diver can be: over a floor, in open water, with the thing it tells of in reach", () => {
    expect(PLAQUES.map((p) => p.id)).toEqual(["invention/norias-of-hama", "invention/karaji-qanat-surveying", "invention/jazari-double-piston-pump"]);
    for (const p of PLAQUES) {
      // somewhere within the card's reach is over the place's floor and not inside stone
      let open = false;
      for (let a = 0; a < 16 && !open; a++) for (const r of [0, 0.5, 0.9]) {
        const [x, z] = [p.x + Math.cos((a / 16) * Math.PI * 2) * p.r * r, p.z + Math.sin((a / 16) * Math.PI * 2) * p.r * r];
        const ground = floorOf(x, z);
        if (ground !== null && !inside(x, Math.max(p.y, ground + 1), z)) open = true;
      }
      expect(open, p.id).toBe(true);
      expect(new Set([p.id, ...p.also]).size).toBe(p.also.length + 1);
    }
    // the wheel's card is before the wheel, the pump's at the pump
    expect(Math.hypot(PLAQUES[0].x - WHEEL.x, PLAQUES[0].z - WHEEL.z)).toBeLessThan(WHEEL.r + PLAQUES[0].r);
    expect(Math.hypot(PLAQUES[2].x - PUMP.x, PLAQUES[2].z - PUMP.z)).toBeLessThan(0.1);
    // and the pump begins to work before its card opens
    expect(PUMP.wakes).toBeGreaterThan(PLAQUES[2].r);
    expect(PUMP.works).toBeLessThan(PUMP.wakes);
  });

  it("has a dusk that covers the whole place and is gone well before the arrival", () => {
    expect(DUSK.near).toBeGreaterThan(Math.abs(AQUEDUCT.x0));
    expect(DUSK.far).toBeGreaterThan(Math.hypot(QUAY.x0, QUAY.z1));
    expect(Math.hypot(wheel.x - ARRIVAL.x, wheel.z - ARRIVAL.z)).toBeGreaterThan(DUSK.far + 30);
  });
});

describe("the water about the working machinery", () => {
  const still = { wheel: 0, pump: 0, phase: 0 };

  it("turns with a turning body close in, and dies away as one over the distance further out", () => {
    expect(swirl(0.1, 0.4, 2)).toBeCloseTo(0.2);
    // (the two laws meet at the body's rim)
    expect(swirl(0.4, 0.4, 2)).toBeCloseTo(0.8);
    expect(swirl(0.8, 0.4, 2)).toBeCloseTo(0.4);
    expect(swirl(1.6, 0.4, 2)).toBeCloseTo(0.2);
  });

  it("sinks silt at millimetres a second, as Stokes's law gives, and four times as fast for a grain twice as wide", () => {
    expect(settling(60e-6)).toBeGreaterThan(0.002);
    expect(settling(60e-6)).toBeLessThan(0.005);
    expect(settling(120e-6) / settling(60e-6)).toBeCloseTo(4);
  });

  it("drives the jet in two pulses to each turn, keeps its speed for six widths and then slows and widens", () => {
    expect(pulse(0)).toBeCloseTo(1);
    expect(pulse(Math.PI / 2)).toBeCloseTo(0);
    expect(pulse(Math.PI)).toBeCloseTo(1);
    expect(jetSpeed(0.5, 0.2, 1)).toBe(1);
    expect(jetSpeed(2.48, 0.2, 1)).toBeCloseTo(0.5);
    expect(jetHalfWidth(2, 0.2)).toBeGreaterThan(jetHalfWidth(0, 0.2) * 3);
  });

  it("lifts no silt under a slow paddle and more under a fast one", () => {
    expect(lifted(STIRS * 0.9)).toBe(0);
    expect(lifted(0.6)).toBeGreaterThan(0);
    expect(lifted(1.8)).toBeGreaterThan(lifted(0.9) * 3);
    expect(lifted(9)).toBe(1);
    // the wheel left to itself barely stirs the race; with the diver at it, it does
    expect(lifted(WHEEL.slow * (WHEEL.r + 0.75))).toBeLessThan(0.01);
    expect(lifted(WHEEL.quick * (WHEEL.r + 0.75))).toBeGreaterThan(0.5);
  });

  it("is still when nothing works, and moves only near what moves", () => {
    expect(flow(WHEEL.x, WHEEL.y - WHEEL.r, 0, still)).toEqual([0, 0, 0]);
    expect(flow(PARTS.mouth.x, PARTS.mouth.y + 0.5, PARTS.mouth.z, still)).toEqual([0, 0, 0]);
    const all = { wheel: WHEEL.quick, pump: 1.5, phase: 0 };
    expect(Math.hypot(...flow(0, 3, 6, all))).toBe(0);
  });

  it("carries the water at the wheel's foot the way the paddles go, and at its top the other way", () => {
    const now = { wheel: WHEEL.quick, pump: 0, phase: 0 };
    const foot = flow(WHEEL.x, WHEEL.y - WHEEL.r, WHEEL.z, now);
    const top = flow(WHEEL.x, WHEEL.y + WHEEL.r, WHEEL.z, now);
    expect(foot[2]).toBeLessThan(-0.5);
    expect(top[2]).toBeGreaterThan(0.5);
    // slower than the rim itself: the water is dragged, not gripped
    expect(Math.abs(foot[2])).toBeLessThan(WHEEL.quick * WHEEL.r);
  });

  it("sends water up from the pipe's mouth and round the pump's wheel when the pump works", () => {
    const now = { wheel: 0, pump: 1.5, phase: 0 };
    const j = PARTS.mouth;
    expect(flow(j.x, j.y + 0.3, j.z, now)[1]).toBeGreaterThan(0.5);
    expect(flow(j.x, j.y + 3, j.z, now)[1]).toBeLessThan(flow(j.x, j.y + 0.3, j.z, now)[1]);
    // (between two strokes the jet slackens)
    expect(flow(j.x, j.y + 0.3, j.z, { ...now, phase: Math.PI / 2 })[1]).toBeLessThan(flow(j.x, j.y + 0.3, j.z, now)[1] * 0.5);
    const k = PARTS.disc;
    const beside = flow(k.x + k.r, k.y + 0.02, k.z, now);
    // at the rim, east of the axle: carried round (along z) and thrown outward (along +x)
    expect(Math.abs(beside[2])).toBeGreaterThan(0.2);
    expect(beside[0]).toBeGreaterThan(0.05);
  });

  it("raises a cloud when the machinery works, the same on every visit, and lets it settle when it stops", () => {
    const run = () => {
      const s = new Stirred(600, 7);
      for (let i = 0; i < 300; i++) s.step(1 / 60, { wheel: WHEEL.quick, pump: 1.5, phase: i * 0.025 });
      return s;
    };
    const [a, b] = [run(), run()];
    expect(a.alive).toBeGreaterThan(200);
    expect(Array.from(a.x)).toEqual(Array.from(b.x));
    // the cloud about a speck widens with its age and is never wider than a diver's arm
    for (let i = 0; i < a.count; i++) if (a.size[i]! > 0) {
      expect(a.spread[i]).toBeGreaterThan(a.size[i]!);
      expect(a.spread[i]).toBeLessThan(0.6);
    }
    // every speck in the water is over the place and none has gone through a floor
    for (let i = 0; i < a.count; i++) if (a.size[i]! > 0) {
      expect(a.size[i]).toBeLessThan(0.02);
      const ground = floorOf(a.x[i]!, a.z[i]!);
      if (ground !== null) expect(a.y[i]).toBeGreaterThan(ground - 0.05);
    }
    // nothing new is raised at rest, and what was raised is gone in time
    const s = new Stirred(600, 7);
    for (let i = 0; i < 120; i++) s.step(1 / 60, still);
    expect(s.alive).toBe(0);
    for (let i = 0; i < 1200; i++) a.step(1 / 20, still);
    expect(a.alive).toBe(0);
  });
});
