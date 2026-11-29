# Granada Copilot progress

## 29 November 2026

- Worktree: `copilot/granada-ns`
- PR: pending
- Task 1 — art intake: implemented `gaming/tools/copilot-granada-art-intake.ts` and `art:granada-intake`. Current manifest has 0 matching `granada/` entries in groups `GR-A` through `GR-G`; report: `docs/gaming/evidence/copilot/granada/art-intake.md`.
- Task 2 — regression matrix: implemented `gaming/tools/copilot-granada-matrix.ts` and `checks:granada`. The report is `docs/gaming/evidence/copilot/granada/matrix-2026-11-29.md`.
- Task 3 — north-star gaps: implemented `docs/gaming/evidence/copilot/granada/north-star-elements.json` and `gaming/tools/copilot-granada-gaps.ts`. Initial local pass found 5 of 21 elements present; report: `docs/gaming/evidence/copilot/granada/gaps-2026-11-29.md`.
- Task 4 — strings and performance: implemented `gaming/tools/copilot-granada-strings.ts`, its guard test, `gaming/tools/copilot-granada-perf.ts`, and `gaming/tools/copilot-granada-perf.gtest.ts`. Performance was measured at all six preset/viewport combinations.

### Remaining
- Claude: missing north-star elements and the in-game systems they own.
- ChatGPT: provide `GR-A` through `GR-G` manifest entries and source files.
- Devin: provide and land the remaining Granada 3D models.

## 29 November 2026 — follow-up rerun

- PR: #8502 (merged)
- Reran Task 1 after ChatGPT's GR-A work: 21 matching icons checked; 13 faults reported and 8 OK. Eight OK icons produced 16 WebP outputs; 4 contact sheets produced. Fault details are in `art-intake.md`.
- Reran Task 3 after Devin's N8 merge: 5/21 present (23.8%), unchanged.
- Fixed the GR-11 matrix bug: the check now derives the season from day and restarts a fresh valley before sampling. English and Arabic GR-11 now pass.
- Existing English/Arabic play and 5-minute soak rows remain failed in the matrix evidence; Claude's board answer says these tools/branches should be coordinated and no repeat reports were added.

## Granada follow-ups F1–F3 — 29 November 2026

- PR: #8504 (merged)
- F1: rerun on origin/main. Matrix fixed to run dedicated tools with `gaming/` as cwd. English and Arabic GR-01–GR-12 matrix rows pass, including the 5-minute soak.
- F2: real selectors audited from `gaming/games/granada/src/ui/app.ts` and live `?debug=1`. The season is `#seasonbox`, the top bar is `header.bar`, and the palace is present in `stage().info().models`. Missing construction targets use `#gr-*` selectors. Share: 9/21 (42.9%).
- F3: intake now repairs icon WebPs only—crop opaque box, pad and centre at 80%, transparent corners. Source PNGs remain untouched. Selected 35 images (GR-A plus GR-B): zero faults; 21 GR-A icons include 13 repairs and 14 GR-B catalogue pieces are OK. Manifest draft and 4 GR-A contact sheets refreshed.

## 29 November 2026 — Codex isolated C1

- User requested an isolated copy because Copilot is active; its worktree and uncommitted files are untouched.
- Scope: the supplied C1–C4 implementation brief; internal tools/evidence only, non-impacting.
- C1: static 918-file inventory, source-file inspection and per-character reports; six fixture tests cover missing files, failures, square names, pose measurements and hashes. GR-H source and work-pose naming assumptions are recorded in the inventory.
- Full validation and PR: pending.

## Copilot C1–C4 — 29 November 2026

