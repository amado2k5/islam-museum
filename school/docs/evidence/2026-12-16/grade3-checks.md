
## Grade 3 Islamic Studies (`is-g03`), checks on 16 December 2026

- `node tools/check.mjs`: no errors, 0 warnings. `npm run snapshot:verify`: verses match. `npm run typecheck`: clean.
- `npm test`: 349 of 349. Release build: 2935 pages. `node tools/measure.mjs`: every page inside both budgets.
- `node --test workers/school/test/*.test.mjs`: 195 tests, 194 pass, 1 skipped.
- Browser tests: every spec except the two loops over every page of every course, which were run only for the pages of `is-g03` (125 passed, 9 skipped). The full all-pages run was stopped after about three hours on a heavily loaded machine.
- The museum's own validate, test and build were not run. No person looked at the pages.
- After merging `main` (other grades released meanwhile): checker clean, snapshot 529 verses match, `npm test` 369 of 369, release build 3343 pages. The browser tests were not repeated after that merge.
