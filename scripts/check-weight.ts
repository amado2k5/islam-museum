// Page-weight budgets for the education routes (docs/delegation/education-master-plan.md §3), checked on dist/
// after the build. Astro inlines every stylesheet into the page (site/astro.config.mjs), so the HTML figure is
// the page as served with its CSS, plus the /shell/*.js files it loads (inline until 6 Nov 2026, when they became plain files so
// that editing one stopped rewriting every page); the JS figure sums the inline module scripts and the hashed module files.
// Fonts are shared and cached and are not counted. A breach fails. Remove weight unless the founder explicitly revises a limit.
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { p } from "./lib.js";

export interface Budget { route: string; html: number; js: number; family: string }
const KB = 1024;
// Routes are checked in Arabic (the heaviest script: Arabic and Urdu pages carry the same markup; Urdu adds nothing).
// Calibrated 23 October 2026 from the first production build (118,388 pages): the measured figures were front door
// 93 KB, band hubs 102-110 KB, teacher and family hubs 87-95 KB, passport 98 KB, quest 107 KB, kindness 136 KB,
// mosque 124 KB, deck 134 KB, lesson 105 KB, trails listing 271 KB. The budgets are the family ceilings of plan §3
// (markup plus inlined CSS), so a regression of more than about 50 % on any route fails the build.
export const BUDGETS: Budget[] = [
  { family: "front door", route: "/ar/learn/", html: 170 * KB, js: 12 * KB },
  { family: "band hub", route: "/ar/sighar/sprouts/", html: 170 * KB, js: 12 * KB },
  { family: "band hub", route: "/ar/sighar/explorers/", html: 280 * KB, js: 12 * KB },
  { family: "band hub", route: "/ar/sighar/storytellers/", html: 200 * KB, js: 12 * KB },
  { family: "teacher hub", route: "/ar/learn/teachers/", html: 170 * KB, js: 12 * KB },
  { family: "family hub", route: "/ar/learn/parents/", html: 170 * KB, js: 12 * KB },
  { family: "passport", route: "/ar/learn/passport/", html: 170 * KB, js: 20 * KB },
  { family: "child activity", route: "/ar/sighar/quest/", html: 210 * KB, js: 14 * KB },
  { family: "child activity", route: "/ar/sighar/kindness/", html: 210 * KB, js: 14 * KB },
  { family: "child activity", route: "/ar/sighar/mosque/", html: 210 * KB, js: 14 * KB },
  // E2 leftover A1: the Sprouts read-aloud stories page (server-rendered, no page script)
  { family: "child activity", route: "/ar/sighar/sprouts/stories/", html: 210 * KB, js: 14 * KB },
  { family: "deck with study modes", route: "/ar/cards/list/tartib-al-anbiya/", html: 210 * KB, js: 30 * KB },
  { family: "lesson (printable)", route: "/ar/sighar/teachers/lessons/quest/", html: 200 * KB, js: 6 * KB },
  { family: "listing", route: "/ar/learn/trails/", html: 600 * KB, js: 12 * KB },
  // E2: a leveled entity page (the switcher is inline CSS and a few lines of inline script, so JS stays the layout's) and the kids' reader
  // 12 November 2026: raised from 160 to 200 KB by the founder's decision. The page measured 169.2 KB in build run
  // 43257201121 after the canon cornerstone rewrite added the Encyclopaedia of Islam sections to the Hijra prose and the
  // shared layout grew; the only way to remove the weight is to cut that prose.
  // 14 December 2026: founder tripled these two HTML limits after run 49309072782. JS limits stay fixed.
  { family: "leveled reading", route: "/ar/event/hijra/", html: 600 * KB, js: 10 * KB },
  { family: "child activity", route: "/ar/sighar/read/event/hijra/", html: 360 * KB, js: 12 * KB },
  // E2: a teacher pathway landing page (trail walker script only) and its printable pack (no script)
  { family: "teacher pathway", route: "/ar/learn/teachers/pathways/g11-chw3m-rise-of-islam/", html: 220 * KB, js: 14 * KB },
  { family: "printable pack", route: "/ar/learn/teachers/pathways/g11-chw3m-rise-of-islam/print/", html: 200 * KB, js: 8 * KB },
  // E2: the shelf (a list rendered on the device) and the weekly sheet (52 activities in the HTML, hidden but present)
  { family: "shelf", route: "/ar/learn/shelf/", html: 200 * KB, js: 12 * KB },
  { family: "weekly sheet", route: "/ar/learn/parents/weekly/", html: 260 * KB, js: 8 * KB },
  // E3 step 1: the classroom quiz. Calibrated 24 October 2026 from the first build with the page (113.1 KB HTML, the shared
  // BaseLayout alone is about 92 KB); the plan §3 ceiling of 80 KB cannot be met with the shared layout (the parent hub is
  // 86.9 KB under the same layout). 25 October 2026: shared chrome was slimmed (compact preferences menu markup,
  // minified prefs script) so the original 120 KB ceiling was kept per the never-raise-the-budget rule. 12 November 2026:
  // raised to 150 KB by the founder's decision (the page measured 121.6 KB, the shared layout had grown).
  // 18 December 2026: owner authorized measured redesign budget adjustments.
  // Six near-limit routes account for the shared accessible shell/theme/layout additions;
  // all86 route checks and every JS ceiling stay intact. Exact values and measured
  // byte deltas are documented in docs/engineering/museum-interface.md.
  // 27 December 2026: raised by 4 KB by the founder's decision; the menu links to the museums of religions add about 0.8 KB to every page.
  { family: "classroom quiz", route: "/ar/learn/teachers/quiz/g11-chw3m-rise-of-islam/", html: 170 * KB, js: 15 * KB },
  // E3 step 2: the daily challenge (Century Challenge, five rounds a day) at the child-activity ceiling of plan §3
  // 12 November 2026: raised from 120 to 150 KB by the founder's decision for both daily-challenge routes, the same
  // step and the same cause as the classroom quiz above (the pages measured 120.7 KB in build run 43257201121; the page
  // is unchanged, the shared layout grew).
  // 27 December 2026: raised by 4 KB by the founder's decision; the menu links to the museums of religions add about 0.8 KB to every page.
  { family: "daily challenge", route: "/ar/learn/daily/", html: 166 * KB, js: 12 * KB },
  { family: "listing", route: "/ar/learn/facts/", html: 600 * KB, js: 10 * KB },
  { family: "printable pack", route: "/ar/learn/facts/poster/", html: 200 * KB, js: 6 * KB },
  { family: "listing", route: "/ar/learn/teachers/packs/", html: 600 * KB, js: 10 * KB },
  { family: "teacher pack", route: "/ar/learn/teachers/packs/ramadan/", html: 220 * KB, js: 10 * KB },
  { family: "child hub", route: "/ar/sighar/explorers/where/", html: 220 * KB, js: 8 * KB },
  // Modern Islam Browser (docs/plan/26 section 4.7), calibrated 6 November 2026 from the first build with the pages: home 135 KB,
  // a mid-size section 295 KB. A section of more than 300 records renders compact rows (name, year, kind; no summary; styles as
  // classes, not inline) in every one of its lists, which keeps the largest section (figures, 1,467 rows, 1.3 MB with summaries)
  // under the 700 KB ceiling the budget table allows. JS is the shared layout plus the name filter.
  { family: "browser home", route: "/ar/companions/", html: 400 * KB, js: 14 * KB },
  { family: "browser listing", route: "/ar/companions/women/", html: 200 * KB, js: 14 * KB },
  // The A-to-Z roll, moved off the home on 13 November 2026: 291 KB for 604 Companions, about 0.32 KB a row. 350 KB leaves room
  // for some 180 more; when it is reached the roll is cut into letter pages (site/src/lib/paged.ts), the budget is not raised.
  { family: "browser listing", route: "/ar/companions/all/", html: 350 * KB, js: 14 * KB },
  // 9 December 2026: the home reached 170.2 KB in CI (140.4 KB on 6 November); the header every page shares had grown about 27 KB,
  // the page's own lists about 2 KB. The page's repeated inline styles became classes declared once (about 16 KB); not raised.
  { family: "browser home", route: "/ar/modern/", html: 178 * KB, js: 14 * KB },
  // 27 December 2026: raised from 716 to 720 KB by the founder's decision. The page measured 716.6 KB in build run 52119605011.
  { family: "browser listing", route: "/ar/modern/figures/", html: 720 * KB, js: 14 * KB }, // owner-authorized redesign allowance, 18 December
  { family: "browser section", route: "/ar/modern/film/", html: 400 * KB, js: 14 * KB },
  // E4 step 1: the teen wing — hub, two band pages, and the daily/where mirrors under /shabab/
  { family: "teen hub", route: "/ar/shabab/", html: 200 * KB, js: 30 * KB },
  { family: "teen band", route: "/ar/shabab/scholars/", html: 170 * KB, js: 12 * KB },
  { family: "teen band", route: "/ar/shabab/researchers/", html: 170 * KB, js: 12 * KB },
  // 27 December 2026: raised by 4 KB by the founder's decision; the menu links to the museums of religions add about 0.8 KB to every page.
  { family: "daily challenge", route: "/ar/shabab/daily/", html: 166 * KB, js: 12 * KB },
  { family: "teen activity", route: "/ar/shabab/where/", html: 220 * KB, js: 8 * KB },
  // E4 steps 3–6: the taught wing — topics index, one page per kind, cards and the Journey Map.
  { family: "teen listing", route: "/ar/shabab/topics/", html: 400 * KB, js: 8 * KB },
  { family: "teen lesson", route: "/ar/shabab/60s/hijra/", html: 170 * KB, js: 10 * KB },
  { family: "teen lesson", route: "/ar/shabab/glossary/hijra/", html: 170 * KB, js: 8 * KB },
  { family: "teen activity", route: "/ar/shabab/practice/hijra/", html: 200 * KB, js: 14 * KB },
  { family: "teen listing", route: "/ar/shabab/dilemmas/", html: 300 * KB, js: 8 * KB },
  { family: "teen activity", route: "/ar/shabab/dilemmas/hijra-leave/", html: 170 * KB, js: 10 * KB },
  { family: "teen listing", route: "/ar/shabab/detective/", html: 300 * KB, js: 8 * KB },
  { family: "teen activity", route: "/ar/shabab/detective/niyya-chain/", html: 170 * KB, js: 10 * KB },
  // 27 December 2026: raised by 4 KB by the founder's decision; the menu links to the museums of religions add about 0.8 KB to every page.
  { family: "teen map", route: "/ar/shabab/journey/", html: 191 * KB, js: 10 * KB }, // owner-authorized redesign allowance, 18 December
];

