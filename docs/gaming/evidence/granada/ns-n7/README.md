# N7 — the waterfall where the intake leaves the river

The first piece of N7 (the authored trees are the second). One curtain of scrolling water poured over the
river's south bank into the intake channel at `x = 140`, `z ≈ -122` — the only place in the valley where a
channel drops: the river's surface stands at `waterLevel(140) = 5.5` and the intake's water at ~3.85, a fall
of ~1.6 m over the ~3.2 m channel.

## What was built (`three-valley.ts` only; no new assets)

- `addWaterfall(seed)` builds a 77-vertex curtain (10 × 6 grid) in world space from the same `heightAt` /
  `waterLevel` heights the water meshes use: lip tucked just under the river surface, foot buried ~0.4 m under
  the channel's surface so no gap shows. The sheet leans a little toward the river mid-fall and flares ~15 %
  at the base, like a real nappe.
- `makeWaterfall(normal)` is a `MeshPhysicalNodeMaterial` (double-sided, `ior 1.33`) driven by the scene's
  existing `waterTime` uniform — frozen at 0 under reduced motion, like every other water. Two scrolling taps
  of the shared water-normal `DataTexture` (the same one `makeWater` uses) run down the sheet's UVs; broken
  vertical streaks (`sin(uv.y * 3.5 - t * 1.1)`, broad enough to read at the minimum camera distance of 70 m)
  and a boil-of-foam band at the foot (`smoothstep` on `uv.y`) carry the motion in colour, with a pale emissive
  lift so the fall does not go black in the valley's low light.

## Verified in a real browser (visible Chrome)

`tools/granada-n7-falls.ts` finds the mesh in the live scene and reports:

- 77 verts / 120 tris, bounds `x 137.93–142.07, y 3.45–5.45, z -123.1–-120.4` — spanning the ~3.2 m channel,
  top edge at the river's south lip (`riverZ(140) + RIVER_HALF ≈ -121.8`), foot under the channel water.
- `MeshPhysicalNodeMaterial`, `side: DoubleSide`, centre projects in front of the camera at the posed view.
- A 5× debug scale of the same mesh produced a mean per-pixel frame diff of 13.1 over 0.8 s (background ~1–3):
  the skin scrolls. At game scale the curtain is ~80 × 49 px at the closest allowed camera, so the streaks
  were widened until they survive that size.
- No console errors beyond the known optional-asset 404s; draw calls 728 (the curtain is +1), heap and frame
  times unchanged (p50 8.3 ms, p95 9 ms at Medium).

Screenshots: `shots/granada-3d-proof-falls{,-bank,-pool}.png` (the `granada-shot.ts` sweep) — the fall reads
as a short bright cascade into the intake; the river-side (`-bank`) view shows the lip under the surface.

---

# N7 — the authored trees (`granada/ns/trees.gltf`)

The second piece of N7: the valley's trees are now authored meshes instead of code-built ones. Blender kit
`gaming/art/blender/granada_trees.py` writes eight species — almond, broadleaf, citrus, cypress, olive, pine,
poplar, vine — each as a named `lod0`/`lod1` pair (16 nodes, 11,196 verts, 3,783 tris total, 383 KB `.bin`),
flat-shaded with a single vertex-coloured leaf material and a wood material. `granada/trees` is manifest
asset 66; `trees.kit.json` records per-node footprints (3–14 m, matching the code trees' scale-1 sizes).

## Game integration (`three-valley.ts`, `valley.ts`)

- `valley.ts` gains `Scenery.vines`: a trellis spot beside every third village garden tree (~19 spots), so the
  kit's vine has placements. `TreeKind` gains `"vine"`.
- The kit loads inside `loadTown` (which runs before `buildScenery`), so the model is stashed and
  `applyTreeKit` runs once the groves and olives exist: each grove's near `InstancedMesh` takes its species'
  `lod0` geometry, the far one `lod1`, the standalone olives `olive-lod0`. Instance matrices, capacity and the
  seasonal `instanceColor` tints are untouched — wind sway (`makeFoliage`'s `positionNode` + `instanceIndex`
  phase) keeps working because only `im.geometry` changed. The code-made trees remain the fallback when the
  fetch fails (`models=off` or a 404).
- `treeGeometry` copies position/normal/colour into a fresh `BufferGeometry` (colour widened to RGB; the kit's
  vertex colours carry the painted leaf/wood tones). The loaded scene is dropped afterwards.

One ordering bug was found and fixed during verification: `applyTreeKit` originally ran inside `loadTown`,
before `buildScenery` had populated `this.groves`, so it matched nothing; it now runs after the olives are
filled.

## Verified in a real browser (visible Chrome, `tools/granada-n7-trees.ts`)

- `modelFailures: []`, `granada/trees` in `models`; every grove's instanced meshes now show the kit's vertex
  counts (e.g. broad-lod0: 1,928 verts / 660 tris over 116 instances; almond-lod1: 47 tris over 226).
- Screenshots `trees/{overview,olive-terraces,river-poplar,village-gardens,cypress-channels,scrub-hills}.png`
  at 1920×909, no console errors.

## Performance (`perf-2026-11-30-trees.json`, this machine, visible Chrome)

| preset | size | p95 ms | heap MB | draw calls |
|---|---|---|---|---|
| low | 1280×800 | 8.9 | 134.9 | 611 |
| low | 1920×1080 | 9.0 | 137.1 | 611 |
| medium | 1280×800 | 8.9 | 242.1 | 629 |
| medium | 1920×1080 | 9.0 | 279.3–284.0 | 629 |
| high | 1280×800 | 8.9 | 227.4 | 954 |
| high | 1920×1080 | 8.9 | 238.5 | 954 |

Frame times are unchanged (p95 ≈ 9 ms everywhere, 0 frames over 16.7 ms). Draw calls are unchanged — the swap
replaces geometry inside existing `InstancedMesh`es. Heap note: Medium @1920×1080 reads ~280 MB, ~21–26 MB above
the same run with `trees.gltf` hidden (258 MB) and ~75 MB above `models=off` (207 MB); the pre-trees baseline
on current main is already above the 250 MB target, so the overage is campaign-wide model growth, not this
kit — flagged on the board for a later pass.
