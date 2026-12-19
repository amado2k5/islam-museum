// The Mill of the Winds, the sixth historic place: where it stands, how the radar shows it, its plan, what of it
// is solid, where its records are met, what its strings say, how the water moves about it and how its wheels turn.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARRIVAL } from "../src/arrival";
import { baseHeight, sectorOf } from "../src/data/terrain";
import { COLOURS, REACH, onChart } from "../src/ui/radar";
import { KEY as CHAMBER } from "../src/view/chamber/plan";
import { BLOCK, KEY as WELL, SHAFT } from "../src/view/measure/plan";
import { AIR, BODY, CURRENT, KEPT, PATH, SEA, STONE, asWind, carried, current, cutIn, drive, friction, lee, push, settled, shut, step, throat, tip, travel, weight } from "../src/view/mill/flow";
import { BAY, DECK, DOOR, DOOR_APEX, DUSK, END_DOOR, END_DOOR_APEX, HOUSE, KEY, MILLS, PLAQUES, ROTOR, SLOT, SLOT_WIDE, STEPS, STONES, TERRACE, WING_BROKEN, floorOf, solidsOf, wing } from "../src/view/mill/plan";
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
const [court, observatory, wheel, well, chamber, mill] = [placeOf("rosette-reef"), placeOf(OBSERVATORY), placeOf(WHEEL), placeOf(WELL), placeOf(CHAMBER), placeOf(KEY)];
/** A landmark's ground is levelled to the height at its middle, and each terrace is a step over it. */
const terrace = mill.y + 0.4;
const chamberTerrace = chamber.y + 0.4;
const bearing = (from: { x: number; z: number }, to: { x: number; z: number }) => ((Math.atan2(to.x - from.x, -(to.z - from.z)) / DEG) + 360) % 360;
const between = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const solids = solidsOf();
const inside = (x: number, y: number, z: number): boolean => solids.some((s) => Math.abs(x - s.x) < s.rx && Math.abs(y - s.y) < s.ry && Math.abs(z - s.z) < s.rz);
const working = MILLS.filter((m) => m.works);
const swells = CURRENT.swells.reduce((sum, s) => sum + s[0], 0);
const [weakest, strongest] = [CURRENT.mean * (1 - swells), CURRENT.mean * (1 + swells)];

describe("where the mill of the winds stands", () => {
  it("is a landmark of the reef, held by a record that belongs to the reef's slope", () => {
    // (the mill's own record is an invention; the reef's landmark is held by the record of the plain baked clay
    // of which the grain jars at its door are made)
    expect(mill.id).toBe("concept/unglazed-earthenware");
    expect(sources.filter((s) => s.key === KEY)).toHaveLength(1);
  });

  it("stands apart from the five other places", () => {
    for (const other of [court, observatory, wheel, well, chamber]) expect(Math.hypot(mill.x - other.x, mill.z - other.z)).toBeGreaterThan(REACH * 4);
  });

  it("lies in a sixth direction from the arrival: due south", () => {
    const all = [court, observatory, wheel, well, chamber, mill];
    const to = all.map((p) => bearing(ARRIVAL, p));
    for (let i = 0; i < 5; i++) expect(between(to[5]!, to[i]!), `from place ${i}`).toBeGreaterThan(28);
    expect(between(to[5]!, 180)).toBeLessThan(10);
    // so at the arrival the radar shows six marks, each apart from the others on its rim
    const pose = { x: ARRIVAL.x, z: ARRIVAL.z, yaw: ARRIVAL.yaw * DEG };
    const marks = all.map((p) => onChart(pose, p));
    for (const m of marks) expect(m.r).toBe(1);
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) expect(Math.hypot(marks[i]!.dx - marks[j]!.dx, marks[i]!.dy - marks[j]!.dy)).toBeGreaterThan(0.45);
  });

  it("has its terrace deeper than the dark chamber's, and is the deepest of the places", () => {
    // (the slope due south has no ground of its own between the observatory and the wheel until it is this deep:
    // a landmark must stand clear of the others by both their grounds, `data.gtest.ts`)
    expect(terrace).toBeLessThan(chamberTerrace - 1.5);
    expect(terrace).toBeGreaterThan(chamberTerrace - 9);
    for (const other of [court, observatory, wheel, chamber]) expect(mill.y).toBeLessThan(other.y - 1.5);
    // the well stands on deep ground too, but a diver meets it at its top, ten metres up; even the floor of its
    // shaft is above this terrace
    let high = -1e9;
    for (let x = -SHAFT.half - 1; x <= BLOCK.half; x += 1) for (let z = -SHAFT.half - 1; z <= SHAFT.half + 1; z += 1) high = Math.max(high, baseHeight(well.x + x, well.z + z, SEED));
    const wellTop = high + 0.4 + SHAFT.deep;
    expect(terrace).toBeLessThan(wellTop - 9);
    expect(terrace).toBeLessThan(wellTop - SHAFT.deep);
    // and its sides reach below the ground everywhere under it, down the slope
    let low = 1e9;
    for (let x = TERRACE.x0; x <= TERRACE.x1; x += 1) for (let z = TERRACE.z0; z <= TERRACE.z1; z += 1) low = Math.min(low, baseHeight(mill.x + x, mill.z + z, SEED));
    expect(terrace - TERRACE.skirt).toBeLessThan(low - 1);
  });

  it("is the darkest of the places: its dusk goes past the others' whole dusk", () => {
    expect(DUSK.deep).toBeGreaterThan(1);
    expect(DUSK.far).toBeGreaterThan(DUSK.near);
  });

  it("has a mark and a colour of its own on the radar, and a name in every language", () => {
    const colours = Object.values(COLOURS);
    expect(new Set(colours).size).toBe(colours.length);
    expect(COLOURS.mill).toBe("#ff8a4c");
    const en = strings("en");
    for (const lang of LANGS) {
      const t = strings(lang);
      for (const key of ["radar_mill", "own_mill", "own_current", "own_stones"]) {
        expect(t[key], `${lang} ${key}`).toBeTruthy();
        if (lang !== "en") expect(t[key], `${lang} ${key}`).not.toBe(en[key]);
        expect(t[key]).not.toMatch(/[()]/);
      }
    }
    expect(new Set(LANGS.map((l) => strings(l).radar_mill)).size).toBe(LANGS.length);
  });
});

