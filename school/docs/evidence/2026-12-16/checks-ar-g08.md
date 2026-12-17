# Checks for the release of Arabic 8 (`ar-g08`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). Run on the release branch, on this machine, before
the pull request. No GitHub run was waited for.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | passed: no errors, 0 warnings |
| `npm run snapshot:verify`, `npm run typecheck`, `npm test` | passed: 376 verses; types clean; 317 of 317 |
| Release build, `node tools/measure.mjs`, host tests | 2529 pages; every page inside both budgets; 194 passed, 1 skipped |
| Browser tests (Playwright, local Chrome) | 144 passed, 15 skipped, 1 failed: the Sources page scrolled sideways at 320px (long web addresses in the source list). Fixed in `src/styles/site.css`; the three width tests were then rerun over every page: passed. The all-pages accessibility test was run on the pages under `/en/grades/8/arabic/` only: 2 passed. It was not run over the whole school for this release |
| The museum's own `validate`, tests and build | not run: no museum file changed except the release note in `canary.d/` |

Not checked by anyone: the Arabic, by an Arabic teacher; the facts about Ibn Battuta, by a historian; the pages, on a
phone by a person. There is no recording.
