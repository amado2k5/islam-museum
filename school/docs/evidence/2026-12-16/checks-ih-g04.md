# Checks run for the release of Islamic History for Grade 4, "Leading, asking and building" (`ih-g04`), 17 December 2026

Run on the founder's machine by the AI that wrote the course, while other sessions were running their own tests.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm run snapshot:verify` | all verses match |
| `npm run typecheck` | clean |
| `npm test` | all pass |
| Coverage gate | open |
| Release build and page budgets | built; every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests without the two whole-site crawls | 120 passed, 6 skipped |
| WCAG 2.2 AA rules (axe) and sideways scroll at 320px on the 81 pages of this course, everything opened | pass |

**Not run to completion:** the two whole-site crawls (every page of the school) take hours on this loaded machine and were not completed for this release. No person tested the pages with a screen reader or a child.
