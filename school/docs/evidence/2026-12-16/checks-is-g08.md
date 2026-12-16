# Checks for the release of Islamic Studies 8 (`is-g08`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). Run on the release branch in the Grade 8
worktree, on this machine, before the pull request. No GitHub run was waited for.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | passed: 3 courses, 96 lessons, no errors, 0 warnings |
| `npm run snapshot:verify` | passed: 141 verses match |
| `npm run typecheck` | clean |
| `npm test` | passed: 154 of 154 |
| `node tools/coverage.mjs` | release gate open |
| `node src/build.mjs --target release` | 256 pages, 294 files |
| `node tools/measure.mjs` | every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 passed, 1 skipped |
| Browser tests (Playwright, local Chrome, port 4398) | 125 passed, 9 skipped, 0 failed (after `courses.spec` was made to count any second grade) |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Baseline before the course was written, at `a4dafb8fd2e`: browser tests 119 passed, 9 skipped, 2 timed out
(`pictures have words`, which visits every page of the first course inside 30 seconds, with other sessions
running on the same machine).

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the pages, on a
phone by a person.
