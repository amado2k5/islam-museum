#!/usr/bin/env python3
"""DIVE media pack, step 2: the PBR texture sets (Pillow + numpy).

For every kind=texture asset in sources.json writes into media/dive/tex/:
  <id>_c.webp     base colour (sRGB) x ambient occlusion at 60 % (c * (1 - 0.6 * (1 - ao))), 2048 px, q86
  <id>_n.webp     linear data map: R = normal.x, G = normal.y (OpenGL, as nor_gl), B = roughness; 2048 px, q92, no alpha
  <id>_c.1k.webp, <id>_n.1k.webp   the same at 1024 px
Missing AO: colour as is. Missing roughness: constant 0.85 (printed and recorded in tex/_notes.json).

Also exports `pack_set()` for build_models.py (the same packing for model textures).
Run from gaming/:  python3 -I art/dive/build_textures.py [--only ID,ID]
"""
import json
import pathlib
import sys

import numpy as np
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SRC = ROOT / "media" / "dive" / "_src"
OUT = ROOT / "media" / "dive" / "tex"
AO_STRENGTH = 0.6
DEFAULT_ROUGH = 0.85


def load_rgb(path, size):
    im = Image.open(path).convert("RGB")
    if im.size != (size, size):
        im = im.resize((size, size), Image.LANCZOS)
    return np.asarray(im, dtype=np.float32) / 255.0


def load_gray(path, size, channel=None):
    im = Image.open(path)
    im = im.convert("RGB") if channel is not None else im.convert("L")
    if im.size != (size, size):
        im = im.resize((size, size), Image.LANCZOS)
    a = np.asarray(im, dtype=np.float32) / 255.0
    return a[..., channel] if channel is not None else a


def pack_set(colour, normal, rough, ao, size, out_c, out_n, sizes=(2048, 1024), c_quality=86, n_quality=92, rough_channel=None, ao_channel=None):
    """Write <out_c>/<out_n> pairs. Paths are pathlib stems without suffix; returns the notes (what was missing).
    `colour`, `normal`, `rough`, `ao` are file paths or None; `size` is ignored (sizes lists the outputs)."""
    notes = []
    for px in sizes:
        suffix = "" if px == sizes[0] else ".1k"
        c = load_rgb(colour, px)
        if ao:
            a = load_gray(ao, px, ao_channel)[..., None]
            c = c * (1 - AO_STRENGTH * (1 - a))
        else:
            notes.append("no ambient occlusion map: colour used as is")
        if normal:
            n = load_rgb(normal, px)[..., :2]
        else:
            n = np.full((px, px, 2), 0.5, np.float32)
            notes.append("no normal map: flat")
        if rough:
            r = load_gray(rough, px, rough_channel)[..., None]
        else:
            r = np.full((px, px, 1), DEFAULT_ROUGH, np.float32)
            notes.append(f"no roughness map: constant {DEFAULT_ROUGH}")
        packed = np.concatenate([n, r], axis=-1)
        Image.fromarray((np.clip(c, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB").save(f"{out_c}{suffix}.webp", "WEBP", quality=c_quality, method=6)
        Image.fromarray((np.clip(packed, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB").save(f"{out_n}{suffix}.webp", "WEBP", quality=n_quality, method=6)
    return sorted(set(notes))


def main():
    args = sys.argv[1:]
    only = set(args[args.index("--only") + 1].split(",")) if "--only" in args else None
    doc = json.loads((HERE / "sources.json").read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    notes_path = OUT / "_notes.json"
    notes = json.loads(notes_path.read_text()) if notes_path.exists() else {}
    for a in doc["assets"]:
        if a["kind"] != "texture" or (only and a["id"] not in only):
            continue
        d = SRC / "polyhaven" / a["id"]
        by = {f["role"]: d / f["name"] for f in a["files"] if (d / f["name"]).exists()}
        if "diff" not in by:
            print("SKIP (no diffuse)", a["id"])
            continue
        n = pack_set(by.get("diff"), by.get("nor_gl"), by.get("rough"), by.get("ao"), 2048, OUT / f"{a['id']}_c", OUT / f"{a['id']}_n")
        notes[a["id"]] = n
        print(a["id"], n or "complete")
    notes_path.write_text(json.dumps(notes, indent=1) + "\n")


if __name__ == "__main__":
    main()
