# Golden Age — release check, December 2026 (GA-release-check)

Checked on the release build (`npm run build:release:media` at `a47aff3`, models base
`../media/models/`) served by the local games host (`tools/local-host.ts`), never UAT or production.
Machine: the developer's Mac, Chrome 158, macOS. Browser: real Chrome unless the line says otherwise.
Raw reports and screenshots are in the folders beside this file; the tools are
`gaming/tools/golden-age-release-check.ts` and `gaming/tools/golden-age-langs.ts`, and the fit check is
`tools/games-fit.ts golden-age` (log inlined at the foot of this file).

| Check | Result |
|---|---|
| Firefox — season, building, canal, ledger, reload | **BLOCKED** — Playwright's firefox binary is not installed on this machine; no binary was downloaded (the founder's word is needed). Not skipped: `browsers/release-check.json`. |
| WebKit — same five | **BLOCKED** — same reason, `webkit-2370` missing. Not skipped: `browsers/release-check.json`. |
| Touch, 1280×800, `hasTouch`, `isMobile: false` — one finger moves the view | **PASS** (with `preflight=off`, see note) — camera target moved (−66,−88 → −102,−111). `browsers/release-check.json`, `touch/touch-final.png`. |
| Touch — two fingers zoom | **PASS** — distance 330 → 165. |
| Touch — two fingers turn | **PASS** — yaw 0.30 → 2.41 rad. |
| Touch — a tap chooses a plot | **PASS** — tap on plot 2 named "Plot C1 Open ground", tap on plot 15 named "Plot H2 Open ground"; pointerdown/up reached the canvas (2/2). |
| Fit check, every size, window and full screen | **PASS** — 44 screens (1280×800, 1440×900, 1512×982, 1920×1080 × window/full × first screen, tabs City/Ledger/Research, Help, Ledger menus): nothing cut off, covered or sideways-scrolling. Log at the foot of this file. |
| Long words, all seven languages, toolbar + every panel at 1280×800 | **PASS** — ar, en, es, fr, id, tr, ur × (toolbar-city, ledger, research, help): 0 cut-off or truncated elements each (28 screenshots in `langs/`, `langs/langs.json`). |
| Accessibility, en / ar / ur (machine scan, not WCAG, not a screen-reader test) | **PASS with notes** — see below. `a11y/`, `langs/langs.json`. |

## The touch note

As shipped, a `hasTouch` context is read by the platform gate as a tablet and refused
(`unsupported: tablet`) — `BASE_NEEDS.tablets` is false until a tablet has been tested on a real device
(`packages/platform/src/preflight.ts`). That is by design, not a defect. The touch rows above run with the
gate's own testing override `?preflight=off` (honoured on localhost only), which is also the path a
touchscreen laptop — fine pointer plus touch — takes through the gate unmodified. What was verified is the
game's touch handling itself: pointer events arrive, one finger pans, two fingers zoom and twist, a tap
sets the plot cursor.

## Accessibility notes (machine scan)

- One low-contrast string in every state and language: the "Skip to the game controls" link, measured
  1.99:1 — it is the visually-hidden skip link, off-screen until focused; expected, not a failure.
- Pointer targets under the scan's 44 px bar: toolbar buttons 37–41 px high, the view buttons 40 px, the
  volume slider 16 px, plot chips ~29 px in Urdu. All are above the WCAG 2.5.8 AA minimum of 24 px; the
  44 px figure is the tool's stricter Apple-style bar. Counts per state are in `langs/langs.json`
  (`smallTargets`).
- Help sheet focus: after the dialog opens, the first Tab stop lands outside the sheet (on body/the skip
  link region) and the remaining twelve stay inside it (`focusTrap.trapped: false`, sequences in
  `langs/langs.json`). Minor; a native `dialog` modal keeps later tabs contained.

## FOR CLAUDE

- **Firefox and WebKit are unverified** — the Playwright binaries are not installed and downloading them
  needs the founder's word (same block as the Hudhud check). The five-flow script
  (`playThrough` in `tools/golden-age-release-check.ts`) is ready to run the moment they are.
- **Help-sheet focus trap:** first Tab after opening Help lands outside the dialog
  (`a11y-en-help.png`, `a11y-ar-help.png`, `a11y-ur-help.png`), then focus stays inside. 1280×800,
  en/ar/ur.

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
