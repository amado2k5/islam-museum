# Checks run for the release of Islamic Studies 4 (`is-g04`), 16 and 17 December 2026

Run on the founder's machine by the AI that wrote the course, while five other sessions were running their own tests.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings (36 courses) |
| `npm run snapshot:verify` | 495 verses match |
| `npm run typecheck` | clean |
| `npm test` | 349 of 349 pass |
| `node tools/coverage.mjs` | release gate open |
| `node src/build.mjs --target release` | 2935 pages, 3003 files |
| `node tools/measure.mjs` | every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests without the two whole-site crawls (`--grep-invert "every page passes|no page scrolls"`, 2 workers) | 120 passed, 6 skipped |
| WCAG 2.2 AA rules (axe) and sideways scroll at 320px on the 81 pages of this course, everything opened | pass |

**Not completed:** the two whole-site crawls (every page's automated checks, and no sideways scroll, over 2935 pages) were started with 4 workers, ran two hours under heavy machine load, had browser crashes and were stopped. They have not passed on this release. No person tested the pages with a screen reader or a child.
