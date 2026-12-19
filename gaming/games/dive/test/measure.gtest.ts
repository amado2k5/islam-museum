// The Well of Measure, the fourth historic place: where it stands, how the radar shows it, its plan, what of it is
// solid, where its records are met, what its strings say, and how its balance swings under water.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARRIVAL } from "../src/arrival";
import { baseHeight, sectorOf } from "../src/data/terrain";
import { COLOURS, REACH, onChart } from "../src/ui/radar";
import { BALANCE, BLOCK, CLIMB, COLUMN, COLUMN_TOP, CUBIT, DUSK, KEY, KIOSK, KIOSK_APEX, PLAQUES, SHAFT, STAIRS, TUNNEL, TUNNEL_APEX, floorOf, inShaft, inTunnel, solidsOf, steps } from "../src/view/measure/plan";
import { ADDED, IN_AIR, STOP, Swing, period, push } from "../src/view/measure/swing";
import { KEY as WHEEL, QUAY } from "../src/view/noria/plan";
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
const [court, observatory, wheel, well] = [placeOf("rosette-reef"), placeOf(OBSERVATORY), placeOf(WHEEL), placeOf(KEY)];
/** The height of the block's top, as the place works it out. */
const top = (() => {
  let high = -1e9;
  for (let x = -SHAFT.half - 1; x <= BLOCK.half; x += 1) for (let z = -SHAFT.half - 1; z <= SHAFT.half + 1; z += 1) high = Math.max(high, baseHeight(well.x + x, well.z + z, SEED));
  return high + 0.4 + SHAFT.deep;
})();
/** The height of the wheel's quay, as that place works it out. */
const quay = (() => {
  let high = -1e9;
  for (let x = QUAY.x0; x <= QUAY.x1; x += 2) for (let z = QUAY.z0; z <= QUAY.z1; z += 2) high = Math.max(high, baseHeight(wheel.x + x, wheel.z + z, SEED));
  return high + 0.3;
})();
const bearing = (from: { x: number; z: number }, to: { x: number; z: number }) => ((Math.atan2(to.x - from.x, -(to.z - from.z)) / DEG) + 360) % 360;
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe("where the well of measure stands", () => {
  it("is a landmark of the reef, held by a record that belongs to the reef's slope", () => {
    // (the balance's own record is an invention; the reef's landmark is held by the record of the glass weights
    // by which measures were kept true)
    expect(well.id).toBe("concept/islamic-glass-weights");
    expect(sources.filter((s) => s.key === KEY)).toHaveLength(1);
  });

  it("is far from the three other places", () => {
    for (const other of [court, observatory, wheel]) expect(Math.hypot(well.x - other.x, well.z - other.z)).toBeGreaterThan(REACH * 4);
    expect(Math.hypot(well.x - observatory.x, well.z - observatory.z)).toBeGreaterThan(DUSK.far + 62);
  });

  it("lies in a fourth direction from the arrival, east of the observatory as the wheel is west of it", () => {
    const to = [court, observatory, wheel, well].map((p) => bearing(ARRIVAL, p));
    for (let i = 0; i < 3; i++) expect(apart(to[3]!, to[i]!), `from place ${i}`).toBeGreaterThan(35);
    expect(well.x).toBeGreaterThan(observatory.x + 100);
    expect(wheel.x).toBeLessThan(observatory.x - 100);
    // so at the arrival the radar shows four marks, each apart from the others on its rim
    const pose = { x: ARRIVAL.x, z: ARRIVAL.z, yaw: ARRIVAL.yaw * DEG };
    const marks = [court, observatory, wheel, well].map((p) => onChart(pose, p));
    for (const m of marks) expect(m.r).toBe(1);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) expect(Math.hypot(marks[i]!.dx - marks[j]!.dx, marks[i]!.dy - marks[j]!.dy)).toBeGreaterThan(0.6);
  });

  it("has its top a little deeper than the wheel's quay, and its shaft's floor the deepest place of a visit", () => {
    expect(top).toBeLessThan(quay - 1.5);
    expect(top).toBeGreaterThan(quay - 6);
    expect(top - SHAFT.deep).toBeLessThan(quay - 10);
    expect(top - SHAFT.deep).toBeGreaterThan(-50);
    // the shaft's floor and the tunnel's are over the ground, and the block's sides reach the ground everywhere
    let low = 1e9;
    for (let x = -BLOCK.half; x <= BLOCK.half; x += 1) for (let z = -BLOCK.half; z <= BLOCK.half + CLIMB.wide; z += 1) {
      const h = baseHeight(well.x + x, well.z + z, SEED);
      low = Math.min(low, h);
      if (inShaft(x, z) || inTunnel(x, z)) expect(top - SHAFT.deep).toBeGreaterThan(h);
    }
    expect(top - BLOCK.skirt).toBeLessThan(low);
  });
});

