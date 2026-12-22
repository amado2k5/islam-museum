// The museum's door to its open school (founder's brief for school.islam.museum, December 2026, and Section 21 of the
// school's plan): a second banner on the landing page, right below the university's, "Explore Islam at school", and a
// School link beside the University link in the header and the footer of every page.
//
// The school itself is built, tested and deployed apart from the website (the school/ workspace and its own
// workflows), on a host of its own. This file guards the website's side: the banner and the links each stand behind
// one switch, so no page offers a door to an address that is not there; the banner fetches nothing and moves only for
// a reader who has not asked for stillness; its strings exist in seven languages and say the courses are in English;
// and the website imports nothing from the school's workspace.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const root = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const KEYS = ["eyebrow", "title", "lede", "go", "note"];
// How each language names English, to check that every lede says which language the courses are in.
const ENGLISH: Record<string, RegExp> = { ar: /الإنجليزية/, en: /English/, ur: /انگریزی/, fr: /anglais/, es: /inglés/, tr: /İngilizce/, id: /Inggris/ };

describe("the school banner and links on the museum", () => {
  it("keeps the banner on Landing and limits the school's host to approved files", () => {
    const bannerFiles: string[] = [];
    const hostFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(astro|ts|svelte|js|mjs)$/.test(entry)) {
          const file = path.slice(root.length + 1).replace(/\\/g, "/");
          const source = read(file);
          if (/SchoolFront|school-front\.css/.test(source)) bannerFiles.push(file);
          if (/school\.islam\.museum/.test(source)) hostFiles.push(file);
        }
      }
    };
    walk(join(root, "site/src"));
    const landing = ["site/src/components/Landing.astro", "site/src/components/SchoolFront.astro"];
    expect(bannerFiles.sort()).toEqual(landing);
    // The shell names the host for one purpose: to send the museum's appearance with a link to it, in the
    // fragment only (founder's request, 19 December 2026; scripts/museum-shell.test.ts holds what it may do).
    expect(hostFiles.sort()).toEqual([...landing, "site/src/components/SiteFooter.astro", "site/src/layouts/BaseLayout.astro", "site/src/shell/shell.js"].sort());
  });

  it("stands right below the university banner, behind one switch", () => {
    const landing = read("site/src/components/Landing.astro").replace(/\r\n/g, "\n");
    expect(landing).toContain('import SchoolFront from "./SchoolFront.astro";');
    // The website is deployed apart from the school: the landing page offers the door only when the switch says the
    // school is open.
    expect(landing).toMatch(/^const SCHOOL_IS_LIVE = (true|false);$/m);
    const learning = landing.match(/<MuseumScene\b[^>]*id="museum-learning"[^>]*>([\s\S]*?)<\/MuseumScene>/);
    expect(learning).not.toBeNull();
    expect(learning![1]).toMatch(/\{UNIVERSITY_IS_LIVE && <UniversityFront lang=\{lang\} \/>\}\s*\{SCHOOL_IS_LIVE && <SchoolFront lang=\{lang\} \/>\}/);
    expect(landing.indexOf('<TodayCards lang={lang} />')).toBeGreaterThan(landing.indexOf(learning![0]));
    // Nothing else renders it.
    expect(landing.match(/<SchoolFront\b/g)).toHaveLength(1);
  });

  it("offers University then School in the header and preserves the guarded footer pair, each once", () => {
    const layout = read("site/src/layouts/BaseLayout.astro").replace(/\r\n/g, "\n");
    const footer = read("site/src/components/SiteFooter.astro");
    const landing = read("site/src/components/Landing.astro");
    expect(layout).toMatch(/^const SCHOOL_LINKS_ARE_LIVE = (true|false);$/m);
    // The requested header order is University then School, immediately adjacent; School keeps its live switch.
    expect(layout).toMatch(/^ *<a class="chip programme-link" href=\{`https:\/\/university\.islam\.museum\/\$\{lang\}\/`\}>\{T\.nav\.university\}<\/a>\{SCHOOL_LINKS_ARE_LIVE && <a class="chip programme-link" href="https:\/\/school\.islam\.museum\/">\{T\.nav\.school\}<\/a>\}$/m);
    expect(layout.match(/school\.islam\.museum/g)).toHaveLength(1);
    // The extracted footer retains the complete, guarded pair and defaults to closed until its caller opts in.
    expect(footer).toContain('const Container = home ? "nav" : "footer";');
    expect(footer).toContain('<Container class={home ? "museum-resource-directory" : "site foot"} id="museum-footer"');
    expect(footer).toMatch(/const \{[^}]*schoolLive = false[^}]*\} = Astro\.props;/);
    expect(footer).toContain("const SCHOOL_LINKS_ARE_LIVE = schoolLive;");
    expect(footer).toContain('{SCHOOL_LINKS_ARE_LIVE && <><a href="https://school.islam.museum/">{T.nav.school}</a><a href={`https://university.islam.museum/${lang}/`}>{T.nav.university}</a></>}');
    expect(footer.match(/school\.islam\.museum/g)).toHaveLength(1);
    for (const source of [layout, footer]) {
      for (const line of source.split("\n").filter((l) => /school\.islam\.museum/.test(l))) expect(line).toContain("SCHOOL_LINKS_ARE_LIVE &&");
      // Same-tab plain links: no new window, tracking parameter, script or language handoff.
      for (const link of source.match(/<a\b[^>]*school\.islam\.museum[^>]*>/g) ?? []) expect(link).not.toMatch(/target=|\?|utm_|onclick|ping=/);
    }
    // A correct but unused component would not preserve navigation. Check both real composition paths and avoid
    // a duplicate footer on the homepage: BaseLayout renders it only on inner pages, Landing owns the directory.
    expect(layout).toContain('import SiteFooter from "../components/SiteFooter.astro";');
    expect(layout).toMatch(/<\/main>\s*<slot name="directory" \/>\s*\{!home && <SiteFooter\b/);
    expect(layout.match(/<SiteFooter\b/g)).toHaveLength(1);
    expect(layout).toContain('{!home && <SiteFooter {lang} {introPath} {introTitle} schoolLive={SCHOOL_LINKS_ARE_LIVE} />}');
    expect(landing).toContain('import SiteFooter from "./SiteFooter.astro";');
    expect(landing).toMatch(/<BaseLayout\b[^>]*\bhome>/);
    expect(landing.match(/<SiteFooter\b/g)).toHaveLength(1);
    expect(landing).toMatch(/<details id="museum-journey-resources"[^>]*>\s*<summary\b[^>]*>\{T\.footer\.about\} · \{T\.footer\.resources\}<\/summary>/);
    expect(landing).toMatch(/<\/SiteFooter>\s*<\/details>\s*<MuseumJourney\b/);
    expect(landing).toMatch(/<details id="museum-journey-resources" class="museum-resource-menu wrap">[\s\S]*<SiteFooter \{lang\} introPath=\{viewpointPath\(lang, "curious"\)\} introTitle=\{labelOf\(intro, lang\)\} schoolLive home>[\s\S]*<\/SiteFooter>\s*<\/details>/);
  });

  it("is one plain link to the school's own host, with no language in the address, and fetches nothing", () => {
    const banner = read("site/src/components/SchoolFront.astro");
    expect(banner).toContain('const HOST = "https://school.islam.museum"');
    // The school chooses its menu language from the visitor's own browser and never inherits the museum's, so the
    // museum's link carries no language and no parameter.
    expect(banner).toContain("href={`${HOST}/`}");
    expect(banner).not.toMatch(/\$\{HOST\}\/\$\{lang\}|[?&]ui=|[?&]lang=/);
    // The only address in the component is the host: the picture is drawn in the page, so nothing is fetched and the
    // page's content policy needs no new source.
    expect(banner.match(/https?:\/\/[^\s"'`)]+/g)).toEqual(["https://school.islam.museum"]);
    // (url(#…) is a gradient of the drawing itself, defined in the same <svg>.)
    expect(banner).not.toMatch(/<img|<picture|<script|<image\b|url\((?!#)/);
    expect(read("site/src/components/school-front.css")).not.toMatch(/url\((?!#)|@import|https?:/);
    // Usable without a script, and the drawing is decoration for a reader who cannot see it.
    expect(banner).toMatch(/<a class="scf-box" href=/);
    expect(banner).toMatch(/<svg class="scf-scene"[^>]*aria-hidden="true"/);
    expect(banner.match(/<a\b/g)).toHaveLength(1);
    expect(banner).toMatch(/<h2 id="scf-t" class="scf-title display">\{S\.title\}<\/h2>/);
  });

  it("draws with its own names and writes nothing in the picture", () => {
    const banner = read("site/src/components/SchoolFront.astro");
    const svg = banner.slice(banner.indexOf("<svg"), banner.indexOf("</svg>"));
    // Scoped identifiers: two banners share the landing page, so every id here starts with scf- and every reference
    // points at an id defined here.
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]!);
    expect(ids.length).toBeGreaterThan(5);
    for (const id of ids) expect(id).toMatch(/^scf-/);
    expect(new Set(ids).size).toBe(ids.length);
    for (const ref of [...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map((m) => m[1] ?? m[2]!)) expect(ids, `#${ref} is not defined in the drawing`).toContain(ref);
    const classes = [...banner.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(/\s+/));
    for (const c of classes.filter((c) => !["ui", "display", "flip"].includes(c))) expect(c).toMatch(/^scf(-|$)/);
    // No lettering to mirror in the right-to-left languages, and no sacred text as decoration.
    expect(svg).not.toMatch(/<text\b|<tspan\b|<textPath\b/);
    // The university banner's names are not reused.
    expect(banner).not.toMatch(/\bunf-/);
    expect(read("site/src/components/school-front.css")).not.toMatch(/\.unf\b|\.unf-/);
  });

  it("answers the pointer once, settles within half a second, and is still for a reader who asks", () => {
    const css = read("site/src/components/school-front.css");
    // Nothing loops.
    expect(css).not.toMatch(/animation|@keyframes|infinite/);
    // Every transition ends within half a second of the pointer arriving (duration plus any delay).
    const times = [...css.matchAll(/(?<![\w-])(\d*\.?\d+)s\b/g)].map((m) => Number(m[1]));
    expect(times.length).toBeGreaterThan(5);
    for (const t of times) expect(t).toBeLessThanOrEqual(0.5);
    const delays = [...css.matchAll(/transition-delay:\s*(\d*\.?\d+)s/g)].map((m) => Number(m[1]));
    const tile = Number(css.match(/\.scf-t1, \.scf-t2, \.scf-t3 \{[^}]*transition: fill (\d*\.?\d+)s/)![1]);
    for (const d of delays) expect(d + tile).toBeLessThanOrEqual(0.5);
    // The same answer under the keyboard's focus as under the pointer.
    expect(css.match(/\.scf-box:hover/g)!.length).toBe(css.match(/\.scf-box:focus-visible/g)!.length - 1);
    expect(css).toContain(".scf-box:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }");
    // Stillness, asked for in the system or with the museum's own switch.
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain('html[data-motion="reduce"]');
    // High contrast keeps the border and the link; print leaves the banner out.
    expect(css).toMatch(/@media \(forced-colors: active\) \{ \.scf-box \{ border: 1px solid CanvasText; \}/);
    expect(css).toContain("@media print { .scf { display: none; } }");
    // Mirrored for right-to-left reading, with the words left as they are.
    expect(css).toContain('[dir="rtl"] .scf-scene { transform: scaleX(-1); }');
    // The words never move when the banner answers: nothing that takes part in layout changes under the pointer.
    for (const rule of css.match(/\.scf-box:hover[^{]*\{[^}]*\}/g) ?? []) expect(rule).not.toMatch(/\b(width|height|padding|margin|font-size|gap|inset|top|bottom)\s*:/);
  });

  it("has its five strings and its link label in all seven languages, and says the courses are in English", () => {
    for (const lang of LANGS) {
      const dict = parse(read(`i18n/${lang}.yaml`)) as Record<string, Record<string, unknown>>;
      const block = dict.school;
      expect(block, `i18n/${lang}.yaml has no school block`).toBeTruthy();
      expect(Object.keys(block!).sort(), lang).toEqual([...KEYS].sort());
      for (const key of KEYS) expect(typeof block![key] === "string" && (block![key] as string).trim().length > 3, `${lang}.school.${key}`).toBe(true);
      expect(block!.note as string, lang).toContain("islam.museum");
      // A visitor reading the museum in another language is told, before the link, that the courses are in English.
      expect(block!.lede as string, `${lang}.school.lede`).toMatch(ENGLISH[lang]!);
      expect(block!.note as string, `${lang}.school.note`).toMatch(ENGLISH[lang]!);
      // The School link has a label of its own, different from the University's.
      const nav = dict.nav as Record<string, string>;
      expect(typeof nav.school === "string" && nav.school.trim().length > 2, `${lang}.nav.school`).toBe(true);
      expect(nav.school, lang).not.toBe(nav.university);
      expect(block!.title, lang).not.toBe((dict.university as Record<string, string>).title);
    }
    const en = (parse(read("i18n/en.yaml")) as Record<string, Record<string, string>>).school!;
    expect(en.title).toBe("Explore Islam at school");
    expect(en.go).toBe("Explore the school");
    // The lede names the five subjects and no grade, so it stays true as grades are added; the note says which
    // grades there are on the day it was written.
    expect(en.lede).toMatch(/Islamic Studies, Qur'an, Hadith, Islamic History and Arabic\. The courses are in English\.$/);
    expect(en.note).toMatch(/Courses for Grades \d+ to \d+, in English/);
    // The note says what the school is not, and promises nothing it cannot keep: it says the courses are written by
    // AI and that no teacher or scholar has checked them; no approval, accreditation or review is claimed, and
    // there is no audio to promise.
    expect(en.note).toMatch(/written by AI and checked by no teacher or scholar/);
    expect(en.note).toMatch(/awards no certificate or school credit and asks for no account/);
    expect(`${en.eyebrow} ${en.title} ${en.lede} ${en.go} ${en.note}`).not.toMatch(/accredit|approved|certified|reviewed by|endorsed|listen|official/i);
  });

  it("is on the landing pages only: no file that every page carries names it", () => {
    const shell = read("tools/deploy/shell-paths.list");
    expect(shell).not.toMatch(/SchoolFront|school-front|Landing\.astro/);
    // The styles are written into the landing page by the component, not added to the sheet every page inlines.
    for (const file of readdirSync(join(root, "site/src/styles"))) {
      if (statSync(join(root, "site/src/styles", file)).isFile()) expect(readFileSync(join(root, "site/src/styles", file), "utf8"), file).not.toMatch(/\.scf-/);
    }
    // The layout every page carries reads one label of the school's (nav.school) and none of the banner's strings.
    expect(read("site/src/layouts/BaseLayout.astro")).not.toMatch(/T\.school\b|ui\(lang\)\.school/);
  });

  it("in UAT the links lead to the school's UAT host, and the site Worker never serves the school's folder", () => {
    const wrangler = read("workers/site/wrangler.production.toml");
    expect(wrangler).toMatch(/^HOST_REWRITES = "[^"]*\bschool\.islam\.museum=uat-school\.islam\.museum\b[^"]*"$/m);
    // The university's pair is still there, and the school's does not shadow it.
    expect(wrangler).toMatch(/^HOST_REWRITES = "[^"]*\buniversity\.islam\.museum=uat-university\.islam\.museum\b[^"]*"$/m);
    for (const list of wrangler.matchAll(/^run_worker_first = \[(.*)\]$/gm)) expect(list[1]).not.toMatch(/"\/school/);
    expect(read("workers/site/src/route.js").match(/export const R2_DATA_DIRS = \[([^\]]*)\]/)![1]).not.toMatch(/"school"/);
    expect(read("workers/r2-sync/batch/publish.mjs")).not.toMatch(/"school\//);
  });

  it("isolates school-only changes and checks the school's explicit shared page-tool dependency", () => {
    // The website's test and build workflows skip a change that touches only the school.
    for (const file of ["validate.yml", "build.yml"]) {
      const wf = parse(read(`.github/workflows/${file}`)) as { on: Record<string, { "paths-ignore"?: string[] }> };
      const trigger = file === "validate.yml" ? wf.on.pull_request! : wf.on.push!;
      for (const path of ["school/**", "workers/school/**", ".github/workflows/school-*.yml"]) expect(trigger["paths-ignore"], `${file} ${path}`).toContain(path);
    }
    // No other website workflow names the school's folders.
    for (const file of readdirSync(join(root, ".github/workflows"))) {
      // Ask islam.museum is not the website: its build reads the school's lessons to answer from them, and deploys nothing of the school's.
      if (file.startsWith("school-") || file === "ask-build.yml" || file === "validate.yml" || file === "build.yml") continue;
      expect(read(`.github/workflows/${file}`), file).not.toMatch(/(^|[\s"'\/])school\/|workers\/school|school-(ci|build|deploy)/m);
    }
    // The shared page utilities are bundled in the school. Keep this one exact
    // dependency in both trigger lists; unrelated shared paths remain excluded.
    for (const [file, event] of [["school-ci.yml", "pull_request"], ["school-build.yml", "push"]] as const) {
      const wf = parse(read(`.github/workflows/${file}`)) as { on: Record<string, { paths?: string[] }> };
      const paths = wf.on[event]!.paths!;
      expect(paths.length, file).toBeGreaterThan(0);
      expect(paths, file).toContain("shared/page-tools/**");
      for (const path of paths) {
        if (path === "shared/page-tools/**") continue;
        expect(path, `${file} ${path}`).toMatch(/^!?(school\/|workers\/school\/|\.github\/workflows\/school-)/);
      }
    }
    // Publishing is started by hand, by the founder: no deploy workflow of the school's starts on a push, a pull
    // request, a schedule or another workflow's end.
    for (const file of ["school-deploy.yml", "school-deploy-uat.yml", "school-deploy-env.yml"]) {
      const wf = parse(read(`.github/workflows/${file}`)) as { on: Record<string, unknown> };
      const events = Object.keys(wf.on);
      expect(events, file).toEqual(file === "school-deploy-env.yml" ? ["workflow_call"] : ["workflow_dispatch"]);
    }
  });

  it("the website imports nothing from the school's workspace, and its tests leave the school's alone", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        if (entry === "node_modules" || entry === "dist" || entry.startsWith(".")) continue;
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(astro|ts|tsx|js|mjs|svelte|json)$/.test(entry) && /(from\s+|import\(\s*|require\(\s*)["'][^"']*\/school\//.test(readFileSync(path, "utf8"))) offenders.push(path.slice(root.length + 1));
      }
    };
    for (const dir of ["site/src", "workers/site", "workers/r2-sync"]) if (existsSync(join(root, dir))) walk(join(root, dir));
    expect(offenders).toEqual([]);
    for (const file of ["package.json", "site/package.json", "site/astro.config.mjs"]) expect(read(file), file).not.toMatch(/["'/]school\//);
    // The school's tests run with node:test and Playwright in its own workflow; the museum's vitest skips the folder.
    expect(read("vitest.config.ts")).toMatch(/exclude: \[[^\]]*"school\/\*\*"[^\]]*\]/);
  });
});
