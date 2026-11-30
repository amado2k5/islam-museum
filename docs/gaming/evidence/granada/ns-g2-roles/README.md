# G2a — the twelve people roles placed in the valley

`granada/ns/figures.gltf` gains the ten roles of `people/granada`'s sheets that the kit did
not already carry (the mason reuses `worker-mason`): `role-farmer-man`, `role-farmer-woman`,
`role-harvester`, `role-olive-picker`, `role-water-carrier`, `role-merchant`, `role-porter`,
`role-elder-man`, `role-child-boy`, `role-child-girl`. Each is a low-detail body on the same
11-bone rig with `<id>-walk` and its own loop — `hoe`, `cut` (the scythe sweep), `pick`,
`carry`, `sell`, `sit` (the elder lowered onto his heels) and `play` (the children). Carried
things are modelled into the same skin: the water jar on the carrier's shoulder, the bale on
the porter's back, the hoop in each child's hand. The kit is 10,176 triangles in 53 objects.

Placements (`three-valley.ts` `seedRoles`, reseeded only when the fields' or building state
changes): farmers hoeing at the edges of standing, unharvested fields; the olive picker at the
terrace's edge while the grove bears; the mason at the next house site while one is under way;
the merchant at the market (one of the two sellers is now the role); the elder sitting by the
mosque's court; the children with their hoop in the village street; the water carrier walking
the river bank to the village and back; and the porter walking the landing's quay when the
port kit stands. The harvest's pickers, reapers and carriers now use the role figures
(`role-olive-picker`/`pick`, `role-harvester`/`cut`, `role-porter`/`walk`).

Measured with `tools/granada-n6-figures.ts` (visible Chrome, Medium, 1920x1080): figures kit
loads with no failures; kit figure counts 16 at the market still and 39 at the harvest;
draw calls 364/582/216, heap 241–258 MB — inside the G1 budgets. `n6-figures.json` has the
numbers; the stills are market, street, harvest and a close figure.

The contact sheet of the ten roles mid-loop is rendered by the script itself
(`blender ... granada_figures.py -- <out> <preview.png>`); pose joint heights were printed
for the record (the elder's head at z 1.30 seated, the child's arm raised playing).