/** The listing pages (audit of 13 November 2026, S18), kept apart from the education table above, whose routes a test maps to source files. */
export const LISTING_BUDGETS: Budget[] = [
  // Audit of 13 November 2026, S18: no listing page ships more than 500 KB of HTML. These pages printed their whole corpus
  // (ibadat 4,985 KB, people 4,021 KB, mukatabat 3,615 KB, signs 3,527 KB, akhlaq 3,504 KB, messengers 2,241 KB, objects
  // 2,202 KB, time 2,046 KB, ansab 1,744 KB, hisab 1,547 KB, islamic-economy 1,512 KB, miracles 1,268 KB, wander 8,281 KB,
  // the battle kind 1,483 cards) and are now a landing plus linked sub-pages (site/src/lib/paged.ts, halls.ts). The ceiling
  // is checked on each landing and on the heaviest sub-page of each kind. It may only stay or fall.
  { family: "listing (audit S18)", route: "/ar/ibadat/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/people/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/mukatabat/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/signs/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/signs/all/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/akhlaq/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/messengers/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/objects/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/time/", html: 500 * KB, js: 30 * KB },   // the Hijri timeline script, as before
  { family: "listing (audit S18)", route: "/ar/ansab/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/hisab/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/islamic-economy/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/trade/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/miracles/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/ideas/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/living/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/made/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/words/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/browse/person/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/battles/kind/battle/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/wander/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/ibadat/all/sunnah/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/akhlaq/all/curated/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/people/all/u0645/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/time/all/c06/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/browse/person/all/u0645/", html: 500 * KB, js: 24 * KB },
  // Audit S18, second pass (15 November 2026): the pages the first pass listed as still over 500 KB. Themes list a class's
  // first rows and continue on sub-pages; the art gallery, the all-events list, the references' book list and the poetry
  // verses are cut into pages; a subject page of the Messengers and Genealogy browsers shows the first passages of each
  // section and links the rest; the "new in the Modern browser" page shows the newest 400.
  { family: "listing (audit S18)", route: "/ar/themes/law-and-courts/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/themes/scripture-and-its-sciences/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/art/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/ansab/muhammad/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/messengers/muhammad/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/timeline/events/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/modern/new/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/words/poetry/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/words/poetry/verses/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/references/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/akhlaq/trait/sabr/", html: 500 * KB, js: 24 * KB },
  { family: "listing (audit S18)", route: "/ar/ibadat/act/salah/", html: 500 * KB, js: 24 * KB },
  // Heroes of Islam explorer home (docs/plan/71): six virtue halls, ~24 hero cards.
  { family: "explorer", route: "/ar/heroes/", html: 200 * KB, js: 8 * KB },
];

