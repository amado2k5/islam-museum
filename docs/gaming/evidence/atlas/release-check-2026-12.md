# Atlas — release check, December 2026 (B2)

Checked on the release build (`npm run build:release:media`, commit `f6cb0b5`) served by the local games host
(`tools/local-host.ts` over `dist/release`), never UAT or production. Machine: the developer's Mac, Chrome,
macOS. The tool is `gaming/tools/atlas-release-check.ts`; the accessibility sweep is the existing
`tools/atlas-sweep.ts` (keyboard-only play, contrast, focus, targets, direction, sideways scroll) run for en, ar
and ur. Raw report: `release-check-2026-12/release-check.json`.

| Check | Result |
|---|---|
| Firefox — daily game, five rounds to the summary | **BLOCKED** — Playwright's firefox binary is not installed; no binary was downloaded (the founder's word is needed, the `ALLOWED: playwright browsers` line is not on the board). `release-check.json`. |
| WebKit — same | **BLOCKED** — same reason, `webkit-2370` missing. |
| Chrome — the daily game | **PASS** — five rounds by the coordinate fields, the summary, the day kept after a reload (`save.at: 5, results: 5`), practice offered from the end screen. `flows/daily-summary.png`. |
| Chrome — the practice game | **PASS** — an era chosen on the end screen, five rounds, the practice summary with its options. `flows/practice-summary.png`. |
| Touch, 1280×800, `hasTouch`, fine pointer + `preflight=off` — one finger turns the globe | **PASS** — centre 30.00,36.00 → 32.99,11.09. |
| Touch — two fingers pinch to zoom | **FAIL → FOR CLAUDE** — zoom stayed 1.25; the globe binds pointer drag and wheel only, no gesture handler. The on-screen **+ / − buttons do zoom** (1.25 → 1.75), so a touch player is not stuck. `touch/touch-final.png`. |
| Touch — a tap drops the pin | **PASS** — tap on the disc filled lat 34.5 / lon 20.4 and enabled Submit. |
| Fit — four sizes × window and full screen | **PASS** — 1280×800, 1440×900, 1512×982, 1920×1080: nothing cut off, covered or sideways-scrolling, on the first screen and on the summary after a whole game. At windowed 1280×800 and 1440×900 the viewport is under the gate's 800 px and the page is the game's own refusal — which itself fits. Full-screen entry was refused to the automated window (`requestFullscreen` needs a real gesture); the viewport was already the full size, so the layout read is the full-screen one. |
| Long words — all seven languages | **PASS** — ar, en, ur, fr, es, tr, id: no cut-off or truncated text on the first screen or the summary; directions rtl for ar/ur, ltr otherwise. |
| Accessibility — en / ar / ur | **PASS with notes** — `tools/atlas-sweep.ts`, 12 runs (7 languages were swept; the three named here reported): keyboard-only whole days at 1280×800 and 1440×900, light and dark. Contrast 4.5:1 outside the globe's drawing, focus never left on the page body, every control ≥24×24 px except the findings below, the day kept after reload, Arabic reveal read as right-to-left and unmirrored. **Finding:** the practice options' `SELECT#practice-era`, `SELECT#practice-region` and the lat/lon `INPUT` measure under 24 px in every language, size and theme — FOR CLAUDE. `a11y/atlas-sweep.json`, `a11y/*-summary.png`. |
| Soak — 15 minutes, heap / listeners / canvases | **PASS** — heap 13.1 → ~17 MB and flat (max 22.6 early), listeners constant (window 14, globe 6, document 2–4), canvases 1 → 2 (the sphere's own canvas joins the 2D globe's), no console errors, practice games chained the whole time. `soak/soak-final.png`, series in `release-check.json`. |

## FOR CLAUDE

- **Two-finger pinch does not zoom the Atlas globe.** `games/atlas/src/ui/globe.ts` `bind()` handles one
  pointer and the wheel only; a pinch leaves zoom at 1.25 while the on-screen +/− buttons work. Touch players
  have a path, but the gesture they will try first does nothing. 1280×800, `hasTouch`, en —
  `release-check-2026-12/touch/touch-final.png`.
- **Practice-option targets under 24 px.** `SELECT#practice-era`, `SELECT#practice-region` and the `#lat`/`#lon`
  inputs fall under WCAG 2.5.8's 24 px minimum in all seven languages, both sizes, light and dark —
  `a11y/atlas-sweep.json` (`problems`), `a11y/*-summary.png`.
- **Firefox and WebKit remain unverified** — same block as Golden Age A2/D4: the Playwright binaries are not
  installed and installing them needs the founder's word (`ALLOWED: playwright browsers` is not on the board).
  The daily-game flow in `atlas-release-check.ts` is ready to run the moment they are.

## Harness notes (not game defects)

- `pageerror TypeError: not granted` ×4 and one `EvalError` (CSP `unsafe-eval`) in `release-check.json` are the
  check's own artifacts: the injected full-screen button's unhandled `requestFullscreen()` rejection (now
  caught in the tool) and one string-eval the page's CSP refused; neither came from the game.
- The lit sphere reads `data-globe="2d"` at panel-ready in the flow runs because it upgrades asynchronously
  after the game is playable; the dedicated globe check (`tools/atlas-globe-check.ts`, B1 evidence) confirms
  `3d` with `map 4096`, and the soak's canvas count 1 → 2 shows it arriving.
