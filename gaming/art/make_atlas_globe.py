#!/usr/bin/env python3
"""Makes Atlas's globe textures from Natural Earth (public domain).

The lit sphere (games/atlas/src/ui/globe3d.ts) used to paint its map at load from the coastline alone:
sea, one plain land tone, a graticule. These files give it the land's relief and the 1:50m rivers and
lakes instead, at two sizes — 4096x2048 for a machine with memory to spare, 2048x1024 for one that
reports little:

- colour-<W>x<H>.webp — the sea in the game's own gradient (the stops globe3d.ts's paint() used), the
  land in Natural Earth II's shaded-relief colours desaturated toward those same muted tones, and the
  coast stroked the way the painted map stroked it;
- rivers-<W>x<H>.webp — the 1:50m rivers and canals and the lakes, lagoons, reservoirs and salt flats,
  on transparency, for the page to lay over the colour map.

Sources, all public domain (Natural Earth), downloaded once to gaming/media/_sources/natural-earth/
and recorded with URLs, licences and checksums in art/sources.json:

- NE2_50M_LC_SR_W.tif — Natural Earth II with shaded relief and water, 10,800x5,400 equirectangular;
- ne_50m_land.zip — the 1:50m coastline, which the land mask and the coast stroke follow;
- ne_50m_rivers_lake_centerlines.zip — the 1:50m rivers (featurecla River and Canal; the lake
  centre-lines are left out, the lakes layer draws the lakes themselves);
- ne_50m_lakes.zip — the 1:50m lakes.

No borders are drawn, ever: the game's rule stands — nothing that puts the present day into a question
about the past. Usage, from gaming/:  python3 art/make_atlas_globe.py
"""
import pathlib
import sys

import numpy as np
import shapefile
from PIL import Image, ImageDraw, ImageFilter

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parent / "media" / "_sources" / "natural-earth"
OUT = HERE.parent / "media" / "models" / "atlas" / "globe"

NE2 = SRC / "NE2_50M_LC_SR_W.tif"
LAND_SHP = SRC / "land" / "ne_50m_land.shp"
RIVERS_SHP = SRC / "rivers" / "ne_50m_rivers_lake_centerlines.shp"
LAKES_SHP = SRC / "lakes" / "ne_50m_lakes.shp"

# The sea, the same three stops globe3d.ts's paint() used.
SEA_STOPS = [(0.0, (15, 49, 87)), (0.5, (28, 84, 136)), (1.0, (15, 49, 87))]
# How much of Natural Earth's own colour survives desaturation: enough that desert, forest, ice and
# rock still differ, little enough that the globe keeps the game's muted palette.
LAND_KEEP = 0.5
COAST = (169, 151, 108)  # the painted map's coastline, #a9976c
PALE = (150, 210, 235)  # the soft water edge, as the painted map's blurred stroke
RIVER_RGBA = (140, 190, 222, 215)
# Stroke width in pixels at 4096 across, by the data's scalerank (1 is the greatest river).
RIVER_WIDTH = {1: 3.4, 2: 2.6, 3: 2.0, 4: 1.5, 5: 1.2, 6: 1.0, 7: 0.9, 9: 0.8}
SIZES = [(4096, 2048), (2048, 1024)]


def parts(shape):
    """A shapefile shape's rings or lines, one point list per part."""
    pts = list(shape.points)
    idx = list(shape.parts) + [len(pts)]
    return [pts[idx[i] : idx[i + 1]] for i in range(len(shape.parts))]


def unwrap(ring):
    """Longitudes made continuous, so a shape crossing the 180th meridian is one line, not a wrap."""
    if len(ring) < 2:
        return ring
    out = [ring[0]]
    for p in ring[1:]:
        lon, lat = p[0], p[1]
        prev = out[-1][0]
        while lon - prev > 180:
            lon -= 360
        while lon - prev < -180:
            lon += 360
        out.append((lon, lat))
    # A closed ring whose last point unwrapped to first +/- 360 is snapped back: the closing edge is
    # the meridian it always was, not a line across the map.
    if ring[0] == ring[-1] and len(out) > 2 and abs(out[-1][0] - out[0][0]) > 180:
        out[-1] = out[0]
    return out


def project(lon, lat, w, h):
    return ((lon + 180.0) / 360.0 * w, (90.0 - lat) / 180.0 * h)


