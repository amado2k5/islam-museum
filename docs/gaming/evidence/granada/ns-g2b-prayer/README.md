# G2b — prayer at the mosque: the call, then the rows

`granada/ns/figures.gltf` gains the six prayer people of `people/granada`'s pose sheets —
`role-imam`, `role-muezzin`, `role-worshipper-man-a`, `role-worshipper-man-b`,
`role-worshipper-woman`, `role-worshipper-boy` — and two new clips on the same 11-bone rig:
`<id>-pray`, a 4.6-second rak'a (qiyam with folded hands, ruku', qawma, sujud, jalsa on the
heels, sujud again, the rise), and `<id>-call`, the muezzin's slow call with the arm raised.
The kit is 12,540 triangles in 65 objects.

The valley (`three-valley.ts` `seedPrayer`) stands the congregation in the mosque court's
rows once the kit is in, kept west of the court's fountain: the imam at the front, two rows
of men, the boy at the side, then two rows of women behind — all facing the qibla, south
toward the hall. Each worshipper's loop is offset so the rows do not fold as one. Through
`towardMosque`'s approach window the muezzin alone shows, calling by the minaret; inside the
prayer's stay window the rows appear folded in prayer; between prayers the court is as it
always was. The code-made figures are untouched — this is the kit's people only.

Measured with `tools/granada-g2b-prayer.ts` (visible Chrome, Medium, 1920x1080, day 300):
between prayers `praying:false`, draw calls 435; the call 441; inside the prayer `praying:true`,
draw calls 541 (+106 for the 23 skinned clones' primitives), heap 232–272 MB — inside the G1
budgets; after, back to 435 and `praying:false`. `g2b-prayer.json` has the numbers; the stills
are the court between prayers, the call, two prayer moments, a close view of the rows, and
the court after. The pose fold was checked on the rig itself: the worshipper's head joint
stands at z 1.30 in qiyam and drops to z 0.55 prostrate, the hips coming down with the root
bone before the legs fold.
