# Checks for the release of Arabic 12 (`ar-g12`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5), on the branch after merging `main`.

| Check | State |
| --- | --- |
| `node tools/check.mjs`, blocked-names rule included | passed: 30 courses, 960 lessons, no errors, 0 warnings |
| `npm run blocked:verify` | the school's patterns match the museum's |
| `npm run snapshot:verify` | passed: 376 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 313 of 313 |
| Release build | 2448 pages, 2487 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 195: 194 passed, 1 skipped |
| Browser tests | not run for this course |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Reviews: ChatGPT ("6.2 Sol High") read the PDF of 332 pages before the fixes and was then sent a description of the
changes. Gemini ("Hydrogen") read the fixed course in four files, then the last 58 pages, and said it had read all
343. Its Arabic spelling findings were tested against the source and rendered pages and were extraction errors; it
withdrew them. Findings and decisions are in `reviews/ar-g12/review-log.json`.

Not checked by anyone: the Arabic, by a teacher of Arabic; the teaching, by a teacher or a scholar; pronunciation;
the pages, on a phone by a person; the course with a learner.
