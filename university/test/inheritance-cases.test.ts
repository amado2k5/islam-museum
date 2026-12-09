// The eight fixed cases of the inheritance lab, checked against the classical results worked by hand (third review:
// "test every case, per-person and group shares, sums, blocked heirs, zero residue, denominator"). Arithmetic only:
// that a jurist accepts these cases and their school attributions is a separate, human review.
import { describe, expect, it } from "vitest";
import { CASES, caseById, solve, type Row } from "../src/client/labs/inheritance-calculator";

type Want = { shares: Record<string, [number, number]>; base: number; raised: number | null; left?: [number, number]; note?: RegExp };
// Group shares (all daughters, all full brothers ...). The heir is matched by the start of its row label.
const WANT: Record<string, Want> = {
  "wife-mother-son-2daughters": { shares: { Wife: [1, 8], Mother: [1, 6], Son: [17, 48], Daughters: [17, 48] }, base: 24, raised: null },
  "umariyya-husband": { shares: { Husband: [1, 2], Mother: [1, 6], Father: [1, 3] }, base: 6, raised: null, note: /Umar/ },
  "umariyya-wife": { shares: { Wife: [1, 4], Mother: [1, 4], Father: [1, 2] }, base: 4, raised: null, note: /Umar/ },
  "awl-24-27": { shares: { Wife: [1, 9], Daughters: [16, 27], Father: [4, 27], Mother: [4, 27] }, base: 24, raised: 27, note: /awl/ },
  "awl-6-7": { shares: { Husband: [3, 7], "Full sisters": [4, 7] }, base: 6, raised: 7, note: /awl/ },
  "radd-mother-daughter": { shares: { Mother: [1, 4], Daughter: [3, 4] }, base: 6, raised: null, note: /radd/ },
  mushtaraka: { shares: { Husband: [1, 2], Mother: [1, 6], "Maternal": [1, 3], "Full brothers": [0, 1] }, base: 6, raised: null, note: /mushtaraka/ },
  "daughter-sister": { shares: { Daughter: [1, 2], "Full sister": [1, 2] }, base: 2, raised: null },
};
const eq = (a: [number, number], b: [number, number]) => a[0] * b[1] === b[0] * a[1];
const row = (rows: Row[], who: string) => rows.find((r) => r.who.startsWith(who));

describe("inheritance lab: the fixed cases", () => {
  it("offers exactly the eight reviewed-for-arithmetic cases, each frozen and found by id", () => {
    expect(CASES.map((c) => c.id).sort()).toEqual(Object.keys(WANT).sort());
    for (const c of CASES) { expect(Object.isFrozen(c) && Object.isFrozen(c.heirs)).toBe(true); expect(caseById(c.id)).toBe(c); }
    expect(caseById("anything else")).toBeUndefined();
  });

  for (const c of CASES) {
    it(`${c.id}: shares, base and sum`, () => {
      const w = WANT[c.id], o = solve(c.heirs);
      for (const [who, share] of Object.entries(w.shares)) {
        const r = row(o.rows, who);
        expect(r, `${who} missing in ${o.rows.map((x) => x.who).join(", ")}`).toBeTruthy();
        expect(eq(r!.share, share), `${who}: got ${r!.share.join("/")}, want ${share.join("/")}`).toBe(true);
      }
      expect(o.base).toBe(w.base);
      expect(o.raised).toBe(w.raised);
      // Everything passes to the heirs: the shares add up to exactly one, with nothing left over.
      const total = o.rows.reduce((a, r) => a + r.share[0] / r.share[1], 0);
      expect(Math.abs(total - 1)).toBeLessThan(1e-12);
      expect(o.left[0]).toBe(0);
      if (w.note) expect([...o.notes, ...o.rows.map((r) => r.why)].join(" ")).toMatch(w.note);
    });
  }
});