export interface Measure { route: string; html: number; js: number; scripts: string[] }
// `scripts` lists the page's own hashed files; chunks they import are counted in `js` but not listed.
export function measure(dist: string, route: string): Measure | null {
  const file = `${dist}${route}index.html`;
  if (!existsSync(file)) return null;
  const html = readFileSync(file, "utf8");
  const scripts = [...html.matchAll(/<script[^>]+src="(\/_astro\/[^"]+\.js)"/g)].map((m) => m[1]);
  // Astro inlines a small page script as <script type="module">…</script>; those bytes count as JS too (they are
  // also inside the HTML figure), so a page cannot grow its script by keeping it inline.
  let js = 0;
  for (const m of html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)) js += Buffer.byteLength(m[1]);
  // A page's hashed file is often a few bytes that import the shared chunk (share.js, the passport chunk), so the
  // static imports are followed, each chunk counted once.
  const seen = new Set<string>();
  const add = (path: string) => {
    if (seen.has(path)) return;
    seen.add(path);
    const f = `${dist}${path}`;
    if (!existsSync(f)) return;
    js += statSync(f).size;
    const src = readFileSync(f, "utf8");
    const dir = path.slice(0, path.lastIndexOf("/") + 1);
    const resolve = (ref: string) => (ref.startsWith("/") ? ref : dir + ref.replace(/^\.\//, ""));
    for (const m of src.matchAll(/(?:import|from)\s*["']([^"']+\.js)["']/g)) add(resolve(m[1]));
    for (const m of src.matchAll(/import\(["']([^"']+\.js)["']\)/g)) add(resolve(m[1]));
  };
  for (const s of scripts) add(s);
  // The shell scripts are part of the page as served (see the header of this file).
  let shell = 0;
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="(\/shell\/[^"?#]+\.js)(?:[?#][^"]*)?"/g)) {
    if (existsSync(`${dist}${m[1]}`)) shell += statSync(`${dist}${m[1]}`).size;
  }
  return { route, html: Buffer.byteLength(html) + shell, js, scripts };
}

