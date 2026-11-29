#!/usr/bin/env python3
"""Converts The Golden Age's twelve painted textures into the webp surfaces the board's materials wear.

The paintings are the model's imagining, draft, pending the founder's look; their prompts and checksums are in
/Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl. Each arrives as a 1254px PNG and leaves as a
webp of the same size under gaming/media/models/golden-age/surface-<name>-1254x1254.webp.

They are kept as separate files rather than packed into one atlas on purpose: an atlas cell can only be selected
through a texture's offset and repeat, and under RepeatWrapping the wrapped coordinate spans the whole atlas — a
cell cannot tile within itself. Separate textures reuse the materials' existing repeat-per-kind path exactly, at
the same VRAM (the pixels are the same either way). The renderer mirrors them at the edges so the repeat has no
seam.

Usage, from gaming/:  python3 art/make_ga_textures.py
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
ART = pathlib.Path("/Users/ahmedabdelaal/Documents/islam-museum-game-art/golden-age/textures")
OUT = HERE.parent / "media" / "models" / "golden-age"

# (source file, surface name) — the names the game asks for.
SURFACES = [
    ("mud-brick-wall-1254x1254.png", "brick"),
    ("lime-plaster-1254x1254.png", "plaster"),
    ("fired-brick-1254x1254.png", "ashlar"),
    ("courtyard-paving-1254x1254.png", "paving"),
    ("packed-earth-lane-1254x1254.png", "earth"),
    ("irrigated-field-strips-1254x1254.png", "field"),
    ("date-palm-grove-floor-1254x1254.png", "grass"),
    ("canal-water-1254x1254.png", "canal-water"),
    ("silted-canal-water-1254x1254.png", "silted-canal-water"),
    ("river-water-1254x1254.png", "river-water"),
    ("turquoise-glazed-tile-1254x1254.png", "turquoise-glaze"),
    ("cobalt-glazed-tile-1254x1254.png", "cobalt-glaze"),
]


def main() -> int:
    try:
        from PIL import Image
    except ImportError:
        print("PIL is needed (pip install pillow)", file=sys.stderr)
        return 2
    OUT.mkdir(parents=True, exist_ok=True)
    for file, name in SURFACES:
        src = ART / file
        if not src.exists():
            print(f"missing: {src}", file=sys.stderr)
            return 2
        im = Image.open(src).convert("RGB")
        if im.size != (1254, 1254):
            print(f"{file}: expected 1254x1254, got {im.size}", file=sys.stderr)
            return 2
        out = OUT / f"surface-{name}-1254x1254.webp"
        im.save(out, "WEBP", quality=90, method=6)
        print(f"{out.name}: {out.stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
