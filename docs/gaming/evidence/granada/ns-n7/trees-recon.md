# N7 piece 2 recon — authored trees (for the next session)

Spec (`granada-north-star-devin-2026-11-29.md` N7.2): authored trees, LOD0 and LOD1 each, replacing the
code-made round heads; instanced; existing wind sway kept; within the trees' current draw-call budget.
References: `islam-museum-game-art/granada/reference/` — olive, cypress, orange, poplar, almond, mulberry,
pine, vine-on-trellis (all 1672×941).

## What exists today (all in `gaming/`)

- Placements are computed in `view/valley.ts` `buildScenery` and returned as spot lists:
  `cypresses, trees(broad), citrus, almonds, gardens, poplars, scrub, olives, palms` — each spot
  `[x, y, z, yaw, scale]`.
- `view/three-valley.ts` ~line 708: `grove(kind, spots, near, far)` splits each kind into two halves and
  builds an near/far `InstancedMesh` pair per half via `instanced(MeshData, "foliage", …)`; `fill()` writes
  instance matrices + seasonal `instanceColor` tints (`TREE_TINT`, `Grove.tints` updated on `setLook`).
- Code-made trees are `MeshData` generators in `valley.ts`: `oliveTree` (~1158), `broadTree` (~1189),
  `orchardTree` (~1224), `poplarTree` (~1250), `cypressTree` (~1264); `palmMesh` separate. LOD1 = same
  generator with `far=true` (fewer segments).
- **Wind sway is free**: `makeFoliage` (~972) builds the shared `foliage` material — procedural leaf-blotch
  `DataTexture` (triplanar), `vertexColors`, DoubleSide, and a `positionNode` sway driven by `waterTime`
  (frozen under reduced motion) phased by `instanceIndex`, leaning with `min(positionLocal.y, 14)²`. Any
  InstancedMesh on material `"foliage"` whose geometry has `position/normal/uv/color` and feet at y=0
  sways correctly — no shader work needed for authored trees.
- `instanced()` + `geometryOf()` (~155) convert `MeshData` → `BufferGeometry`; `take()`/model path is for
  unique pieces, NOT for hundreds of trees.

## Design for the authored kit

- One Blender script (`gaming/art/blender/granada_trees.py`, Blender 5.3, same helpers as
  `granada_figures.py`) → `granada/ns/trees.gltf` + `.bin` in `gaming/media/models/granada/ns/`, manifest +
  games-media draft upload, same as figures/port.
- 8 species × 2 LODs. Suggested node naming `<species>-lod0/-lod1` with material split `*-wood` (trunk) and
  `*-leaf` (crown/fruit); LOD1 may merge everything into one leaf material (far trees need no trunk detail).
- Species ↔ existing spot kinds: olive→`olives`, cypress→`cypresses`, orange→`citrus`+`gardens`,
  poplar→`poplars`, almond→`almonds`, mulberry→`trees`(broad), pine→`scrub` (dry-hill evergreens),
  vine→NEW: no vine placements exist — needs either trellis/vine placements on village walls and garden
  edges (a `FOR CLAUDE`-style placement decision or a small deterministic scatter in `buildScenery`) or
  scope it onto orchard edges. Decide before modelling.
- Game side: after `loadModel`, walk the gltf scene, bake each `<species>-lodN` node's meshes into
  `MeshData`-compatible buffers per material (positions/normals/uvs/**COLOR_0** — export vertex colours,
  white or baked shading; the foliage material multiplies them), then feed the existing `grove()`/
  `instanced()` path with material `"foliage"` for crowns and `"wood"`/`"prop"` for trunks. Keep the
  code-made trees as fallback when the file can't be fetched (same pattern as figures).
- Draw-call budget: today ≈ 22 tree InstancedMeshes (~11 visible after LOD split). Authored at 2 mats ×
  2 LODs × 8 species = up to 32 potential; trim by (a) LOD1 single material, (b) merging the two grove
  halves back into one InstancedMesh each (the split exists only because code trees had two seed variants —
  authored models are identical per species, so halves can reunite: 8 species × (2+1) = 24 max, ~12–16
  visible). Measure with `granada-lod-check.ts`/perf tool before/after.
- Triangles: keep LOD0 ≤ ~800/species, LOD1 ≤ ~200; reference sheets are painterly, so stylised low-poly
  silhouettes (cypress = dark flame, olive = silver broad crown, orange = dense green with fruit dots,
  poplar = tall column, almond = early blossom/pink dusting option via tint, mulberry = wide dark crown,
  pine = tiered cones, vine = trellis square with leaf lattice).
- Seasonal tints already exist per `TreeKind`; add/adjust `TREE_TINT` rows if new kinds appear (vine).

## Checks

Five checks + `tools/granada-lod-check.ts` before/after; evidence dir `docs/gaming/evidence/granada/ns-n7/`
(already holds the waterfall README — add `trees/` or a second README section when shipped).
