# School book review and Arabic 1 source correction

## Approved scope and proposal

Risk: non-impacting. The founder requested private, sequential Gemini review of all 60 school books with only HIGH/CRITICAL corrections, and previously directed that book corrections applicable to source courses be carried back to the repository. This record documents that existing authorization; no new publication is authorized.

Files: school/content/courses/ar-g01/units/u1.yaml through u8.yaml (repair paragraphs and revision metadata); school/reviews/ar-g01/review-log.json (append review record); this note; canary.d/2026-12-17-school-book-review.md.

Intent: explicitly refute the misconception printed immediately before each Grade 1 Arabic repair, rather than leaving a six-year-old to infer the correction. Preserve existing lessons, evidence and release history. English course wording only, matching the English school-book scope.

## Outcome

All 60 school books received individual sequential Gemini text reviews on 17 December 2026. Extraction truncation was addressed by overlapping supplements. One HIGH issue group was accepted and corrected in all eight Arabic 1 unit summaries. Gemini rechecked all eight corrected summary raster images. No CRITICAL issue was substantiated. Other apparent visual/Arabic errors were not accepted from extraction alone.

This is not full visual, primary-source or rights clearance, and not publication sign-off. Other 59 books had no verified HIGH/CRITICAL finding accepted in this pass. Medium/low polish was outside scope. No book files, extracted text or page images are committed here.

Local artifacts: ~/Documents/school_books_drafts/2026-12-17/ (PDFs, reviews/REVIEW_STATUS.json, reviews/README.md, per-book triage, reviews/REVIEW_HANDOFF.md). Corrected book: PDFs/Grade-01/ar-g01-english-illustrated-draft.pdf. Gemini review: https://gemini.google.com/app/b5c6f119a495f5ac.

Validation: eight replacement repair fields checked against the corrected book overlay; YAML parsing and diff inspection. No build, tests or CI wait, following the founder instruction. Deployment remains a separate founder action.
