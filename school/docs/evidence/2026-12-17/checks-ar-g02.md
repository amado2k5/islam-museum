# Checks for `ar-g02`, 17 December 2026 (run on the writer's machine; no GitHub run was waited for)

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm test`, `npm run typecheck` | 426 of 426; clean |
| `npm run snapshot:verify` | 551 verses match the records |
| `node src/build.mjs --target release` | builds; release gate open |
| This course's 81 pages with axe and for sideways scrolling at 360 px (Chrome) | no violation |

Not run for this course: the other browser tests, the host tests, the size budgets. No screen reader or disabled-reader testing; no test with a child; no Arabic teacher or scholar review. The revised course was not sent back to the reviewers.
