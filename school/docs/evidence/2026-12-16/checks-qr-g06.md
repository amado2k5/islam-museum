# Checks for the release of Qur'an 6 (`qr-g06`), 16 December 2026

Run on the branch after merging `main` (13 courses in the catalogue):

| Check | Result |
| --- | --- |
| `node tools/check.mjs` | no errors, 0 warnings |
| `npm test` | 245 of 245 |
| `npm run typecheck` | clean |
| `npm run snapshot:verify`, `blocked:verify` | 261 verses match; patterns match |
| Release build | 1071 pages, 1110 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests | 194 passed, 1 skipped, of 195 |
| Browser tests (Chrome) | 123 passed and 9 skipped of 134; no failure reported |

The other two browser tests are the accessibility sweep of every page (desktop and phone). It takes well over
half an hour now that there are 1071 pages, and it was still running when the change was merged (decision D27).

Not run: the museum's own `validate`, tests and build. Not checked by anyone: the tajwid statements, word
numbers, meanings and commentary reports, by a reciter, scholar or teacher; the pages, on a phone by a person.
