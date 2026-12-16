# Checks for the release of Islamic History 6 (`ih-g06`), 16 December 2026

Run on the branch before the last merge of `main` (which brought in Islamic Studies 8):

| Check | Result |
| --- | --- |
| `npm run typecheck` | clean |
| `npm run snapshot:verify`, `blocked:verify` | 138 verses match; patterns match |
| Release build | 337 pages, 375 files |
| `node tools/measure.mjs` | every page inside both budgets |
| Host tests | 194 passed, 1 skipped, of 195 |
| Browser tests (Chrome) | 125 passed, 9 skipped |

Run again after that merge: `node tools/check.mjs` (5 courses, no errors, 0 warnings), `snapshot:verify`
(178 verses) and `npm test` (213 of 213). The other checks above were not run again after it.

Not run: the museum's own `validate`, tests and build. Not checked by anyone: the history, by a historian or a
teacher; the succession wording, by Sunni or Shi'i scholars; the pages, on a phone by a person.
