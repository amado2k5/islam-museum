# Checks for the release of Hadith 8 (`hd-g08`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). Run on the release branch, on this machine, before
the pull request. No GitHub run was waited for.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | passed: no errors, 0 warnings |
| `npm run snapshot:verify`, `npm run typecheck` | passed |
| `npm test` | passed: 221 of 221 |
| Release build, `node tools/measure.mjs` | built; every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 passed, 1 skipped (run before the last merge of `main`) |
| Browser tests (Playwright, local Chrome) | 123 passed, 9 skipped, 2 failed: both are `a11y.spec`, only on Grade 7 Hadith pages already on `main` (drawings without a title); no Grade 8 page failed. Run before the last merges of `main`, which brought other grades; not rerun after them |
| The museum's own `validate`, tests and build | not run: no museum file changed except `CANARY.md` |

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the pages, on a
phone by a person.
