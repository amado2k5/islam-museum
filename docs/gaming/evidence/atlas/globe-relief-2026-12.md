# Atlas globe: Natural Earth relief and rivers, 1 December 2026

**What changed.** The lit sphere (`games/atlas/src/ui/globe3d.ts`) no longer paints its land as one flat tan
fill. Where the games' media serves `atlas/globe/`, it draws the Natural Earth pictures instead: shaded-relief
colours desaturated under the game's own sea, and the 1:50m rivers and lakes on transparency, at 4096×2048 —
or 2048×1024 on a device the page reports under 8 GB of memory, the same split the painted map already made
(8,192/4,096). The graticule and the coast are drawn over the picture exactly as they were over the paint, and
the roughness map is unchanged. Where the pictures are not served — a host without the media, or a request
that fails — the sphere paints its map as before; nothing about the game depends on them.

**The pictures** are made by `gaming/art/make_atlas_globe.py` from public-domain Natural Earth data
(`NE2_50M_LC_SR_W`, `ne_50m_land`, `ne_50m_rivers_lake_centerlines`, `ne_50m_lakes`); downloads, licences and
the archive checksums are in `gaming/art/sources.json`, and the outputs are recorded in `gaming/art/manifest.json`
as `atlas/globe`:

| file | bytes | sha256 |
| --- | ---: | --- |
| `atlas/globe/colour-4096x2048.webp` | 704,314 | `81ed44baa8e94845f3c44a5f787f617e9dd405d5bc37123547c255599446c110` |
| `atlas/globe/rivers-4096x2048.webp` | 124,746 | `f3d45bea926bbbca61a3b84b9f988740ea1dd064fb1ec19bfeaeb3625e4919af` |
| `atlas/globe/colour-2048x1024.webp` | 223,016 | `52f748f1f971d30a5ec323de22cf26f77f16cfd8c77564695403c72e700cd123` |
| `atlas/globe/rivers-2048x1024.webp` | 53,734 | `e99778039a831f5af14131a226d38e919445c396458e8917690d67a730c53bbf` |

The four files are staged in the draft `games-media` release as `atlas__globe__colour-4096x2048.webp`,
`atlas__globe__rivers-4096x2048.webp`, `atlas__globe__colour-2048x1024.webp` and
`atlas__globe__rivers-2048x1024.webp`, for the founder's models upload; the `games-media` workflow checks them
byte for byte against the manifest.

## Checks run

All on this machine against the local host (`tools/local-host.ts` over `dist/release`, built with
`--models-base ../media/models/`), in a visible Chrome window. `tools/atlas-globe-check.ts` (new) opens the
daily game, waits for the sphere, keeps a still, then turns the globe with the pointer for six seconds while
sampling `requestAnimationFrame` deltas. "painted" aborts the `atlas/globe/*.webp` requests, which is the
globe as it was before the pictures; "textured" lets them through. The raw results are the
`atlas-globe-*.json` files here.

| viewport | map | frames | p50 ms | p95 ms | max ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 1280×800 | painted 8192 | 721 | 8.3 | 9.1 | 9.4 |
| 1280×800 | textured 4096 | 721 | 8.3 | 9.1 | 9.4 |
| 1280×800 | textured 2048 (4 GB reported) | 721 | 8.3 | 8.7 | 9.3 |
| 1920×1080 | painted 8192 | 721 | 8.3 | 9.1 | 9.4 |
| 1920×1080 | textured 4096 | 721 | 8.3 | 8.9 | 9.3 |

The budget was p95 ≤ 16.7 ms: the sphere is unchanged within noise, and the 4,096-across picture is if anything
lighter than the 8,192-across canvas it replaces. Texture memory at high detail is about 56 MB decoded with
mipmaps (colours 4096×2048 and roughness 2048×1024, both RGBA) against the painted map's roughly 90 MB; at low
detail about 22 MB — inside the 150 MB the brief allows. `data-globe-engine` on the page reads
`three r187 webgpu, map 4096` (or `map 2048`/`map 8192` for the other paths).

**Looks.** The stills are `painted-*.webp` and `textured-*.webp`. Checked by eye and by pixel comparison: the
coast silhouette is the same picture in both (land-mask IoU 0.989), the graticule and coast line are where they
were, the sea keeps its gradient, and the land now carries relief, deserts, forests, ice and the rivers — the
Nile, the Amazon, the Ganges and the rest of the 1:50m set are drawn. No console errors in any run.
