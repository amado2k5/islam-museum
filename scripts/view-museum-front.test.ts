// The museum's door to view.islam.museum (founder's instruction, 2 January 2027): one banner on the landing page, right below
// the doors and above the banner of the future museum, and a link in the top bar, the menu Explore and the footer. That site is built and deployed from its own repository. This guards
// the website's side: one address and one switch, one place, a still picture and a film this site serves itself, a film that
// is requested only when someone comes to the banner and never by a reader who asks for stillness, and honest strings.
import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const path = (file: string) => join(import.meta.dirname, "..", file);
const read = (file: string) => readFileSync(path(file), "utf8").replace(/\r\n/g, "\n");
const SEVEN: Record<string, RegExp> = { ar: /بسبع لغات/, en: /in seven languages/, ur: /سات زبانوں میں/, fr: /en sept langues/, es: /en siete idiomas/, tr: /yedi dil/, id: /dalam tujuh bahasa/ };
const AI: Record<string, RegExp> = { ar: /الذكاء الاصطناعي/, en: /AI tools/, ur: /مصنوعی ذہانت/, fr: /IA/, es: /IA/, tr: /yapay zekâ/i, id: /AI/ };
const lib = read("site/src/lib/view-museum.ts"), banner = read("site/src/components/ViewMuseumFront.astro"), css = read("site/src/components/view-museum-front.css");
const layout = read("site/src/layouts/BaseLayout.astro"), footer = read("site/src/components/SiteFooter.astro");
const landing = read("site/src/components/Landing.astro"), script = read("site/public/shell/view-front.js");

describe("the Islam View banner on the landing page", () => {
  it("writes the address and the switch in one place", () => {
    expect(lib).toMatch(/^export const VIEW_MUSEUM = "https:\/\/view\.islam\.museum\/";$/m);
    expect(lib).toContain('export const viewFor = (lang: string) => `${VIEW_MUSEUM}${lang}/`;');
    expect(lib).toMatch(/^export const VIEW_MUSEUM_IS_LIVE = (true|false);$/m);
    for (const source of [landing, layout, footer, banner.replace(/^\/\/.*$/gm, "")]) expect(source).not.toMatch(/view\.islam\.museum/);
  });

  it("stands once, behind its switch, right below the doors and above the future museum", () => {
    expect(landing.match(/<ViewMuseumFront\b/g)).toHaveLength(1);
    expect(landing).toMatch(/id="museum-directory">\n\s*\{VIEW_MUSEUM_IS_LIVE && <div class="wrap"><ViewMuseumFront lang=\{lang\} \/><\/div>\}\n\s*\{FUTURE_MUSEUM_IS_LIVE &&/);
  });

  it("has a button beside Egypt in the top bar, a line in the menu Explore and a link in the footer, behind the same switch", () => {
    expect(layout.split('{T.nav.egypt}</a>}{VIEW_MUSEUM_IS_LIVE && <a class="chip programme-link" href={viewFor(lang)}>{T.nav.view}</a>}')).toHaveLength(2);
    expect(layout.split('{VIEW_MUSEUM_IS_LIVE && <li><a href={viewFor(lang)}><span class="t">{T.nav.view}</span></a></li>}')).toHaveLength(2);
    expect(footer.split("{VIEW_MUSEUM_IS_LIVE && <a href={viewFor(lang)}>{T.nav.view}</a>}")).toHaveLength(2);
    expect(read("tools/deploy/shell-paths.list")).toContain("site/src/lib/view-museum.ts");
  });

  it("is one plain link with a decorative still picture and film that this site serves", () => {
    expect(banner.match(/<a\b/g)).toHaveLength(1);
    expect(banner).toContain('<a class="vmf-box" href={viewFor(lang)} hreflang={lang} rel="noopener">');
    expect(banner).toMatch(/<img [^>]* width="1600" height="900" alt="" loading="lazy" decoding="async" \/>/);
    expect(banner).toContain('<span class="vmf-scene" aria-hidden="true">');
    expect(banner.replace(/^\/\/.*$/gm, "")).not.toMatch(/https?:/);
    expect(css).not.toMatch(/url\(|@import|https?:|@keyframes|scaleX/);
    const size = (file: string) => statSync(path(`site/public/media/view-museum/${file}`)).size / 1024;
    expect(size("stained-glass-800.webp")).toBeLessThan(80);
    expect(size("stained-glass-1600.webp")).toBeLessThan(220);
    expect(size("look-around-1280.mp4")).toBeLessThan(2600);
    for (const sheet of ["global", "museum-ui", "museum-layout"]) expect(read(`site/src/styles/${sheet}.css`), sheet).not.toMatch(/\.vmf/);
  });

  it("asks for the film only when someone comes to the banner", () => {
    expect(banner).toMatch(/<video data-src="\/media\/view-museum\/look-around-1280\.mp4" [^>]*muted loop playsinline preload="none"[^>]*tabindex="-1">/);
    expect(banner).not.toMatch(/<video[^>]* (src|autoplay)\b/);
    expect(script).toMatch(/addEventListener\("pointerenter"/);
    expect(script).toMatch(/addEventListener\("focus"/);
  });

  it("keeps still when asked, by the system, by the site's own switch or to save data", () => {
    for (const ask of ["prefers-reduced-motion: reduce", 'site.motion === "reduce"', 'site.effects === "reduced"', "saveData", '"Escape"'])expect(script).toContain(ask);
    for (const ask of ["prefers-reduced-motion: reduce", 'html[data-motion="reduce"]', "forced-colors: active"]) expect(css).toContain(ask);
  });

  it("says in all seven languages that the site is in seven languages and made with AI, and claims no number", () => {
    for (const lang of Object.keys(SEVEN)) {
      const s = (parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, string>>).view_museum_front!;
      expect((parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, string>>).nav!.view!.length, lang).toBeGreaterThan(5);
      expect(Object.keys(s), lang).toEqual(["eyebrow", "title", "lede", "go", "note"]);
      expect(s.note, lang).toMatch(SEVEN[lang]!); expect(s.note, lang).toMatch(AI[lang]!); expect(s.note, lang).toContain("islam.museum");
      expect(Object.values(s).join(" "), lang).not.toMatch(/\p{Nd}/u);
    }
  });
});
