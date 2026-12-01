# Golden Age — art performance, GA4 (30 November 2026)

Measured on the release build (`npm run build:release:media` at commit `2df682f`, models base
`../media/models/`) served by the
local games host (`tools/local-host.ts`), never UAT or production. Machine: the developer's Mac, 16 cores,
Apple Metal-3 GPU, 32 GB, Chrome 158, `devicePixelRatio` 1, windowed at the sizes named. It is not one of the
minimum machines; the numbers are evidence for this machine only.

The game ships two graphics tiers — `q=low` and `q=high`; there is no medium setting, so "Medium" in the
budget is read against `q=high`, the heavier tier (conservative). Frame times come from `tools/measure.ts`
(`?counters=1`), 30 s windows at seed 3 after the page's counters start; heap is Chromium's
`performance.memory.usedJSHeapSize` (JavaScript heap only — texture bytes are not separable, so the texture
count the renderer holds is recorded instead).

## Frame times and memory

| Quality | Viewport | p50 ms | p95 ms | p99 ms | max ms | frames | heap MB |
|---|---|---|---|---|---|---|---|
| high | 1920×1080 | 8.3 | 9.0 | 9.3 | 341.7 | 3,748 | 70.2 |
| high | 1280×800 | 8.3 | 9.0 | 9.3 | 340.8 | 3,748 | 70.1 |
| low | 1920×1080 | 8.3 | 8.9 | 9.3 | 983.9 | 3,714 | 63.5 |
| low | 1280×800 | 8.3 | 9.0 | 9.3 | 325.0 | 3,746 | 63.5 |

Against the budget: p95 is at or under 16.7 ms at the heavier tier (9.0 ms), heap is under 250 MB at the
heavier tier (70.2 MB) and under 200 MB at Low (63.5 MB). All pass on this machine.

The `max` outliers (325–984 ms) are single stalls during the window — the models and the district's first
commits arriving — not the steady frame; p99 stays at 9.3 ms.

## Time to first frame

`tools/golden-age-first-frame.ts`, three cold loads each, release host:

| Quality | First rAF (ms) | `__GA__.ready` (ms) |
|---|---|---|
| high | 3–4 | 299–383 |
| low | 2–25 | 307–402 |

The first figure is the document's own first animation frame (an init script marks it); the second is the
game hook's ready, after the renderer and the first commit. The authored models keep arriving after ready —
they are media, fetched one file at a time, and the made district stands until they do.

## Soak

`tools/golden-age-soak.ts`, 15 minutes on the release host at `q=high`, 1920×1080, the balanced policy
playing a season about every twenty seconds so plots are built and rebuilt throughout. Samples every 30 s:
draw calls, triangles, geometries and textures held, heap, listeners, model failures. Report:
`golden-age-soak.json` beside this file.

The balanced policy won the chapter at season 24, about 7.5 minutes in, and the board then rendered unchanged
for the rest of the run — the steady state. Through the building phase draw calls rose 315 → 395 with the
district's growth and triangles 1.82 M → 2.19 M; once play stopped, every renderer count held dead flat:
379 draw calls, 2,187,228 triangles, 131 geometries, 66 textures for the final fifteen samples. Heap oscillated
between 120 and 145 MB with the browser's own collections and did not trend upward; listeners held at 26.
`modelFailures: []`, no page errors. Nothing leaks: the merged-static rebuild disposes what it replaces.

## What the art added

- `golden-age/mosque` + `mosque-lod1` (GA1): the Friday mosque, 6,216 + 1,182 triangles.
- `golden-age/district` (GA2): the plain buildings as a 23-piece kit, 9,928 triangles, merged per material —
  no draw call of its own.
- `golden-age/people` (GA3): 32 skinned figures with walk and work loops, 14,509 triangles; at seed 3 the
  board stands 13 district figures and 21 at prayer in the mosque court (`info().kitFigures` = 34).

