// The rules behind the court's instrument, its words and its masonry: the astrolabe keeps the measures and the
// counts taken from the Metropolitan Museum of Art's instrument, its plate is a true stereographic projection for
// the latitude it is cut for, and its pointers stand at the stars' places for the year it was made; every place a
// record is met has its line in the page's strings; and the capital, the arch, and the muqarnas keep the
// proportions of the documents they are built from. And the court's age: rock stands against the outside of its walls
// and nowhere else, sand is banked at the walls' feet, a colony on a broken wall sits on the wall, and the dado's
// pieces fall whole.
import { describe, expect, it } from "vitest";
import en from "../i18n/en.json";
import { ALTITUDES, BACK, BEARINGS, ECLIPTIC, FACE, LATITUDE, OBLIQUITY, PLATE, RETE, STARS, THICK, YEAR, alidadeShape, almucantar, azimuth, hourPoints, onEcliptic, onRete, pointed, poleDistance, precess, reteShape, rootOf, throneShape } from "../src/view/court/astrolabe";
import { CAPITAL, WIDE, capitalProfile, capitalSquare } from "../src/view/court/capital";
import { Level } from "../src/room";
import { AGAINST, ARCADE, ARCH, CAPITAL_TOP, COLUMNS, Court, LOSS, PLAN, SHED, archRise, bankHeight, stiltedArch, topOf } from "../src/view/court/court";
import { REPEAT_CODE, pieceFinder, repeatCode } from "../src/view/court/patterns";
import { PERIOD, ROW_DEPTHS, area, cut, rowPlan, under } from "../src/view/court/muqarnas";

