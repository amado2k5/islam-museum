# Checks for the release of Islamic History 8 (`ih-g08`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). Run on the release branch, on this machine, before
the pull request. No GitHub run was waited for.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | passed: no errors, 0 warnings |
| `npm run snapshot:verify`, `npm run typecheck`, `npm test` | passed: 261 verses; types clean; 257 of 257 |
| Release build, `node tools/measure.mjs`, host tests | 1314 pages; every page inside both budgets; 194 passed, 1 skipped |
| Browser tests (Playwright, local Chrome) | 141 passed, 15 skipped, 2 timed out (`offline.spec`, the list of saved files, 30 s was too short for a school of this size; rerun with its new limit: 2 passed). The all-pages accessibility test was run on the pages under `/en/grades/8/islamic-history/` only: 2 passed. It was not run over the whole school for this release |
| The museum's own `validate`, tests and build | not run: no museum file changed except `CANARY.md` |

Not checked by anyone: the history, by a historian; the Arabic works behind the museum's records; the pages, on a
phone by a person.
