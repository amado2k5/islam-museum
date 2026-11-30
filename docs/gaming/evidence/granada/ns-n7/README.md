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
