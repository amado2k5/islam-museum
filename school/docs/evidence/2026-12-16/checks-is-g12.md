# Checks for the release of Islamic Studies 12 (`is-g12`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5), on the branch after merging `main`.

| Check | State |
| --- | --- |
| `node tools/check.mjs`, blocked-names rule included | passed: 7 courses, 224 lessons; after the last merge of `main`, 11 courses, 352 lessons; no errors, 0 warnings |
| `npm run blocked:verify` | the school's patterns match the museum's |
| `npm run snapshot:verify` | passed: 191 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 221 of 221; after the last merge 237 of 237 |
| Release build | 582 pages, 620 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 195: 194 passed, 1 skipped |
| Browser tests (Playwright, the Chrome on this machine, 4 workers) | 134: 123 passed, 9 skipped, 2 failed. Both failures are the page sweep, on two desktop and phone runs, and name only drawings of Hadith 7 (`hd-g07`, already on `main`): an SVG with the role of an image and no title. No page of Grade 12 is named. Passed to the Grade 7 session |
| "Build School" on `main` | started after the merge |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Reviews: ChatGPT ("6.2 Sol High") and Gemini ("Hydrogen") each read the whole PDF of 339 pages; findings and
decisions are in `reviews/is-g12/review-log.json`. The PDF was made before the fixes.

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the pages, on a
phone by a person; the course with a learner.
