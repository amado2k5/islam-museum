// The Games landing page (site/src/pages/[lang]/games/) names the games by hand, because the site imports nothing
// from the games' workspace. This keeps that hand-written list, its strings in all seven languages, and the two menu
// links in step with the games' registry, and holds the page to the games' production host.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const root = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const everyGame = (JSON.parse(read("gaming/games/registry.json")) as { games: Array<{ id: string; status: string; listed?: boolean }> }).games;
// A game marked `listed: false` is still being made: it has an address of its own and the museum does not show it.
const registry = everyGame.filter((g) => g.listed !== false);
const page = read("site/src/pages/[lang]/games/index.astro");
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];

describe("the Games landing page", () => {
  it("lists every game of the registry that has a page, in the registry's order", () => {
    const listed = page.match(/const GAMES = \[([^\]]*)\]/)![1]!.split(",").map((s) => s.trim().replace(/"/g, ""));
    expect(listed).toEqual(registry.map((g) => g.id));
  });

  it("does not name a game the registry keeps unlisted", () => {
    for (const g of everyGame.filter((x) => x.listed === false)) {
      expect(page, g.id).not.toContain(g.id);
      expect(read("workers/games/src/route.js"), g.id).not.toContain(g.id);
    }
  });

  it("calls a game a prototype exactly while the registry does", () => {
    const released = new Set(JSON.parse(page.match(/const RELEASED = new Set<string>\((\[[^\]]*\])\)/)![1]!) as string[]);
    expect([...released].sort()).toEqual(registry.filter((g) => g.status === "released").map((g) => g.id).sort());
    for (const g of registry) expect(["prototype", "released"], g.id).toContain(g.status);
    expect(page).toContain("{G.prototype}");
  });

  it("links to the games' production host, and to no test address", () => {
    expect(page).toContain('const HOST = "https://games.islam.museum"');
    expect(page).not.toContain("uat-games");
  });

  it("has its strings, and each game's name and description, in all seven languages", () => {
    for (const lang of LANGS) {
      const T = parse(read(`i18n/${lang}.yaml`)) as { nav: Record<string, string>; games: Record<string, unknown> & { items: Record<string, { name?: string; blurb?: string }> } };
      expect(T.nav.games, `${lang}: nav.games`).toBeTruthy();
      for (const key of ["title", "lede", "list", "status_title", "status_body", "history", "needs", "play", "opens", "prototype"]) expect(T.games[key], `${lang}: games.${key}`).toBeTruthy();
      for (const g of registry) {
        expect(T.games.items[g.id]?.name, `${lang}: ${g.id} name`).toBeTruthy();
        expect(T.games.items[g.id]?.blurb, `${lang}: ${g.id} blurb`).toBeTruthy();
      }
    }
  });

  it("is once in the header and wired footer on inner and landing pages", () => {
    const layout = read("site/src/layouts/BaseLayout.astro");
    const footer = read("site/src/components/SiteFooter.astro");
    const landing = read("site/src/components/Landing.astro");
    const destination = /href=\{`\/\$\{lang\}\/games\/`\}/g;
    expect(layout.match(destination)).toHaveLength(1);
    expect(footer.match(destination)).toHaveLength(1);
    expect(layout).toContain('import SiteFooter from "../components/SiteFooter.astro";');
    expect(layout).toMatch(/<\/main>\s*<slot name="directory" \/>\s*\{!home && <SiteFooter\b/);
    expect(layout.match(/<SiteFooter\b/g)).toHaveLength(1);
    expect(layout).toContain('{!home && <SiteFooter {lang} {introPath} {introTitle} schoolLive={SCHOOL_LINKS_ARE_LIVE} />}');
    expect(landing).toContain('import SiteFooter from "./SiteFooter.astro";');
    expect(landing).toMatch(/<BaseLayout\b[^>]*\bhome>/);
    expect(landing.match(/<SiteFooter\b/g)).toHaveLength(1);
    expect(landing).toMatch(/<details id="museum-journey-resources"[^>]*>\s*<summary\b[^>]*>\{T\.footer\.about\} · \{T\.footer\.resources\}<\/summary>/);
    expect(landing).toMatch(/<\/SiteFooter>\s*<\/details>\s*<MuseumJourney\b/);
    expect(landing).toMatch(/<details id="museum-journey-resources" class="museum-resource-menu wrap">[\s\S]*<SiteFooter\b[^>]*schoolLive home>[\s\S]*<\/SiteFooter>\s*<\/details>/);
  });
  it("lists the same walkthrough films as the games themselves", () => {
    // Every YouTube film address, in order, from each side's table: the page may not drift from the games.
    const films = (text: string) => [...text.matchAll(/"?([a-z-]+)"?: \{ (?:en: "(https:[^"]+)")?,? ?(?:ar: "(https:[^"]+)")? \}/g)].map((m) => `${m[1]} ${m[2] ?? ""} ${m[3] ?? ""}`);
    const games = films(read("gaming/packages/platform/src/walkthrough.ts"));
    expect(games.length).toBeGreaterThan(0);
    expect(films(page)).toEqual(games);
  });
});
