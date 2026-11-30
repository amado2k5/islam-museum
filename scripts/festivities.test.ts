import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FEST_LANGS, contentProblems, festRegistry, festivities, festivityApiData, onFrontPage, validateFestivity } from "./festivities.js";
import { p } from "./lib.js";

// The Festivities and Themes Browser (docs/site/festivities.md).
describe("festivities", () => {
  const all = festivities();

  it("loads every festivity and the browser's strings in all seven languages", () => {
    expect(all.length).toBeGreaterThan(0);
    const r = festRegistry();
    for (const l of FEST_LANGS) expect(Object.keys(r.ui[l]).sort()).toEqual(Object.keys(r.ui.en).sort());
  });

  it("each window contains its day, and each theme has its skin", () => {
    for (const f of all) {
      expect(f.window.start <= f.day && f.day <= f.window.end, f.slug).toBe(true);
      expect(existsSync(p("site", "public", "shell", "festivity", `${f.theme}.css`)), f.theme).toBe(true);
    }
  });

  it("every record a festivity names is in data/", () => {
    for (const f of all) {
      const ids = [f.record, ...(f.related ?? []), ...(f.books_museum ?? []), ...f.sources, ...(f.story_sources ?? [])].filter(Boolean) as string[];
      for (const id of ids) expect(existsSync(p("data", `${id}.yaml`)), id).toBe(true);
      for (const u of festRegistry().upcoming) if (u.record) expect(existsSync(p("data", `${u.record}.yaml`)), u.record).toBe(true);
    }
  });

  it("cites only sources the festivity lists", () => {
    for (const f of all) {
      const listed = new Set(f.sources);
      const cited = [...JSON.stringify(f).matchAll(/"source":"(source\/[^"]+)"/g)].map((m) => m[1]);
      expect(cited.length).toBeGreaterThan(0);
      for (const id of cited) expect(listed.has(id), id).toBe(true);
    }
  });

  it("refuses a festivity with a language missing", () => {
    const f = JSON.parse(JSON.stringify(all[0]));
    delete f.text.id;
    f.timeline[0].text.tr = "";
    const problems = validateFestivity(f, `${f.slug}.json`);
    expect(problems.some((m) => m.includes("text.id is missing"))).toBe(true);
    expect(problems.some((m) => m.includes("empty tr"))).toBe(true);
  });

  it("applies the content rules the site-wide checks do not reach in this folder", () => {
    expect(contentProblems(JSON.stringify({ t: { ar: "نص (بين قوسين)" } }), "x.json").some((m) => m.includes("U+2066"))).toBe(true);
    expect(contentProblems(JSON.stringify({ t: { ar: "نص \u2066(بين قوسين)\u2069" } }), "x.json")).toEqual([]);
    expect(contentProblems(JSON.stringify({ t: { en: "a statement by Hezbollah" } }), "x.json").some((m) => m.includes("blocked"))).toBe(true);
  });

  it("puts only live and scheduled festivities on the front page", () => {
    expect(onFrontPage().every((f) => f.status !== "archived")).toBe(true);
  });

  it("exports pages in seven languages for every festivity", () => {
    const api = festivityApiData();
    expect(api.items.length).toBe(all.length);
    for (const row of api.items) expect(Object.keys(row.pages).sort()).toEqual([...FEST_LANGS].sort());
  });

  it("the switch script and the pages agree on the config attribute", () => {
    const js = readFileSync(p("site", "public", "shell", "festivity.js"), "utf8");
    const front = readFileSync(p("site", "src", "components", "FestivityFront.astro"), "utf8");
    for (const attr of ["data-festivity-config", "data-fest-bar", "data-fest-ov", "data-fest-when", "data-fest-close"]) {
      expect(js.includes(attr), attr).toBe(true);
      expect(front.includes(attr), attr).toBe(true);
    }
    expect(js).toContain("60000");
  });
});
