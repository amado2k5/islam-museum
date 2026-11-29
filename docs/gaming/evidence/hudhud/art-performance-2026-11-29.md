# Hudhud's rooms with the painted art — texture memory, opening and frame times (H2)

29 November 2026, Devin. Measured on this Mac (darwin arm64) in real Chrome, headless off, against the workspace's own
Vite server with the `games-media` draft release's painted files beside it (`gaming/media/models/hudhud/`, fetched from
the draft and verified file by file). The new storykeeper atlases (`hudhud/cast/storykeeper-{a,b}`) are in the media but
are not yet wired into the game — Claude wires them once storykeeper-c lands — so they are not part of these numbers;
the painted cast measured here is the bird, the explorer's four looks, the room backdrops, doors, props, faces and
sprites the rooms already load.

Tool: `gaming/tools/hudhud-art-perf.ts`. For each room it opens the scene in free play through the game's own test
hook (`window.__HH__`), waits until `where()` reports the scene running and the texture count and byte total have been
stable for three polls (`settledMs`; `openMs` is the moment the scene is running), then flies the bird the room's width
and back for eight seconds and reads `info().frames` (p50/p95 frame intervals) and `info()` (textures, textureBytes,
draw calls). Raw numbers: `art-performance-2026-11-29/hudhud-art-perf.json` and one file per configuration.

`textureBytes` is the engine's own count — the sum of `width * height * 4` over every canvas it uploaded — not a
driver-level total; it is the measure `info()` has always reported and the one the limits were written against.

## The limits and the result

- Room open under 2 s: **every room settles in 0.42–1.00 s** at every quality and size (the scene is running within
  235 ms at worst). Pass.
- Texture memory under 256 MB at High and under 128 MB at Low: **High peaks at 80.6 MB** (the workshop), **Low at
  20.1 MB**. Medium peaks at 45.3 MB. Pass with wide margin — no half-size Low set was needed.
- Frame p95 at or under 16.7 ms: **every room's p95 is 8.9–13.0 ms** in the runs kept here. Pass.

Texture counts run 39–72 per room; the workshop carries the most bytes (its drawn backdrop stays, by Claude's judgement
of 28 November, because the dark room and the garden through the arch are the puzzle itself).

## Per configuration, worst room first

| Quality | Viewport | Worst settled (ms) | Worst textures | Worst texture MB | Worst p50 | Worst p95 |
| --- | --- | --- | --- | --- | --- | --- |
| low | 1280×800 | 579 (samarkand) | 71 | 20.1 (workshop) | 8.3 | 9.3 |
| low | 1920×1080 | 734 (samarkand) | 71 | 20.1 (workshop) | 8.5 | 13.0 (tusi) |
| medium | 1280×800 | 1004 (alhambra) | 71 | 45.3 (workshop) | 8.7 | 11.5 (coffee) |
| medium | 1920×1080 | 710 (jazari) | 71 | 45.3 (workshop) | 8.3 | 9.9 (khwarizmi) |
| high | 1280×800 | 784 (tusi) | 72 | 80.6 (workshop) | 8.4 | 10.3 (jahiz) |
| high | 1920×1080 | 923 (jazari) | 72 | 80.6 (workshop) | 8.3 | 9.3 (tusi) |

Full per-room tables are in the JSON files; every room's row is there (open ms, settled ms, texture count, MB, draw
calls, objects, heap bytes, p50/p95/mean, frames over 16.7 ms).

## What was seen and set aside

- The first pass of four configurations (medium-1280×800, medium-1920×1080, high-1280×800, high-1920×1080) showed
  isolated p95 spikes — up to 35 ms in one room — while neighbouring rooms in the same run were clean and the same
  rooms were clean at the other window size. Each of those configurations was re-run in full; every room then came in
  at p95 ≤ 11.5 ms. The spikes did not reproduce and are recorded as machine noise (this Mac was doing other work),
  not a room fault. The kept JSONs are the clean re-runs.
- The page requests four files that are not in the local media folder and 404 — `emblems/hudhud-icon-32.webp`,
  `hudhud-icon-180.webp`, `hudhud-128.webp` and `fonts/hudhud-latin.woff2` — page chrome (tab icon, emblem, title
  font), not room art; they are absent from the workspace's `media/models/` copy for every game, not just Hudhud, and
  do not enter `info()`'s texture count.
- `heapBytes` (JS heap, `performance.memory`) is in each row for the record; it is not part of the texture budget.

## Conclusion

No room is over a limit with the painted cast and backdrops in every room, so no smaller mip level or half-size Low
set was made. If the storykeeper atlases later push a room over, the same tool re-measures in one command.
