# N6 — the figures kit

`granada/ns/figures.gltf` (+ `.bin`), made by `gaming/art/blender/granada_figures.py` in Blender 5.3.

- 13 skinned figures: five workers (`worker-pick/-carry/-hoe/-mason/-sell`) and eight townspeople
  (`town-farmer/-elder/-woman-a/-woman-b/-child/-traveller/-scribe/-waterer`), each on an 11-bone armature
  (root, spine, head, 2×upper arm, 2×forearm, 2×thigh, 2×shin — inside the twelve-bone budget).
- Two actions per figure, 26 clips total: `<id>-walk` and `<id>-<work>`; the workers' loops are pick (ladder
  reach), carry (basket sway), hoe (chop and draw), mason (tap and brace) and sell (present and wave); the
  townspeople share task and sway loops.
- Four banners on poles (geometric red/blue/gold, plain linen) and three market stalls heaped with goods
  (jars, oranges, silk) as static pieces in the same file.
- 6,407 triangles total; no textures (flat painted materials), 765,555 bytes.

## In the game

`three-valley.ts` loads the file beside the other `granada/ns` kits (try/catch, `modelFailures` on a miss).
Skins are cloned per actor with `SkeletonUtils.clone` — never through `take()`, which is for static pieces.
At the harvest the kit's figures replace the code-made pickers, reapers and carriers (carriers walk their
route under the walk loop); the market square gains two sellers, four townsfolk, the four banners and the
three goods stalls. The code figures remain the fallback when the file cannot be fetched. One
`AnimationMixer` on the scene is advanced by the frame delta (`update(0)` in stills).

## Checks

`npm --prefix gaming test` (2,162), `typecheck`, `strings`, `build:release`,
`node --test workers/games/test/*.test.mjs` (41) — all green.
