# DIVE media pack

The local, licence-verified media for DIVE's underwater world: photographic PBR ground and rock materials, scanned rocks and real coral skeletons. Everything in it is CC0 and comes from two sources. The pack is **never committed**: it lives under `gaming/media/dive/` (git-ignored), and reaches DIVE's host (`dive.islam.museum`) only through the founder's own media upload. What is in git is this folder: the scripts, `sources.json` (where each asset came from, its licence evidence and the checksum of every original) and `manifest.json` (every pack file with size and SHA-256).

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
- Coral orientation is chosen by eye from preview renders and stored per specimen in `sources.json` (`up`, degrees, Blender XYZ euler; `up_confidence`). Where a specimen leans on the scanner's table the six axis views are not enough: `stand.py` measures the rotation from the raw scan (the flattest large face, a cut or broken base, set on the ground; or the thinnest way upright for a coral that lies free), and the result is judged in DIVE's test room (`games/dive/tools/room.ts`) before it is kept. Five were re-stood this way on 9 December 2026: *Porites evermanni*, *Favia matthaii*, *Acropora tutuilensis*, *Fungia crassa* (measured) and *Madracis auretenra* (turned over, by eye). Scans of a display mount (`strip_mount`) have the mount removed by texture darkness and flat-face detection; scans not in metres carry `unit_scale`.

Total size and counts: `manifest.json` (`total_bytes`, `counts`).

## Flagship and fallback

DIVE runs with or without this pack. With it (`Media.flagship` true) the ground, the rock and 26 of the corals are photographs and scans: this is the experience DIVE is meant to give, and every picture in `docs/gaming/evidence/dive/` was made with it.

Without it the page does not fail, and it is a far poorer place. Tried on 8 December 2026 with `?media=off`: the sea, its light and the court are drawn, on bare pale sand; **the reef is not built at all** (no rock, no coral, no sea grass, no passage). The fallback is there so that a page never breaks; it is not what DIVE is judged by, and a release without the pack would show a visitor an empty sea. A reef of grown shapes for the fallback is owed. The capture tool's `report.json` records which of the two a picture was made with (`media.flagship`, `reef.built`).

## Carrying the pack to DIVE's host (the founder's steps; nothing here is done)

No agent uploads media or starts a workflow (`AGENTS.md`, the hard block of 28 November 2026). The pack is ready on the machine that made it; these are the steps, in order, for the founder. The whole release path is in `docs/gaming/dive/release-and-deploy.md`.

**What goes:** the 343 files of `manifest.json` (340 media files, the pack's index `models/_info.json`, and the two pictures of the landing page's banner under `front/`), 168.2 MB, each with its size and SHA-256 recorded. One file is one write to the bucket: 343 writes for each environment, once. Nothing changes after that unless an asset is rebuilt or the banner's picture is retaken.

**How it travels.** DIVE has a media workflow of its own, **Upload DIVE's media** (`.github/workflows/dive-media.yml`), and a publisher of its own (`workers/dive/publish.mjs`, action `media`). It is not a kind of the games' media: the files go under `dive/media/<path>` in the bucket and DIVE's host serves them at `/media/<path>`. The publisher uploads only the files this manifest names, refuses a file that is not byte for byte what the manifest records, leaves an identical file alone, refuses a different one unless its exact path is named in `replace`, deletes nothing, and reads each file back.

1. On this machine, from `gaming/`: `python3 -I art/dive/fetch.py` (the originals still match `sources.json`), then `python3 -I art/dive/manifest.py --check` (the pack still matches `manifest.json`), then `python3 -I art/dive/stage.py <an empty folder outside the repository>` (343 files under their flat names, `/` written as `__`, each checked again).
2. Attach the staged files to a draft release of their own: `gh release create dive-media --draft --title "DIVE media (transport only)" --notes "Not a release of anything." <the folder>/*`. A draft release is not public. (Later changes: `gh release upload dive-media <file> --clobber`.)
3. Start **Upload DIVE's media** by hand from the Actions tab: environment `uat`, action `check`; read what it says it would upload; then action `upload`. Then the same for `production`.

The release build asks for the pack beside the page on DIVE's own host (`VITE_DIVE_MEDIA=./media/`, set by `games/dive/tools/build.ts`); a release holds no media, and its check refuses one that does.

## The banner's picture

`front/banner-1600.webp` and `front/banner-2560.webp` are what the museum's landing page shows in its "Dive in" banner (`site/src/components/DiveFront.astro`). They are a photograph of DIVE itself, taken by the capture tool at the viewpoint written in `front.py` and cut to the banner's shape by that script; nothing in them is painted or generated. They are in the pack because pictures are never kept on Pages. When the place they show changes: retake the capture, run `front.py`, then `manifest.py`, and upload with `replace` set to both paths.

**Upload before you release.** A page that cannot fetch `models/_info.json` draws the fallback described above: the sea and the court, and no reef.

## What the specimens are

The corals are skeletons from the drawers of the Smithsonian's National Museum of Natural History, scanned and given to the public domain. They were not chosen as the fauna of one reef: Caribbean species (*Acropora cervicornis*, *Diploria labyrinthiformis*, *Meandrina meandrites*, *Agaricia lamarcki*, *Mussa*, *Madracis*, *Millepora alcicornis*) stand in DIVE beside Indo-Pacific ones. Each specimen's scientific name and record are in `sources.json`. Their colours in DIVE are DIVE's own, laid over the scanned form: a skeleton in a drawer is white.

