// Every page of the school, built from the records. No page is written by hand: a second
// course needs content only. Each function returns { path, html }.
import { verseHtml } from "../words.mjs";
import { esc } from "../util.mjs";
import { inline, prose, plain } from "../text.mjs";
import { shell, icon, emblem, HOST, MUSEUM } from "./shell.mjs";
import { renderBlocks, renderBlock, answerOf, sourceLabel, verseList, domId, shownSource } from "./blocks.mjs";
import { ACTIVITY_TYPES } from "../schema.mjs";
import { unitMinutes } from "../times.mjs";
import { limitsOf } from "../grades.mjs";
import { pictureHtml } from "./blocks.mjs";

// ---- model helpers ---------------------------------------------------------------------------
export const unitsOf = (c) => c.units.map((id) => c.unitRecords.find((u) => u.id === id)).filter(Boolean);
export const lessonsOf = (c, u) => (u?.lessons ?? []).map((id) => c.lessonRecords.find((l) => l.id === id)).filter(Boolean);
export const allLessons = (c) => [...c.lessonRecords].sort((a, b) => a.number - b.number);
const unitOf = (c, l) => c.unitRecords.find((u) => u.id === l.unit) ?? null;
const activitiesOf = (steps) => (steps ?? []).flatMap((s) => (s.blocks ?? []).filter((b) => ACTIVITY_TYPES.includes(b.type)));
const mins = (ctx, n) => ctx.U("time.minutes", { n });
// What a page says about its record's review: nothing extra when named people approved it, "AI-reviewed" when it
// was released on its AI review (decision D20), "Draft" otherwise. An AI review is never shown as a person's.
const draftTag = (ctx, rec) => (rec?.review?.status === "approved" ? "" : rec?.review?.status === "released" ? ` <span class="tag tag-draft tag-ai">${ctx.U("review.tag")}</span>` : ` <span class="tag tag-draft">${ctx.U("draft.tag")}</span>`);
const aiReviewers = (rec) => [rec?.review?.ai_review?.by].flat().filter((x) => typeof x === "string").join(", ");
const crumbHome = (ctx) => ({ href: ctx.url("home"), html: ctx.U("nav.home") });
const crumbCourse = (ctx, c) => ({ href: ctx.url("course", c), html: esc(c.short) });
const crumbUnit = (ctx, c, u) => ({ href: ctx.url("unit", c, u), html: `${ctx.U("unit.n", { n: u.number })}` });
const here = (html) => ({ html });
const card = (href, inner, cls = "") => `<a class="card ${cls}" href="${href}">${inner}</a>`;
const gradeOf = (ctx, c) => ctx.site.catalog.grades.find((g) => g.id === c.grade);
// What the course's grade asks for (src/lib/grades.mjs): how long a check is said to take, and the band the
// pages a child works on carry, which only Grades 1 to 5 have.
const checkMinutes = (ctx, c) => limitsOf(ctx.site, c).check;
const bandOf = (ctx, c) => limitsOf(ctx.site, c).band ?? undefined;
// With several released courses, each has its own explore, practice and adults' pages, and the
// school-wide addresses list the courses. With one, the school-wide pages are that course's.
const exploreOf = (ctx, c) => (ctx.many ? ctx.url("courseExplore", c) : ctx.url("explore"));
const practiceOf = (ctx, c) => (ctx.many ? ctx.url("coursePractice", c) : ctx.url("practice"));
const adultsOf = (ctx, c) => (ctx.many ? ctx.url("courseAdults", c) : ctx.url("adults"));
const subjectName = (ctx, c) => esc(ctx.text("subject." + c.subject));
/** One card for each course, leading wherever `href` says. */
const courseCards = (ctx, courses, href, meta = (c) => inline(c.headline)) => `<ul class="course-list">${courses.map((c) => `<li>${card(href(c), `<span class="card-n">${subjectName(ctx, c)}</span><span class="card-t">${esc(c.title)}</span><span class="card-meta">${meta(c)}</span><span class="tag">${ctx.U("course.english")}</span>`)}</li>`).join("")}</ul>`;
const howItWorks = (ctx) => `<section class="band band-plain" aria-labelledby="how-h">
<h2 id="how-h">${ctx.U("home.howHead")}</h2>
<ul class="how">
<li><h3>${ctx.U("home.how1h")}</h3><p>${ctx.U("home.how1")}</p></li>
<li><h3>${ctx.U("home.how2h")}</h3><p>${ctx.U("home.how2")}</p></li>
<li><h3>${ctx.U("home.how3h")}</h3><p>${ctx.U("home.how3")}</p></li>
</ul>`;
const websiteLd = (ctx) => ({ "@context": "https://schema.org", "@type": "WebSite", name: ctx.text("brand.full"), url: `${HOST}/en/`, inLanguage: "en", isAccessibleForFree: true, isPartOf: { "@type": "WebSite", name: "Islam Museum", url: `${MUSEUM}/` } });
const reviewNote = (ctx, rec) => `<p class="review-note">${rec?.review?.status === "approved" ? ctx.U("review.approved") : rec?.review?.status === "released" ? ctx.U("review.released", { by: aiReviewers(rec) }) : ctx.U("review.draft")} ${ctx.U("review.updated", { date: rec.updated })}</p>`;

// ---- home ------------------------------------------------------------------------------------
export function homePage(ctx) {
  if (ctx.many) return schoolHomePage(ctx);
  const { U } = ctx; const c = ctx.course;
  const first = allLessons(c)[0];
  const units = unitsOf(c);
  const main = `<section class="hero" aria-labelledby="hero-h">
<div class="hero-t">
<p class="eyebrow">${esc(ctx.text("subject." + c.subject))} · ${U("grade.n", { n: gradeOf(ctx, c).number })}</p>
<h1 id="hero-h">${inline(c.headline)}</h1>
<p class="lede">${inline(c.lede)}</p>
<div class="continue" data-continue hidden></div>
<p class="actions">
<a class="btn btn-main" href="${ctx.url("lesson", c, first)}" data-start>${U("home.start", { n: first.minutes })}</a>
<a class="btn" href="${ctx.url("course", c)}">${U("home.allUnits", { n: c.units.length })}</a>
</p>
<p class="quiet-links">
${c.bridges ? `<a href="${ctx.url("refreshers", c)}">${U("home.refresher")}</a>` : ""}
<a href="${ctx.url("help")}#settings" data-open-settings>${U("home.settings")}</a>
</p>
<p class="promise-line">${U("home.promise")}</p>
<p class="english-note"><span class="tag">${U("course.english")}</span> ${U("course.englishNote")}</p>
</div>
<div class="hero-art">${ctx.svg("hero-case", { optional: true }) || emblem(180)}</div>
</section>
<section class="band" aria-labelledby="units-h">
<h2 id="units-h">${U("home.unitsHead")}</h2>
<p class="sub">${U("home.unitsSub")}</p>
<ol class="unit-grid">${units.map((u) => `<li>${card(ctx.url("unit", c, u), `<span class="card-n">${U("unit.n", { n: u.number })}</span><span class="card-t">${inline(u.title)}</span><span class="card-meta">${U("unit.lessonsCount", { n: lessonsOf(c, u).length })}</span>`, "unit-card")}</li>`).join("")}</ol>
</section>
${howItWorks(ctx)}
${c.adults ? `<p><a href="${ctx.url("adults")}">${U("home.adults")}</a></p>` : ""}
</section>`;
  return {
    path: ctx.url("home"),
    html: shell(ctx, {
      path: ctx.url("home"), kind: "home", section: "home", title: `${ctx.text("brand.full")}: ${c.title}`, desc: `${c.lede} ${ctx.text("home.promise")}`, main,
      jsonld: websiteLd(ctx),
    }),
  };
}

/** The front of a school with several courses: each course as a card, none put before the others. */
function schoolHomePage(ctx) {
  const { U } = ctx;
  const main = `<section class="hero" aria-labelledby="hero-h">
<div class="hero-t">
<h1 id="hero-h">${U("brand.full")}</h1>
<p class="lede">${U("home.promise")}</p>
<div class="continue" data-continue hidden></div>
<p class="quiet-links">
<a href="${ctx.url("help")}#settings" data-open-settings>${U("home.settings")}</a>
</p>
<p class="english-note"><span class="tag">${U("many.english")}</span> ${U("course.englishNote")}</p>
</div>
<div class="hero-art">${emblem(180)}</div>
</section>
<section class="band" aria-labelledby="courses-h">
<h2 id="courses-h">${U("many.courses")}</h2>
${courseCards(ctx, ctx.listed, (c) => ctx.url("course", c))}
</section>
${howItWorks(ctx)}
${ctx.hasAdults ? `<p><a href="${ctx.url("adults")}">${U("home.adults")}</a></p>` : ""}
</section>`;
  return { path: ctx.url("home"), html: shell(ctx, { path: ctx.url("home"), kind: "home", section: "home", title: ctx.text("brand.full"), desc: ctx.text("home.promise"), main, jsonld: websiteLd(ctx) }) };
}

// ---- every course ------------------------------------------------------------------------------
/** /en/courses/: where "Courses" leads once there is more than one grade. Each grade with its courses. */
export function coursesPage(ctx) {
  const { U } = ctx;
  const grades = new Map();
  for (const c of ctx.listed) { if (!grades.has(c.grade)) grades.set(c.grade, []); grades.get(c.grade).push(c); }
  const main = `<header class="page-head"><h1>${U("many.courses")}</h1></header>
${[...grades.values()].map((list) => { const g = gradeOf(ctx, list[0]); return `<section aria-labelledby="g${g.number}-h"><h2 id="g${g.number}-h"><a href="${ctx.url("grade", list[0])}">${U("grade.n", { n: g.number })}</a></h2>
${courseCards(ctx, list, (c) => ctx.url("course", c))}</section>`; }).join("\n")}`;
  const path = ctx.url("courses");
  return { path, html: shell(ctx, { path, kind: "courses", section: "course", title: ctx.text("many.courses"), desc: ctx.text("home.promise"), crumbs: [crumbHome(ctx), here(U("many.courses"))], main }) };
}

