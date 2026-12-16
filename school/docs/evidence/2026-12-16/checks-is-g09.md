# Checks for the release of Islamic Studies 9 (`is-g09`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5).

Baseline before this work (`main` at `0446ac77e50`, 2 courses): checker clean, 99 verses, unit tests 150 of 150,
release build 174 pages and 212 files, host tests 195 (194 passed, 1 skipped).

| Check | State |
| --- | --- |
| `node tools/check.mjs` | passed: 4 courses, 128 lessons, no errors, 0 warnings |
| `npm run snapshot:verify` | passed: 134 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 208 of 208 |
| Release build | 338 pages, 376 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 195: 194 passed, 1 skipped |
| Browser tests (Playwright, Chrome, 4 workers) | 134: 125 passed, 9 skipped, 0 failed (18 minutes) |
| "Build School" on `main` | started after the merge; result not waited for |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

After merging `main` again (with `hd-g07` and `is-g08`), before the pull request: checker clean (6 courses), 177 verses,
typecheck clean, unit tests 216 of 216, release build 501 pages and 539 files, budgets passed, host tests 194 passed (a later merge with `ih-g06`: 7 courses, 194 verses, unit tests 221 of 221, release build 582 pages and 620 files)
and 1 skipped. The browser tests above were run before that merge and were not run again.

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the descriptions
of the Ibadi, Ja'fari and Zaydi traditions, by anyone of those traditions; the pages, on a phone by a person.
