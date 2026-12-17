# Checks for `hd-g02`, 17 December 2026 (run on the writer's machine; no GitHub run was waited for)

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm test`, `npm run typecheck` | 365 of 365; clean |
| `node src/build.mjs --target release` | builds; release gate open |
| Browser tests (Chrome), all but the two whole-site accessibility crawls | 124 passed, 10 skipped |
| This course's 81 pages with axe and for sideways scrolling at 360 px | no violation |

Not run: the two whole-site crawls ("every page passes the automated WCAG 2.2 AA checks"). No screen reader or disabled-reader testing; no test with a child; no teacher or scholar review.
