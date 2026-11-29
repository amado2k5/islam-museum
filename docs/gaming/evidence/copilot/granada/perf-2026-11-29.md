# Granada performance

Date: 2026-11-29 (America/Toronto). Release commit: 89cee55bc887c3b8a8c165c590dbe3ec152080ba.
Visible Chrome, one context at a time. Six preset/size pairs, seed 7. Each sample covers 60 seconds at fast speed after 3D and the town model load. Startup counters and stage debug data are saved separately in JSON. Baseline unchanged.

| Viewport | Preset | Draw calls | Triangles | Textures | Geometries | Heap MB | p50 ms | p95 ms | p99 ms | >33 ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1280x800 | low | 352 | 1679805 | 76 | 258 | 236.4 | 8.4 | 17.1 | 19.6 | 5 |
| 1280x800 | medium | 368 | 2010590 | 87 | 258 | 332.4 | 17.4 | 35.3 | 44.1 | 251 |
| 1280x800 | high | 603 | 4225435 | 91 | 258 | 342.6 | 19.1 | 45.7 | 54.8 | 726 |
| 1920x1080 | low | 352 | 1679805 | 76 | 258 | 259.3 | 8.9 | 27.2 | 38.6 | 104 |
| 1920x1080 | medium | 368 | 2010590 | 87 | 258 | 322.8 | 24.8 | 42.1 | 52.3 | 545 |
| 1920x1080 | high | 603 | 4225435 | 91 | 258 | 325.5 | 8.9 | 25.1 | 50.8 | 137 |

## Baseline comparison

| Pair | Metric | Baseline | Measured | Change |
|---|---|---:|---:|---:|
| 1280x800/low | drawCalls | 480 | 352 | -26.67% — FOR DEVIN |
| 1280x800/low | triangles | 1529973 | 1679805 | 9.79% |
| 1280x800/medium | drawCalls | 496 | 368 | -25.81% — FOR DEVIN |
| 1280x800/medium | triangles | 1860758 | 2010590 | 8.05% |
| 1280x800/high | drawCalls | 849 | 603 | -28.98% — FOR DEVIN |
| 1280x800/high | triangles | 4008273 | 4225435 | 5.42% |
| 1920x1080/low | drawCalls | 480 | 352 | -26.67% — FOR DEVIN |
| 1920x1080/low | triangles | 1529973 | 1679805 | 9.79% |
| 1920x1080/medium | drawCalls | 496 | 368 | -25.81% — FOR DEVIN |
| 1920x1080/medium | triangles | 1860758 | 2010590 | 8.05% |
| 1920x1080/high | drawCalls | 849 | 603 | -28.98% — FOR DEVIN |
| 1920x1080/high | triangles | 4008273 | 4225435 | 5.42% |

Performance guard: PASS (no growth above 15%).
