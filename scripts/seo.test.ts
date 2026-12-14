// SEO meta-description helper tests.
import { describe, expect, it } from "vitest";
import { truncateDesc } from "../site/src/lib/meta";

describe("truncateDesc", () => {
  it("returns short text unchanged", () => {
    expect(truncateDesc("نص قصير")).toBe("نص قصير");
  });
  it("returns empty string for nullish input", () => {
    expect(truncateDesc(null)).toBe("");
    expect(truncateDesc(undefined)).toBe("");
    expect(truncateDesc("")).toBe("");
  });
  it("cuts at an Arabic sentence ender under the cap", () => {
    const long = "هذه هي الجملة الأولى الكاملة التي تتجاوز الأربعين حرفاً بسهولة. " + "كلام إضافي ".repeat(30);
    const out = truncateDesc(long);
    expect(out.length).toBeLessThanOrEqual(156);
    expect(out.endsWith(".")).toBe(true);
    expect(out).not.toContain("كلام إضافي ".repeat(5).trim());
  });
  it("falls back to a word boundary with an ellipsis", () => {
    const long = "كلمة ".repeat(60);
    const out = truncateDesc(long);
    expect(out.length).toBeLessThanOrEqual(156);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/ $/);
  });
  it("collapses whitespace", () => {
    expect(truncateDesc("  نص   فيه\nمسافات  ")).toBe("نص فيه مسافات");
  });
  it("keeps latin sentence enders too", () => {
    const long = "First sentence here with enough words to pass the minimum! " + "More words ".repeat(30);
    const out = truncateDesc(long);
    expect(out).toBe("First sentence here with enough words to pass the minimum!");
  });
});

import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { GATE_TOPICS, INTRO, TOPICS, linksToIntro } from "../site/src/lib/islam-guide";
import { QUESTIONS } from "../site/src/lib/viewpoint-depth";
import { ALL_LANGS } from "../site/src/lib/i18n";

it("keeps the Curious door and its follow-up questions distinct and localized", () => {
  const topics = TOPICS.flat();
  expect(new Set(topics).size).toBe(topics.length);
  expect(topics.every(linksToIntro)).toBe(true);
  const featured = [INTRO, ...GATE_TOPICS, ...QUESTIONS.curious.map(slug => "question/" + slug)];
  expect(new Set(featured).size).toBe(featured.length);
  for (const id of new Set([...topics, ...featured])) {
    const item = parse(readFileSync("data/" + id + ".yaml", "utf8"));
    for (const lang of ALL_LANGS) {
      expect(item.label[lang], id + " " + lang).toBeTruthy();
      if (featured.includes(id)) expect(item.summary[lang], id + " " + lang).toBeTruthy();
    }
  }
});
