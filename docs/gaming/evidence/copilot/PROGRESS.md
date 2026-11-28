# Copilot games quality work

Branch: `copilot/games-quality-20261128` (isolated worktree)
Pull request: not opened yet.

## Task A — string audit

- Added the repeatable audit and regression test; ran it against all game and package string tables.
- Applied certain fixes only. Placeholder mismatches, Arabic parenthetical faults and edge whitespace are all at zero.
- The audit found zero placeholder mismatches, Arabic/Urdu parenthesis faults, edge whitespace faults, untranslated English, or unallowed script mixing. Six identical template/code strings are listed as allowed; the report lists 134 long strings whose keys identify an ARIA label, button, label or title, each with file and line, in [strings-audit.md](./strings-audit.md). No translation fixes were needed.
- No game source files were edited.

## Task B — accessibility

- Added axe-core as a gaming dev dependency and implemented the local Chrome scanner.
- The first scan used the registry's source-tree path, not its release-host path, so its result was discarded. Corrected the scanner to use the release-host path and added a guard against leaving the local origin.
- Valid result: 56 scans; 9 violations (the Lamp range control lacks a label in both languages and sizes, plus one Kalima phone target-size issue). Full rule, element, state and size details are in [axe-2026-11-28.md](./axe-2026-11-28.md). No game source was changed.

## Task C — all game checks

- The new command builds once and runs all nine existing checks sequentially on local hosts. The first complete run and table are in [all-checks-2026-11-28.md](./all-checks-2026-11-28.md); the command correctly exited non-zero for findings.
- Leave for Claude (no existing check or game source was changed): Five Questions had 13 CSP `unsafe-eval` failures at [five-questions-play.ts:54](../../../../gaming/tools/five-questions-play.ts#L54) and [line 80](../../../../gaming/tools/five-questions-play.ts#L80); The Thread of Time had 9 at [thread-play.ts:55](../../../../gaming/tools/thread-play.ts#L55) and [line 91](../../../../gaming/tools/thread-play.ts#L91); the daily check reports 56 missing prototype labels at [daily-check.ts:36](../../../../gaming/tools/daily-check.ts#L36), although those games are released. Hudhud checks ran 869.9 seconds but produced no JSON summary; its report-writer is [hudhud-checks.ts:6730](../../../../gaming/tools/hudhud-checks.ts#L6730). The runner now preserves child-process failure details and reports zero runs when no summary exists.

## Task D — release sizes

- The first sizing pass revealed that registry `page` values are source paths, not release-host routes. Reworked the tool to measure `/<game-id>/` on the local release host and recorded nine corrected baselines in [sizes-2026-11-28.md](./sizes-2026-11-28.md) and [copilot-sizes-baseline.json](../../../../gaming/tools/copilot-sizes-baseline.json).
- Added the 10% first-move growth guard. The focused size test passed (2/2); the gzip total sums separately compressed files. The baseline and report will be regenerated after merging current `origin/main`, which changed Granada's source.

## Decisions

- Used a new, uniquely named worktree because the proposal's suggested worktree path already exists as another clone; the existing directory was left untouched.
- Kept the inherited Chrome scripts unchanged and run the new tools only against the local release host.
