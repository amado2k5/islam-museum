# N5 placement — the river landing

30 November 2026, Devin. The port kit (#8536) placed as a small river landing on the south bank by the bridge,
per devin-next-5: `granada/ns/port` pieces `port-quay`, `warehouse-a`, `fishing-boat-a`, `fishing-boat-b`.
The merchant ship, harbour crane and second warehouse stay in the kit, unplaced — the river is no sea for them.

## The spot

- Quay centred at (34, riverZ(34)+36 ≈ −98.3), yaw π so the piece's water side (+z local) faces the river (north).
  Its water edge reaches z ≈ −105.8, at the visible shoreline; its back stands on the bank at z ≈ −93.3.
- Warehouse-a behind it at (34, −84.8), yaw π — loading door to the quay.
- fishing-boat-a (22, riverZ+4) and fishing-boat-b (48, riverZ+6) on the water, origins at the waterline.
- Clear of: the bridge (x 2.8–9.2), ROAD_NORTH (x ≈ 6–11 through z −72…−102), the pool (nearest edge ~90 m),
  the intake channel (x = 140), all fields and the meadow/east channels (z ≥ −66). Footprint circles added so
  nothing scatters into the quay or warehouse.
- Boats are instanced like every kit piece, so they stand still; the kit's waterline origins leave room for a
  later bobbing pass (they are not animated yet — noted FOR CLAUDE on the board).

## Measurements (visible Chrome, q=medium, 1920×1080, seed 7)

| pose | draw calls before → after | triangles before → after | heap MB before → after |
|---|---|---|---|
| landing (34,−100) | 225 → 243 | 1,839,936 → 1,840,908 | 225.9 → 225.9 |
| town | 306 → 324 | 1,992,822 → 1,996,580 | 220.0 → 222.2 |
| far | 312 → 330 | 2,267,905 → 2,268,877 | 239.6 → 217.3 |

+18 draw calls: the landing sits in its own spatial cell, so the batcher makes a small set of batch meshes for it
(per material, LOD0+LOD1) — the same trade every kit piece pays. Heap unchanged (within noise); Medium stays
under the ~230 MB line from #8529. `granada/port` + `granada/port-lod1` load with zero modelFailures.

Screenshots: `landing-north.png`, `landing-close.png` (local-host captures).
