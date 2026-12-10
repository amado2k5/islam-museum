// The eight fixed cases of the inheritance lab, checked against golden values worked by hand and recomputed
// independently by the fourth review (A3). Every heir is checked: its row, its count, its kind, its group share and
// its share per person, as exact reduced fractions; the rows must be exactly these, none missing and none extra; the
// shares must add up to exactly 1 in integer arithmetic; and every named denominator (base, awl, radd, tashih) is
// checked. Arithmetic only: that a jurist accepts these cases and their school attributions is a separate, human review.
import { describe, expect, it } from "vitest";
import { CASES, caseById, caseHtml, denominators, heirsText, sharedProfiles, solve, type Row } from "../src/client/labs/inheritance-calculator";

type F = [number, number];
type Heir = { who: string; n: number; kind: Row["kind"]; share: F; each: F };
type Want = { rows: Heir[]; base: number; raised: number | null; returned: number | null; corrected: number | null; note?: RegExp };
const H = (who: string, n: number, kind: Row["kind"], share: F, each: F = share): Heir => ({ who, n, kind, share, each });

const WANT: Record<string, Want> = {
  // Wife 1/8 = 6/48, mother 1/6 = 8/48, 34/48 left for the son (2 heads) and two daughters (1 head each).
  "wife-mother-son-2daughters": { rows: [H("Wife", 1, "fixed", [1, 8]), H("Mother", 1, "fixed", [1, 6]), H("Son", 1, "residue", [17, 48]), H("Daughters", 2, "residue", [17, 48], [17, 96])], base: 24, raised: null, returned: null, corrected: 96 },
  "umariyya-husband": { rows: [H("Husband", 1, "fixed", [1, 2]), H("Mother", 1, "fixed", [1, 6]), H("Father", 1, "residue", [1, 3])], base: 6, raised: null, returned: null, corrected: null, note: /Umar/ },
  "umariyya-wife": { rows: [H("Wife", 1, "fixed", [1, 4]), H("Mother", 1, "fixed", [1, 4]), H("Father", 1, "residue", [1, 2])], base: 4, raised: null, returned: null, corrected: null, note: /Umar/ },
  "awl-24-27": { rows: [H("Wife", 1, "fixed", [1, 9]), H("Mother", 1, "fixed", [4, 27]), H("Father", 1, "both", [4, 27]), H("Daughters", 2, "fixed", [16, 27], [8, 27])], base: 24, raised: 27, returned: null, corrected: null, note: /awl/ },
  "awl-6-7": { rows: [H("Husband", 1, "fixed", [3, 7]), H("Full sisters", 2, "fixed", [4, 7], [2, 7])], base: 6, raised: 7, returned: null, corrected: null, note: /awl/ },
  "radd-mother-daughter": { rows: [H("Mother", 1, "returned", [1, 4]), H("Daughter", 1, "returned", [3, 4])], base: 6, raised: null, returned: 4, corrected: null, note: /radd/ },
  // The displayed primary profile. The full brothers are residuaries with nothing left, not excluded heirs.
  mushtaraka: { rows: [H("Husband", 1, "fixed", [1, 2]), H("Mother", 1, "fixed", [1, 6]), H("Maternal half-siblings", 2, "fixed", [1, 3], [1, 6]), H("Full brothers", 2, "residue", [0, 1], [0, 1])], base: 6, raised: null, returned: null, corrected: null, note: /mushtaraka/ },
  // The sister is a residuary with the daughter, not a sharer of a fixed half.
  "daughter-sister": { rows: [H("Daughter", 1, "fixed", [1, 2]), H("Full sister", 1, "residue", [1, 2])], base: 2, raised: null, returned: null, corrected: null, note: /asaba ma'a al-ghayr/ },
};

const gcd = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
/** The exact sum of fractions, in integer arithmetic, reduced. */
const sum = (fs: F[]): [bigint, bigint] => { let n = 0n, d = 1n; for (const [a, b] of fs) { n = n * BigInt(b) + BigInt(a) * d; d *= BigInt(b); const g = gcd(n, d) || 1n; n /= g; d /= g; } return [n, d]; };
const reduced = ([a, b]: F): boolean => b > 0 && (a === 0 ? b === 1 : gcd(BigInt(a), BigInt(b)) === 1n);

describe("inheritance lab: the fixed cases", () => {
  it("offers exactly the eight reviewed-for-arithmetic cases, each frozen and found by id", () => {
    expect(CASES.map((c) => c.id).sort()).toEqual(Object.keys(WANT).sort());
    for (const c of CASES) { expect(Object.isFrozen(c) && Object.isFrozen(c.heirs)).toBe(true); expect(caseById(c.id)).toBe(c); }
    expect(caseById("anything else")).toBeUndefined();
  });

  it("the golden values are themselves reduced fractions and add up to exactly 1", () => {
    for (const [id, w] of Object.entries(WANT)) {
      for (const r of w.rows) { expect(reduced(r.share), `${id} ${r.who} share`).toBe(true); expect(reduced(r.each), `${id} ${r.who} each`).toBe(true); }
      expect(sum(w.rows.map((r) => r.share)), id).toEqual([1n, 1n]);
      expect(sum(w.rows.flatMap((r) => Array<F>(r.n).fill(r.each))), id).toEqual([1n, 1n]);
    }
  });

  for (const c of CASES) {
    it(`${c.id}: every heir, every share per person, the exact sum and the denominators`, () => {
      const w = WANT[c.id], o = solve(c.heirs);
      // Exactly these rows, in this order: nobody missing, nobody extra.
      expect(o.rows.length).toBe(w.rows.length);
      expect(o.rows.map((r) => r.who)).toEqual(w.rows.map((r) => r.who));
      for (const [k, want] of w.rows.entries()) {
        const r = o.rows[k];
        expect(r.n, `${want.who}: count`).toBe(want.n);
        expect(r.kind, `${want.who}: kind`).toBe(want.kind);
        expect(r.share, `${want.who}: group share`).toEqual(want.share);
        const each = r.share[0] === 0 ? [0, 1] : (() => { const g = Number(gcd(BigInt(r.share[0]), BigInt(r.share[1] * r.n))); return [r.share[0] / g, (r.share[1] * r.n) / g]; })();
        expect(each, `${want.who}: share per person`).toEqual(want.each);
      }
      // Everything passes to the heirs: exactly one, in integer arithmetic, and nothing left unassigned.
      expect(sum(o.rows.map((r) => r.share))).toEqual([1n, 1n]);
      expect(sum(o.rows.flatMap((r) => Array<F>(r.n).fill(w.rows.find((x) => x.who === r.who)!.each)))).toEqual([1n, 1n]);
      expect(o.left).toEqual([0, 1]);
      // No blocked heir in these cases holds a share, and a zero share is never mistaken for exclusion.
      for (const r of o.rows) if (r.kind === "blocked") expect(r.share[0]).toBe(0);
      const d = denominators(o);
      expect({ base: d.base, raised: d.raised, returned: d.returned, corrected: d.corrected }).toEqual({ base: w.base, raised: w.raised, returned: w.returned, corrected: w.corrected });
      // Every person receives a whole number of parts of the denominator shown.
      for (const h of w.rows) expect(Number.isInteger((h.each[0] * d.parts) / h.each[1]), `${h.who} in ${d.parts} parts`).toBe(true);
      if (w.note) expect([...o.notes, ...o.rows.map((r) => r.why)].join(" ")).toMatch(w.note);
    });
  }

  it("the first case is distributed in 96 parts: wife 12, mother 16, son 34, each daughter 17", () => {
    const html = caseHtml(caseById("wife-mother-son-2daughters")!);
    expect(html).toMatch(/Corrected denominator, tashih/);
    for (const s of ["12 of 96 parts", "16 of 96 parts", "34 of 96 parts", "17/96 each<small> = 17 of 96 parts"]) expect(html).toContain(s);
  });

  it("names the raised base and the radd denominator apart from the base", () => {
    const awl = caseHtml(caseById("awl-24-27")!);
    expect(awl).toMatch(/Base of the case[\s\S]*<b>24<\/b>[\s\S]*Raised base, awl[\s\S]*<b>27<\/b>/);
    expect(awl).not.toMatch(/tashih|radd/);
    expect(awl).toMatch(/he is eligible for the residue but none remains/);
    const radd = caseHtml(caseById("radd-mother-daughter")!);
    expect(radd).toMatch(/Base of the case[\s\S]*<b>6<\/b>[\s\S]*Recalculated for the return, radd[\s\S]*<b>4<\/b>/);
    expect(radd).toMatch(/needs named authorities/);
    expect(radd).not.toMatch(/Raised base/);
  });

  it("the shared case shows the full brothers as residuaries with nothing left, and both school profiles", () => {
    const c = caseById("mushtaraka")!;
    const html = caseHtml(c);
    expect(html).toMatch(/Full brothers <small>× 2<\/small><span class="fkind">residuary<\/span>/);
    expect(html).not.toMatch(/excluded \(blocked\)/);
    const p = sharedProfiles(c.heirs)!;
    expect(p.map((x) => x.id)).toEqual(["primary", "sharing"]);
    const pick = (id: string) => Object.fromEntries(p.find((x) => x.id === id)!.rows.map((r) => [r.who, [r.share, r.each]]));
    expect(pick("primary")).toEqual({ Husband: [[1, 2], [1, 2]], Mother: [[1, 6], [1, 6]], "Maternal half-siblings": [[1, 3], [1, 6]], "Full brothers": [[0, 1], [0, 1]] });
    expect(pick("sharing")).toEqual({ Husband: [[1, 2], [1, 2]], Mother: [[1, 6], [1, 6]], "Maternal half-siblings": [[1, 6], [1, 12]], "Full brothers": [[1, 6], [1, 12]] });
    for (const x of p) expect(sum(x.rows.map((r) => r.share))).toEqual([1n, 1n]);
    expect(html).toMatch(/Hanafi and Hanbali/);
    expect(html).toMatch(/Maliki and Shafii/);
    expect(html).toMatch(/without a verdict/);
    expect(html).toMatch(/not yet been checked by a qualified scholar/);
    expect(sharedProfiles(caseById("daughter-sister")!.heirs)).toBeNull();
  });

  it("a blocked heir is labelled excluded, apart from a residuary who receives nothing", () => {
    const o = solve({ spouse: "none", wives: 1, sons: 0, daughters: 0, father: true, mother: true, bro: 2, sis: 0, mat: 0 });
    const bro = o.rows.find((r) => r.who === "Full brothers")!;
    expect(bro.kind).toBe("blocked");
    expect(bro.share).toEqual([0, 1]);
  });

  it("states the textbook assumptions and never offers itself for an actual estate", () => {
    const t = heirsText(caseById("daughter-sister")!.heirs);
    for (const s of ["no other eligible heir", "debts", "bequests", "missing or unborn", "impediment"]) expect(t).toContain(s);
    for (const c of CASES) expect(caseHtml(c)).not.toMatch(/real estate/);
  });
});

describe("fifth review: the shared case names who is in it", () => {
  it("Profile 2 speaks of the full brothers this case has, and gives each share", () => {
    const html = caseHtml(caseById("mushtaraka")!);
    expect(html).toContain("Profile 2: the full brothers share the third with the maternal siblings");
    expect(html).toContain("each receives 1/12");
    expect(html).not.toMatch(/male and female alike|full siblings share/);
  });
});
