# DIVE media pack

The local, licence-verified media for DIVE's underwater world: photographic PBR ground and rock materials, scanned rocks and real coral skeletons. Everything in it is CC0 and comes from two sources. The pack is **never committed**: it lives under `gaming/media/dive/` (git-ignored), and reaches the games host only through the founder's own media upload. What is in git is this folder: the scripts, `sources.json` (where each asset came from, its licence evidence and the checksum of every original) and `manifest.json` (every pack file with size and SHA-256).

## Sources and how each licence is verified

| Source | Assets | Licence check |
|---|---|---|
| [Poly Haven](https://polyhaven.com/license) (`api.polyhaven.com`, `dl.polyhaven.org`) | 20 ground, rock, wall and plaster textures; 14 scanned rock models | All Poly Haven assets are CC0. `fetch.py --record` reads the licence page and the asset's `/info` (authors), downloads the 2k files listed by `/files`, and confirms each file's md5 against the file tree. |
| [Smithsonian 3D](https://3d.si.edu) (`3d-api.si.edu`, `api.si.edu`), NMNH Invertebrate Zoology | 27 coral skeleton scans (Heliopora coerulea is pending, see below), the `Low` glb of each (150k triangles, 1024 textures) | Per specimen, the Open Access API (`api.si.edu/openaccess/api/v1.0/search`) must return a record whose title is the species and whose `3d_voyager` media entry points at this very 3D package with `usage.access == "CC0"` and `metadata_usage.access == "CC0"`. The record id, unit code, record link, USNM number and the values read are stored in `sources.json` (`licence_evidence`). A specimen whose check has not passed is not built and not used. |

The Smithsonian's `DEMO_KEY` allows about 10 requests an hour, so `fetch.py` searches its cache first, then makes one batched query, then one per genus, and leaves an item `pending` on HTTP 429 rather than assuming anything. Rerun `--record` later to finish.

Only these hosts are contacted, with the User-Agent `dive-dev-client`.

## Rebuild (run from `gaming/`)

```
python3 -I art/dive/fetch.py --record          # download originals, check licences, write sizes + SHA-256 into sources.json
python3 -I art/dive/fetch.py                   # verify the originals against sources.json (exit 1 on any mismatch)
python3 -I art/dive/build_textures.py          # media/dive/tex/
python3 -I art/dive/build_models.py            # media/dive/models/{rock,coral}/   (needs /opt/homebrew/bin/blender)
python3 -I art/dive/manifest.py                # art/dive/manifest.json
```

`fetch.py --init --si-cache FILE` regenerates the asset list in `sources.json` from the two APIs (it keeps `up`, `growth_form`, `unit_scale`, `strip_mount` and recorded hashes). Previews for a person to judge, written to `media/dive/_preview/` (never in git): `preview_render.py` (Blender, Workbench) and `sheets.py` (Pillow contact sheets).

## Layout

```
media/dive/_src/<source>/<id>/    originals (Poly Haven 2k jpg maps / gltf+bin; Smithsonian low glb)
media/dive/tex/<id>_c.webp        base colour (sRGB) x ambient occlusion at 60 %, 2048 px, WebP q86; <id>_c.1k.webp at 1024
media/dive/tex/<id>_n.webp        data map, 2048 px, WebP q92, no alpha; <id>_n.1k.webp at 1024
media/dive/models/rock/<slug>.lod{0,1,2}.glb   + <slug>_c.webp, <slug>_n.webp (2048) and the .1k pair
media/dive/models/coral/<slug>.lod{0,1,2}.glb  + <slug>_c.webp, <slug>_n.webp (1024)
media/dive/models/_info.json      triangles per LOD, bounding box, height, missing maps (read by manifest.py)
```

### Texture packing

- `_c`: colour sRGB, with `c * (1 - 0.6 * (1 - ao))` baked in (no separate AO map is shipped). A set without AO uses colour as is.
- `_n`: **linear data**. R = normal X, G = normal Y, both OpenGL convention (as `nor_gl`; Z is rebuilt in the shader as `sqrt(1 - x^2 - y^2)`), B = roughness (constant 0.85 when a set has none; `tex/_notes.json` lists any such case). Load it as non-colour data.
- Models: plain `.glb`, metres, Y up, origin at the centre of the base (lowest point at y = 0), attributes POSITION, NORMAL, TEXCOORD_0 only, no materials, no Draco, no embedded textures. Smooth weighted normals recomputed after Decimate (collapse). Triangle targets: corals 30,000 / 6,000 / 1,000 / 180 (lod3, for colonies a few pixels tall), rocks 40,000 / 8,000 / 1,200 (a source with fewer keeps what it has; some thin or open surfaces make Decimate stop short, see `manifest.json` for the real counts).
- Coral orientation is chosen by eye from preview renders and stored per specimen in `sources.json` (`up`, degrees, Blender XYZ euler; `up_confidence`). Scans of a display mount (`strip_mount`) have the mount removed by texture darkness and flat-face detection; scans not in metres carry `unit_scale`.

Total size and counts: `manifest.json` (`total_bytes`, `counts`).
