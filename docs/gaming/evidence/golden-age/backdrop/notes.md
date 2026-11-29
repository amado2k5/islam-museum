# Golden Age — painted skies and far land (Task 4a)

## What changed

- `gaming/games/golden-age/src/view/three-board.ts`
  - A painted-sky dome (`SphereGeometry(3000)`, BackSide, unfogged, `renderOrder -10`) follows the camera exactly
    like the made sky dome. Per season it wears the delivered painting — spring-clear, summer-hazy, autumn-evening,
    winter-grey — fetched lazily from `golden-age/sky-<name>-1774x887.webp` and kept per season once arrived.
    Until a painting arrives (or if it fails) the made vertex-colour dome stays; lights, fog, exposure and the
    prefiltered environment are untouched — only the backdrop changes.
  - A far-land ring: an open `CylinderGeometry` (radius 620 m, band −30…180 m) centred on the board, BackSide,
    unfogged, `depthWrite:false`. Its material maps only the painting's lower ~42% (`repeat.y 0.42`, mirrored
    horizontally ×2) so the alpha-open sky of the painting lets the dome show through; the painted palms, fields
    and desert hills stand on the horizon all round the city. Without the file nothing is added; the one failed
    request is named in `modelFailures`.
  - `debug()` (localhost + `?debug=1` only) now also reports `backdrop`: dome visibility, painted-sky state, wanted
    key, and whether the ring was added.
- `gaming/art/make_ga_backdrop.py` converts the delivered PNGs to webp at painted size (alpha kept on the strip).
- `gaming/art/manifest.py` + `manifest.json`: new image assets `golden-age/painted-skies` (4 files) and
  `golden-age/far-land` (1 file); `art.gtest.ts` expected list updated.
- `gaming/tools/golden-age-backdrop-shot.ts` measures draw calls, triangles, texture/geometry counts and JS heap
  per season at two poses, with a `before` mode that 404s the new media (the game's defined fallback).

## Measurements (overview pose; horizon pose identical counts)

| | draw calls | triangles | textures | heap MB |
|---|---|---|---|---|
| before (media withheld) | 80 | 1,744,986 | 46 | 67–77 |
| after spring | 82 | 1,737,370 | 48 | 69–70 |
| after summer | 82 | 1,737,370 | 49 | 76–77 |
| after autumn | 82 | 1,737,370 | 50 | 75 |
| after winter | 82 | 1,737,370 | 51 | 63–75 |

- +2 draw calls (sky dome + far-land ring), −7,616 triangles (the made sky dome's vertex-colour geometry is shared
  per season either way; the small delta is merged-mesh timing), +5 textures total (4 skies + 1 strip, each season's
  painting arriving on first use), heap unchanged within noise.
- `modelFailures: []` after; before-mode names exactly the two withheld assets — the fallback path works.

## Visual check (no image support on this machine — verified numerically)

- `debug().backdrop`: `{skyDome:true, skyPainted:true, wanted:"spring-clear", farLand:{visible:true,inScene:true}}`.
- Pixel diff before/after at the low horizon pose (pitch 24°, distance 620 — the only pose where the sky band and
  the ring are in frame; the 52° overview never shows sky): 75k–124k pixels differ >20 levels, all in the sky /
  horizon band (screen y ≈ 60–240), consistent across all four seasons. Local-contrast std in the horizon strip is
  higher after (e.g. right third 11.2 vs 5.8) — the painted fields/palms, not a flat fill.
- Screenshots: `before-<season>-<pose>.png`, `after-<season>-<pose>.png`; numbers in `before.json` / `after.json`.

## Deploy staging (local only, not in git)

`gaming/media/models/golden-age/`: `sky-spring-clear-1774x887.webp`, `sky-summer-hazy-1774x887.webp`,
`sky-autumn-evening-1774x887.webp`, `sky-winter-grey-1774x887.webp`,
`far-land-palms-and-fields-2172x724.webp`.
