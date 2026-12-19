// The museum's door to its open-learning programme (founder's instructions, 9 December 2026): a banner on the landing
// page, right below the arcade of doors, "learn as a university student", with a picture of the university and of
// students behind the words, which takes the visitor to university.islam.museum.
//
// The programme itself is built, tested and deployed apart from the website (the university/ workspace and its own
// workflows), on a host of its own. This file guards the website's side: the banner is on the seven landing pages
// only, it is switched by one constant, it fetches nothing, it says in seven languages that the programme grants no
// degree, and the website imports nothing from the programme's workspace.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const root = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const KEYS = ["eyebrow", "title", "lede", "go", "note"];

describe("the university banner on the landing page", () => {
  it("keeps the banner on Landing and limits the programme host to approved files", () => {
    const bannerFiles: string[] = [];
    const hostFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(astro|ts|svelte|js|mjs)$/.test(entry)) {
          const file = path.slice(root.length + 1).replace(/\\/g, "/");
          const source = read(file);
          if (/UniversityFront|university-front\.css/.test(source)) bannerFiles.push(file);
          if (/university\.islam\.museum/.test(source)) hostFiles.push(file);
        }
      }
    };
    walk(join(root, "site/src"));
    const landing = ["site/src/components/Landing.astro", "site/src/components/UniversityFront.astro"];
    expect(bannerFiles.sort()).toEqual(landing);
    // The shell names the host for one purpose: to send the museum's appearance with a link to it, in the
    // fragment only (founder's request, 19 December 2026; scripts/museum-shell.test.ts holds what it may do).
    expect(hostFiles.sort()).toEqual([...landing, "site/src/components/SiteFooter.astro", "site/src/layouts/BaseLayout.astro", "site/src/shell/shell.js"].sort());
  });

  it("keeps one localized programme link in the shared header and wired footer", () => {
    const layout = read("site/src/layouts/BaseLayout.astro");
    const footer = read("site/src/components/SiteFooter.astro");
    const landing = read("site/src/components/Landing.astro");
    // One per shared navigation surface; the footer pair retains School's live guard (school-front.test.ts).
    for (const source of [layout, footer]) {
      expect(source.match(/university\.islam\.museum/g)).toHaveLength(1);
      expect(source).toMatch(/<a\b[^>]*href=\{`https:\/\/university\.islam\.museum\/\$\{lang\}\/`\}[^>]*>\s*\{T\.nav\.university\}\s*<\/a>/);
    }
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

  it("remains in the learning scene after the viewpoints, behind its release switch", () => {
    const landing = read("site/src/components/Landing.astro").replace(/\r\n/g, "\n");
    expect(landing).toContain('import UniversityFront from "./UniversityFront.astro";');
    // The website is deployed apart from the programme: the landing page offers the door only when the switch says the
    // programme is open, never to a holding page.
    expect(landing).toMatch(/^const UNIVERSITY_IS_LIVE = (true|false);$/m);
    const learning = landing.match(/<MuseumScene\b[^>]*id="museum-learning"[^>]*>([\s\S]*?)<\/MuseumScene>/);
    expect(learning).not.toBeNull();
    expect(learning![1]).toContain('{UNIVERSITY_IS_LIVE && <UniversityFront lang={lang} />}');
    expect(landing.indexOf('<ViewpointArcade lang={lang} />')).toBeLessThan(landing.indexOf(learning![0]));
    expect(landing.match(/<UniversityFront\b/g)).toHaveLength(1);
  });

  it("in UAT it leads to the programme's UAT host, and the site Worker never serves the programme's folder", () => {
    const wrangler = read("workers/site/wrangler.production.toml");
    expect(wrangler).toMatch(/^HOST_REWRITES = "[^"]*\buniversity\.islam\.museum=uat-university\.islam\.museum\b[^"]*"$/m);
    for (const list of wrangler.matchAll(/^run_worker_first = \[(.*)\]$/gm)) expect(list[1]).not.toMatch(/"\/university/);
    expect(read("workers/site/src/route.js").match(/export const R2_DATA_DIRS = \[([^\]]*)\]/)![1]).not.toMatch(/"university"/);
    expect(read("workers/r2-sync/batch/publish.mjs")).not.toMatch(/"university\//);
    // The programme's own host and its publisher touch only university/ in the bucket.
    expect(read("workers/university/src/route.js")).toContain('export const PREFIX = "university/";');
    expect(read("workers/university/wrangler.production.toml")).toMatch(/^routes = \[\{ pattern = "university\.islam\.museum", custom_domain = true \}\]$/m);
  });

  it("is one plain link to the programme's own host, in the visitor's language, and fetches nothing", () => {
    const banner = read("site/src/components/UniversityFront.astro");
    expect(banner).toContain('const HOST = "https://university.islam.museum"');
    expect(banner).toContain("href={`${HOST}/${lang}/`}");
    // The only address in the component is the host: the picture is drawn in the page, so nothing is fetched and the
    // page's content policy needs no new source.
    expect(banner.match(/https?:\/\/[^\s"'`)]+/g)).toEqual(["https://university.islam.museum"]);
    // (url(#…) is a gradient of the drawing itself, defined in the same <svg>.)
    expect(banner).not.toMatch(/<img|<picture|<script|url\((?!#)/);
    expect(read("site/src/components/university-front.css")).not.toMatch(/url\((?!#)|@import|https?:/);
    // Usable without a script, and the drawing is decoration for a reader who cannot see it.
    expect(banner).toMatch(/<a class="unf-box" href=/);
    expect(banner).toMatch(/<svg class="unf-scene"[^>]*aria-hidden="true"/);
  });

  it("moves only for a reader who has not asked for stillness", () => {
    const css = read("site/src/components/university-front.css");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
  });

  it("has its five strings in all seven languages, and says it grants no degree", () => {
    for (const lang of LANGS) {
      const block = (parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, unknown>>).university;
      expect(block, `i18n/${lang}.yaml has no university block`).toBeTruthy();
      expect(Object.keys(block!).sort(), lang).toEqual([...KEYS].sort());
      for (const key of KEYS) expect(typeof block![key] === "string" && (block![key] as string).trim().length > 3, `${lang}.university.${key}`).toBe(true);
      expect(block!.note as string, lang).toContain("islam.museum");
    }
    const en = (parse(read("i18n/en.yaml")) as Record<string, Record<string, string>>).university!;
    expect(en.title).toBe("Learn as a university student");
    expect(en.note).toMatch(/grants no degree/);
    // While the courses are unreviewed drafts the banner says so, in every language (founder, 9 December 2026: the
    // banner is switched on before any course is reviewed, so it must not read as a finished programme).
    expect(en.note).toMatch(/AI-written drafts that no qualified reviewer has checked yet/);
    // Fifth review (R5-13): no promise the programme cannot yet keep (retention, entry to an institution), and the
    // lede says the programme is planned. The title and the switch stay the founder's.
    expect(en.lede).toMatch(/^A planned five-year programme/);
    expect(en.go).toBe("See the programme");
    expect(`${en.lede} ${en.go}`).not.toMatch(/stays with you|Enter the university/);
    for (const lang of LANGS) expect((parse(read(`i18n/${lang}.yaml`)) as any).university.note.split(/[.。۔]\s/).length, lang).toBeGreaterThanOrEqual(3);
  });

  it("is on the landing pages only: no file that every page carries names it", () => {
    const shell = read("tools/deploy/shell-paths.list");
    expect(shell).not.toMatch(/UniversityFront|university-front|Landing\.astro/);
    // The styles are written into the landing page by the component, not added to the sheet every page inlines.
    for (const file of readdirSync(join(root, "site/src/styles"))) {
      if (statSync(join(root, "site/src/styles", file)).isFile()) expect(readFileSync(join(root, "site/src/styles", file), "utf8"), file).not.toMatch(/\.unf-/);
    }
  });

  it("the website imports nothing from the programme's workspace", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        if (entry === "node_modules" || entry === "dist" || entry.startsWith(".")) continue;
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(astro|ts|tsx|js|mjs|svelte|json)$/.test(entry) && /(from\s+|import\(\s*|require\(\s*)["'][^"']*\/university\//.test(readFileSync(path, "utf8"))) offenders.push(path.slice(root.length + 1));
      }
    };
    for (const dir of ["site/src", "workers/site", "workers/r2-sync"]) if (existsSync(join(root, dir))) walk(join(root, dir));
    expect(offenders).toEqual([]);
    for (const file of ["package.json", "site/package.json", "site/astro.config.mjs"]) expect(read(file), file).not.toMatch(/["'/]university\//);
  });
});
