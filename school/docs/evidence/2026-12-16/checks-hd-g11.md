# Checks: Hadith 11 (`hd-g11`), 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on branch `school/grade11-hadith` with
`origin/main` merged. No person repeated any of them.

| Check | Command | Result |
| --- | --- | --- |
| Content checker, with the blocked-names rule (decision D30) | `node tools/check.mjs` | No errors, 0 warnings. Run before the release |
| Snapshot | `npm run snapshot:verify` | 246 verses match |
| Types | `npm run typecheck` | clean |
| Unit tests | `npm test` | 249 of 249 |
| Coverage | `node tools/coverage.mjs` | 0 errors, release gate open |
| Release build | `node src/build.mjs --target release` | 1152 pages, 1190 files |
| Page budgets | `node tools/measure.mjs` | every page inside both |
| Host tests | `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests | Playwright | Not finished at merge time (decision D27) |

**Review.** ChatGPT ("6.2 Sol High") and Gemini ("Hydrogen") each said they read all 317 pages. Findings: ChatGPT 0
critical, 7 high, 25 medium, 5 low; Gemini 0 critical, 1 high, 2 medium, 2 low. 32 fixed, 3 rejected, 7 low
deferred. See `../../../reviews/hd-g11/review-log.json`. The blocked-names rule passed; neither reviewer named a
mention, which is not proof.

**Not run.** The museum's own checks. No screen reader, real phone, print on paper or reading by a teacher or
scholar. The revised PDF was not looked at. The podcast is a script only. An engine fault found on the way: a
`source` block whose reference is a work passes the checker and stops the page renderer; the course avoids it.
