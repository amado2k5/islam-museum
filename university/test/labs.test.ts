import { describe, it, expect } from "vitest";
import { solve } from "../src/client/labs/inheritance-calculator";
import { hijriToJd, jdToHijri, gregToJd, jdToGreg, julToJd, jdToJul } from "../src/client/labs/timeline-atlas";
import { test as syl, parse, ev } from "../src/client/labs/logic-lab";

type In = Parameters<typeof solve>[0];
const none: In = { spouse: "none", wives: 1, sons: 0, daughters: 0, father: false, mother: false, bro: 0, sis: 0, mat: 0 };
const shares = (i: Partial<In>) => Object.fromEntries(solve({ ...none, ...i }).rows.map((r) => [r.who, r.kind === "blocked" ? "x" : `${r.share[0]}/${r.share[1]}`]));

describe("inheritance shares", () => {
  it("wife, mother, one son, two daughters", () => expect(shares({ spouse: "wife", mother: true, sons: 1, daughters: 2 })).toEqual({ Wife: "1/8", Mother: "1/6", Son: "17/48", Daughters: "17/48" }));
  it("first case of Umar", () => expect(shares({ spouse: "husband", mother: true, father: true })).toEqual({ Husband: "1/2", Mother: "1/6", Father: "1/3" }));
  it("second case of Umar", () => expect(shares({ spouse: "wife", mother: true, father: true })).toEqual({ Wife: "1/4", Mother: "1/4", Father: "1/2" }));
  it("the pulpit case: 24 raised to 27", () => { const o = solve({ ...none, spouse: "wife", daughters: 2, father: true, mother: true }); expect(o.base).toBe(24); expect(o.raised).toBe(27); expect(shares({ spouse: "wife", daughters: 2, father: true, mother: true })).toEqual({ Wife: "1/9", Mother: "4/27", Father: "4/27", Daughters: "16/27" }); });
  it("husband and two full sisters: 6 raised to 7", () => { expect(solve({ ...none, spouse: "husband", sis: 2 }).raised).toBe(7); expect(shares({ spouse: "husband", sis: 2 })).toEqual({ Husband: "3/7", "Full sisters": "4/7" }); });
  it("mother and one daughter: the remainder returns", () => expect(shares({ mother: true, daughters: 1 })).toEqual({ Mother: "1/4", Daughter: "3/4" }));
  it("daughter and full sister", () => expect(shares({ daughters: 1, sis: 1 })).toEqual({ Daughter: "1/2", "Full sister": "1/2" }));
  it("father with a daughter takes a sixth and the residue", () => expect(shares({ daughters: 1, father: true })).toEqual({ Father: "1/2", Daughter: "1/2" }));
  it("siblings excluded by the father still lower the mother", () => expect(shares({ father: true, mother: true, bro: 2 })).toEqual({ Mother: "1/6", Father: "5/6", "Full brothers": "x" }));
  it("the shared case leaves full brothers nothing by default", () => expect(shares({ spouse: "husband", mother: true, mat: 2, bro: 2 })).toEqual({ Husband: "1/2", Mother: "1/6", "Maternal half-siblings": "1/3", "Full brothers": "0/1" }));
  it("brother and sisters share two to one", () => expect(shares({ bro: 1, sis: 2 })).toEqual({ "Full brother": "1/2", "Full sisters": "1/2" }));
  it("four wives share the eighth", () => expect(shares({ spouse: "wife", wives: 4, sons: 1 })).toEqual({ Wives: "1/8", Son: "7/8" }));
  it("husband, daughter, father, mother: 12 raised to 13", () => expect(solve({ ...none, spouse: "husband", daughters: 1, father: true, mother: true }).raised).toBe(13));
  it("shares always sum to one when a blood heir exists", () => { for (let k = 0; k < 2000; k++) { const r = (n: number) => Math.floor(Math.random() * n); const i = { spouse: (["none", "husband", "wife"] as const)[r(3)], wives: 1 + r(4), sons: r(3), daughters: r(4), father: !r(2), mother: !r(2), bro: r(3), sis: r(3), mat: r(3) }; const o = solve(i); if (!o.rows.some((x) => x.who !== "Husband" && !x.who.startsWith("Wi") && x.kind !== "blocked")) continue; const sum = o.rows.reduce((a, x) => a + x.share[0] / x.share[1], 0); expect(Math.abs(sum - 1), JSON.stringify(i)).toBeLessThan(1e-9); for (const x of o.rows) expect(x.share[0]).toBeGreaterThanOrEqual(0); } });
});