// ---- grade -------------------------------------------------------------------------------------
// Suggested combinations, by subject. A way is offered only when every course it names is released.
/** @type {[string, string[]][]} */
const STUDY_WAYS = [
  ["many.wayOne", ["islamic-studies"]],
  ["many.wayRegular", ["islamic-studies", "quran", "arabic"]],
  ["many.wayFull", ["islamic-studies", "quran", "arabic", "islamic-history", "hadith"]],
];
function studyWays(ctx, courses) {
  const released = courses.filter((c) => !c.fixture);
  const ways = /** @type {[string, any[]][]} */ (STUDY_WAYS.map(([key, subjects]) => [key, subjects.map((s) => released.find((c) => c.subject === s))])).filter(([, list]) => list.every(Boolean));
  if (!ways.length) return "";
  return `\n<section aria-labelledby="ways-h"><h2 id="ways-h">${ctx.U("many.ways")}</h2>
<ul class="link-list">${ways.map(([key, list]) => `<li><h3>${ctx.U(key)}</h3><p>${list.map((c) => `<a href="${ctx.url("course", c)}">${ctx.U("subject." + c.subject)}</a>`).join(" · ")}</p></li>`).join("")}</ul></section>`;
}

export function gradePage(ctx, grade, courses) {
  const { U } = ctx;
  const main = `<header class="page-head"><h1>${U("grade.n", { n: grade.number })}</h1><p class="lede">${U("grade.suggested")}</p></header>
<ul class="course-list">${courses.map((c) => `<li>${card(ctx.url("course", c), `<span class="card-n">${esc(ctx.text("subject." + c.subject))}</span><span class="card-t">${esc(c.title)}</span><span class="card-meta">${inline(c.headline)}</span><span class="tag">${U("course.english")}</span>`)}</li>`).join("")}</ul>
<p class="note">${U("grade.onlyPublished")}</p>${ctx.many ? studyWays(ctx, courses) : ""}`;
  const path = ctx.url("grade", courses[0]);
  return { path, html: shell(ctx, { path, kind: "grade", section: "course", title: ctx.text("grade.n", { n: grade.number }), desc: ctx.text("grade.desc", { n: grade.number }), crumbs: [crumbHome(ctx), here(U("grade.n", { n: grade.number }))], main }) };
}

// ---- course ------------------------------------------------------------------------------------
export function coursePage(ctx, c) {
  const { U } = ctx;
  const units = unitsOf(c);
  const unitBlock = (u) => {
    const ls = lessonsOf(c, u);
    return `<li class="unit-row" id="${u.slug}">
<h3><a href="${ctx.url("unit", c, u)}"><span class="unit-n">${U("unit.n", { n: u.number })}</span> ${inline(u.title)}</a></h3>
<ol class="lesson-list">${ls.map((l) => `<li><a href="${ctx.url("lesson", c, l)}" data-lesson-link="${l.id}"><span class="l-n">${l.number}</span> <span class="l-t">${inline(l.question)}</span> <span class="l-m">${mins(ctx, l.minutes)}</span></a></li>`).join("")}</ol>
<p class="unit-extra"><a href="${ctx.url("investigation", c, u)}">${U("unit.investigation")}</a> · <a href="${ctx.url("check", c, u, "a")}">${U("unit.check")}</a> · <a href="${ctx.url("summary", c, u)}">${U("unit.summary")}</a></p>
</li>`;
  };
  const connections = c.connections.length
    ? `<ul class="connections">${c.connections.map((cn) => { const t = ctx.site.courses.find((x) => x.id === cn.course); const l = t.lessonRecords.find((x) => x.id === cn.lesson); return `<li><strong>${U("connect." + cn.kind)}</strong> <a href="${ctx.url("lesson", t, l)}">${esc(t.title)}: ${inline(l.title)}</a> ${inline(cn.skill)}. ${inline(cn.reason)}</li>`; }).join("")}</ul>`
    : `<p>${U("connect.none")}</p>`;
  const main = `<header class="page-head course-head">
<p class="eyebrow">${esc(ctx.text("subject." + c.subject))} · ${U("grade.n", { n: gradeOf(ctx, c).number })}${draftTag(ctx, c)}</p>
<h1>${esc(c.title)}</h1>
<p class="lede">${inline(c.lede)}</p>
<p class="english-note"><span class="tag">${U("course.english")}</span> ${U("course.englishNote")}</p>
<p class="actions"><a class="btn btn-main" href="${ctx.url("lesson", c, allLessons(c)[0])}" data-start>${U("home.start", { n: allLessons(c)[0].minutes })}</a></p>
<div class="continue" data-continue hidden></div>
</header>
<section aria-labelledby="about-h"><h2 id="about-h">${U("course.aboutHead")}</h2>${prose(c.about)}
<details class="more"><summary>${U("course.timeHead")}</summary>${prose(c.time)}</details>
<details class="more"><summary>${U("course.perspectiveHead")}</summary>${prose(c.perspective)}</details>
</section>
<section class="depends" aria-labelledby="dep-h"><h2 id="dep-h">${U("connect.head")}</h2>${connections}
${c.bridges ? `<p><a href="${ctx.url("refreshers", c)}">${U("connect.refreshers")}</a></p>` : ""}</section>
<section aria-labelledby="outline-h"><h2 id="outline-h">${U("course.outlineHead", { n: units.length })}</h2>
<p class="sub">${U("course.outlineSub")}</p>
<ol class="unit-rows">${units.map(unitBlock).join("")}</ol></section>
<section class="band band-plain" aria-labelledby="more-h"><h2 id="more-h">${U("course.moreHead")}</h2>
<ul class="link-list">
${c.exhibition ? `<li><a href="${ctx.url("exhibition", c)}">${U("course.exhibition")}</a> <span class="l-m">${mins(ctx, c.exhibition.minutes)}</span></li>` : ""}
${c.podcast ? `<li><a href="${ctx.url("podcast", c)}">${U("course.podcast")}</a></li>` : ""}
<li><a href="${ctx.url("print", c)}">${U("course.print")}</a></li>
<li><a href="${ctx.url("answers", c)}">${U("course.answers")}</a></li>
${c.adults ? `<li><a href="${adultsOf(ctx, c)}">${U("home.adults")}</a></li>` : ""}${ctx.many ? `
<li><a href="${exploreOf(ctx, c)}">${U("nav.explore")}</a></li>
<li><a href="${practiceOf(ctx, c)}">${U("nav.practice")}</a></li>` : ""}
</ul>
<div class="offline-box js-only" data-offline hidden></div>
</section>
${c.podcast_video ? `<section aria-labelledby="podcast-video-h"><h2 id="podcast-video-h">${U("course.podcastVideoHead")}</h2>
<p>${U("course.podcastVideoNote")}</p>
<h3 lang="en">${esc(c.podcast_video.title)}</h3>
<ul class="link-list"><li><a href="${esc(c.podcast_video.youtube)}" rel="noopener">${U("course.podcastVideoWatch")}</a></li></ul></section>` : ""}
${c.book ? `<section aria-labelledby="book-h"><h2 id="book-h">${U("course.bookHead")}</h2>
<p>${U("course.bookNote")}</p>
<h3 lang="en">${esc(c.book.title)}</h3>
<p>${U("course.bookMeta")}</p>
<p>${U("course.bookDisclosure")}</p>
<ul class="link-list"><li><a href="${esc(c.book.ebook)}" rel="noopener">${U("course.bookEbook")}</a></li>
<li><a href="${esc(c.book.paperback)}" rel="noopener">${U("course.bookPaperback")}</a></li></ul>
<p class="note">${U("course.bookPricing")}</p></section>` : ""}
<p class="licence">${inline(c.licence)}</p>
${reviewNote(ctx, c)}`;
  const path = ctx.url("course", c);
  return {
    path,
    html: shell(ctx, {
      path, kind: "course", section: "course", title: c.title, desc: c.lede, crumbs: [crumbHome(ctx), { href: ctx.url("grade", c), html: U("grade.n", { n: gradeOf(ctx, c).number }) }, here(esc(c.short))], main,
      jsonld: { "@context": "https://schema.org", "@type": "Course", name: c.title, description: plain(c.about), url: `${HOST}${path}`, inLanguage: "en", isAccessibleForFree: true, educationalLevel: `Grade ${gradeOf(ctx, c).number} (suggested starting point)`, provider: { "@type": "Organization", name: "Islam Museum", url: `${MUSEUM}/` }, usageInfo: `${HOST}${ctx.url("sources")}`, hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: workload(ctx, c) } },
    }),
  };
}

/** An ISO 8601 duration: every unit (lessons, investigation, one check) and the final exhibition. */
function workload(ctx, c) {
  const n = c.unitRecords.reduce((sum, u) => sum + unitMinutes(c, u, checkMinutes(ctx, c)), 0) + (c.exhibition?.minutes ?? 0);
  return `PT${Math.floor(n / 60) ? `${Math.floor(n / 60)}H` : ""}${n % 60 ? `${n % 60}M` : ""}`;
}

// ---- unit --------------------------------------------------------------------------------------
export function unitPage(ctx, c, u) {
  const { U } = ctx;
  const ls = lessonsOf(c, u);
  const main = `<header class="page-head unit-head">
<p class="eyebrow">${esc(c.short)} · ${U("unit.n", { n: u.number })}${draftTag(ctx, u)}</p>
<h1>${inline(u.title)}</h1>
<p class="lede">${inline(u.intro)}</p>
<p class="meta">${U("unit.time", { n: unitMinutes(c, u, checkMinutes(ctx, c)) })}</p>
</header>
${ctx.picture(u.key_visual) || ctx.svg(u.key_visual, { optional: true }) ? renderBlock({ type: "figure", asset: u.key_visual }, ctx).replace(/class="fig( fig-pic)?"/, 'class="fig unit-art$1"') : ""}
<section aria-labelledby="ls-h"><h2 id="ls-h">${U("unit.lessonsHead")}</h2>
<ol class="lesson-cards">${ls.map((l) => `<li>${card(ctx.url("lesson", c, l), `<span class="card-n">${U("lesson.n", { n: l.number })} · ${mins(ctx, l.minutes)}</span><span class="card-t">${inline(l.question)}</span><span class="card-meta">${inline(l.title)}</span>`, "lesson-card")}</li>`).join("")}</ol>
<p class="note">${U("unit.anyOrder")}</p></section>
<section aria-labelledby="then-h"><h2 id="then-h">${U("unit.thenHead")}</h2>
<ul class="link-list">
<li><a href="${ctx.url("investigation", c, u)}">${U("unit.investigation")}: ${inline(u.investigation.title)}</a> <span class="l-m">${mins(ctx, u.investigation.minutes)}</span></li>
<li><a href="${ctx.url("check", c, u, "a")}">${U("unit.check")}</a> <span class="l-m">${mins(ctx, checkMinutes(ctx, c))}</span> · <a href="${ctx.url("check", c, u, "b")}">${U("unit.checkOther")}</a></li>
<li><a href="${ctx.url("summary", c, u)}">${U("unit.summary")}</a></li>
</ul></section>
${reviewNote(ctx, u)}
<p class="pager">${pager(ctx, c, u)}</p>`;
  const path = ctx.url("unit", c, u);
  return { path, html: shell(ctx, { path, kind: "unit", band: bandOf(ctx, c), section: "course", title: `${ctx.text("unit.n", { n: u.number })}: ${plain(u.title)}`, desc: plain(u.intro), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("unit.n", { n: u.number }))], main }) };
}
function pager(ctx, c, u) {
  const us = unitsOf(c); const i = us.indexOf(u);
  const a = us[i - 1], b = us[i + 1];
  return `${a ? `<a class="pager-a" rel="prev" href="${ctx.url("unit", c, a)}">${icon("back", true)}<span>${ctx.U("unit.n", { n: a.number })}: ${inline(a.title)}</span></a>` : "<span></span>"}${b ? `<a class="pager-a pager-next" rel="next" href="${ctx.url("unit", c, b)}"><span>${ctx.U("unit.n", { n: b.number })}: ${inline(b.title)}</span>${icon("next", true)}</a>` : c.exhibition ? `<a class="pager-a pager-next" href="${ctx.url("exhibition", c)}"><span>${ctx.U("course.exhibition")}</span>${icon("next", true)}</a>` : ""}`;
}