- C1: added `gaming/tools/copilot-art-status.ts`, `art:status`, `copilot-art-status.json` and a fixture test. Current totals: Granada 154/196, Hudhud characters 22/380, people 0/264, emblems 18/18. Reports: `docs/gaming/evidence/copilot/art-status-2026-11-29.md` and `docs/gaming/evidence/copilot/art-status.json`.
- C2: GR-A, GR-B, GR-G and GR-H intake reran; 162 files selected, 0 intake faults. GR-H WebP/PNG outputs and manifest draft refreshed.
- C3: gap share reran at 1500×860: 9/21 (42.9%). The six-pair performance rerun had no draw-call or triangle growth above 15%; the baseline was not changed.
- C4: all nine games, four sizes, window and full screen passed; 108 screens looked at, 0 fit faults. Report: `docs/gaming/evidence/copilot/fit-2026-11-29.md`.

### C1 correction validation
- Scanned 276/918 expected files: Granada 162/256, Hudhud 96/380, people 0/264, emblems 18/18; 203 files pass technical checks. Presence is reported separately from faults.
- Opaque-pixel baseline/height means alpha 255; corner checks require exact alpha zero. Reports retain hashes and flag all affected poses without double-subtracting counts.
- Verified 82 test files / 2,144 tests, typecheck, strings, release build and 41 Worker tests; source art is read-only. Merged upstream PR #8517 before validation; no baseline, game code or release-status changes.

## 29 November 2026 — Codex C2 intake correction

- C1 correction merged as PR #8518. This branch starts from updated main and preserves Copilot’s completed work.
- Intake reads the latest manifest entry for each source, retains decode failures, checks named sizes and corners, and includes all readable source icons/cursors in contact sheets. GR-H filenames match the game; plural folders and distinct map/event sizes are covered by output-contract tests.
- Rerun: 162 sources checked, 34 faults (four catalogue alpha corners and 30 GR-H icon bounding-box areas below 60%). Faulty sources withheld from the draft. 145 outputs have verified byte counts and SHA-256 hashes; eight source contact sheets refreshed outside git.
- Output: /Users/ahmedabdelaal/Documents/islam-museum-campaign/output/art-and-checks-intake/. Shared source PNGs and shared _web exports are untouched.
- Validation: 83 test files / 2,146 tests, typecheck, strings, release build and 41 Worker tests passed. No media files are staged.

## 29 November 2026 — Codex C3 verification (merge blocked)

- Based on merged C2 PR #8519. The six corrected north-star selectors are retained; conditional market panels are opened, loaded UI art and 3D are required, and zero active workers no longer count as workers present. Local release measurement: 12/21 elements present (57.1%) at 1500×860, with visibility and match counts recorded separately.
- Performance: all six preset/size pairs sampled for 60 seconds after loading, with the actual counters recorder reset before play. Startup data, model list, loaded-model failures, stage debug and all required frame metrics are in perf-2026-11-29.json.
- Both viewports: Low draw calls 480 → 727 (+51.46%); Medium 496 → 743 (+49.80%); High 849 → 1,315 (+54.89%). Triangles rose 3.54–4.88%; no model-load failures. This records current-release differences; it does not establish which asset or UI change caused them.
- The baseline remains byte-for-byte unchanged (SHA-256 332450b6fea52e78c68e834bab05548316dc56d08004389c3964db7bd1821016). The corrected guard now reads the dated report and fails on growth above 15%, missing pairs or missing counters.
- C3 is held locally: the supplied brief forbids merging failed checks; docs/ai-change-gates.md §5 also requires passing tests before pushing. The model/code owner must resolve or explicitly update the intentional baseline in their change. No baseline relaxation or game-code edits were made.
- Final validation: 2,147 tests pass; the single integration performance guard fails on all six draw-call regressions. Typecheck, strings, release build and all 41 Worker tests pass. This is a measured failure, not a skipped check.

## 29 November 2026 — Codex C4 repeat fit check

- Ran the requested games-fit command locally, visible Chrome, one browser at a time: 9 games × 4 sizes × window/full screen.
- PASS: 72 initial cases plus 36 menu snapshots, 108 total; zero clipping faults. Reports include every snapshot and per-game menu counts, and explicitly limit the result to the tool’s initial-screen/menu coverage.
- Evidence: docs/gaming/evidence/copilot/fit-2026-11-29.md and fit-2026-11-29.json. No FOR CLAUDE fault entry is needed.
- Based on main d3335dbf895 (C2 merged); this change touches reports and release notes only.
- Gaming tree matches the validated C2 tree (8002debc4e151a6bd05a495ea93770c338079b08). Independent final gates pass: 83 test files / 2,146 tests, typecheck, strings, release build and all 41 Worker tests.

