// Page templates: the shell and the programme-level pages. Course, lesson and explorer pages are in pages-course.mjs.
import { esc, json, md, inline } from "./render.mjs";

export const LANGS = [
  { code: "en", name: "English", dir: "ltr" }, { code: "ar", name: "العربية", dir: "rtl" }, { code: "ur", name: "اردو", dir: "rtl" },
  { code: "fr", name: "Français", dir: "ltr" }, { code: "es", name: "Español", dir: "ltr" }, { code: "tr", name: "Türkçe", dir: "ltr" }, { code: "id", name: "Bahasa Indonesia", dir: "ltr" },
];
export const dirOf = (lang) => LANGS.find((l) => l.code === lang)?.dir || "ltr";
// French sets a narrow space before a colon; the other six languages do not.
export const colon = (lang) => (lang === "fr" ? " :" : ":");
export const tx = (o, lang) => (typeof o === "string" ? o : (o && (o[lang] || o.en)) || "");
export const u = (lang, ...parts) => `/${lang}/${parts.length ? parts.join("/") + "/" : ""}`;
export const HOST = "https://university.islam.museum";
const fmt = (n) => Number(n).toLocaleString("en-US");

export const ICON = {
  mark: '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 36V20C6 10.5 12 4.5 20 2c8 2.500 14 8.500 14 18v16" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round"/><path d="M12.500 36V21.500c0-5.500 3-9.400 7.500-11.300 4.500 1.900 7.500 5.800 7.500 11.300V36" fill="none" stroke="currentColor" stroke-width="1.600" opacity=".55"/><path d="M13 30.500c2.600-1.400 4.900-1.400 7 0 2.100-1.400 4.400-1.400 7 0" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"/><path d="M20 30.500V22" stroke="var(--gold)" stroke-width="1.600" stroke-linecap="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  theme: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  arrow: '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M3.500 12h17M12 3.500c3 3.200 3 13.800 0 17M12 3.500c-3 3.200-3 13.800 0 17" fill="none" stroke="currentColor" stroke-width="1.800"/></svg>',
  panelL: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M9.500 5v14" stroke="currentColor" stroke-width="1.800"/></svg>',
  panelR: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M14.500 5v14" stroke="currentColor" stroke-width="1.800"/></svg>',
};

export const ring = (key, size = "") => `<span class="ringbox ${size}"><svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle class="ring-bg" cx="18" cy="18" r="15.500"/><circle class="ring-fg" cx="18" cy="18" r="15.500" pathLength="100" stroke-dasharray="0 100" data-ring="${esc(key)}"/></svg><b data-pct="${esc(key)}">0%</b></span>`;

import { pageTools, PAGE_TOOL_KEYS } from "../../../shared/page-tools/render.mjs";

/**
 * The document around every page.
 *
 * Its one inline script paints the reader's appearance and text size before the page shows. A reader who
 * followed the museum's link arrives with the museum's appearance in the fragment (`#theme=system|light|
 * dark|white`): the script shows it when this page would otherwise open in the opposite of it, takes the
 * fragment out of the address and leaves the value in `window.__oieLook` for `src/client/main.ts`, which
 * saves it by the same rule (`src/client/appearance.ts`). Without that fragment nothing here changes.
 */