// ---- lesson ------------------------------------------------------------------------------------
export function lessonPage(ctx, c, l) {
  const { U, A } = ctx;
  const u = unitOf(c, l);
  const lessons = allLessons(c); const i = lessons.indexOf(l);
  const next = lessons[i + 1], prev = lessons[i - 1];
  const inUnit = lessonsOf(c, u); const pos = inUnit.indexOf(l) + 1;
  const bctx = { ...ctx, course: c, recordId: l.id, outcomeId: l.outcome.id, terms: l.terms, h: 3 };
  const total = l.steps.length;
  const unitHref = u ? ctx.url("unit", c, u) : ctx.url("course", c);
  const stepGo = (k) => {
    const p = l.steps[k - 1], n = l.steps[k + 1];
    return `<p class="step-go js-only">${p ? `<button type="button" class="btn btn-quiet" data-go="step-${p.id}">${icon("back", true)}${U("lesson.back")}</button>` : "<span></span>"}<button type="button" class="btn btn-main" data-go="${n ? `step-${n.id}` : "finish"}"><span>${n ? `${U("lesson.nextStep")}: <span lang="en">${inline(n.title)}</span>` : U("lesson.finish")}</span>${icon("next", true)}</button></p>`;
  };
  const steps = l.steps.map((s, k) => `<section class="step" id="step-${s.id}" data-step="${s.id}" aria-labelledby="step-${s.id}-h" tabindex="-1">
<h2 id="step-${s.id}-h"><span class="step-n">${U("lesson.stepOf", { n: k + 1, total })}</span> <span class="step-t">${inline(s.title)}</span></h2>
${renderBlocks(s.blocks, bctx)}
${stepGo(k)}
</section>`).join("\n");

  const recall = l.recall.map((r) => `<li><details class="recall" data-recall="${r.id}"><summary>${inline(r.q)}</summary><p>${inline(r.a)}</p></details></li>`).join("");
  const explore = (l.explore ?? []).map((x) => `<details class="more explore"><summary>${U("lesson.exploreHead")}: ${inline(x.title)}</summary>${prose(x.text)}${x.source ? `<p class="credit">${sourceLabel(x.source, ctx)} · <a href="${ctx.url("sources")}">${U("source.seeRegister")}</a></p>` : ""}${x.answer ? `<details class="answer"><summary>${U("act.showMe")}</summary><p>${inline(x.answer)}</p></details>` : ""}</details>`).join("");
  const finish = `<section class="step step-finish" id="finish" data-step="finish" aria-labelledby="finish-h" tabindex="-1">
<h2 id="finish-h">${U("lesson.endHead")}</h2>
<p class="goal-done">${U("lesson.endGoal")} <span lang="en">${inline(l.outcome.can)}.</span></p>
<div class="evidence-note js-only" data-evidence-note role="status"></div>
<div class="end-grid">
<section aria-labelledby="recall-h"><h3 id="recall-h">${U("lesson.recallHead")}</h3><p class="sub">${U("lesson.recallSub")}</p><ul class="recall-list">${recall}</ul></section>
${l.terms.length ? `<section aria-labelledby="words-h"><h3 id="words-h">${U("lesson.wordsHead")}</h3><dl class="words">${l.terms.map((t) => `<div><dt>${esc(t.term)}</dt><dd>${inline(t.plain)}</dd></div>`).join("")}</dl></section>` : ""}
</div>
${explore}
<details class="more paper"><summary>${U("lesson.paperHead")}: ${inline(l.paper.title)}</summary>${prose(l.paper.text)}<p><a href="${ctx.url("print", c)}#${domId(l.id)}">${U("lesson.printLink")}</a> · <a href="${ctx.url("answers", c)}#${domId(l.id)}">${U("lesson.answersLink")}</a></p></details>
<section aria-labelledby="src-h"><h3 id="src-h">${U("lesson.sourcesHead")}</h3><ul class="src-list">${l.sources.map((s) => `<li>${sourceLabel(s, ctx)}</li>`).join("")}</ul><p><a href="${ctx.url("sources")}">${U("source.seeRegister")}</a></p></section>
<nav class="next-choices" ${A("aria-label", "lesson.nextHead")}>
<h3>${U("lesson.nextHead")}</h3>
<ul>
${next ? `<li><a class="btn btn-main" href="${ctx.url("lesson", c, next)}" rel="next"><span>${U("lesson.nextLesson")}: <span lang="en">${inline(next.question)}</span></span>${icon("next", true)}</a></li>` : c.exhibition ? `<li><a class="btn btn-main" href="${ctx.url("exhibition", c)}">${U("course.exhibition")}${icon("next", true)}</a></li>` : ""}
<li><a class="btn" href="${unitHref}">${U("lesson.backToUnit")}</a></li>
${u ? `<li><a class="btn" href="${ctx.url("check", c, u, "a")}">${U("unit.check")}</a></li>` : ""}
<li><a class="btn" href="${practiceOf(ctx, c)}">${U("nav.practice")}</a></li>
</ul>
</nav>
${reviewNote(ctx, l)}
</section>`;

  const contents = `<ol class="contents-list" lang="en" dir="ltr">${l.steps.map((s, k) => `<li><a href="#step-${s.id}" data-go="step-${s.id}"><span class="c-n">${k + 1}</span> ${inline(s.title)}${s.minutes ? ` <span class="l-m">${mins(ctx, s.minutes)}</span>` : ""}</a></li>`).join("")}<li><a href="#finish" data-go="finish"><span class="c-n">${icon("next", true)}</span> ${U("lesson.endShort")}</a></li></ol>`;

  const main = `<article class="lesson" data-lesson="${l.id}" data-unit="${l.unit}" data-course="${c.id}" data-outcome="${l.outcome.id}" data-recall="${l.recall.map((r) => r.id).join(" ")}" data-title="${esc(l.title)}">
<header class="lesson-head">
<p class="eyebrow">${u ? `<a href="${unitHref}">${U("unit.n", { n: u.number })} · <span lang="en">${inline(u.title)}</span></a> · ${U("lesson.ofUnit", { n: pos, total: inUnit.length })}` : `<a href="${unitHref}">${esc(c.short)}</a>`}${draftTag(ctx, l)}</p>
<h1>${inline(l.title)}</h1>
<p class="lesson-q">${inline(l.question)}</p>
<p class="meta">${mins(ctx, l.minutes)} · ${U("lesson.stepsCount", { n: total })}</p>
<p class="goal"><span class="goal-label">${U("lesson.goal")}</span> ${inline(l.outcome.can)}.</p>
${l.adult_note ? `<details class="adult-note"><summary>${U("young.adult")}</summary><p>${inline(l.adult_note)}</p></details>\n` : ""}<details class="orient"><summary>${U("lesson.where")}</summary>
<p>${U("lesson.whereText", { n: l.number, total: c.units.length * 4 })} <span lang="en">${esc(c.title)}.</span> ${U("lesson.whereFree")}</p>
<p><a href="${unitHref}">${U("lesson.backToUnit")}</a> · <a href="${ctx.url("course", c)}">${U("lesson.seeCourse")}</a>${l.number !== 1 ? ` · <a href="${ctx.url("lesson", c, lessons[0])}">${U("lesson.startCourse")}</a>` : ""}</p>
<p class="orient-out"><a class="museum-link" data-museum href="${MUSEUM}/en/">${U("nav.museum")}</a></p>
</details>
</header>
<nav class="lesson-steps" ${A("aria-label", "lesson.stepsNav")}>${contents}</nav>
${steps}
${finish}
</article>`;

  // The youngest readers (Grades 1 and 2) meet "Listen" first in the bar: first in the page's order, so first
  // for a keyboard and a screen reader too, not only to the eye.
  const band = bandOf(ctx, c);
  const listenBtn = `<button type="button" class="lb" data-lb="listen" hidden aria-pressed="false">${icon("listen")}${U("lesson.listen")}</button>`;
  const lessonBar = `<nav class="lesson-bar js-only" data-chrome ${A("aria-label", "lesson.barLabel")}>
${band === "1-2" ? `${listenBtn}\n` : ""}<a class="lb" href="${unitHref}">${icon("back", true)}${U("lesson.unitShort")}</a>
<button type="button" class="lb lb-steps" data-lb="contents" aria-haspopup="dialog">${icon("list")}<span data-step-count>${U("lesson.stepOf", { n: 1, total })}</span></button>
${band === "1-2" ? "" : `${listenBtn}\n`}<button type="button" class="lb" data-lb="help" aria-haspopup="dialog">${icon("help")}${U("nav.helpShort")}</button>
<button type="button" class="lb lb-next" data-lb="next">${U("lesson.next")}${icon("next", true)}</button>
</nav>
<dialog class="sheet" id="lesson-contents" data-chrome aria-labelledby="lc-h">
<h2 id="lc-h">${U("lesson.contentsHead")}</h2>
${contents}
<p><label class="switch"><input type="checkbox" data-all-steps> ${U("lesson.allSteps")}</label></p>
<form method="dialog"><button class="btn">${U("act.close")}</button></form>
</dialog>
<dialog class="sheet" id="lesson-help" data-chrome aria-labelledby="lh-h">
<h2 id="lh-h">${U("lessonHelp.head")}</h2>
<ul class="help-list">
<li>${U("lessonHelp.hint")}</li>
<li>${U("lessonHelp.show")}</li>
<li>${U("lessonHelp.skip")}</li>
<li>${U("lessonHelp.adult")}</li>
</ul>
<div data-settings-mount></div>
<p><a href="${ctx.url("help")}">${U("lessonHelp.more")}</a></p>
<form method="dialog"><button class="btn">${U("act.close")}</button></form>
</dialog>`;

  const path = ctx.url("lesson", c, l);
  return {
    path,
    html: shell(ctx, {
      path, kind: "lesson", band, section: "course", title: `${plain(l.title)}: ${plain(l.question)}`, desc: `${plain(l.question)} ${ctx.text("lesson.descTail", { n: l.minutes })}`, lessonBar,
      crumbs: [crumbHome(ctx), crumbCourse(ctx, c), ...(u ? [crumbUnit(ctx, c, u)] : []), here(`<span lang="en">${inline(l.title)}</span>`)], main,
      jsonld: { "@context": "https://schema.org", "@type": "LearningResource", name: l.title, description: plain(l.question), url: `${HOST}${path}`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: "lesson", timeRequired: `PT${l.minutes}M`, teaches: l.outcome.can, educationalLevel: `Grade ${gradeOf(ctx, c).number} (suggested starting point)`, isPartOf: { "@type": "Course", name: c.title, url: `${HOST}${ctx.url("course", c)}` }, ...(l.sources.some((s) => s.startsWith("q:")) ? {} : { license: OWN_LICENCE }), usageInfo: `${HOST}${ctx.url("sources")}`, dateModified: l.updated },
    }),
  };
}