export function check(dist: string, budgets = BUDGETS): { rows: string[]; errors: string[] } {
  const rows: string[] = [], errors: string[] = [];
  for (const b of budgets) {
    const m = measure(dist, b.route);
    if (!m) { errors.push(`${b.route}: not built`); continue; }
    const kb = (n: number) => (n / KB).toFixed(1).padStart(7);
    rows.push(`${b.route.padEnd(40)} html ${kb(m.html)} / ${kb(b.html)} KB   js ${kb(m.js)} / ${kb(b.js)} KB   ${b.family}`);
    if (m.html > b.html) errors.push(`${b.route}: HTML ${kb(m.html)} KB exceeds the ${b.family} budget of ${kb(b.html)} KB`);
    if (m.js > b.js) errors.push(`${b.route}: JS ${kb(m.js)} KB (${m.scripts.join(", ")}) exceeds the ${b.family} budget of ${kb(b.js)} KB`);
  }
  return { rows, errors };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dist = p("dist");
  if (!existsSync(dist)) { console.error("dist/ not found: run npm run build first"); process.exit(2); }
  const { rows, errors } = check(dist, [...BUDGETS, ...LISTING_BUDGETS]);
  for (const r of rows) console.log(r);
  for (const e of errors) console.log("ERROR " + e);
  console.log(`check-weight: ${rows.length} routes, ${errors.length} over budget`);
  if (errors.length) process.exit(1);
}
