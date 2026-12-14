// The tajweed quiz (edu/tajweed-quiz.yaml, site/src/lib/tajweed-quiz.ts, /[lang]/tajwid/quiz/): every question points
// at a record that exists, carries four options and a valid answer index in Arabic, English and Urdu, and the
// interface strings carry the same keys in the three languages the education programme ships first. A question whose
// record is gone, or whose answer index points past its options, would render a quiz that marks a right answer wrong.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { parse } from "yaml";
import { loadTajweedQuiz, taughtBy } from "../site/src/lib/tajweed-quiz.ts";
import { byId } from "../site/src/lib/graph.ts";
import { tajwidItems } from "../site/src/lib/tajwid.ts";

const quiz = loadTajweedQuiz();
const LANGS = ["ar", "en", "ur"] as const;

describe("tajweed quiz: the questions", () => {
  it("asks at least five questions, with a pass mark among them", () => {
    expect(quiz.questions.length).toBeGreaterThanOrEqual(5);
    expect(quiz.pass).toBeGreaterThanOrEqual(Math.ceil(quiz.questions.length * 0.7));
    expect(quiz.pass).toBeLessThanOrEqual(quiz.questions.length);
  });

  it("gives every question four options, a valid answer, and text in Arabic, English and Urdu", () => {
    for (const q of quiz.questions) {
      expect(q.options.length, q.id).toBe(4);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(4);
      for (const l of LANGS) {
        expect(q.q[l]?.length, `${q.id}.q.${l}`).toBeGreaterThan(0);
        for (const [k, o] of q.options.entries()) expect(o[l]?.length, `${q.id}.option${k}.${l}`).toBeGreaterThan(0);
      }
    }
  });

  it("points every question at a record that is in the graph", () => {
    for (const q of quiz.questions) {
      const n = byId.get(q.teaches);
      expect(n, `${q.id} -> ${q.teaches}`).toBeTruthy();
      expect(n!.stub, `${q.id} -> ${q.teaches} is a stub`).not.toBe(true);
    }
    expect(new Set(taughtBy(quiz)).size).toBeGreaterThanOrEqual(5);
  });

  it("names a rule the Tajwid and Tilawah Browser itself carries, so the link lands on a page that teaches it", () => {
    const inBrowser = new Set(tajwidItems.map((i) => i.node.id));
    for (const id of taughtBy(quiz)) {
      expect(inBrowser.has(id), `${id} is not in the tajwid browser`).toBe(true);
      expect(byId.get(id)!.class, id).toBe("concept");
    }
  });
});

describe("tajweed quiz: the interface", () => {
  const i18n = (l: string) => parse(readFileSync(`i18n/${l}.yaml`, "utf8"));
  it("has the same tajwidquiz keys in Arabic, English and Urdu, every one non-empty", () => {
    const keys = Object.keys(i18n("ar").tajwidquiz).sort();
    expect(Object.keys(i18n("en").tajwidquiz).sort()).toEqual(keys);
    expect(Object.keys(i18n("ur").tajwidquiz).sort()).toEqual(keys);
    for (const l of LANGS) for (const k of keys) expect(typeof i18n(l).tajwidquiz[k] === "string" && i18n(l).tajwidquiz[k].length > 0, `${l} tajwidquiz.${k}`).toBe(true);
  });
  it("keeps the placeholders of the three languages in step", () => {
    const ph = (v: string) => [...v.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    const ar = i18n("ar").tajwidquiz, en = i18n("en").tajwidquiz, ur = i18n("ur").tajwidquiz;
    for (const k of Object.keys(ar)) {
      expect(ph(en[k]), `en tajwidquiz.${k}`).toEqual(ph(ar[k]));
      expect(ph(ur[k]), `ur tajwidquiz.${k}`).toEqual(ph(ar[k]));
    }
  });
  it("has a page at /[lang]/tajwid/quiz/ and a link to it from the browser", () => {
    expect(existsSync("site/src/pages/[lang]/tajwid/quiz.astro")).toBe(true);
    expect(existsSync("site/src/components/TajweedQuiz.astro")).toBe(true);
    expect(readFileSync("site/src/pages/[lang]/tajwid/[...page].astro", "utf8")).toContain("/tajwid/quiz/");
  });
});
