# G4 — N8 palace finish + noble people + LOD1

Campaign step G4 (`devin-next-9-2026-11-30.md`, founder's order of 30 November): finish the
palace from `granada/reference/` (no `palace/granada/` folder exists), add the noble people
from `people/granada/sheets/nobleman|noblewoman-turnaround`, remake LOD1, measure, keep the
G1 memory budget.

## Palace (`granada_palace_c.py` → `granada/c/` → `derive_palace.py` → `granada/p1/`)

References used (Claude's audit entry, board 13:15): `nasrid-palace-courtyard-with-pool-and-
arcades`, `palace-outer-walls-and-towers-at-distance`, `keep-tower`, `wall-bay-with-tower`,
`town-gate-in-wall`.

The pool court already had the long reflecting pool, hedges, tiled roofs and arcades on all
four sides; the south portico already carried a gallery over its ground arcade. The one
piece the sheet shows that was missing: **the north portico's upper loggia**. It now runs two
tiers — the tall ground arcade (7 bays, 6.2 m) and a gallery of 7 narrower arches (1.8 m bays,
3.0 m) under its own lean-to roof, matching the south portico's proven pattern. The old
single-storey covered walk's lean-to is gone, as on the south side.

- `granada/p1/palace.gltf`: 66,152 → **67,460 triangles** (LOD1 33,076 → 33,730)
- `granada/c/palace-lod1.gltf` rebuilt identically; `palace-lod2.gltf` 22,732 → 23,036
- Footprint unchanged: 105.15 × 70.36 m, 35.92 m high

## Noble people (`granada_figures.py`)

`role-nobleman` (turban/"cloth" wrap, white robe, madder trim) and `role-noblewoman` (veil,
indigo gown) — turnarounds give standing/walking only, so both keep the townspeople `sway`
loop and `<id>-walk`. Kit 12,540 → **13,418 triangles** (69 objects).

`three-valley.ts` `seedRoles` places them in the forecourt before the hill palace (world
≈ [876,-163] / [879,-166], facing the gate) only when `granada/palace` is among the loaded
models — no figures float if the palace file never arrives.

## Media

10 files uploaded to the games-media draft and sha256-verified: figures, p1 palace + lod1,
c palace-lod1 + lod2 (gltf+bin each), plus `catalogue-castle-lod1.gltf` re-uploaded — the
LOD exporter is not byte-stable and its serialization drifted; geometry identical (bin hash
unchanged).

## Still to verify

- Visible-browser check of the loggia and the nobles (tool run pending — next session can
  reuse `tools/granada-g2b-prayer.ts`-style probes).
- Heap/draw-call measurement for the G1 budget (palace +878 tris is noise; figures +878).
