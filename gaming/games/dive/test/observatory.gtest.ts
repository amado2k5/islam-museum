// The second historic place: where the Observatory of the Meridian stands, how it is marked on the radar, and where
// the museum's records are met in it.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARRIVAL } from "../src/arrival";
import { baseHeight, sectorOf } from "../src/data/terrain";
import { COLOURS, REACH, onChart } from "../src/ui/radar";
import { ARC, ARC_SWEEP, DRUM, KEY, PLAQUES, PORTAL, SPHERE, STARS, arcAt, arcTop, floorOf, solidsOf, wallHeights, DUSK, PLINTH, TRENCH, inTrench } from "../src/view/observatory/plan";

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
const observatory = placeOf(KEY);
/** The compass bearing of a place from another, degrees: 0 north (−z), 90 east (+x). */
const bearing = (from: { x: number; z: number }, to: { x: number; z: number }) => ((Math.atan2(to.x - from.x, -(to.z - from.z)) / DEG) + 360) % 360;

describe("where the observatory stands", () => {
  it("is a landmark of the reef, held by a record that belongs to the reef's slope", () => {
    // (the observatory's own record is an invention and lives on the slope of inventions; the reef's landmark is
    // held by the record of the zij, the astronomical tables an observatory was built to make)
    expect(observatory.id).toBe("concept/zij");
    expect(sources.filter((s) => s.key === KEY)).toHaveLength(1);
  });

  it("is far from the court: more than five times the radar's reach", () => {
    expect(Math.hypot(observatory.x - court.x, observatory.z - court.z)).toBeGreaterThan(REACH * 5);
  });

  it("is on the other side of the arrival from the court", () => {
    const toCourt = bearing(ARRIVAL, court);
    const toObservatory = bearing(ARRIVAL, observatory);
    const apart = Math.abs(((toObservatory - toCourt + 540) % 360) - 180);
    expect(apart).toBeGreaterThan(140);
    // so at the arrival the radar shows the two marks on opposite sides of its rim
    const pose = { x: ARRIVAL.x, z: ARRIVAL.z, yaw: ARRIVAL.yaw * DEG };
    const a = onChart(pose, court), b = onChart(pose, observatory);
    expect(a.r).toBe(1);
    expect(b.r).toBe(1);
    expect(a.dx * b.dx + a.dy * b.dy).toBeLessThan(-0.75);
  });

  it("is deeper than the court by ten metres or more, and deeper than the arrival", () => {
    expect(observatory.y).toBeLessThan(court.y - 10);
    expect(observatory.y).toBeLessThan(ARRIVAL.y - 10);
    // and still within a diver's range
    expect(observatory.y).toBeGreaterThan(-40);
  });
});

describe("the observatory on the radar", () => {
  it("has a colour of its own, well apart from the court's", () => {
    expect(COLOURS.observatory).not.toBe(COLOURS.court);
    const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [a, b] = [rgb(COLOURS.court), rgb(COLOURS.observatory)];
    expect(Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)).toBeGreaterThan(120);
  });

  it("is named in all seven languages", () => {
    for (const lang of LANGS) {
      const t = strings(lang);
      expect(t.radar_observatory, lang).toBeTruthy();
      expect(t.radar_observatory, lang).not.toBe(t.radar_court);
    }
  });
});

describe("the observatory's plan", () => {
  const heights = wallHeights(SEED);

  it("has a great arc that sweeps a sixth of a circle from the floor up to the wall", () => {
    expect(ARC_SWEEP / DEG).toBeGreaterThan(55);
    expect(ARC_SWEEP / DEG).toBeLessThan(65);
    expect(arcAt(0).y).toBeCloseTo(ARC.y - ARC.r, 6);
    expect(arcAt(ARC_SWEEP).y).toBeGreaterThan(8);
    expect(arcTop(ARC.end - 0.5)).toBeGreaterThan(arcTop(ARC.z + 1));
  });

  it("is a ruin: the drum stands whole in places and is broken low in others, the same at every visit", () => {
    expect(heights).toHaveLength(DRUM.parts);
    expect(Math.max(...heights)).toBeGreaterThan(8);
    expect(Math.min(...heights)).toBeLessThan(3);
    expect(wallHeights(SEED)).toEqual(heights);
  });

  it("is solid to the diver, with a way in through the portal", () => {
    const solids = solidsOf(heights);
    expect(solids.length).toBeGreaterThan(40);
    for (const s of solids) {
      expect(s.rx).toBeGreaterThan(0);
      expect(s.ry).toBeGreaterThan(0);
      expect(s.rz).toBeGreaterThan(0);
    }
    // nothing solid stands in the middle of the doorway at a swimmer's height
    const inDoor = solids.filter((s) => {
      const c = Math.cos(s.yaw ?? 0), sn = Math.sin(s.yaw ?? 0);
      const dz = (PORTAL.front + PORTAL.back) / 2 - s.z;
      const lx = -s.x * c - dz * sn, lz = -s.x * sn + dz * c;
      return Math.abs(lx) < s.rx && Math.abs(lz) < s.rz && Math.abs(1.5 - s.y) < s.ry;
    });
    expect(inDoor).toHaveLength(0);
  });

  it("has a floor of its own inside the drum, and none far outside it", () => {
    expect(floorOf(0, 0)).not.toBeNull();
    expect(floorOf(60, 60)).toBeNull();
  });

  it("sets as many stars in its floor as the catalogue lists", () => {
    expect(STARS).toBe(1018);
  });
});