describe("the plan of the mill", () => {
  it("is three mills in a row, the middle one broken", () => {
    expect(MILLS.map((m) => m.works)).toEqual([true, false, true]);
    for (let i = 1; i < MILLS.length; i++) expect(MILLS[i]!.x - MILLS[i - 1]!.x).toBeCloseTo(BAY.wide + BAY.wall, 9);
    expect(MILLS[0].x - BAY.wide / 2 - BAY.wall).toBeCloseTo(HOUSE.x0, 9);
    expect(MILLS[2].x + BAY.wide / 2 + BAY.wall).toBeCloseTo(HOUSE.x1, 9);
  });

  it("gives each wheel room to turn in its bay, and opens the wall to one side of it only", () => {
    expect(ROTOR.r).toBeLessThan(BAY.wide / 2 - 0.2);
    expect(ROTOR.r).toBeLessThan((HOUSE.z1 - HOUSE.z0) / 2 - HOUSE.wall - 0.2);
    expect(SLOT.from).toBeGreaterThanOrEqual(0);
    expect(SLOT_WIDE).toBeLessThan(BAY.wide / 2 + 0.01);
    for (const m of MILLS) {
      // the wall is whole before the western half of the wheel and open before the eastern
      expect(inside(m.x - 1, DECK + 2, HOUSE.z1 - 0.3)).toBe(true);
      expect(inside(m.x + 1, DECK + 2, HOUSE.z1 - 0.3)).toBe(false);
      // the water before the slot is open, and the wheel itself is not
      expect(inside(m.x + 1.1, DECK + 2, HOUSE.z1 + 1)).toBe(false);
      expect(inside(m.x + 0.8, DECK + 2, 0)).toBe(true);
      // the wing runs from the bay's western edge in to the slot's
      const g = wing(m.x);
      expect(g.ax).toBeCloseTo(m.x - BAY.wide / 2, 9);
      expect(g.bx).toBeCloseTo(m.x + SLOT.from, 9);
      expect(g.az).toBeGreaterThan(g.bz);
    }
  });

  it("has two open doors to the stones' room, each lower than the room", () => {
    expect(DOOR_APEX).toBeLessThan(HOUSE.room);
    expect(END_DOOR_APEX).toBeLessThan(HOUSE.room);
    expect(inside(DOOR.x, 1.2, HOUSE.z0 + 0.3)).toBe(false);
    expect(inside(HOUSE.x0 + 0.3, 1.2, END_DOOR.z)).toBe(false);
    expect(inside(DOOR.x + DOOR.half + 0.5, 1.2, HOUSE.z0 + 0.3)).toBe(true);
    // the door stands clear of the stones on either side of it
    expect(DOOR.x - DOOR.half).toBeGreaterThan(MILLS[1].x + STONES.bed);
    expect(DOOR.x + DOOR.half).toBeLessThan(MILLS[2].x - STONES.bed);
    // within, the room is open between the stones, and the stones are not
    expect(inside(DOOR.x, 1.5, 0)).toBe(false);
    expect(inside(MILLS[0].x, 0.8, 0)).toBe(true);
    expect(STONES.r).toBeLessThan(STONES.bed);
  });

  it("stands on a stepped footing, and its broken wing still joins the house", () => {
    // each step is wider and lower than the last, and is solid where it stands out
    expect(STEPS[1].out).toBeGreaterThan(STEPS[0].out);
    expect(STEPS[1].down).toBeGreaterThan(STEPS[0].down);
    for (const s of STEPS) {
      expect(inside(TERRACE.x1 + s.out - 0.1, -s.down - 0.2, 0)).toBe(true);
      expect(inside(TERRACE.x1 + s.out - 0.1, -s.down + 0.2, 0)).toBe(false);
      expect(floorOf(TERRACE.x1 + s.out - 0.1, 0)).toBeNull();
    }
    // the broken wing is lowest at its outer end and highest at the house, and never as high as a whole one
    expect(WING_BROKEN[0]).toBeLessThan(WING_BROKEN[1]);
    expect(WING_BROKEN[1]).toBeLessThan(WING_BROKEN[2]);
    expect(WING_BROKEN[2]).toBeLessThan(DECK + HOUSE.high);
    const g = wing(MILLS[1].x);
    const at = (f: number) => [g.ax + (g.bx - g.ax) * f, g.az + (g.bz - g.az) * f] as const;
    expect(inside(at(0.9)[0], WING_BROKEN[2] - 0.3, at(0.9)[1])).toBe(true);
    expect(inside(at(0.1)[0], WING_BROKEN[2] - 0.3, at(0.1)[1])).toBe(false);
    expect(inside(at(0.1)[0], WING_BROKEN[0] - 0.3, at(0.1)[1])).toBe(true);
  });

  it("gives a diver the terrace to swim over, and nothing outside it", () => {
    expect(floorOf(0, 0)).toBe(0);
    expect(floorOf(TERRACE.x1 + 0.1, 0)).toBeNull();
    expect(floorOf(0, TERRACE.z0 - 0.1)).toBeNull();
    expect(inside(0, -5, 0)).toBe(true);
    expect(HOUSE.z1 + (SLOT.reach - HOUSE.z1)).toBeLessThan(TERRACE.z1);
  });

  it("opens each record where a diver can be, in open water", () => {
    expect(PLAQUES.map((p) => p.id)).toEqual(["invention/sistan-vertical-axis-windmill", "place/sijistan", "person/al-muqaddasi"]);
    for (const p of PLAQUES) {
      let open = false;
      for (let a = 0; a < 16 && !open; a++) for (const r of [0, 0.5, 0.9]) {
        const [x, z] = [p.x + Math.cos((a / 16) * Math.PI * 2) * p.r * r, p.z + Math.sin((a / 16) * Math.PI * 2) * p.r * r];
        const ground = floorOf(x, z);
        if (ground !== null && p.y > ground && !inside(x, p.y, z)) open = true;
      }
      expect(open, p.id).toBe(true);
      expect(inside(p.x, p.y, p.z), p.id).toBe(false);
      expect(new Set([p.id, ...p.also]).size).toBe(p.also.length + 1);
    }
    // the first is met in the lee of the house, the second before the slots, the third within the stones' room
    expect(PLAQUES[0].z).toBeLessThan(HOUSE.z0);
    expect(PLAQUES[1].z).toBeGreaterThan(SLOT.reach);
    expect(Math.abs(PLAQUES[2].z)).toBeLessThan(HOUSE.z1 - HOUSE.wall);
    expect(PLAQUES[2].y).toBeLessThan(HOUSE.room);
  });
});