// ---- investigation -----------------------------------------------------------------------------
export function investigationPage(ctx, c, u) {
  const { U } = ctx; const v = u.investigation;
  const bctx = { ...ctx, course: c, recordId: v.id, outcomeId: null, terms: [], h: 3 };
  const main = `<article class="lesson investigation" data-record="${v.id}">
<header class="lesson-head">
<p class="eyebrow"><a href="${ctx.url("unit", c, u)}">${U("unit.n", { n: u.number })} · <span lang="en">${inline(u.title)}</span></a> · ${U("unit.investigation")}${draftTag(ctx, u)}</p>
<h1>${inline(v.title)}</h1>
<p class="lede">${inline(v.brief)}</p>
<p class="meta">${mins(ctx, v.minutes)}</p>
</header>
${v.steps.map((s, k) => `<section class="step" id="step-${s.id}" aria-labelledby="step-${s.id}-h"><h2 id="step-${s.id}-h"><span class="step-n">${U("lesson.stepOf", { n: k + 1, total: v.steps.length })}</span> <span class="step-t">${inline(s.title)}</span></h2>${renderBlocks(s.blocks, bctx)}</section>`).join("\n")}
<section class="step" aria-labelledby="prod-h"><h2 id="prod-h">${U("invest.product")}</h2><p>${inline(v.product)}</p>
<h3>${U("invest.selfCheck")}</h3><ul class="criteria">${v.self_check.map((s, k) => `<li><label><input type="checkbox" name="sc${k}"> <span>${inline(s)}</span></label></li>`).join("")}</ul>
<p class="act-how">${U("selfcheck.note")}</p>
<details class="more paper"><summary>${U("lesson.paperHead")}</summary><p>${inline(v.paper)}</p></details></section>
<nav class="next-choices"><ul><li><a class="btn btn-main" href="${ctx.url("check", c, u, "a")}">${U("unit.check")}${icon("next", true)}</a></li><li><a class="btn" href="${ctx.url("unit", c, u)}">${U("lesson.backToUnit")}</a></li></ul></nav>
</article>`;
  const path = ctx.url("investigation", c, u);
  return { path, html: shell(ctx, { path, kind: "investigation", band: bandOf(ctx, c), section: "course", title: `${plain(v.title)} (${ctx.text("unit.investigation")})`, desc: plain(v.brief), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), crumbUnit(ctx, c, u), here(U("unit.investigation"))], main }) };
}

// ---- unit check --------------------------------------------------------------------------------
export function checkPage(ctx, c, u, which) {
  const { U } = ctx; const form = u.checks[which]; const other = which === "a" ? "b" : "a";
  const items = form.items.map((it, k) => {
    const { id, goal, kind, rationale, show, ...blk } = it;
    const html = renderBlock({ ...blk, id: `i${k + 1}`, evidence: "independent" }, { ...ctx, recordId: form.id, outcomeId: goal === "transfer" ? null : goal, terms: [], h: 2 });
    return `<li class="check-item" data-kind="${kind}"><p class="item-n">${U("check.itemOf", { n: k + 1, total: form.items.length })} · ${U("check.kind." + kind)}</p>${show ? shownSource(show, { ...ctx, h: 3 }) : ""}${html}</li>`;
  }).join("\n");
  const main = `<article class="lesson check" data-check="${form.id}">
<header class="lesson-head">
<p class="eyebrow"><a href="${ctx.url("unit", c, u)}">${U("unit.n", { n: u.number })} · <span lang="en">${inline(u.title)}</span></a> · ${U("unit.check")}${draftTag(ctx, u)}</p>
<h1>${inline(form.title)}</h1>
<p class="lede">${U("check.lede")}</p>
<p class="meta">${mins(ctx, checkMinutes(ctx, c))} · ${U("check.noTimer")}</p>
</header>
<ol class="check-items">${items}</ol>
<section class="check-end" aria-labelledby="ce-h"><h2 id="ce-h">${U("check.endHead")}</h2>
<div class="check-out js-only" data-check-out role="status"></div>
<p>${U("check.endText")}</p>
<nav class="next-choices"><ul>
<li><a class="btn btn-main" href="${ctx.url("check", c, u, other)}">${U("check.tryOther")}</a></li>
<li><a class="btn" href="${ctx.url("summary", c, u)}">${U("unit.summary")}</a></li>
<li><a class="btn" href="${ctx.url("answers", c)}#${domId(form.id)}">${U("lesson.answersLink")}</a></li>
<li><a class="btn" href="${ctx.url("unit", c, u)}">${U("lesson.backToUnit")}</a></li>
</ul></nav></section>
</article>`;
  const path = ctx.url("check", c, u, which);
  return { path, html: shell(ctx, { path, kind: "check", band: bandOf(ctx, c), section: "course", title: `${plain(form.title)} (${ctx.text("unit.n", { n: u.number })})`, desc: ctx.text("check.lede"), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), crumbUnit(ctx, c, u), here(U("unit.check"))], main }) };
}

// ---- unit summary ------------------------------------------------------------------------------
export function summaryPage(ctx, c, u) {
  const { U } = ctx; const ls = lessonsOf(c, u);
  // A word that several lessons of a unit introduce is listed once, with its first meaning.
  const terms = ls.flatMap((l) => l.terms.map((t) => ({ ...t, lesson: l }))).filter((t, i, all) => all.findIndex((o) => o.term.toLowerCase() === t.term.toLowerCase()) === i);
  const sources = [...new Set(ls.flatMap((l) => l.sources))];
  const main = `<article class="summary">
<header class="page-head"><p class="eyebrow"><a href="${ctx.url("unit", c, u)}">${U("unit.n", { n: u.number })} · <span lang="en">${inline(u.title)}</span></a>${draftTag(ctx, u)}</p>
<h1>${U("unit.summary")}</h1></header>
<section aria-labelledby="sp-h"><h2 id="sp-h">${U("summary.points")}</h2><ul class="points">${u.summary_points.map((p) => `<li>${inline(p)}</li>`).join("")}</ul></section>
<section class="mistake" aria-labelledby="mk-h"><h2 id="mk-h">${U("summary.mistake")}</h2><p><strong>${inline(u.likely_error)}</strong></p><p>${inline(u.repair)}</p></section>
<section aria-labelledby="can-h"><h2 id="can-h">${U("summary.canHead")}</h2><ul class="cans">${ls.map((l) => `<li data-outcome-state="${l.outcome.id}"><a href="${ctx.url("lesson", c, l)}">${inline(l.title)}</a>: ${inline(l.outcome.can)}.</li>`).join("")}</ul></section>
${terms.length ? `<section aria-labelledby="w-h"><h2 id="w-h">${U("summary.words")}</h2><dl class="words">${terms.map((t) => `<div><dt>${esc(t.term)}</dt><dd>${inline(t.plain)}</dd></div>`).join("")}</dl></section>` : ""}
<section aria-labelledby="rc-h"><h2 id="rc-h">${U("lesson.recallHead")}</h2><ul class="recall-list">${ls.flatMap((l) => l.recall).map((r) => `<li><details class="recall" data-recall="${r.id}"><summary>${inline(r.q)}</summary><p>${inline(r.a)}</p></details></li>`).join("")}</ul></section>
<section aria-labelledby="ho-h"><h2 id="ho-h">${U("summary.handout")}: ${inline(u.handout.title)}</h2>${prose(u.handout.task)}${u.handout.needs ? `<p class="note">${U("summary.needs")} ${inline(u.handout.needs)}</p>` : ""}<p class="js-only"><button type="button" class="btn" data-print>${icon("print")}${U("act.print")}</button></p></section>
<section aria-labelledby="ss-h"><h2 id="ss-h">${U("lesson.sourcesHead")}</h2><ul class="src-list">${sources.map((s) => `<li>${sourceLabel(s, ctx)}</li>`).join("")}</ul></section>
<p class="pager">${pager(ctx, c, u)}</p>
</article>`;
  const path = ctx.url("summary", c, u);
  return { path, html: shell(ctx, { path, kind: "summary", band: bandOf(ctx, c), section: "course", title: `${ctx.text("unit.summary")}: ${plain(u.title)}`, desc: plain(u.summary_points[0]), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), crumbUnit(ctx, c, u), here(U("unit.summary"))], main }) };
}

