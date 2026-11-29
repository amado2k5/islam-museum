# Palace LOD1 — measurement

Task 6 of `devin-next-3-2026-11-28.md`: `granada/p1/palace-lod1.gltf` made by half-decimation
(`npm run art:lods`, now also covers `p1/palace`): 69,620 → 34,810 triangles, names/origins/
materials kept. Wired into the spatial group LOD: `loadTown` loads it into `lod1Pieces["palace"]`
only when the default palace is wanted (`art === null`); `a` keeps the first set's palace with its
own landmarks lod1, candidates delete the entry as before. Missing file = silent fallback to full
detail. Manifest entry `granada/palace-lod1` added; media staged locally only.

## Bug found and fixed while wiring

`lod1Pieces["palace"]` already held the *landmarks* file's palace lod1 (4,328 tris — a different,
much smaller building). For the default palace the spatial LOD would have swapped the 69,620-tri
p1 palace for that wrong making at distance. The new file is decimated from `p1/palace.gltf`
itself, so the swap now stays the same building; the candidate-delete is skipped only for the
p1 path.

## Measurements (seed 7, q=high, camera aimed at the hill 930,-150)

| pose | before tris | after tris | before calls | after calls |
|---|---|---|---|---|
| near (60 m) | 3,570,474 | 3,466,476 | 552 | 552 |
| mid (200 m) | 3,825,586 | 3,721,156 | 577 | 577 |
| far (700 m) | 5,177,669 | 5,073,239 | 766 | 766 |

Far triangles fell by 104,430 (the palace alone accounts for 34,810 of LOD0→LOD1; the rest is the
same swap state reaching the other hill-cell clusters). Draw calls unchanged — the swap reuses the
same instanced-mesh path. `modelFailures: []`; `granada/palace-lod1` in the models list.
Gate: far triangles fell → keep the change.