export function shell(site, lang, { page, title, desc, body, rest = "", altRest = "", bare = false, langsFor = null }) {
  const T = site.T(lang);
  const dir = dirOf(lang);
  const full = title ? `${title} · ${T("site.name")}` : `${T("site.name")}: ${T("site.tagline")}`;
  const nav = [["programme", "programme"], ["explore", "explore"], ["pathways", "pathways"], ["courses", "courses"], ["labs", "labs"], ["review", "review"], ["progress", "progress"]];
  const alts = (langsFor || LANGS.map((l) => l.code)).map((l) => `<link rel="alternate" hreflang="${l}" href="${HOST}/${l}/${rest}">`).join("");
  const jsT = {};
  for (const [k, v] of Object.entries(site.dict[lang])) if (/^(js|state|unit|nav|kind|review|path|explore|course|lesson|progress|search|studio)\./.test(k)) jsT[k] = v;
  for (const [k, v] of Object.entries(site.dict.en)) if (/^(js|state|unit|nav|kind|review|path|explore|course|lesson|progress|search|studio)\./.test(k) && !(k in jsT)) jsT[k] = v;
  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-page="${page}" data-target="${site.target}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc || T("site.desc"))}">
${site.target === "release" ? '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">' : '<meta name="robots" content="noindex, nofollow">'}
<link rel="canonical" href="${HOST}/${lang}/${rest}">
${alts}
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc || T("site.desc"))}"><meta property="og:type" content="website"><meta property="og:url" content="${HOST}/${lang}/${rest}"><meta property="og:image" content="${HOST}/assets/icon.svg"><meta property="og:site_name" content="Open Islamic Education"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(full)}"><meta name="twitter:description" content="${esc(desc || T("site.desc"))}">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:"Open Islamic Education",url:HOST,description:T("site.desc"),publisher:{"@type":"Organization",name:"islam.museum",url:"https://islam.museum"},inLanguage:lang})}</script>
<meta name="theme-color" content="#0f4c41">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/app.css?v=${site.stamp}">
<script>(()=>{let p={};try{let s=JSON.parse(localStorage.getItem("oie-pending")||"null");if(s?.recover==="oie-state")s=JSON.parse(localStorage.getItem("oie-state")||"null");const o=x=>x&&typeof x==="object"&&!Array.isArray(x);p=s?.v===1&&[s.prefs,s.lessons,s.cards,s.notes,s.resp,s.days].every(o)&&Array.isArray(s.plan)?s.prefs:JSON.parse(localStorage.getItem("oie-prefs")||"{}")||{}}catch{try{p=JSON.parse(localStorage.getItem("oie-prefs")||"{}")||{}}catch{}}const d=matchMedia("(prefers-color-scheme: dark)").matches,k=x=>x==="dark"||x==="system"&&d;let t=["light","dark","white","sepia"].includes(p.theme)?p.theme:"system";try{const m=/^#theme=(system|light|dark|white)$/.exec(location.hash);if(m){window.__oieLook=m[1];if(m[1]==="white"?t!=="white":k(m[1])!==k(t))t=m[1];history.replaceState(history.state,"",location.pathname+location.search)}}catch{}document.documentElement.dataset.theme=t==="system"?(d?"dark":"light"):t;if(Number.isFinite(p.size)&&p.size>=15&&p.size<=28)document.documentElement.style.setProperty("--read-size",p.size+"px")})()</script>
</head>
<body>
<a class="skip" href="#main">${esc(T("site.skip"))}</a>
${bare ? "" : `<header class="top" id="top">
  <a class="brand" href="${u(lang)}">${ICON.mark}<span class="brand-t"><b>${esc(T("site.name"))}</b><small>${esc(T("site.by"))}</small></span></a>
  <button class="icon-btn nav-toggle" type="button" aria-controls="nav" aria-expanded="false" aria-label="${esc(T("nav.menu"))}">${ICON.menu}</button>
  <nav class="main" id="nav" aria-label="${esc(T("nav.menu"))}">${nav.map(([k, p]) => `<a href="${u(lang, p)}"${page === k ? ' aria-current="page"' : ""}>${esc(T("nav." + k))}${k === "review" ? '<i class="due-badge" data-due hidden></i>' : ""}</a>`).join("")}<a href="https://islam.museum/${lang}/">${esc(T("site.museum"))}</a></nav>
  <div class="top-tools">
    ${pageTools(Object.fromEntries(PAGE_TOOL_KEYS.map(key => [key, T("pageTools." + key)])))}
    <a class="icon-btn" href="${u(lang, "search")}" aria-label="${esc(T("nav.search"))}" title="${esc(T("nav.search"))}">${ICON.search}</a>
    <details class="menu lang-menu"><summary class="icon-btn" aria-label="${esc(T("nav.language"))}" title="${esc(T("nav.language"))}">${ICON.globe}<span class="lang-code">${lang.toUpperCase()}</span></summary><div class="menu-pop">${LANGS.map((l) => `<a href="/${l.code}/${langsFor && !langsFor.includes(l.code) ? altRest : rest}" lang="${l.code}" dir="${l.dir}"${l.code === lang ? ' aria-current="true"' : ""}>${l.name}</a>`).join("")}</div></details>
    <label class="theme-control"><span>${esc(T("nav.theme"))}</span><select data-theme-select aria-label="${esc(T("nav.theme"))}">${["system", "light", "dark", "white", "sepia"].map((choice) => `<option value="${choice}">${esc(T("theme." + choice))}</option>`).join("")}</select></label>
  </div>
</header>
${site.target === "release" ? `<p class="draft-band" role="note">${esc(T("site.released"))} <a href="${u(lang, "about")}#status">${esc(T("site.draftMore"))}</a></p>` : `<p class="draft-band" role="note">${esc(T("site.draft"))} <a href="${u(lang, "about")}#status">${esc(T("site.draftMore"))}</a></p>`}`}
<main id="main" class="page page-${page}">
${body}
</main>
${bare ? "" : `<footer class="foot">
  <div class="foot-in">
    <p class="foot-brand">${ICON.mark}<span><b>${esc(T("site.name"))}</b><br>${esc(T("site.nodegree"))}</span></p>
    <nav aria-label="${esc(T("nav.about"))}"><a href="${u(lang, "about")}">${esc(T("nav.about"))}</a><a href="${u(lang, "about")}#status">${esc(T("foot.status"))}</a><a href="${u(lang, "glossary")}">${esc(T("nav.glossary"))}</a><a href="${u(lang, "search")}">${esc(T("nav.search"))}</a><a href="https://islam.museum/${lang}/">${esc(T("site.museum"))}</a></nav>
    <p class="foot-small">${esc(T("foot.rights"))}<br>${esc(T("foot.privacy"))}</p>
  </div>
</footer>`}
<script id="i18n" type="application/json">${json(jsT)}</script>
<script type="module" src="/assets/app.js?v=${site.stamp}"></script>
</body>
</html>
`;
}

/** A course as a card. */
export function courseCard(site, lang, c, { compact = false } = {}) {
  const T = site.T(lang);
  const ready = c.lessons.filter((l) => l.written).length;
  // Say what the count is: drafted lessons (passed the structural checker), never "ready" ones.
  const sub = c.hasSpec ? `${c.hours} ${T("unit.h")} · ${ready ? T("course.lessonsReady", { n: ready, m: c.lessons.length }) : `${c.lessons.length} ${T("unit.lessons")}`}` : T("prog.notYet");
  return `<a class="cc st-${c.strand} k-${c.kind}${c.hasSpec ? "" : " cc-empty"}" href="${u(lang, "courses", c.code)}" data-course="${c.code}" data-year="${c.year}" data-strand="${c.strand}" data-kind="${c.kind}"><span class="cc-top"><b class="cc-code">${c.code}</b><span class="cc-state" data-state="course:${c.code}"></span></span><span class="cc-title">${esc(tx(c.title, lang))}</span>${compact ? "" : `<span class="cc-short">${esc(tx(c.short, lang))}</span>`}<span class="cc-meta">${esc(sub)}</span><span class="bar"><i data-bar="course:${c.code}"></i></span></a>`;
}
const chip = (site, lang, code) => { const c = site.cur.courses.get(code); return c ? `<a class="chip st-${c.strand}" href="${u(lang, "courses", code)}" data-chip="${code}" title="${esc(tx(c.title, lang))}"><b>${code}</b> <span>${esc(tx(c.title, lang))}</span></a>` : `<span class="chip">${esc(code)}</span>`; };
export { chip };

function strandHours(site) {
  const out = new Map(site.cur.programme.strands.map((s) => [s.id, { total: 0, years: [0, 0, 0, 0, 0] }]));
  for (const s of site.cur.slots) { const o = out.get(s.strand); o.total += 80; o.years[s.year - 1] += 80; }
  return out;
}

export function homePage(site, lang) {
  const T = site.T(lang);
  const cur = site.cur;
  const P = cur.programme;
  const sh = strandHours(site);
  const first = cur.courses.get("ISL101");
  const firstLesson = first?.lessons.find((l) => l.written);
  const startHref = firstLesson ? `/${lang}/courses/ISL101/${firstLesson.id}/` : u(lang, "courses", "ISL101");
  const stat = (n, label) => `<li><b>${n}</b><span>${esc(label)}</span></li>`;
  // The little weave in the hero: ten strands across ten semesters, a dot wherever a course sits.
  const strands = P.strands;
  const weave = `<svg class="weave" viewBox="0 0 520 330" role="img" aria-label="${esc(T("home.strandsTitle"))}">${[1, 2, 3, 4, 5].map((y) => `<g><rect x="${20 + (y - 1) * 98}" y="10" width="94" height="310" rx="10" class="wv-year"/><text x="${67 + (y - 1) * 98}" y="30" class="wv-yl">${esc(T("unit.year"))} ${y}</text></g>`).join("")}${strands.map((s, i) => { const y = 54 + i * 28; const dots = cur.slots.filter((x) => x.strand === s.id).map((x) => `<circle cx="${44 + (x.semester - 1) * 49}" cy="${y}" r="6" class="wv-dot" data-wv="${x.code}"/>`).join(""); const xs = cur.slots.filter((x) => x.strand === s.id).map((x) => 44 + (x.semester - 1) * 49); return `<g class="st-${s.id}"><path d="M${Math.min(...xs)} ${y}H${Math.max(...xs)}" class="wv-line"/>${dots}</g>`; }).join("")}</svg>`;
  const years = P.years.map((y) => { const list = [...cur.courses.values()].filter((c) => c.year === y.n && c.kind !== "elective"); return `<article class="year-card"><header><span class="year-n">${esc(T("unit.year"))} ${y.n}</span><h3>${esc(tx(y.title, lang))}</h3>${ring("year:" + y.n)}</header><p class="year-can"><b>${esc(T("home.canDo"))}</b> ${esc(tx(y.can_do, lang))}</p><p class="year-dots">${list.map((c) => `<a class="dot st-${c.strand}" href="${u(lang, "courses", c.code)}" title="${c.code} ${esc(tx(c.title, lang))}" data-dot="${c.code}"></a>`).join("")}</p><a class="more" href="${u(lang, "programme")}#y${y.n}">${list.length + (y.n === 4 ? 1 : y.n === 5 ? 3 : 0)} ${esc(T("unit.courses"))} · ${(list.length + (y.n === 4 ? 1 : y.n === 5 ? 3 : 0)) * 80} ${esc(T("unit.h"))} ${ICON.arrow}</a></article>`; }).join("");
  const ways = [["way1", "programme"], ["way2", "pathways#spec"], ["way3", "pathways#strands"], ["way4", "pathways#alacarte"]].map(([k, p], i) => `<a class="way" href="/${lang}/${p.includes("#") ? p.replace("#", "/#") : p + "/"}"><span class="way-n">${i + 1}</span><h3>${esc(T("home." + k))}</h3><p>${esc(T("home." + k + "d"))}</p>${ICON.arrow}</a>`).join("");
  const how = [1, 2, 3, 4, 5, 6].map((i) => `<li><span class="how-n">${i}</span><h3>${esc(T("home.how" + i))}</h3><p>${esc(T("home.how" + i + "d"))}</p></li>`).join("");
  const bars = strands.map((s) => `<a class="sbar st-${s.id}" style="flex:${sh.get(s.id).total}" href="${u(lang, "pathways")}#strand-${s.id}" title="${esc(tx(s.title, lang))}: ${sh.get(s.id).total} ${esc(T("unit.h"))}"><span>${esc(tx(s.title, lang))}</span><b>${sh.get(s.id).total}</b></a>`).join("");
  const body = `
<section class="hero">
  <div class="hero-text">
    <p class="eyebrow">${esc(T("site.by"))}</p>
    <h1>${esc(T("home.h1"))}</h1>
    <p class="lede">${esc(T("home.lede"))}</p>
    <p class="cta"><a class="btn btn-primary" href="${startHref}" data-resume>${esc(T("home.start"))} ${ICON.arrow}</a><a class="btn" href="${u(lang, "explore")}">${esc(T("home.map"))}</a><a class="btn" href="${u(lang, "pathways")}">${esc(T("home.choose"))}</a></p>
    <p class="hero-note">${esc(T("site.nodegree"))}</p>
  </div>
  <div class="hero-viz"><a href="${u(lang, "explore")}" aria-label="${esc(T("home.map"))}">${weave}</a></div>
</section>
<ul class="stats">${stat(site.cov.courses, T("home.statCourses"))}${stat(fmt(4800), T("home.statHours"))}${stat(fmt(site.cov.lessons), T("home.statLessons"))}${stat(10, T("home.statTracks"))}${stat(20, T("home.statDomains"))}${stat(0, T("home.statFree"))}</ul>
<a class="cov-strip" href="${u(lang, "about")}#status"><b>${esc(T("home.covTitle"))}</b><span class="bar"><i style="width:${Math.max(0.6, (site.cov.written / Math.max(1, site.cov.lessons)) * 100).toFixed(1)}%"></i></span><span>${esc(T("home.covLessons", { n: fmt(site.cov.written), m: fmt(site.cov.lessons) }))}</span><span>${esc(T("home.covSpecs", { n: site.cov.specified, m: site.cov.courses }))}</span><small>${esc(T("home.covNote"))}</small></a>
<section class="band yours" data-yours>
  <div class="yours-ring">${ring("programme", "ring-xl")}</div>
  <div class="yours-text"><h2>${esc(T("home.yoursTitle"))}</h2><p data-yours-line>${esc(T("home.yoursEmpty"))}</p><ul class="yours-nums"><li><b data-num="done">0</b> ${esc(T("home.yoursDone"))}</li><li><b data-num="due">0</b> ${esc(T("home.yoursDue"))}</li><li><b data-num="streak">0</b> ${esc(T("home.yoursStreak"))}</li></ul></div>
  <p class="yours-cta"><a class="btn btn-primary" href="${startHref}" data-resume>${esc(T("home.start"))} ${ICON.arrow}</a><a class="btn" href="${u(lang, "progress")}">${esc(T("nav.progress"))}</a></p>
</section>
<section class="block"><header class="block-h"><h2>${esc(T("home.yearsTitle"))}</h2><p>${esc(T("home.yearsLede"))}</p></header><div class="years">${years}</div></section>
<section class="block"><header class="block-h"><h2>${esc(T("home.waysTitle"))}</h2></header><div class="ways">${ways}</div></section>
<section class="block"><header class="block-h"><h2>${esc(T("home.strandsTitle"))}</h2><p>${esc(T("home.strandsLede"))}</p></header><div class="sbars">${bars}</div></section>
<section class="block"><header class="block-h"><h2>${esc(T("home.howTitle"))}</h2></header><ol class="how">${how}</ol></section>
<section class="block honest"><header class="block-h"><h2>${esc(T("home.honestTitle"))}</h2></header><ul><li class="yes">${esc(T("home.honest1"))}</li><li class="yes">${esc(T("home.honest2"))}</li><li class="mid">${esc(T("home.honest3"))}</li><li class="no">${esc(T("home.honest4"))}</li></ul><p><a class="more" href="${u(lang, "about")}">${esc(T("nav.about"))} ${ICON.arrow}</a></p></section>`;
  return shell(site, lang, { page: "home", title: "", body, rest: "" });
}

export function programmePage(site, lang) {
  const T = site.T(lang);
  const cur = site.cur;
  const P = cur.programme;
  const sh = strandHours(site);
  const slotCard = (s) => {
    if (s.kind !== "elective") return courseCard(site, lang, cur.courses.get(s.code), { compact: true });
    return `<a class="cc st-specialization k-elective cc-slot" href="${u(lang, "pathways")}#spec" data-slot="${s.code}" data-index="${s.elective_index}"><span class="cc-top"><b class="cc-code">${s.code}</b><span class="cc-state" data-state="slot:${s.code}"></span></span><span class="cc-title">${esc(T("prog.slotElective"))} ${s.elective_index}</span><span class="cc-meta">${esc(T("prog.slotPick"))}</span><span class="bar"><i data-bar="slot:${s.code}"></i></span></a>`;
  };
  const years = P.years.map((y) => {
    const sems = P.semesters.filter((s) => s.year === y.n).map((s) => `<section class="sem"><h4><span>${esc(T("unit.semester"))} ${s.n}</span> ${esc(tx(s.title, lang))} ${ring("semester:" + s.n, "ring-s")}</h4><div class="cc-grid">${cur.slots.filter((x) => x.semester === s.n).map(slotCard).join("")}</div></section>`).join("");
    return `<section class="year" id="y${y.n}"><header class="year-h"><div><span class="year-n">${esc(T("unit.year"))} ${y.n}</span><h3>${esc(tx(y.title, lang))}</h3><p><b>${esc(T("home.canDo"))}</b> ${esc(tx(y.can_do, lang))}</p><p class="milestone"><b>${esc(T("prog.milestone"))}${colon(lang)}</b> ${esc(tx(y.milestone, lang))}</p></div>${ring("year:" + y.n, "ring-l")}</header><div class="sems">${sems}</div></section>`;
  }).join("");
  const max = 480;
  const grid = `<div class="table-wrap" tabindex="0"><table class="heat"><thead><tr><th></th>${P.years.map((y) => `<th>${esc(T("unit.year"))} ${y.n}</th>`).join("")}<th>${esc(T("unit.hours"))}</th></tr></thead><tbody>${P.strands.map((s) => { const o = sh.get(s.id); return `<tr class="st-${s.id}"><th scope="row"><i class="sw"></i>${esc(tx(s.title, lang))}</th>${o.years.map((h) => `<td><span class="heat-c" style="--a:${(h / max).toFixed(2)}">${h || ""}</span></td>`).join("")}<td><b>${o.total}</b></td></tr>`; }).join("")}</tbody></table></div>`;
  const bridge = [...cur.courses.values()].filter((c) => c.kind === "bridge").map((c) => courseCard(site, lang, c, { compact: true })).join("");
  const body = `
<header class="page-h"><div><h1>${esc(T("prog.title"))}</h1><p class="lede">${esc(T("prog.lede"))}</p></div>${ring("programme", "ring-xl")}</header>
<section class="block rules"><h2>${esc(T("prog.rules"))}</h2><ol class="rules-list">${[1, 2, 3, 4].map((i) => `<li>${esc(T("prog.rule" + i))}</li>`).join("")}</ol></section>
<section class="block"><h2>${esc(T("prog.bridge"))}</h2><p>${esc(T("prog.bridgeLede"))}</p><div class="cc-grid cc-grid-6">${bridge}</div></section>
${years}
<section class="block"><h2>${esc(T("prog.grid"))}</h2>${grid}</section>`;
  return shell(site, lang, { page: "programme", title: T("prog.title"), desc: T("prog.lede"), body, rest: "programme/" });
}

export function pathwaysPage(site, lang) {
  const T = site.T(lang);
  const cur = site.cur;
  const P = cur.programme;
  const tracks = cur.tracks.map((t) => {
    const four = t.courses.map((c, i) => { const k = cur.courses.get(c); return `<li><a href="${u(lang, "courses", c)}" class="four-c" data-chip="${c}"><span class="four-n">${i + 1}</span><span><b>${c}</b> ${esc(tx(k.title, lang))}</span><span class="four-s">${esc(T("unit.semester"))} ${k.semester}</span></a></li>`; }).join("");
    return `<article class="track" id="track-${t.id}" data-track="${t.id}">
  <header><div><span class="track-p">${t.prefix}</span><h3>${esc(tx(t.title, lang))}</h3></div>${ring("track:" + t.id, "ring-l")}</header>
  <p class="track-b"><b>${esc(T("path.becomes"))}.</b> ${esc(tx(t.becomes, lang))}</p>
  <div class="track-cols"><div><h4>${esc(T("path.foundation"))}</h4><p class="chips">${(t.foundation || []).map((c) => chip(site, lang, c)).join("")}</p>${t.alongside?.length ? `<h4>${esc(T("explore.with"))}</h4><p class="chips">${t.alongside.map((c) => chip(site, lang, c)).join("")}</p>` : ""}</div><div><h4>${esc(T("path.four"))}</h4><ol class="four">${four}</ol></div></div>
  <p class="track-c"><b>${esc(T("path.culminating"))}.</b> ${esc(tx(t.culminating, lang))}</p>
  <p class="track-x"><b>${esc(T("path.boundary"))}.</b> ${esc(tx(t.boundary, lang))}</p>
  <p class="track-a"><button class="btn btn-primary" type="button" data-follow="${t.id}" data-on="${esc(T("path.following"))}" data-off="${esc(T("path.follow"))}">${esc(T("path.follow"))}</button><a class="btn" href="${u(lang, "explore")}?track=${t.id}">${esc(T("nav.explore"))} ${ICON.arrow}</a></p>
</article>`;
  }).join("");
  const strands = P.strands.filter((s) => s.id !== "specialization").map((s) => {
    const line = cur.slots.filter((x) => x.strand === s.id).sort((a, b) => a.semester - b.semester).map((x) => x.code);
    const inLine = new Set(line);
    const outside = new Set();
    for (const c of line) for (const a of cur.courses.get(c).ancestors) if (!inLine.has(a)) outside.add(a);
    return `<article class="strand st-${s.id}" id="strand-${s.id}"><header><h3><i class="sw"></i>${esc(tx(s.title, lang))}</h3><span class="strand-m">${line.length} ${esc(T("unit.courses"))} · ${line.length * 80} ${esc(T("unit.h"))}</span>${ring("strand:" + s.id)}</header><p class="chips chips-line">${line.map((c) => chip(site, lang, c)).join(`<span class="then">${ICON.arrow}</span>`)}</p>${outside.size ? `<p class="relies"><b>${esc(T("path.relies"))}${colon(lang)}</b> ${[...outside].sort().map((c) => `<a href="${u(lang, "courses", c)}">${c}</a>`).join(", ")}</p>` : ""}<p><button class="btn btn-s" type="button" data-plan-add="${line.join(",")}">${esc(T("path.add"))}</button></p></article>`;
  }).join("");
  const whole = P.years.map((y) => `<li><span class="year-n">${esc(T("unit.year"))} ${y.n}</span><h4>${esc(tx(y.title, lang))}</h4><p>${esc(tx(y.milestone, lang))}</p>${ring("year:" + y.n)}</li>`).join("");
  const body = `
<header class="page-h"><div><h1>${esc(T("path.title"))}</h1><p class="lede">${esc(T("path.lede"))}</p></div></header>
<nav class="jump"><a href="#whole">${esc(T("path.whole"))}</a><a href="#spec">${esc(T("path.spec"))}</a><a href="#strands">${esc(T("path.strands"))}</a><a href="#alacarte">${esc(T("path.alacarte"))}</a><a href="#planner">${esc(T("path.planner"))}</a></nav>
<section class="block" id="whole"><header class="block-h"><h2>${esc(T("path.whole"))}</h2><p>${esc(T("path.wholeLede"))}</p></header><ol class="whole">${whole}</ol><p><a class="btn" href="${u(lang, "programme")}">${esc(T("nav.programme"))} ${ICON.arrow}</a></p></section>
<section class="block" id="spec"><span id="strand-specialization" aria-hidden="true"></span><header class="block-h"><h2>${esc(T("path.spec"))}</h2><p>${esc(T("path.specLede"))}</p></header><div class="tracks">${tracks}</div></section>
<section class="block" id="strands"><header class="block-h"><h2>${esc(T("path.strands"))}</h2><p>${esc(T("path.strandsLede"))}</p></header><div class="strands">${strands}</div></section>
<section class="block" id="alacarte"><header class="block-h"><h2>${esc(T("path.alacarte"))}</h2><p>${esc(T("path.alacarteLede"))}</p></header><div class="plan" data-plan><h3>${esc(T("path.myplan"))} <span class="plan-count" data-plan-count></span></h3><p class="plan-empty" data-plan-empty>${esc(T("path.planEmpty"))}</p><ol class="plan-list" data-plan-list></ol><p class="plan-missing" data-plan-missing hidden></p></div><p><a class="btn" href="${u(lang, "courses")}">${esc(T("course.catalogue"))} ${ICON.arrow}</a></p></section>
<section class="block" id="planner"><header class="block-h"><h2>${esc(T("path.planner"))}</h2></header><div class="planner" data-planner><label for="pace">${esc(T("path.pace"))}${colon(lang)} <output data-pace-out>10</output></label><input id="pace" type="range" min="2" max="40" step="1" value="10" data-pace><p class="planner-out" data-pace-result data-tpl="${esc(T("path.paceResult"))}"></p><p class="planner-out" data-plan-result data-tpl="${esc(T("path.planResult"))}" hidden></p><div class="planner-bars" data-pace-bars></div></div></section>
<section class="block"><header class="block-h"><h2>${esc(T("path.compare"))}</h2><p>${esc(T("path.compareLede"))}</p></header></section>`;
  return shell(site, lang, { page: "pathways", title: T("path.title"), desc: T("path.lede"), body, rest: "pathways/" });
}

export function cataloguePage(site, lang) {
  const T = site.T(lang);
  const cur = site.cur;
  const P = cur.programme;
  const all = [...cur.courses.values()].sort((a, b) => (a.year || 9) - (b.year || 9) || a.semester - b.semester || a.code.localeCompare(b.code));
  const groups = [[0, T("prog.bridge")], ...P.years.map((y) => [y.n, `${T("unit.year")} ${y.n}: ${tx(y.title, lang)}`])].map(([n, label]) => { const list = all.filter((c) => (c.year || 0) === n); return `<section class="cat-group" data-group="${n}"><h2>${esc(label)} <small>${list.length}</small></h2><div class="cc-grid">${list.map((c) => courseCard(site, lang, c)).join("")}</div></section>`; }).join("");
  const chips = `<div class="filters" data-filters><input type="search" class="find" data-find placeholder="${esc(T("course.find"))}" aria-label="${esc(T("course.find"))}"><span class="f-group">${P.strands.map((s) => `<button type="button" class="fchip st-${s.id}" data-f-strand="${s.id}" aria-pressed="false"><i class="sw"></i>${esc(tx(s.title, lang))}</button>`).join("")}</span><span class="f-group">${["core", "elective", "capstone", "bridge"].map((k) => `<button type="button" class="fchip" data-f-kind="${k}" aria-pressed="false">${esc(T("kind." + k))}</button>`).join("")}</span></div>`;
  const body = `<header class="page-h"><div><h1>${esc(T("course.catalogue"))}</h1><p class="lede">${esc(T("course.catalogueLede"))}</p></div></header>${chips}${groups}`;
  return shell(site, lang, { page: "courses", title: T("course.catalogue"), desc: T("course.catalogueLede"), body, rest: "courses/" });
}

export function glossaryPage(site, lang) {
  const T = site.T(lang);
  const rows = [];
  for (const c of site.cur.courses.values()) for (const t of c.spec?.terms || []) rows.push({ term: String(t.term), ar: t.ar ? String(t.ar) : "", gloss: tx(t.gloss, lang), code: c.code });
  const key = (s) => s.toLowerCase().replace(/^[^a-z]+/, "").replace(/^al-/, "");
  rows.sort((a, b) => key(a.term).localeCompare(key(b.term)) || a.code.localeCompare(b.code));
  const letters = new Map();
  for (const r of rows) { const L = (key(r.term)[0] || "#").toUpperCase(); if (!letters.has(L)) letters.set(L, []); letters.get(L).push(r); }
  const body = `<header class="page-h"><div><h1>${esc(T("gloss.title"))}</h1><p class="lede">${esc(T("gloss.lede"))} (${rows.length})</p></div></header>
<div class="filters"><input type="search" class="find" data-gloss-find placeholder="${esc(T("gloss.filter"))}" aria-label="${esc(T("gloss.filter"))}"><nav class="az">${[...letters.keys()].map((l) => `<a href="#g-${l}">${l}</a>`).join("")}</nav></div>
${[...letters.entries()].map(([l, list]) => `<section class="gl" id="g-${l}"><h2>${l}</h2><dl>${list.map((r) => `<div class="gl-row"><dt>${esc(r.term)}${r.ar ? ` <span lang="ar" dir="rtl" class="ar">${esc(r.ar)}</span>` : ""}</dt><dd>${esc(r.gloss)} <a class="gl-c" href="${u(lang, "courses", r.code)}">${r.code}</a></dd></div>`).join("")}</dl></section>`).join("")}`;
  return shell(site, lang, { page: "glossary", title: T("gloss.title"), desc: T("gloss.lede"), body, rest: "glossary/" });
}

export function searchPage(site, lang) {
  const T = site.T(lang);
  const body = `<header class="page-h"><div><h1>${esc(T("search.title"))}</h1><p class="lede">${esc(T("search.hint"))}</p></div></header><div class="search" data-search><input type="search" class="find find-xl" data-q placeholder="${esc(T("search.placeholder"))}" aria-label="${esc(T("search.title"))}" autofocus><ol class="results" data-results aria-live="polite"></ol><noscript><p><a href="${u(lang, "courses")}">${esc(T("course.catalogue"))}</a> · <a href="${u(lang, "glossary")}">${esc(T("gloss.title"))}</a></p></noscript></div>`;
  return shell(site, lang, { page: "search", title: T("search.title"), body, rest: "search/" });
}

export function progressPage(site, lang) {
  const T = site.T(lang);
  const cur = site.cur;
  const P = cur.programme;
  const body = `<header class="page-h"><div><h1>${esc(T("progress.title"))}</h1><p class="lede">${esc(T("progress.lede"))}</p></div>${ring("programme", "ring-xl")}</header>
<section class="dash" data-dash>
  <ul class="dash-nums"><li><b data-num="done">0</b><span>${esc(T("home.yoursDone"))}</span></li><li><b data-num="hours">0</b><span>${esc(T("progress.hours"))}</span></li><li><b data-num="streak">0</b><span>${esc(T("progress.streak"))}</span></li><li><b data-num="due">0</b><span>${esc(T("progress.due"))}</span></li></ul>
  <section class="block"><h2>${esc(T("progress.states"))}</h2><div class="statebar" data-statebar></div><ul class="state-legend">${["not_started", "learning", "practiced", "demonstrated", "retained", "needs_review"].map((s) => `<li class="ms-${s}"><i></i>${esc(T("state." + s))} <b data-statecount="${s}">0</b></li>`).join("")}</ul></section>
  <section class="block"><h2>${esc(T("progress.byYear"))}</h2><ul class="ringrow">${P.years.map((y) => `<li>${ring("year:" + y.n, "ring-l")}<span>${esc(T("unit.year"))} ${y.n}<br><small>${esc(tx(y.title, lang))}</small></span></li>`).join("")}</ul></section>
  <section class="block"><h2>${esc(T("progress.byStrand"))}</h2><ul class="barrow">${P.strands.map((s) => `<li class="st-${s.id}"><span><i class="sw"></i>${esc(tx(s.title, lang))}</span><span class="bar bar-l"><i data-bar="strand:${s.id}"></i></span><b data-pct="strand:${s.id}">0%</b></li>`).join("")}</ul></section>
  <section class="block"><h2>${esc(T("progress.byTrack"))}</h2><ul class="barrow">${cur.tracks.map((t) => `<li class="st-specialization"><span><a href="${u(lang, "pathways")}#track-${t.id}">${esc(tx(t.title, lang))}</a></span><span class="bar bar-l"><i data-bar="track:${t.id}"></i></span><b data-pct="track:${t.id}">0%</b></li>`).join("")}</ul></section>
  <section class="block"><h2>${esc(T("progress.recent"))}</h2><ol class="recent" data-recent><li class="muted">${esc(T("progress.empty"))}</li></ol></section>
  <section class="block"><h2>${esc(T("progress.record"))}</h2><p>${esc(T("progress.recordLede"))}</p><div data-records></div></section>
  <section class="block data-tools"><button class="btn" type="button" data-export>${esc(T("progress.export"))}</button><label class="btn">${esc(T("progress.import"))}<input type="file" accept="application/json,.json" data-import hidden></label><button class="btn btn-danger" type="button" data-reset>${esc(T("progress.reset"))}</button></section>
</section>`;
  return shell(site, lang, { page: "progress", title: T("progress.title"), body, rest: "progress/" });
}

export function reviewPage(site, lang) {
  const T = site.T(lang);
  const body = `<header class="page-h"><div><h1>${esc(T("review.title"))}</h1><p class="lede">${esc(T("review.lede"))}</p></div></header><section class="review" data-review><p class="review-none" data-review-none>${esc(T("review.none"))}</p><div class="review-card" data-review-card hidden><p class="review-left" data-review-left></p><div class="rc-q" data-rc-q></div><div class="rc-a" data-rc-a hidden></div><p class="rc-from" data-rc-from></p><p class="rc-btns"><button class="btn btn-primary" type="button" data-rc-show>${esc(T("review.show"))}</button><span data-rc-grade hidden><button class="btn g-again" type="button" data-grade="0">${esc(T("review.again"))}</button><button class="btn g-hard" type="button" data-grade="1">${esc(T("review.hard"))}</button><button class="btn g-good" type="button" data-grade="2">${esc(T("review.good"))}</button><button class="btn g-easy" type="button" data-grade="3">${esc(T("review.easy"))}</button></span></p></div></section>`;
  return shell(site, lang, { page: "review", title: T("review.title"), body, rest: "review/" });
}

export function labsPage(site, lang) {
  const T = site.T(lang);
  const used = new Map();
  for (const c of site.cur.courses.values()) for (const l of c.spec?.labs || []) { if (!used.has(l)) used.set(l, []); used.get(l).push(c.code); }
  const cards = site.labs.map((l) => `<article class="lab-card${l.status === "open" ? "" : " lab-soon"}"><h3>${l.status === "open" ? `<a href="${u(lang, "labs", l.id)}">${esc(tx(l.title, lang))}</a>` : esc(tx(l.title, lang))}</h3><p>${esc(tx(l.summary, lang))}</p>${used.has(l.id) ? `<p class="lab-used"><b>${esc(T("labs.used"))}${colon(lang)}</b> ${used.get(l.id).slice(0, 14).map((c) => `<a href="${u(lang, "courses", c)}">${c}</a>`).join(" ")}</p>` : ""}<p>${l.status === "open" ? `<a class="btn btn-primary" href="${u(lang, "labs", l.id)}">${esc(T("labs.open"))} ${ICON.arrow}</a>` : `<span class="tag">${esc(T("labs.soon"))}</span>`}</p></article>`).join("");
  const body = `<header class="page-h"><div><h1>${esc(T("labs.title"))}</h1><p class="lede">${esc(T("labs.lede"))}</p></div></header><div class="lab-grid">${cards}</div>`;
  return shell(site, lang, { page: "labs", title: T("labs.title"), desc: T("labs.lede"), body, rest: "labs/" });
}

export function labPage(site, lang, lab) {
  const T = site.T(lang);
  // The labs themselves are written in English only (fourth review, A3 and screenshot 06). On a page in any other
  // language, a text that falls back to English and the whole lab body are marked lang="en" dir="ltr", so that a
  // right-to-left page does not reorder their punctuation or give them an Arabic-script font, and one caution, in
  // the page's language, says so. The scope statement and that notice are a single box just above the activity.
  const en = lang !== "en";
  const fb = (o) => (en && !(o && typeof o === "object" && o[lang]) ? ' lang="en" dir="ltr"' : "");
  const enOnly = en ? `<span class="lab-en-only">${esc(T("labs.englishOnly"))}</span>` : "";
  const body = `<header class="page-h"><div><p class="crumbs"><a href="${u(lang, "labs")}">${esc(T("labs.title"))}</a></p><h1${fb(lab.title)}>${esc(tx(lab.title, lang))}</h1><p class="lede"${fb(lab.summary)}>${esc(tx(lab.summary, lang))}</p></div></header><p class="lab-limits callout callout-careful"><strong class="callout-label">${esc(T("course.scope"))}</strong> <span${fb(lab.limits)}>${esc(tx(lab.limits, lang))}</span>${enOnly}</p><section class="lab" data-lab="${lab.id}"${en ? ' lang="en" dir="ltr"' : ""}><noscript><p>This lab needs scripts to run.</p></noscript></section>`;
  return shell(site, lang, { page: "labs", title: tx(lab.title, lang), desc: tx(lab.summary, lang), body, rest: `labs/${lab.id}/` });
}

export function aboutPage(site, lang, aboutMd) {
  const T = site.T(lang);
  const cov = site.cov;
  const byYear = [0, 1, 2, 3, 4, 5].map((y) => { const rows = cov.rows.filter((r) => (r.year || 0) === y); const s = (f) => rows.reduce((a, r) => a + f(r), 0); return `<tr><th scope="row">${y ? `${esc(T("unit.year"))} ${y}` : esc(T("prog.bridge"))}</th><td>${rows.length}</td><td>${s((r) => (r.hasSpec ? 1 : 0))}</td><td>${fmt(s((r) => r.lessons))}</td><td>${fmt(s((r) => r.written))}</td><td>${fmt(s((r) => r.words))}</td></tr>`; }).join("");
  const table = `<div class="table-wrap" tabindex="0"><table class="cov"><thead><tr><th></th><th>Units</th><th>Specified</th><th>Lessons planned</th><th>Lessons written</th><th>Words written</th></tr></thead><tbody>${byYear}</tbody><tfoot><tr><th scope="row">All</th><td>${cov.courses}</td><td>${cov.specified}</td><td>${fmt(cov.lessons)}</td><td>${fmt(cov.written)}</td><td>${fmt(cov.words)}</td></tr></tfoot></table></div><p class="muted">Built ${esc(site.builtAt)}. "Written" counts only lessons that pass every automatic check. None has yet been reviewed by a qualified scholar.</p>`;
  const body = `<article class="prose about"${lang === "en" ? "" : ' lang="en" dir="ltr"'}><h1>${esc(T("about.title"))}</h1>${md(aboutMd).replace("<!--coverage-->", table)}</article>`;
  return shell(site, lang, { page: "about", title: T("about.title"), body, rest: "about/" });
}

export function rootPage(site) {
  const T = site.T("en");
  const body = `<section class="root"><p>${ICON.mark}</p><h1>${esc(T("site.name"))}</h1><p lang="ar" dir="rtl" class="ar root-ar">التعليم الإسلامي المفتوح</p><ul class="root-langs">${LANGS.map((l) => `<li><a class="btn" href="/${l.code}/" lang="${l.code}" dir="${l.dir}">${l.name}</a></li>`).join("")}</ul><p class="muted">${esc(T("site.nodegree"))}</p></section><script>(function(){try{var p=JSON.parse(localStorage.getItem("oie-prefs")||"{}");var want=p.lang||((navigator.languages||[navigator.language||"en"]).map(function(x){return x.slice(0,2)}).filter(function(x){return ${JSON.stringify(LANGS.map((l) => l.code))}.indexOf(x)>=0})[0])||"en";location.replace("/"+want+"/")}catch(e){location.replace("/en/")}})()</script>`;
  return shell(site, "en", { page: "root", title: "", body, rest: "", bare: true }).replace('<link rel="canonical" href="' + HOST + '/en/">', '<link rel="canonical" href="' + HOST + '/">');
}

export function notFoundPage(site) {
  const body = `<section class="root"><p>${ICON.mark}</p><h1>Page not found</h1><p lang="ar" dir="rtl" class="ar root-ar">الصفحة غير موجودة</p><ul class="root-langs">${LANGS.map((l) => `<li><a class="btn" href="/${l.code}/" lang="${l.code}" dir="${l.dir}">${l.name}</a></li>`).join("")}</ul></section>`;
  return shell(site, "en", { page: "notfound", title: "Not found", body, rest: "", bare: true });
}

export { inline };