// ---- refreshers (bridge cards) -----------------------------------------------------------------
export function refreshersPage(ctx, c) {
  const { U } = ctx; const b = c.bridges;
  const main = `<header class="page-head"><h1>${U("bridges.head")}</h1><p class="lede">${inline(b.intro)}</p></header>
<ol class="bridge-cards">${b.cards.map((cd) => `<li class="bridge" id="${domId(cd.id)}"><h2>${inline(cd.title)} <span class="l-m">${mins(ctx, cd.minutes)}</span></h2>
${prose(cd.idea)}
${renderBlock({ ...cd.question, type: "choice", id: "q", evidence: "predict" }, { ...ctx, recordId: cd.id, outcomeId: null, terms: [], h: 3 })}
<details class="more"><summary>${U("bridges.example")}</summary>${prose(cd.example)}</details>
<p class="note">${U("bridges.usedIn")} ${inline(cd.used_in)}</p></li>`).join("\n")}</ol>
<nav class="next-choices"><ul><li><a class="btn btn-main" href="${ctx.url("lesson", c, allLessons(c)[0])}">${U("home.start", { n: allLessons(c)[0].minutes })}</a></li><li><a class="btn" href="${ctx.url("course", c)}">${U("lesson.seeCourse")}</a></li></ul></nav>`;
  const path = ctx.url("refreshers", c);
  return { path, html: shell(ctx, { path, kind: "refreshers", band: bandOf(ctx, c), section: "course", title: ctx.text("bridges.head"), desc: plain(b.intro), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("bridges.head"))], main }) };
}

// ---- exhibition --------------------------------------------------------------------------------
export function exhibitionPage(ctx, c) {
  const { U } = ctx; const x = c.exhibition;
  const pick = (name, list, extra = (/** @type {any} */ _card) => "") => `<fieldset class="pick"><legend>${U("exhibit." + name)}</legend>${list.map((cd) => `<label class="pick-card"><input type="radio" name="pick-${name}" value="${esc(cd.id)}"> <span class="pick-t"><strong>${inline(cd.label)}</strong>${cd.ref ? ` <span class="l-m">${sourceLabel(cd.ref, ctx)}</span>` : ""}<span class="pick-p">${inline(cd.prompt)}</span>${extra(cd)}</span></label>`).join("")}</fieldset>`;
  const main = `<article class="lesson exhibition" data-record="${x.id}">
<header class="lesson-head"><p class="eyebrow"><a href="${ctx.url("course", c)}">${esc(c.short)}</a>${draftTag(ctx, x)}</p>
<h1>${inline(x.title)}</h1><p class="meta">${mins(ctx, x.minutes)}</p>${prose(x.intro, "lede")}</header>
<section class="step"><h2>${U("exhibit.how")}</h2><ol class="how-steps">${x.steps.map((s) => `<li><strong>${inline(s.title)}</strong> ${inline(s.text)}</li>`).join("")}</ol></section>
<section class="step"><h2>${U("exhibit.choose")}</h2>
<form class="exhibit-form" data-exhibit>
${pick("sources", x.cards.sources)}
${pick("places", x.cards.places, (cd) => `<span class="pick-c">${inline(cd.caution)}</span>`)}
${pick("cases", x.cards.cases)}
<p class="act-how">${U("exhibit.private")}</p>
<p class="js-only"><button type="button" class="btn" data-print>${icon("print")}${U("exhibit.printSheet")}</button></p>
</form></section>
<section class="step"><h2>${U("exhibit.exampleHead")}</h2>
<dl class="example-dl"><div><dt>${U("exhibit.theme")}</dt><dd>${inline(x.example.theme)}</dd></div><div><dt>${U("exhibit.sources")}</dt><dd>${inline(x.example.source)}</dd></div><div><dt>${U("exhibit.places")}</dt><dd>${inline(x.example.place)}</dd></div><div><dt>${U("exhibit.cases")}</dt><dd>${inline(x.example.case)}</dd></div><div><dt>${U("exhibit.link")}</dt><dd>${inline(x.example.link)}</dd></div></dl></section>
<section class="step"><h2>${U("exhibit.modelsHead")}</h2>
${x.models.map((m) => `<figure class="model model-${m.level}"><figcaption>${U("rubric." + m.level)}</figcaption><blockquote><p>${inline(m.label)}</p></blockquote><p class="note">${inline(m.comment)}</p></figure>`).join("")}</section>
<section class="step"><h2>${U("exhibit.rubricHead")}</h2><p>${U("exhibit.rubricSub")}</p>
<div class="table-wrap" tabindex="0" role="group" aria-label="${esc(ctx.text("exhibit.rubricHead"))}"><table class="compare rubric"><thead><tr><td></td><th scope="col">${U("rubric.look")}</th><th scope="col">${U("rubric.clear")}</th><th scope="col">${U("rubric.strong")}</th></tr></thead>
<tbody>${x.rubric.map((r) => `<tr><th scope="row">${inline(r.criterion)}</th><td>${inline(r.look)}</td><td>${inline(r.clear)}</td><td>${inline(r.strong)}</td></tr>`).join("")}</tbody></table></div>
<details class="more paper"><summary>${U("lesson.paperHead")}</summary><p>${inline(x.paper)}</p></details></section>
${reviewNote(ctx, x)}
</article>`;
  const path = ctx.url("exhibition", c);
  return { path, html: shell(ctx, { path, kind: "exhibition", band: bandOf(ctx, c), section: "course", title: plain(x.title), desc: ctx.latin(plain(x.intro)).slice(0, 200), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("course.exhibition"))], main }) };
}

// ---- answers -----------------------------------------------------------------------------------
export function answersPage(ctx, c) {
  const { U } = ctx;
  const lessonAns = (l) => `<section id="${domId(l.id)}"><h3>${U("lesson.n", { n: l.number })}: ${inline(l.title)}</h3>${activitiesOf(l.steps).map((b) => answerOf(b, ctx)).join("")}
<p class="ans-q">${U("lesson.recallHead")}</p><ul>${l.recall.map((r) => `<li>${inline(r.q)} <strong>${inline(r.a)}</strong></li>`).join("")}</ul>
${(l.explore ?? []).filter((x) => x.answer).map((x) => `<p class="ans-q">${inline(x.title)}</p><p>${inline(x.answer)}</p>`).join("")}</section>`;
  const checkAns = (form) => `<section id="${domId(form.id)}"><h3>${inline(form.title)}</h3>${form.items.map((it, k) => { const { id, goal, kind, rationale, show, ...blk } = it; return `<div class="ans-item"><p class="item-n">${U("check.itemOf", { n: k + 1, total: 5 })} · ${U("check.kind." + kind)}</p>${answerOf(blk, ctx)}<p class="rationale"><span class="about-label">${U("answers.why")}</span> ${inline(rationale)}</p></div>`; }).join("")}</section>`;
  const main = `<header class="page-head"><h1>${U("course.answers")}</h1><p class="lede">${U("answers.lede")}</p></header>
${unitsOf(c).map((u) => `<section class="ans-unit"><h2>${U("unit.n", { n: u.number })}: ${inline(u.title)}</h2>
${lessonsOf(c, u).map(lessonAns).join("")}
<section id="${domId(u.investigation.id)}"><h3>${U("unit.investigation")}: ${inline(u.investigation.title)}</h3>${activitiesOf(u.investigation.steps).map((b) => answerOf(b, ctx)).join("")}</section>
${checkAns(u.checks.a)}${checkAns(u.checks.b)}</section>`).join("\n")}
${allLessons(c).filter((l) => !unitOf(c, l)).map(lessonAns).join("")}`;
  const path = ctx.url("answers", c);
  return { path, html: shell(ctx, { path, kind: "answers", section: "course", title: `${ctx.text("course.answers")}: ${c.short}`, desc: ctx.text("answers.lede"), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("course.answers"))], main }) };
}

