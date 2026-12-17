# Checks for `is-g02`, 17 December 2026 (run on the writer's machine; no GitHub run was waited for)

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | 36 courses, no errors, 0 warnings |
| `npm run snapshot:verify` | 505 verses match |
| `npm run typecheck`, `npm test` | clean; 349 of 349 |
| `node src/build.mjs --target release` | 2935 pages, 3035 files; release gate open |
| `node tools/measure.mjs` | every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests (Chrome) | 132 of the 134 tests reported; 2 offline-saving tests timed out under load and passed when run again alone. The two whole-site accessibility crawls ("every page passes the automated WCAG 2.2 AA checks", desktop and phone) were NOT completed: they were stopped after about three hours while other sessions were running theirs. Instead the 81 pages of this course were checked with axe and for sideways scrolling at 360 px: no violation. |

Not done: no screen reader or disabled-reader testing; no test with a child; no teacher or scholar review.
