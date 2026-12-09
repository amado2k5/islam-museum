// The rules behind the court's instrument, its words and its masonry: the astrolabe's plate is a true stereographic
// projection for the latitude it is cut for; every place a record is met has its line in the page's strings; and the
// capital, the arch, and the muqarnas keep the proportions of the documents they are built from.
import { describe, expect, it } from "vitest";
import en from "../i18n/en.json";
import { LATITUDE, STARS, almucantar, azimuth, hourPoints, onEcliptic, onRete, poleDistance } from "../src/view/court/astrolabe";
import { CAPITAL, WIDE, capitalProfile, capitalSquare } from "../src/view/court/capital";
import { ARCADE, ARCH, CAPITAL_TOP, COLUMNS, Court, archRise, stiltedArch } from "../src/view/court/court";
import { PERIOD, ROW_DEPTHS, area, cut, rowPlan, under } from "../src/view/court/muqarnas";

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

// Owen Jones, "The Alhambra Court in the Crystal Palace" (1854), pp. 61-62, and Goury and Jones, "Plans, Elevations,
// Sections and Details of the Alhambra" (1842), the text to plate X.
describe("the muqarnas, built of Jones's three figures", () => {
  const sides = (plan: readonly (readonly [number, number])[]): number[] => plan.map((p, i) => Math.hypot(plan[(i + 1) % plan.length]![0] - p[0], plan[(i + 1) % plan.length]![1] - p[1])).sort((a, b) => a - b);
  const rows = [0, 1, 2].map((r) => rowPlan(r));

  it("stands every prism on the right-angled triangle, the rectangle or the triangle of 45 degrees, one module to the short side", () => {
    const seen = new Set<string>();
    for (const row of rows)
      for (const piece of row) {
        seen.add(piece.figure);
        const s = sides(piece.plan);
        if (piece.figure === "A") {
          // a right angle between two sides of one module: the long side is the diagonal of the module's square
          expect(s[0]).toBeCloseTo(1, 9);
          expect(s[1]).toBeCloseTo(1, 9);
          expect(s[2]).toBeCloseTo(Math.SQRT2, 9);
        } else if (piece.figure === "B") {
          expect(s).toHaveLength(4);
          expect(s[0]).toBeCloseTo(1, 9);
          expect(s[3]).toBeCloseTo(Math.SQRT2, 9);
          expect(area(piece.plan)).toBeCloseTo(Math.SQRT2, 9);
        } else {
          // two sides of one module with 45 degrees between them
          expect(s[1]).toBeCloseTo(1, 9);
          expect(s[2]).toBeCloseTo(1, 9);
          expect(s[0]).toBeCloseTo(2 * Math.sin(Math.PI / 8), 9);
          expect(area(piece.plan)).toBeCloseTo(Math.sin(Math.PI / 4) / 2, 9);
        }
      }
    expect([...seen].sort()).toEqual(["A", "B", "C"]);
  });

  it("fills each row with its pieces, none over another, and joins each row to the next along one line", () => {
    const onLine = (row: number, y: number): number[] => [...new Set(rows[row]!.flatMap((p) => p.plan).filter((p) => Math.abs(p[1] - y) < 1e-9).map((p) => +((((p[0] % PERIOD) + PERIOD) % PERIOD) % PERIOD).toFixed(6)).map((x) => (Math.abs(x - +PERIOD.toFixed(6)) < 1e-5 ? 0 : x)))].sort((a, b) => a - b);
    for (let r = 0; r < 3; r++) {
      expect(rows[r]!.reduce((sum, p) => sum + area(p.plan), 0), `row ${r}`).toBeCloseTo(PERIOD * ROW_DEPTHS[r]!, 9);
      for (const piece of rows[r]!) for (const [, y] of piece.plan) expect(y).toBeGreaterThan(-1e-9);
      if (r < 2) expect(onLine(r + 1, 0), `the line between rows ${r} and ${r + 1}`).toEqual(onLine(r, ROW_DEPTHS[r]!));
    }
  });

  it("cuts every piece by one curve: upright at its foot, and risen to the same height at its farthest corner", () => {
    expect(cut(0)).toBe(0);
    expect(cut(1)).toBeCloseTo(1, 9);
    for (let i = 1; i <= 50; i++) expect(cut(i / 50)).toBeGreaterThanOrEqual(cut((i - 1) / 50));
    // (upright at the foot: it climbs faster at first than later)
    expect(cut(0.35) - cut(0.1)).toBeGreaterThan(cut(1) - cut(0.75));
    for (const row of rows)
      for (const piece of row) {
        expect(piece.feet.length).toBeGreaterThan(0);
        for (const f of piece.feet) expect(under(piece, f[0], f[1])).toBe(0);
        expect(Math.max(...piece.plan.map((p) => under(piece, p[0], p[1])))).toBeCloseTo(1, 9);
      }
  });
});