describe("the well of measure on the radar", () => {
  it("has a colour of its own, well apart from the other three", () => {
    const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const c = rgb(COLOURS.well);
    for (const other of [COLOURS.court, COLOURS.observatory, COLOURS.wheel]) {
      const o = rgb(other);
      expect(Math.hypot(c[0]! - o[0]!, c[1]! - o[1]!, c[2]! - o[2]!)).toBeGreaterThan(100);
    }
  });

  it("is named, and its three records explained, in all seven languages", () => {
    for (const lang of LANGS) {
      const t = strings(lang);
      for (const key of ["radar_well", "own_well", "own_column", "own_balance"]) {
        expect(t[key], `${lang} ${key}`).toBeTruthy();
        if (lang === "ar" || lang === "ur") expect(t[key]).not.toMatch(/[()ﷺ]/);
      }
    }
  });
});

describe("the plan of the well of measure", () => {
  it("has a shaft of the size of the one at Rawda, with a column of sixteen cubits that ends under the beam at its mouth", () => {
    expect(SHAFT.half * 2).toBeCloseTo(6.2);
    expect(CUBIT).toBeCloseTo(0.54);
    expect(COLUMN.cubits).toBe(16);
    expect(COLUMN_TOP).toBeLessThan(-COLUMN.beam);
    expect(COLUMN_TOP).toBeGreaterThan(-1.2);
    expect(BLOCK.half - SHAFT.half).toBeGreaterThan(4);
  });

  it("has stairs that go down from the top to the floor in even steps, each standing out of a wall and inside the shaft", () => {
    const all = steps();
    expect(all.length).toBeGreaterThan(26);
    expect(all[0]!.y).toBeCloseTo(-STAIRS.rise);
    for (let i = 1; i < all.length; i++) expect(all[i - 1]!.y - all[i]!.y).toBeCloseTo(STAIRS.rise);
    expect(all[all.length - 1]!.y).toBeLessThan(-SHAFT.deep + STAIRS.rise + 0.06);
    expect(all[all.length - 1]!.y).toBeGreaterThan(-SHAFT.deep);
    for (const s of all) {
      expect(inShaft(s.x, s.z)).toBe(true);
      // against a wall, and clear of the column
      expect(Math.max(Math.abs(s.x), Math.abs(s.z))).toBeGreaterThan(SHAFT.half - STAIRS.wide);
      expect(Math.hypot(s.x, s.z)).toBeGreaterThan(1.5);
    }
  });

  it("has a tunnel and a kiosk whose arches a diver can swim through", () => {
    expect(TUNNEL.half * 2).toBeGreaterThanOrEqual(1.8);
    expect(TUNNEL_APEX).toBeGreaterThan(2.2);
    expect(KIOSK.half * 2).toBeGreaterThan(5);
    expect(KIOSK_APEX).toBeLessThan(KIOSK.high - 0.8);
    // the kiosk stands about the shaft's mouth, on the block
    expect(KIOSK.at - KIOSK.thick / 2).toBeGreaterThan(SHAFT.half + 1);
    expect(KIOSK.end).toBeLessThan(BLOCK.half - 2);
  });

  it("has a balance of the size al-Khazini gives, on the block's top clear of the kiosk and of the edge", () => {
    expect(BALANCE.beam).toBeCloseTo(2);
    // (its lowest pan, the one for weighing in water under the western, hangs clear of the plinth)
    expect(BALANCE.pivot).toBeGreaterThan(0.03 + 0.52 + 0.42 + 0.2 + 0.25);
    expect(Math.abs(BALANCE.z)).toBeGreaterThan(KIOSK.at + KIOSK.thick / 2 + 1);
    expect(Math.abs(BALANCE.z) + 0.55).toBeLessThan(BLOCK.half);
    expect(floorOf(BALANCE.x, BALANCE.z)).toBe(0);
  });

  it("gives a floor: the block's top, the shaft's floor and the tunnel's below it, nothing outside", () => {
    expect(floorOf(6, 6)).toBe(0);
    expect(floorOf(1, -2)).toBe(-SHAFT.deep);
    expect(floorOf(6, 0.3)).toBe(-SHAFT.deep);
    expect(floorOf(6, 1.5)).toBe(0);
    expect(floorOf(BLOCK.half + 0.5, 0)).toBeNull();
    // the flight up the southern face reaches the top at its last step and the ground's reach at its first
    expect(CLIMB.x0 + CLIMB.tread * CLIMB.steps).toBeLessThanOrEqual(BLOCK.half);
    expect(CLIMB.rise * (CLIMB.steps - 1)).toBeGreaterThan(SHAFT.deep - 0.6);
  });
});

