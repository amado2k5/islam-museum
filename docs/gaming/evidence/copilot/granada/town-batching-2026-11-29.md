# Granada C3 performance correction — 29 November 2026

All six performance samples pass against the unchanged baseline. Final tested runtime: `099f81b6c068ad5b35e2c6392f97a418747c2407`, including the N3 farm/industry kit from PR #8521. C3 PR: #8522.

## Change

The renderer submitted each town piece/material separately in every distance cell. Compatible static surfaces now share material/cell submissions, retaining every triangle, transform, house tint, vertex colour, UV, shadow and LOD pairing. Transparent surfaces keep independent sorting; building lots and N3’s two animated river wheels remain independent. Source models and art are unchanged by C3.

The controlled pre-N3 profile reduced 443 visible town submissions to 106 and retained all 372,680 town triangles. N3 was merged before final validation; the combined release has 109 visible distance meshes in the far-camera check. N3’s refreshed castle LOD JSON differed only in formatting (parsed content identical), and its binary was identical; the isolated copy was synchronized.

## Final six-pair performance check

Visible Chrome, one context at a time, seed 7, 60 seconds fast play per pair after loading. No model-load failures. The fixed 15% growth guard and baseline remain unchanged.

| Viewport | Preset | Baseline calls | Measured calls | Calls vs baseline | Triangles vs baseline | p95 ms |
|---|---|---:|---:|---:|---:|---:|
| 1280×800 | low | 480 | 370 | -22.92% | 11.51% | 9.2 |
| 1280×800 | medium | 496 | 386 | -22.18% | 9.46% | 9.3 |
| 1280×800 | high | 849 | 628 | -26.03% | 6.23% | 9 |
| 1920×1080 | low | 480 | 370 | -22.92% | 11.51% | 9 |
| 1920×1080 | medium | 496 | 386 | -22.18% | 9.46% | 9 |
| 1920×1080 | high | 849 | 628 | -26.03% | 6.23% | 9.1 |

Baseline SHA-256: `332450b6fea52e78c68e834bab05548316dc56d08004389c3964db7bd1821016`. Detailed results: `perf-2026-11-29.json` and `.md`. The original failed N2 measurements are preserved as `perf-2026-11-29-before-batching.*`; the passing batched N2 measurements before N3 landed are `perf-2026-11-29-batched-pre-n3.*`.

## Geometry, camera and animation checks

Five invariant tests pass: transformed vertices/triangle counts/tints/shadows, paired distance units, transparency and resource ownership, singleton surfaces whose counterparts were combined, and multiple placements/UVs. The browser check targets an actual town cell, moves away, and returns: 9 full-detail meshes visible near, 0 far, and 9 again; 109 distance meshes visible far. It checks every unit for missing, partial or overlapping distance levels. Both N3 river wheels rotate independently. No model or page errors. Evidence: `town-batches-2026-11-29.json`. Screenshots are outside git in the campaign’s `output/art-and-checks-validation/c3-town-n3-views/`.

## Frame time and memory tradeoff

The first batched N2 six-pair run had variable p95 timings (17.1–45.7 ms), retained in the pre-N3 archive. A matched A/B/B/A check of the N2 code before and after batching used identical media, 1920×1080 Medium, seed 7, five seconds warmup and 30 seconds fast play per sample. All four p95 values were 9.1 ms, with no frames over 33.3 ms; no frame-time slowdown was reproduced. Evidence: `frame-comparison-2026-11-29.json`. The final N3-integrated six-pair run records p95 9.0–9.3 ms.

Reported JS heap in the matched Medium comparison rises from 190.8–191.0 MB to 316.3–337.1 MB. The final N3 samples range from 244.8–344.4 MB across presets. Batching stores transformed vertices, trading memory for fewer submissions; material/cell bounds also submit some offscreen triangles previously culled individually. Final triangle growth stays below 12% against the fixed baseline. These local measurements do not qualify minimum hardware.

## Gap inventory and required gates

The final gap check finds 12/21 north-star elements (57.1%), including all six requested selectors. Visibility and match count remain separate from structural presence; the field popover is hidden and the top bar has eight icon matches. Evidence: `gaps-2026-11-29.json` and `.md`.

All five gates pass on the N3-integrated revision: 84 test files / 2,153 gaming tests, typecheck, seven-language strings, release build and 41 Worker tests. No baseline, source-media, release-status or deployment change.
