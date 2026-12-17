# Checks run for the release of `ih-g10`, 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on the founder's Mac, on branch
`school/grade10-islamic-history` with `main` merged.

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings (26 courses) |
| `npm run snapshot:verify` | 282 verses match |
| `npm run typecheck` | clean |
| `npm test` | 297 of 297 |
| `node src/build.mjs --target release` | 2124 pages, 2163 files |
| `node tools/measure.mjs` | every page inside both budgets |
| `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests without the two whole-site accessibility sweeps (Chrome, 4 workers) | 122 pass, 9 skipped, 1 failed under load (saving the course offline); the offline tests run alone passed 4 of 4 |

Not run: the two whole-site accessibility sweeps (more than 2,000 pages, hours on this shared machine; decision D27
lets a merge go ahead and records it as not run); the museum's own `validate`, tests and build; a test on a real
phone; any test of the live site. Nothing was deployed.
