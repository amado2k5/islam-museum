## Done

# Copilot games quality work

Branch: `copilot/games-quality-20261128` (isolated worktree)
Pull request: [#8490](https://github.com/amado2k5/islam-museum/pull/8490) — merged 2026-11-29.

## Task A — string audit

- Added the repeatable audit and regression test, then refreshed the report against the latest `main`.
- No safe fixes were needed. Placeholder mismatches, Arabic/Urdu parenthesis faults, edge whitespace, untranslated English and unallowed script mixing are all at zero.
- The report lists six allowed identical template/code strings and 134 long strings under UI-control keys (ARIA label, button, label or title), each with file and line, in [strings-audit.md](./strings-audit.md).
- No game source files were edited.

## Task B — accessibility

- Added `axe-core` as a gaming dev dependency and implemented the local Chrome scanner.
- The scanner uses release-host routes and blocks requests outside the local origin.
- Latest scan after the upstream accessibility fix: 56 scans; one serious phone target-size violation remains for Kalima's back link (`.back`, 375x812, English, after one move). Details are in [axe-2026-11-28.md](./axe-2026-11-28.md). No game or shared package source was changed.

## Task C — all game checks

- The command builds once, then runs all nine existing checks sequentially against local release hosts; Hudhud receives `HUDHUD_RELEASE=1`. It prints one results table and exits non-zero when checks report problems.
- The final aggregate run against the latest `main` completed with all ten result rows reporting zero problems, including 208 Hudhud browser checks. The table is in [all-checks-2026-11-28.md](./all-checks-2026-11-28.md).
- No existing game or check source was edited.

## Task D — release sizes

- The tool measures `/<game-id>/` on the local release host and was rerun after integrating the latest Hudhud artwork from `origin/main`. It records nine current baselines in [sizes-2026-11-28.md](./sizes-2026-11-28.md) and [copilot-sizes-baseline.json](../../../../gaming/tools/copilot-sizes-baseline.json).
- Added the 10% first-move growth guard; the focused regression tests pass. Gzip totals sum separately compressed files.

## Validation

- Gaming tests: 78 files, 2,132 tests passed.
- TypeScript check, standard seven-language strings check, serial release build, and the gaming Worker suite passed (40/40).
- The full sequential browser suite passed with zero reported problems. The separate axe scan found one serious small-screen target-size issue in Kalima's back link; details are recorded above.
- Repository validation passed, and the full repository test suite passed: 67 files, 30,349 tests passed, 2 skipped.

## Decisions

- Used a new, uniquely named worktree because the proposal's suggested worktree path already exists as another clone; the existing directory was left untouched.
- Kept existing game/check sources unchanged and ran browser tools only against local release hosts. No deployment was run.
