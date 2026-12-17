// The release gate (decisions D10 and D20).
//
// D10, the approvals route: a record is approved only when a named person has approved exactly
// the text that is being built, for every role the policy names. An approval is bound to the
// SHA-256 of the record, so any edit after the review reopens it. Nothing in this repository
// writes an approval: people add them to reviews/approvals.yaml.
//
// D20 (the founder, 16 December 2026), the AI-review route: a course is released without a human
// approver once ChatGPT and Gemini have each reviewed the whole course, every finding they rated
// medium, high or critical has been fixed or rejected with a reason, and the AI that revised the
// course has signed it off in reviews/<course>/review-log.json. reviews/policy.yaml says which
// route is in force, with who decided, when and in what words. Under the AI-review route a
// missing human approval, an unrecorded episode and an open question on a source no longer stop
// a release. They are still counted, the build still records that the edition is not approved,
// and every page says that no teacher or scholar has reviewed it. "Released" never means
// approved, and no record, page or log may say that a person reviewed what no person reviewed.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contentHash } from "./load.mjs";
import { sha256, stableJson, readText, exists } from "./util.mjs";

/** Every reviewable record of the public courses, with the hash an approval must name. */
export function reviewables(site) {
  const out = [];
  const add = (kind, id, rec, title) => rec && out.push({ kind, id, title: title ?? rec.title ?? id, hash: contentHash(rec) });
  for (const c of site.courses.filter((x) => !x.fixture)) {
    const { unitRecords, lessonRecords, bridges, exhibition, podcast, adults, vocabulary, dir, fixture, ...courseOnly } = c;
    add("course", c.id, courseOnly, c.title);
    for (const u of unitRecords) add("unit", u.id, u);
    for (const l of lessonRecords) add("lesson", l.id, l);
    add("bridges", `${c.id}.bridges`, bridges, "Refresher cards");
    add("exhibition", `${c.id}.exhibition`, exhibition);
    add("podcast", `${c.id}.podcast`, podcast);
    add("adults", `${c.id}.adults`, adults);
    add("vocabulary", `${c.id}.vocabulary`, vocabulary, "Arabic vocabulary");
  }
  for (const [key, pg] of Object.entries(site.pages ?? {})) add("page", `page.${key}`, pg);
  add("sources", "sources.hadith", site.hadith, "Hadith register");
  add("sources", "sources.works", site.register, "Works register");
  add("sources", "sources.quran", { verses: Object.fromEntries(Object.entries(site.quran.verses ?? {}).map(([k, v]) => [k, v.text_sha256])) }, "Qur'an snapshot");
  for (const a of site.assets.assets ?? []) {
    const file = a.file ? join(site.root, "assets", "art", a.file) : null;
    // A drawing is hashed as text, as it always was; a WebP picture is hashed by its bytes.
    add("asset", `asset.${a.id}`, { ...a, file_sha256: file && exists(file) ? sha256(/\.svg$/i.test(a.file) ? readText(file) : readFileSync(file)) : null });
  }
  for (const [loc, dict] of Object.entries(site.i18n ?? {})) add("interface", `interface.${loc}`, dict, `Interface text (${loc})`);
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

/** One hash for the whole edition: site-wide roles approve this. */
export const releaseDigest = (records) => sha256(stableJson(records.map((r) => [r.id, r.hash])));

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const said = (v) => typeof v === "string" && v.trim().length > 10;
/** The two AI reviewers the founder named. The policy may name others; it may not name none. */
export const AI_REVIEWERS = ["ChatGPT", "Gemini"];
export const SEVERITIES = ["low", "medium", "high", "critical"];
/** A finding rated medium or worse is settled only by a fix, or by a rejection that gives its reason. */
export const SERIOUS = ["medium", "high", "critical"];
export const reviewLogPath = (courseId) => `reviews/${courseId}/review-log.json`;
/** The records of a course that carry a review block of their own. */
export const reviewedRecords = (c) => [c, ...c.unitRecords, ...c.lessonRecords, c.exhibition, c.podcast, c.vocabulary].filter(Boolean);

/** The policy's release block, read strictly: a decision that does not say who, when and in what words decides nothing. */
export function releaseBasis(site) {
  const r = site.policy?.release;
  if (r === undefined || r === null || r.approvals === "required") return { basis: "approvals", problem: null, reviewers: [] };
  if (r.approvals !== "not-required") return { basis: "approvals", problem: `reviews/policy.yaml: release.approvals is "${r.approvals}", and must be "required" or "not-required"`, reviewers: [] };
  const statements = Array.isArray(r.statements) ? r.statements.filter(said) : [];
  const reviewers = Array.isArray(r.reviewers) ? r.reviewers.filter((x) => typeof x === "string" && x.trim()) : AI_REVIEWERS;
  const complete = r.route === "ai-review" && r.authorized_by === "founder" && DAY.test(String(r.date)) && statements.length > 0 && reviewers.length > 0;
  if (!complete) return { basis: "approvals", problem: 'reviews/policy.yaml: release.approvals is "not-required" without the route "ai-review", the founder as authorized_by, a date, the statements that were given and at least one reviewer', reviewers: [] };
  return { basis: "ai-review", problem: null, reviewers, authorization: { authorized_by: r.authorized_by, date: String(r.date), scope: r.scope ?? null } };
}

const namesOf = (by) => (Array.isArray(by) ? by : [by]).filter((x) => typeof x === "string");

/**
 * What keeps one record's review block from saying "released" truthfully.
 * @returns {string[]}
 */
export function releasedBlockProblems(rec, course, reviewers = AI_REVIEWERS) {
  const out = [];
  const v = rec.review ?? {};
  const say = (text) => out.push(`${rec.id}: ${text}`);
  if (v.status !== "released") { say(`review.status is "${v.status}", not "released"`); return out; }
  // Under the AI-review route there is no review by a person to claim.
  if (v.human_review !== "none") say(`review.human_review is "${v.human_review}": a record released on AI review says "none"`);
  const by = namesOf(v.ai_review?.by);
  for (const name of reviewers) if (!by.includes(name)) say(`review.ai_review.by does not name ${name}`);
  if (!DAY.test(String(v.ai_review?.date))) say("review.ai_review.date is not a date");
  if (typeof v.revised_by !== "string" || !/\(AI\)$/.test(v.revised_by.trim())) say("review.revised_by must name the AI that revised it and end with (AI)");
  if (!DAY.test(String(v.released))) say("review.released is not a date");
  if (v.log !== reviewLogPath(course.id)) say(`review.log must be ${reviewLogPath(course.id)}`);
  return out;
}

/**
 * What keeps a course's AI review from counting as signed off: the log, the reviewers, every
 * finding rated medium or worse, and the sign-off itself.
 * @returns {string[]}
 */
export function reviewLogProblems(site, course, reviewers = AI_REVIEWERS) {
  const rel = reviewLogPath(course.id);
  const log = site.reviews?.[course.id];
  if (!log) return [`${course.id}: no AI review is recorded (${rel} is missing). A course is released once ${reviewers.join(" and ")} have reviewed it and every medium, high and critical finding is settled`];
  if (log.unreadable) return [`${course.id}: ${rel} cannot be read (${log.unreadable})`];
  const out = [];
  const say = (text) => out.push(`${course.id}: ${rel}: ${text}`);
  if (log.course !== course.id) say(`is the log of "${log.course}"`);
  if (log.human_review !== "none") say(`human_review is "${log.human_review}": an AI review says "none"`);
  for (const name of reviewers) {
    const entry = (Array.isArray(log.reviews) ? log.reviews : []).find((r) => r?.by === name);
    if (!entry) { say(`no review by ${name} is recorded`); continue; }
    if (entry.read_whole_pdf !== true) say(`${name} is not recorded as having read the whole course`);
    if (typeof entry.review_file !== "string" || !exists(join(site.root, entry.review_file))) say(`the findings of ${name} are not kept as a file (review_file)`);
  }
  const issues = Array.isArray(log.issues) ? log.issues : null;
  if (!issues) say("lists no findings (issues)");
  const seen = new Set();
  for (const [i, x] of (issues ?? []).entries()) {
    const id = typeof x?.id === "string" && x.id.trim() ? x.id : `finding ${i + 1}`;
    if (seen.has(id)) say(`two findings share the id ${id}`);
    seen.add(id);
    if (!SEVERITIES.includes(x?.severity)) { say(`${id} has no severity (low, medium, high or critical)`); continue; }
    if (!said(x?.summary)) say(`${id} does not say what was found (summary)`);
    const serious = SERIOUS.includes(x.severity);
    if (x.decision === "fixed") { if (!said(x.change)) say(`${id} is marked fixed without saying what was changed (change)`); }
    else if (x.decision === "rejected") { if (!said(x.reason)) say(`${id} is rejected without a reason`); }
    else if (x.decision === "deferred-low") { if (serious) say(`${id} is rated ${x.severity} and cannot be deferred: fix it, or reject it with the reason`); }
    else say(`${id} (${x.severity}) is not settled: its decision is "${x?.decision ?? "none"}", and must be fixed, rejected${serious ? "" : " or deferred-low"}`);
  }
  const s = log.sign_off;
  if (!s) say("carries no sign-off");
  else {
    if (!DAY.test(String(s.date))) say("the sign-off has no date");
    if (typeof s.signed_off_by !== "string" || !/\(AI\)$/.test(s.signed_off_by.trim())) say("the sign-off must name the AI that signed it and end with (AI)");
    if (s.human_review !== "none") say(`the sign-off's human_review is "${s.human_review}": it says "none"`);
    if (s.status !== "released") say(`the sign-off's status is "${s.status}", not "released"`);
  }
  return out;
}

/** What keeps a course from being released on its AI review: its log, and every record of the course. */
export function aiReviewProblems(site, course, reviewers = AI_REVIEWERS) {
  const out = reviewLogProblems(site, course, reviewers);
  // With no log at all there is one thing to say, not one line for every record of the course.
  if (!site.reviews?.[course.id] || site.reviews[course.id].unreadable) return out;
  for (const rec of reviewedRecords(course)) if (rec.review?.status !== "approved") out.push(...releasedBlockProblems(rec, course, reviewers));
  return out;
}

/**
 * ok          a release may be built
 * missing     what stops it
 * unreviewed  every condition a named reviewer would settle and has not, whether or not it stops the release
 * reviewed    none of those is left: the edition is approved in the sense of D10
 * basis       "approvals" (D10) or "ai-review" (D20)
 * aiReleases  under the AI-review route, the sign-off of each course released on its AI review
 * @returns {{ ok: boolean, missing: string[], unreviewed: string[], reviewed: boolean, basis: string, authorization: object | null, aiReleases: object[], digest: string, records: object[], approvalsDigest: string }}
 */
export function checkRelease(site) {
  const records = reviewables(site);
  const digest = releaseDigest(records);
  const roles = site.policy?.roles ?? [];
  const approvals = site.approvals?.approvals ?? [];
  const publicCourses = site.courses.filter((x) => !x.fixture);
  // Every condition, in one fixed order. "review" is what a named reviewer settles; "hard" stops a release on either route.
  const found = [];
  const missing = { push: (text) => found.push({ text, kind: "review" }) };
  const hard = (text) => found.push({ text, kind: "hard" });
  if (!roles.length) missing.push("reviews/policy.yaml names no reviewer roles");
  const valid = (a) => typeof a?.name === "string" && a.name.trim().length > 2 && DAY.test(String(a?.date)) && typeof a?.statement === "string" && a.statement.trim().length > 10;
  const has = (role, target, hash) => approvals.some((a) => a.role === role && a.target === target && a.hash === hash && valid(a));
  const { basis, problem, reviewers, authorization = null } = releaseBasis(site);
  if (problem) hard(problem);
  // A page says "Reviewed" when its record says "approved". Under the AI-review route nothing else checks that
  // claim, so a record that calls itself approved without an approval of its present text stops the release.
  const saysApproved = new Set(publicCourses.flatMap(reviewedRecords).filter((rec) => rec.review?.status === "approved").map((rec) => rec.id));
  for (const role of roles) {
    if (role.scope === "release") { if (!has(role.id, "release", digest)) missing.push(`release: no "${role.id}" approval for edition digest ${digest.slice(0, 12)}`); continue; }
    for (const r of records.filter((x) => (role.kinds ?? []).includes(x.kind))) {
      // Interface text is approved per language; a language without approval is reported, never silently shipped.
      if (!has(role.id, r.id, r.hash)) {
        missing.push(`${r.id}: no "${role.id}" approval for ${r.hash.slice(0, 12)}`);
        if (basis === "ai-review" && saysApproved.has(r.id)) hard(`${r.id}: review.status is "approved", and no "${role.id}" approval covers this text (${r.hash.slice(0, 12)})`);
      }
    }
  }
  // Records that say they are drafts cannot ship even if someone approved the hash.
  for (const c of publicCourses) for (const rec of reviewedRecords(c)) if (rec.review?.status !== "approved") missing.push(`${rec.id}: review.status is "${rec.review?.status}", not "approved"`);
  // A picture whose rights are not settled is a question of law, not of review: neither route waives it.
  for (const a of site.assets.assets ?? []) if (a.status !== "original" && (a.used_in ?? []).length) hard(`asset.${a.id}: status "${a.status}" (rights or production still pending)`);
  for (const c of publicCourses) if (c.podcast && c.podcast.audio?.status !== "approved") missing.push(`${c.podcast.id}: the episode has no approved recording`);
  for (const r of site.hadith.reports ?? []) if (r.open_question) missing.push(`sources.hadith ${r.id}: an open question is recorded`);
  for (const w of site.register.works ?? []) if (w.open_question) missing.push(`sources.works ${w.id}: an open question is recorded`);
  // The AI-review route: each course stands on its own signed-off review.
  const aiReleases = [];
  if (basis === "ai-review") for (const c of publicCourses) {
    const problems = aiReviewProblems(site, c, reviewers);
    for (const p of problems) hard(p);
    const s = site.reviews?.[c.id]?.sign_off;
    if (!problems.length) aiReleases.push({ course: c.id, reviewed_by: reviewers, signed_off_by: s.signed_off_by, date: String(s.date), human_review: "none", log: reviewLogPath(c.id) });
  }
  const unreviewed = found.filter((f) => f.kind === "review").map((f) => f.text);
  const stops = found.filter((f) => f.kind === "hard" || basis !== "ai-review").map((f) => f.text);
  return { ok: stops.length === 0, missing: stops, unreviewed, reviewed: unreviewed.length === 0, basis, authorization, aiReleases, digest, records, approvalsDigest: sha256(stableJson(approvals)) };
}

/** Menu languages a native reviewer has approved at their current text. English is the source. */
export function reviewedLocales(site) {
  const approvals = site.approvals?.approvals ?? [];
  const records = reviewables(site).filter((r) => r.kind === "interface");
  return records.filter((r) => r.id === "interface.en" || approvals.some((a) => a.role === "language-reviewer" && a.target === r.id && a.hash === r.hash && typeof a.name === "string" && a.name.trim().length > 2)).map((r) => r.id.slice("interface.".length));
}