// Owen Jones, "The Alhambra Court in the Crystal Palace" (1854), pp. 69-72.
describe("the capital and the arcade, set out by Jones's drawings of the Court of the Lions", () => {
  it("gives the capital his parts in his proportions: two and a half diameters tall, the block 1.45 wide, the abacus 1.8", () => {
    const shares = [CAPITAL.neck, CAPITAL.drum, CAPITAL.block, CAPITAL.torus, CAPITAL.cove, 1];
    for (let i = 1; i < shares.length; i++) expect(shares[i]!).toBeGreaterThan(shares[i - 1]!);
    // the heights he drew, in diameters: ring 0.11, drum 0.97, block 0.85, round moulding 0.12, hollow 0.34, band 0.11
    const tall = shares.map((s, i) => (s - (i ? shares[i - 1]! : 0)) * WIDE.high);
    [0.11, 0.97, 0.85, 0.12, 0.34, 0.11].forEach((h, i) => expect(tall[i], `part ${i}`).toBeCloseTo(h, 2));
    expect(WIDE.high).toBe(2.5);
    const mid = (a: number, b: number): number => (a + b) / 2;
    expect(capitalProfile(mid(0, CAPITAL.neck)) * 2).toBeCloseTo(1.14, 6);
    expect(capitalProfile(mid(CAPITAL.neck, CAPITAL.drum)) * 2).toBeCloseTo(1.03, 6);
    expect(capitalProfile(CAPITAL.block - 0.01) * 2).toBeCloseTo(1.45, 6);
    expect(capitalProfile(mid(CAPITAL.block, CAPITAL.torus)) * 2).toBeCloseTo(1.6, 6);
    expect(capitalProfile(1) * 2).toBeCloseTo(1.8, 6);
    // round on the drum, square on the block, and no step between the two
    expect(capitalSquare(mid(CAPITAL.neck, CAPITAL.drum))).toBe(0);
    expect(capitalSquare(CAPITAL.block - 0.05)).toBe(1);
    for (let i = 1; i <= 400; i++) expect(Math.abs(capitalProfile(i / 400) - capitalProfile((i - 1) / 400)), `at ${i / 400}`).toBeLessThan(0.03);
  });

  it("spaces the columns as his side arcade is spaced, in heights of a column to the top of its capital", () => {
    const H = CAPITAL_TOP;
    // (read off a small engraving to two places: a share is held to within one hundredth)
    const near = (got: number, drawn: number, what: string): void => expect(Math.abs(got - drawn), `${what}: ${got.toFixed(3)} for ${drawn}`).toBeLessThan(0.01);
    const gaps = COLUMNS.slice(1).map((x, i) => x - COLUMNS[i]!);
    const middle = Math.max(...gaps);
    const side = Math.min(...gaps);
    for (const g of gaps) if (g !== middle) near(g / H, 0.63, "a side bay");
    near(middle / H, 1.3, "the middle bay");
    near((side - ARCADE.pier) / H, 0.4, "a side arch's opening");
    near(ARCADE.pier / H, 0.24, "a pier");
    near((ARCADE.spring - H) / H, 0.21, "the springing over the capital");
    near(ARCADE.top / H, 2.14, "the whole height");
  });

  it("strikes a side arch from two centres on stilts: taller than a round arch, and only just pointed", () => {
    const wide = 1.03;
    const line = stiltedArch(0, wide, 0, ARCH.side.stilt * wide, ARCH.side.apart * wide);
    expect(line[0]).toEqual([0, 0]);
    expect(line[line.length - 1]).toEqual([wide, 0]);
    const top = Math.max(...line.map((p) => p[1]));
    expect(top).toBeCloseTo(archRise(wide, ARCH.side.stilt * wide, ARCH.side.apart * wide), 9);
    // he draws the rise at about 0.82 of the opening (a round arch on no stilt would rise 0.5)
    expect(top / wide).toBeCloseTo(0.82, 2);
    for (const [x, y] of line) {
      expect(x).toBeGreaterThan(-1e-9);
      expect(x).toBeLessThan(wide + 1e-9);
      // the two sides are one shape turned over
      const twin = line.find((p) => Math.abs(p[0] - (wide - x)) < 1e-9 && Math.abs(p[1] - y) < 1e-9);
      expect(twin, `${x}, ${y}`).toBeDefined();
    }
    // only just pointed: at the crown the two sides meet at a wide angle
    const k = line.findIndex((p) => p[1] === top);
    const slope = (line[k]![1] - line[k - 2]![1]) / (line[k]![0] - line[k - 2]![0]);
    expect(Math.atan(slope) / DEG).toBeGreaterThan(2);
    expect(Math.atan(slope) / DEG).toBeLessThan(12);
  });
});
