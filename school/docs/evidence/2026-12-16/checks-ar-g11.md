# Checks: Arabic 11 (`ar-g11`), 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on branch `school/grade11-arabic` with `origin/main` merged.
No person repeated any of them.

| Check | Result |
| --- | --- |
| Content checker with the blocked-names rule (decision D30), `node tools/check.mjs` | No errors, 0 warnings; run before the release |
| Snapshot | Snapshot verified: 366 verses match the records at 48146805f34. |
| Types, `npm run typecheck` | clean |
| Unit tests | ℹ tests 305 ℹ pass 305 ℹ fail 0  |
| Coverage | Checker: 0 error(s), 0 warning(s) · Release gate: open · approvals recorded: 0 for 1620 records |
| Release build | Built release: 2286 pages, 2325 files, 95409 KB in dist/release |
| Page budgets | Every page is inside both budgets. |
| Host tests | ℹ tests 195 ℹ pass 194 ℹ fail 0 ℹ skipped 1  |
| Browser tests | Not finished at merge time (decision D27) |

**Review.** ChatGPT and Gemini each reviewed the whole course (337 pages for ChatGPT, 343 for Gemini). ChatGPT 0 critical, 11 high, 17 medium, 5 low; Gemini 0/3/5/4. 27 fixed, 9 rejected, 9 low deferred. See `../../../reviews/ar-g11/review-log.json`.

**Not run.** The museum's own checks. No screen reader, real phone, print on paper or reading by a teacher or
scholar. The podcast is a script only.