def fill_ring(draw, ring, fill, w, h):
    ring = unwrap(ring)
    for shift in (-360.0, 0.0, 360.0):
        draw.polygon([project(lon + shift, lat, w, h) for lon, lat in ring], fill=fill)


def stroke_line(draw, line, fill, w, h, width):
    line = unwrap(line)
    for shift in (-360.0, 0.0, 360.0):
        pts = [project(lon + shift, lat, w, h) for lon, lat in line]
        if len(pts) > 1:
            draw.line(pts, fill=fill, width=width, joint="curve")


def land_mask(w, h):
    """The 1:50m coastline filled, as a boolean array."""
    mask = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(mask)
    reader = shapefile.Reader(str(LAND_SHP))
    for sr in reader.iterShapeRecords():
        for part in parts(sr.shape):
            if len(part) >= 3:
                fill_ring(draw, part, 255, w, h)
    return np.asarray(mask, dtype=bool)


def rivers_layer(w, h):
    """The 1:50m rivers, canals and lakes on transparency."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    for sr in shapefile.Reader(str(LAKES_SHP)).iterShapeRecords():
        for part in parts(sr.shape):
            if len(part) >= 3:
                fill_ring(draw, part, RIVER_RGBA, w, h)
    scale = w / 4096.0
    for sr in shapefile.Reader(str(RIVERS_SHP)).iterShapeRecords():
        rec = sr.record
        if rec["featurecla"] not in ("River", "Canal"):
            continue
        width = max(1, round(RIVER_WIDTH.get(rec["scalerank"], 0.8) * scale))
        for part in parts(sr.shape):
            if len(part) >= 2:
                stroke_line(draw, part, RIVER_RGBA, w, h, width)
    return img


def sea(w, h):
    """The game's sea gradient, latitude top to bottom."""
    t = np.linspace(0.0, 1.0, h)
    pos = [s[0] for s in SEA_STOPS]
    out = np.empty((h, w, 3), dtype=np.float32)
    for c in range(3):
        vals = np.interp(t, pos, [s[1][c] for s in SEA_STOPS])
        out[:, :, c] = np.broadcast_to(vals[:, None], (h, w))
    return out


def colour_map(w, h, ne2):
    mask = land_mask(w, h)
    land = np.asarray(ne2, dtype=np.float32)
    lum = 0.299 * land[:, :, 0] + 0.587 * land[:, :, 1] + 0.114 * land[:, :, 2]
    desat = lum[:, :, None] + (land - lum[:, :, None]) * LAND_KEEP
    img = np.where(mask[:, :, None], desat, sea(w, h))

    # The coast, as the painted map drew it: a soft pale edge of water just off the shore and a thin
    # stroke of the coast colour on the land side of it.
    m = Image.fromarray(mask.astype(np.uint8) * 255, "L")
    k = w / 4096.0
    soft = np.asarray(m.filter(ImageFilter.GaussianBlur(10 * k)), dtype=np.float32) / 255.0
    inner = np.asarray(m.filter(ImageFilter.MinFilter(max(3, int(15 * k) | 1))), dtype=bool)
    band = np.clip(soft - inner.astype(np.float32), 0.0, 1.0) * 0.55
    pale = np.asarray(PALE, dtype=np.float32)
    img = img * (1.0 - band[:, :, None]) + pale * band[:, :, None]
    edge = mask & ~inner
    img[edge] = COAST
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")


def main() -> int:
    for path in (NE2, LAND_SHP, RIVERS_SHP, LAKES_SHP):
        if not path.exists():
            print(f"missing: {path} (the downloads are listed in art/sources.json)", file=sys.stderr)
            return 2
    OUT.mkdir(parents=True, exist_ok=True)
    ne2_full = Image.open(NE2).convert("RGB")
    for w, h in SIZES:
        ne2 = ne2_full if (w, h) == ne2_full.size else ne2_full.resize((w, h), Image.LANCZOS)
        colour = colour_map(w, h, ne2)
        rivers = rivers_layer(w, h)
        cpath = OUT / f"colour-{w}x{h}.webp"
        rpath = OUT / f"rivers-{w}x{h}.webp"
        colour.save(cpath, "WEBP", quality=90, method=6)
        rivers.save(rpath, "WEBP", quality=90, method=6)
        print(f"{cpath.name}: {cpath.stat().st_size} bytes; {rpath.name}: {rpath.stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