describe("the current that turns the mill", () => {
  it("is the same at every visit, rises and falls about its mean, and never turns back", () => {
    expect(current(12.5)).toBe(current(12.5));
    let [low, high, sum] = [1e9, -1e9, 0];
    for (let t = 0; t < 2000; t += 0.25) {
      const u = current(t);
      low = Math.min(low, u);
      high = Math.max(high, u);
      sum += u;
    }
    expect(low).toBeGreaterThan(weakest - 1e-9);
    expect(high).toBeLessThan(strongest + 1e-9);
    expect(low).toBeGreaterThan(0.3);
    expect(sum / 8000).toBeCloseTo(CURRENT.mean, 2);
  });

  it("has carried the water as far as its speed sums to", () => {
    expect(travel(0)).toBe(0);
    for (const t of [3, 17.5, 140]) {
      const h = 1e-4;
      expect((travel(t + h) - travel(t - h)) / (2 * h)).toBeCloseTo(current(t), 5);
    }
    for (let t = 1; t < 300; t += 1) expect(travel(t)).toBeGreaterThan(travel(t - 1));
  });

  it("presses as a gale does: sea water is some 850 times as dense as air", () => {
    expect(SEA / AIR).toBeGreaterThan(800);
    const u = CURRENT.mean;
    // the same press on the same plate from the slow sea and from the fast air
    expect(push(u, 1, SEA)).toBeCloseTo(push(asWind(u), 1, AIR), 6);
    expect(asWind(u)).toBeGreaterThan(17);
    expect(asWind(u)).toBeLessThan(25);
    expect(push(-1, 1)).toBe(-push(1, 1));
  });

  it("goes faster through the slot than in the open, by a share of how the way narrows", () => {
    expect(throat(1)).toBeGreaterThan(1);
    expect(throat(1)).toBeCloseTo((BAY.wide / SLOT_WIDE) * KEPT, 9);
    expect(throat(1)).toBeLessThan(BAY.wide / SLOT_WIDE);
    expect(throat(0.5, 0.2)).toBeCloseTo(throat(0.5) * 0.8, 9);
  });
});