// ---- text-only print pack ------------------------------------------------------------------------
export function printPage(ctx, c) {
  const { U } = ctx;
  const PRINTED = { eager: true };
  const textOf = (b) => {
    switch (b.type) {
      case "story": case "text": return prose(b.text);
      case "safety": return `<p><strong>${inline(b.title)}.</strong></p>${prose(b.text)}`;
      case "gloss": return "";
      case "source": { if (!b.ref.startsWith("q:")) { const r = ctx.site.hadith.reports.find((x) => `h:${x.id}` === b.ref); return `<p><strong>${esc(r.collection)} ${esc(r.number)}.</strong> ${inline(r.about)}</p>${prose(b.teach)}`; } const { verses, label } = verseList(b.ref, ctx); return `<p><strong>${esc(label)}.</strong></p>${verses.map((v) => `<p class="ar quran" lang="ar" dir="rtl">${verseHtml(v, ctx.site.quran)}</p><p>${esc(v.en)}</p>`).join("")}${prose(b.teach)}${b.applies ? prose(b.applies) : ""}`; }
      case "example": return `<p><strong>${inline(b.title)}.</strong> ${inline(b.setup)}</p><ul>${b.moves.map((m) => `<li><strong>${inline(m.label)}:</strong> ${inline(m.text)}</li>`).join("")}</ul>`;
      // A generated picture is printed, small, above the words that say what it shows. A drawing stays words only.
      case "figure": { const a = ctx.asset(b.asset); return `${ctx.picture(a.id) ? `<p class="print-pic">${pictureHtml(ctx, a.id, PRINTED)}</p>` : ""}<p><em>${U("fig.pictureSays")}</em> ${inline(b.state === "after" ? a.alt_after : a.alt_before)}</p>`; }
      case "choice": return `<p class="ask">${inline(b.prompt)}</p><ul class="boxes">${b.options.map((o) => `<li>${pictureHtml(ctx, o.picture, PRINTED)}${inline(o.text)}</li>`).join("")}</ul>`;
      case "sort": return `<p class="ask">${inline(b.prompt)} (${b.categories.map((x) => plain(x.label)).join(" / ")})</p><ul class="boxes">${b.items.map((o) => `<li>${pictureHtml(ctx, o.picture, PRINTED)}${inline(o.text)}</li>`).join("")}</ul>`;
      case "order": return `<p class="ask">${inline(b.prompt)}</p><ul class="boxes">${b.items.map((o) => `<li>${pictureHtml(ctx, o.picture, PRINTED)}${inline(o.text)}</li>`).join("")}</ul>`;
      case "case": return `<p class="ask">${inline(b.prompt)}</p><ul>${b.branches.map((br) => `<li><strong>${inline(br.label)}.</strong> ${inline(br.outcome)}</li>`).join("")}</ul>`;
      case "inspect": return `<p class="ask">${inline(b.prompt)}</p><ul>${b.clues.map((x) => `<li><strong>${inline(x.label)}:</strong> ${inline(x.reveal)}</li>`).join("")}</ul>`;
      case "listen": return `${prose(b.intro)}${b.phrases.map((p) => { const { verses, label } = verseList(p.ref, ctx); return `<p><strong>${esc(label)}</strong></p>${verses.map((v) => `<p class="ar quran" lang="ar" dir="rtl">${verseHtml(v, ctx.site.quran)}</p><p>${esc(v.en)}</p>`).join("")}<p>${inline(p.gist)}</p>`; }).join("")}`;
      case "teachback": return `<p class="ask">${inline(b.prompt)}</p>`;
      case "selfcheck": return `<p class="ask">${inline(b.prompt)}</p><ul class="boxes">${b.criteria.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`;
      case "compare": return `<table class="compare"><thead><tr><td></td>${b.columns.map((x) => `<th>${inline(x)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr><th>${inline(r.label)}</th>${r.cells.map((x) => `<td>${inline(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      case "sequence": return `${b.title ? `<p><strong>${inline(b.title)}</strong></p>` : ""}<ol>${b.items.map((x) => `<li>${x.label ? `<strong>${inline(x.label)}</strong> ` : ""}${inline(x.text)}</li>`).join("")}</ol>`;
      case "more": return "";
      case "verse": case "words": return renderBlock(b, { ...ctx, course: c, h: 4 });
      default: return "";
    }
  };
  const lessonPrint = (l) => `<section class="print-lesson" id="${domId(l.id)}"><h3>${U("lesson.n", { n: l.number })}: ${inline(l.title)}</h3><p class="lesson-q">${inline(l.question)}</p>
${l.adult_note ? `<p class="note adult-note"><strong>${U("young.adult")}:</strong> ${inline(l.adult_note)}</p>\n` : ""}${l.terms.length ? `<p><strong>${U("lesson.wordsHead")}:</strong> ${l.terms.map((t) => `${esc(t.term)} (${plain(t.plain)})`).join("; ")}.</p>` : ""}
${l.steps.map((s) => `<h4>${inline(s.title)}</h4>${s.blocks.map(textOf).join("\n")}`).join("\n")}
<h4>${U("lesson.paperHead")}: ${inline(l.paper.title)}</h4>${prose(l.paper.text)}</section>`;
  const pack = `<header class="page-head"><h1>${U("course.print")}</h1><p class="lede">${U("print.lede")}</p>
<p class="js-only no-print"><button type="button" class="btn btn-main" data-print>${icon("print")}${U("act.print")}</button></p>
<p class="note">${esc(c.title)} · ${U("foot.edition", { edition: c.edition })} · ${inline(c.licence)}</p>
<p class="note">${U("source.arabicCredit")} <a href="https://tanzil.net" rel="noopener external">tanzil.net</a>. ${U("source.translationCredit")} <a href="${ctx.url("sources")}">${U("foot.sources")}</a>: school.islam.museum${ctx.url("sources")}</p></header>
<div class="print-pack">
${unitsOf(c).map((u) => `<section class="print-unit"><h2>${U("unit.n", { n: u.number })}: ${inline(u.title)}</h2><p>${inline(u.intro)}</p>
${lessonsOf(c, u).map(lessonPrint).join("\n")}
<section class="print-lesson"><h3>${U("unit.investigation")}: ${inline(u.investigation.title)}</h3><p>${inline(u.investigation.brief)}</p><p>${inline(u.investigation.paper)}</p><p><strong>${U("invest.product")}:</strong> ${inline(u.investigation.product)}</p></section>
<section class="print-lesson"><h3>${U("summary.handout")}: ${inline(u.handout.title)}</h3>${prose(u.handout.task)}</section>
<section class="print-lesson"><h3>${inline(u.checks.a.title)}</h3>${u.checks.a.items.map(({ id, goal, kind, rationale, show, ...blk }) => (show ? textOf({ type: "source", ref: show, teach: "" }) : "") + textOf(blk)).join("")}</section></section>`).join("\n")}
${allLessons(c).filter((l) => !unitOf(c, l)).map(lessonPrint).join("\n")}
</div>
<p class="no-print"><a href="${ctx.url("answers", c)}">${U("lesson.answersLink")}</a></p>`;
  // A pack that prints a picture made with an AI image tool says so once, above the pack.
  const main = pack.includes('<img class="pic"') ? pack.replace('<div class="print-pack">', `<p class="note pic-credit">${U("pic.creditMany")}</p>\n<div class="print-pack">`) : pack;
  const path = ctx.url("print", c);
  return { path, html: shell(ctx, { path, kind: "print", band: bandOf(ctx, c), section: "course", title: `${ctx.text("course.print")}: ${c.short}`, desc: ctx.text("print.lede"), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("course.print"))], main }) };
}

// ---- podcast -----------------------------------------------------------------------------------
export function podcastPage(ctx, c) {
  const { U } = ctx; const p = c.podcast;
  const who = (id) => p.voices.find((v) => v.id === id)?.role ?? id;
  const recorded = p.audio.status === "approved";
  // A recording that exists but is not yet approved can be heard in a preview, with a plain warning.
  const hasAudio = recorded || (p.audio.status === "recorded" && ctx.target !== "release");
  const secs = (t) => { const [m, s] = String(t).split(":").map(Number); return m * 60 + s; };
  const lessonOf = (id) => allLessons(c).find((l) => l.id === id);
  // The exact English wording comes from the snapshot, so nobody retypes a verse into a script.
  const quoted = (ref) => { const { verses, label } = verseList(ref, ctx); return `<blockquote class="q-line"><p>${verses.map((v) => esc(v.en)).join(" ")}</p><footer>${esc(label)} · ${U("source.translationCredit")}</footer></blockquote>`; };
  const main = `<article class="podcast">
<header class="page-head"><p class="eyebrow"><a href="${ctx.url("course", c)}">${esc(c.short)}</a>${draftTag(ctx, p)}</p>
<h1>${inline(p.title)}</h1><p class="lede">${inline(p.question)}</p>${prose(p.summary)}
<p class="note">${U("time.minutes", { n: p.target_minutes })} · ${esc(p.episode)} · ${U("course.english")}</p></header>
${c.podcast_video ? `<section aria-labelledby="podcast-video-h"><h2 id="podcast-video-h">${U("course.podcastVideoHead")}</h2>
<p>${U("course.podcastVideoNote")}</p>
<h3 lang="en">${esc(c.podcast_video.title)}</h3>
<ul class="link-list"><li><a href="${esc(c.podcast_video.youtube)}" rel="noopener">${U("course.podcastVideoWatch")}</a></li></ul></section>` : ""}
${hasAudio ? `<section class="player" aria-labelledby="pl-h" data-player><h2 id="pl-h">${U("podcast.listen")}</h2>
${recorded ? "" : `<p class="notice" role="note">${U("podcast.unreviewedAudio")}</p>`}
<audio controls preload="none" src="/media/${esc(p.audio.file)}"></audio>
<p class="player-tools"><span class="js-only speed" role="group" aria-label="${esc(ctx.text("podcast.speed"))}" data-i18n-aria-label="podcast.speed"><span class="speed-l" aria-hidden="true">${U("podcast.speed")}</span>${[["0.75", "0.75×"], ["1", "1×"], ["1.25", "1.25×"]].map(([v, t]) => `<button type="button" class="btn btn-quiet" data-speed="${v}" aria-pressed="${v === "1"}">${t}</button>`).join("")}</span>
<a class="btn btn-quiet" href="/media/${esc(p.audio.file)}" download>${icon("print")}${U("podcast.download")}</a> <a class="btn btn-quiet" href="#ch-h">${U("podcast.transcript")}</a></p>
<p class="note">${inline(p.audio.performers)}</p></section>` : c.podcast_video ? "" : `<p class="notice" role="note">${U("podcast.notRecorded")}</p>`}
<section aria-labelledby="ki-h"><h2 id="ki-h">${U("podcast.ideas")}</h2><ol class="points">${p.key_ideas.map((k) => `<li>${inline(k)}</li>`).join("")}</ol></section>
<section aria-labelledby="ch-h"><h2 id="ch-h" tabindex="-1">${U(hasAudio ? "podcast.transcript" : "podcast.script")}</h2>
${p.chapters.map((ch) => `<section class="chapter" id="${domId(ch.id)}"><h3><span class="l-m">${esc(ch.start)}</span> ${inline(ch.title)}</h3>${hasAudio ? `<p class="js-only"><button type="button" class="btn btn-quiet" data-seek="${secs(ch.start)}">${icon("listen")}${U("podcast.playFrom")}</button></p>` : ""}<p class="note">${U("podcast.action")} ${inline(ch.action)}</p>
<dl class="lines">${ch.lines.map((ln) => `<div><dt>${esc(who(ln.who))}</dt><dd>${ln.text ? inline(ln.text) : ""}${ln.quote ? quoted(ln.quote) : ""}</dd></div>`).join("")}</dl>${(ch.lessons ?? []).map(lessonOf).filter(Boolean).length ? `<p class="deeper">${U("podcast.deeper")} ${(ch.lessons ?? []).map(lessonOf).filter(Boolean).map((l) => `<a href="${ctx.url("lesson", c, l)}">${U("lesson.n", { n: l.number })}: ${inline(l.title)}</a>`).join(" · ")}</p>` : ""}</section>`).join("\n")}</section>
<section aria-labelledby="ps-h"><h2 id="ps-h">${U("lesson.sourcesHead")}</h2><ul class="src-list">${p.sources.map((s) => `<li>${sourceLabel(s, ctx)}</li>`).join("")}</ul></section>
<p class="note">${inline(p.disclosure)}</p>
${reviewNote(ctx, p)}
</article>`;
  const path = ctx.url("podcast", c);
  return { path, html: shell(ctx, { path, kind: "podcast", section: "course", title: plain(p.title), desc: plain(p.summary), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("course.podcast"))], main }) };
}

// ---- explore -----------------------------------------------------------------------------------
const searchBox = (ctx, labelKey = "explore.searchLabel") => `<search class="search js-only" data-search>
<label for="q">${ctx.U(labelKey)}</label>
<div class="search-row"><input id="q" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" ${ctx.A("placeholder", "explore.placeholder")}><button type="button" class="btn" data-search-clear hidden>${ctx.U("explore.clear")}</button></div>
<p class="note">${ctx.U("explore.private")}</p>
<div class="search-out" data-search-out role="status" aria-live="polite"></div>
<ol class="search-results" data-search-results></ol>
</search>`;

/** One course's words, lesson questions and sources. */
function exploreSections(ctx, c) {
  const { U } = ctx;
  const lessons = allLessons(c);
  const words = lessons.flatMap((l) => l.terms.map((t) => ({ ...t, l }))).sort((a, b) => a.term.localeCompare(b.term, "en"));
  const srcMap = new Map();
  for (const l of lessons) for (const s of l.sources) { if (!srcMap.has(s)) srcMap.set(s, []); srcMap.get(s).push(l); }
  return `<section aria-labelledby="xw-h"><h2 id="xw-h">${U("explore.words")}</h2>
<dl class="words words-wide">${words.map((t) => `<div id="word-${domId(t.id)}-${t.l.number}"><dt>${esc(t.term)}</dt><dd>${inline(t.plain)}. <a href="${ctx.url("lesson", c, t.l)}">${U("lesson.n", { n: t.l.number })}</a></dd></div>`).join("")}</dl></section>
<section aria-labelledby="xq-h"><h2 id="xq-h">${U("explore.questions")}</h2>
<ol class="q-list">${lessons.map((l) => `<li value="${l.number}"><a href="${ctx.url("lesson", c, l)}">${inline(l.question)}</a></li>`).join("")}</ol></section>
<section aria-labelledby="xs-h"><h2 id="xs-h">${U("explore.sources")}</h2>
<ul class="src-list">${[...srcMap].map(([s, ls]) => `<li>${sourceLabel(s, ctx)} · ${ls.map((l) => `<a href="${ctx.url("lesson", c, l)}">${U("lesson.n", { n: l.number })}</a>`).join(", ")}</li>`).join("")}</ul>
<p><a href="${ctx.url("sources")}">${U("source.seeRegister")}</a></p></section>`;
}

/** /en/explore/: the search, then the one course's contents, or the list of courses. */
export function explorePage(ctx) {
  const { U } = ctx;
  const main = ctx.many
    ? `<header class="page-head"><h1>${U("nav.explore")}</h1><p class="lede">${U("many.exploreLede")}</p></header>
${searchBox(ctx, "many.searchLabel")}
<section aria-labelledby="courses-h"><h2 id="courses-h">${U("many.courses")}</h2>
${courseCards(ctx, ctx.listed, (c) => ctx.url("courseExplore", c))}</section>`
    : `<header class="page-head"><h1>${U("nav.explore")}</h1><p class="lede">${U("explore.lede")}</p></header>
${searchBox(ctx)}
${exploreSections(ctx, ctx.course)}`;
  const path = ctx.url("explore");
  return { path, html: shell(ctx, { path, kind: "explore", section: "explore", title: ctx.text("nav.explore"), desc: ctx.text(ctx.many ? "many.exploreLede" : "explore.lede"), crumbs: [crumbHome(ctx), here(U("nav.explore"))], main }) };
}

export function courseExplorePage(ctx, c) {
  const { U } = ctx;
  const main = `<header class="page-head"><p class="eyebrow">${esc(c.short)}</p><h1>${U("nav.explore")}</h1><p class="lede">${U("many.courseExploreLede")}</p></header>
${exploreSections(ctx, c)}`;
  const path = ctx.url("courseExplore", c);
  return { path, html: shell(ctx, { path, kind: "explore", section: "explore", title: `${ctx.text("nav.explore")}: ${c.short}`, desc: ctx.text("many.courseExploreLede"), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("nav.explore"))], main }) };
}

// ---- practice ----------------------------------------------------------------------------------
function practiceSections(ctx, c) {
  const { U } = ctx;
  const units = unitsOf(c);
  const cardOf = (r, l) => `<li class="rc" data-recall="${r.id}" data-lesson="${l.id}"><details class="recall"><summary>${inline(r.q)}</summary><p>${inline(r.a)}</p><p class="rc-from"><a href="${ctx.url("lesson", c, l)}">${U("lesson.n", { n: l.number })}: ${inline(l.title)}</a></p>
<p class="rc-rate js-only"><span class="rc-ask">${U("practice.rateAsk")}</span> <button type="button" class="btn btn-small" data-rate="got">${U("practice.got")}</button> <button type="button" class="btn btn-small" data-rate="help">${U("practice.help")}</button> <button type="button" class="btn btn-small" data-rate="later">${U("practice.later")}</button></p></details></li>`;
  const loose = allLessons(c).filter((l) => !unitOf(c, l));
  return `<section class="quick js-only" data-quick aria-labelledby="qk-h"><h2 id="qk-h">${U("practice.quickHead")}</h2>
<p class="sub" data-quick-sub>${U("practice.quickSub")}</p>
<ol class="recall-list quick-list" data-quick-list></ol>
<p><button type="button" class="btn" data-quick-more>${U("practice.more")}</button></p></section>
<section aria-labelledby="tc-h"><h2 id="tc-h">${U("practice.caseHead")}</h2><p class="sub">${U("practice.caseSub")}</p>
<ul class="link-list">${allLessons(c).map((l) => `<li><a href="${ctx.url("lesson", c, l)}#step-${l.steps[l.steps.length - 1].id}">${inline(l.steps[l.steps.length - 1].title)}: ${inline(l.title)}</a></li>`).join("")}</ul></section>
${units.length ? `<section aria-labelledby="uc-h"><h2 id="uc-h">${U("practice.checksHead")}</h2><ul class="link-list">${units.map((u) => `<li>${U("unit.n", { n: u.number })}: <a href="${ctx.url("check", c, u, "a")}">${inline(u.checks.a.title)}</a> · <a href="${ctx.url("check", c, u, "b")}">${inline(u.checks.b.title)}</a></li>`).join("")}</ul></section>` : ""}
<section aria-labelledby="all-h"><h2 id="all-h">${U("practice.allHead")}</h2><p class="sub">${U("practice.allSub")}</p>
${units.map((u) => `<h3>${U("unit.n", { n: u.number })}: ${inline(u.title)}</h3><ul class="recall-list" data-recall-pool>${lessonsOf(c, u).flatMap((l) => l.recall.map((r) => cardOf(r, l))).join("")}</ul>`).join("\n")}
${loose.length ? `<ul class="recall-list" data-recall-pool>${loose.flatMap((l) => l.recall.map((r) => cardOf(r, l))).join("")}</ul>` : ""}</section>`;
}

/** /en/practice/: the one course's practice, or the list of courses (with the place to continue from). */
export function practicePage(ctx) {
  const { U } = ctx;
  const rest = ctx.many
    ? `<div class="continue" data-continue hidden></div>
<section aria-labelledby="courses-h"><h2 id="courses-h">${U("many.courses")}</h2>
${courseCards(ctx, ctx.listed, (c) => ctx.url("coursePractice", c))}</section>`
    : practiceSections(ctx, ctx.course);
  const main = `<header class="page-head"><h1>${U("nav.practice")}</h1><p class="lede">${U("practice.lede")}</p></header>
${rest}`;
  const path = ctx.url("practice");
  return { path, html: shell(ctx, { path, kind: "practice", section: "practice", title: ctx.text("nav.practice"), desc: ctx.text("practice.lede"), crumbs: [crumbHome(ctx), here(U("nav.practice"))], main }) };
}

export function coursePracticePage(ctx, c) {
  const { U } = ctx;
  const main = `<header class="page-head"><p class="eyebrow">${esc(c.short)}</p><h1>${U("nav.practice")}</h1><p class="lede">${U("practice.lede")}</p></header>
${practiceSections(ctx, c)}`;
  const path = ctx.url("coursePractice", c);
  return { path, html: shell(ctx, { path, kind: "practice", section: "practice", title: `${ctx.text("nav.practice")}: ${c.short}`, desc: ctx.text("practice.lede"), crumbs: [crumbHome(ctx), crumbCourse(ctx, c), here(U("nav.practice"))], main }) };
}

// ---- my work -----------------------------------------------------------------------------------
function workUnits(ctx, c, h) {
  const { U } = ctx;
  return unitsOf(c).map((u) => `<section class="work-unit" data-work-unit="${u.id}"><${h}><a href="${ctx.url("unit", c, u)}">${U("unit.n", { n: u.number })}: <span lang="en">${inline(u.title)}</span></a></${h}>
<p class="work-line" data-work-line></p>
<ul class="work-lessons">${lessonsOf(c, u).map((l) => `<li data-work-lesson="${l.id}" data-outcome="${l.outcome.id}"><a href="${ctx.url("lesson", c, l)}"><span lang="en">${inline(l.title)}</span></a> <span class="state" data-state></span><span class="can" lang="en" hidden>${inline(l.outcome.can)}</span></li>`).join("")}</ul></section>`).join("\n");
}
const workSheets = (ctx, c) => `<ul class="link-list"><li><a href="${ctx.url("print", c)}">${ctx.U("course.print")}</a></li><li><a href="${ctx.url("answers", c)}">${ctx.U("course.answers")}</a></li>${unitsOf(c).map((u) => `<li><a href="${ctx.url("summary", c, u)}">${ctx.U("unit.n", { n: u.number })}: ${ctx.U("summary.handout")}</a></li>`).join("")}</ul>`;

export function workPage(ctx) {
  const { U } = ctx;
  const main = `<header class="page-head"><h1>${U("nav.work")}</h1><p class="lede">${U("work.lede")}</p></header>
<noscript><p class="notice">${U("work.noscript")}</p></noscript>
<section class="memory" aria-labelledby="mem-h"><h2 id="mem-h">${U("memory.head")}</h2>
<p>${U("memory.plain")}</p>
<div class="memory-controls js-only" data-memory>
<p class="memory-state" data-memory-state role="status"></p>
<p class="btn-row"><button type="button" class="btn" data-memory-set="local">${U("memory.remember")}</button> <button type="button" class="btn" data-memory-set="session">${U("memory.without")}</button> <button type="button" class="btn btn-warn" data-memory-clear>${U("memory.clear")}</button></p>
</div>
<dialog class="sheet" id="clear-confirm" data-chrome aria-labelledby="cc-h"><h2 id="cc-h">${U("memory.clearHead")}</h2><p>${U("memory.clearText")}</p><form method="dialog" class="btn-row"><button class="btn btn-warn" value="yes">${U("memory.clearYes")}</button> <button class="btn" value="no">${U("memory.clearNo")}</button></form></dialog>
</section>
<section class="js-only" aria-labelledby="pr-h"><h2 id="pr-h">${U("work.progressHead")}</h2>
<p class="sub">${U("work.progressSub")}</p>
<div data-progress>
${ctx.many ? ctx.listed.map((c) => `<section class="work-course" data-work-course="${c.id}"><h3><a href="${ctx.url("course", c)}" lang="en">${esc(c.title)}</a></h3>
${workUnits(ctx, c, "h4")}
<p class="note">${U("work.noCredit", { edition: c.edition })}</p></section>`).join("\n") : workUnits(ctx, ctx.course, "h3")}
</div>
<p class="btn-row"><button type="button" class="btn" data-print>${icon("print")}${U("work.printSummary")}</button></p>
${ctx.many ? "" : `<p class="note">${U("work.noCredit", { edition: ctx.course.edition })}</p>`}</section>
<section aria-labelledby="sh-h"><h2 id="sh-h">${U("work.sheetsHead")}</h2>
${ctx.many ? ctx.listed.map((c) => `<h3 lang="en">${esc(c.short)}</h3>\n${workSheets(ctx, c)}`).join("\n") : workSheets(ctx, ctx.course)}</section>
<section class="js-only" aria-labelledby="off-h"><h2 id="off-h">${U("offline.head")}</h2><div class="offline-box" data-offline></div></section>`;
  const path = ctx.url("work");
  return { path, html: shell(ctx, { path, kind: "work", section: "work", title: ctx.text("nav.work"), desc: ctx.text("work.lede"), crumbs: [crumbHome(ctx), here(U("nav.work"))], main, index: false }) };
}

// ---- help, about, privacy, corrections: prose pages from content/pages.yaml -----------------------
export function prosePage(ctx, key, extra = "") {
  const { U } = ctx; const pg = ctx.site.pages[key];
  const main = `<article class="prose-page"><header class="page-head"><h1>${inline(pg.title)}</h1><p class="lede">${inline(pg.lede)}</p></header>
${key === "help" ? `<section id="settings" aria-labelledby="set-h"><h2 id="set-h">${U("settings.head")}</h2><div data-settings-mount><p class="js-none">${U("settings.noscript")}</p></div></section>` : ""}
${pg.sections.map((s) => `<section id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-h"><h2 id="${esc(s.id)}-h">${inline(s.title)}</h2>${prose(s.text)}</section>`).join("\n")}
${extra}
<p class="review-note">${U("review.updated", { date: pg.updated })}</p></article>`;
  const path = ctx.url(key);
  return { path, html: shell(ctx, { path, kind: key, section: key === "help" ? "help" : null, title: plain(pg.title), desc: plain(pg.lede), crumbs: [crumbHome(ctx), here(inline(pg.title))], main }) };
}

/** The adults' guide of one course: at /en/parents-and-teachers/, or under the course when there are several. */
export function adultsPage(ctx, c = ctx.course) {
  const { U } = ctx; const a = c.adults;
  const main = `<article class="prose-page"><header class="page-head"><h1>${inline(a.title)}</h1><p class="lede">${U("adults.lede")}</p></header>
${a.sections.map((s) => `<section id="${esc(s.id)}"><h2>${inline(s.title)}</h2>${prose(s.text)}</section>`).join("\n")}
<section><h2>${U("adults.mistakes")}</h2><div class="table-wrap" tabindex="0" role="group" aria-label="${esc(ctx.text("adults.mistakes"))}"><table class="compare"><thead><tr><th scope="col">${U("unit.word")}</th><th scope="col">${U("summary.mistake")}</th><th scope="col">${U("adults.repair")}</th></tr></thead><tbody>${unitsOf(c).map((u) => `<tr><th scope="row"><a href="${ctx.url("unit", c, u)}">${u.number}. ${inline(u.title)}</a></th><td>${inline(u.likely_error)}</td><td>${inline(u.repair)}</td></tr>`).join("")}</tbody></table></div></section>
<ul class="link-list"><li><a href="${ctx.url("answers", c)}">${U("course.answers")}</a></li><li><a href="${ctx.url("print", c)}">${U("course.print")}</a></li><li><a href="${ctx.url("sources")}">${U("foot.sources")}</a></li></ul></article>`;
  const path = adultsOf(ctx, c);
  return { path, html: shell(ctx, { path, kind: "adults", title: plain(a.title), desc: ctx.text("adults.lede"), crumbs: [crumbHome(ctx), ...(ctx.many ? [crumbCourse(ctx, c)] : []), here(inline(a.title))], main }) };
}

/** With several courses, /en/parents-and-teachers/ lists each course's guide. */
export function adultsHubPage(ctx) {
  const { U } = ctx;
  const main = `<header class="page-head"><h1>${U("foot.adults")}</h1><p class="lede">${U("many.adultsLede")}</p></header>
${courseCards(ctx, ctx.listed.filter((c) => c.adults), (c) => ctx.url("courseAdults", c), (c) => inline(c.adults.title))}`;
  const path = ctx.url("adults");
  return { path, html: shell(ctx, { path, kind: "adults", title: ctx.text("foot.adults"), desc: ctx.text("many.adultsLede"), crumbs: [crumbHome(ctx), here(U("foot.adults"))], main }) };
}

// The school's own text and pictures. A page that also shows Qur'an text does not declare this licence for
// the whole page: that text keeps Tanzil's terms (sources/register.yaml).
const OWN_LICENCE = "https://creativecommons.org/licenses/by-sa/4.0/";

// ---- source register ---------------------------------------------------------------------------
export function sourcesPage(ctx) {
  const { U } = ctx; const site = ctx.site; const courses = ctx.listed;
  const usedBy = (ref) => courses.flatMap((c) => allLessons(c).filter((l) => l.sources.includes(ref) || JSON.stringify(l.steps).includes(`"${ref}"`)).map((l) => ({ c, l })));
  const qrefs = [...new Set(courses.flatMap(allLessons).flatMap((l) => l.sources.filter((s) => s.startsWith("q:"))))].sort((a, b) => { const [s1, a1] = a.slice(2).split(":").map((x) => parseInt(x, 10)); const [s2, a2] = b.slice(2).split(":").map((x) => parseInt(x, 10)); return s1 - s2 || a1 - a2; });
  const links = (uses) => uses.map(({ c, l }) => `<a href="${ctx.url("lesson", c, l)}">${U("lesson.n", { n: l.number })}</a>`).join(", ");
  // Lesson numbers repeat from course to course, so with several courses each list names its course.
  const lessonLinks = (uses) => (ctx.many ? courses.map((c) => [c, uses.filter((x) => x.c === c)]).filter(([, mine]) => mine.length).map(([c, mine]) => `<span lang="en">${esc(c.short)}</span>: ${links(mine)}`).join("; ") : links(uses));
  const main = `<article class="prose-page"><header class="page-head"><h1>${U("foot.sources")}</h1><p class="lede">${U(ctx.many ? "many.sourcesLede" : "sources.lede")}</p></header>
<section aria-labelledby="sq-h"><h2 id="sq-h">${U("sources.quran")}</h2>
<p>${U("source.arabicCredit")} <a href="https://tanzil.net" rel="noopener external">tanzil.net</a>. ${esc(site.quran.source.notice ?? "")}</p>
<p>${U("source.translationCredit")}</p>
<ul class="src-list">${qrefs.map((r) => `<li id="${domId(r)}">${sourceLabel(r, ctx)} · ${lessonLinks(usedBy(r))}</li>`).join("")}</ul>
<p class="note">${U("sources.snapshot", { commit: String(site.quran.source.commit ?? "").slice(0, 11), n: Object.keys(site.quran.verses).length })}</p></section>
<section aria-labelledby="sh-h"><h2 id="sh-h">${U("sources.hadith")}</h2><p>${U("source.hadithCredit")}</p>
<dl class="register">${site.hadith.reports.map((r) => `<div id="${domId(`h-${r.id}`)}"><dt>${esc(r.collection)} ${esc(r.number)}${r.in_book ? ` <span class="l-m">${esc(r.in_book)}</span>` : ""}</dt><dd><p>${U("source.narratedBy")} ${esc(r.narrator)}. ${inline(r.about)}</p><p class="note">${U("sources.checked")} ${inline(r.verified)}</p>${r.open_question ? `<p class="note open-q">${U("sources.open")} ${inline(r.open_question)}</p>` : ""}${usedBy(`h:${r.id}`).length ? `<p class="note">${lessonLinks(usedBy(`h:${r.id}`))}</p>` : ""}</dd></div>`).join("")}</dl></section>
<section aria-labelledby="sw-h"><h2 id="sw-h">${U("sources.works")}</h2>
<dl class="register">${site.register.works.map((w) => `<div id="${domId(`w-${w.id}`)}"><dt>${esc(w.title)}</dt><dd><p>${esc(w.holder)}. ${inline(w.use)}</p><p class="note">${inline(w.rights)} ${inline(w.status)}</p>${w.open_question ? `<p class="note open-q">${U("sources.open")} ${inline(w.open_question)}</p>` : ""}</dd></div>`).join("")}</dl></section>
<section aria-labelledby="sa-h"><h2 id="sa-h">${U("sources.pictures")}</h2>
<dl class="register">${site.assets.assets.map((a) => `<div><dt>${esc(a.title)}</dt><dd><p>${inline(a.rights)} ${inline(a.provenance)}</p><p class="note">${inline(a.reviewer)}</p>${a.generated ? `<p class="note pic-made">${U("pic.made", { tool: a.generated.tool, date: a.generated.date, by: a.generated.checked_by })}</p>` : ""}</dd></div>`).join("")}</dl></section>
</article>`;
  const path = ctx.url("sources");
  return { path, html: shell(ctx, { path, kind: "sources", title: ctx.text("foot.sources"), desc: ctx.text(ctx.many ? "many.sourcesLede" : "sources.lede"), crumbs: [crumbHome(ctx), here(U("foot.sources"))], main }) };
}

// ---- not found ---------------------------------------------------------------------------------
export function notFoundPage(ctx) {
  const { U } = ctx; const c = ctx.primary;
  const main = `<header class="page-head"><h1>${U("notFound.head")}</h1><p class="lede">${U("notFound.text")}</p></header>
<p class="actions"><a class="btn btn-main" href="${ctx.url("home")}">${U("nav.home")}</a> <a class="btn" href="${ctx.many ? ctx.coursesUrl : ctx.url("course", c)}">${U(ctx.many ? "many.courses" : "nav.course")}</a> <a class="btn" href="${ctx.url("explore")}">${U("nav.explore")}</a></p>`;
  return { path: "/404.html", file: "404.html", html: shell(ctx, { path: "/404.html", kind: "notfound", title: ctx.text("notFound.head"), desc: ctx.text("notFound.text"), main, index: false }) };
}
