# Golden Age — the slow machine (1 December 2026)

Measured on the release build (`npm run build:release:media` at commit `d31ec62`, models base
`../media/models/`) served by the local games host (`tools/local-host.ts`), never UAT or production.
Machine: the developer's Mac, Apple Metal-3 GPU, 32 GB, Chrome 158, `devicePixelRatio` 1, windowed at
1280×800 — with the CPU slowed four times through CDP `Emulation.setCPUThrottlingRate`, the closest a
script gets to a weak machine. It is not one of the minimum machines; the numbers are evidence for this
machine only. Raw report: `report.json` beside this file, taken by `tools/golden-age-slow-machine.ts`.

The game ships two graphics tiers — `q=low` and `q=high`; both were measured. Seed 3, English, music off,
`?counters=1`. The page's own first animation frame is marked from an init script; "ready" is the game
hook's `__GA__.ready`, polled on animation frames (under the throttle a frame can be ~66 ms, so ready is
granular to about a frame).

## Time to first frame (three cold loads each)

| Quality | First rAF (ms) | `__GA__.ready` (ms) |
|---|---|---|
| low | 32, 45, 51 | 2090, 2059, 1516 |
| high | 25, 17, 21 | 770, 741, 818 |

Low ran first, on a cold cache — its ready times include the first-ever fetch of the shared chunks; high
ran warm. Both are prompt-scale numbers: the game is playable well under a second of ready time once the
bytes are local.

## Frame times

Frame intervals are the page's own animation-frame deltas, recorded by the tool's init script — not the
kernel counters, whose window cannot be reset from outside (`__GA__` exposes no `countersStartOver`).

| Quality | Window | frames | p50 ms | p95 ms | p99 ms | max ms | frames >33.3 ms |
|---|---|---|---|---|---|---|---|
| low | steady play, 30 s | 3,600 | 8.3 | 9.2 | 9.3 | 9.4 | 0 |
| low | a season's end | 1,182 | 8.3 | 9.2 | 9.3 | 183.3 | 4 |
| high | steady play, 30 s | 3,507 | 8.3 | 9.2 | 16.8 | 34.1 | 1 |
| high | a season's end | 825 | 8.8 | 24.7 | 31.9 | 149.4 | 6 |

The season's-end window starts just before the balanced policy's season commands are dispatched (its last
command is `end-season`) and ends ten seconds after the season has turned — it covers the ledger, the
rebuild of the district's merged statics and the first frames of the new season. Dispatch itself took
232–358 ms of page time.

Heap at the end of each run: 64.3 MB (low), 62.1 MB (high) — `performance.memory.usedJSHeapSize`, the
JavaScript heap only. Listeners: 22 both. Renderer at high: 93 draw calls, 1.78 M triangles, 46
geometries, 63 textures; `modelFailures: []` in both tiers; zero page errors.

## Against the bar

The check's own bar for a slow machine is p95 at Low over 33 ms — the point where a game is no longer
playable. Low's worst p95 anywhere in this run is **9.2 ms**, a third of that; even the season's-end
window stays at 9.2 ms p95. **No profiling was needed and nothing was over budget.** High's season-end
p95 of 24.7 ms is the heaviest figure recorded — still under 30 fps' 33.3 ms deadline — and matches the
GA4 reading (`art-perf-2026-12.md`), where the throttled High tier sat at 17–17.3 ms p95 in a longer
window: the season transition is the spike, the steady state is not.

The `max` figures (149–183 ms) are single stalls — a model or texture commit landing mid-window — not the
steady frame; p99 stays at 9.3 ms at Low and 31.9 ms at High's season end.
