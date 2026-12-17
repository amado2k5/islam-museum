# Checks for the release of Qur'an 12 (`qr-g12`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5), on the branch after merging `main`.

| Check | State |
| --- | --- |
| `node tools/check.mjs`, blocked-names rule included | passed: 25 courses, 800 lessons, no errors, 0 warnings |
| `npm run blocked:verify` | the school's patterns match the museum's |
| `npm run snapshot:verify` | passed: 279 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 293 of 293, after the count of translation corrections in `test/sources.stest.mjs` went from 27 to 28 (41:33) |
| Release build | 2043 pages, 2082 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 195: 194 passed, 1 skipped |
| Browser tests | not run for this course |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Reviews: ChatGPT ("6.2 Sol High") read the PDF of 353 pages before the fixes and was then sent a description of the
changes. Gemini ("Hydrogen") read the fixed course in three files, then the last 55 pages, and said it had read all
357. Findings and decisions are in `reviews/qr-g12/review-log.json`.

Not checked by anyone: the teaching, by a teacher or a scholar; the commentaries, in printed editions; recitation;
the pages, on a phone by a person; the course with a learner.
