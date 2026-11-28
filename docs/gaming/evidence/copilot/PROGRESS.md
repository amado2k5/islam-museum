# Copilot games quality work

Branch: `copilot/games-quality-20261128` (isolated worktree)
Pull request: not opened yet.

## Task A — string audit

- Added the repeatable audit and regression test; refreshed the audit after integrating `origin/main`.
- No safe fixes were needed. Placeholder mismatches, Arabic/Urdu parenthesis faults, edge whitespace, untranslated English and unallowed script mixing are all at zero.
- The report lists six allowed identical template/code strings and 134 long strings under UI-control keys (ARIA label, button, label or title), each with file and line, in [strings-audit.md](./strings-audit.md).
- No game source files were edited.

## Task B — accessibility

- Added axe-core as a gaming dev dependency and implemented the local Chrome scanner.
- The scanner uses release-host routes and blocks requests outside the local origin.
- Valid result after rebasing: 56 scans; 9 violations. Eight critical label findings are the Lamp range control in both languages, both sizes and both states ([app.ts:121](../../../../gaming/games/lamp/src/ui/app.ts#L121); the shared element helper's property assignment is [ui.ts:22](../../../../gaming/packages/daily/src/ui.ts#L22)). One serious phone target-size finding is the Kalima back link ([ui.ts:49](../../../../gaming/packages/daily/src/ui.ts#L49)). Full rule, element, state and size details are in [axe-2026-11-28.md](./axe-2026-11-28.md). No game or shared package source was changed.

## Task C — all game checks

- The command builds once, then runs all nine existing checks sequentially against local release hosts; Hudhud receives `HUDHUD_RELEASE=1`. The post-rebase table is in [all-checks-2026-11-28.md](./all-checks-2026-11-28.md). It correctly exits non-zero when checks report problems.
- The latest run found 2 Five Questions CSP `unsafe-eval` failures at [five-questions-play.ts:54](../../../../gaming/tools/five-questions-play.ts#L54) and [line 80](../../../../gaming/tools/five-questions-play.ts#L80); 8 Thread of Time CSP failures at [thread-play.ts:55](../../../../gaming/tools/thread-play.ts#L55) and [line 91](../../../../gaming/tools/thread-play.ts#L91); and 56 “no prototype label” findings at [daily-check.ts:36](../../../../gaming/tools/daily-check.ts#L36). Hudhud's browser suite ran 208 checks with 1 failure; a direct local rerun is in progress to retain the failed assertion and its location. No existing game or check source was edited.

## Task D — release sizes

- The tool measures `/<game-id>/` on the local release host and was rerun after integrating the Granada change from `origin/main`. It records nine current baselines in [sizes-2026-11-28.md](./sizes-2026-11-28.md) and [copilot-sizes-baseline.json](../../../../gaming/tools/copilot-sizes-baseline.json).
- Added the 10% first-move growth guard; the focused regression tests pass. Gzip totals sum separately compressed files.

## Decisions

- Used a new, uniquely named worktree because the proposal's suggested worktree path already exists as another clone; the existing directory was left untouched.
- Kept existing game/check sources unchanged and ran browser tools only against local release hosts. No deployment was run.
