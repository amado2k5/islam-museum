#!/usr/bin/env node
// Builds the school's public tree from its records.
//   node src/build.mjs --target preview    every record that passes the checks; draft band; noindex
//   node src/build.mjs --target release    the public edition: approved by named people (D10), or released on its AI review (D20)
//   node src/build.mjs --target fixture    preview plus the fictional expansion fixtures (tests)
// The same inputs always give the same bytes: no clock, no random values, sorted lists.
import { rmSync, readFileSync, copyFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { build as esbuild } from "esbuild";
import { SCHOOL, sha256, nameHash, walk, writeFile, exists, stableJson } from "./lib/util.mjs";
import { loadSite, LOCALES, RTL } from "./lib/load.mjs";
import { checkSite, flatten } from "./lib/schema.mjs";
import { makeUi } from "./lib/ui.mjs";
import { makeRoutes } from "./lib/routes.mjs";
import { checkRelease, reviewedLocales } from "./lib/release.mjs";
import { arrangeSite } from "./lib/arrange.mjs";
import { robots, sitemaps, llms, webManifest, podcastFeed } from "./lib/discovery.mjs";
import { searchIndex, ALIASES } from "./lib/search.mjs";
import { expandHtml, qualifyTokens, translitText } from "./lib/words.mjs";
import { limitsOf } from "./lib/grades.mjs";
import { isRasterName, webpSize } from "./lib/pictures.mjs";
import { emblem, LOCALE_NAMES, HOST } from "./lib/render/shell.mjs";
import * as P from "./lib/render/pages.mjs";
import { assertPageToolLabels } from "../../shared/page-tools/check.mjs";

// The font families the stylesheet bundles (src/styles/fonts.css). Each ships with the text of its licence.
const FONT_FAMILIES = ["atkinson-hyperlegible-next", "noto-naskh-arabic", "noto-nastaliq-urdu", "amiri-quran"];

export const SCHEMA_VERSION = 1;
const TARGETS = ["preview", "release", "fixture"];

export async function buildSite(opts = {}) {
  const target = opts.target ?? "preview";
  if (!TARGETS.includes(target)) throw new Error(`Unknown target "${target}". Use one of: ${TARGETS.join(", ")}`);
  const root = opts.root ?? SCHOOL;
  if (opts.pageToolLocales !== undefined && (!opts.partial || resolve(root) === resolve(SCHOOL)))
    throw new Error("A reduced page-tools language set is only for an explicit partial fixture root");
  const out = opts.out ?? join(SCHOOL, "dist", target);
  const log = opts.quiet ? () => {} : (m) => console.log(m);

  // 1. Load and check. Any error stops the build before a byte is written.
  const site = loadSite({ root, fixtures: target === "fixture" });
  // CLI builds always require all seven. Only explicit fixture callers declare a smaller language set.
  assertPageToolLabels(site.i18n, { locales: opts.pageToolLocales ?? LOCALES });
  // "Partial" lets an unfinished course build as a preview while it is being written.
  const partial = opts.partial ?? process.env.SCHOOL_PARTIAL === "1";
  const report = checkSite(site, { partial });
  if (report.errors.length) return { ok: false, stage: "check", errors: report.errors, warnings: report.warnings };

  // 2. The release gate. A preview needs no approvals and says so on every page. A release needs either the
  //    named approvals (D10) or, under the founder's decision D20, a signed-off AI review of every course; under
  //    the second, every page says that no teacher or scholar has reviewed the lessons.
  const gate = checkRelease(site);
  if (target === "release" && !gate.ok) return { ok: false, stage: "release-gate", errors: gate.missing, warnings: report.warnings };
  // Records are hashed as written (above). From here on, lists are in their fixed display order.
  arrangeSite(site);
  const vocabularyWords = qualifyTokens(site);

  rmSync(out, { recursive: true, force: true });
  const emitted = new Map();
  const fail = (errors) => { rmSync(out, { recursive: true, force: true }); return { ok: false, stage: "check", errors, warnings: report.warnings }; };
  const emit = (file, data) => { if (emitted.has(file)) throw new Error(`Two outputs claim ${file}`); emitted.set(file, true); writeFile(join(out, file), data); };

  const ui = makeUi(site.i18n);
  // The browser is not sent the messages only a school with several courses shows.
  // Nor the messages of young learners' pages and of pictures, until a course or a picture needs them.
  const shipped = (flat) => Object.fromEntries(Object.entries(flat).filter(([k]) => (many || !k.startsWith("many.")) && (hasWords || !k.startsWith("vocab.")) && (hasYoung || !k.startsWith("young.")) && (hasPictures || !k.startsWith("pic."))));
  const routes = makeRoutes(site);
  // Courses are shown by grade number (10 after 9, never after 1), and within a grade in the catalogue's order.
  const gradeNumber = (c) => site.catalog.grades.find((g) => g.id === c.grade)?.number ?? 0;
  const publicCourses = site.courses.filter((c) => !c.fixture).sort((a, b) => gradeNumber(a) - gradeNumber(b));
  const courses = target === "fixture" ? site.courses : publicCourses;
  const primary = publicCourses[0] ?? courses[0];
  if (!primary) return { ok: false, stage: "check", errors: ["content/catalog.yaml lists no course"], warnings: [] };
  // Fixture courses never change what the school's own pages do: only released courses are counted.
  const listed = publicCourses.length ? publicCourses : courses;
  const many = publicCourses.length > 1;
  // Only a school with a vocabulary or a verse pointed at is sent their messages and styles.
  const hasWords = courses.some((c) => c.vocabulary || JSON.stringify([c.lessonRecords, c.unitRecords]).includes('"type":"verse"'));
  // The same for a course of Grades 1 to 5 (its pages carry a band and their own stylesheet) and for pictures
  // beside options or made with an AI image tool (decision D44): a school without them is sent nothing new.
  const hasYoung = courses.some((c) => limitsOf(site, c).band);
  const hasPictures = site.assets.assets.some((a) => a?.kind !== "audio" && isRasterName(a?.file)) || courses.some((c) => JSON.stringify([c.lessonRecords, c.unitRecords, c.bridges ?? null, c.exhibition ?? null]).includes('"picture":'));
  const hasAdults = listed.some((c) => c.adults);
  // The edition of the school as a whole (school-wide pages, offline pack, build record): the newest of its courses'.
  const edition = listed.map((c) => c.edition).sort().pop();
  // A review copy of one course (tools/review-pdf.mjs): the Sources page covers that course's sources only.
  const sourcesFor = opts.sourcesFor ?? null;
  if (sourcesFor && (target === "release" || !listed.some((c) => c.id === sourcesFor))) return { ok: false, stage: "check", errors: [`sourcesFor: "${sourcesFor}" is not a course of this preview`], warnings: [] };

  // 3. Data files the browser scripts read: interface dictionaries, search index, course outline.
  const hashed = (name, ext, data) => { const file = `assets/${name}.${nameHash(sha256(data))}.${ext}`; emit(file, data); return `/${file}`; };
  const en = shipped(flatten(site.i18n.en));
  const dicts = {};
  // A menu language no native speaker has approved is labelled as such, or left out of a release
  // when the policy says "withhold". English is always offered.
  const reviewed = reviewedLocales(site);
  const withhold = target === "release" && site.policy?.interface_languages?.unreviewed === "withhold";
  const offered = LOCALES.filter((l) => l === "en" || (Object.keys(flatten(site.i18n[l] ?? {})).length && (!withhold || reviewed.includes(l))));
  for (const loc of offered.filter((l) => l !== "en")) {
    const flat = shipped(flatten(site.i18n[loc] ?? {}));
    if (Object.keys(flat).length) dicts[loc] = hashed(`i18n.${loc}`, "json", stableJson(flat));
  }
  const outline = {
    edition,
    courses: courses.map((c) => ({
      id: c.id, t: c.title, u: routes.course(c), ...(many ? { s: c.short, p: routes.coursePractice(c) } : {}),
      units: P.unitsOf(c).map((u) => ({ id: u.id, n: u.number, t: u.title, u: routes.unit(c, u), checks: [u.checks.a.id, u.checks.b.id] })),
      lessons: P.allLessons(c).map((l) => ({ id: l.id, n: l.number, t: l.title, q: l.question, u: routes.lesson(c, l), unit: l.unit, o: l.outcome.id, r: l.recall.map((r) => r.id) })),
    })),
  };
  const svgCache = new Map(), pictureCache = new Map();
  /** @type {Record<string, any>} */
  const ctx = {
    site, target, ...ui, course: primary, primary, edition, listed, many, hasAdults,
    // True while any course, unit or lesson of the public courses is not approved by named people: a release then carries a notice.
    unreviewed: publicCourses.some((c) => [c, ...c.unitRecords, ...c.lessonRecords].some((r) => r.review?.status !== "approved")),
    locales: offered,
    url: (name, ...a) => routes[name](...a),
    asset: (id) => site.assets.assets.find((a) => a.id === id),
    svg(id, { optional = false } = {}) {
      if (svgCache.has(id)) return svgCache.get(id);
      const a = ctx.asset(id); const file = a?.file ? join(root, "assets", "art", a.file) : null;
      if (!file || !exists(file)) { if (optional) return ""; throw new Error(`Picture "${id}" has no file in assets/art/`); }
      const svg = readFileSync(file, "utf8").replace(/<\?xml[^>]*\?>\s*/, "").replace(/<!--[\s\S]*?-->\s*/g, "").trim();
      if (/<script|\son[a-z]+=|<foreignObject|href="(?!#)/i.test(svg)) throw new Error(`Picture "${id}" contains a script, an event handler or an outside link`);
      if (/\sstyle=|<style/i.test(svg)) throw new Error(`Picture "${id}" uses inline styles, which the site's content policy blocks. Use presentation attributes and classes`);
      svgCache.set(id, svg); return svg;
    },
    /**
     * A WebP picture of the register as the page shows it: its address and its real width and height, or null
     * when the picture is a drawing (SVG) or is not registered. The file is written once, under assets/art/ and
     * named by its content, so the host keeps it for a year and the offline pack carries it.
     */
    picture(id) {
      if (pictureCache.has(id)) return pictureCache.get(id);
      const a = ctx.asset(id);
      let pic = null;
      if (a?.file && a.kind !== "audio" && isRasterName(a.file)) {
        const src = join(root, "assets", "art", a.file);
        if (!exists(src)) throw new Error(`Picture "${id}" has no file in assets/art/`);
        const data = readFileSync(src), size = webpSize(data);
        if (!size) throw new Error(`Picture "${id}" is not a WebP file`);
        const file = `assets/art/${a.file.replace(/\.webp$/i, "")}.${nameHash(sha256(data))}.webp`;
        if (!emitted.has(file)) emit(file, data); // two register entries may name one file
        pic = { src: `/${file}`, width: size.width, height: size.height };
      }
      pictureCache.set(id, pic); return pic;
    },
    pngIcons: [],
    words: vocabularyWords,
    latin: (s) => translitText(s, vocabularyWords),
    // Where "Courses" leads: the grade's list while every course is of one grade, else the list of every grade's.
    coursesUrl: new Set(listed.map((c) => c.grade)).size === 1 ? routes.grade(primary) : routes.courses(),
    seq: () => ++ctx._n, _n: 0,
  };
  const search = hashed("search", "json", JSON.stringify({ items: searchIndex(ctx, courses, routes), aliases: ALIASES }));
  const outlineUrl = hashed("outline", "json", ctx.latin(JSON.stringify(outline)));

  // 4. Styles and scripts: bundled, minified, named by content hash. Fonts are copied by the same step.
  const client = { locales: offered, reviewed, rtl: [...RTL], names: LOCALE_NAMES, dicts, search, outline: outlineUrl, offline: "/offline/manifest.json", edition, target, work: routes.work(), practice: routes.practice(), help: routes.help() };
  const bundle = await esbuild({
    absWorkingDir: SCHOOL, entryPoints: { site: "src/styles/site.css", ui: "src/client/ui.js", app: "src/client/app.js", ...(hasWords ? { words: "src/styles/words.css" } : {}), ...(hasPictures ? { pictures: "src/styles/pictures.css" } : {}), ...(hasYoung ? { young: "src/styles/young.css" } : {}) },
    outdir: join(out, "assets"), bundle: true, minify: true, format: "iife", target: ["es2020", "chrome100", "firefox100", "safari15"],
    entryNames: "[name].[hash]", assetNames: "fonts/[name].[hash]", loader: { ".woff2": "file" }, metafile: true, legalComments: "none", logLevel: "silent", charset: "utf8",
    define: { __SCHOOL__: JSON.stringify(client), __EN__: JSON.stringify(en), __MANY__: String(many) },
  });
  const built = {};
  for (const [file, meta] of Object.entries(bundle.metafile.outputs)) {
    const rel = `assets/${file.split("/assets/").pop()}`;
    emitted.set(rel, true);
    if (meta.entryPoint) built[meta.entryPoint.split("/").pop()] = `/${rel}`;
  }
  ctx.assets = { css: built["site.css"], wordsCss: built["words.css"], picturesCss: built["pictures.css"], youngCss: built["young.css"], ui: built["ui.js"], app: built["app.js"] };
  await esbuild({ absWorkingDir: SCHOOL, entryPoints: ["src/client/sw.js"], outfile: join(out, "sw.js"), bundle: true, minify: true, format: "iife", target: ["es2020"], legalComments: "none", logLevel: "silent", define: { __SCHOOL__: JSON.stringify({ offline: client.offline }) } });
  emitted.set("sw.js", true);

  // The Open Font Licence asks that its text travels with the fonts: one file per family, beside them.
  for (const family of FONT_FAMILIES) {
    const licence = join(SCHOOL, "node_modules", "@fontsource", family, "LICENSE");
    if (!existsSync(licence)) return { ok: false, stage: "fonts", errors: [`the licence text of the font "${family}" is missing (node_modules/@fontsource/${family}/LICENSE): fonts are not shipped without it`] };
    emit(`assets/fonts/licences/${family}.txt`, readFileSync(licence, "utf8"));
  }

  // 5. Brand files.
  emit("favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#0b6b63"/><g fill="#fdfaf3">${emblem().replace(/^<svg[^>]*>|<\/svg>$/g, "").replace(/ class="em-book"/g, "").replace(/ class="em-door"/, ' fill="#0b6b63"').replace(/ class="em-path"/, ' stroke="#e9b949" stroke-width="2" stroke-linecap="round" fill="none"')}</g></svg>\n`);
  const brandDir = join(root, "assets", "brand");
  for (const f of walk(brandDir).filter((x) => /^icon-(180|192|512|512-maskable)\.png$/.test(x))) {
    mkdirSync(join(out, "icons"), { recursive: true }); copyFileSync(join(brandDir, f), join(out, "icons", f)); emitted.set(`icons/${f}`, true);
    const size = f.match(/\d+/)[0];
    ctx.pngIcons.push({ src: `/icons/${f}`, sizes: `${size}x${size}`, type: "image/png", purpose: f.includes("maskable") ? "maskable" : "any" });
  }

  // 6. Pages.
  const pages = [];
  const untold = [];
  const page = (pg, updated, { index = true, latin = false } = {}) => {
    const file = pg.file ?? `${pg.path.replace(/^\//, "")}index.html`;
    let html = expandHtml(pg.html, ctx, { latin });
    if (html.includes("{w:")) untold.push(`${pg.path} still holds a vocabulary token`);
    // The words' own styles go only to the pages that show them. So do the styles of pictures (a picture beside
    // an option, a generated picture) and, last, those of a page a child of Grades 1 to 5 works on.
    const sheets = [
      ctx.assets.wordsCss && /class="(?:w-ar|qw)\b/.test(html) && ctx.assets.wordsCss,
      ctx.assets.picturesCss && /class="pic[ "]/.test(html) && ctx.assets.picturesCss,
      ctx.assets.youngCss && /^<!doctype html>\n<html [^>]*\sdata-band="/.test(html) && ctx.assets.youngCss,
    ].filter(Boolean);
    if (sheets.length) html = html.replace(`<link rel="stylesheet" href="${ctx.assets.css}">`, (link) => [link, ...sheets.map((href) => `<link rel="stylesheet" href="${href}">`)].join("\n"));
    emit(file, html); pages.push({ path: pg.path, file, updated, index }); ctx._n = 0;
  };
  const newest = (...dates) => dates.flat().filter(Boolean).sort().pop();
  const siteDate = newest(courses.flatMap((c) => [c.updated, ...c.unitRecords.map((u) => u.updated), ...c.lessonRecords.map((l) => l.updated)]));
  page(P.homePage(ctx), siteDate);
  if (ctx.coursesUrl === routes.courses()) page(P.coursesPage(ctx), siteDate);
  const byGrade = new Map();
  for (const c of courses) { if (!byGrade.has(c.grade)) byGrade.set(c.grade, []); byGrade.get(c.grade).push(c); }
  for (const [gid, list] of byGrade) page(P.gradePage(ctx, site.catalog.grades.find((g) => g.id === gid), list), newest(list.map((c) => c.updated)));
  for (const c of courses) {
    ctx.course = c; ctx.edition = c.edition;
    const cDate = newest(c.updated, c.unitRecords.map((u) => u.updated), c.lessonRecords.map((l) => l.updated));
    page(P.coursePage(ctx, c), cDate);
    for (const u of P.unitsOf(c)) {
      page(P.unitPage(ctx, c, u), u.updated);
      page(P.investigationPage(ctx, c, u), u.updated);
      page(P.checkPage(ctx, c, u, "a"), u.updated);
      page(P.checkPage(ctx, c, u, "b"), u.updated);
      page(P.summaryPage(ctx, c, u), newest(u.updated, P.lessonsOf(c, u).map((l) => l.updated)));
    }
    for (const l of P.allLessons(c)) page(P.lessonPage(ctx, c, l), l.updated);
    if (c.bridges) page(P.refreshersPage(ctx, c), c.updated);
    if (c.exhibition) page(P.exhibitionPage(ctx, c), c.exhibition.updated);
    if (c.podcast) {
      const a = c.podcast.audio;
      const wanted = a.status === "approved" || (a.status === "recorded" && target !== "release");
      if (wanted) {
        const src = join(root, "media", a.file);
        if (!exists(src)) return fail([`${c.podcast.id}: the recording media/${a.file} is not in the repository`]);
        const data = readFileSync(src);
        if (data.length !== a.bytes || sha256(data) !== a.sha256) return fail([`${c.podcast.id}: media/${a.file} does not match the size and SHA-256 that were reviewed (${data.length} bytes, ${sha256(data)})`]);
        emit(`media/${a.file}`, data);
      }
      // The script is read aloud, so it takes the words in Latin letters.
      page(P.podcastPage(ctx, c), c.podcast.updated, { latin: true });
    }
    page(P.answersPage(ctx, c), cDate);
    page(P.printPage(ctx, c), cDate);
    if (many) {
      page(P.courseExplorePage(ctx, c), cDate);
      page(P.coursePracticePage(ctx, c), cDate);
      if (c.adults) page(P.adultsPage(ctx, c), newest(c.updated));
    }
  }
  ctx.course = primary; ctx.edition = edition;
  page(P.explorePage(ctx), siteDate);
  page(P.practicePage(ctx), siteDate);
  page(P.workPage(ctx), siteDate, { index: false });
  const errataLink = `<p><a href="https://github.com/amado2k5/islam-museum/issues" rel="noopener external">${ctx.U("errata.report")}</a></p>`;
  for (const key of ["help", "about", "privacy", "errata"]) page(P.prosePage(ctx, key, key === "errata" ? errataLink : ""), site.pages[key].updated);
  if (hasAdults) page(many ? P.adultsHubPage(ctx) : P.adultsPage(ctx), many ? siteDate : primary.updated);
  page(P.sourcesPage(sourcesFor ? ownSources(ctx, listed.find((c) => c.id === sourcesFor)) : ctx), siteDate);
  page(P.notFoundPage(ctx), siteDate, { index: false });
  // The bare host opens the English school without scripts. The host answers "/" with a redirect;
  // this file is the same promise for any plain file server.
  emit("index.html", `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>${ctx.text("brand.full")}</title><link rel="canonical" href="${HOST}/en/"><meta http-equiv="refresh" content="0; url=/en/"><meta name="robots" content="noindex, follow"></head><body><p><a href="/en/">${ctx.text("brand.full")}</a></p></body></html>\n`);

  // 7. Discovery.
  emit("robots.txt", robots(target));
  emit("llms.txt", ctx.latin(llms(ctx, primary, pages, routes)));
  emit("site.webmanifest", webManifest(ctx));
  const indexable = pages.filter((p) => p.index);
  if (target === "release") for (const [file, data] of Object.entries(sitemaps(indexable))) emit(file, data);
  // A feed exists only when there is an approved episode to list: no empty feeds.
  const episodes = publicCourses.filter((c) => c.podcast?.audio?.status === "approved");
  if (target === "release" && episodes.length) emit("podcasts/feed.xml", ctx.latin(podcastFeed(episodes, routes)));

  if (untold.length) return fail(untold);

  // Every internal link must lead to something this build wrote. A dead link stops the build.
  const dead = [];
  for (const p of pages) {
    const html = readFileSync(join(out, p.file), "utf8");
    for (const m of html.matchAll(/\shref="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) {
      const want = m[1].endsWith("/") ? `${m[1].slice(1)}index.html` : m[1].slice(1);
      if (!emitted.has(want) && m[1] !== "/sitemap.xml") dead.push(`${p.path} links to ${m[1]}, which is not built`);
    }
  }
  if (dead.length) { rmSync(out, { recursive: true, force: true }); return { ok: false, stage: "check", errors: [...new Set(dead)], warnings: report.warnings }; }

  // 8. The offline pack: every page and asset with its size and SHA-256, verified by the browser
  //    before a file replaces a working copy.
  const files = [...emitted.keys()].sort();
  const offlineFiles = files.filter((f) => /\.html$|^assets\/[^/]+\.(css|js|json)$|^favicon\.svg$|^site\.webmanifest$|^icons\//.test(f) && f !== "index.html" || /^assets\/(?:fonts|art)\//.test(f))
    .map((f) => { const data = readFileSync(join(out, f)); return { path: `/${f.replace(/index\.html$/, "")}`, bytes: data.length, sha256: sha256(data), group: /nastaliq/.test(f) ? "ui-ur" : /noto-naskh/.test(f) && !hasWords ? "ui-ar" : /i18n\.(\w+)\./.test(f) ? `ui-${f.match(/i18n\.(\w+)\./)[1]}` : "core" }; });
  const packDigest = sha256(stableJson(offlineFiles));
  emit("offline/manifest.json", JSON.stringify({ format: "im.school.offline/1", edition, language: "en", digest: packDigest, audio: "not-included", bytes: offlineFiles.filter((f) => f.group === "core").reduce((n, f) => n + f.bytes, 0), files: offlineFiles }));

  // 9. A record of what was built, for the packer and for reviewers.
  const commit = opts.commit ?? process.env.SCHOOL_COMMIT ?? gitHead();
  emit("build.json", JSON.stringify({
    format: "im.school.build/1", product: "school", host: "school.islam.museum", target, partial, edition, schema: SCHEMA_VERSION, commit,
    // approved: every named approval is recorded (D10). releasable: the release gate is open. They differ when a
    // course is released on its AI review (D20): ai_release then names each such course and its sign-off, and
    // unreviewed counts what no person has reviewed.
    release_digest: gate.digest, approvals_digest: gate.approvalsDigest, approved: gate.reviewed, releasable: gate.ok, release_basis: gate.basis, unreviewed: gate.unreviewed.length, ai_release: gate.aiReleases,
    stats: report.stats, records: Object.fromEntries(gate.records.map((r) => [r.id, r.hash])),
    pages: pages.map((p) => ({ path: p.path, updated: p.updated, index: p.index && target === "release" })),
  }, null, 1) + "\n");

  const all = walk(out);
  const bytes = all.reduce((n, f) => n + readFileSync(join(out, f)).length, 0);
  log(`Built ${target}: ${pages.length} pages, ${all.length} files, ${(bytes / 1024).toFixed(0)} KB in ${out.replace(SCHOOL + "/", "")}`);
  if (report.warnings.length) log(`${report.warnings.length} warning(s). Run "npm run check" to read them.`);
  const onAiReview = `on the AI review of ${gate.aiReleases.map((r) => r.course).join(", ")} (decision D20), not on review by a person: ${gate.unreviewed.length} human approvals or conditions are unmet and the pages say so`;
  if (target === "release") { if (!gate.reviewed) log(`Released ${onAiReview}.`); }
  else log(gate.reviewed ? "This edition is fully approved." : gate.ok ? `Release gate: open ${onAiReview}. Previews carry the draft band and are closed to search engines.` : `Release gate: closed (${gate.missing.length} approvals or conditions missing). Previews are marked as drafts and closed to search engines.`);
  return { ok: true, out, pages, files: all, bytes, warnings: report.warnings, gate, unusedKeys: ui.keys().filter((k) => !ui.used.has(k)) };
}

/**
 * The context of a Sources page that covers one course: its verses, the reports it cites, the pictures
 * it shows and, among the hadith collections, those it cites. The other registered works serve the whole school.
 */
function ownSources(ctx, course) {
  const { site } = ctx;
  if (ctx.listed.length < 2) return ctx;
  const { unitRecords, lessonRecords, bridges, exhibition, podcast, adults, vocabulary } = course;
  const text = JSON.stringify([course, unitRecords, lessonRecords, bridges, exhibition, podcast, adults, vocabulary]);
  const reports = site.hadith.reports.filter((r) => text.includes(`"h:${r.id}"`));
  const uncited = new Set(site.hadith.reports.filter((r) => !reports.some((x) => x.collection === r.collection)).map((r) => r.collection));
  const works = site.register.works.filter((w) => !uncited.has(w.title) || text.includes(`"w:${w.id}"`));
  const own = (id) => id === course.id || String(id).startsWith(`${course.id}.`);
  const assets = site.assets.assets.filter((a) => (a.used_in ?? []).some(own) || text.includes(`"asset":${JSON.stringify(a.id)}`) || text.includes(`"key_visual":${JSON.stringify(a.id)}`));
  return { ...ctx, listed: [course], site: { ...site, hadith: { ...site.hadith, reports }, register: { ...site.register, works }, assets: { ...site.assets, assets } } };
}

function gitHead() {
  try { return execFileSync("git", ["-C", SCHOOL, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return "unknown"; }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
  // From the command line a release is always checked in full: an unfinished course cannot be released.
  if (arg("target") === "release" && process.env.SCHOOL_PARTIAL === "1") { console.error("A release build is never partial. Unset SCHOOL_PARTIAL."); process.exit(1); }
  const res = await buildSite({ target: arg("target"), out: arg("out"), commit: arg("commit"), partial: arg("target") === "release" ? false : undefined });
  if (!res.ok) {
    console.error(res.stage === "release-gate"
      ? `Release build stopped: a condition of release is unmet. Nothing was written.\n\n${res.errors.slice(0, 40).map((e) => `  - ${e}`).join("\n")}${res.errors.length > 40 ? `\n  ... and ${res.errors.length - 40} more` : ""}\n\nA course is released when its AI review is signed off (docs/reviews/ai-review.md). Where the policy requires approvals, the named reviewers add them to reviews/approvals.yaml. See docs/release-boundary.md.`
      : `Build stopped: ${res.errors.length} problem(s) in the content.\n\n${res.errors.map((e) => `  - ${e}`).join("\n")}`);
    process.exit(res.stage === "release-gate" ? 2 : 1);
  }
}
