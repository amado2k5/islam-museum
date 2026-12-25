// The museum's door to egypt.islam.museum (founder's instruction, December 2026): one banner right below Ask islam.museum
// on the landing page, and an Egypt link in the header and the footer of every page. The museum of Egypt is a site of its
// own, built and deployed from its own repository. This guards the website's side: one address and one switch, nothing at
// all on any page while the switch is off, a banner that fetches nothing and is still for a reader who asks, and strings
// in seven languages that say that the museum they lead to is in English only.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const read = (path: string) => readFileSync(join(import.meta.dirname, "..", path), "utf8").replace(/\r\n/g, "\n");
const ENGLISH: Record<string, RegExp> = { ar: /بالإنجليزية فقط/, en: /in English only/, ur: /صرف انگریزی میں/, fr: /uniquement en anglais/, es: /solo en inglés/, tr: /yalnızca İngilizcedir/, id: /hanya tersedia dalam bahasa Inggris/ };
const FIRST: Record<string, RegExp> = { ar: /بالإنجليزية$/, en: /In English$/, ur: /انگریزی میں$/, fr: /En anglais$/, es: /En inglés$/, tr: /İngilizce$/, id: /Dalam bahasa Inggris$/ };
const AI: Record<string, RegExp> = { ar: /الذكاء الاصطناعي/, en: /AI models/, ur: /مصنوعی ذہانت/, fr: /IA/, es: /IA/, tr: /yapay zekâ/i, id: /AI/ };
const lib = read("site/src/lib/egypt.ts"), banner = read("site/src/components/EgyptFront.astro"), css = read("site/src/components/egypt-front.css");
const landing = read("site/src/components/Landing.astro"), layout = read("site/src/layouts/BaseLayout.astro"), footer = read("site/src/components/SiteFooter.astro");

// What each page holds when the switch is on. Each stands right against the entry before it, with no space or line between,
// so that an `off` switch leaves no byte behind, not even a blank.
const PLACES = {
  landing: { source: landing, before: "{ASK_IS_LIVE && <AskFront lang={lang} />}", link: "{EGYPT_IS_LIVE && <EgyptFront lang={lang} />}" },
  header: { source: layout, before: "{THEORY_IS_LIVE && <a class=\"chip programme-link\" href={theoryFor(lang)}>{T.nav.theory}</a>}", link: "{EGYPT_IS_LIVE && <a class=\"chip programme-link\" href={EGYPT}>{T.nav.egypt}</a>}" },
  footer: { source: footer, before: "{THEORY_IS_LIVE && <a href={theoryFor(lang)}>{T.nav.theory}</a>}", link: "{EGYPT_IS_LIVE && <a href={EGYPT}>{T.nav.egypt}</a>}" },
};

describe("the Egypt banner and links on the museum", () => {
  it("writes the address and the switch in one place", () => {
    expect(lib).toMatch(/^export const EGYPT = "https:\/\/egypt\.islam\.museum\/";$/m);
    expect(lib).toMatch(/^export const EGYPT_IS_LIVE = (true|false);$/m);
    for (const source of [landing, layout, footer, banner.replace(/^\/\/.*$/gm, "")]) expect(source).not.toMatch(/egypt\.islam\.museum/);
  });

  it("switched on: one banner right below Ask, one link after Theory in the header, and one in the footer", () => {
    for (const [name, { source, before, link }] of Object.entries(PLACES)) expect(source.split(before + link), name).toHaveLength(2);
  });

  it("switched off: nothing of it is left on any page", () => {
    // Take out what the switch guards, and the imports, which write nothing: no other word of it may remain.
    for (const [name, { source, link }] of Object.entries(PLACES)) {
      const rest = source.replace(link, "").replace(/^import (EgyptFront|\{ (EGYPT, )?EGYPT_IS_LIVE \}) from "[^"]+";$/gm, "");
      expect(rest, name).not.toMatch(/egypt/i);
    }
    // The page shell reads the link's label only, and the shared stylesheets know nothing of the banner.
    for (const sheet of ["global", "museum-ui", "museum-layout"]) expect(read(`site/src/styles/${sheet}.css`), sheet).not.toMatch(/\.egf/);
  });

  it("is one plain link that fetches nothing, with a drawing that is decoration, holds no writing and is never mirrored", () => {
    expect(banner.match(/<a\b/g)).toHaveLength(1);
    expect(banner).toContain('<a class="egf-box" href={EGYPT} hreflang="en" rel="noopener">');
    expect(banner).not.toMatch(/<img|<picture|<script|<image\b|url\(|<text\b|<tspan\b/);
    expect(banner).toMatch(/<svg class="egf-scene"[^>]*aria-hidden="true" focusable="false"/);
    expect(css).not.toMatch(/url\(|@import|https?:|animation|@keyframes|scaleX/);
    expect(css).toContain('[dir="rtl"] .egf-scene { transform: rotate(180deg); }');
    for (const c of [...banner.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(/\s+/))) if (!["ui", "display", "flip"].includes(c)) expect(c).toMatch(/^egf(-|$)/);
  });

  it("answers the keyboard as it answers the pointer, and keeps still when asked", () => {
    expect(css.match(/\.egf-box:hover/g)!.length).toBe(css.match(/\.egf-box:focus-visible/g)!.length - 1);
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
    expect(css).toMatch(/@media \(forced-colors: active\) \{ \.egf-box \{ border: 1px solid CanvasText; \}/);
  });

  it("says in all seven languages that the museum of Egypt is in English only and was made by AI, and claims no number", () => {
    for (const lang of Object.keys(ENGLISH)) {
      const dict = parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, string>>;
      const s = dict.egypt_front!;
      expect(Object.keys(s), lang).toEqual(["eyebrow", "title", "lede", "go", "note"]);
      expect(s.eyebrow, lang).toMatch(FIRST[lang]!); expect(s.note, lang).toMatch(ENGLISH[lang]!); expect(s.note, lang).toMatch(AI[lang]!);
      expect(s.note, lang).toContain("islam.museum");
      expect(Object.values(s).join(" "), lang).not.toMatch(/\p{Nd}/u);
      expect(dict.nav!.egypt!.length, lang).toBeGreaterThan(2);
    }
  });
});
