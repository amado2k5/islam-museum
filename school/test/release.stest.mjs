// The school as it is committed, not a temporary copy: every course in the catalogue is released on its AI
// review (the founder's decision of 16 December 2026, decisions.md D20). The other test files prove what the gate
// refuses, on fixtures. These tests hold the real records and the real review log to the same rules, so a
// later edit cannot leave a course marked released with a finding unsettled, a record still a draft, or a
// page claiming a review by a person.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SCHOOL } from "../src/lib/util.mjs";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { checkRelease } from "../src/lib/release.mjs";

const courses = loadSite({ root: SCHOOL }).courses;
const SERIOUS = ["medium", "high", "critical"];
const dirOf = (c) => `reviews/${c.id}`;
const logOf = (c) => JSON.parse(readFileSync(join(SCHOOL, dirOf(c), "review-log.json"), "utf8"));
/** Run `check` for every course the catalogue lists, so that a course added later is held to the same rules. */
const eachCourse = (name, check) => { for (const c of courses) test(`${c.id}: ${name}`, () => check(c, logOf(c), dirOf(c))); };

test("the school as committed passes its checker and its release gate, and nobody is named as an approver", () => {
  const site = loadSite({ root: SCHOOL });
  const { errors } = checkSite(site);
  assert.deepEqual(errors, []);
  const gate = checkRelease(site);
  assert.deepEqual(gate.missing.map((m) => m.text ?? m), []);
  assert.equal(gate.ok, true);
  // Released on the AI review. Not reviewed by a person: every record is still counted as unreviewed.
  assert.equal(gate.basis, "ai-review");
  assert.equal(gate.reviewed, false);
  assert.ok(gate.unreviewed.length > 0);
  assert.deepEqual(site.approvals.approvals ?? [], []);
});

eachCourse("every record of the course says released, by AI, with no human review, and points at the course's log", (course, log, DIR) => {
  const records = [course, ...course.unitRecords, ...course.lessonRecords, course.exhibition, course.podcast];
  // The course, its eight units and 32 lessons, the exhibition and the episode.
  assert.equal(records.length, 43);
  for (const r of records) {
    const v = r.review;
    assert.equal(v.status, "released", `${r.id}: status`);
    assert.equal(v.human_review, "none", `${r.id}: human_review`);
    assert.deepEqual(v.ai_review.by, ["ChatGPT", "Gemini"], `${r.id}: reviewers`);
    assert.match(v.revised_by, /\(AI\)$/, `${r.id}: revised_by names an AI`);
    assert.equal(v.log, `${DIR}/review-log.json`, `${r.id}: log`);
    assert.equal(v.released, log.sign_off.date, `${r.id}: released on the day of the sign-off`);
  }
});

eachCourse("the review log settles every finding rated medium or worse, and leaves the low ones alone", (course, log) => {
  assert.equal(log.course, course.id);
  assert.equal(log.human_review, "none");
  assert.equal(log.pdf.committed, false);
  const ids = log.issues.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length, "finding ids are unique");
  for (const i of log.issues) {
    assert.ok(["low", ...SERIOUS].includes(i.severity), `${i.id}: severity`);
    assert.ok(typeof i.summary === "string" && i.summary.length > 10, `${i.id}: summary`);
    if (SERIOUS.includes(i.severity)) {
      assert.ok(["fixed", "rejected"].includes(i.decision), `${i.id} (${i.severity}) is ${i.decision}`);
      assert.ok((i.decision === "fixed" ? i.change : i.reason)?.length >= 40, `${i.id}: says what changed, or why not`);
    } else if (i.decision !== "deferred-low") {
      // A low finding was acted on only where it names the same defect as a medium one, and says which.
      assert.equal(i.decision, "fixed", `${i.id}: a low finding is deferred or settled with a medium one`);
      assert.match(i.change, /^Same defect as ChatGPT's M\d+ \(medium\)/, `${i.id}: names the medium finding it was settled with`);
    }
  }
});

eachCourse("both reviewers read the whole course, their findings are on file, and the counts in the log are the real counts", (course, log) => {
  assert.deepEqual(log.reviews.map((r) => r.by), ["ChatGPT", "Gemini"]);
  for (const r of log.reviews) {
    assert.equal(r.read_whole_pdf, true, `${r.by} read the whole PDF`);
    assert.ok(existsSync(join(SCHOOL, r.review_file)), `${r.review_file} exists`);
    const mine = log.issues.filter((i) => i.by === r.by);
    for (const s of ["critical", "high", "medium", "low"]) assert.equal(r.findings[s], mine.filter((i) => i.severity === s).length, `${r.by}: ${s} findings`);
    for (const d of ["fixed", "rejected", "deferred-low"]) assert.equal(r.decisions[d], mine.filter((i) => i.decision === d).length, `${r.by}: ${d}`);
  }
  // ChatGPT numbered its own findings; each id in the log is in its text. (Gemini's were renumbered: see its file.)
  const chatgpt = readFileSync(join(SCHOOL, log.reviews[0].review_file), "utf8");
  for (const i of log.issues.filter((x) => x.by === "ChatGPT")) assert.match(chatgpt, new RegExp(`\\b${i.id}\\b`), `${i.id} is in ChatGPT's review`);
});

eachCourse("the sign-off is an AI's and claims no person; neither reviewer is recorded as approving", (course, log, DIR) => {
  assert.match(log.sign_off.signed_off_by, /\(AI\)$/);
  assert.equal(log.sign_off.status, "released");
  assert.equal(log.sign_off.human_review, "none");
  assert.match(log.sign_off.statement, /not an approval by a teacher, a scholar or any other person/);
  for (const file of readdirSync(join(SCHOOL, DIR)).filter((f) => f.endsWith(".md"))) {
    const text = readFileSync(join(SCHOOL, DIR, file), "utf8");
    assert.match(text.slice(0, 400), /An AI review, not a review by a person/, `${file} says what it is`);
    // The chats are in the founder's own accounts: their addresses stay out of the repository.
    assert.doesNotMatch(text, /chatgpt\.com\/c\/|gemini\.google\.com\/app\//, `${file} names no private chat`);
    // A reviewer may type an honorific or a verse in Arabic. The repository never carries either typed.
    assert.doesNotMatch(text, /[\u0600-\u06FF\uFB50-\uFDFF]/, `${file} carries no typed Arabic script or honorific sign`);
  }
  assert.doesNotMatch(JSON.stringify(log), /chatgpt\.com\/c\/|gemini\.google\.com\/app\//);
  assert.doesNotMatch(JSON.stringify(log), /[\u0600-\u06FF\uFB50-\uFDFF]/);
});
