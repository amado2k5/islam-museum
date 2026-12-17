# Checks for the release of Hadith 12 (`hd-g12`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5), on the branch after merging `main`.

| Check | State |
| --- | --- |
| `node tools/check.mjs`, blocked-names rule included | passed: 20 courses, 640 lessons, no errors, 0 warnings |
| `npm run blocked:verify` | the school's patterns match the museum's |
| `npm run snapshot:verify` | passed: 269 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 273 of 273 |
| Release build | 1638 pages, 1677 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 195: 194 passed, 1 skipped |
| Browser tests | not run for this course |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Reviews: ChatGPT ("6.2 Sol High") read the whole PDF of 329 pages before the fixes. Gemini ("Hydrogen") first
could not confirm it had read every page, then reviewed the fixed course in three files in a new chat and said it
read each in full. Findings and decisions are in `reviews/hd-g12/review-log.json`.

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the pages, on a
phone by a person; the course with a learner.
