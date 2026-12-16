# Checks for the release of Arabic 6 (`ar-g06`), 16 December 2026

Run on the branch after merging `main` (17 courses in the catalogue):

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm test` | 273 of 273 |
| `npm run typecheck` | clean |
| `npm run snapshot:verify`, `blocked:verify` | 269 verses match; patterns match |
| Release build | 1638 pages, 1677 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests | 194 passed, 1 skipped, of 195 |
| Browser tests (Chrome) | 123 passed, 9 skipped, of 132 |

Left out of the browser run: the accessibility sweep of every page (desktop and phone), which takes well over half
an hour at this size. It did not run to the end for Grade 6 Qur'an either.

Not run: the museum's own `validate`, tests and build. Not checked by anyone: the Arabic, by a teacher or
specialist; the pages, on a phone by a person.
