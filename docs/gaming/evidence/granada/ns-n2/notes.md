# N2 — the castle catalogue kit

One kit of the hill's own pieces, modelled from the ChatGPT catalogue pictures
(`wall-segment`, `tower`, `gate`, `keep`, `courtyard`, `palace-wing`, `barbican`,
`watchtower`), in `gaming/art/blender/granada_castle.py`, exported to its own folder
`granada/ns/catalogue-castle.gltf` (+ `.bin`, `catalogue-castle.kit.json`, and the half
-decimated `catalogue-castle-lod1.gltf` from `art:lods`). It borrows the town set's
textures (`../2/textures/…`, byte-identical, already in the release).

- `wall-segment` — a length of curtain wall on the same ten-metre module as the town
  kit's `wall`, so the crown grid's stretch still fits: stone footing, red-ochre wall,
  wall walk and merlons, plain ends.
- `tower` — a square wall tower on a spread stone foot, string course, merlonled head,
  lookout slits, one timber door.
- `gate` — two square towers joined by a gatehouse over a deep horseshoe arch of
  voussoirs, closed heavy timber doors, merlons on all three heads.
- `keep` — a compact square keep: stepped terraces, four corner turrets with their own
  merlonled heads, one arched timber door.
- `courtyard` — four low arcaded galleries (square piers, arch bands, tiled pent eaves,
  red-ochre outside, whitewashed arcade) round a cobbled court with a blue-green pool.
- `palace-wing` — a two-storey block, open ground-floor arcade, low tiled roof, a small
  square end tower with merlons.
- `barbican` — a low three-sided crenellated enclosure before the gate, one square
  watch turret, closed outer gate, bent passage.
- `watchtower` — a slender square tower on a stone foot, lookout slits on every face.

In `three-valley.ts` the kit loads after the town and landmarks files; its `tower` and
`gate` take the names the wall grid already asks for, and `wall-segment` is aliased to
`wall`, so every curtain, tower and the gate stand as the catalogue pieces once the file
arrives — and the town kit's own pieces still stand if it never does. In `valley.ts`
the barbican is set outside the gate in line with it, the keep behind the palace, the
courtyard before it, a palace-wing to either side of the forecourt and a watchtower on
each flank.

## Budgets (kit.json, LOD0)

| piece | triangles | footprint (m) |
|---|---|---|
| wall-segment | 224 | 10.0 × 2.3 × 9.6 |
| tower | 592 | 7.3 × 7.3 × 15.95 |
| gate | 1,968 | 11.2 × 4.4 × 10.8 |
| keep | 1,760 | 14.8 × 14.8 × 16.6 |
| courtyard | 4,068 | 24.6 × 16.6 × 4.7 |
| palace-wing | 1,360 | 15.6 × 9.0 × 9.9 |
| barbican | 772 | 13.5 × 9.5 × 7.7 |
| watchtower | 592 | 5.0 × 5.0 × 14.85 |

Kit total 11,336 triangles LOD0 / 5,668 LOD1 — far under the 40,000 ceiling; no piece
near the 12,000 large-building figure. glTF+bin ≈ 1.3 MB.

## Measurements (`castle-probe`, hill-aimed poses; `granada-lod-measure.ts`, `granada-standing-gates.ts`)

The lod-measure poses look at the village, not the hill, so castle draw calls were
measured with a probe at three hill poses (`before/` = same tree with the castle load
stashed, `after/` = with it):

| pose | before draw calls | after draw calls | before tris | after tris |
|---|---|---|---|---|
| castle-a (hill, 260 m) | 942 | 1,050 | 3,988,128 | 3,983,532 |
| castle-b (hill, 420 m) | 1,183 | 1,291 | 4,467,061 | 4,462,465 |
| castle-gate (gate/barbican, 130 m) | — | 1,029 | — | 3,754,560 |

+108 draw calls at the hill views for the eight new pieces plus the swapped wall,
tower and gate; triangles roughly flat (LOD1 carries the distance view). At the
village-facing lod-measure poses the counts are unchanged from N1 (419 near / 608 far).
Frame times at High on the standard poses stayed p95 ≈ 9.0–9.3 ms (< 12 ms) in the
earlier frame-check runs; the castle adds no measurable frame cost at the measured views.

Standing gates (`after/standing-gates.json`): terrain 10/10 (worst gap 0), 45
collisions no overlaps, no duplicates, shadows on, LOD active (445 lod0 / 443 lod1
instances). Selection: store and market pass; the fields click check reports
`1/3 clicked` — **the same failure occurs on unmodified origin/main** (verified by
stash), caused by this machine's missing local media (emblems, `ns-ui` icons, fonts
404 — Copilot's merged UI art is not in this clone's `media/models`), not by this
change.

## Screenshots

`castle-hill-a.png`, `castle-hill-b.png`, `castle-gate-barbican.png` — the hill with
the new wall, towers and gate, the keep/courtyard/wings/watchtowers within, and the
barbican before the gate. `before/` and `after/` hold the probe JSON; the lod-measure
and standing-gates JSON is in `after/`.

## Media

Uploaded to the `games-media` draft as `granada__ns__catalogue-castle.gltf`,
`granada__ns__catalogue-castle.bin`, `granada__ns__catalogue-castle-lod1.gltf`,
`granada__ns__catalogue-castle-lod1.bin`; download-and-compare sha256 verified for all
four. Textures are the already-uploaded `granada__2__textures__*` files the glTFs name.

Ready for the founder to deploy: the games-media draft (four new files), then the
site release built from the merged commit.
