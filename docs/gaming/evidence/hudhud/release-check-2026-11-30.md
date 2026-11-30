# Hudhud release check — 30 November 2026 (H-a to H-c)

Run on the release build with media on the local host, release
`20261130-7438b767f7e` (commit `7438b767f7e2`), visible Chrome on this machine
(darwin arm64). Claude's `READY FOR DEVIN: Hudhud release check` was on the board
(granada/BOARD.md, 06:30). Verification only — no Hudhud code was touched.

## H-a — art performance (`tools/hudhud-art-perf.ts`), all 13 rooms

`art-perf/hudhud-art-perf.json` + the six per-configuration files. Budget: room opens
under 2 s, textures under 256 MB at High / 128 MB at Low, p95 at or under 16.7 ms.

| preset | viewport | worst open | worst textures | worst p95 | over 16.7 ms |
|---|---|---|---|---|---|
| Low | 1280×800 | 116 ms | 20.1 MB | 9.5 ms | none |
| Low | 1920×1080 | 92 ms | 20.1 MB | 9.5 ms | none |
| Medium | 1280×800 | 115 ms | 45.3 MB | 9.4 ms | none |
| Medium | 1920×1080 | 118 ms | 45.3 MB | 9.4 ms | none |
| High | 1280×800 | 126 ms | 80.6 MB | 9.4 ms | none |
| High | 1920×1080 | 108 ms | 80.6 MB | 9.4 ms | none |

**PASS** — every room, every configuration, comfortably inside budget. Painted parts
reported per room (`painted.faces`, `props`, `backdrop`, `doors`) are in the JSON.

## H-b — chapter play, fit, accessibility

- **Chapter play** (`tools/hudhud-chapter-play.ts`): `chapter-play/hudhud-chapter-play.json`
  — 28 runs: all 13 rooms × 7 languages (en, ar, ur, fr, es, tr, id) × light and dark at
  1280×800 and 1440×900, ~500 actions per run, 12 reloads each. `problems: []`, axe
  findings 0, contrast 6.25 everywhere, `focusOnBody: 0`. Screenshots per room in
  `chapter-play/`. **PASS**
- **Fit** (`tools/games-fit.ts hudhud`): 92 screens — first screen, all 13 rooms and the
  Settings menu at 1280×800, 1440×900, 1512×982, 1920×1080, windowed and full screen.
  Every screen fits; at 1280×800 and 1440×900 windowed the page shows its
  "smaller than the game needs" notice by design and opens no room. **PASS**
- **Accessibility** (`tools/hudhud-a11y.ts <base> <out> en,ar,ur`):
  `a11y/hudhud-a11y.json` + 15 screenshots — atlas, talk, settings, pause and results
  sheets in en, ar and ur; titles, directions (ltr/rtl) and focus order recorded, zero
  browser errors. Machine scan only — not WCAG conformance, not a screen-reader test.
  **PASS**

## H-c — Firefox and WebKit (`tools/hudhud-browsers.ts`)

`browsers/hudhud-browsers.json`: Chrome 158 and Edge 157 pass (atlas ready, opening
skipped, scene opened, settings opened, zero console errors). **Firefox and WebKit are
blocked on this machine**: the Playwright browser binaries are not installed and no
binary was downloaded — installing them needs the founder's word. This is reported, not
skipped silently. A pass here is also not a pass on the two reference machines
(M1 Air 8 GB; Windows 11 i5-1135G7 8 GB), as the tool itself notes.

## Verdict

H-a, H-b and the Chromium half of H-c pass with margin. The only open item is
Firefox/WebKit, blocked on missing Playwright binaries (founder's word needed to
install). No failures to send FOR CLAUDE.
