# Palace finish (north-star task N8) — measurement

Task N8 of `granada-north-star-devin-2026-11-29.md`: finish added to the default palace
`granada/p1/` — arcades in the pool court, crenellations on the flat roofs, carved door
frames, timber eaves, and rammed-earth wear — with `palace-lod1` remade from it.

All changes are in `gaming/art/blender/granada_palace_c.py`; names, the single `palace`
object, its origin and the eight runtime materials are unchanged.

## What was added

- **Arcades in the courtyards.** The pool court's two long sides were bare hall fronts;
  each now carries a cloister walk — two arcade runs per side, broken at the hall door —
  with lean-to tile roofs. The eight trees that stood on that ground were removed (a tree
  cannot grow through an arch); the fountain court already had arcades all round.
- **Crenellations.** Towers and curtains already had capped merlons; the flat roof of the
  military quarter's hall now has a parapet with merlons, and the bath's roof edge a low
  crenellated wall.
- **Carved door frames.** Every doorway (hall doors, the bath door, the military gate)
  gets a second, wider arch set back inside its surround — a carved reveal — with a sill;
  the full making adds colonnettes on the jambs.
- **Timber eaves.** Every hall roof gets a wood eave course on all four sides with corner
  blocks; the full making shows rafter ends too. Flat roofs get a wood cornice.
- **Wear on the rammed earth.** A colour-layer pass bands the vertical `plaster_red`
  faces with the lifts of rammed-earth construction, on top of the existing damp and
  streak weathering.

## Budget

The founder's figure for the game's ordinary view is 45,000–70,000 triangles
(`art.gtest.ts` holds `granada/palace` under 70,001). The finish was paid for inside the
lighter making: merlon spacing eased, slimmer columns and cypresses, quoins kept to the
full making only, and the eight removed trees. Result: **69,620 → 66,152 triangles**,
inside the figure with room to spare; `palace-lod1` (the distance making) is
**34,810 → 33,076**, still under its 40,000.

## Measurements

`tools/granada-lod-measure.ts` and `tools/granada-standing-gates.ts`, seed 7, q=high,
terrain 0.05 m, before/after in `before/` and `after/`:

- Standing gates: terrain 10 checked / 0 fails (worst gap 0), collisions 45 / 0 overlaps,
  selection store+market+fields ok, shadows on — identical before and after.
- LOD measure poses aim at the town, not the hill, so totals are unchanged
  (near 2,946,325 / far 3,949,101 tris, 343/428 draw calls both runs); `modelFailures: []`.
- Palace-aimed run (`tools/granada-palace-lod-shot.ts`, hill at 930,-150), after:

  | pose | draw calls | triangles | lod1 swap |
  |---|---|---|---|
  | near (60 m) | 552 | 3,461,994 | active, 227 lod1 visible |
  | mid (200 m) | 577 | 3,715,954 | active |
  | far (700 m) | 766 | 5,068,037 | active |

  Draw calls are identical to the previous making (552/577/766): the palace is one object
  on shared materials, so the finish adds no draw calls. Far-view triangles fell ~109k
  against the previous palace-lod1 (34,810 → 33,076 plus the same swap reaching the
  hill-cell clusters), matching the earlier palace-lod note's pattern.

## Files

- `gaming/art/blender/granada_palace_c.py` — the finish and the lod1 budget balance.
- `gaming/media/models/granada/c/palace{,-lod1,-lod2}.gltf|.bin|.kit.json` — rebuilt
  (full 231,950 tris, evaluation only).
- `gaming/media/models/granada/p1/palace.gltf|.bin|.kit.json` — the game's palace,
  66,152 tris, footprint unchanged at 105.15 × 70.36 m, 35.92 m high.
- `gaming/media/models/granada/p1/palace-lod1.gltf|.bin` — 33,076 tris.
- `gaming/art/manifest.json` — the five palace entries re-recorded.

## Screenshots

`granada-3d-proof-palace-front.png` (150 m), `-mid.png` (260 m), `-far.png` (560 m),
taken from the running game on this machine.

## Not verified

No native speaker or historian has looked; the palace remains a reconstruction with
historical review pending, as before. The close-up arcades and door reveals were checked
by geometry and by the game's own renders, not by eye at arm's length.
