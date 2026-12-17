# Checks run for the release of `qr-g10`, 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on the founder's Mac, on branch
`school/grade10-quran` with `main` merged.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings (33 courses) |
| `npm run snapshot:verify` | 483 verses match (run before the last merge of `main`; checker and tests passed after it) |
| `npm run typecheck` | clean (before the last merge of `main`) |
| `npm test` | 325 of 325 |
| `node src/build.mjs --target release` | 2691 pages |
| `node tools/measure.mjs` | every page inside both budgets (before the last merge of `main`) |
| `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped (before the last merge of `main`) |
| Browser tests without the two whole-site accessibility sweeps (Chrome, 4 workers) | 123 pass, 9 skipped, 0 failed |

Not run: the two whole-site accessibility sweeps (decision D27 lets a merge go ahead and records it as not run); the
museum's own `validate`, tests and build; a test on a real phone; any test of the live site. No scholar, teacher or
other person has reviewed the course. Nothing was deployed.
