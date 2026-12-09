"""The picture of the "Dive in" banner on the museum's landing page (site/src/components/DiveFront.astro).

It is a real view of DIVE: a capture of the running page made by games/dive/tools/shot.ts, cut to the banner's shape
and written in two widths into the media pack, under front/. Nothing is painted, composited or generated: what the
banner shows is what a visitor finds. The landing page asks DIVE's own host for it (/media/front/banner-1600.webp and
banner-2560.webp) and shows its own drawn sea until the file is there.

    npx tsx --tsconfig tsconfig.json games/dive/tools/shot.ts <dir> --only banner \
        --pose "banner=5.0,-10.5,359.2,329,0" --q ultra --w 2560 --h 1080
    python3 art/dive/front.py <dir>/banner.png [--top 70]

then art/dive/manifest.py, so that the manifest names the two files. The view: from low over the sand south of the
court, looking north-north-west with the camera level (so the columns stand upright), the reef on the left and, on
the right, where the banner's words are not, the arcade with the hoard before it: the chests, the gold and the cut
stones, and the books bound in gold beside them.
"""
import sys
from pathlib import Path

from PIL import Image

SHAPE = 2560 / 595  # the banner is about 4.3 to 1
OUT = Path(__file__).resolve().parents[2] / "media" / "dive" / "front"


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: python3 art/dive/front.py <capture.png> [--top <pixels>]")
    top = int(sys.argv[sys.argv.index("--top") + 1]) if "--top" in sys.argv else 70
    im = Image.open(sys.argv[1]).convert("RGB")
    if im.width < 2560:
        sys.exit(f"the capture is {im.width} pixels wide; the banner needs 2560 (shot.ts --w 2560 --h 1080)")
    height = round(im.width / SHAPE)
    if top + height > im.height:
        sys.exit(f"--top {top} leaves no room for a band {height} pixels tall in a picture {im.height} tall")
    band = im.crop((0, top, im.width, top + height))
    OUT.mkdir(parents=True, exist_ok=True)
    for width, quality in ((2560, 80), (1600, 82)):
        size = (width, round(width / SHAPE))
        band.resize(size, Image.LANCZOS).save(OUT / f"banner-{width}.webp", "WEBP", quality=quality, method=6)
        print(f"front/banner-{width}.webp  {size[0]}x{size[1]}  {(OUT / f'banner-{width}.webp').stat().st_size} bytes")


if __name__ == "__main__":
    main()
