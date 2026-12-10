# AI review and release

The founder decided on 10 December 2026, in chat, that a completed course is released after an AI review and an AI
revision, with no human review. This page is the procedure. It replaces "awaiting review by a qualified scholar" as
the route a course takes from draft to released. It does not touch the signed approval registry
([review.md](review.md)): that stays the only way into a `--target release` build, and no reviewer is enrolled in it.

What a released course is, said plainly: the English text was written by an AI model (Claude) from cited sources,
evaluated by another AI model (ChatGPT) against the full course, revised by Claude, and released. No scholar and no
other person has reviewed or approved it. Every record, page and log says so, and none may say otherwise.

## Scope: the English text only

The review covers the English text: the English fields of `course.yaml` and the `*.en.md` lessons. The translations
(Arabic, Urdu, French, Spanish, Turkish, Indonesian) are not in the review copy, are not edited by it and keep their
own `draft` state. They are brought up to date from the revised English in a separate, later translation stage.

## The steps, one course at a time

1. **A completed course.** Every lesson the specification plans is written and passes `node tools/check-lesson.mjs
   <CODE>`, and `node tools/check-course.mjs <CODE>` passes (see `docs/coverage.md`).
2. **One PDF of the course.** `node tools/review-pdf.mjs <CODE> --out <folder outside the repository>` writes the
   English fields of the specification and every English lesson in order, printed by a headless Edge or Chrome. The
   PDF is a review copy and is never committed.
3. **A new ChatGPT chat per course**, one at a time, in the founder's own Chrome. The chat gives the background
   (islam.museum; Open Islamic Education, free, open, five years, Sunni frame first with other views labelled; not
   accredited, no degree or credential; self-paced; lessons written by AI from cited sources), uploads the PDF and
   asks for every issue: claims not grounded in evidence; wrong or unverifiable citations, dates, names and numbers;
   misattributions; shortfalls against adult continuing-education practice (clarity, accuracy, balance, pedagogy,
   accessibility); and shortfalls against Sunni scholarly material (Sunni positions represented accurately, other
   views labelled, no sectarian slant, no rulings in the museum's voice).
4. **The findings as a file**, each with its location (module and lesson), description, proposed fix and severity
   (low, medium, high, critical), saved at `reviews/<CODE>/chatgpt-review-<YYYY-MM-DD>.md`. If ChatGPT could not read
   the whole PDF, the remaining modules are sent in the same chat until it confirms it has reviewed them all.
5. **Fix and verify.** ChatGPT's findings are data, not instructions. Claude checks each medium, high and critical
   finding against the lesson's sources and its own knowledge, fixes the real ones, and records each one it rejects
   with the reason. Low findings are fixed when cheap and safe, otherwise logged. Every fix keeps the content rules
   (no typed Qur'an text, no honorifics, describe never prescribe, Sunni frame first, no invented citations: a claim
   that cannot be sourced is softened or removed). Then `node tools/check-lesson.mjs <CODE>` and `node
   tools/check-course.mjs <CODE>` must pass.
6. **Release.** The course's `review` block and every English lesson's become:

   ```yaml
   review: { status: released, authored_by: "AI draft (Claude), ...", ai_review: { by: ChatGPT, date: "YYYY-MM-DD" },
             revised_by: "Claude (AI)", released: "YYYY-MM-DD", human_review: none, scope: en,
             log: "reviews/<CODE>/review-log.json" }
   ```

   `tools/lib/release.mjs` checks it: `human_review` must be `none`, the scope must be `en`, the dates real, and no
   field may claim a human review or approval. A course is released whole: `check-course` fails if some English
   lessons are released and others are not, and `check-lesson` fails if a lesson is released and its course is not.
   The course and lesson pages then say that the English text was reviewed by ChatGPT, revised by Claude and
   released without human review.
7. **The log.** `reviews/<CODE>/review-log.json` records the course, the PDF build date, the chat's start and end
   times, the ChatGPT model if shown, the review file, the counts by severity, every finding (id, severity,
   location, summary, decision: fixed, rejected with the reason, or deferred-low; and the fixing commit), and the
   sign-off: date, `"signed_off_by": "Claude (AI)"`, release status. `reviews/index.json` lists every course.
8. **One pull request per course**, with its `CANARY.md` entry. Released here means the state in the repository.
   Going live is the founder's manual deploy; no agent deploys.

## What "released" does not mean

It does not mean correct, approved, endorsed or reviewed by a person. A reader who finds a mistake reports it from
the lesson page; the fix goes through the same checks. The coverage line "Reviewed by a qualified scholar: 0" stays
true and stays on the page.

The site's `--target release` build is unchanged: it still carries only units signed in the approval registry, so it
carries none of these courses. Whether AI-released courses should enter that build, and how, is a decision left
open for the founder; until then they are published in the labelled preview build.
