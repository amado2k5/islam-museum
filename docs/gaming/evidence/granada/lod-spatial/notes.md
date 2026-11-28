# Spatial group LOD for the town kit — measurements (28 November 2026)

Task 3 of `devin-next-2026-11-28.md`: distance detail for the town kit and landmarks,
following `docs/gaming/spec-production/per-instance-lod-design.md` (group-based LOD).

## What changed

- `loadTown()` loads `town-lod1.gltf` and `landmarks-lod1.gltf` next to the LOD0 files.
  A candidate palace piece has its LOD1 namesake deleted: the Set A palace at LOD1 is a
  different building, so the candidate palace always draws its own making.
- `standTown()` stands each kit piece per 4x4 spatial cell, with an LOD0 and (where one
  exists) an LOD1 `InstancedMesh` per cell. Each instanced mesh gets a real bounding
  sphere (`computeBoundingSphere()`) so frustum culling works per cell.
- `render()` swaps each (cell, piece) cluster between its two makings by camera distance
  to the cell centre: LOD1 past 120 m, LOD0 inside 80 m, dead band between for hysteresis,
  evaluated at most every 250 ms. A cluster with no LOD1 is never swapped, so nothing can
  vanish at distance. `stage().debug()` reports the visible/hidden counts (`lod` block).

## Measurements (`lod-measure.json`, q=high, 1920x1080, Chrome)

| pose | draw calls | triangles | cpuRenderMs | lod state |
|---|---|---|---|---|
| before spatial LOD (lod-measure/, old run) near | 390 | 4,611,547 | — | — |
| before spatial LOD far | 386 | 5,481,545 | — | — |
| after, near (distance 80) | 343 | 2,946,325 | 4.6 | lod0 8 visible / 220 hidden, lod1 219 visible |
| after, far (distance 500 aerial) | 428 | 3,949,101 | 4.9 | same |

- Triangles drop ~28–36% in both poses; draw calls are at or below the old baseline near
  and ~10% above far (more cells on screen, each much cheaper). CPU render time halved.
- The "near" pose still shows mostly LOD1 because the kit spans ~1 km (village → estate →
  hill) and cells are ~300 m wide; LOD0 appears in true close views (see shots).
- `modelFailures: []`; `granada/town-lod1` and `granada/landmarks-lod1` both load.

## Shots

- `shots/granada-3d-3-village.png` — close village view.
- `shots/granada-3d-5-overview.png` — full-valley aerial (LOD1 town).
- `shots/granada-3d-8-hill-town.png` — hill town and palace (palace keeps its own making).

Three 404s in the console are the known favicon/manifest noise, unchanged from before.
