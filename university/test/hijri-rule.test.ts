import { describe, expect, it } from "vitest";

/*
 * The exhaustive check of the 97-to-100 rule taught in ISL101 lesson 09-01, published so that anyone can rerun it.
 *
 * Calendar scheme: the standard arithmetical (tabular) Islamic calendar, as described by the U.S. Naval
 * Observatory: a 30-year cycle with leap years 2, 5, 7, 10, 13, 16, 18, 21, 24, 26 and 29; months alternating
 * 30 and 29 days, the twelfth month 30 days in a leap year; epoch 1 Muharram 1 AH = Friday 16 July 622 Julian,
 * Julian Day 1948439.5 at its midnight (Julian Day Number 1948440 at noon). The day is counted here civilly,
 * midnight to midnight; the Islamic day begins at the sunset before.
 *
 * CE days follow the lesson's convention: Julian before 15 October 1582, Gregorian from that day. The
 * proleptic Gregorian calendar is checked as well. Every calculation is in integers: no floating point.
 */

const EPOCH_JDN = 1948440; // 1 Muharram 1 AH, Friday 16 July 622 Julian
const GREGORIAN_START_JDN = 2299161; // 15 October 1582 Gregorian

type Ymd = [number, number, number];

const isLeapAH = (y: number): boolean => (14 + 11 * y) % 30 < 11;

/** Julian Day Number of a day of the arithmetical Islamic calendar (epoch 16 July 622 Julian, or 15 July with shift -1). */
function jdnFromHijri(y: number, m: number, d: number, shift = 0): number {
  return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + EPOCH_JDN - 1 + shift;
}

function julianFromJdn(j: number): Ymd {
  const c = j + 32082;
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return [d - 4800 + Math.floor((m + 2) / 12), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1];
}

function gregorianFromJdn(j: number): Ymd {
  const a = j + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return [100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1];
}

/** The lesson's convention: Julian before 15 October 1582, Gregorian after. */
const civilFromJdn = (j: number): Ymd => (j >= GREGORIAN_START_JDN ? gregorianFromJdn(j) : julianFromJdn(j));

/** Inverse of julianFromJdn, used to check the round trip. */
function jdnFromJulian(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083;
}

/** The CE years (first and last) that a Hijri year overlaps, in a given calendar. */
function overlap(y: number, toCivil: (j: number) => Ymd = civilFromJdn, shift = 0): [number, number] {
  return [toCivil(jdnFromHijri(y, 1, 1, shift))[0], toCivil(jdnFromHijri(y + 1, 1, 1, shift) - 1)[0]];
}

/** The rule exactly as the lesson states it: CE ≈ AH × 0.97 + 622, decimals dropped. Integer form of floor(0.97 AH + 622). */
const ruleCE = (ah: number): number => Math.floor((97 * ah + 62200) / 100);

/** The rule backwards, as the lesson's exercise works it: AH ≈ (CE − 622) ÷ 0.97, rounded to the nearest whole number. */
const ruleAH = (ce: number): number => Math.floor((200 * (ce - 622) + 97) / 194);

const ymd = (a: Ymd): string => a.join("-");