describe("calendar", () => {
  it("the epoch is 16 July 622 in the Julian calendar", () => expect(jdToJul(hijriToJd(1, 1, 1))).toEqual([622, 7, 16]));
  it("round trips", () => { for (let y = 1; y < 1500; y += 37) for (let m = 1; m <= 12; m++) expect(jdToHijri(hijriToJd(y, m, 15))).toEqual([y, m, 15]); });
  it("Gregorian round trip", () => { expect(jdToGreg(gregToJd(2026, 12, 9))).toEqual([2026, 12, 9]); expect(jdToJul(julToJd(1111, 12, 19))).toEqual([1111, 12, 19]); });
  it("1 Muharram 1446 is 7 or 8 July 2024", () => { const [y, m, d] = jdToGreg(hijriToJd(1446, 1, 1)); expect([y, m]).toEqual([2024, 7]); expect([7, 8]).toContain(d); });
  it("1 Ramadan 1447 falls on 18 or 19 February 2026", () => { const [y, m, d] = jdToGreg(hijriToJd(1447, 9, 1)); expect([y, m]).toEqual([2026, 2]); expect([18, 19]).toContain(d); });
  it("the fall of Baghdad, Safar 656, is in early 1258", () => expect(jdToJul(hijriToJd(656, 2, 4))[0]).toBe(1258));
});

describe("syllogisms", () => {
  const Q = ["A", "E", "I", "O"] as const;
  const valid = (fig: number) => Q.flatMap((a) => Q.flatMap((b) => Q.filter((c) => syl(fig, a, b, c).valid).map((c) => a + b + c))).sort();
  it("figure 1", () => expect(valid(1)).toEqual(["AAA", "AAI", "AII", "EAE", "EAO", "EIO"]));
  it("figure 2", () => expect(valid(2)).toEqual(["AEE", "AEO", "AOO", "EAE", "EAO", "EIO"]));
  it("figure 3", () => expect(valid(3)).toEqual(["AAI", "AII", "EAO", "EIO", "IAI", "OAO"]));
  it("figure 4", () => expect(valid(4)).toEqual(["AAI", "AEE", "AEO", "EAO", "EIO", "IAI"]));
  it("fifteen forms need no assumption of existence", () => expect([1, 2, 3, 4].flatMap((f) => Q.flatMap((a) => Q.flatMap((b) => Q.filter((c) => { const v = syl(f, a, b, c); return v.valid && !v.needsImport; })))).length).toBe(15));
  it("every invalid form breaks a stated rule, and no valid form does", () => { for (const f of [1, 2, 3, 4]) for (const a of Q) for (const b of Q) for (const c of Q) { const v = syl(f, a, b, c); expect(v.broken.length === 0, `${f} ${a}${b}${c}`).toBe(v.valid); } });
  it("truth tables", () => { const t = parse("(p -> q) & p -> q"); for (const p of [true, false]) for (const q of [true, false]) expect(ev(t, { p, q })).toBe(true); expect(ev(parse("(p -> q) & q -> p"), { p: false, q: true })).toBe(false); });
});

// ---- workspace labs
import { shared, tokens } from "../src/client/labs/source-comparison";
import { stance } from "../src/client/labs/argument-map";
import { profile, SECTIONS } from "../src/client/labs/review-studio";

describe("source comparison: shared wording", () => {
  it("finds the words two texts share in the same order", () => {
    const a = tokens("The fire began in the perfumers' row on a Thursday night."), b = tokens("In that year the fire began on Thursday, in the row of the perfumers.");
    const r = shared(a, b);
    expect(r.n).toBeGreaterThanOrEqual(5);
    expect(r.a.filter(Boolean).length).toBe(r.n);
    expect(r.b.filter(Boolean).length).toBe(r.n);
  });
  it("ignores case, punctuation and Arabic vowel marks", () => {
    expect(shared(tokens("Knowledge, then action."), tokens("knowledge then ACTION")).n).toBe(3);
    expect(shared(tokens("عِلْمٌ نافع"), tokens("علم نافع")).n).toBe(2);
  });
  it("shares nothing between unrelated texts and survives an empty one", () => {
    expect(shared(tokens("one two three"), tokens("four five six")).n).toBe(0);
    expect(shared([], tokens("four five six")).n).toBe(0);
  });
});

describe("argument map: which side a point is on", () => {
  const n = (id: string, parent: string, rel: "" | "for" | "against") => ({ id, parent, rel, text: "", by: "", status: "open" });
  const nodes = [n("c", "", ""), n("r", "c", "for"), n("o", "c", "against"), n("reply", "o", "against"), n("sup", "o", "for"), n("deep", "reply", "against")];
  it("a reason is for the claim and an objection against it", () => { expect(stance(nodes, nodes[1])).toBe(1); expect(stance(nodes, nodes[2])).toBe(-1); });
  it("a reply to an objection is back on the side of the claim", () => { expect(stance(nodes, nodes[3])).toBe(1); });
  it("support for an objection is against the claim, and an attack on a reply too", () => { expect(stance(nodes, nodes[4])).toBe(-1); expect(stance(nodes, nodes[5])).toBe(-1); });
});

describe("review studio: the profile of a review", () => {
  it("has five sections of four points", () => { expect(SECTIONS.length).toBe(5); for (const s of SECTIONS) expect(s.q.length).toBe(4); });
  it("counts yes as met, partly as half, and leaves out what cannot be judged", () => {
    const p = profile({ "question:0": 1, "question:1": 2, "question:2": 3, "question:3": 4, "method:0": 4 });
    expect(p.done).toBe(5); expect(p.total).toBe(20);
    expect(p.sec[0].pct).toBe(50); expect(p.sec[0].judged).toBe(4);
    expect(p.sec[1].pct).toBeNull(); expect(p.sec[2].pct).toBeNull();
  });
});
