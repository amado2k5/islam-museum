// The museum's doors to the country museums (founder's instruction, 27 December 2026): a banner for each on the landing page,
// right below the museum of Egypt's, and a link to each in the "More" menu of the header and in the footer of every page. Each is a
// site of its own with a switch of its own in site/src/lib/sisters.ts. The museums are read from that file, so a new one needs
// its line there and its texts, and no change here.
//
// The banners are rendered here for real, by the build's own compiler, in all seven languages: with every switch off, with
// one on, with all on, and as the file has them. The switches are set in memory; the file is never changed.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";

const root = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const strings = Object.fromEntries(LANGS.map((lang) => [lang, parse(read(`i18n/${lang}.yaml`))])) as Record<string, any>;
const lib = read("site/src/lib/sisters.ts"), banner = read("site/src/components/SistersFront.astro"), css = read("site/src/components/sisters-front.css");
const landing = read("site/src/components/Landing.astro"), layout = read("site/src/layouts/BaseLayout.astro"), footer = read("site/src/components/SiteFooter.astro");
const LINES = [...lib.matchAll(/^  \{ slug: "([a-z-]+)", live: (true|false) \},$/gm)].map((m) => ({ slug: m[1]!, live: m[2] === "true" }));
const ALL = LINES.map((s) => s.slug), OPEN = LINES.filter((s) => s.live).map((s) => s.slug), ONE = [ALL[ALL.length - 1]!];

let server: any, container: any, Banner: any, sisters: { SISTERS: { slug: string; live: boolean }[] };
beforeAll(async () => {
  // Astro and its own Vite live in site/node_modules, not in the root's.
  const site = createRequire(join(root, "site", "package.json"));
  const load = (name: string) => import(pathToFileURL(site.resolve(name)).href);
  const { getViteConfig } = await load("astro/config");
  const { createServer } = await load("vite");
  const settings = { server: { middlewareMode: true, watch: null, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] } };
  server = await createServer(await getViteConfig(settings, { root: join(root, "site") })({ mode: "production", command: "serve" }));
  container = await (await server.ssrLoadModule("astro/container")).experimental_AstroContainer.create();
  sisters = await server.ssrLoadModule("/src/lib/sisters.ts");
  Banner = (await server.ssrLoadModule("/src/components/SistersFront.astro")).default;
}, 300_000);
afterAll(async () => { await server?.close(); });

async function render(lang: string, on: string[]): Promise<string> {
  for (const s of sisters.SISTERS) s.live = on.includes(s.slug);
  return container.renderToString(Banner, { props: { lang } });
}
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/[ \t\n]+/g, " ").trim();
/** The banners, in page order: the address, the title and the line of each. */
const doors = (html: string) => [...html.matchAll(/<a class="sis-box" href="([^"]+)" hreflang="en" rel="noopener"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], text(m[2]!.match(/<h2[\s\S]*?<\/h2>/)![0]), text(m[2]!.match(/<span class="sis-lede"[\s\S]*?<\/span>/)![0])]);
const expected = (lang: string, on: string[]) => on.map((slug) => [`https://${slug}.islam.museum/`, strings[lang].sisters_front[slug].title, strings[lang].sisters_front[slug].lede]);

describe("the banners of the country museums, rendered", () => {
  for (const lang of LANGS) it(`${lang}: nothing while every switch is off, else the open doors alone, in the order of the list`, async () => {
    expect(text(await render(lang, []))).toBe("");
    expect(await render(lang, [])).not.toMatch(/<section|<style|sis-/);
    for (const on of [ONE, ALL, OPEN]) {
      const html = await render(lang, on);
      expect(doors(html)).toEqual(expected(lang, on));
      expect(html.match(/<section\b/g)?.length ?? 0).toBe(on.length);
      expect(html.match(/<style\b/g)?.length ?? 0).toBe(on.length > 0 ? 1 : 0);
      expect(html).not.toMatch(/undefined|<img|<picture|<script|<image\b|<text\b|<tspan\b|url\(/);
    }
  });
});

describe("the country museums, in the source", () => {
  it("writes the addresses, the order and the switches in one place, one line for each museum", () => {
    expect(sisters.SISTERS.map((s) => s.slug)).toEqual(ALL);
    expect(ALL.length).toBeGreaterThan(0);
    expect(new Set(ALL).size).toBe(ALL.length);
    for (const source of [landing, layout, footer, banner]) for (const slug of ALL) expect(source).not.toContain(`${slug}.islam.museum`);
    expect(read("tools/deploy/shell-paths.list")).toContain("site/src/lib/sisters.ts");
  });

  it("stands right after Egypt's banner and Egypt's footer link, and in a group of its own, first in the header menu More", () => {
    expect(landing.split("{EGYPT_IS_LIVE && <EgyptFront lang={lang} />}<SistersFront lang={lang} />")).toHaveLength(2);
    expect(footer.split('{T.nav.egypt}</a>}{liveSisters().map((s) => <a href={sisterUrl(s.slug)} hreflang="en">{T.sisters_front[s.slug].title}</a>)}')).toHaveLength(2);
    expect(layout.split('{liveSisters().length > 0 && <><li class="dd-group" role="presentation"><span class="ui">{T.nav.sisters}</span></li>{liveSisters().map((s) => <li><a href={sisterUrl(s.slug)} hreflang="en"><span class="t">{T.sisters_front[s.slug].title}</span></a></li>)}<li class="dd-group" role="presentation"><span class="ui">{T.explore.groups.more}</span></li></>}')).toHaveLength(2);
  });

  it("fetches nothing, answers the keyboard as the pointer, keeps still when asked, and stays out of the shared styles", () => {
    expect(css).not.toMatch(/url\(|@import|https?:|animation|@keyframes/);
    expect(css).not.toMatch(/\b(?:margin|padding|border|inset)-(?:left|right)\b|text-align: (?:left|right)|[{;] *(?:left|right):/);
    expect(css.match(/\.sis-box:hover/g)!.length).toBe(css.match(/\.sis-box:focus-visible/g)!.length - 1);
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
    expect(banner).toContain('aria-hidden="true" focusable="false"');
    for (const sheet of ["global", "museum-ui", "museum-layout"]) expect(read(`site/src/styles/${sheet}.css`), sheet).not.toMatch(/\.sis\b/);
  });

  it("has the texts of every museum in all seven languages, says as Egypt's banner does what they are, and states no number", () => {
    for (const lang of LANGS) {
      const s = strings[lang].sisters_front;
      expect(Object.keys(s).sort(), lang).toEqual(["eyebrow", "go", "note", ...ALL].sort());
      expect([s.eyebrow, s.note], lang).toEqual([strings[lang].egypt_front.eyebrow, strings[lang].egypt_front.note]);
      for (const slug of ALL) {
        expect(Object.keys(s[slug]), `${lang} ${slug}`).toEqual(["title", "lede"]);
        expect(s[slug].lede.length, `${lang} ${slug}`).toBeGreaterThan(40);
      }
      expect(JSON.stringify(s), lang).not.toMatch(/\p{Nd}/u);
      expect(strings[lang].nav.sisters.length, lang).toBeGreaterThan(5);
    }
  });
});
