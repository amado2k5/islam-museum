import { describe, expect, it } from "vitest";
// @ts-expect-error: a plain module of the build tools, without types
import { applyNames, checkNames, nameEntries } from "../tools/lib/names.mjs";

/** The smallest curriculum the names code can walk. */
function tiny() {
  return {
    programme: {
      title: { en: "Open Islamic Education", ar: "التعليم الإسلامي المفتوح" },
      disclaimer: { en: "It grants no degree." },
      strands: [{ id: "arabic", title: { en: "Arabic language", ar: "اللغة العربية" } }],
      years: [{ n: 1, title: { en: "Foundations", ar: "الأسس" }, milestone: { en: "Year 1 record" }, can_do: { en: "Read voweled Arabic." } }],
      semesters: [{ n: 1, title: { en: "Orientation" } }],
      bridge: [],
    },
    tracks: [{ id: "fiqh-usul", title: { en: "Fiqh and usul" }, becomes: { en: "A reader of legal texts" }, culminating: { en: "A study" }, boundary: { en: "Not a mufti." } }],
    fiqhStrands: [],
    domains: [{ id: "law", title: { en: "Law" }, scope: { en: "Schools and their methods." } }],
    labs: [{ id: "logic-lab", title: { en: "Logic lab" }, summary: { en: "Build a syllogism." }, limits: { en: "For study only." } }],
    courses: new Map([["ISL101", { code: "ISL101", hasSpec: true, title: { en: "Islamic literacy", ar: "الثقافة الإسلامية" }, short: { en: "The words and the map." } }]]),
  };
}

describe("names in the other interface languages", () => {
  it("lists every name once, with a stable key", () => {
    const keys = nameEntries(tiny()).map(([k]: [string]) => k);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("year.1.can_do");
    expect(keys).toContain("track.fiqh-usul.boundary");
    expect(keys).toContain("course.ISL101.short");
  });

  it("fills a missing language and never overwrites one the curriculum already has", () => {
    const cur = tiny();
    applyNames(cur, { ar: { "programme.title": "عنوان آخر", "programme.disclaimer": "لا يمنح شهادة." }, fr: { "strand.arabic.title": "Langue arabe" } });
    expect(cur.programme.title.ar).toBe("التعليم الإسلامي المفتوح");
    expect((cur.programme.disclaimer as Record<string, string>).ar).toBe("لا يمنح شهادة.");
    expect((cur.programme.strands[0].title as Record<string, string>).fr).toBe("Langue arabe");
  });

  it("counts what each language has", () => {
    const cur = tiny(), names = { fr: { "strand.arabic.title": "Langue arabe", "lab.logic-lab.title": "Atelier de logique" } };
    applyNames(cur, names);
    const r = checkNames(cur, names);
    expect(r.errors).toEqual([]);
    expect(r.counts.fr.have).toBe(2);
    expect(r.counts.ar.have).toBe(4);
  });

  it("rejects an unknown key, a typed honorific, a dash, a link and the word university", () => {
    const cur = tiny();
    const names = { fr: { "strand.nowhere.title": "Rien", "domain.law.title": "Droit — écoles", "lab.logic-lab.summary": "Voir https://example.org", "programme.disclaimer": "Cette université ne délivre aucun diplôme." }, tr: { "domain.law.scope": "Ebu Hanife (r.a.) ve mezhepler." } };
    applyNames(cur, names);
    const all = checkNames(cur, names).errors.join("\n");
    expect(all).toMatch(/strand\.nowhere\.title: no such name/);
    expect(all).toMatch(/domain\.law\.title: no em or en dashes/);
    expect(all).toMatch(/lab\.logic-lab\.summary: no links/);
    expect(all).toMatch(/programme\.disclaimer: the English text does not say "university"/);
    expect(all).toMatch(/domain\.law\.scope: contains a typed honorific/);
  });

  it("asks for isolated parentheses around Arabic script, and accepts them once isolated", () => {
    const bare = { ar: { "lab.logic-lab.limits": "للدراسة فقط (لا للفتوى)." } };
    const cur1 = tiny(); applyNames(cur1, bare);
    expect(checkNames(cur1, bare).errors.join("\n")).toMatch(/parenthesis around Arabic script/);
    const wrapped = { ar: { "lab.logic-lab.limits": "للدراسة فقط ⁦(لا للفتوى)⁩." } };
    const cur2 = tiny(); applyNames(cur2, wrapped);
    expect(checkNames(cur2, wrapped).errors).toEqual([]);
  });
});
