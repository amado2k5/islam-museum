// The museum's door to ask.islam.museum (founder's instruction, 21 December 2026): one banner right below the theory's on
// the landing page. This guards the website's side: one address, one switch, a banner that fetches nothing and is still
// for a reader who asks, and strings in seven languages that say what the reader will find.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const read = (path: string) => readFileSync(join(import.meta.dirname, "..", path), "utf8").replace(/\r\n/g, "\n");
const ENGLISH: Record<string, RegExp> = { ar: /بالإنجليزية/, en: /in English/i, ur: /انگریزی/, fr: /anglais/, es: /inglés/, tr: /İngilizce/, id: /Inggris/ };
const AI: Record<string, RegExp> = { ar: /الذكاء الاصطناعي/, en: /help of AI/, ur: /مصنوعی ذہانت/, fr: /IA/, es: /IA/, tr: /yapay zekâ/, id: /AI/ };
const banner = read("site/src/components/AskFront.astro"), css = read("site/src/components/ask-front.css"), landing = read("site/src/components/Landing.astro");

describe("the Ask banner on the landing page", () => {
  it("writes the address and the switch in one place, and stands right below the theory banner", () => {
    expect(read("site/src/lib/ask.ts")).toMatch(/^export const ASK_IS_LIVE = (true|false);$/m);
    expect(landing + banner.replace(/^\/\/.*$/gm, "")).not.toMatch(/ask\.islam\.museum/);
    expect(landing).toMatch(/\{THEORY_IS_LIVE && <TheoryFront lang=\{lang\} \/>\}\s*\{ASK_IS_LIVE && <AskFront lang=\{lang\} \/>\}/);
  });
  it("is one link that fetches nothing, and keeps still when asked", () => {
    expect(banner.match(/<a\b/g)).toHaveLength(1);
    expect(banner).not.toMatch(/<img|<script|<image\b|url\(|<text\b/);
    expect(css).not.toMatch(/url\(|@import|https?:|@keyframes|thf/);
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
  });
  it("says in all seven languages that it answers in English, how the pages were made, and that no ruling is given", () => {
    for (const lang of Object.keys(ENGLISH)) {
      const s = (parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, string>>).ask_front!;
      expect(Object.keys(s).sort(), lang).toEqual(["eyebrow", "go", "lede", "note", "title"]);
      expect(s.lede, lang).toMatch(ENGLISH[lang]!); expect(s.note, lang).toMatch(ENGLISH[lang]!); expect(s.note, lang).toMatch(AI[lang]!);
      expect(s.title, lang).toContain("islam.museum");
    }
  });
  it("leads to the UAT host in UAT", () => { expect(read("workers/site/wrangler.production.toml")).toMatch(/^HOST_REWRITES = "[^"]*\bask\.islam\.museum=uat-ask\.islam\.museum\b/m); });
});
