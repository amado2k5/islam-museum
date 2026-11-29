# Granada performance

Date: 2026-11-29 (America/Toronto). Release commit: d4fb10be140051cbfd60f6ee634c50e7b90bfe7c.
Visible Chrome, one context at a time. Six preset/size pairs, seed 7. Each sample covers 60 seconds at fast speed after 3D and the town model load. Startup counters and stage debug data are saved separately in JSON. Baseline unchanged.

| Viewport | Preset | Draw calls | Triangles | Textures | Geometries | Heap MB | p50 ms | p95 ms | p99 ms | >33 ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1280x800 | low | 463 | 2358379 | 74 | 274 | 119.7 | 8.3 | 8.9 | 9.2 | 0 |
| 1280x800 | medium | 479 | 2687818 | 85 | 274 | 202.6 | 8.3 | 9.1 | 9.3 | 0 |
| 1280x800 | high | 728 | 5307278 | 89 | 274 | 211.8 | 8.3 | 9 | 9.3 | 0 |
| 1920x1080 | low | 463 | 2358379 | 74 | 274 | 114.7 | 8.3 | 9.1 | 9.3 | 0 |
| 1920x1080 | medium | 479 | 2687818 | 85 | 274 | 213.4 | 8.3 | 9.2 | 16.3 | 0 |
| 1920x1080 | high | 728 | 5307278 | 89 | 274 | 227.1 | 8.3 | 9.2 | 16.3 | 0 |

## Baseline comparison

| Pair | Metric | Baseline | Measured | Change |
|---|---|---:|---:|---:|
| 1280x800/low | drawCalls | 480 | 463 | -3.54% |
| 1280x800/low | triangles | 1529973 | 2358379 | 54.15% — FOR DEVIN |
| 1280x800/medium | drawCalls | 496 | 479 | -3.43% |
| 1280x800/medium | triangles | 1860758 | 2687818 | 44.45% — FOR DEVIN |
| 1280x800/high | drawCalls | 849 | 728 | -14.25% |
| 1280x800/high | triangles | 4008273 | 5307278 | 32.41% — FOR DEVIN |
| 1920x1080/low | drawCalls | 480 | 463 | -3.54% |
| 1920x1080/low | triangles | 1529973 | 2358379 | 54.15% — FOR DEVIN |
| 1920x1080/medium | drawCalls | 496 | 479 | -3.43% |
| 1920x1080/medium | triangles | 1860758 | 2687818 | 44.45% — FOR DEVIN |
| 1920x1080/high | drawCalls | 849 | 728 | -14.25% |
| 1920x1080/high | triangles | 4008273 | 5307278 | 32.41% — FOR DEVIN |

Performance guard: FAIL (growth above 15%). Baseline preserved for the model/code owner.
