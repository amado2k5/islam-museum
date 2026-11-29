#!/usr/bin/env python3
"""Measures The Golden Age's reference pictures into the ratios the buildings are compared against.

Each reference is a single subject on a plain pale ground (the prompts ask for neutral daylight and a simple
background), so the silhouette is the pixels that differ from the corners' colour. From it come the two ratios
the task names: height over width of the whole subject, and the width of its top fifth over its greatest width —
the dome or crown's share of the body, which is the closest a silhouette gets to "dome to body" without a person
saying which part is the dome.

Output: JSON on stdout, {reference name: {width, height, heightOverWidth, crownOverBody}} in pixels and ratios.
The pictures are the model's imagining, draft, pending the founder's look; prompts and checksums in
/Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl.

Usage: python3 art/measure_ga_references.py > /tmp/ga-refs.json
"""
import json
import pathlib
import sys

from PIL import Image

REF = pathlib.Path("/Users/ahmedabdelaal/Documents/islam-museum-game-art/golden-age/reference")


def silhouette(im):
    """Boolean mask of the subject: pixels far from the pale background's own colour."""
    small = im.convert("RGB").resize((418, 235))
    px = small.load()
    w, h = small.size
    # The background is the pale ground: take the four corners' median as its colour.
    corners = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    bg = tuple(sorted(c[i] for c in corners)[1] for i in range(3))
    mask = []
    for y in range(h):
        row = []
        for x in range(w):
            r, g, b = px[x, y]
            d = max(abs(r - bg[0]), abs(g - bg[1]), abs(b - bg[2]))
            row.append(d > 34)
        mask.append(row)
    # The subject is the blob that reaches highest: the pale ground is one wide low blob, the building stands
    # on it and its top is far above the horizon. Of the blobs tall enough to be a building, the highest wins.
    seen = [[False] * w for _ in range(h)]
    blobs = []
    for y in range(h):
        for x in range(w):
            if not mask[y][x] or seen[y][x]:
                continue
            blob = [(x, y)]
            seen[y][x] = True
            stack = [(x, y)]
            while stack:
                cx, cy = stack.pop()
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and mask[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True
                        blob.append((nx, ny))
                        stack.append((nx, ny))
            blobs.append(blob)
    tall = [b for b in blobs if len(b) > w * h * 0.005]
    if not tall:
        return [], w, h
    best = min(tall, key=lambda b: min(p[1] for p in b))
    return best, w, h


def measure(path):
    im = Image.open(path)
    blob, w, h = silhouette(im)
    if not blob:
        return None
    xs = [p[0] for p in blob]
    ys = [p[1] for p in blob]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    # The ground is the blob's wide foot: the first row, top down, more than twice as wide as everything above
    # it is where the building ends and the ground begins. The structure's box stops there.
    rows = {}
    for x, y in blob:
        rows.setdefault(y, []).append(x)
    row_width = {y: max(v) - min(v) + 1 for y, v in rows.items()}
    widest = max(row_width.values())
    ys_sorted = sorted(row_width)
    split = y1 + 1
    running = 0
    for i, y in enumerate(ys_sorted):
        above = [row_width[yy] for yy in ys_sorted[:i]]
        if above and row_width[y] > 2.2 * max(above):
            split = y
            break
        running += 1
    structure = [p for p in blob if p[1] < split]
    if len(structure) < len(blob) * 0.3:
        structure = blob
    xs = [p[0] for p in structure]
    ys = [p[1] for p in structure]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    width = x1 - x0 + 1
    height = y1 - y0 + 1
    srows = {}
    for x, y in structure:
        srows.setdefault(y, []).append(x)
    srow_width = {y: max(v) - min(v) + 1 for y, v in srows.items()}
    swidest = max(srow_width.values())
    top = [srow_width[y] for y in srow_width if y <= y0 + height * 0.2]
    crown = max(top) / swidest if top and swidest else None
    return {
        "pixels": {"width": width, "height": height},
        "heightOverWidth": round(height / width, 3),
        "crownOverBody": round(crown, 3) if crown else None,
    }


def main():
    out = {}
    for f in sorted(REF.glob("*.png")):
        name = f.name.rsplit("-", 1)[0]
        m = measure(f)
        if m:
            out[name] = m
            print(f"{name}: {m['heightOverWidth']} h/w, crown {m['crownOverBody']}", file=sys.stderr)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
