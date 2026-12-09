// The rules behind the court's instrument and its words: the astrolabe's plate is a true stereographic projection
// for the latitude it is cut for, and every place a record is met has its line in the page's strings.
import { describe, expect, it } from "vitest";
import en from "../i18n/en.json";
import { LATITUDE, STARS, almucantar, azimuth, hourPoints, onEcliptic, onRete, poleDistance } from "../src/view/court/astrolabe";
import { Court } from "../src/view/court/court";

const DEG = Math.PI / 180;
const OBLIQUITY = 23.44;
/** radius of the equator on the plate */
const R = poleDistance(0);

describe("the astrolabe's projection", () => {
  it("lays the three circles of the sun's year by the tangent rule, Capricorn outermost", () => {
    const capricorn = poleDistance(-OBLIQUITY);
    const cancer = poleDistance(OBLIQUITY);
    expect(capricorn).toBeGreaterThan(R);
    expect(R).toBeGreaterThan(cancer);
    // the equator's radius is the mean proportional between the two tropics
    expect(capricorn * cancer).toBeCloseTo(R * R, 9);
    expect(poleDistance(90)).toBeCloseTo(0, 9);
  });

  it("draws the horizon through the east and west points of the equator", () => {
    const h = almucantar(0);
    // the horizon's circle meets the equator's on the east-west line through the pole
    expect(Math.hypot(R, h.y)).toBeCloseTo(h.r, 9);
  });

  it("closes the circles of altitude on the zenith, which stands where the latitude puts it", () => {
    const zenith = almucantar(90);
    expect(zenith.r).toBeCloseTo(0, 9);
    expect(zenith.y).toBeCloseTo(R * Math.tan(((90 - LATITUDE) / 2) * DEG), 9);
    // each higher circle lies wholly inside the one below it
    let last = almucantar(0);
    for (let a = 5; a < 90; a += 5) {
      const c = almucantar(a);
      expect(Math.abs(c.y - last.y) + c.r).toBeLessThan(last.r + 1e-9);
      last = c;
    }
  });

  it("passes every circle of bearing through the zenith", () => {
    const zenith = almucantar(90).y;
    for (const bearing of [10, 40, 70, 110, 160]) {
      const c = azimuth(bearing);
      expect(Math.hypot(c.x, zenith - c.y)).toBeCloseTo(c.r, 9);
    }
  });

  it("sets each star at its own distance from the pole, inside the plate", () => {
    const edge = poleDistance(-OBLIQUITY);
    expect(STARS.length).toBeGreaterThanOrEqual(15);
    for (const [name, ra, dec] of STARS) {
      const [x, y] = onRete(ra, dec);
      expect(Math.hypot(x, y), name).toBeCloseTo(poleDistance(dec), 9);
      expect(Math.hypot(x, y), name).toBeLessThan(edge);
    }
  });

  it("runs the ecliptic from the equator at the equinoxes to the tropics at the solstices", () => {
    const far = (l: number) => Math.hypot(...onEcliptic(l));
    expect(far(0)).toBeCloseTo(R, 9);
    expect(far(180)).toBeCloseTo(R, 9);
    expect(far(90)).toBeCloseTo(poleDistance(OBLIQUITY), 9);
    expect(far(270)).toBeCloseTo(poleDistance(-OBLIQUITY), 9);
  });

  it("divides the night into twelve unequal hours below the horizon", () => {
    const h = almucantar(0);
    const points = hourPoints(R);
    // eleven lines divide the night's arc into twelve
    expect(points.length).toBe(11);
    // on the equator's circle, and none of them above the horizon
    for (const [x, y] of points) {
      expect(Math.hypot(x, y)).toBeCloseTo(R, 9);
      expect(Math.hypot(x, y - h.y)).toBeGreaterThan(h.r - 1e-9);
    }
  });
});

describe("where the museum's records are met in the court", () => {
  const plaques = Court.prototype.plaques.call({ x: 0, z: 340, floor: -10.95 } as unknown as Court);

  it("names a record of the museum for each, with a line that says what is DIVE's own", () => {
    expect(plaques.length).toBeGreaterThanOrEqual(4);
    const table = en as Record<string, unknown>;
    for (const p of plaques) {
      expect(p.id).toMatch(/^[a-z]+\/[a-z0-9-]+$/);
      expect(typeof table[p.note], p.note).toBe("string");
      expect(p.r).toBeGreaterThan(1);
      for (const id of p.also) expect(id).toMatch(/^[a-z]+\/[a-z0-9-]+$/);
    }
    expect(new Set(plaques.map((p) => p.id)).size).toBe(plaques.length);
  });

  it("keeps them apart, so that two cards never contend for one place", () => {
    for (let a = 0; a < plaques.length; a++)
      for (let b = a + 1; b < plaques.length; b++) {
        const d = Math.hypot(plaques[a]!.x - plaques[b]!.x, plaques[a]!.y - plaques[b]!.y, plaques[a]!.z - plaques[b]!.z);
        expect(d, `${plaques[a]!.id} and ${plaques[b]!.id}`).toBeGreaterThan(Math.max(plaques[a]!.r, plaques[b]!.r) * 0.9);
      }
  });
});
