# Checks: Islamic Studies 11 (`is-g11`), 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on branch `school/grade11-islamic-studies`
with `origin/main` merged. No person repeated any of them.

| Check | Command | Result |
| --- | --- | --- |
| Content checker, with the blocked-names rule (decision D30) | `node tools/check.mjs` | No errors, 0 warnings. Run before the release |
| Snapshot | `npm run snapshot:verify` | 182 verses match |
| Types | `npm run typecheck` | clean |
| Unit tests | `npm test` | 212 of 212 |
| Coverage | `node tools/coverage.mjs` | 0 errors, release gate open |
| Release build | `node src/build.mjs --target release` | 420 pages, 458 files |
| Page budgets | `node tools/measure.mjs` | every page inside both |
| Host tests | `node --test workers/school/test/*.test.mjs` | 195: 194 pass, 1 skipped |
| Browser tests | Playwright, Chrome, 3 workers | 134: 125 pass, 9 skipped |

**The hard block.** The review copy was built on a branch that already held the checker's blocked-names rule, and
the checker passed before the release. The course was designed to need no blocked organisation; both reviewers
were asked to flag any mention and named none, which is not proof.

**Review.** ChatGPT ("6.2 Sol High") and Gemini ("Hydrogen") each said they read all 345 pages. Findings:
ChatGPT 0 critical, 7 high, 49 medium, 10 low; Gemini 0 critical, 3 high, 5 medium, 4 low. 62 fixed, 2 rejected,
14 low deferred. See `../../../reviews/is-g11/review-log.json`.

**Not run.** The museum's own `npm run validate`, `npm test` and `npm run build`. No screen reader, no real phone,
no print on paper, no reading by a teacher or scholar. The revised PDF was not rebuilt or looked at. The podcast
is a script only.