describe("where the museum's records are met in the observatory", () => {
  it("has a card at the portal, at the arc and at the instrument, each saying what is DIVE's own, in seven languages", () => {
    expect(PLAQUES.map((p) => p.note)).toEqual(["own_observatory", "own_arc", "own_sphere"]);
    for (const p of PLAQUES) {
      expect(p.id).toMatch(/^[a-z]+\/[a-z0-9-]+$/);
      expect(p.r).toBeGreaterThan(1);
      for (const id of p.also) expect(id).toMatch(/^[a-z]+\/[a-z0-9-]+$/);
      for (const lang of LANGS) expect(strings(lang)[p.note], `${lang} ${p.note}`).toBeTruthy();
    }
    // the place's own record opens at the portal; the relic's card opens at the relic
    expect(PLAQUES[0]!.id).toBe("invention/samarqand-observatory");
    const relic = PLAQUES.find((p) => p.note === "own_sphere")!;
    expect(Math.hypot(relic.x - SPHERE.x, relic.z - SPHERE.z)).toBeLessThan(0.5);
  });

  it("says nothing it cannot stand behind: the numbers in the notes are the plan's", () => {
    const en = strings("en");
    expect(en.own_arc).toContain(`${ARC.r} metres`);
    expect(en.own_sphere).toContain("1,018");
    expect(en.own_sphere).toContain("39.67°");
  });

  it("writes Arabic and Urdu notes without bare parentheses or typed honorifics", () => {
    for (const lang of ["ar", "ur"]) {
      const t = strings(lang);
      for (const k of ["radar_observatory", "own_observatory", "own_arc", "own_sphere"]) {
        expect(t[k], `${lang} ${k}`).not.toMatch(/[()ﷺ]/);
      }
    }
  });
});

describe("what the review of 18 December 2026 asked of the observatory", () => {
  it("lays the lowest stretch of the arc in a trench, as the arc at Samarqand lay in one", () => {
    // beside the arc's foot the floor is the trench's; on the arc's own masonry and outside the trench it is the platform's
    expect(inTrench(ARC.half + 0.4, 0)).toBe(true);
    expect(floorOf(ARC.half + 0.4, 0)).toBe(-TRENCH.deep);
    expect(floorOf(-ARC.half - 0.4, -3)).toBe(-TRENCH.deep);
    expect(inTrench(0, 0)).toBe(false);
    expect(floorOf(0, 0)).toBe(0);
    expect(floorOf(TRENCH.half + 0.3, 0)).toBe(0);
    expect(floorOf(ARC.half + 0.4, TRENCH.z1 + 0.5)).toBe(0);
    // it is open before the arc's foot, and wholly inside the drum
    expect(inTrench(0, ARC.z - 1)).toBe(true);
    expect(Math.hypot(TRENCH.half, TRENCH.z0)).toBeLessThan(DRUM.in - 1);
    expect(Math.hypot(TRENCH.half, TRENCH.z1)).toBeLessThan(DRUM.in - 1);
    // and the arc's footing in it is solid
    const footing = solidsOf(wallHeights(7)).filter((s) => s.box && s.y < 0 && s.x === 0);
    expect(footing.length).toBe(1);
    expect(footing[0]!.y + footing[0]!.ry).toBeCloseTo(0, 6);
  });
  it("keeps its dusk to itself: whole within its walls, gone well before the court", () => {
    expect(DUSK.near).toBeGreaterThan(PLINTH.step);
    expect(DUSK.far).toBeGreaterThan(DUSK.near + 20);
    // (the court is about 166 metres off, the arrival about 80)
    expect(DUSK.far).toBeLessThan(75);
  });
});
