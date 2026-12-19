import { describe, expect, it, vi } from "vitest";
const fixtures = vi.hoisted(() => {
  const make = (id: string, summary: Record<string, string>, data: Record<string, unknown> = {}) => ({ id, class: id.split("/")[0], label: { ar: "عنوان عربي", en: "Existing title" }, summary, data });
  return [
    make("person/first", { en: "The first complete sentence. A second sentence stays in the record." }),
    make("place/arabic", { ar: "هذه جملة كاملة. وهذه جملة أخرى." }),
    make("object/fact", { en: "x".repeat(400) }, { education: { did_you_know: { en: "An existing complete fact." } } }),
    make("concept/too-long", { en: "x".repeat(400) }),
    make("source/excluded", { en: "This source does not belong in the journey." }),
    make("media/excluded", { en: "This media record does not belong in the journey." }),
    make("dataset/excluded", { en: "This dataset does not belong in the journey." }),
    make("passage/verse", { en: "A verse is not republished as a discovery snippet." }, { unit: "ayah" }),
  ];
});
vi.mock("../site/src/lib/graph", () => ({ realNodes: fixtures, href: (lang: string, id: string) => `/${lang}/${id}/`, summaryOf: (n: { summary: Record<string, string> }, lang: string) => n.summary[lang] ?? "" }));
import { ALL_LANGS } from "../site/src/lib/i18n";
import { JOURNEY_BUCKETS, journeyBucket, journeyHash } from "../site/src/lib/museum-journey";
import copy from "../site/src/data/museum-journey.json";

describe("continuing museum journey projection", () => {
  it.each(ALL_LANGS)("keeps complete sourced previews and honest fallback metadata in %s", lang => {
    const rows = Array.from({ length: JOURNEY_BUCKETS }, (_, bucket) => journeyBucket(lang, bucket)).flat();
    expect(rows.map(r => r.h).sort()).toEqual([`/${lang}/person/first/`, `/${lang}/place/arabic/`, `/${lang}/object/fact/`].sort());
    const first = rows.find(r => r.h.includes("person/first"))!;
    expect(first.s).toBe("The first complete sentence.");
    expect(first.sg).toBe("en");
    expect(rows.find(r => r.h.includes("place/arabic"))).toMatchObject({ s: "هذه جملة كاملة.", sg: "ar" });
    expect(rows.find(r => r.h.includes("object/fact"))?.s).toBe("An existing complete fact.");
    expect(new Set(rows.map(r => r.h)).size).toBe(rows.length);
    for (const row of rows) expect(journeyBucket(lang, journeyHash(row.h.slice(lang.length + 2, -1)) % JOURNEY_BUCKETS)).toContainEqual(row);
  });
  it("rejects invalid bucket addresses without substituting another room", () => {
    for (const index of [-1, JOURNEY_BUCKETS, NaN, 1.5]) expect(journeyBucket("en", index)).toEqual([]);
  });
  it("has every control and status string in all seven languages", () => {
    for (const lang of ALL_LANGS) {
      expect(Object.keys(copy[lang]).sort()).toEqual(Object.keys(copy.ar).sort());
      for (const value of Object.values(copy[lang])) expect(value.trim().length).toBeGreaterThan(0);
      expect(copy[lang].chapter).toContain("{n}");
      expect(copy[lang].loaded).toContain("{n}");
    }
  });
});
