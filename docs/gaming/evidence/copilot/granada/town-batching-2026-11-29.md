# Granada C3 performance correction — 29 November 2026

The six-pair performance guard passes against the unchanged baseline after static town surfaces are batched within their existing distance cells. Runtime commit: `89cee55bc887c3b8a8c165c590dbe3ec152080ba`.

## Cause and change

The renderer submitted each town piece/material separately in every cell. The local profile counted 443 visible town meshes. Compatible static surfaces now share 106 material/cell submissions. Every town triangle remains: 372,680 in the profile before and after. Transforms, house tints, vertex colours, UVs, shadows and paired LOD transitions are retained. Transparent surfaces preserve independent sorting; building lots remain independent. No source models or art changed.

## Six required performance samples

Both 1280×800 and 1920×1080 give these results after 60 seconds at fast speed:

| Preset | Baseline calls | Before fix | After fix | Calls vs baseline | Triangles vs baseline |
|---|---:|---:|---:|---:|---:|
| Low | 480 | 727 | 352 | −26.67% | +9.79% |
| Medium | 496 | 743 | 368 | −25.81% | +8.05% |
| High | 849 | 1,315 | 603 | −28.98% | +5.42% |

No model-load failures. The fixed 15% growth guard is unchanged, as is the baseline file (SHA-256 `332450b6fea52e78c68e834bab05548316dc56d08004389c3964db7bd1821016`). Original failed measurements are archived in `perf-2026-11-29-before-batching.json` and `.md`; the final six samples are in `perf-2026-11-29.json` and `.md`.

## Camera and geometry checks

Five invariant tests pass: transformed vertices/triangle counts/tints/shadows, paired distance units, transparency and resource ownership, singleton surfaces whose counterparts were combined, and multiple placements/UVs. The local browser check approaches an actual cell, moves far away, and returns: 9 full-detail meshes visible near, 0 far, and 9 again, with 106 distance meshes far. No missing, partial or overlapping LOD units; no model or page errors. The initial fixed near pose missed the real cell threshold; the test now locates a reachable cell rather than weakening the threshold. Evidence: `town-batches-2026-11-29.json`. Screenshots are outside git under the campaign output/art-and-checks-validation/c3-town-views folder.

## Frame time and memory tradeoff

The six-pair run recorded variable p95 frame times (17.1–45.7 ms), so a matched A/B/B/A check compared the unchanged pre-fix release with the new release using the same copied media, viewport 1920×1080, Medium, seed 7, one visible Chrome context at a time, five seconds warmup and 30 seconds of fast play. All four p95 results were 9.1 ms; means were 8.340–8.347 ms, with no frames over 33.3 ms. This check did not reproduce a frame-time slowdown. Evidence: `frame-comparison-2026-11-29.json`.

Reported JS heap increased from 190.8–191.0 MB before to 316.3–337.1 MB after. Batching stores transformed vertices, trading memory for fewer submissions. Material/cell bounds also submit some offscreen triangles previously culled individually; the measured triangle growth remains below 10% against the fixed baseline. These are local measurements, not a minimum-hardware qualification.

## Gap inventory

The rerun still finds 12/21 north-star elements (57.1%), including all six requested selectors. Visibility and match count remain separate from structural presence; the field popover is hidden and the top bar has eight icon matches. Evidence: `gaps-2026-11-29.json` and `.md`.

## Required release gates

All five pass: 84 test files / 2,153 gaming tests, typecheck, seven-language strings, release build and 41 Worker tests. No baseline, source-media, release-status or deployment change.
