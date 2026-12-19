// The sailing boats on the surface: where they lie, what is written on them, how they drift and how they ride.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ARRIVAL } from "../src/arrival";
import { APART, CALLS, CLEAR, HULL, NAME, PAINTS, TOGETHER, URLS, fleet, halfBeam, keel, lie, ride, sheer } from "../src/view/boats/fleet";

const here = dirname(fileURLToPath(import.meta.url));
const SEED = 20261208;
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
const strings = (lang: string) => JSON.parse(readFileSync(join(here, `../i18n/${lang}.json`), "utf8")) as Record<string, string>;
const boats = fleet(SEED, ARRIVAL);

describe("the boats: where they lie", () => {
  it("are several: a company over the arrival and others by themselves", () => {
    expect(boats.length).toBe(TOGETHER + APART);
    const far = (b: { x: number; z: number }) => Math.hypot(b.x - ARRIVAL.x, b.z - ARRIVAL.z);
    for (const b of boats.slice(0, TOGETHER)) expect(far(b)).toBeLessThan(45);
    for (const b of boats.slice(TOGETHER)) expect(far(b)).toBeGreaterThan(70);
    // one of the company is nearly overhead, so that its hull is seen from where the diver arrives
    expect(Math.min(...boats.map(far))).toBeLessThan(14);
  });
  it("are the same boats for the same sea", () => {
    expect(fleet(SEED, ARRIVAL)).toEqual(boats);
    expect(fleet(SEED + 1, ARRIVAL)).not.toEqual(boats);
  });
  it("never come near one another, drift and all", () => {
    for (let t = 0; t < 1200; t += 7)
      for (let i = 0; i < boats.length; i++)
        for (let j = i + 1; j < boats.length; j++) {
          const [a, b] = [lie(boats[i]!, t), lie(boats[j]!, t)];
          expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(CLEAR);
        }
  });
  it("drift slowly about their places and do not sail away", () => {
    for (const b of boats)
      for (const t of [0, 100, 1000, 100000]) {
        const at = lie(b, t);
        expect(Math.hypot(at.x - b.x, at.z - b.z)).toBeLessThan(5);
        const next = lie(b, t + 1);
        expect(Math.hypot(next.x - at.x, next.z - at.z)).toBeLessThan(0.5);
      }
    const b = boats[0]!;
    expect(lie(b, 30)).not.toEqual(lie(b, 0));
  });
});

describe("the boats: what they say", () => {
  it("carry the museum's addresses as they are, every one of them on some hull", () => {
    expect([...URLS]).toEqual(["university.islam.museum", "dive.islam.museum", "games.islam.museum", "school.islam.museum", "shop.islam.museum"]);
    for (const u of URLS) expect(boats.some((b) => b.url === u)).toBe(true);
    expect(NAME).toBe("islam.museum");
  });
  it("carry every call, and each call is written in every language and names the museum", () => {
    for (const c of CALLS) expect(boats.some((b) => b.call === c)).toBe(true);
    for (const lang of LANGS) {
      const t = strings(lang);
      for (const c of CALLS) {
        expect(t[c], `${lang} ${c}`).toBeTruthy();
        expect(t[c]).toContain("islam.museum");
        expect(t[c]).not.toMatch(/[()]/);
      }
    }
  });
  it("are painted in colours of their own", () => {
    expect(PAINTS.length).toBeGreaterThanOrEqual(TOGETHER + APART);
    expect(new Set(boats.map((b) => b.paint.hull)).size).toBe(boats.length);
    for (const p of PAINTS) for (const c of [p.hull, p.trim, p.sail, p.ink]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("the boats: how they ride", () => {
  it("lie level on flat water, at its height", () => {
    const r = ride(() => 0.3, 5, 9, 1.1);
    expect(r.y).toBeCloseTo(0.3, 12);
    expect(r.pitch).toBeCloseTo(0, 12);
    expect(r.roll).toBeCloseTo(0, 12);
  });
  it("lift the bow on a slope that rises ahead, and heel on one that rises abeam", () => {
    // heading east (+x): water rising to the east lifts the bow; water rising to the south lifts the starboard side
    expect(ride((x) => x * 0.1, 0, 0, 0).pitch).toBeCloseTo(Math.atan(0.1), 9);
    expect(ride((x) => x * 0.1, 0, 0, 0).roll).toBeCloseTo(0, 9);
    expect(ride((_x, z) => z * 0.1, 0, 0, 0).roll).toBeCloseTo(Math.atan(0.1), 9);
    expect(ride((x) => x * 0.1, 0, 0, Math.PI).pitch).toBeCloseTo(-Math.atan(0.1), 9);
  });
  it("are lifted less by a wave shorter than the hull than a point on the water is", () => {
    const wave = (x: number) => Math.sin((x / (HULL.long * 0.8)) * Math.PI * 2);
    let most = 0;
    for (let x = 0; x < HULL.long; x += 0.1) most = Math.max(most, Math.abs(ride(wave, x, 0, 0).y));
    expect(most).toBeLessThan(0.9);
  });
  it("have a hull that is broad at the stern, full amidships and drawn to a point at the bow", () => {
    expect(halfBeam(1)).toBeCloseTo(0, 9);
    expect(halfBeam(0.42)).toBeCloseTo(HULL.beam / 2, 9);
    expect(halfBeam(0)).toBeGreaterThan(HULL.beam * 0.3);
    for (let t = 0; t <= 1; t += 0.05) {
      expect(keel(t)).toBeGreaterThan(0);
      expect(keel(t)).toBeLessThanOrEqual(HULL.draft + 1e-9);
      expect(sheer(t)).toBeGreaterThanOrEqual(HULL.free);
    }
    expect(sheer(1)).toBeGreaterThan(sheer(0.5));
  });
});
