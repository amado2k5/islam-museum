# Checks: Qur'an 11 (`qr-g11`), 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on branch `school/grade11-quran` with `origin/main` merged.
No person repeated any of them.

| Check | Result |
| --- | --- |
| Content checker with the blocked-names rule (decision D30), `node tools/check.mjs` | No errors, 0 warnings; run before the release |
| Snapshot | Snapshot verified: 285 verses match the records at 59e5ee1c419. |
| Types, `npm run typecheck` | clean |
| Unit tests | ℹ tests 297 ℹ pass 297 ℹ fail 0  |
| Coverage | Checker: 0 error(s), 0 warning(s) · Release gate: open · approvals recorded: 0 for 1512 records |
| Release build | Built release: 2124 pages, 2163 files, 88652 KB in dist/release |
| Page budgets | Every page is inside both budgets. |
| Host tests | ℹ tests 195 ℹ pass 194 ℹ fail 0 ℹ skipped 1  |
| Browser tests | Not finished at merge time (decision D27) |

**Review.** ChatGPT and Gemini each reviewed the whole course (333 pages for ChatGPT, 336 for Gemini). ChatGPT 0 critical, 6 high, 26 medium, 5 low; Gemini 0/4/7/5. 38 fixed, 5 rejected, 10 low deferred. See `../../../reviews/qr-g11/review-log.json`.

**Not run.** The museum's own checks. No screen reader, real phone, print on paper or reading by a teacher or
scholar. The podcast is a script only.
