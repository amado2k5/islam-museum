// The museum's doors to the museums of religions (founder's instruction, 27 December 2026): one banner with four equal
// buttons on the landing page, below the banners of the country museums, and a link to each in the "More" menu of the header
// and in the footer of every page. The switches are in site/src/lib/faiths.ts.
//
// The banner is rendered here for real, by the build's own compiler, in all seven languages: with every switch off, with one
// on, with all on, and as the file has them. The switches are set in memory; the file is never changed.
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
const lib = read("site/src/lib/faiths.ts"), banner = read("site/src/components/FaithsFront.astro"), css = read("site/src/components/faiths-front.css");
const landing = read("site/src/components/Landing.astro"), layout = read("site/src/layouts/BaseLayout.astro"), footer = read("site/src/components/SiteFooter.astro");
const LINES = [...lib.matchAll(/^  \{ slug: "([a-z-]+)", live: (true|false) \},$/gm)].map((m) => ({ slug: m[1]!, live: m[2] === "true" }));
const ALL = LINES.map((s) => s.slug), OPEN = LINES.filter((s) => s.live).map((s) => s.slug);

let server: any, container: any, Banner: any, faiths: { FAITHS: { slug: string; live: boolean }[] };
beforeAll(async () => {
  // Astro and its own Vite live in site/node_modules, not in the root's.
  const site = createRequire(join(root, "site", "package.json"));
  const load = (name: string) => import(pathToFileURL(site.resolve(name)).href);
  const { getViteConfig } = await load("astro/config");
  const { createServer } = await load("vite");
  const settings = { server: { middlewareMode: true, watch: null, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] } };
  server = await createServer(await getViteConfig(settings, { root: join(root, "site") })({ mode: "production", command: "serve" }));
  container = await (await server.ssrLoadModule("astro/container")).experimental_AstroContainer.create();
  faiths = await server.ssrLoadModule("/src/lib/faiths.ts");
  Banner = (await server.ssrLoadModule("/src/components/FaithsFront.astro")).default;
}, 300_000);
afterAll(async () => { await server?.close(); });

async function render(lang: string, on: string[]): Promise<string> {
  for (const s of faiths.FAITHS) s.live = on.includes(s.slug);
  return container.renderToString(Banner, { props: { lang } });
}
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/[ \t\n]+/g, " ").trim();
const buttons = (html: string) => [...html.matchAll(/<a class="fai-go" href="([^"]+)" hreflang="en" rel="noopener"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], text(m[2]!)]);

describe("the banner of the museums of religions, rendered", () => {
  for (const lang of LANGS) it(`${lang}: nothing while every switch is off, else one banner with a button for each open door`, async () => {
    expect(await render(lang, [])).not.toMatch(/<section|<style|fai-/);
    for (const on of [["judaism"], ALL, OPEN]) {
      const html = await render(lang, on);
      expect(buttons(html)).toEqual(on.map((slug) => [`https://${slug}.islam.museum/`, strings[lang].faiths_front.names[slug]]));
      expect(html.match(/<section\b/g)?.length ?? 0).toBe(on.length > 0 ? 1 : 0);
      expect(html).not.toMatch(/undefined|<img|<picture|<script|<image\b|<text\b|<tspan\b|url\(/);
    }
  });
});

describe("the museums of religions, in the source", () => {
  it("writes the four addresses and switches in one place, by the alphabet of their English names", () => {
    expect(ALL).toEqual(["buddhism", "christianity", "hinduism", "judaism"]);
    for (const source of [landing, layout, footer, banner]) for (const slug of ALL) expect(source).not.toContain(`${slug}.islam.museum`);
    expect(read("tools/deploy/shell-paths.list")).toContain("site/src/lib/faiths.ts");
  });

  it("stands below the banners of the country museums, after their footer links, and in a group of its own in the header menu More", () => {
    expect(landing.split("<SistersFront lang={lang} /><FaithsFront lang={lang} />")).toHaveLength(2);
    expect(footer.split('{T.sisters_front[s.slug].title}</a>)}{liveFaiths().map((f) => <a href={faithUrl(f.slug)} hreflang="en">{T.faiths_front.names[f.slug]}</a>)}')).toHaveLength(2);
    expect(layout.split('<span class="ui">{T.nav.faiths}</span></li>{liveFaiths().map((f) => <li><a href={faithUrl(f.slug)} hreflang="en"><span class="t">{T.faiths_front.names[f.slug]}</span></a></li>)}')).toHaveLength(2);
  });

  it("fetches nothing, answers the keyboard as the pointer, keeps still when asked, and gives every button the same look", () => {
    expect(css).not.toMatch(/url\(|@import|https?:|animation|@keyframes/);
    expect(css).not.toMatch(/\b(?:margin|padding|border|inset)-(?:left|right)\b|text-align: (?:left|right)|[{;] *(?:left|right):/);
    expect(css.match(/\.fai-go:hover/g)!.length).toBe(css.match(/\.fai-go:focus-visible/g)!.length - 1);
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
    expect(css).not.toMatch(/nth-|buddhism|christianity|hinduism|judaism/);
    expect(banner).toContain('aria-hidden="true" focusable="false"');
    for (const sheet of ["global", "museum-ui", "museum-layout"]) expect(read(`site/src/styles/${sheet}.css`), sheet).not.toMatch(/\.fai\b/);
  });

  it("has its texts in all seven languages, says as the other banners do what the museums are, and states no number in digits", () => {
    for (const lang of LANGS) {
      const s = strings[lang].faiths_front;
      expect(Object.keys(s), lang).toEqual(["eyebrow", "title", "lede", "label", "note", "names"]);
      expect(Object.keys(s.names), lang).toEqual(ALL);
      expect(s.eyebrow, lang).toBe(strings[lang].sisters_front.eyebrow);
      expect(JSON.stringify(s), lang).not.toMatch(/\p{Nd}/u);
      expect(strings[lang].nav.faiths.length, lang).toBeGreaterThan(5);
    }
  });
});
