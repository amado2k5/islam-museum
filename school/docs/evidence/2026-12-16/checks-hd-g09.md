# Checks for the release of Hadith 9 (`hd-g09`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). Run on the branch after merging `main`.

| Check | State |
| --- | --- |
| `node tools/check.mjs` | passed: 11 courses, no errors, 0 warnings |
| `npm run snapshot:verify` | passed: 241 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 237 of 237 |
| Release build | 908 pages, 946 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 195: 194 passed, 1 skipped |
| Browser tests (Playwright) | not run for this course: the engine was not changed, and the founder's instruction is not to wait for long runs (D27) |
| "Build School" on `main` | started after the merge; result not waited for |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Not checked by anyone: the teaching, by a teacher or a scholar; the gradings and definitions against the scholars' own
books; the reports in a printed edition; the pages, on a phone by a person.