describe("how a wheel turns", () => {
  it("is driven by the stream's speed past the vane, so the more it turns the less it is pushed", () => {
    const v = throat(CURRENT.mean);
    expect(drive(v, 0)).toBeGreaterThan(drive(v, 0.2));
    expect(drive(v, 0.2)).toBeGreaterThan(drive(v, 0.5));
    // a wheel turned faster than the stream could turn it is held back
    expect(drive(v, (v / ROTOR.inner) * 1.01)).toBeLessThan(0);
    expect(lee(0.3)).toBeGreaterThan(0);
    expect(lee(0.3)).toBeLessThan(drive(v, 0));
  });

  it("carries a stone that weighs less in the sea than in air, and grips more at rest than moving", () => {
    const inAir = STONE.density * Math.PI * STONES.r ** 2 * STONES.thick * 9.81;
    expect(weight()).toBeLessThan(inAir);
    expect(weight()).toBeCloseTo(inAir * (1 - SEA / STONE.density), 6);
    expect(friction(false)).toBeGreaterThan(friction(true));
  });

  it("does not start below a certain current, and starts above it", () => {
    const least = cutIn();
    expect(drive(least, 0)).toBeCloseTo(friction(false), 6);
    expect(step(0, least * 0.98, 0.1)).toBe(0);
    expect(step(0, least * 1.02, 0.1)).toBeGreaterThan(0);
    // the weakest current that runs here still starts a stopped mill
    expect(throat(weakest)).toBeGreaterThan(least);
  });

  it("settles to a rate at which the push, the stone's rub and the lee's drag are in balance", () => {
    for (const u of [weakest, CURRENT.mean, strongest]) {
      const v = throat(u);
      const rate = settled(v);
      expect(rate).toBeGreaterThan(0);
      expect(drive(v, rate) - friction(true) - lee(rate)).toBeCloseTo(0, 3);
      // and comes to that rate from rest and from above
      let [up, down] = [1e-3, rate * 2];
      for (let i = 0; i < 1200; i++) { up = step(up, v, 0.1); down = step(down, v, 0.1); }
      expect(up).toBeCloseTo(rate, 3);
      expect(down).toBeCloseTo(rate, 3);
    }
    expect(settled(throat(strongest))).toBeGreaterThan(settled(throat(CURRENT.mean)));
    expect(settled(throat(CURRENT.mean))).toBeGreaterThan(settled(throat(weakest)));
    // at the mean current a turn takes a quarter of a minute or so: slow enough to follow, fast enough to see
    const turn = (Math.PI * 2) / settled(throat(CURRENT.mean));
    expect(turn).toBeGreaterThan(8);
    expect(turn).toBeLessThan(30);
  });

  it("never has its rim outrun the stream that drives it, at any current that runs here", () => {
    for (let u = weakest; u <= strongest + 1e-9; u += 0.02) {
      const v = throat(u);
      expect(tip(settled(v), v)).toBeLessThan(1);
    }
    expect(tip(0.2, 0)).toBe(0);
  });

  it("slows when a diver swims into its slot, and that wheel only", () => {
    const [a, b] = [working[0]!, working[1]!];
    const mouth = [a.x + (SLOT.from + SLOT.to) / 2, DECK + ROTOR.foot + ROTOR.high / 2, HOUSE.z1 + 0.8] as const;
    const part = shut(mouth, a.x);
    expect(part).toBeCloseTo((BODY.half * 2 * BODY.tall * 2) / (SLOT_WIDE * ROTOR.high), 9);
    expect(part).toBeGreaterThan(0.1);
    expect(part).toBeLessThan(0.3);
    expect(shut(mouth, b.x)).toBe(0);
    // far up the slope, over the house, under the deck: nothing is shut
    expect(shut([mouth[0], mouth[1], SLOT.reach + 1], a.x)).toBe(0);
    expect(shut([mouth[0], DECK + ROTOR.foot + ROTOR.high + BODY.tall + 0.1, mouth[2]], a.x)).toBe(0);
    expect(shut([a.x - 1.2, mouth[1], mouth[2]], a.x)).toBe(0);
    const u = CURRENT.mean;
    expect(settled(throat(u, part))).toBeLessThan(settled(throat(u)) * 0.8);
    // in the weakest current the wheel stops, and starts again when the diver leaves
    let rate = settled(throat(weakest));
    for (let i = 0; i < 600; i++) rate = step(rate, throat(weakest, part), 0.1);
    expect(rate).toBe(0);
    for (let i = 0; i < 600; i++) rate = step(rate, throat(weakest), 0.1);
    expect(rate).toBeCloseTo(settled(throat(weakest)), 3);
  });
});

