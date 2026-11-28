# Golden Age standing gates

Measured 2026-11-28 on `gaming/golden-age-gates` with `tools/golden-age-standing-gates.ts`
(localhost, `?debug=1`, Chrome + WebGPU, quality high, seed 7, scenario failing-canal).
Raw data: `standing-gates.json`. Stability soak: `golden-age-soak.json` (30 minutes).

Unlike Granada, Golden Age has no terrain heightfield: the board is flat at y = 0
(`view/layout.ts`), plots are 44 m cells, and a plot's buildings are merged per material —
there are no per-building scene objects. `BoardRenderer.debug()` therefore reports one entry
per plot: the union box of its non-ground chunks plus props (`boundingBox`), the chunks alone
(`meshBox`), the lowest non-ground vertex (`baseHeight`, reported only — quay walls and canal
beds legitimately reach −3.6 m and −1.35 m), whether any structure vertex sits in the datum
band ±0.05 m (`grounded`), and the lowest ground vertex (`groundMin`).

## Results — all five gates pass

- **Terrain (0.05 m):** 48/48 plots pass, 0 fails. Every built plot has geometry in the datum
  band; farm/orchard plots' ground reaches y = 0 (canal-served plots dig to −1.35 m by design).
  No structure floats; nothing stands wholly underground.
- **Collision:** 1,128 plot pairs checked on `meshBox`; 0 overlaps > 0.5 m in all axes.
  Three pairs overlap only when prop boxes are counted (`plot-9~16`, `plot-9~17`, `plot-16~17`,
  the farm district's boundary trees) — greenery overhanging a lane, not structures.
- **Selection:** 10/10 real clicks on plot centres select the right plot — the inspect tool
  moves the cursor and the `#selected` card names it. Plot A1 sat under the side panel at the
  overview pose; re-aiming the camera confirmed it picks correctly.
- **Shadows:** `shadowMap.enabled`, 4096² map (high quality), PCF.
- **Z-fighting proxy:** 0 duplicate prop placements (same kind within 0.3 m).

## Notes and caveats

- Five 404s on load are the authored `golden-age/*.gltf` buildings — the art has not been
  delivered yet (task 4 of `devin-next-2-2026-11-28.md` is blocked on it). The code-made shapes
  stand in by design; `modelFailures` names them.
- `debug()` is read-only and answers only on localhost/127.0.0.1 with `?debug=1`.
- Prop boxes in `debug()` are approximations (footprint ≈ 1.6×scale, height ≈ 4.5×scale) —
  used for the record only; the collision gate runs on mesh geometry.
