# Golden Age — release check "b", December 2026 (devin-next-15)

Checked on a release build of current `main` — `npm run build:release:media` at `969dfef` (release id
`20261203-969dfef6f21`, which carries the roofs #9383, the upgrades #8703/#9231 and the High-quality
light #9313) with `--models-base ../media/models/` and the games-media draft's `district` files
(`district.gltf` sha256 `b8322881…`, `district.bin` `0802973d…`, verified byte-for-byte on the local
host) — served by the local games host (`tools/local-host.ts`), never UAT or production. Machine: the
developer's Mac, Chrome 158, macOS. Raw reports and screenshots are in the folders beside this file;
the tools are `gaming/tools/golden-age-release-check.ts`, `golden-age-langs.ts`, `golden-age-fold-check.ts`,
`golden-age-roof-seasons.ts`, `golden-age-upgrade-shot.ts`, `golden-age-soak.ts`,
`golden-age-slow-machine.ts`, `golden-age-chapter1-play.ts`, and the fit check is `tools/games-fit.ts golden-age`.

| Check | Result |
|---|---|
| Firefox — season, building, canal, ledger, reload | **BLOCKED** — Playwright's firefox binary is not installed; no binary was downloaded (the founder's word is needed). Not skipped: `release-check.json`. |
| WebKit — same five | **BLOCKED** — same reason, `webkit-2370` missing. Not skipped: `release-check.json`. |
| Touch, 1280×800, `hasTouch`, `isMobile:false` — pan / zoom / twist / tap | **PASS** (with `preflight=off`, see note) — one finger pans, two fingers zoom 330→165 px and twist yaw 0.30→2.41 rad, a tap chooses a plot (C1, then H2). `release-check.json`. |
| Fit check, every size, window and full screen | **PASS** — 44 screens (1280×800, 1440×900, 1512×982, 1920×1080 × window/full × first screen, tabs City/Ledger/Research, Help, Ledger menus): nothing cut off, covered or sideways-scrolling. Log at the foot. |
| Long words, all seven languages, toolbar + every panel at 1280×800 | **PASS** — ar, en, es, fr, id, tr, ur × (toolbar-city, ledger, research, help): 0 cut-off or truncated elements each (28 screenshots, `langs.json`). |
| Side-panel fold (#9310), en and ar | **PASS** — hide moves focus to `#side-show`, show moves it back to `#side-hide`, reload keeps the panel hidden, and Tab order continues sensibly from whichever button has focus; en (LTR, panel left) and ar (RTL, panel right) behave the same. `fold.json`, `en-hidden.png`, `ar-hidden.png`. No console errors. |
| Accessibility, en / ar / ur (machine scan, not WCAG, not a screen-reader test) | **PASS with notes** — same findings as the December check: only the visually-hidden skip link measures under 4.5:1 (1.99:1, off-screen until focused); pointer targets under the scan's 44 px bar but all above WCAG 2.5.8's 24 px; the help sheet's first Tab lands outside the dialog in en and ur (inside in ar) then stays contained. `langs.json`, `a11y-*.png`. |
| The new roofs — stills, all four seasons, Low and High, three-quarter and far cameras, old vs new | **PASS** — 64 stills in `roofs/` (old = live production `eaff0a63`/`ff4809aa`, new = merged #9383 `b8322881`/`0802973d`). Pixel metrics in `roofs/metrics.json`: **0.0000 share of roof-band pixels under luminance 10 in every season, both qualities, old and new** — no shadowed roof is black; adjacent-pixel speckle 1.04–1.71% on the new roofs vs 1.06–1.62% on the old (same camera, seed and season state); the share of dark (<25) roof pixels is higher on the new roofs (≤0.74% vs ≤0.06%) because the parapets, beam ends and fixtures genuinely shadow more roof — none of it is black or speckled. No season fails. |
| Upgraded buildings on the new roofs (house, farm, market, school, bath, granary, workshop) | **PASS** — plain-vs-upgraded stills for all seven kinds plus an overview in `upgrades/` (`report.json`: page errors and console errors none, 2,448,842 tris / 385 draw calls). Each upgrade still reads (second storey, noria, vault, book room, second dome, barrel vaults, kiln + sign) and no roof fixture intersects a dome or an upgrade piece. |
| 15-minute soak (heap, listeners, textures, draw calls) | **PASS** — `soak/golden-age-soak.json`: balanced policy played chapter 1 to "won" in ~8.5 min then idled on the finished board; draw calls settle at 379 (peak 395 while building), geometries 130, textures 66 — the same steady state as the 1 December soak (379 / 131 / 66). Heap oscillates 96–242 MB with the browser's own collections and ends flat (~155–180 MB over the last 7 min — no climb); listeners steady at 26; `modelFailures: []`, `pageErrors: []`. Nothing grew. |
| Slow machine — CPU ×4, 1280×800, Low and High | **Low PASS / High misses by ~3%** — `slow-machine.json`: Low steady-state p95 **9.2 ms** (budget ≤16.7 ms); High steady-state p95 **17.3 ms** — over the 16.7 ms budget by ~0.6 ms (~3.6%), mean 12.2 ms, p50 9.1 ms, avgFps 82. Same reading as the 1 December slow-machine check (17.2–17.3 ms): the miss is periodic hitches under throttle, not the art files' obvious cause. FOR CLAUDE stands as before. |
| Real play-through, chapter 1, every upgrade used | **PASS — the chapter can be won** — `play/chapter1-play.json`: the balanced policy plus a pass that builds and upgrades each of the seven kinds once, all through the page's own `dispatch`. Outcome **won** at season 24 (households 394, welfare 68, treasury 127, steadySeasons met), outcome dialog shown, all seven upgrade kinds used (`everyUpgradeKindUsed: true`), `modelFailures: []`, **page errors: none**. One console warning, unchanged from earlier runs: `Calling [RenderPassEncoder (unlabeled)].Draw with an index count of 0 is unusual` — a WebGPU notice, not an error. |

## The touch note

Unchanged from the December check: as shipped, a `hasTouch` context reads as a tablet and is refused by
the platform gate (`BASE_NEEDS.tablets:false`) until a tablet is tested on real hardware — by design. The
touch rows run with the gate's own `?preflight=off` localhost override; what was verified is the game's
touch handling itself.

## Accessibility notes (machine scan)

- One low-contrast string in every state and language: the "Skip to the game controls" link at 1.99:1 —
  the visually-hidden skip link, off-screen until focused; expected, not a failure.
- Pointer targets under the scan's 44 px bar (toolbar buttons ~37–41 px, view buttons 40 px, volume
  slider 16 px, plot chips ~21–29 px): all above the WCAG 2.5.8 AA minimum of 24 px.
- Help sheet focus: the first Tab after opening Help lands outside the sheet in en and ur (inside in ar),
  then focus stays inside (`focusTrap.trapped` in `langs.json`). Minor; a native `dialog` modal keeps
  later tabs contained.

## FOR CLAUDE

- **Firefox and WebKit are unverified** — the Playwright binaries are not installed and downloading them
  needs the founder's word (same block as the Hudhud check and the December release check). The
  five-flow script (`playThrough` in `tools/golden-age-release-check.ts`) is ready to run the moment they
  are.
- **High quality misses the 16.7 ms frame budget on the CPU-throttled machine by ~3%** (p95 17.3 ms at
  1280×800, `slow-machine.json`) — the same periodic-hitch reading as 1 December, now with the dressed
  roofs and upgrades in the scene. Low passes comfortably (p95 9.2 ms).
- **Help-sheet focus trap:** first Tab after opening Help lands outside the dialog in en and ur
  (`a11y-en-help.png`, `a11y-ur-help.png`; ar traps correctly), then focus stays inside.

## Fit-check log (`tools/games-fit.ts golden-age`)

```
golden-age 1280x800 window, first screen: fits
golden-age 1280x800 full screen, first screen: fits
golden-age 1280x800 full screen, the game, its opening dialog closed: fits
golden-age 1280x800 full screen, tab "City": fits
golden-age 1280x800 full screen, tab "Ledger": fits
golden-age 1280x800 full screen, tab "Research": fits
golden-age 1280x800 full screen, menu "Help": fits
golden-age 1280x800 full screen, menu "Ledger": fits
golden-age 1440x900 window, first screen: fits
golden-age 1440x900 full screen, first screen: fits
golden-age 1440x900 full screen, the game, its opening dialog closed: fits
golden-age 1440x900 full screen, tab "City": fits
golden-age 1440x900 full screen, tab "Ledger": fits
golden-age 1440x900 full screen, tab "Research": fits
golden-age 1440x900 full screen, menu "Help": fits
golden-age 1440x900 full screen, menu "Ledger": fits
golden-age 1512x982 window, first screen: fits
golden-age 1512x982 window, the game, its opening dialog closed: fits
golden-age 1512x982 window, tab "City": fits
golden-age 1512x982 window, tab "Ledger": fits
golden-age 1512x982 window, tab "Research": fits
golden-age 1512x982 window, menu "Help": fits
golden-age 1512x982 window, menu "Ledger": fits
golden-age 1512x982 full screen, first screen: fits
golden-age 1512x982 full screen, the game, its opening dialog closed: fits
golden-age 1512x982 full screen, tab "City": fits
golden-age 1512x982 full screen, tab "Ledger": fits
golden-age 1512x982 full screen, tab "Research": fits
golden-age 1512x982 full screen, menu "Help": fits
golden-age 1512x982 full screen, menu "Ledger": fits
golden-age 1920x1080 window, first screen: fits
golden-age 1920x1080 window, the game, its opening dialog closed: fits
golden-age 1920x1080 window, tab "City": fits
golden-age 1920x1080 window, tab "Ledger": fits
golden-age 1920x1080 window, tab "Research": fits
golden-age 1920x1080 window, menu "Help": fits
golden-age 1920x1080 window, menu "Ledger": fits
golden-age 1920x1080 full screen, first screen: fits
golden-age 1920x1080 full screen, the game, its opening dialog closed: fits
golden-age 1920x1080 full screen, tab "City": fits
golden-age 1920x1080 full screen, tab "Ledger": fits
golden-age 1920x1080 full screen, tab "Research": fits
golden-age 1920x1080 full screen, menu "Help": fits
golden-age 1920x1080 full screen, menu "Ledger": fits

44 screens looked at.
Every game fits, in a window and in full screen, and nothing is covered.
```