## 29 November 2026 — Codex C3 continuation: static town batching

- The founder said “continue” after the remaining work was stated as resolving the regression, rerunning checks and merging C3. Non-impacting correction in `src/view/three-valley.ts`, the focused `src/view/town-batches.ts` helper and its tests; shared models and art remain untouched.
- Profile: 443 visible town mesh submissions collapse into 106 material/cell batches; all 372,680 town triangles remain. The local Low startup sample falls from 727 to 352 total draw calls. Some additional offscreen triangles are submitted because culling now uses the material/cell bounds; the full six-pair triangle guard remains binding.
- Five focused tests pass for transformed vertices, triangle counts, tints, UVs, shadows, LOD pairing (including singleton surfaces), transparent sorting and borrowed-resource ownership. Typecheck passes; the before/after screenshots retain the scene. Full measurements and release gates follow.
- The original failed measurements are preserved as `perf-2026-11-29-before-batching.json` and `.md`; the fixed baseline is untouched.

### C3 correction validated — supersedes the earlier blocked state

- All six 60-second samples now pass the unchanged 15% growth guard. Both viewports: Low 352 draw calls (−26.67% vs baseline), Medium 368 (−25.81%), High 603 (−28.98%). Triangle growth is 9.79%, 8.05%, and 5.42%; no model-load failures.
- Near/far/near camera checks pass with no missing or overlapping distance units. The gap inventory remains 12/21 (57.1%). Five geometry/LOD/ownership invariant tests pass.
- Matched A/B/B/A at 1920×1080 Medium: p95 9.1 ms in all four samples. Reported JS heap is 190.8–191.0 MB before and 316.3–337.1 MB after: vertex batching trades memory for fewer submissions. The six-pair timing variability and culling tradeoff are retained in the evidence, not discarded.
- All five final gates pass: 84 test files / 2,153 gaming tests, typecheck, seven-language strings, release build, and 41 Worker tests. Baseline checksum remains 332450b6fea52e78c68e834bab05548316dc56d08004389c3964db7bd1821016.
- Review evidence: town-batching-2026-11-29.md, the before/after performance reports, town-batches-2026-11-29.json and frame-comparison-2026-11-29.json. PR/merge status is also recorded on the common board.

### C3 integration with N3 before merge

- PR #8522 opened, then held in draft while the newly merged N3 PR #8521 is integrated. The merge retains both N3 wheel fields and the batched mesh type; all new farm/industry source and model handling is preserved. Four new N3 model files were copied into this isolated checkout only.
- The previously validated batched N2 samples are retained as `perf-2026-11-29-batched-pre-n3.json` and `.md`. Repeating all six measurements and the five gates on the combined revision; the camera check now also requires both N3 river wheels to keep rotating independently.

### Final N3-integrated C3 validation — PR #8522

- Runtime 099f81b6c068ad5b35e2c6392f97a418747c2407, with N3 #8521 retained: all six 60-second samples pass. Both viewports give Low 370 calls (−22.92% vs baseline), Medium 386 (−22.18%), High 628 (−26.03%); triangle growth stays below 12%, p95 9.0–9.3 ms, no model-load failures.
- Near/far/near checks pass with 9/0/9 full-detail town meshes and 109 distance meshes far. Both N3 river wheels are verified independently rotating. The gap inventory remains 12/21.
- All five gates passed again after integration: 84 test files / 2,153 gaming tests, typecheck, strings, release build and 41 Worker tests. The baseline is byte-for-byte unchanged. Final report: town-batching-2026-11-29.md; the memory tradeoff and pre-integration measurements are retained explicitly.
