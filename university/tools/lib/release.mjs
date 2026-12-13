// The review state written in a unit's own file: `review.status` in a course.yaml and in an English lesson's
// frontmatter. Two states are allowed (docs/authoring/ai-review.md):
//
//   draft     written by AI, not yet through the AI review.
//   released  reviewed by an AI model (ChatGPT) against the course PDF, revised by the AI named in the
//             record, and released by the founder's decision of 10 December 2026 WITHOUT any human review.
//             The English text only.
//
// A released record must say so truthfully and completely:
//
//   review: { status: released, authored_by: "...", ai_review: { by: ChatGPT, date: "YYYY-MM-DD" },
//             revised_by: "Devin (AI)", released: "YYYY-MM-DD", human_review: none, scope: en,
//             log: "reviews/<CODE>/review-log.json" }
//
// The founder may also release a course that has NOT had the AI review (docs/decisions.md decision 12). Its record
// says so, and names no reviewer, no reviser and no log, because there is none:
//
//   review: { status: released, authored_by: "...", ai_review: none, released: "YYYY-MM-DD", released_by: founder,
//             human_review: none, scope: en }
//
// `human_review: none` is required and no other value is accepted: a file cannot claim a human review. Nothing here
// approves a unit for the signed release build; that is still the approval registry's alone (tools/lib/approvals.mjs).
import fs from "node:fs";
import path from "node:path";

export const REVIEW_STATES = ["draft", "released"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isStr = (s) => typeof s === "string" && s.trim().length > 0;
const realDate = (s) => typeof s === "string" && DATE.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
// Words that would claim a person reviewed or approved the text.
const HUMAN_CLAIM = /\b(scholar|reviewed by (?!an? AI|ChatGPT)|approved by|signed by|human[- ]reviewed|peer[- ]reviewed)/i;

/** Check a `review` block. `code` is the course code, used to check the log path. Calls E(message) for each error. */
export function checkReview(review, E, { code } = {}) {
  const r = review || {};
  if (!REVIEW_STATES.includes(r.status)) { E(`review.status must be one of ${REVIEW_STATES.join(", ")}`); return; }
  if (!isStr(r.authored_by)) E("review.authored_by is missing");
  if (r.status !== "released") return;
  const unreviewed = r.ai_review === "none";
  if (unreviewed) {
    if (r.released_by !== "founder") E('review.released_by must be "founder": only the founder releases a course without the AI review');
    if (r.revised_by !== undefined || r.log !== undefined) E("review.revised_by and review.log belong to an AI review; a release without one has neither");
  } else if (!r.ai_review || r.ai_review.by !== "ChatGPT") E("review.ai_review.by must name the AI reviewer (ChatGPT)");
  if (!unreviewed && !realDate(r.ai_review?.date)) E('review.ai_review.date must be a date, "YYYY-MM-DD"');
  if (!unreviewed && (!isStr(r.revised_by) || !/\bAI\b/.test(r.revised_by))) E('review.revised_by must name the AI that revised the text, e.g. "Devin (AI)" or "Claude (AI)"');
  if (!realDate(r.released)) E('review.released must be a date, "YYYY-MM-DD"');
  if (realDate(r.released) && realDate(r.ai_review?.date) && r.released < r.ai_review.date) E("review.released cannot be before the AI review");
  if (r.human_review !== "none") E('review.human_review must be "none": a released unit has had no human review, and its file may not say otherwise');
  if (r.scope !== "en") E('review.scope must be "en": the release covers the English text only');
  if (!unreviewed && code && r.log !== `reviews/${code}/review-log.json`) E(`review.log must be "reviews/${code}/review-log.json"`);
  for (const [k, v] of Object.entries(r)) if (typeof v === "string" && HUMAN_CLAIM.test(v)) E(`review.${k} must not claim a human review or approval`);
}

// The founder's decision of 10 December 2026 (university/docs/decisions.md, decision 11): every course signed off
// through the AI review is released and public. A release build carries such a course when ALL of this holds; it is
// not an approval in the signed registry and is recorded apart from it in release-manifest.json.
export const AI_RELEASE_DECISION = "Founder's decision of 10 December 2026 (university/docs/decisions.md, decision 11): courses signed off by the authorised AI named in their review logs after the ChatGPT review are released without human review. Founder's decision of 13 December 2026 (decision 12): courses whose record says ai_review none are released without the AI review as well.";

/** Mark the AI-released courses of a loaded curriculum as releasable. Returns { courses, lessons, units, problems }. */
export function applyAiReleases(cur, { uni } = {}) {
  const out = { courses: [], lessons: 0, units: [], problems: [] };
  for (const c of cur.courses.values()) {
    const rv = c.spec?.review;
    if (!c.hasSpec || rv?.status !== "released") continue;
    const why = [];
    checkReview(rv, (m) => why.push(m), { code: c.code });
    const unreviewed = rv.ai_review === "none";
    const logFile = uni && path.join(uni, String(rv.log || ""));
    let log = null;
    if (!unreviewed) try { log = logFile && JSON.parse(fs.readFileSync(logFile, "utf8")); } catch { why.push(`its review log ${rv.log} is missing or unreadable`); }
    const signer = log?.sign_off?.signed_off_by;
    if (!unreviewed && log && (log.course !== c.code || !isStr(signer) || !/\bAI\b/.test(signer) || log.sign_off?.release_status !== "released" || log.sign_off?.human_review !== "none")) why.push("its review log does not record an AI sign-off with no human review");
    const notReady = c.lessons.filter((l) => !l.written || l.parsed?.meta?.review?.status !== "released").map((l) => l.id);
    if (!c.lessons.length) why.push("it has no lessons");
    if (notReady.length) why.push(`${notReady.length} lesson(s) are not written and released: ${notReady.slice(0, 5).join(", ")}`);
    if (why.length) { out.problems.push(`${c.code}: ${why.join("; ")}`); continue; }
    c.approved = true; c.releasedBy = "ai";
    c.aiRelease = unreviewed
      ? { course: c.code, released: rv.released, ai_review: "none", released_by: rv.released_by, human_review: "none", scope: rv.scope }
      : { course: c.code, released: rv.released, ai_review: rv.ai_review, revised_by: rv.revised_by, human_review: "none", scope: rv.scope, log: rv.log, signed_off_by: signer };
    for (const l of c.lessons) { l.approved = true; l.releasedBy = "ai"; out.units.push(`${c.code}/${l.id}`); }
    out.courses.push(c.code); out.units.push(c.code); out.lessons += c.lessons.length;
  }
  return out;
}

/** The review status of an English lesson file, read from its frontmatter without a full parse. */
export function lessonReviewStatus(file) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\r?\n[\s\S]*?^review:\s*\{[^\n]*?\bstatus:\s*([a-z]+)/m);
  return m ? m[1] : null;
}

/** A released course must have every English lesson released, and a draft course none. Returns error messages. */
export function checkCourseRelease(code, review, lessonsDir) {
  const out = [];
  if (!fs.existsSync(lessonsDir)) return out;
  const files = fs.readdirSync(lessonsDir).filter((f) => /^\d\d-\d\d\.en\.md$/.test(f)).sort();
  const released = review?.status === "released";
  const off = files.filter((f) => (lessonReviewStatus(path.join(lessonsDir, f)) === "released") !== released);
  if (off.length) out.push(released ? `the course is released but ${off.length} English lesson(s) are not: ${off.slice(0, 5).join(", ")}` : `the course is not released but ${off.length} English lesson(s) say released: ${off.slice(0, 5).join(", ")}`);
  return out;
}
