// The museum's door to future.islam.museum (founder's instruction, 30 December 2026): one banner on the landing page, right
// below the doors. That museum is a site of its own, built and deployed from its own repository. This guards the website's
// side: one address and one switch, one banner in one place, a picture this site serves itself and loads late, no motion for
// a reader who asks for none, the reader's own language carried along, and strings that say that the pictures are by AI.
import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const path = (file: string) => join(import.meta.dirname, "..", file);
const read = (file: string) => readFileSync(path(file), "utf8").replace(/\r\n/g, "\n");
const SEVEN: Record<string, RegExp> = { ar: /بسبع لغات/, en: /in seven languages/, ur: /سات زبانوں میں/, fr: /en sept langues/, es: /en siete idiomas/, tr: /yedi dildedir/, id: /dalam tujuh bahasa/ };
const AI: Record<string, RegExp> = { ar: /الذكاء الاصطناعي/, en: /AI image tools/, ur: /مصنوعی ذہانت/, fr: /IA/, es: /IA/, tr: /yapay zekâ/i, id: /AI/ };
const lib = read("site/src/lib/future-museum.ts"), banner = read("site/src/components/FutureMuseumFront.astro"), css = read("site/src/components/future-museum-front.css");
const landing = read("site/src/components/Landing.astro");

describe("the future museum's banner on the landing page", () => {
  it("writes the address and the switch in one place", () => {
    expect(lib).toMatch(/^export const FUTURE_MUSEUM = "https:\/\/future\.islam\.museum\/";$/m);
    expect(lib).toMatch(/^export const FUTURE_MUSEUM_IS_LIVE = (true|false);$/m);
    for (const source of [landing, banner.replace(/^\/\/.*$/gm, "")]) expect(source).not.toMatch(/future\.islam\.museum/);
  });

  it("stands once, behind its switch, between the doors and the first scene after them", () => {
    expect(landing.match(/<FutureMuseumFront\b/g)).toHaveLength(1);
    expect(landing).toMatch(/id="museum-directory">\n\s*(?:\{VIEW_MUSEUM_IS_LIVE && .*\}\n\s*)?\{FUTURE_MUSEUM_IS_LIVE && <div class="wrap"><FutureMuseumFront lang=\{lang\} \/><\/div>\}\n\s*<div class="wrap"><ThreeDMuseumFront lang=\{lang\} \/><\/div>\n\s*<MuseumScene \{lang\} id="museum-discovery"/);
  });

  it("is one plain link with one decorative picture that this site serves, loads late and never mirrors", () => {
    expect(banner.match(/<a\b/g)).toHaveLength(1);
    expect(banner).toContain('<a class="fmf-box" href={`${FUTURE_MUSEUM}?lang=${lang}`} hreflang={lang} rel="noopener">');
    expect(banner.match(/<img\b/g)).toHaveLength(1);
    expect(banner).toMatch(/<img class="fmf-scene"[^>]* width="1600" height="897" alt="" loading="lazy" decoding="async" \/>/);
    expect(banner).not.toMatch(/<script|https?:/);
    expect(css).not.toMatch(/url\(|@import|https?:|animation|@keyframes|scaleX|rotate\(/);
    for (const [width, limit] of [[800, 80], [1600, 220]] as const) expect(statSync(path(`site/public/media/future-museum/floating-city-${width}.webp`)).size).toBeLessThan(limit * 1024);
    for (const sheet of ["global", "museum-ui", "museum-layout"]) expect(read(`site/src/styles/${sheet}.css`), sheet).not.toMatch(/\.fmf/);
  });

  it("answers the keyboard as it answers the pointer, and keeps still when asked", () => {
    expect(css.match(/\.fmf-box:hover/g)!.length).toBe(css.match(/\.fmf-box:focus-visible/g)!.length - 1);
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
    expect(css).toMatch(/@media \(forced-colors: active\) \{ \.fmf-box \{ border: 1px solid CanvasText; \}/);
  });

  it("says in all seven languages that the site is in seven languages and its pictures are made with AI, and claims no number", () => {
    for (const lang of Object.keys(SEVEN)) {
      const s = (parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, string>>).future_museum_front!;
      expect(Object.keys(s), lang).toEqual(["eyebrow", "title", "lede", "go", "note"]);
      expect(s.note, lang).toMatch(SEVEN[lang]!); expect(s.note, lang).toMatch(AI[lang]!); expect(s.note, lang).toContain("islam.museum");
      expect(Object.values(s).join(" "), lang).not.toMatch(/\p{Nd}/u);
    }
  });
});
