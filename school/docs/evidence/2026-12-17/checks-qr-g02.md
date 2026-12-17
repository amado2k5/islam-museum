# Checks for `qr-g02`, 17 December 2026 (run on the writer's machine; no GitHub run was waited for)

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm test` | 417 of 417 |
| `npm run snapshot:verify` | 551 verses match the records |
| This course's 81 pages with axe and for sideways scrolling at 360 px (Chrome) | no violation |

Also run: `npm run typecheck` (clean) and the release build.

Not run for this course: the other browser tests, the host tests, the size budgets. No screen reader or disabled-reader testing; no test with a child; no teacher or scholar review. The revised course was not sent back to the reviewers.
