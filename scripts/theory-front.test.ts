// The museum's door to the Theory of Islam (founder's instruction, 20 December 2026): a banner right below the school's on
// the landing page, and a Theory link in the header and the footer of every page. The theory is a site of its own, built and
// deployed from its own repository. This file guards the website's side: one switch and one address, a banner that fetches
// nothing and is still for a reader who asks, and strings in seven languages that say what the reader will find.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const read = (path: string) => readFileSync(join(import.meta.dirname, "..", path), "utf8").replace(/\r\n/g, "\n");
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const KEYS = ["eyebrow", "title", "lede", "go", "note"];
// The theory is up in all seven languages (21 December 2026), so no banner may still say that it is in English and Arabic only.
const NO_LONGER: Record<string, RegExp> = { ur: /انگریزی اور عربی/, fr: /anglais et en arabe/, es: /inglés y en árabe/, tr: /İngilizce ve Arapça/, id: /Inggris dan Arab/ };
const AI: Record<string, RegExp> = { ar: /الذكاء الاصطناعي/, en: /AI models/, ur: /مصنوعی ذہانت/, fr: /IA/, es: /IA/, tr: /yapay zekâ/, id: /AI/ };
const banner = read("site/src/components/TheoryFront.astro"), css = read("site/src/components/theory-front.css");
const landing = read("site/src/components/Landing.astro"), layout = read("site/src/layouts/BaseLayout.astro"), footer = read("site/src/components/SiteFooter.astro");

describe("the theory banner and links on the museum", () => {
  it("writes the address and the switch in one place", () => {
    const lib = read("site/src/lib/theory.ts");
    expect(lib).toContain('const THEORY = "https://theory.islam.museum/";');
    expect(lib).toContain("export const theoryFor = (lang: Lang) => `${THEORY}${lang}/`;");
    expect(lib).toMatch(/^export const THEORY_IS_LIVE = (true|false);$/m);
    for (const source of [landing, layout, footer]) expect(source).not.toMatch(/https:\/\/theory\.islam\.museum/);
  });

  it("stands right below the school banner, once", () => {
    expect(landing).toMatch(/\{SCHOOL_IS_LIVE && <SchoolFront lang=\{lang\} \/>\}\s*\{THEORY_IS_LIVE && <TheoryFront lang=\{lang\} \/>\}/);
    expect(landing.match(/<TheoryFront\b/g)).toHaveLength(1);
  });

  it("offers one plain Theory link in the header, after School, and one in the footer, in the reader's own language", () => {
    expect(layout).toMatch(/\{T\.nav\.school\}<\/a>\}\s*\{THEORY_IS_LIVE && <a class="chip programme-link" href=\{theoryFor\(lang\)\}>\{T\.nav\.theory\}<\/a>\}/);
    expect(footer).toContain("{THEORY_IS_LIVE && <a href={theoryFor(lang)}>{T.nav.theory}</a>}");
    for (const source of [layout, footer]) expect(source.match(/T\.nav\.theory\b/g)).toHaveLength(1);
    // The page shell reads the link's label only, never the banner's strings.
    expect(layout).not.toMatch(/T\.theory\b/);
  });

  it("is one link that fetches nothing, with a drawing that is decoration and holds no writing", () => {
    expect(banner.match(/<a\b/g)).toHaveLength(1);
    expect(banner).toContain('<a class="thf-box" href={theoryFor(lang)} rel="noopener">');
    expect(banner).not.toMatch(/<img|<picture|<script|<image\b|url\(|<text\b|<tspan\b/);
    expect(banner).toMatch(/<svg class="thf-scene"[^>]*aria-hidden="true" focusable="false"/);
    expect(css).not.toMatch(/url\(|@import|https?:|animation|@keyframes/);
    for (const c of [...banner.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(/\s+/))) if (!["ui", "display", "flip"].includes(c)) expect(c).toMatch(/^thf(-|$)/);
  });

  it("settles within half a second, answers the keyboard as it answers the pointer, and keeps still when asked", () => {
    for (const m of css.matchAll(/(?<![\w-])(\d*\.?\d+)s\b/g)) expect(Number(m[1])).toBeLessThanOrEqual(0.5);
    expect(css.match(/\.thf-box:hover/g)!.length).toBe(css.match(/\.thf-box:focus-visible/g)!.length - 1);
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
    expect(css).toMatch(/@media \(forced-colors: active\) \{ \.thf-box \{ border: 1px solid CanvasText; \}/);
    expect(css).toContain('[dir="rtl"] .thf-scene { transform: scaleX(-1); }');
  });

  it("says in all seven languages that it was made by AI and reviewed by no scholar, and nowhere that it is still untranslated", () => {
    for (const lang of LANGS) {
      const dict = parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, string>>;
      expect(Object.keys(dict.theory!).sort(), lang).toEqual([...KEYS].sort());
      if (NO_LONGER[lang]) expect(dict.theory!.lede, lang).not.toMatch(NO_LONGER[lang]!);
      expect(dict.theory!.note, lang).toMatch(AI[lang]!);
      expect(dict.theory!.note, lang).toContain("islam.museum");
      expect(dict.nav!.theory!.length, lang).toBeGreaterThan(3);
    }
    const en = (parse(read("i18n/en.yaml")) as Record<string, Record<string, string>>).theory!;
    expect(en.note).toMatch(/no scholar has reviewed it/);
    expect(en.note).toMatch(/does not judge whether the religion is true/);
    expect(Object.values(en).join(" ")).not.toMatch(/prove|first ever|unique|historic/i);
  });
});
