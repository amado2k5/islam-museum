# Checks: Islamic History 11 (`ih-g11`), 16 December 2026

Run by the AI that wrote and revised the course (Claude Sonnet 5.5), on branch `school/grade11-islamic-history` with `origin/main` merged.
No person repeated any of them.

| Check | Result |
| --- | --- |
| Content checker with the blocked-names rule (decision D30), `node tools/check.mjs` | No errors, 0 warnings; run before the release |
| Snapshot | Snapshot verified: 269 verses match the records at a91596d226e. |
| Types, `npm run typecheck` | clean |
| Unit tests | ℹ tests 277 ℹ pass 277 ℹ fail 0  |
| Coverage | Checker: 0 error(s), 0 warning(s) · Release gate: open · approvals recorded: 0 for 1228 records |
| Release build | Built release: 1719 pages, 1758 files, 71590 KB in dist/release |
| Page budgets | Every page is inside both budgets. |
| Host tests | ℹ tests 195 ℹ pass 194 ℹ fail 0 ℹ skipped 1  |
| Browser tests | Not finished at merge time (decision D27) |

**Review.** ChatGPT and Gemini each reviewed the whole course (307 pages). ChatGPT 0 critical, 8 high, 32 medium, 8 low; Gemini 0/1/6/5. 47 fixed, 0 rejected, 13 low deferred. See `../../../reviews/ih-g11/review-log.json`.

**Not run.** The museum's own checks. No screen reader, real phone, print on paper or reading by a teacher or
scholar. The podcast is a script only.