const DEG = Math.PI / 180;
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
    for (let a = ALTITUDES; a < 90; a += ALTITUDES) {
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

  it("sets each pointer at its star's distance from the pole in the year the instrument was made, inside the plate", () => {
    const edge = poleDistance(-OBLIQUITY);
    expect(STARS.length).toBeGreaterThanOrEqual(15);
    STARS.forEach(([name, ra, dec], i) => {
      const [x, y] = pointed(i);
      expect(Math.hypot(x, y), name).toBeCloseTo(poleDistance(precess(ra, dec, YEAR)[1]), 9);
      expect(Math.hypot(x, y), name).toBeLessThan(edge);
      // and a place on the rete is the one rule, whatever the year
      const [u, v] = onRete(ra, dec);
      expect(Math.hypot(u, v), name).toBeCloseTo(poleDistance(dec), 9);
    });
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

// The Metropolitan Museum of Art, 91.1.535a–h (object 444408, public domain under its Open Access policy): the
// measures are the Met's; the counts were taken in its photographs, each ring straightened into a strip.
describe("the astrolabe's measures and counts, from the Met's instrument", () => {
  it("keeps the Met's measures: a case of 15.6 cm, 0.6 cm thick, and a rete of 12.7 cm", () => {
    expect(PLATE).toBeCloseTo(12.7 / 15.6, 12);
    expect(THICK).toBeCloseTo(0.6 / 15.6, 12);
    expect(YEAR).toBe(1291);
  });

  it("cuts the plate as the photographed one is cut: for 21 degrees, altitudes by sixes and bearings by tens", () => {
    expect(LATITUDE).toBe(21);
    expect(ALTITUDES).toBe(6);
    expect(BEARINGS).toBe(10);
    // the plate also gives its longest day, read as thirteen hours and a third: the rule gives 13 h 17 min for 21 degrees
    const longest = (2 * Math.acos(-Math.tan(LATITUDE * DEG) * Math.tan(OBLIQUITY * DEG))) / DEG / 15;
    expect(Math.abs(longest - (13 + 20 / 60)) * 60).toBeLessThan(3.5);
  });

  it("divides the limb of the face into seventy-two cells of five degrees, the degrees inside them", () => {
    expect(FACE.cells).toBe(72);
    expect(360 / FACE.cells).toBe(5);
    expect(FACE.degrees[1]).toBe(FACE.band[0]);
    expect(FACE.band[1]).toBeLessThan(1);
    // the plate and the rete lie inside the degrees
    expect(PLATE).toBeLessThan(FACE.degrees[0]);
  });

  it("rings the back with registers of sixty, twelve, thirty-six and thirty-six cells, each against the next", () => {
    expect(BACK.registers.map((r) => r.cells)).toEqual([60, 12, 36, 36]);
    for (const r of BACK.registers) expect(360 % r.cells).toBe(0);
    expect(BACK.degrees[1]).toBe(BACK.rim[0]);
    expect(BACK.fillet).toBeLessThan(BACK.degrees[0]);
    expect(BACK.registers[0].to).toBe(BACK.fillet);
    for (let i = 1; i < BACK.registers.length; i++) expect(BACK.registers[i]!.to).toBe(BACK.registers[i - 1]!.from);
    for (const r of BACK.registers) expect(r.from).toBeLessThan(r.to);
    // the fine line under each cell of the first register lies inside that register
    expect(BACK.registers[0].under).toBeGreaterThan(BACK.registers[0].from);
    expect(BACK.registers[0].under).toBeLessThan(BACK.registers[0].to);
  });

  it("sets the band's table of thirty cells from the short strut round the bottom to the bar's left end", () => {
    expect(RETE.table).toBe(30);
    // thirty cells, clockwise from where the table begins, end on the level line at the left
    expect(RETE.first - RETE.table * RETE.cell).toBeCloseTo(-180, 9);
    // and the cells of the same breadth that go on up the left arm end where the band does
    expect(RETE.cells).toBeGreaterThan(RETE.table);
    expect(Math.abs(RETE.first - RETE.cells * RETE.cell + 360 - RETE.from)).toBeLessThan(RETE.cell / 2);
    // the band is open at the top, where the ring of the ecliptic touches the edge
    expect(RETE.from).toBeGreaterThan(90);
    expect(RETE.tip - 360).toBeLessThan(90);
    expect(RETE.to).toBeLessThan(RETE.tip);
  });
});

describe("the astrolabe's rete", () => {
  it("draws the ecliptic as one circle, touching the plate's edge at Capricorn and the inner tropic at Cancer", () => {
    const off = Math.hypot(ECLIPTIC.x, ECLIPTIC.y);
    expect(off + ECLIPTIC.r).toBeCloseTo(PLATE, 9);
    expect(ECLIPTIC.r - off).toBeCloseTo(poleDistance(OBLIQUITY), 9);
    expect(poleDistance(-OBLIQUITY)).toBeCloseTo(PLATE, 9);
    for (const l of [0, 37, 90, 141, 180, 233, 270, 322]) {
      const [x, y] = onEcliptic(l);
      expect(Math.hypot(x - ECLIPTIC.x, y - ECLIPTIC.y), String(l)).toBeCloseTo(ECLIPTIC.r, 9);
    }
  });

  it("carries a star back to 1291 along the ecliptic, by some 9.9 degrees, and leaves its latitude alone", () => {
    // (ecliptic longitude and latitude of a place, for the obliquity of its own year)
    const ecliptic = (ra: number, dec: number, e: number): [number, number] => {
      const a = ra * 15 * DEG;
      const d = dec * DEG;
      const lat = Math.asin(Math.sin(d) * Math.cos(e * DEG) - Math.cos(d) * Math.sin(e * DEG) * Math.sin(a));
      const lon = Math.atan2(Math.sin(a) * Math.cos(e * DEG) + Math.tan(d) * Math.sin(e * DEG), Math.cos(a));
      return [((lon / DEG) % 360 + 360) % 360, lat / DEG];
    };
    for (const [name, ra, dec] of STARS) {
      expect(precess(ra, dec, 2000)[0], name).toBeCloseTo(ra, 9);
      expect(precess(ra, dec, 2000)[1], name).toBeCloseTo(dec, 9);
      const [lon0, lat0] = ecliptic(ra, dec, 23.4393);
      const [lon1, lat1] = ecliptic(...precess(ra, dec, YEAR), OBLIQUITY);
      const moved = ((lon0 - lon1) % 360 + 360) % 360;
      expect(moved, name).toBeGreaterThan(9.7);
      expect(moved, name).toBeLessThan(10.1);
      expect(Math.abs(lat1 - lat0), name).toBeLessThan(0.12);
    }
  });

  it("marks the six stars whose names were read on the original, and no others", () => {
    expect(STARS.filter((s) => s[3]).map((s) => s[0])).toEqual(["Rigel", "Sirius", "Procyon", "Regulus", "Spica", "Alphecca"]);
    expect(new Set(STARS.map((s) => s[0])).size).toBe(STARS.length);
  });

  it("springs every pointer from the frame: a blade where the star stands clear, a tooth where it does not", () => {
    const inner = PLATE - RETE.band;
    const root = (name: string) => rootOf(pointed(STARS.findIndex((s) => s[0] === name)));
    STARS.forEach(([name], i) => {
      const r = rootOf(pointed(i));
      expect(Math.hypot(...r.away), name).toBeCloseTo(1, 9);
      expect(r.tooth, name).toBe(r.far < 0.04);
      // a star under the metal is under it by less than a member's half breadth
      expect(r.far, name).toBeGreaterThan(-RETE.band / 2);
      // the tip is the root carried out by that much
      const [x, y] = pointed(i);
      const across = (x - r.at[0]) * -r.away[1] + (y - r.at[1]) * r.away[0];
      expect(Math.abs(across), name).toBeLessThan(1e-6);
    });
    // as on the original: Sirius is a tooth on the band, Procyon a tooth on the arc under the ring, Regulus
    // springs from that arc's inner edge and Spica from the level bar; the stars nearest the pole spring from the hub
    expect(root("Sirius").tooth).toBe(true);
    expect(Math.hypot(...root("Sirius").at)).toBeCloseTo(inner, 6);
    expect(root("Procyon").tooth).toBe(true);
    expect(Math.hypot(...root("Procyon").at)).toBeCloseTo(poleDistance(0) - RETE.arc.breadth, 6);
    expect(root("Regulus").tooth).toBe(false);
    expect(Math.hypot(...root("Regulus").at)).toBeCloseTo(poleDistance(0) - RETE.arc.breadth, 6);
    expect(root("Spica").tooth).toBe(false);
    expect(Math.abs(root("Spica").at[1])).toBeCloseTo(RETE.bar, 6);
    expect(Math.abs(root("Alphecca").at[1])).toBeCloseTo(RETE.bar, 6);
    for (const near of ["Vega", "Deneb"]) expect(Math.hypot(...root(near).at), near).toBeCloseTo(RETE.hub[1], 6);
  });

  it("builds the rete, the bracket and the alidade as sound solids, the rete inside the hollow that holds it", () => {
    const sound = (g: { getAttribute(name: string): { array: ArrayLike<number>; count: number } }): { count: number; far: number; top: number } => {
      const p = g.getAttribute("position");
      let far = 0;
      let top = -Infinity;
      for (let i = 0; i < p.count * 3; i++) expect(Number.isFinite(p.array[i]!)).toBe(true);
      for (let i = 0; i < p.count; i++) {
        far = Math.max(far, Math.hypot(p.array[i * 3]!, p.array[i * 3 + 1]!));
        top = Math.max(top, p.array[i * 3 + 1]!);
      }
      return { count: p.count, far, top };
    };
    const rete = sound(reteShape(0.02));
    expect(rete.count).toBeGreaterThan(3000);
    // the hollow's wall stands 0.012 outside the plate's edge
    expect(rete.far).toBeLessThan(PLATE + 0.012);
    const throne = sound(throneShape(THICK));
    expect(throne.count).toBeGreaterThan(1000);
    // the Met gives 19.4 cm with the bracket to the case's 15.6: the bracket's head stands near 19.4/7.8 - 1 above the middle
    expect(throne.top).toBeGreaterThan(1.25);
    expect(throne.top).toBeLessThan(19.4 / 7.8 - 1);
    const alidade = sound(alidadeShape());
    expect(alidade.count).toBeGreaterThan(100);
    expect(alidade.far).toBeLessThan(1);
  });
});

describe("where the museum's records are met in the court", () => {
  const plaques = Court.prototype.plaques.call({ x: 0, z: 340, floor: -10.95 } as unknown as Court);

  it("names a record of the museum for each, with a line that says what is DIVE's own", () => {
    expect(plaques.length).toBeGreaterThanOrEqual(4);
    // the instrument is met under its own record, the object it reconstructs
    const instrument = plaques.find((p) => p.note === "own_astrolabe")!;
    expect(instrument.id).toBe("object/astrolabe-umar-ibn-yusuf");
    expect(en.own_astrolabe).toContain("91.1.535a–h");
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

describe("the court joined to the reef and aged (review of 8 December 2026, D08)", () => {
  const at = { x: 7.9, z: 377.9 };
  const ground = new Level(-10.2);
  const floor = Court.floorOver(ground, at);
  const rocks = Court.against(ground, at, 20261208);
  // (the court's own frame: it is turned half round in the world)
  const own = rocks.map((r) => ({ lx: at.x - r.x, lz: at.z - r.z, wide: r.wide, over: r.top - floor }));
  const behind = own.filter((r) => Math.abs(r.lx) - r.wide / 2 < PLAN.halfWide);
  /** where the platform ends behind the far wall, and where the far wall's back is */
  const edge = PLAN.halfDeep + 0.5;
  const wallBack = PLAN.farAt + PLAN.far;

  it("stands the floor a step over the highest ground under it", () => {
    expect(floor).toBeCloseTo(-10.2 + 0.35, 9);
  });

  it("sets rock against both flanks and behind the far wall, the same every time", () => {
    expect(own.filter((r) => r.lx > PLAN.halfWide && r.lz < PLAN.halfDeep).length).toBeGreaterThan(3);
    expect(own.filter((r) => r.lx < -PLAN.halfWide && r.lz < PLAN.halfDeep).length).toBeGreaterThan(3);
    expect(behind.length).toBeGreaterThan(3);
    expect(Court.against(ground, at, 20261208)).toEqual(rocks);
    expect(Court.against(ground, at, 7)).not.toEqual(rocks);
  });

  it("sets none before the court, where the steps, the way in and the hoard are, and none inside it", () => {
    // whatever comes within the court's breadth stands behind its far wall
    for (const r of behind) expect(r.lz - r.wide / 2).toBeGreaterThan(PLAN.farAt);
    // and what stands beside it reaches no further forward than the platform does
    for (const r of own) if (Math.abs(r.lx) - r.wide / 2 < PLAN.halfWide + 0.5) expect(r.lz).toBeGreaterThan(-PLAN.halfDeep);
    for (const r of own) expect(Math.abs(r.lx) < PLAN.halfWide - 0.01 && Math.abs(r.lz) < PLAN.halfDeep - 0.01).toBe(false);
  });

  it("lets a rock bite into a wall by less than the wall is thick, so that none comes through", () => {
    expect(AGAINST.bite).toBeLessThan(PLAN.side);
    // behind the far wall the platform leaves a ledge: what comes in over it enters the wall by a third of its thickness at most
    expect(AGAINST.ledge - (edge - wallBack)).toBeGreaterThan(0);
    expect(AGAINST.ledge - (edge - wallBack)).toBeLessThan(PLAN.far / 2);
    for (const r of own) {
      const flank = Math.abs(r.lx) - r.wide / 2;
      const back = r.lz - r.wide / 2;
      // its near edge is outside the side walls' inner faces, or behind the far wall's
      expect(flank - PLAN.halfWide > PLAN.side - AGAINST.bite - 1e-9 || back - PLAN.farAt > edge - AGAINST.ledge - PLAN.farAt - 1e-9).toBe(true);
    }
  });

  it("leaves the doorway in the far wall open to the water behind", () => {
    // (the heads that stand against the wall; the lower ones of the outer line lie further out, and may lie across)
    for (const r of behind.filter((q) => q.lz - q.wide / 2 < edge)) expect(Math.abs(r.lx) - r.wide / 2).toBeGreaterThan(AGAINST.door - 1e-9);
    for (const r of behind.filter((q) => q.lz - q.wide / 2 >= edge)) expect(r.over).toBeLessThan(0.45);
  });

  it("keeps the rock along a flank under the top of the low wall it stands against", () => {
    for (const r of own.filter((q) => Math.abs(q.lx) > PLAN.halfWide && q.lz < PLAN.halfDeep)) expect(r.over).toBeLessThan(r.lx < 0 ? 1.75 : 2.3);
  });

  it("banks sand against a wall along its whole foot, and deepest in the corners", () => {
    let corner = 0;
    let middle = 0;
    for (let seed = 1; seed <= 40; seed++) {
      for (let s = 0; s <= 12; s += 0.25) {
        const h = bankHeight(s, 12, 1, seed);
        expect(h).toBeGreaterThanOrEqual(0.02);
        expect(h).toBeLessThan(0.7);
      }
      corner += bankHeight(0.1, 12, 1, seed) / 40;
      middle += bankHeight(6, 12, 1, seed) / 40;
    }
    expect(corner - middle).toBeGreaterThan(0.15);
  });

  it("reads the top a broken wall has at each place, and nothing where the wall does not reach", () => {
    // a wall from 0 to 4 with a gap between 1 and 2
    const outline: [number, number][] = [[0, 0], [4, 0], [4, 2], [2, 2], [2, 1.2], [1, 1.2], [1, 2], [0, 2]];
    expect(topOf(outline, 0.5)).toBe(2);
    expect(topOf(outline, 1.5)).toBe(1.2);
    expect(topOf(outline, 3)).toBe(2);
    expect(topOf(outline, 5)).toBeUndefined();
  });

  it("loses the dado's pieces by a stated rule: few on the open wall, more at the foot and under the crest", () => {
    expect(LOSS.from).toBeLessThan(LOSS.to);
    expect(LOSS.anywhere).toBeGreaterThan(0);
    expect(LOSS.anywhere).toBeLessThan(0.1);
    expect(LOSS.foot).toBeGreaterThan(0);
    expect(LOSS.crest).toBeGreaterThan(0);
    expect(SHED.small).toBeLessThan(SHED.large);
    expect(SHED.large).toBeLessThan(0.5);
  });
});

describe("the pieces of the cut-tile wall, each known by itself", () => {
  const L = 64;
  const periods = 4;
  const size = L * periods;
  const of = pieceFinder(L, periods, 67.5 * DEG);

  it("gives a whole star one number and one middle", () => {
    const [piece, cx, cy] = of(2 * L, L);
    expect(piece).toBeGreaterThanOrEqual(1);
    expect(piece).toBeLessThanOrEqual(255);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const [p, x, y] = of(2 * L + Math.cos(a) * L * 0.2, L + Math.sin(a) * L * 0.2);
      expect(p).toBe(piece);
      expect([x, y]).toEqual([cx, cy]);
    }
    expect([cx, cy]).toEqual([2 * L, L]);
  });

  it("repeats with the picture", () => {
    for (const [x, y] of [[10, 20], [70.5, 31.25], [100, 200], [33, 33], [129, 190]] as const) {
      expect(of(x + size, y)[0]).toBe(of(x, y)[0]);
      expect(of(x, y + size)[0]).toBe(of(x, y)[0]);
    }
  });

  it("counts a star that lies across the picture's edge as one piece, in one repeat", () => {
    // the star about the picture's corner, asked from just inside the left edge and from just inside the right
    const left = of(0.5, L);
    const right = of(size - 0.5, L);
    expect(right[0]).toBe(left[0]);
    // the one is known by a middle in this repeat, the other by a middle in the next: the same star
    expect(Math.floor(left[1] / size)).toBe(0);
    expect(Math.floor(right[1] / size)).toBe(1);
  });

  it("gives what lies between the stars to the corner of the tiling it lies about", () => {
    // half-way along the side two octagons share, a little off it: outside both stars and the small ones
    const octR = L / 2 / Math.cos(Math.PI / 8);
    const corner: [number, number] = [L + Math.cos(Math.PI / 8) * octR, L + Math.sin(Math.PI / 8) * octR];
    const [piece, x, y] = of(corner[0] - 0.5, corner[1] - 0.2);
    expect(x).toBeCloseTo(corner[0], 6);
    expect(y).toBeCloseTo(corner[1], 6);
    expect(of(corner[0] + 0.5, corner[1] + 0.2)[0]).toBe(piece);
  });

  it("tells most pieces of one repeat apart", () => {
    const seen = new Set<number>();
    for (let y = 1; y < size; y += 3) for (let x = 1; x < size; x += 3) seen.add(of(x, y)[0]);
    // (six pieces to a square of the pattern, sixteen squares; a number is one of 255, and some will meet)
    expect(seen.size).toBeGreaterThan(70);
  });

  it("packs which repeat a piece is counted in into one byte, each of the nine apart", () => {
    const codes = new Set<number>();
    for (const du of [-1, 0, 1]) for (const dv of [-1, 0, 1]) codes.add(repeatCode(du, dv));
    expect(codes.size).toBe(9);
    expect(Math.max(...codes)).toBeLessThanOrEqual(255);
    expect(repeatCode(-1, -1)).toBe(0);
    expect(repeatCode(0, 0)).toBe(4 * REPEAT_CODE);
  });
});
