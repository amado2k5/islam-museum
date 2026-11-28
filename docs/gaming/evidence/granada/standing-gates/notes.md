# Granada standing gates — measurements (28 November 2026)

Task 2 of `devin-next-2026-11-28.md`: measurable checks for things standing on the land.
Tool: `gaming/tools/granada-standing-gates.ts` (real Chrome, `?debug=1`, q=high, seed 7).
Data: `standing-gates.json`.

## What is measured

- **Terrain** — every building `stage().debug()` reports gets `groundY = heightAt(x, z)`;
  the gate fails when the building's lowest point floats more than 6 m over the ground or
  is buried more than 6 m under it (kit pieces are sunk ~0.35–2.2 m on purpose).
- **Collision** — pairwise bounding-box overlap in all three axes (> 0.5 m each) between
  buildings.
- **Z-fighting proxy** — two buildings whose origins stand within 1 m of each other would
  draw coplanar faces. True z-fighting also needs a visual pass; this catches the
  duplicate-placement case.
- **Selection** — real mouse clicks: the store and the market (the valley's own
  click-targets in a fresh game) and every field centre via `stage().fieldOnScreen()`.
  A pick is confirmed by `#field-pop` opening with content.
- **Shadows** — `renderer.shadowMap.enabled`, whether the sun casts, and its map size.
- **LOD state** — visible/hidden instanced clusters from `debug().lod`.

## Results

| gate | result |
|---|---|
| terrain | 10 buildings checked, 0 fails; deepest intentional sink −0.35 m |
| collision | 45 pairs checked, 0 overlaps |
| duplicates | 0 pairs within 1 m |
| selection | store ✓, market ✓, fields 3/3 ✓ |
| shadows | enabled, sun casts, 4096×4096 map (q=high budget) |
| lod | active; 219 LOD1 / 8 LOD0 clusters visible at the overview pose |

Page errors: only the three known 404s (favicon/manifest noise, unchanged).

## Terrain tolerance tightened to 0.05 m (Task 2b, 28 November 2026)

The first pass used a 6 m tolerance, under which every house passed while sitting ~0.25 m
under ground. At the brief's 0.05 m all ten lot houses failed, each buried 0.20–0.29 m
(the kit's deliberate `yy - 0.35` placement minus the geometry's base offset).

The reference ground is now the **lowest `heightAt` over the building's four footprint
corners** (the "lowest corner for a sloped plot" rule), and `ValleyRenderer.settleOnGround`
seats each house's and each player-placed building's joined box on it — placement fixed,
tolerance never loosened.

| building | gap before (m) | gap after (m) |
|---|---|---|
| house-0 | −0.264 | 0 |
| house-1 | −0.260 | 0 |
| house-2 | −0.198 | 0 |
| house-3 | −0.253 | 0 |
| house-4 | −0.235 | 0 |
| house-5 | −0.287 | 0 |
| house-6 | −0.232 | 0 |
| house-7 | −0.264 | 0 |
| house-8 | −0.239 | 0 |
| house-9 | −0.286 | 0 |

All five gates rerun after the fix: terrain 10/10 at ≤0.05 m, collisions 0/45, duplicates 0,
selection store + market + 3/3 fields, shadows 4096² enabled. `standing-gates.json` is the
after-run; the before numbers are the first 0.05 m run recorded in this note.

## Scope notes

- `debug().buildings` covers the houses on building lots and buildings placed during
  play — the player-selectable stock. The instanced town kit (walls, towers, palace,
  estate) is placed by `valley.ts` at `heightAt`-derived heights and is verified by the
  kit's own placement code, not by this gate.
- Z-fighting between terrain/skirt and building foundations is not automatable from
  boxes alone; the duplicate-placement proxy plus the screenshot evidence in
  `lod-spatial/` is the current coverage.
