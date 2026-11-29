# N1 — house variety (house-e to house-h)

Four more houses for the town kit, modelled from the ChatGPT catalogue pictures
(`house-with-arcade`, `house-with-balcony`, `house-courtyard`, `residence`), beside the
existing `house-small` detail: tiled roofs with eaves, wooden doors and shutters,
white plaster over a stone footing, worn edges from the bevels.

- `house-e` — two storeys; the ground floor is an open three-bay arcade on the street
  (piers, arch bands, a wood ceiling plate), the upper storey carried over the walk.
- `house-f` — two storeys with a projecting timber balcony on brackets, slatted rail.
- `house-g` — two storeys round a paved court with a stone basin; front wing in two
  parts leaving the entrance passage.
- `house-h` — a residence stepped down the slope: a three-storey rear block with string
  courses, two-storey side wings, and a low three-bay arcade at the front over a garden
  court with a long pool.

All in `gaming/art/blender/granada_town.py`, exported into the one town kit
(`granada/2/town.gltf`) so the pieces share its materials. `KIT_HOUSES` in
`games/granada/src/view/valley.ts` now lists all eight; the seeded deal
`(dealt * 7 + 3) % 8` is coprime with 8, so every run of eight neighbouring houses is
eight different pieces and no two neighbours are dealt the same house.

## Budgets (kit.json, LOD0)

| piece | triangles | footprint (m) |
|---|---|---|
| house-e | 2504 | 8.1 × 6.9 × 7.98 |
| house-f | 2572 | 8.6 × 7.2 × 7.94 |
| house-g | 2452 | 10.5 × 10.5 × 6.3 |
| house-h | 2592 | 10.3 × 9.9 × 8.6 |

Each ≤ 3,000. LOD1 from `npm run art:lods`: town 20,848 → 10,424 triangles
(e 1252, f 1286, g 1226, h 1296 — all half of LOD0).

## Measurements (`tools/granada-lod-measure.ts`, `tools/granada-standing-gates.ts`)

| | before | after |
|---|---|---|
| near draw calls | 343 | 419 |
| near triangles | 2,946,325 | 2,976,377 |
| far draw calls | 428 | 608 |
| far triangles | 3,949,101 | 4,034,303 |
| LOD0 hidden / LOD1 visible | 228 / 227 | 408 / 407 |
| textures | 81 | 84 (cobble, water now used by the kit) |

All standing gates pass: terrain 10/10 (worst gap 0), 45 collisions no overlaps,
no duplicates, store/market/fields selection ok, shadows on. The draw-call rise is
the eight house types instanced per cell instead of four, plus the courtyard house's
cobble and water surfaces; every piece still shares the kit's material set.

## Screenshots

`house-variety-village.png`, `house-variety-hill-town.png`, `house-variety-overview.png`
(full set in `shots/`). `before/` and `after/` hold the measure JSON.
