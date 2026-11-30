# N6 — the figures kit

`granada/ns/figures.gltf` (+ `.bin`), made by `gaming/art/blender/granada_figures.py` in Blender 5.3.

- 13 skinned figures: five workers (`worker-pick/-carry/-hoe/-mason/-sell`) and eight townspeople
  (`town-girl-teen`, `town-woman-young/-market/-mother/-elder/-weaver`, `town-man-tall-thin`,
  `town-man-labourer`) — the set ChatGPT's Granada people turnaround sheets name, with varied builds
  (slim/average/broad), ages and dress (robe or tunic). Each on an 11-bone armature (root, spine, head,
  2×upper arm, 2×forearm, 2×thigh, 2×shin — inside the twelve-bone budget).
- Two actions per figure, 26 clips total: `<id>-walk` and `<id>-<work>`; the workers' loops are pick (ladder
  reach), carry (basket sway), hoe (chop and draw), mason (tap and brace) and sell (present and wave); the
  townspeople share task, carry, hoe and sway loops.
- Four banners on poles (geometric red/blue/gold, plain linen) and three market stalls heaped with goods
  (jars, oranges, silk) as static pieces in the same file.
- 6,227 triangles total; no textures (flat painted materials), 797,641 bytes (`figures.gltf` + `figures.bin`).

## In the game

`three-valley.ts` loads the file beside the other `granada/ns` kits (try/catch, `modelFailures` on a miss).
Skins are cloned per actor with `SkeletonUtils.clone` — never through `take()`, which is for static pieces.
At the harvest the kit's figures replace the code-made pickers, reapers and carriers (carriers walk their
route under the walk loop, on the `worker-carry` rig); the market square gains two sellers, five townsfolk,
the four banners and the three goods stalls. The code figures remain the fallback when the file cannot be
fetched. One `AnimationMixer` on the scene is advanced by the frame delta (`update(0)` in stills and in
photo mode). Harvest figures reseed only when the work spots change — `setLook` rebuilds them on every
state change, and reseeding clones every rig and restarts every loop.

## Verified in a real browser (visible Chrome)

- All seven market actors spawn with their own clips (`worker-sell-sell`, `town-woman-market-carry`,
  `town-woman-{young,mother}-task`, `town-girl-teen-task`, `town-man-labourer-hoe`); all 24 harvest actors
  spawn on `worker-pick/-carry/-hoe` loops. Bone quaternions advance under the mixer — the figures leave
  their bind pose and animate.
- One real bug was found and fixed here: Blender pose bones default to quaternion rotation, so the Euler
  poses keyed nothing and every clip exported as two identical keys. `make_armature` now sets
  `rotation_mode = "XYZ"` on every pose bone; the rebuilt file's rotation channels carry the full 25-frame
  loop.
- Caveat for the stills: photo mode freezes the mixer (`update(0)`), so `shots/` shows posed figures, not
  motion. The tool (`tools/granada-n6-figures.ts`) exits photo mode before ordering the harvest — orders
  are refused while the picture is being taken.

## Measurements (visible Chrome, `?q=medium`, 1920×1080, seed 7)

| view | draw calls | triangles | JS heap |
|---|---|---|---|
| market | 347 | 1,822,937 | 239 MB |
| street | 565 | 2,091,809 | 236 MB |
| harvest | 214 | 1,642,826 | 248 MB |

`models: ["granada/figures"]`, zero `modelFailures`. The heap reads 236–248 MB — some 6–18 MB over the
~230 MB line from #8529; the figures themselves are small (the file is under 1 MB and actors share
geometry), so the bulk is the scene's own growth since that measurement (the ns kits landed since). Draw
calls are in line with the placed valley's recent numbers.

## Checks

`npm --prefix gaming test` (2,162), `typecheck`, `strings`, `build:release`,
`node --test workers/games/test/*.test.mjs` (41) — all green. `art/art.gtest.ts` holds the manifest's
record of the rebuilt kit.
