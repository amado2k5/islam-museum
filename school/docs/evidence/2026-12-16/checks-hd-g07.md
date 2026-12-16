# Checks for the release of Hadith 7 (`hd-g07`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). The founder said not to wait for CI, build or long
tests before merging, so only the checks marked with a result had finished at merge.

| Check | State at merge |
| --- | --- |
| `node tools/check.mjs` | passed: 4 courses, 128 lessons, no errors, 0 warnings |
| `npm run snapshot:verify` | passed: 126 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 208 of 208 |
| Release build | 337 pages, 375 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 194 passed, 1 skipped |
| Browser tests (Playwright) | not finished at merge |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the pages, on a
phone by a person.
