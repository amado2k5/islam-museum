# N3 — the farm and industry catalogue kit

One kit of the estate's and the river's working buildings, modelled from the ChatGPT
catalogue pictures (`granary`, `threshing-floor`, `oil-press`, `irrigation-noria`,
`watermill`, `pottery-kiln`, `silk-workshop`, `warehouse`, `carpenter-yard`,
`beehives`), in `gaming/art/blender/granada_works.py`, exported to its own folder
`granada/ns/catalogue-works.gltf` (+ `.bin`, `catalogue-works.kit.json`, and the
half-decimated `catalogue-works-lod1.gltf` from `art:lods`). Like the castle kit it
borrows the town set's textures (`../2/textures/…`).

- `granary` — a long plastered store on a stone footing, tile roof, double board
  door, small vents along both long walls.
- `threshing-floor` — a cobbled circular court inside a stone kerb, a low central
  mound and four marker stones.
- `oil-press` — two posts and a beam, a screw with its weighted stone over the
  basin, two collecting bowls.
- `irrigation-noria` — two timber standards on stone feet, an axle beam, a channel
  stub and the off-take trough; its wheel is the shared `works-wheel` piece.
- `works-wheel` — origin on the axle, disc in the y-z plane: two rim rings of
  tangent boxes, ten paddles, eight spokes, hub and axle pin. The noria's and the
  watermill's share it; the view turns a clone about the piece's own x.
- `watermill` — a small stone-and-timber mill house, timber door frame, board
  door, shuttered windows, gable roof; its wheel is `works-wheel` too.
- `pottery-kiln` — a beehive kiln of brick: stacked tapering courses, domed crown,
  arched fire mouth, five firing ports.
- `silk-workshop` — a long workshop, open arcaded front (piers, arch bands, pent
  eave line), drying racks with pale silk sheets under the eave, board door.
- `warehouse` — a big gabled store, board-and-brace doors, a hoist beam on two
  posts with its hook, shuttered windows.
- `carpenter-yard` — an open yard: lean-to shed on three posts, two courses of
  sawn logs, a bench and a plank stack.
- `beehives` — five straw skeps on low stands in a row, each with its dark flight
  hole.

In `three-valley.ts` the kit loads after the castle file; `works-wheel` is taken
out of the instanced pieces and kept as a template — the view clones it at each
axle the valley marks and turns it about the axle (`rotation.x`) while the river
runs. In `valley.ts` the eight estate buildings stand on the terraces about the
estate (granary, warehouse, silk workshop, beehives, carpenter's yard, threshing
floor, kiln, oil press — all checked clear of the fields, channels and roads), the
noria stands on the river's north bank at x 575 with its wheel in the water, and
the watermill stands at x 600 where the river is still open water, its wheel in
the race off the bank. Footprints were added for the larger buildings.

## Budgets (kit.json, LOD0)

| piece | triangles | footprint (m) |
|---|---|---|
| granary | 612 | 15.5 × 9.5 × 8.8 |
| threshing-floor | 396 | 17.4 × 17.4 × 1.6 |
| oil-press | 312 | 4.8 × 3.8 × 5.0 |
| irrigation-noria | 308 | 5.8 × 6.0 × 4.2 |
| works-wheel | 2,256 | 0.9 × 5.8 × 5.8 |
| watermill | 696 | 10.6 × 7.6 × 7.7 |
| pottery-kiln | 404 | 5.4 × 5.4 × 5.6 |
| silk-workshop | 1,280 | 13.5 × 8.0 × 6.7 |
| warehouse | 612 | 16.6 × 12.4 × 9.2 |
| carpenter-yard | 824 | 8.4 × 4.6 × 3.6 |
| beehives | 520 | 9.4 × 1.6 × 1.8 |

Kit total 8,220 triangles LOD0 / 4,110 LOD1 — far under the 40,000 ceiling. glTF+bin
≈ 1.3 MB; textures are the already-uploaded `granada__2__textures__*` files.

## Measurements (`works-probe`, estate- and river-aimed poses; `before/` = same
tree with the works load answering 404, `after/` = with it)

| pose | before draw calls | after draw calls | before tris | after tris |
|---|---|---|---|---|
| estate (512, 96, 170 m) | 815 | 955 | 3,480,305 | 3,497,937 |
| river-noria (575, -152, 110 m) | 772 | 837 | 3,546,947 | 3,555,187 |
| river-mill (600, -150, 120 m) | 883 | 964 | — | 3,649,790 |

+65 to +140 draw calls at the works views for the ten buildings and two wheels;
triangles up ~17k at the estate (LOD1 carries the distance). The standard
lod-measure poses are unchanged from N2 (418 near / 634 far draw calls — the
village views do not see the estate works). `granada/catalogue-works` and
`catalogue-works-lod1` both appear in `info().models` with no `modelFailures`.

Standing gates (`after/standing-gates.json`): terrain 10/10 (worst gap 0), 45
collisions no overlaps, no duplicates, shadows on, LOD active (485 lod0 / 483
lod1 instances). Selection: store and market pass; the fields click check reports
`1/3 clicked` — the same failure N2 recorded on unmodified origin/main (this
machine's missing local media: emblems, `ns-ui` icons, fonts 404), not this change.

## Screenshots

`granada-3d-estate.png` — the estate yard with the granary, warehouse, silk
workshop, beehives and carpenter's yard. `granada-3d-river-noria.png` — the noria
on the bank with its wheel in the water. `granada-3d-river-mill.png` — the
watermill and its wheel in the race. `before/` and `after/` hold the probe JSON;
the lod-measure and standing-gates JSON is in `after/`.

## Media

Uploaded to the `games-media` draft as `granada__ns__catalogue-works.gltf`,
`granada__ns__catalogue-works.bin`, `granada__ns__catalogue-works-lod1.gltf`,
`granada__ns__catalogue-works-lod1.bin`, and the regenerated
`granada__ns__catalogue-castle-lod1.gltf`/`.bin` (the lods pass rewrote it; the
castle kit's own files are unchanged); download-and-compare sha256 verified.
Textures are the already-uploaded `granada__2__textures__*` files the glTFs name.

Ready for the founder to deploy: the games-media draft (four new files, two
refreshed), then the site release built from the merged commit.
