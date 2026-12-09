#!/usr/bin/env python3
"""DIVE media pack: contact sheets for a person to judge (media/dive/_preview/, never in git).

  python3 -I art/dive/sheets.py textures            -> textures.jpg (every _c at 512 px, labelled)
  python3 -I art/dive/sheets.py renders <dir> <out> -> a labelled sheet from the PNGs Blender wrote into <dir> (cell ~480 px)
Run from gaming/.
"""
import pathlib
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
PACK = ROOT / "media" / "dive"


def font(n):
    for f in ("/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/Supplemental/Arial.ttf"):
        try:
            return ImageFont.truetype(f, n)
        except OSError:
            pass
    return ImageFont.load_default()


def sheet(items, cell, cols, out, label_h=30):
    rows = (len(items) + cols - 1) // cols
    im = Image.new("RGB", (cols * cell, rows * (cell + label_h)), (24, 28, 34))
    d = ImageDraw.Draw(im)
    f = font(20)
    for k, (label, path) in enumerate(items):
        x, y = (k % cols) * cell, (k // cols) * (cell + label_h)
        t = Image.open(path).convert("RGB")
        t.thumbnail((cell, cell), Image.LANCZOS)
        im.paste(t, (x + (cell - t.width) // 2, y + label_h + (cell - t.height) // 2))
        d.text((x + 6, y + 4), label, fill=(240, 240, 240), font=f)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, quality=85)
    print(out, im.size)


if __name__ == "__main__" and sys.argv[1] != "orient":
    if sys.argv[1] == "textures":
        items = [(p.name[:-len("_c.webp")], p) for p in sorted((PACK / "tex").glob("*_c.webp"))]
        items = [(l, Image.open(p).resize((512, 512), Image.LANCZOS)) for l, p in items]
        tmp = PACK / "_preview" / "_tmp"
        tmp.mkdir(parents=True, exist_ok=True)
        paths = []
        for l, im in items:
            q = tmp / f"{l}.png"
            im.save(q)
            paths.append((l, q))
        sheet(paths, 480, 5, PACK / "_preview" / "textures.jpg")
    else:
        d, out = pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
        cell = 480
        cols = 5
        sheet([(p.stem, p) for p in sorted(d.glob("*.png"))], cell, cols, out)


def orient_sheets(ids, per=4):
    """Candidate-up montages: each coral shows the six axis choices (+Z -Z +Y -Y +X -X as 'up'), 3 x 2 tiles."""
    d = PACK / "_preview" / "_orient"
    keys = ["+Z", "-Z", "+Y", "-Y", "+X", "-X"]
    f = font(18)
    for s in range(0, len(ids), per):
        chunk = ids[s:s + per]
        im = Image.new("RGB", (2 * 900, ((len(chunk) + 1) // 2) * 600), (24, 28, 34))
        dr = ImageDraw.Draw(im)
        for n, i in enumerate(chunk):
            ox, oy = (n % 2) * 900, (n // 2) * 600
            for k, key in enumerate(keys):
                t = Image.open(d / f"{i}__{key}.png").convert("RGB")
                x, y = ox + (k % 3) * 300, oy + (k // 3) * 300
                im.paste(t, (x, y))
                dr.text((x + 5, y + 3), f"{i}  up={key}", fill=(255, 255, 160), font=f)
        out = PACK / "_preview" / f"orient_{s // per + 1}.jpg"
        im.save(out, quality=82)
        print(out)


if len(sys.argv) > 1 and sys.argv[1] == "orient":
    orient_sheets(sys.argv[2].split(","))
