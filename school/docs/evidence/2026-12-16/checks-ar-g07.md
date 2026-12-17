# Checks for the release of Arabic 7 (`ar-g07`), 16 December 2026

Written by the AI that released the course (Claude Sonnet 5.5). Results are from after merging `main`, before the
merge of the pull request.

| Check | State at merge |
| --- | --- |
| `node tools/check.mjs` | passed: 20 courses, 640 lessons, no errors, 0 warnings |
| `npm run snapshot:verify` | passed: 269 verses |
| `npm run typecheck` | clean |
| `npm test` | passed: 273 of 273 |
| Release build | 1638 pages, 1677 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests (`workers/school`) | 194 passed, 1 skipped |
| Browser tests (Playwright) | not run before merge |
| The museum's own `validate`, tests and build | not run: no file of the museum's site or records changed except `CANARY.md` |

Not checked by anyone: the Arabic, by an Arabic teacher; the teaching; the pages, on a phone by a person.

## Run after the merge

The automated accessibility check (axe, WCAG 2.2 AA, folded and unfolded) over all 406 Grade 7 pages, desktop only,
passed on `main` on 16 December 2026. The phone size and the other browser tests were not run for this course.

## Corrected after release

The word list's entry for "read!" from Qur'an 96:1 pointed at word 5 ("He created") instead of word 1: the writing AI
counted the opening line, which the school's numbering leaves out. Found by the Grade 8 session, checked with the
engine and corrected. The other ten verse words of the list were checked the same way and were right. ChatGPT had
listed the numbering as a doubt (AR-G07-D04) and it was not checked then. The reviewers did not see the correction.