describe("the arithmetical Islamic calendar", () => {
  it("has the published leap years and an epoch on Friday 16 July 622 Julian (19 July proleptic Gregorian)", () => {
    const leap = Array.from({ length: 30 }, (_, i) => i + 1).filter(isLeapAH);
    expect(leap).toEqual([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);
    expect(jdnFromHijri(1, 1, 1)).toBe(EPOCH_JDN);
    expect(ymd(julianFromJdn(EPOCH_JDN))).toBe("622-7-16");
    expect(ymd(gregorianFromJdn(EPOCH_JDN))).toBe("622-7-19");
    expect((EPOCH_JDN + 1) % 7).toBe(5); // 0 = Sunday, so 5 = Friday
    expect(jdnFromJulian(622, 7, 16)).toBe(EPOCH_JDN);
  });

  it("gives each year 354 or 355 days, the extra day only in leap years", () => {
    for (let y = 1; y <= 1500; y++) {
      expect(jdnFromHijri(y + 1, 1, 1) - jdnFromHijri(y, 1, 1)).toBe(isLeapAH(y) ? 355 : 354);
    }
  });

  it("reproduces the days given in lesson 09-01", () => {
    // The year 505: 10 July 1111 to 27 June 1112, Julian, both days included.
    expect(ymd(civilFromJdn(jdnFromHijri(505, 1, 1)))).toBe("1111-7-10");
    expect(ymd(civilFromJdn(jdnFromHijri(506, 1, 1) - 1))).toBe("1112-6-27");
    // 14 Jumada al-akhira 505 (al-Ghazali): 18 December 1111 Julian.
    expect(ymd(julianFromJdn(jdnFromHijri(505, 6, 14)))).toBe("1111-12-18");
    // 1 Sha'ban 676: 28 December 1277 Julian, 4 January 1278 proleptic Gregorian.
    expect(ymd(julianFromJdn(jdnFromHijri(676, 8, 1)))).toBe("1277-12-28");
    expect(ymd(gregorianFromJdn(jdnFromHijri(676, 8, 1)))).toBe("1278-1-4");
    // 24 Rajab 676 (al-Nawawi): 21 December 1277 Julian, 28 December 1277 proleptic Gregorian.
    expect(ymd(julianFromJdn(jdnFromHijri(676, 7, 24)))).toBe("1277-12-21");
    expect(ymd(gregorianFromJdn(jdnFromHijri(676, 7, 24)))).toBe("1277-12-28");
    // The end of Rajab 204 (al-Shafi'i) fell in January 820; the year 204 began in June 819.
    expect(ymd(julianFromJdn(jdnFromHijri(204, 7, 29))).startsWith("820-1-")).toBe(true);
    expect(ymd(julianFromJdn(jdnFromHijri(204, 1, 1)))).toBe("819-6-28");
    // 256 ran from December 869 to November 870.
    expect(overlap(256)).toEqual([869, 870]);
    expect(julianFromJdn(jdnFromHijri(256, 1, 1))[1]).toBe(12);
    // Dhu al-Hijja 852 began in January 1449 and ended in February; Ramadan 808 ended in March 1406.
    expect(ymd(julianFromJdn(jdnFromHijri(852, 12, 1)))).toBe("1449-1-26");
    expect(ymd(julianFromJdn(jdnFromHijri(808, 9, 30)))).toBe("1406-3-21");
    // 1429 lay wholly inside 2008 (Gregorian).
    expect(ymd(civilFromJdn(jdnFromHijri(1429, 1, 1)))).toBe("2008-1-10");
    expect(ymd(civilFromJdn(jdnFromHijri(1430, 1, 1) - 1))).toBe("2008-12-28");
    // The fifth Hijri century, 401 to 500, ran from 1010 to 1107.
    expect(overlap(401)[0]).toBe(1010);
    expect(overlap(500)[1]).toBe(1107);
  });

  it("reproduces the anchor table of start years", () => {
    const anchors: Array<[number, number]> = [[1, 622], [100, 718], [500, 1106], [700, 1300], [1000, 1591], [1400, 1979]];
    for (const [ah, ce] of anchors) expect(civilFromJdn(jdnFromHijri(ah, 1, 1))[0]).toBe(ce);
  });

  it("puts the Julian-Gregorian gap at three days in 622 and ten days in 1582, as the lesson says", () => {
    // How many days later the proleptic Gregorian label runs than the Julian label of the same day.
    const gap = (j: number): number => {
      const [y, m, d] = gregorianFromJdn(j);
      return jdnFromJulian(y, m, d) - j;
    };
    expect(gap(EPOCH_JDN)).toBe(3);
    expect(gap(GREGORIAN_START_JDN - 1)).toBe(10);
  });
});

describe("the 97-to-100 rule of lesson 09-01", () => {
  it("gives, for every Hijri year from 1 to 1500, a CE year that the Hijri year overlaps (lesson convention)", () => {
    const failures: number[] = [];
    for (let ah = 1; ah <= 1500; ah++) {
      const [first, last] = overlap(ah);
      const ce = ruleCE(ah);
      if (ce < first || ce > last) failures.push(ah);
    }
    expect(failures).toEqual([]);
  });

  it("does the same in the proleptic Gregorian calendar and with the alternative epoch of 15 July 622", () => {
    for (let ah = 1; ah <= 1500; ah++) {
      const ce = ruleCE(ah);
      const [gFirst, gLast] = overlap(ah, gregorianFromJdn);
      expect(ce >= gFirst && ce <= gLast, `AH ${ah}, proleptic Gregorian`).toBe(true);
      const [eFirst, eLast] = overlap(ah, civilFromJdn, -1);
      expect(ce >= eFirst && ce <= eLast, `AH ${ah}, epoch 15 July`).toBe(true);
    }
  });

  it("agrees with the floating-point form of the rule", () => {
    for (let ah = 1; ah <= 1500; ah++) expect(ruleCE(ah)).toBe(Math.floor(ah * 0.97 + 622 + 1e-9));
  });

  it("gives the lesson's worked results", () => {
    expect(ruleCE(505)).toBe(1111); // 1111.85, decimals dropped
    expect(ruleCE(256)).toBe(870);
    expect(ruleCE(808)).toBe(1405); // he died in 1406: the rule is one year out of the event, but 808 overlaps 1405
    expect(overlap(808)).toEqual([1405, 1406]);
    expect(ruleCE(852)).toBe(1448);
    expect(ruleCE(676)).toBe(1277);
    expect(ruleAH(1258)).toBe(656);
    expect(ruleAH(1453)).toBe(857);
  });

  it("run backwards, gives a Hijri year within one of a year that overlaps the CE year, for CE 622 to 2077", () => {
    const off: number[] = [];
    for (let ce = 622; ce <= 2077; ce++) {
      const ah = ruleAH(ce);
      let best = Infinity;
      for (let y = Math.max(1, ah - 3); y <= ah + 3; y++) {
        const [first, last] = overlap(y);
        if (ce >= first && ce <= last) best = Math.min(best, Math.abs(y - ah));
      }
      expect(best, `CE ${ce}`).toBeLessThanOrEqual(1);
      if (best !== 0) off.push(ce);
    }
    // Only CE 622 itself, where the rule gives 0, misses an overlapping year, by one.
    expect(off).toEqual([622]);
  });

  it("counts the Hijri years that lie wholly inside one CE year", () => {
    const inside = Array.from({ length: 1500 }, (_, i) => i + 1).filter((ah) => {
      const [first, last] = overlap(ah);
      return first === last;
    });
    expect(inside.length).toBe(48); // about three in every hundred, as the lesson says
    expect(inside).toContain(1429);
  });
});