Read-back on the release host (`tools/golden-age-models-check.ts`): `modelFailures: []`, 315 draw calls,
1,820,774 triangles at the overview pose.

## Ready for the founder to deploy

New `games-media` files under `gaming/media/models/golden-age/` (sha256 of each file as built):

| File | Bytes | sha256 |
|---|---|---|
| mosque.gltf | 12,797 | 3a26276d68ef5fe19fc5ed8c75611fc0adf5032290e916104add09fa0765199a |
| mosque.bin | 431,720 | 920add7980001ba7ec91fe10fd56ba8753e508da45a3d5a857bd37a5c2e4d8ee |
| mosque-lod1.gltf | 9,209 | 398d3f9c8112b2281067fa52024924ea6a2346c32e484516df297002edfb50aa |
| mosque-lod1.bin | 81,780 | e7d64fdc1be60c2608738b543d669e290745fe7dca42f0b2c3ebb6cbfbe25769 |
| district.gltf | 116,414 | eaff0a6332106063d7dac142403805b4d7080cf2aaaec059b2d3f81b6e8f526b |
| district.bin | 650,488 | ff4809aa7ca5c2959556140102e0314f429a1fe7f361a9680303129d9693be36 |
| people.gltf | 655,422 | cd89f51e240429fde464c2e266f57ab50575be4574093d2b1658ef99fa660d64 |
| people.bin | 1,283,724 | 3d9fb35e8314df17ebb09ed78a6958dc593076b84c80f404fefe6cf8180925c3 |
| people.kit.json | 3,093 | df26adeff467fc537001449ac6d23a03046530ecea14b732914d681fe0587361 |

`people.kit.json` is the manifest's record of the figures' clips and rig names; the game reads only the
`.gltf`/`.bin` pair, but the file travels with them so a rebuild of the manifest on another machine
reproduces the same entry.

## The slow machine

The same release (`624dc78`, models base `../media/models/`, local host) in real Chrome with the CPU
throttled 4× through CDP `Emulation.setCPUThrottlingRate` — `tools/measure.ts` gained a `CPU_THROTTLE`
environment switch for this. 1280×800, 30 s windows, seed 3. This approximates a slow machine; it is still
this Mac, not a minimum machine.

| Quality | p50 ms | p95 ms | p99 ms | max ms | frames | heap MB | budget |
|---|---|---|---|---|---|---|---|
| low | 8.3 | 9.2 | 9.4 | 1,408.9 | 3,713 | 63.6 | p95 ≤ 16.7 — **pass** |
| high (the Medium stand-in) | 8.5–8.8 | 17.2–17.3 | 17.6 | ~1,467 | ~2,700–2,900 | 67.3–68.0 | p95 ≤ 16.7 — **miss by ~0.6 ms** |

Two runs of the high tier agree (17.2 and 17.3 ms p95; 439 and 513 frames over 16.7 ms). Heap stays far
under budget at both tiers. The misses are periodic hitches — p50 stays at 8.5–8.8 ms — not a uniformly
slow frame; the renderer reports 315 draw calls / 1.82 M triangles / `cpuRenderMs` ≈ 9.7 under throttle.

Against the budget: Low passes everywhere. At the heavier tier the p95 misses 16.7 ms by about 3% on a
4×-throttled CPU. The authored art is not the obvious cause — the district kit is merged static geometry
(9,928 triangles, no draw calls of its own) and the people kit is 14.5 k triangles of small skinned
figures against a 1.8 M-triangle procedural scene; the frame production under CPU throttle belongs to
the renderer and the sim, not to these files. **FOR CLAUDE:** on a 4× CPU at 1280×800 the Golden Age's
high tier holds p95 ≈ 17.2–17.3 ms (budget 16.7) with p50 ≈ 8.6 ms — worth a look at what hitches
periodically (model arrivals? district rebuilds? skinning 34 figures?) before the minimum-machine gate
is set. Raw reports: `art-perf/throttled-4x-*.json` beside this file.
