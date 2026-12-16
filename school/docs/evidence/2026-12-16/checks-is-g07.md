# Checks for the release of Islamic Studies 7 (`is-g07`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5).

| Check | State |
| --- | --- |
| `node tools/check.mjs` | passed: 3 courses, 96 lessons, no errors, 0 warnings |
| `npm run snapshot:verify` | passed: 121 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 194 of 194 |
| Release build | 256 pages, 294 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 195: 194 passed, 1 skipped |
| Browser tests (Playwright) | 134: 122 passed, 9 skipped, 3 failed. Two were the menu test (a second grade changes where "Courses" leads; the test now says so) and one the picture test running out of its half-minute (given three minutes). The three then passed when run again, 4 of 4 on both screen sizes; the other tests were not run again |
| "Build School" on `main` | started after the merge |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Baseline before this work (`main` at `4f36069fa4a`, 2 courses): the browser tests gave 118 passed, 9 skipped and 3
failed (the search test since corrected on `main`, and one picture-description test).

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the pages, on a
phone by a person.
