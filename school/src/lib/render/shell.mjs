// The page shell: head, school header, breadcrumbs, footer. Every page of the school goes
// through `shell()`, so the three-site navigation rules (plan section 21) live in one place:
//   - the brand, Home and the first breadcrumb always lead to the school's own home;
//   - "Back to Islam Museum" is a separate text link in the utilities and again in the footer;
//   - nothing here links to a page that is not built.
import { esc } from "../util.mjs";
import { pageTools, PAGE_TOOL_KEYS } from "../../../../shared/page-tools/render.mjs";

export const HOST = "https://school.islam.museum";
export const MUSEUM = "https://islam.museum";
// Native names, shown as they are in every menu language.
export const LOCALE_NAMES = { en: "English", ar: "العربية", ur: "اردو", fr: "Français", es: "Español", tr: "Türkçe", id: "Bahasa Indonesia" };

const ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M6 10v9h12v-9"/>',
  course: '<path d="M4 5.5c3-1.2 5.5-1 8 .5 2.5-1.5 5-1.7 8-.5V19c-3-1.2-5.5-1-8 .5-2.5-1.5-5-1.7-8-.5z"/><path d="M12 6v13.5"/>',
  explore: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  practice: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
  work: '<path d="M3.5 7.5h6l2 2h9v9h-17z"/><path d="M3.5 7.5v-2h6l2 2"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7"/><path d="M12 16.8v.2"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  list: '<path d="M8.5 7h11M8.5 12h11M8.5 17h11"/><path d="M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>',
  listen: '<path d="M4 10v4h3.5l4.5 4V6L7.5 10z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  out: '<path d="M10 5H5v14h14v-5"/><path d="M13 4h7v7M20 4l-9 9"/>',
  print: '<path d="M7 9V4h10v5"/><path d="M5 9h14v8h-3v3H8v-3H5z"/><path d="M8 14h8"/>',
  save: '<path d="M12 4v10"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M5 19h14"/>',
};
/** A decorative line icon. Directional icons carry `flip` and are mirrored with right-to-left menus. */
export const icon = (name, flip = false) => `<svg class="i${flip ? " i-flip" : ""}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

/** The school emblem: an open book whose centre is a doorway. Decorative beside the wordmark. */
export const emblem = (size = 36) => `<svg class="emblem" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path class="em-book" d="M3 12c7-3 13-2.5 19 1v29c-6-3.5-12-4-19-1zM45 12c-7-3-13-2.5-19 1v29c6-3.5 12-4 19-1z"/><path class="em-door" d="M18 43V25a6 6 0 0 1 12 0v18z"/><path class="em-path" d="M24 43v-9"/></svg>`;

/**
 * @param {object} ctx  build context: U, A, text, site, target, assets, edition, url()
 * @param {object} p    { path, title, desc, main, crumbs, section, kind, lessonBar, index, jsonld, head, band }
 *                      band: "1-2" or "3-5" on a page a child of Grades 1 to 5 works on; the build then sends it
 *                      the young learners' stylesheet (src/styles/young.css). Other pages carry no such attribute.
 */
export function shell(ctx, p) {
  const { U, A } = ctx;
  const canonical = `${HOST}${p.path}`;
  const preview = ctx.target !== "release";
  const robots = preview || p.index === false ? "noindex, nofollow" : "index, follow, max-snippet:-1, max-image-preview:large";
  const title = p.kind === "home" ? `${p.title}` : `${p.title} · ${ctx.text("brand.name")} · ${ctx.text("brand.family")}`;
  // One course: "Course" leads to it. Several: "Courses" leads to the list of them.
  const courseHref = ctx.many ? ctx.coursesUrl : ctx.url("course", ctx.primary);
  const courseKey = ctx.many ? "many.courses" : "nav.course";
  const nav = [["home", ctx.url("home"), "nav.home"], ["course", courseHref, courseKey], ["explore", ctx.url("explore"), "nav.explore"], ["practice", ctx.url("practice"), "nav.practice"]];
  const navLinks = (cls) => nav.map(([id, href, key]) => `<li><a class="${cls}" href="${href}"${p.section === id ? ' aria-current="page"' : ""}>${icon(id)}${U(key)}</a></li>`).join("");
  const crumbs = p.crumbs?.length ? `<nav class="crumbs" data-chrome ${A("aria-label", "nav.breadcrumb")}><ol>${p.crumbs.map((c, i) => `<li>${i === p.crumbs.length - 1 && !c.href ? `<span aria-current="page">${c.html}</span>` : `<a href="${c.href}">${c.html}</a>`}</li>`).join("")}</ol></nav>` : "";
  const langs = Object.entries(LOCALE_NAMES).filter(([code]) => ctx.locales.includes(code)).map(([code, name]) => `<li><a href="?ui=${code}" lang="${code}" data-ui-choice="${code}" rel="nofollow">${esc(name)}</a></li>`).join("");

  return `<!doctype html>
