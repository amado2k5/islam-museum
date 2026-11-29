# Town static batching — heap reduction (2026-11-29)

Follow-up to the town static-batching work (PR #8522): batching every town surface into merged
geometry raised the Granada heap ~130 MB at Medium (Copilot's `perf-2026-11-29-batched-pre-n3`:
332 MB medium) because each baked copy duplicates every vertex of every placement.

## What changed

- `town-batches.ts` now batches only the **distance making (LOD1)**. The full-detail making stays
  instanced: it is cheap to hold (shared source geometry plus instance buffers) and only a few
  distance cells are near enough at once to draw it, so the submission savings that matter — the
  whole valley seen from afar — are kept where the draw calls were worst.
- Dead source primitives a batch was baked from have their attributes stripped after the merge
  (`three-valley.ts`), so the arrays can be collected.
- Tangent attributes are dropped from the town kits (normal mapping falls back to screen-space
  derivatives) and UVs inside [0,1] are stored as 16-bit unorm — half the bytes per vertex,
  including on the surviving instanced LOD0 geometry.

## Measurements (visible Chrome, release `d4fb10be140` + these changes, seed 7)

`perf-2026-11-29-lod1-batch.{json,md}` — the standard six-preset sweep:

| Preset | Draw calls | Heap MB | vs batched heap | vs pre-batching draws |
|---|---:|---:|---:|---:|
| low | 463 | 119.7 / 114.7 | ~236 → ~117 | ~727 → 463 |
| medium | 479 | 202.6 / 213.4 | ~327 → ~208 | ~743 → 479 |
| high | 728 | 211.8 / 227.1 | ~334 → ~220 | ~1315 → 728 |

Heap is back to pre-batching levels (before-batching: 111–212 MB) and under the 230 MB target at
every preset. Draw calls stay well below the pre-batching numbers; versus the fully-batched run
the near-town full-detail meshes add roughly a hundred submissions when the camera is inside the
town cells, which is the trade the memory win costs. Frame times are unaffected (p95 ≈ 9 ms,
0% of frames over 33 ms).

`geom-audit-medium-1280x800.json` — scene-graph geometry audit at medium: total geometry bytes
47.9 MB (was ~100 MB fully batched), `deadOnlyGeomBytes` 0.

`granada-lod-check.ts` (tool) — near/mid/far pose check: the cell LOD swap still works
(lod0Visible 92 / lod1Visible 104 with the camera inside the town, all lod1 from mid range out).
