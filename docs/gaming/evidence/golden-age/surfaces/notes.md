# Golden Age painted surfaces — Task 4b evidence

The twelve delivered textures (`islam-museum-game-art/golden-age/textures/`, AI-made, draft pending the founder's
look) now dress the district's materials. `art/make_ga_textures.py` converts each 1254px PNG to
`media/models/golden-age/surface-<name>-1254x1254.webp` (90 q, ~89–790 KB each, 6.1 MB total).

## Why not an atlas

The task suggested packing the twelve into one atlas "where that saves textures". It does not save VRAM — the
pixels are identical either way — and it cannot tile: a material selects an atlas cell through the texture's
offset/repeat, but under RepeatWrapping the wrapped coordinate spans the whole atlas, so a cell cannot repeat
within itself. Separate files reuse the materials' existing `repeat = 1/tileMeters` path exactly. The script's
header records this reasoning.

## Mapping (`golden-age/surfaces` manifest entry, `three-board.ts` `loadSurfaces`)

| TextureKind | Painted file | tileMeters (the generated kind's own) |
|---|---|---|
| plaster | lime-plaster | 4 |
| brick | mud-brick-wall | 1.5 |
| ashlar | fired-brick | 2.4 |
| paving | courtyard-paving | 4 |
| earth | packed-earth-lane | 6 |
| field | irrigated-field-strips | 12 |
| grass | date-palm-grove-floor | 8 |
| glaze | turquoise-glazed-tile | 2 — dome shells only |
| startile | cobalt-glazed-tile | 3.2 — trims and arch panels only |
| water (river) | river-water | 24, gain 8.5 |
| water (canal) | canal-water | 12, gain 10.7 |
| water (silted) | silted-canal-water | 12, gain 15 under the silt uniform |

- Opaque kinds swap `material.map`; the generated normal maps stay (same world tiling, so they still agree).
- The two glazes land only on `glaze`/`startile` materials, which the kit uses for domes, drums and trim panels.
- The three waters rebuild the node materials' `colorNode` (`waterRepaint` registered in `makeWater`): the paint
  is sampled in world space like the wave normals, multiplied by a gain that returns each painting's mean linear
  luminance to ~1 (measured: river 0.118→8.5, canal 0.094→10.7, silted 0.119→15 with the silt boost), so the
  paintings add hue and detail without shifting brightness. The silt rule still mixes to the silted painting.
- All surfaces use `MirroredRepeatWrapping` — the paintings are not seamless, mirroring hides the repeat edge.
- Any file that fails to arrive leaves the generated surface; failures are named in `modelFailures`.

## Measurements (`tools/golden-age-surfaces-shot.ts`, 1920×1080, debug pose)

| | before | after |
|---|---|---|
| draw calls | 82 / 80 / 82 | 82 / 80 / 82 (unchanged) |
| triangles | 1,737,370 | 1,737,370 (unchanged) |
| textures | 48 | 58 (+10; the node-graph water samples appear not to be counted by `info.memory.textures`) |
| JS heap | 63–65 MB | 63–72 MB |
| modelFailures | `golden-age/surfaces: 12 file(s) did not arrive` (withheld) | none |

Pixel diff before→after: 31–38% of pixels differ by >20 per channel (overview 35.6%, market 38.3%, water 31.2%) —
the surfaces are visibly applied across walls, paving, ground, fields and water. Screenshots: `before-*.png`,
`after-*.png`; raw rows in `before.json`/`after.json`.

## Not verified here

This machine cannot display images, so the look of the painted surfaces (colour harmony against the generated
normals, seam quality at mirror boundaries, water tint) is unverified visually — the measurements and the clean
console are what is recorded. The paintings are draft pending the founder's look regardless.
