# Checks run for the release of `is-g10`, 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on the founder's Mac, on branch
`school/grade10-islamic-studies` with `main` merged.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings (5 courses) |
| `npm run snapshot:verify` | 189 verses match |
| `npm run typecheck` | clean |
| `npm test` | 212 of 212 |
| `node tools/coverage.mjs` | release gate open |
| `node src/build.mjs --target release` | 420 pages, 458 files |
| `node tools/measure.mjs` | every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests (Chrome, 4 workers) | 134: 125 pass, 9 skipped |

Not run: the museum's own `validate`, tests and build (the school's change does not touch them); a test on a real
phone; any test of the live site. Nothing was deployed.
