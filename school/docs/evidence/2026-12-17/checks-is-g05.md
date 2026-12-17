# Checks for the release of `is-g05` (17 December 2026), run on one Mac by the writing AI

- `node tools/check.mjs`: no errors, 0 warnings (36 courses).
- `npm run snapshot:verify`: 499 verses match. `npm run typecheck`: clean.
- `npm test`: 349 of 349. `node tools/coverage.mjs`: release gate open.
- `node src/build.mjs --target release`: 2935 pages, 3005 files. `node tools/measure.mjs`: every page inside both budgets.
- Host tests `workers/school/test`: 195, 194 pass, 1 skipped.
- Browser tests (port 4395): 123 passed, 9 skipped, 2 failed. Both failures are the accessibility test on Grade 6 Arabic drawings without a title (not this course); no Grade 5 page had a violation.
- Not run: the museum's own validate, test and build (no museum file changed); "Build School" on GitHub was not waited for.
- Not checked: no teacher, scholar or other person reviewed the course, and no child has tried it.