describe("the specks that show the stream", () => {
  const p: number[] = [];
  it("come up the slope, are led in to the slot, go through the bay and are lost behind, never through a wall", () => {
    for (const m of MILLS) {
      for (let n = 0; n < 400; n++) {
        const [a, b, c] = [(n * 0.6180339887) % 1, (n * 0.7548776662) % 1, (n * 0.5698402909) % 1];
        for (let gone = 0; gone < 40; gone += 0.37) {
          carried(a, b, c, gone, m.x, p);
          expect(p[2]!).toBeLessThanOrEqual(PATH.from + 1e-9);
          expect(p[2]!).toBeGreaterThanOrEqual(PATH.to - 1e-9);
          expect(p[1]!).toBeGreaterThan(DECK + ROTOR.foot);
          expect(p[1]!).toBeLessThan(DECK + ROTOR.foot + ROTOR.high);
          expect(p[4]!).toBeGreaterThanOrEqual(0);
          expect(p[4]!).toBeLessThanOrEqual(1);
          // before the house and in its wall, a speck is never in the wall or in the wing
          if (p[2]! > HOUSE.z1 - HOUSE.wall) {
            const g = wing(m.x);
            const edge = p[2]! >= g.az ? m.x - BAY.wide / 2 : g.ax + ((g.bx - g.ax) * (g.az - Math.max(p[2]!, g.bz))) / (g.az - g.bz);
            expect(p[0]!, `z ${p[2]}`).toBeGreaterThan(edge);
            expect(p[0]!).toBeLessThan(m.x + BAY.wide / 2);
          }
        }
      }
    }
  });

  it("go on down the stream as the water goes, faster in the slot than before it and slower in the wake", () => {
    const [a, b, c, cx] = [0, 0.5, 0.5, MILLS[0].x];
    let last = PATH.from + 1;
    const speeds: number[] = [];
    for (let gone = 0.01; gone < 18; gone += 0.05) {
      carried(a, b, c, gone, cx, p);
      if (p[2]! > last) break;
      last = p[2]!;
      speeds.push(p[3]!);
    }
    expect(last).toBeLessThan(PATH.out);
    expect(speeds[0]).toBe(1);
    expect(Math.max(...speeds)).toBeCloseTo(throat(1), 9);
    expect(speeds[speeds.length - 1]).toBe(PATH.wake);
    // and the same speck is in the same place at the same time
    expect(carried(0.3, 0.4, 0.5, 7.7, cx)).toEqual(carried(0.3, 0.4, 0.5, 7.7, cx));
  });
});
