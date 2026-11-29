#!/usr/bin/env python3
"""Prepares The Golden Age's painted backdrop for the board's sky and horizon.

The paintings are the model's imagining, draft, pending the founder's look; their prompts and checksums are in
/Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl. The skies arrive as 1774x887 equirectangular
panorama PNGs, one a season; the far-land strip arrives as a 2172x724 PNG with real alpha above its hills. Here each
is kept at its painted size and written as webp — small enough to fetch beside the models, alpha kept on the strip.

Output: gaming/media/models/golden-age/sky-<name>-1774x887.webp and far-land-palms-and-fields-2172x724.webp.
Media is not in git; the manifest records the bytes.

Usage, from gaming/:  python3 art/make_ga_backdrop.py
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
ART = pathlib.Path("/Users/ahmedabdelaal/Documents/islam-museum-game-art/golden-age")
OUT = HERE.parent / "media" / "models" / "golden-age"

# The seasons in the order the board's SEASON_LIGHT lists them: spring, summer, autumn, winter.
SKIES = [
    ("spring-clear", "spring-clear-1774x887.png"),
    ("summer-hazy", "summer-hazy-1774x887.png"),
    ("autumn-evening", "autumn-evening-1774x887.png"),
    ("winter-grey", "winter-grey-1774x887.png"),
]
FAR_LAND = ("far-land-palms-and-fields", "far-land-palms-and-fields-2172x724.png")


def main() -> int:
    try:
        from PIL import Image
    except ImportError:
        print("PIL is needed (pip install pillow)", file=sys.stderr)
        return 2
    OUT.mkdir(parents=True, exist_ok=True)
    for name, file in SKIES:
        src = ART / "sky" / file
        if not src.exists():
            print(f"missing: {src}", file=sys.stderr)
            return 2
        im = Image.open(src).convert("RGB")
        if im.size != (1774, 887):
            print(f"{file}: expected 1774x887, got {im.size}", file=sys.stderr)
            return 2
        out = OUT / f"sky-{name}-1774x887.webp"
        im.save(out, "WEBP", quality=85, method=6)
        print(f"{out.name}: {out.stat().st_size} bytes")
    name, file = FAR_LAND
    src = ART / "terrain" / file
    if not src.exists():
        print(f"missing: {src}", file=sys.stderr)
        return 2
    im = Image.open(src)
    if im.size != (2172, 724) or "A" not in im.getbands():
        print(f"{file}: expected 2172x724 with alpha, got {im.size} {im.getbands()}", file=sys.stderr)
        return 2
    out = OUT / f"{name}-2172x724.webp"
    im.save(out, "WEBP", quality=90, method=6)
    print(f"{out.name}: {out.stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
