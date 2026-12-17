# Checks for the release of Islamic History 7 (`ih-g07`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). The founder said not to wait for CI, build or long
tests before merging. Results are from after merging `main`.

| Check | State at merge |
| --- | --- |
| `node tools/check.mjs` | passed: 8 courses, 256 lessons, no errors, 0 warnings |
| `npm run snapshot:verify` | passed: 194 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 225 of 225 |
| Release build | 663 pages, 701 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 194 passed, 1 skipped |
| Browser tests (Playwright) | not run before merge |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

## Fixed here from an earlier release

The browser run for Hadith 7, finished after its merge, showed 123 passed, 9 skipped and 2 failed: four drawings
declared `role="img"` with no name inside the file (two of `hd-g07`, and two of `ih-g07` before its release). The
page already names each picture, so the attribute was removed from the drawings.

Not checked by anyone: the teaching, by a teacher or a historian; the books the museum's records cite; the pages,
on a phone by a person.

## Run after the merge

The automated accessibility check (axe, WCAG 2.2 AA, folded and unfolded) over all 406 Grade 7 pages, desktop only,
passed on `main` on 16 December 2026. The phone size and the other browser tests were not run for this course.
