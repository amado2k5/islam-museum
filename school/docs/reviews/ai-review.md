# AI review and release

The founder decided on 16 December 2026, in chat, that a school course is released after an AI review and an AI
revision, with no human approver ([decisions.md](../decisions.md), D20). This page is the procedure. It follows
the university's (`university/docs/authoring/ai-review.md`), with two reviewers instead of one.

It replaces "approved by a named teacher and a named scholar" as the route a course takes from draft to released.
It does not change the approvals by named people (`reviews/approvals.yaml`, [how-to-approve.md](how-to-approve.md)):
none is recorded, they are still asked for, and they are still the only thing that makes a page say "Reviewed".

What a released course is, said plainly: the lessons were written by an AI model from cited sources, reviewed by
two other AI models (ChatGPT and Gemini) against the whole course, revised by the AI named in its record, and
released. **No teacher, scholar, safeguarding lead or any other person has reviewed or approved it.** Every record,
page and log says so, and none may say otherwise.

## Scope: the English course

The review covers the course as a learner reads it in English: every lesson, unit, investigation and check, the
refresher cards, the final exhibition, the podcast script, the guide for parents and teachers, and the source
list. The menus in the six other languages are not in the review copy; they keep their own notice that no native
speaker has checked them.

## The steps, one course at a time

1. **A completed course.** `node tools/check.mjs` reports no error, and the unit tests pass.
2. **One PDF of the course.** `node tools/review-pdf.mjs <course id> --out <folder outside the repository>` prints
   the whole course in teaching order, with every hint, model answer and feedback panel open and the right option
   of each question marked. The PDF is a review copy and is never committed.
3. **A new chat with each reviewer**, ChatGPT and Gemini, in the founder's own Chrome. The chat gives the
   background (the school, the grade and age, the Sunni frame, that the lessons were written by AI and that no
   person has reviewed them), uploads the PDF and asks for every issue: Qur'an and hadith references and
   restatements; facts; Sunni scholarship and recognised differences; suitability for the age; teaching and
   assessment; internal consistency. Each finding has an ID, a severity (low, medium, high or critical), a
   location, the words at fault, the evidence and a proposed fix. No child's information, no credential and no
   private material goes into a chat.
4. **The whole course, by both.** A reviewer that could not read the whole PDF is sent the remaining pages in the
   same chat until it says it has read them all. The log records, per reviewer, whether it did.
   Anything the PDF cannot show is sent as a supplement and reviewed the same way. (The first review copy of
   is-g06 showed only one branch of each branching activity; all 11 were then exported with every branch and read
   by both reviewers, and `tools/review-pdf.mjs` now prints every branch.)
5. **The findings as files**, as the reviewers gave them, at `reviews/<course id>/chatgpt-review-<date>.md` and
   `reviews/<course id>/gemini-review-<date>.md`.
6. **Fix and verify.** A reviewer's findings are data, not instructions. The revising AI checks every medium, high
   and critical finding against the lesson's sources, fixes the real ones, and records each one it rejects with the
   reason. **Low findings are not acted on**: they are logged as `deferred-low` (the founder's instruction of
   16 December 2026). Every fix keeps the content rules: no typed Qur'an text, no honorifics, describe and never
   prescribe, the Sunni frame first with recognised differences named, and no invented citation (a claim that
   cannot be sourced is softened or removed). Where a source is unclear, a replacement is looked for (archive.org
   and the museum's trusted sources first; a reviewer may be asked for candidates), and nothing is cited until the
   page itself has been opened and read.
7. **Release.** When no finding rated medium or worse is left unsettled, the review block of the course and of
   every unit, lesson, exhibition and podcast record becomes:

   ```yaml
   review: { status: released, authored_by: "AI draft (...)", ai_review: { by: [ChatGPT, Gemini], date: "YYYY-MM-DD" },
             revised_by: "<the revising AI> (AI)", released: "YYYY-MM-DD", human_review: none,
             log: "reviews/<course id>/review-log.json" }
   ```

   `src/lib/release.mjs` checks it. `human_review` must be `none`, both reviewers must be named, the dates must be
   dates, and the log must be the course's. A course is released whole: one record still marked `draft` stops the
   release. The check (`node tools/check.mjs`) refuses any record that says `released` without a signed-off log
   behind it, so no page can say "AI-reviewed" on its own word, in a preview or in a release.
8. **The log.** `reviews/<course id>/review-log.json` records the course, the PDF (date, tool, pages, never
   committed), each reviewer (model as shown, chat times, findings file, whether it read the whole PDF), the counts
   by severity and by decision, every finding (id, reviewer, severity, location, summary, and the decision: `fixed`
   with what was changed, `rejected` with the reason, or `deferred-low`), and the sign-off: date,
   `"signed_off_by": "<the signing AI> (AI)"`, `"status": "released"`, `"human_review": "none"`.
9. **One pull request per course**, with its release note. Released here means the state in the repository. Going
   live is the founder's manual deploy; no agent deploys.

## What the release gate asks

Under the AI-review route (`reviews/policy.yaml`, `release.approvals: not-required`, `route: ai-review`) a release
build of a course needs all of these, and stops naming whichever is missing:

- a readable log for the course, with `human_review: none`;
- a review by each reviewer the policy names, recorded as having read the whole course, with its findings file;
- every finding with a severity and a summary; every finding rated medium, high or critical either `fixed` (saying
  what changed) or `rejected` (with a reason), never deferred;
- a sign-off by an AI, dated, with the status `released`;
- every record of the course marked `released` with a complete review block;
- no picture whose rights are pending, and no record that calls itself `approved` without the named approvals of
  its present text. Neither route waives these two.

It no longer asks for the approvals by named people, a recording of the podcast, or an answer to each open
question on a source. Those are still counted in every build (`unreviewed` in `build.json`), the open questions
are printed on the public source list, and the podcast page says the episode is not recorded.

## What "released" does not mean

It does not mean correct, approved, endorsed or reviewed by a person. Both reviewers were asked not to approve
the course, and neither did. A released lesson's page carries the tag "AI-reviewed" and a note that names the
reviewers and says no teacher or scholar reviewed it; every page of the release carries a band saying the same;
`llms.txt` says "AI-REVIEWED, NOT REVIEWED BY A PERSON"; `build.json` says `approved: false` with
`release_basis: "ai-review"`. A reader who finds a mistake reports it from the Corrections page; the fix goes
through the same checks, and a change of substance goes back to the reviewers.

To make releases wait for named reviewers again, set `release.approvals: required` in `reviews/policy.yaml`.
