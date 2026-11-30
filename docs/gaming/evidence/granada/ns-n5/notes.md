# N5 — the port kit

29 November 2026, Devin. Kit `granada/ns/port` (`gaming/art/blender/granada_port.py`), modelled from the founder's
north-star reference pictures (`islam-museum-game-art/granada/reference/`: merchant-ship-side-view,
small-fishing-boat, port-quay-with-cranes-and-warehouses). A modeller's general picture of a river port — a
reconstruction with historical review pending, not accepted art.

## Pieces (kit.json)

| piece | triangles | footprint (m) |
|---|---|---|
| port-quay | 1,412 | 36.0 × 12.4 × 1.4 |
| warehouse-a | 1,396 | 12.8 × 10.6 × 9.3 |
| warehouse-b | 1,396 | 9.8 × 9.6 × 8.5 |
| port-crane | 460 | 5.4 × 10.5 × 8.2 |
| port-ship | 800 | 7.6 × 26.0 × 13.2 |
| fishing-boat-a | 556 | 3.4 × 9.4 × 6.4 |
| fishing-boat-b | 480 | 2.8 × 7.6 × 2.6 |

LOD0 total 6,500 triangles; LOD1 (`port-lod1`, decimated to half by `granada_lods.py`) 3,250. Every piece is under
its budget (buildings ≤ 12,000, ship ≤ 8,000). Materials reuse the town set's textures (stone, cobble, wood,
plaster_warm, plaster_red, rooftile, earth) plus the plain iron and dark the kit always has.

## Conventions for whoever places it

- Origins: ground at the middle of each footprint, x along the front, y from the front (the water side, −y) to the
  back — the same frame as the other ns kits. The boats' origins sit **at the waterline**: `port-ship`,
  `fishing-boat-a` and `fishing-boat-b` can be rocked about their origins for the bobbing the task asks for
  (`port-ship` is the named node for the merchant ship).
- The quay's deck top is ~1.15 m over its origin; warehouses and the crane stand on it. The quay's water side is −y,
  so the kit faces the water when yawed so −y points at it.
- Nothing is placed: **the valley has no sea edge** — only the river (z ≈ −150 ± 20, ~34 m wide, exiting both map
  edges). Placement is FOR CLAUDE on the board with a proposal.

## Measurement

`granada-lod-measure.ts` / `granada-standing-gates.ts` measure the placed valley; with nothing placed the scene is
unchanged, so there is no before/after to report. Preview render: `port-preview.png` (Blender, beside the kit's
`_work/`).
