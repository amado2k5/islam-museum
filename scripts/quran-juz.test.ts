// The juz' reader (site/src/lib/quran-juz.ts, site/src/pages/[lang]/words/quran/juz/): the printed starts cover the
// mushaf end to end, every start has its verse, the spans are the verses a juz' actually holds, and `juzOf` answers
// the same juz' the reader links to. A start typed one verse off moves verses between two juz' silently, which is
// what these checks exist to stop.
import { describe, expect, it } from "vitest";
import { JUZ_STARTS, JUS, juzByN, juzOf } from "../site/src/lib/quran-juz.ts";

describe("quran: the thirty juz'", () => {
  it("holds thirty starts, beginning at 1:1 and rising through the mushaf", () => {
    expect(JUZ_STARTS.length).toBe(30);
    expect(JUZ_STARTS[0]).toEqual([1, 1]);
    const order = JUS.map((j) => j.start.sura * 1000 + j.start.aya);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("covers the mushaf once: no verse in two juz', none in none, and the last ends at 114:6", () => {
    const total = JUS.reduce((n, j) => n + j.ayahs.length, 0);
    expect(total).toBe(JUS.flatMap((j) => j.ayahs).length);
    expect(new Set(JUS.flatMap((j) => j.ayahs.map((a) => a.id))).size).toBe(total);
    expect(JUS[29].end).toEqual({ sura: 114, aya: 6 });
  });

  it("groups each juz' by sura in mushaf order, with the verse range each share covers", () => {
    for (const j of JUS) {
      expect(j.suras.length).toBeGreaterThan(0);
      expect(j.suras[0].from).toBe(j.start.aya);
      expect(j.suras[j.suras.length - 1].to).toBe(j.end.aya);
      expect(j.suras.reduce((n, s) => n + s.ayahs.length, 0)).toBe(j.ayahs.length);
      for (const s of j.suras) {
        expect(s.from).toBeLessThanOrEqual(s.to);
        expect(s.ayahs[0].data.aya).toBe(s.from);
        expect(s.ayahs[s.ayahs.length - 1].data.aya).toBe(s.to);
      }
    }
  });

  it("answers the juz' a verse falls in, on both sides of a boundary", () => {
    expect(juzOf(1, 1)).toBe(1);
    expect(juzOf(2, 141)).toBe(1);
    expect(juzOf(2, 142)).toBe(2);
    expect(juzOf(2, 252)).toBe(2);
    expect(juzOf(2, 253)).toBe(3);
    expect(juzOf(18, 74)).toBe(15);
    expect(juzOf(18, 75)).toBe(16);
    expect(juzOf(67, 1)).toBe(29);
    expect(juzOf(78, 1)).toBe(30);
    expect(juzOf(114, 6)).toBe(30);
  });

  it("looks a juz' up by its number and refuses one that does not exist", () => {
    expect(juzByN(1).n).toBe(1);
    expect(juzByN(30).n).toBe(30);
    expect(() => juzByN(31)).toThrow();
  });
});
