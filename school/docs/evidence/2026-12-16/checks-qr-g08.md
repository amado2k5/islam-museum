# Checks for the release of Qur'an 8 (`qr-g08`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). Run on the release branch, on this machine, before
the pull request. No GitHub run was waited for.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | passed: no errors, 0 warnings |
| `npm run snapshot:verify`, `npm run typecheck`, `npm test` | passed: 282 verses; types clean; 269 of 269 |
| Release build, `node tools/measure.mjs`, host tests | 1557 pages; every page inside both budgets; 194 passed, 1 skipped |
| Browser tests (Playwright, local Chrome) | 145 passed, 15 skipped, without the all-pages accessibility test; that test, run on the pages under `/en/grades/8/quran/` only: 2 passed. It was not run over the whole school for this release |
| The museum's own `validate`, tests and build | not run: no museum file changed except `CANARY.md` |

Not checked by anyone: the stopping guidance and word numbers, by a reciter; the meanings, by a scholar; the pages,
on a phone by a person. There is no recording.
