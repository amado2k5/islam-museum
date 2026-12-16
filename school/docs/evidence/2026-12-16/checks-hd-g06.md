# Checks for the release of Hadith 6 (`hd-g06`), 16 December 2026

Written by the AI that released the course. The founder said that day: "do not wait for ci/build/test", so the
course was merged when the checks marked "passed" had finished. The others are not claimed.

| Check | State at merge |
| --- | --- |
| `node tools/check.mjs` | passed: 2 courses, 64 lessons, no errors, 0 warnings |
| `npm test` | passed: 150 of 150 |
| `npm run typecheck`, `npm run snapshot:verify`, `node tools/coverage.mjs`, release build, `node tools/measure.mjs` with the released records | not finished at merge. `snapshot:verify` had passed on this branch with the 99 verses when they were written, and `measure` had passed on a preview of the draft |
| Host tests (`workers/school`) | not finished at merge |
| Browser tests (Playwright) with the two courses | not finished at merge. The engine's browser tests had passed with a three-course temporary school before this course existed |
| "Build School" on `main` | started after the merge |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Not checked by anyone: the teaching, by a teacher or a scholar; the reports, in a printed edition; the pages, on a
phone by a person.
