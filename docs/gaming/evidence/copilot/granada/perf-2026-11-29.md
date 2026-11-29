# Granada performance

Date: 2026-11-29 (America/Toronto). Release commit: d3335dbf89544e9e7f3986b76b2eb73bba15b75d.
Visible Chrome, one context at a time. Six preset/size pairs, seed 7. Each sample covers 60 seconds at fast speed after 3D and the town model load. Startup counters and stage debug data are saved separately in JSON. Baseline unchanged.

| Viewport | Preset | Draw calls | Triangles | Textures | Geometries | Heap MB | p50 ms | p95 ms | p99 ms | >33 ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1280x800 | low | 727 | 1604679 | 76 | 259 | 111.2 | 8.3 | 9 | 9.3 | 1 |
| 1280x800 | medium | 743 | 1935464 | 87 | 259 | 188.2 | 8.3 | 8.9 | 9.3 | 1 |
| 1280x800 | high | 1315 | 4150309 | 91 | 259 | 211.8 | 8.3 | 9 | 16.5 | 3 |
| 1920x1080 | low | 727 | 1604679 | 76 | 259 | 119.8 | 8.3 | 8.9 | 9.2 | 1 |
| 1920x1080 | medium | 743 | 1935464 | 87 | 259 | 205.1 | 8.3 | 9 | 9.3 | 1 |
| 1920x1080 | high | 1315 | 4150309 | 91 | 259 | 195.3 | 8.3 | 9.4 | 16.8 | 2 |

## Baseline comparison

| Pair | Metric | Baseline | Measured | Change |
|---|---|---:|---:|---:|
| 1280x800/low | drawCalls | 480 | 727 | 51.46% — FOR DEVIN |
| 1280x800/low | triangles | 1529973 | 1604679 | 4.88% |
| 1280x800/medium | drawCalls | 496 | 743 | 49.80% — FOR DEVIN |
| 1280x800/medium | triangles | 1860758 | 1935464 | 4.01% |
| 1280x800/high | drawCalls | 849 | 1315 | 54.89% — FOR DEVIN |
| 1280x800/high | triangles | 4008273 | 4150309 | 3.54% |
| 1920x1080/low | drawCalls | 480 | 727 | 51.46% — FOR DEVIN |
| 1920x1080/low | triangles | 1529973 | 1604679 | 4.88% |
| 1920x1080/medium | drawCalls | 496 | 743 | 49.80% — FOR DEVIN |
| 1920x1080/medium | triangles | 1860758 | 1935464 | 4.01% |
| 1920x1080/high | drawCalls | 849 | 1315 | 54.89% — FOR DEVIN |
| 1920x1080/high | triangles | 4008273 | 4150309 | 3.54% |

Performance guard: FAIL (growth above 15%). Baseline preserved for the model/code owner.
