# Hudhud's rooms with the painted cast — texture memory, opening and frame times (H2)

29 November 2026, Devin. Re-measured on this Mac (darwin arm64) in real Chrome, headless off, against the workspace's
own Vite server with the `games-media` draft release's painted files beside it (`gaming/media/models/hudhud/`, all
fifteen cast atlases fetched from the draft). This run is the one the task asked for: **every room draws the painted
cast** — Claude's wiring (PR #8532) is on the branch measured here, and a network probe confirmed the rooms fetch
`hudhud/cast/*.webp`: the workshop pulls `storykeeper-a` + `ibn-al-haytham` + `cat`, tusi pulls
`nasir-al-din-al-tusi`, jazari pulls `al-jazari`, and a room with no scholar of its own (coffee) pulls only the
explorer's atlas.

Tool: `gaming/tools/hudhud-art-perf.ts`. For each room it opens the scene in free play through the game's own test
hook (`window.__HH__`), waits until `where()` reports the scene running and the texture count and byte total have been
stable for three polls (`settledMs`; `openMs` is the moment the scene is running), then flies the bird the room's width
and back for eight seconds and reads `info().frames` (p50/p95 frame intervals) and `info()` (textures, textureBytes,
draw calls). Raw numbers: `art-performance-2026-11-29-cast/hudhud-art-perf.json` and one file per configuration.

`textureBytes` is the engine's own count — the sum of `width * height * 4` over every canvas it uploaded — not a
driver-level total; it is the measure `info()` has always reported and the one the limits were written against.
**It counts only the game's painted canvases, not the loaded `pa:*` image files** — that was true of the first run and
is true now, so the numbers stay comparable. For the record, the painted media a room adds on top is a handful of
2048×2048 WebP atlases (16.7 MB decoded each): the explorer's plus one or two scholars per room, ≈33–50 MB of GPU
texture at most — far inside the limits below even if it were counted.

## The limits and the result

- Room open under 2 s: **every room settles in 0.49–0.72 s** at every quality and size (the scene is running within
  ~110 ms at worst). Pass.
- Texture memory under 256 MB at High and under 128 MB at Low: **High peaks at 80.6 MB** (the workshop), **Low at
  20.1 MB**, Medium at 45.3 MB — the painted canvases' own count, unchanged by the cast because the atlases are loaded
  images, not engine canvases. Pass with wide margin — no half-size Low set was needed.
- Frame p95 at or under 16.7 ms: **every room's p95 is 8.9–12.4 ms** across all six configurations. Pass.

Texture counts run 39–72 per room; the workshop carries the most bytes (its drawn backdrop stays, by Claude's judgement
of 28 November, because the dark room and the garden through the arch are the puzzle itself).

## Per configuration, worst room first

| Quality | Viewport | Worst settled (ms) | Worst textures | Worst texture MB | Worst p50 | Worst p95 |
| --- | --- | --- | --- | --- | --- | --- |
| low | 1280×800 | 723 (jazari) | 71 | 20.1 (workshop) | 8.3 | 9.4 (battuta) |
| low | 1920×1080 | 706 (battuta) | 71 | 20.1 (workshop) | 8.3 | 9.4 (idrisi) |
| medium | 1280×800 | 710 (jazari) | 71 | 45.3 (workshop) | 8.3 | 9.5 (khwarizmi) |
| medium | 1920×1080 | 718 (jazari) | 71 | 45.3 (workshop) | 8.3 | 9.4 (kindi) |
| high | 1280×800 | 720 (jazari) | 72 | 80.6 (workshop) | 8.3 | 12.4 (karima) |
| high | 1920×1080 | 722 (jazari) | 72 | 80.6 (workshop) | 8.3 | 9.8 (samarkand) |

Full per-room tables are in the JSON files; every room's row is there (open ms, settled ms, texture count, MB, draw
calls, objects, heap bytes, p50/p95/mean, frames over 16.7 ms).

## What was seen and set aside

- One room showed a single p95 of 12.4 ms (karima, high, 1280×800) — still comfortably under the 16.7 ms limit; its
  twin configuration and every neighbouring room were at ~9 ms. No re-run needed.
- The page requests four files that are not in the local media folder and 404 — `emblems/hudhud-icon-32.webp`,
  `hudhud-icon-180.webp`, `hudhud-128.webp` and `fonts/hudhud-latin.woff2` — page chrome (tab icon, emblem, title
  font), not room art; they are absent from the workspace's `media/models/` copy for every game, not just Hudhud, and
  do not enter `info()`'s texture count.
- `heapBytes` (JS heap, `performance.memory`) is in each row for the record; it is not part of the texture budget.
- The earlier same-day run (`art-performance-2026-11-29/`, kept) measured the rooms before the cast wiring: its
  texture numbers are the same measure on the same rooms, and its conclusion stands — the painted cast changed what
  the rooms draw, not what the engine counts.

## Conclusion

No room is over a limit with the painted cast in every room — opening, the engine's texture measure, and frame times
all pass at every quality and both window sizes. No smaller mip level or half-size Low set was made.