<html lang="en" dir="ltr" data-kind="${p.kind ?? "page"}" data-target="${ctx.target}"${p.band ? ` data-band="${p.band}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${robots}">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#0b6b63">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(ctx.text("brand.full"))}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="en">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="${ctx.assets.css}">
<script src="${ctx.assets.ui}"></script>
<script src="${ctx.assets.app}" defer></script>
${p.jsonld ? `<script type="application/ld+json">${JSON.stringify(p.jsonld).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<a class="skip" href="#main" data-i18n="nav.skip">${esc(ctx.text("nav.skip"))}</a>
${preview ? `<aside class="draft-band" data-chrome aria-labelledby="draft-band-t"><p id="draft-band-t">${U(ctx.target === "fixture" ? "draft.fixture" : "draft.band")}</p></aside>` : ctx.unreviewed ? `<aside class="review-band" data-chrome aria-labelledby="review-band-t"><p id="review-band-t">${U("review.band")}</p></aside>` : ""}
<header class="site-head" data-chrome>
<a class="brand" href="${ctx.url("home")}">${emblem()}<span class="brand-t">${U("brand.name", null, "span", 'class="brand-name"')}<span class="brand-family" data-i18n="brand.family">${esc(ctx.text("brand.family"))}</span></span></a>
<nav class="main-nav" ${A("aria-label", "nav.school")}><ul>${navLinks("nav-a")}</ul></nav>
<div class="tools">
<a class="tool" href="${ctx.url("work")}"${p.section === "work" ? ' aria-current="page"' : ""}>${icon("work")}${U("nav.work")}</a>
${pageTools(Object.fromEntries(PAGE_TOOL_KEYS.map(key => [key, ctx.text("pageTools." + key)])), { text: key => U("pageTools." + key), attr: (name, key) => A(name, "pageTools." + key) })}
<details class="tool-more">
<summary class="tool">${icon("more")}${U("nav.more")}</summary>
<div class="tool-panel">
<a class="tool-link museum-link" data-museum href="${MUSEUM}/en/">${icon("back", true)}${U("nav.museum")}</a>
<a class="tool-link" href="${ctx.url("help")}"${p.section === "help" ? ' aria-current="page"' : ""}>${icon("help")}${U("nav.help")}</a>
<div class="lang" role="group" aria-labelledby="lang-h">
<p class="lang-h" id="lang-h">${icon("globe")}${U("lang.menu")}</p>
<ul class="lang-list">${langs}</ul>
<p class="lang-note">${U("lang.note")}</p>
<p class="lang-note lang-unreviewed" data-ui-unreviewed hidden>${U("lang.unreviewed")}</p>
<label class="lang-keep js-only"><input type="checkbox" data-ui-remember> ${U("lang.remember")}</label>
</div>
</div>
</details>
</div>
</header>
${crumbs}
<main id="main" lang="en" dir="ltr" tabindex="-1">
${p.main}
</main>
<footer class="site-foot" data-chrome>
<div class="foot-cols">
<div><h2>${U("foot.school")}</h2><ul>
<li><a href="${ctx.url("home")}">${U("nav.home")}</a></li>
<li><a href="${courseHref}">${U(courseKey)}</a></li>
<li><a href="${ctx.url("explore")}">${U("nav.explore")}</a></li>
<li><a href="${ctx.url("practice")}">${U("nav.practice")}</a></li>
<li><a href="${ctx.url("work")}">${U("nav.work")}</a></li>
</ul></div>
<div><h2>${U("foot.about")}</h2><ul>
<li><a href="${ctx.url("help")}">${U("nav.help")}</a></li>
<li><a href="${ctx.url("about")}">${U("foot.aboutSchool")}</a></li>
<li><a href="${ctx.url("privacy")}">${U("foot.privacy")}</a></li>
<li><a href="${ctx.url("sources")}">${U("foot.sources")}</a></li>
<li><a href="${ctx.url("errata")}">${U("foot.errata")}</a></li>
${ctx.hasAdults ? `<li><a href="${ctx.url("adults")}">${U("foot.adults")}</a></li>` : ""}
</ul></div>
<div><h2>${U("foot.museumHead")}</h2><ul>
<li><a class="museum-link" data-museum href="${MUSEUM}/en/">${U("nav.museum")}</a></li>
</ul></div>
</div>
<p class="promise">${U("foot.promise")}</p>
<p class="foot-meta">${U(ctx.many ? "many.english" : "foot.english")} · ${U("foot.edition", { edition: ctx.edition })} · ${U("foot.licence")}</p>
</footer>
<nav class="tabbar" data-chrome ${A("aria-label", "nav.schoolTabs")}><ul>${navLinks("tab-a")}</ul></nav>
${p.lessonBar ?? ""}
</body>
</html>
`;
}
