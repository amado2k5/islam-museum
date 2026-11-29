"""The games' emblems, scaled for the games and the website.

ChatGPT painted one emblem per game (no writing in it; the museum sets the name beside it) and a flat version for the
browser tab, to the brief in islam-museum-campaign/games-emblems-chatgpt-2026-11-29.md. This script makes, for each
game, the files the games host serves under media/models/emblems/:

  <game>-256.webp, <game>-128.webp   the painted emblem, for the games page, the title screens and the headers
  <game>-icon-32.webp                the flat emblem, for the browser tab
  <game>-icon-180.webp               the painted emblem, for a phone's home screen

(WebP throughout: the games' media workflow publishes .webp, not .png.)

Usage: python3 -I art/emblems.py <folder of the PNGs> <out folder>   (prints the files with their size and sha256)
"""
import hashlib
import json
import os
import sys

from PIL import Image

GAMES = ["atlas", "five-questions", "golden-age", "granada", "hudhud", "kalima", "lamp", "lantern", "thread"]


def main(src: str, out: str) -> None:
    os.makedirs(out, exist_ok=True)
    files = []
    for g in GAMES:
        painted = Image.open(os.path.join(src, f"{g}-emblem-1024.png")).convert("RGBA")
        flat = Image.open(os.path.join(src, f"{g}-emblem-flat-1024.png")).convert("RGBA")
        made = []
        for n in (256, 128):
            p = os.path.join(out, f"{g}-{n}.webp")
            painted.resize((n, n), Image.LANCZOS).save(p, quality=86, alpha_quality=92, method=6)
            made.append(p)
        p = os.path.join(out, f"{g}-icon-32.webp")
        flat.resize((32, 32), Image.LANCZOS).save(p, lossless=True, method=6)
        made.append(p)
        p = os.path.join(out, f"{g}-icon-180.webp")
        painted.resize((180, 180), Image.LANCZOS).save(p, quality=90, alpha_quality=95, method=6)
        made.append(p)
        for p in made:
            data = open(p, "rb").read()
            files.append({"path": f"emblems/{os.path.basename(p)}", "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
    print(json.dumps(files, indent=1))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
