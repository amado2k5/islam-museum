# Checks run for the release of `hd-g10`, 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on the founder's Mac, on branch
`school/grade10-hadith`.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm run snapshot:verify` | verses match |
| `npm run typecheck` | clean |
| `npm test` | 245 of 245 (before the last merge of `main`) |
| `node src/build.mjs --target release` | 1071 pages, 1109 files (before the last merge of `main`) |
| `node tools/measure.mjs` | every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests (Chrome, 4 workers, 1.7 hours on a heavily loaded machine) | 124 pass, 9 skipped, 1 failed: the offline file-list test ran past its 30-second limit; run alone it passed in 5 seconds on desktop and phone |

Not run: the museum's own `validate`, tests and build; a test on a real phone; any test of the live site. Nothing
was deployed.