describe("what is solid in the well of measure", () => {
  const solids = solidsOf();
  const inside = (x: number, y: number, z: number) => solids.some((s) => Math.abs(x - s.x) < s.rx && Math.abs(y - s.y) < s.ry && Math.abs(z - s.z) < s.rz);

  it("leaves open the shaft about its column, the tunnel from end to end, and the kiosk's arches", () => {
    for (const y of [-1.5, -5, -9.5]) for (const [x, z] of [[-1.5, -1.5], [1.4, -1.6], [-1.6, 0.4]] as const) expect(inside(x, y, z), `shaft ${x},${y},${z}`).toBe(false);
    for (const x of [SHAFT.half + 0.5, 6, BLOCK.half - 0.3]) expect(inside(x, -SHAFT.deep + 1.1, 0), `tunnel at ${x}`).toBe(false);
    for (const y of [0.8, 3, 5]) {
      expect(inside(0, y, -KIOSK.at)).toBe(false);
      expect(inside(0, y, KIOSK.at)).toBe(false);
      expect(inside(KIOSK.at, y, 0)).toBe(false);
    }
    // (the western wall has fallen: open to its full height between the stumps)
    expect(inside(-KIOSK.at, 6.8, 0)).toBe(false);
  });

  it("stops a diver at the block from outside, over the tunnel, at the column, the kiosk's piers and the balance", () => {
    expect(inside(-6, -4, 0)).toBe(true);
    expect(inside(0, -4, 6)).toBe(true);
    expect(inside(6, -4, 0)).toBe(true);
    expect(inside(6, -SHAFT.deep + 0.9, 2)).toBe(true);
    expect(inside(0, -5, 0)).toBe(true);
    expect(inside(KIOSK.end - 0.5, 2, KIOSK.at)).toBe(true);
    expect(inside(0, KIOSK.high - 0.3, KIOSK.at)).toBe(true);
    expect(inside(BALANCE.x, BALANCE.plinth + 1, BALANCE.z)).toBe(true);
  });

  it("opens each record where a diver can be, in open water", () => {
    expect(PLAQUES.map((p) => p.id)).toEqual(["place/nile-delta", "concept/islamic-glass-weights", "invention/balance-of-wisdom"]);
    // the card met at the shaft's mouth is about the well itself; the one about measures is at the column's foot
    expect(PLAQUES[0].note).toBe("own_well");
    expect(PLAQUES[0].y).toBeGreaterThan(0);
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
    // the second is met on the shaft's floor, the last at the balance, which answers a diver before its card opens
    expect(PLAQUES[1].y).toBeLessThan(-SHAFT.deep + 2.5);
    expect(BALANCE.wakes).toBeGreaterThan(PLAQUES[2].r);
  });
});

describe("how the balance swings under water", () => {
  it("swings slower in water than in air, by the square root of one plus the water it must move", () => {
    expect(period(false)).toBe(IN_AIR);
    expect(period(true) / period(false)).toBeCloseTo(Math.sqrt(1 + ADDED));
    expect(period(true)).toBeGreaterThan(3);
  });

  it("is pushed by a diver moving near it, the nearer arm down, and not by one who is far or still", () => {
    expect(push(0.8, 2, 0.5, BALANCE.wakes)).toBeLessThan(0);
    expect(push(-0.8, 2, 0.5, BALANCE.wakes)).toBeGreaterThan(0);
    expect(push(0.8, 2, 0, BALANCE.wakes)).toBe(0);
    expect(push(0.8, BALANCE.wakes + 1, 1, BALANCE.wakes)).toBe(0);
    // harder for a faster diver (as the square of the speed) and for a nearer one
    expect(push(-0.8, 2, 1, BALANCE.wakes) / push(-0.8, 2, 0.5, BALANCE.wakes)).toBeCloseTo(4);
    expect(push(-0.8, 1, 0.5, BALANCE.wakes)).toBeGreaterThan(push(-0.8, 4, 0.5, BALANCE.wakes));
  });

  it("tips when pushed, swings back through level about once in its period, and dies away", () => {
    const s = new Swing();
    for (let i = 0; i < 60; i++) s.step(1 / 60, 0.6, 3.55);
    expect(s.theta).toBeGreaterThan(0.01);
    // left alone: count how often it passes level in twenty seconds
    let crossings = 0, before = Math.sign(s.theta), peak = 0;
    for (let i = 0; i < 1200; i++) {
      s.step(1 / 60, 0, 3.55);
      const now = Math.sign(s.theta);
      if (now !== 0 && now !== before) { crossings++; before = now; }
      if (i > 900) peak = Math.max(peak, Math.abs(s.theta));
    }
    // (two passes to a period of about 3.5 seconds, less the slow surge's own pull)
    expect(crossings).toBeGreaterThanOrEqual(6);
    expect(crossings).toBeLessThanOrEqual(14);
    expect(peak).toBeLessThan(0.02);
  });

  it("is stopped by its fork however hard it is pushed, and its pans lag only a little", () => {
    const s = new Swing();
    let far = 0, lag = 0;
    for (let i = 0; i < 600; i++) {
      s.step(1 / 60, 5 * Math.sin(i / 20), i / 60);
      far = Math.max(far, Math.abs(s.theta));
      lag = Math.max(lag, Math.abs(s.lag));
    }
    expect(far).toBeLessThanOrEqual(STOP);
    expect(lag).toBeLessThan(0.5);
    expect(lag).toBeGreaterThan(0);
    // and the same pushes give the same swing
    const [a, b] = [new Swing(), new Swing()];
    for (let i = 0; i < 300; i++) { a.step(1 / 60, Math.sin(i / 9), i / 60); b.step(1 / 60, Math.sin(i / 9), i / 60); }
    expect(a.theta).toBe(b.theta);
  });
});
