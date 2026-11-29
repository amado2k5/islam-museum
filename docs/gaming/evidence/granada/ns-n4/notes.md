# N4 — the culture and gardens catalogue kit

One kit of the town's cultured buildings and gardens, modelled from the ChatGPT
catalogue pictures (`town-mosque`, `madrasa`, `bathhouse`, `library`,
`market-hall`, `garden-with-pool`, `fountain-court`, `orange-court`, `pavilion`,
`terraced-garden`), in `gaming/art/blender/granada_culture.py`, exported to its
own folder `granada/ns/catalogue-culture.gltf` (+ `.bin`,
`catalogue-culture.kit.json`, and the half-decimated `catalogue-culture-lod1.gltf`
from `art:lods`). Like the castle and works kits it borrows the town set's
textures (`../2/textures/…`, sha256-verified byte-identical); the trees' leaf
green is a plain painted material the kit adds.

- `town-mosque` — a modest prayer hall of three naves under tiled gable roofs on
  a stone footing, tall narrow windows on both long walls, the door from the
  court; the court walled on three sides with a gateway, cobbled paving, a
  washing basin, and the square minaret in the far corner: three plastered
  stages, a lantern on corner posts, a tiled pyramid cap and a finial. No
  writing anywhere.
- `madrasa` — four ranges of cells round a cobbled court with its own basin,
  each range under its own tiled roof, windows on the outer faces, the door on
  the front range.
- `bathhouse` — three domes of warm render on a shared stone base (the hot room
  tallest), a low plaster parapet round the roof deck carrying three small
  windows, a dark vent stack, the board door.
- `library` — a tall hall under a gable roof, tall arched windows on both long
  walls, the arched board door.
- `market-hall` — an open-front shed at the market square's edge: five piers and
  four arches under an architrave, a pent eave sloping to the front, jars and
  blanket bolts on the counter.
- `garden-with-pool` — a walled garden: lawn, cross gravel paths, a long pool at
  the centre, cypresses along one side and orange trees along the other.
- `fountain-court` — a small paved court, a fountain (kerb, column, upper bowl,
  spill of water) at its heart, four benches tangent to the kerb, cypresses at
  the corners.
- `orange-court` — a walled court given over to nine orange trees in a loose
  grid on an earth floor.
- `pavilion` — a small open kiosk: four posts, a pyramidal tiled roof, a finial.
- `terraced-garden` — three planted terraces stepping up the slope (retaining
  faces, a stair, a water channel along the top terrace, orange trees on each).

In `three-valley.ts` the kit loads after the works file; `CULTURE_PIECES` gates
the same whole-file rule as the other kits. In `valley.ts` `authoredCulture`
replaces the code-made `mosque()` (kept as the fallback when the file never
arrives) and stands the rest: the mosque where the code-made one stood (court
north, same 19 × 25 m ground), the madrasa and library beside it in the village,
the bathhouse at the village's south edge, the market hall just off the square's
paving, the garden-with-pool, fountain court, orange court and pavilion in the
gardens between mosque and market, and the terraced garden at (490, 170) west of
the estate with its high side turned uphill (yaw −π/2; the slope there runs
along x). Every spot was checked against `fieldAt`, `heightAt`, `settled`,
`pathDistance` to the roads and channels, the house lots, the market and the
mosque footprints. Footprints were added for the nine new buildings.

## Budgets (kit.json, LOD0)

| piece | triangles | footprint (m) |
|---|---|---|
| town-mosque | 2,588 | 19.0 × 25.0 × 24.0 |
| madrasa | 1,804 | 20.8 × 18.8 × 9.4 |
| bathhouse | 796 | 13.8 × 9.8 × 8.0 |
| library | 784 | 12.6 × 9.6 × 8.5 |
| market-hall | 1,000 | 14.5 × 8.4 × 4.8 |
| garden-with-pool | 1,300 | 23.2 × 19.2 × 6.8 |
| fountain-court | 624 | 18.0 × 18.0 × 5.6 |
| orange-court | 1,304 | 19.2 × 19.2 × 4.6 |
| pavilion | 380 | 5.8 × 5.8 × 6.1 |
| terraced-garden | 1,140 | 20.8 × 17.6 × 4.2 |

Kit total 11,720 triangles LOD0 / 5,860 LOD1 — far under the 40,000 ceiling.
glTF+bin ≈ 1.3 MB; textures are the already-uploaded `granada__2__textures__*`
files.

## Measurements (`culture-probe`, culture-aimed poses; `before/` = same tree with
`catalogue-culture*.gltf` answering 404, `after/` = with it)

| pose | before draw calls | after draw calls |
|---|---|---|
| mosque (150, 128, 120 m) | 464 | 602 |
| madrasa (200, 152, 130 m) | 424 | 562 |
| market (318, 214, 100 m) | 802 | 885 |
| gardens (152, 192, 130 m) | 1,092 | 1,244 |
| bath-orange (160, 238, 170 m) | 437 | 551 |
| terrace (492, 172, 150 m) | 629 | 736 |

+83 to +152 draw calls at the culture views for the ten pieces; triangles are
flat (the pieces are small against the valley's millions and the code-made
mosque's chunks leave with it). The standard lod-measure poses: near 456 draw
calls / 2,964,716 tris (was 418 / ~2.98M at N3 — the village views now see the
mosque, madrasa, library, fountain court, pavilion and gardens), far 695 /
4,031,170 (was 634). LOD active: 540 lod0 hidden / 538 lod1 visible instances.
`granada/catalogue-culture` and `catalogue-culture-lod1` both appear in
`info().models` with no `modelFailures`.

Standing gates (`after/standing-gates.json`): terrain 10/10 (worst gap 0), 45
collisions no overlaps, no duplicates, shadows on, LOD active. Selection: store
and market pass; the fields click check reports `1/3 clicked` — the same
failure N2 and N3 recorded on unmodified origin/main (this machine's missing
local media: emblems, `ns-ui` icons, fonts 404), not this change.

## Screenshots

`culture-mosque.png`, `culture-madrasa.png`, `culture-market.png`,
`culture-gardens.png`, `culture-bath-orange.png`, `culture-terrace.png` — the
six probe poses. `before/` and `after/` hold the probe JSON; the lod-measure
and standing-gates JSON is in `after/`.

## Media

Uploaded to the `games-media` draft as `granada__ns__catalogue-culture.gltf`,
`granada__ns__catalogue-culture.bin`, `granada__ns__catalogue-culture-lod1.gltf`,
`granada__ns__catalogue-culture-lod1.bin`, and the regenerated
`granada__ns__catalogue-castle-lod1.gltf`/`.bin` and
`granada__ns__catalogue-works-lod1.gltf`/`.bin` (the lods pass rewrote them;
the kits' own files are unchanged); download-and-compare sha256 verified.
Textures are the already-uploaded `granada__2__textures__*` files the glTFs
name.
