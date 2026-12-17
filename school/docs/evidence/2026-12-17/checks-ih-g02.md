# Checks for `ih-g02`, 17 December 2026 (run on the writer's machine; no GitHub run was waited for)

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm test`, `npm run typecheck` | 397 of 397; clean |
| `node src/build.mjs --target release` | builds; release gate open |
| This course's 81 pages with axe and for sideways scrolling at 360 px (Chrome) | no violation |

Not run for this course: the other browser tests, the host tests, the size budgets. No screen reader or disabled-reader testing; no test with a child; no teacher or scholar review. The revised course was not sent back to the reviewers.
