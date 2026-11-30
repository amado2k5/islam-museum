"""Granada: the culture and gardens catalogue. The town's mosque, madrasa, bathhouse and library, the market hall,
and the gardens — as a kit of its own.

Run:  blender --background --factory-startup --python gaming/art/blender/granada_culture.py -- <out dir> [preview.png]

One file, catalogue-culture.gltf, in granada/ns/, each piece an object of its own name with its origin on the ground
at the middle of its footprint — the same frame the town, landmarks, castle and works kits use. x runs along a piece's
front, y from the front (negative) to the back, z up.

The shapes follow the north-star catalogue pictures (a modest town mosque with a square minaret and no writing, a
madrasa around its court, a bathhouse of domes, a library, a market hall, a garden with a pool, a fountain court, an
orange court, a pavilion and a terraced garden): lime plaster and timber on stone footings, tile roofs, orange and
cypress trees in the courts, water in the basins. A modeller's general picture of a cultured river town, in the
historical-review ledger a reconstruction, pending review (entry HR-GR-08).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from common import Part, clear_scene, export_gltf, make_materials, render_preview, textures, triangles  # noqa: E402
from kit import gable_ends, pyramid, roof_at, roof_y  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out_dir = os.path.abspath(argv[0]) if argv else os.path.abspath("gaming/media/models/granada/ns")
preview = os.path.abspath(argv[1]) if len(argv) > 1 else None

clear_scene()
materials = make_materials(textures(os.path.join(out_dir, "_work")))
# Leaf green for the trees and lawns: the kit has no foliage set, so it gets a plain painted one.
leaf = bpy.data.materials.new("leaf")
leaf.use_nodes = True
bsdf = leaf.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.16, 0.30, 0.10, 1)
bsdf.inputs["Roughness"].default_value = 0.9
materials["leaf"] = leaf
# The hammam's teal glaze for the porch band: a plain painted colour like the leaf set.
teal = bpy.data.materials.new("teal")
teal.use_nodes = True
tb = teal.node_tree.nodes["Principled BSDF"]
tb.inputs["Base Color"].default_value = (0.05, 0.35, 0.38, 1)
tb.inputs["Roughness"].default_value = 0.55
materials["teal"] = teal
made = {}


def finish(name, part, footprint):
    obj = part.build()
    count = triangles([obj])
    footprint = tuple(round(v, 2) for v in footprint)
    made[name] = {"object": obj, "footprint": footprint, "triangles": count}
    print(f"ART culture: {name}: {count} triangles, footprint {footprint[0]} by {footprint[1]} m, {footprint[2]} m high", flush=True)
    return obj


def cheap_opening(e, x, y_face, z, w, h, facing=-1, shutters=False):
    """A small window on a -y/+y wall, un-bevelled: a dark reveal and a wooden head."""
    y = y_face + facing * 0.02
    e.box((w, 0.06, h), (x, y, z), material="dark", bevel=0)
    e.box((w + 0.2, 0.1, 0.12), (x, y + facing * 0.03, z + h / 2 + 0.06), material="wood", bevel=0, grain=0)
    if shutters:
        for sx in (-1, 1):
            e.box((w / 2, 0.04, h), (x + sx * (w / 2 + w / 4 + 0.02), y + facing * 0.04, z), material="wood", bevel=0, grain=2)


def side_opening(e, y, x_face, z, w, h, facing=-1):
    """The same window on an -x/+x wall: dark reveal and wooden head, sill."""
    x = x_face + facing * 0.02
    e.box((0.06, w, h), (x, y, z), material="dark", bevel=0)
    e.box((0.1, w + 0.2, 0.12), (x + facing * 0.03, y, z + h / 2 + 0.06), material="wood", bevel=0, grain=0)
    e.box((0.14, w + 0.3, 0.1), (x + facing * 0.05, y, z - h / 2 - 0.1), material="stone", bevel=0)


def arch_ring(e, cx, y, spring, w, depth, material="stone"):
    """A round arch band `w` wide springing at height `spring`, `depth` thick, spanning x."""
    ro, ri = w / 2 + 0.14, max(w / 2 - 0.02, 0.05)
    n = 9
    pts = [(math.cos(math.pi * k / n) * ro, spring + math.sin(math.pi * k / n) * ro) for k in range(n + 1)]
    pts += [(math.cos(math.pi * k / n) * ri, spring + math.sin(math.pi * k / n) * ri) for k in range(n, -1, -1)]
    e.prism(pts, depth, (cx, y, 0), (0, 0, 0), material=material)


def arch_ring_side(e, cy, x_face, spring, w, depth, material="stone"):
    """The same arch band turned a quarter: it spans y on an x-facing wall at `x_face`."""
    ro, ri = w / 2 + 0.14, max(w / 2 - 0.02, 0.05)
    n = 9
    pts = [(math.cos(math.pi * k / n) * ro, spring + math.sin(math.pi * k / n) * ro) for k in range(n + 1)]
    pts += [(math.cos(math.pi * k / n) * ri, spring + math.sin(math.pi * k / n) * ri) for k in range(n, -1, -1)]
    e.prism(pts, depth, (x_face, cy, 0), (0, 0, math.pi / 2), material=material)


def lattice_band(e, along, face_pos, z, half_w, face, n):
    """`n` small pierced niches in a horizontal band either side of `along` at height z on a wall
    whose face stands at `face_pos`. face is +1/-1 for a y-facing wall, +2/-2 for an x-facing wall."""
    for i in range(n):
        off = -half_w + half_w * 2 * (i + 0.5) / n
        if abs(face) == 1:
            cheap_opening(e, along + off, face_pos, z, 0.3, 0.62, facing=face)
        else:
            side_opening(e, along + off, face_pos, z, 0.3, 0.62, facing=face // 2)


def raised_door(e, x, y_face, base, w, h, facing=-1, arch=False):
    """A board door standing on a `base`-high footing."""
    y = y_face + facing * 0.03
    e.box((w, 0.08, h), (x, y, base + h / 2), material="wood", bevel=0.01, grain=2)
    e.box((0.1, 0.06, h), (x, y + facing * 0.02, base + h / 2), material="dark", bevel=0)
    for sx in (-1, 1):
        e.box((0.2, 0.2, h + 0.1), (x + sx * (w / 2 + 0.1), y + facing * 0.04, base + (h + 0.1) / 2), material="stone", bevel=0.03)
    e.box((w + 0.5, 0.22, 0.2), (x, y + facing * 0.04, base + h + 0.1), material="wood", bevel=0.02, grain=0)
    if arch:
        arch_ring(e, x, y + facing * 0.05, base + h, w, 0.3)


def basin(e, x, y, r):
    """A round washing basin: stone kerb and a still disc of water."""
    e.cylinder(r + 0.25, 0.55, (x, y, 0.28), (0, 0, 0), material="stone", segments=14, radius_top=r + 0.05)
    e.cylinder(r, 0.06, (x, y, 0.5), (0, 0, 0), material="water", segments=14)


def cypress(e, x, y, h=5.0, r=0.55, z0=0.0):
    """A slim dark cypress: trunk and a tall tapering crown."""
    e.cylinder(0.14, 1.2, (x, y, z0 + 0.6), (0, 0, 0), material="wood", segments=6)
    e.cylinder(r, h - 1.0, (x, y, z0 + 1.2 + (h - 1.0) / 2), (0, 0, 0), material="leaf", segments=8, radius_top=0.08)


def orange(e, x, y, h=3.0, z0=0.0):
    """An orange tree: trunk, a rounded crown in two tiers, and a few fruit dots."""
    e.cylinder(0.16, h * 0.55, (x, y, z0 + h * 0.28), (0, 0, 0), material="wood", segments=6)
    e.cylinder(h * 0.34, h * 0.5, (x, y, z0 + h * 0.55 + h * 0.25), (0, 0, 0), material="leaf", segments=8, radius_top=h * 0.2)
    e.cylinder(h * 0.26, h * 0.34, (x, y, z0 + h * 0.8 + h * 0.17), (0, 0, 0), material="leaf", segments=8, radius_top=0.1)
    for i in range(4):
        a = i * 1.7 + x
        e.box((0.22, 0.22, 0.22), (x + math.cos(a) * h * 0.22, y + math.sin(a) * h * 0.22, z0 + h * 0.62), material="plaster_warm", bevel=0)


# ---- town-mosque: a modest prayer hall of three naves behind a walled court, square minaret, no writing --------------
# The hall occupies y -13..0; the court y 0..11 opens toward +y (the piece's back), where the kit's yaw turns it north.
tm = Part("town-mosque", materials)
HW, HD, HH = 18.0, 13.0, 6.2
CD = 11.0
# Stone footing, plastered block, three tiled naves with ridges running court to far wall.
tm.box((HW + 0.4, HD + 0.4, 0.7), (0, -HD / 2, 0.35), material="stone", bevel=0.06)
tm.box((HW, HD, HH), (0, -HD / 2, 0.7 + HH / 2), material="plaster", bevel=0.05)
for i in (-1, 0, 1):
    roof_y(tm, HW / 3, HD, 0.7 + HH, i * (HW / 3), -HD / 2)
    gable_ends(tm, HW / 3, HD, 0.7 + HH, i * (HW / 3), -HD / 2, material="plaster", along="y")
# Tall narrow windows along both long walls, a door from the court on the hall's front.
for i in range(4):
    wy = -HD + HD * (i + 0.5) / 4
    for sx in (-1, 1):
        side_opening(tm, wy, sx * HW / 2, 0.7 + HH - 2.1, 0.5, 1.9, facing=sx)
raised_door(tm, 0, 0.0, 0.7, 1.8, 2.5, facing=1, arch=True)
# Court: low plaster walls on three sides, a gateway on the back, paving and a basin.
for sx in (-1, 1):
    tm.box((0.5, CD, 3.6), (sx * (HW / 2 + 0.2), CD / 2, 1.8), material="plaster", bevel=0.04)
    tm.box((HW / 2 - 2.4, 0.5, 3.6), (sx * (HW / 4 + 1.2), CD + 0.2, 1.8), material="plaster", bevel=0.04)
tm.box((4.6, 0.5, 5.4), (0, CD + 0.2, 2.7), material="plaster", bevel=0.04)
raised_door(tm, 0, CD - 0.05, 0.0, 1.9, 2.5, facing=-1, arch=True)
tm.box((HW - 0.6, CD - 0.4, 0.36), (0, CD / 2, 0.02), material="cobble", bevel=0)
basin(tm, 4.6, CD / 2, 1.4)
# Fountain jet over the basin: a slim stem, a small upper bowl and its water.
tm.cylinder(0.1, 1.1, (4.6, CD / 2, 1.05), (0, 0, 0), material="stone", segments=8)
tm.cylinder(0.5, 0.16, (4.6, CD / 2, 1.62), (0, 0, 0), material="stone", segments=10, radius_top=0.34)
tm.cylinder(0.26, 0.05, (4.6, CD / 2, 1.73), (0, 0, 0), material="water", segments=10)
# Blind arcades along the court's side walls: piers, round arches and a wall-top beam.
for sx in (-1, 1):
    xf = sx * (HW / 2 - 0.35)
    for py in (1.0, 3.4, 5.8, 8.2, 10.4):
        tm.box((0.55, 0.55, 3.3), (xf, py, 1.65), material="plaster", bevel=0.03)
    for ay in (2.2, 4.6, 7.0, 9.2):
        arch_ring_side(tm, ay, xf, 2.2, 1.9, 0.5)
    tm.box((0.4, CD - 1.4, 0.3), (xf, CD / 2, 3.45), material="stone", bevel=0.02)
# Piers and arches on the back wall either side of the gateway, with beams over them.
for sx in (-1, 1):
    for px in (2.9, 5.3, 7.7):
        tm.box((0.5, 0.55, 3.3), (sx * px, CD - 0.25, 1.65), material="plaster", bevel=0.03)
    for ax in (4.1, 6.5):
        arch_ring(tm, sx * ax, CD - 0.25, 2.2, 1.9, 0.5)
    tm.box((3.6, 0.4, 0.3), (sx * 6.3, CD - 0.2, 3.45), material="stone", bevel=0.02)
# Orange trees in the court's corners and along its north edge, clear of the prayer rows.
for tx, ty in ((-8.4, 4.8), (8.5, 4.5), (8.6, 10.4), (6.8, 10.2)):
    orange(tm, tx, ty, 3.0)
# The square minaret in the court's far corner: three stages, lantern, tiled cap, finial.
mx, mz = -HW / 2 + 2.6, CD - 2.6
for w, h, z0 in ((3.8, 9.0, 0.0), (3.4, 4.5, 9.0), (2.8, 3.4, 13.5)):
    tm.box((w, w, h), (mx, mz, z0 + h / 2), material="plaster", bevel=0.04)
tm.box((4.3, 4.3, 0.5), (mx, mz, 17.4), material="plaster", bevel=0.03)
for dx in (-1, 1):
    for dz in (-1, 1):
        tm.box((0.5, 0.5, 0.9), (mx + dx * 1.9, mz + dz * 1.9, 17.9), material="plaster", bevel=0.02)
tm.box((2.2, 2.2, 3.0), (mx, mz, 19.15), material="plaster", bevel=0.04)
for sx in (-1, 1):
    for sy in (-1, 1):
        cheap_opening(tm, mx, mz + sy * 1.72, 11.6, 0.5, 1.2, facing=sy)
        side_opening(tm, mz, mx + sx * 1.72, 11.6, 0.5, 1.2, facing=sx)
        cheap_opening(tm, mx, mz + sy * 1.12, 19.4, 0.45, 0.9, facing=sy)
        side_opening(tm, mz, mx + sx * 1.12, 19.4, 0.45, 0.9, facing=sx)
# Pierced-lattice bands across each stage: the minaret's brick screen work.
for z, stage_half, spread, n in ((4.6, 1.9, 1.5, 5), (10.4, 1.7, 1.35, 4), (15.3, 1.4, 1.1, 3)):
    for sy in (-1, 1):
        lattice_band(tm, mx, mz + sy * stage_half, z, spread, sy, n)
        lattice_band(tm, mz, mx + sy * stage_half, z, spread, sy * 2, n)
pyramid(tm, 2.2, 1.9, (mx, mz, 20.65), material="rooftile")
tm.cylinder(0.09, 1.3, (mx, mz, 23.2), (0, 0, 0), material="dark", segments=5, radius_top=0.05)
finish("town-mosque", tm, (HW + 1.0, HD + CD + 1.0, 24.0))

# ---- madrasa: four ranges of cells round a small court, each under its own tiled roof ------------------------------
md = Part("madrasa", materials)
MW, MD, MH = 20.0, 18.0, 6.5
md.box((MW + 0.4, MD + 0.4, 0.7), (0, 0, 0.35), material="stone", bevel=0.06)
# Court 10 x 8 at the middle; ranges of 5 m round it.
ranges = [
    (0, -6.5, MW, 5.0),      # front, door here
    (0, 6.5, MW, 5.0),       # back
    (-7.5, 0, 5.0, MD - 10), # left
    (7.5, 0, 5.0, MD - 10),  # right
]
for bx, by, w, d in ranges:
    md.box((w + 0.3, d + 0.3, 0.7), (bx, by, 0.35), material="stone", bevel=0.05)
    md.box((w, d, MH), (bx, by, 0.7 + MH / 2), material="plaster", bevel=0.05)
    md.box((w + 0.2, d + 0.2, 0.25), (bx, by, 0.7 + MH - 0.25), material="wood", bevel=0.03)
# Court paving and a small basin.
md.box((MW - 10, MD - 10, 0.3), (0, 0, 0.02), material="cobble", bevel=0)
basin(md, 0, 0, 1.1)
# Windows on the outer faces of each range, door on the front.
for bx, by, w, d in ranges:
    if abs(bx) < 1:  # front and back ranges: windows along their long faces
        facing = -1 if by < 0 else 1
        yf = by + facing * (d / 2)
        for i in range(4):
            cheap_opening(md, -w / 2 + w * (i + 0.5) / 4, yf, 0.7 + MH - 1.5, 0.6, 0.9, facing=facing)
    else:  # side ranges: windows on their -x/+x faces
        facing = -1 if bx < 0 else 1
        xf = bx + facing * (w / 2)
        for i in range(2):
            side_opening(md, -d / 2 + d * (i + 0.5) / 2, xf, 0.7 + MH - 1.5, 0.6, 0.9, facing=facing)
raised_door(md, 0, -MD / 2, 0.7, 1.6, 2.4)
# A portal iwan on each range's court face, its arch flanked by small lights.
for sy, yf, yf_in, facing in ((-1, -4.0, -4.15, 1), (1, 4.0, 4.15, -1)):
    arch_ring(md, 0, yf, 3.3, 2.3, 0.4)
    md.box((1.7, 0.08, 2.6), (0, yf_in, 1.75), material="dark", bevel=0)
    for sx in (-1, 1):
        cheap_opening(md, sx * 3.5, yf, 2.7, 0.55, 0.9, facing=facing)
for sx, xf, xf_in in ((-1, -5.0, -5.15), (1, 5.0, 5.15)):
    arch_ring_side(md, 0, xf, 3.3, 2.0, 0.4)
    md.box((0.08, 1.6, 2.6), (xf_in, 0, 1.75), material="dark", bevel=0)
    for sy in (-1, 1):
        side_opening(md, sy * 3.0, xf, 2.7, 0.55, 0.9, facing=-sx)
# Tiled gable roofs on each range, ridges along the range's long axis.
for bx, by, w, d in ranges:
    if abs(bx) < 1:
        roof_at(md, w, d, 0.7 + MH, bx, by)
        gable_ends(md, w, d, 0.7 + MH, bx, by, material="plaster")
    else:
        roof_y(md, w, d, 0.7 + MH, bx, by)
        gable_ends(md, w, d, 0.7 + MH, bx, by, material="plaster", along="y")
finish("madrasa", md, (MW + 0.8, MD + 0.8, 0.7 + MH + 2.2))

# ---- bathhouse: low domed blocks of warm render and a vent stack on the hot room --------------------------------------
bh = Part("bathhouse", materials)
BW, BD = 13.0, 9.0
bh.box((BW + 0.4, BD + 0.4, 0.6), (0, 0, 0.3), material="stone", bevel=0.06)
# Three domes on the shared base: changing room low, hot room tallest.
for (dx, dy, r, h) in [(-BW / 4, 0, 2.9, 3.4), (BW / 4, -BD / 6, 3.1, 4.6), (BW / 4, BD / 3, 2.5, 2.8)]:
    bh.cylinder(r, h, (dx, dy, 0.6 + h / 2), (0, 0, 0), material="plaster_red", segments=14, radius_top=r * 0.55)
    bh.cylinder(r * 0.42, r * 0.5, (dx, dy, 0.6 + h + r * 0.22), (0, 0, 0), material="plaster_red", segments=12, radius_top=0.15)
bh.cylinder(0.3, 1.8, (BW / 4, -BD / 6, 6.6), (0, 0, 0), material="dark", segments=8)
# Star skylights crowning each dome: a stone drum and a dark octagonal opening.
for dx, dy, r, h in [(-BW / 4, 0, 2.9, 3.4), (BW / 4, -BD / 6, 3.1, 4.6), (BW / 4, BD / 3, 2.5, 2.8)]:
    sz = 0.6 + h + r * 0.42
    bh.cylinder(0.3, 0.4, (dx, dy, sz), (0, 0, 0), material="stone", segments=8, radius_top=0.22)
    bh.cylinder(0.16, 0.08, (dx, dy, sz + 0.22), (0, 0, 0), material="dark", segments=8)
# A low plaster parapet round the roof deck carries the bath's small windows.
for sy in (-1, 1):
    bh.box((BW, 0.3, 0.8), (0, sy * (BD / 2 - 0.15), 1.0), material="plaster", bevel=0.02)
for sx in (-1, 1):
    bh.box((0.3, BD, 0.8), (sx * (BW / 2 - 0.15), 0, 1.0), material="plaster", bevel=0.02)
raised_door(bh, BW / 2 - 1.2, -BD / 2 - 0.16, 0.6, 1.2, 2.0, facing=-1)
# The hammam's front: a tiled porch on posts, its teal band over the horseshoe door, and brick
# quoins at the base's corners.
for px in (4.5, 6.1):
    bh.box((0.22, 0.22, 2.3), (px, -BD / 2 - 0.1, 0.6 + 1.15), material="wood", bevel=0.02, grain=1)
bh.box((2.6, 1.5, 0.12), (BW / 2 - 1.2, -BD / 2 + 0.35, 3.0), (0.18, 0, 0), material="rooftile", bevel=0.02)
bh.box((2.4, 0.1, 0.42), (BW / 2 - 1.2, -BD / 2 - 0.05, 3.15), material="teal", bevel=0.02)
for sx in (-1, 1):
    for sy in (-1, 1):
        bh.box((0.5, 0.5, 0.75), (sx * (BW / 2 + 0.1), sy * (BD / 2 + 0.1), 0.38), material="plaster_red", bevel=0.04)
for i in range(3):
    cheap_opening(bh, -BW / 2 + 2 + i * 3, -BD / 2, 1.0, 0.5, 0.6, facing=-1)
finish("bathhouse", bh, (BW + 0.8, BD + 0.8, 8.0))

# ---- library: a tall hall of books, gable roof, arched windows, a small reading dome ------------------------------------
li = Part("library", materials)
LW, LD, LH = 12.0, 9.0, 5.6
li.box((LW + 0.4, LD + 0.4, 0.7), (0, 0, 0.35), material="stone", bevel=0.06)
li.box((LW, LD, LH), (0, 0, 0.7 + LH / 2), material="plaster", bevel=0.05)
li.box((LW + 0.2, LD + 0.2, 0.25), (0, 0, 0.7 + LH - 0.25), material="wood", bevel=0.03)
# Tall windows with arch heads on both long walls.
for sx in (-1, 1):
    for wy in (-LD / 4, LD / 4):
        xf = sx * LW / 2
        li.box((0.1, 1.0, 1.9), (xf + sx * 0.03, wy, 0.7 + LH - 1.5), material="dark", bevel=0)
        e_pts = [(math.cos(math.pi * k / 9) * 0.62, 0.7 + LH - 0.6 + math.sin(math.pi * k / 9) * 0.62) for k in range(10)]
        li.prism(e_pts, 0.14, (xf + sx * 0.08, wy, 0), (0, math.pi / 2 if sx > 0 else -math.pi / 2, 0), material="wood")
        li.box((0.14, 1.3, 0.1), (xf + sx * 0.06, wy, 0.7 + LH - 2.55), material="stone", bevel=0)
raised_door(li, 0, -LD / 2, 0.7, 1.3, 2.4, arch=True)
# A matching portal on the rear face and stone quoins on all four corners.
raised_door(li, 0, LD / 2, 0.7, 1.4, 2.4, facing=1, arch=True)
for sx in (-1, 1):
    for sy in (-1, 1):
        li.box((0.55, 0.55, LH), (sx * (LW / 2 - 0.1), sy * (LD / 2 - 0.1), 0.7 + LH / 2), material="stone", bevel=0.04)
# Timber eave bands along the wall tops front and back.
for sy in (-1, 1):
    li.box((LW + 0.4, 0.3, 0.3), (0, sy * (LD / 2 + 0.15), 0.7 + LH - 0.35), material="wood", bevel=0.02, grain=0)
gable_ends(li, LW, LD, 0.7 + LH, 0, 0, material="plaster")
roof_at(li, LW, LD, 0.7 + LH, 0, 0)
finish("library", li, (LW + 0.6, LD + 0.6, 0.7 + LH + 2.2))

# ---- market-hall: an open-front shed of piers and a pent roof over the market's edge ------------------------------------
mh = Part("market-hall", materials)
KW, KD = 14.0, 7.0
mh.box((KW + 0.3, 7.6, 0.5), (0, 0.7, 0.25), material="stone", bevel=0.06)
mh.box((KW, 5.2, 4.1), (0, 1.0, 0.5 + 2.05), material="plaster", bevel=0.05)
# Front arcade at y -2.6..-1.4: five piers, four arches springing low, an architrave.
for i in range(5):
    mh.box((0.4, 1.2, 3.5), (-KW / 2 + 0.7 + i * (KW - 1.4) / 4, -2.0, 2.25), material="plaster", bevel=0.03)
for i in range(4):
    cx = -KW / 2 + 0.7 + (i + 0.5) * (KW - 1.4) / 4
    arch_ring(mh, cx, -2.0, 2.3, (KW - 1.4) / 4 - 0.4, 1.2)
mh.box((KW + 0.2, 0.25, 0.3), (0, -2.0, 3.85), material="wood", bevel=0.02)
# The pent eave sloping down to the front, high edge meeting the back wall's top.
mh.box((KW + 0.4, 7.33, 0.14), (0, 0.05, 4.35), (0.068, 0, 0), material="rooftile", bevel=0.02, grain=1)
# Goods under the roof: jar rows and blanket bolts on the counter.
for i in range(6):
    mh.cylinder(0.22, 0.5, (-KW / 2 + 1.4 + i * 2.1, 0.6, 0.75), (0, 0, 0), material="stone", segments=8, radius_top=0.16)
for i in range(3):
    mh.box((2.0, 0.5, 0.14), (-3 + i * 3.0, 1.8, 1.15), (0, 0.04 * (i % 2), 0), material="plaster_red", bevel=0.01, grain=1)
# Striped canvas awnings slope over the arcade, one cloth to each bay, front edge low.
for i in range(4):
    cx = -KW / 2 + 0.7 + (i + 0.5) * (KW - 1.4) / 4
    mh.box(((KW - 1.4) / 4 - 0.35, 1.7, 0.07), (cx, -2.45, 3.92), (0.34, 0, 0),
           material="plaster_red" if i % 2 else "plaster_warm", bevel=0.01, grain=1)
finish("market-hall", mh, (KW + 0.5, KD + 1.4, 4.8))

# ---- garden-with-pool: a walled garden, cross paths, a long pool, cypresses and orange trees ----------------------------
gp = Part("garden-with-pool", materials)
GW, GD = 22.0, 18.0
gp.box((GW + 0.6, 0.5, 1.1), (0, -GD / 2 - 0.1, 0.55), material="plaster", bevel=0.04)
gp.box((GW + 0.6, 0.5, 1.1), (0, GD / 2 + 0.1, 0.55), material="plaster", bevel=0.04)
gp.box((0.5, GD + 0.6, 1.1), (-GW / 2 - 0.1, 0, 0.55), material="plaster", bevel=0.04)
gp.box((0.5, GD + 0.6, 1.1), (GW / 2 + 0.1, 0, 0.55), material="plaster", bevel=0.04)
# Lawn, cross paths of gravel, and the long pool at the centre.
gp.box((GW - 1.0, GD - 1.0, 0.12), (0, 0, 0.05), material="leaf", bevel=0)
gp.box((GW - 1.0, 1.6, 0.1), (0, 0, 0.12), material="cobble", bevel=0)
gp.box((1.6, GD - 1.0, 0.1), (0, 0, 0.12), material="cobble", bevel=0)
gp.box((7.0, 2.6, 0.5), (0, 0, 0.25), material="stone", bevel=0.05)
gp.box((6.6, 2.2, 0.1), (0, 0, 0.45), material="water", bevel=0)
for sx in (-1, 1):
    for i in range(3):
        cypress(gp, sx * (GW / 2 - 2.5), -GD / 2 + 2.5 + i * 5.0, 5.5, 0.5)
        orange(gp, sx * (GW / 2 - 3.5), GD / 2 - 2.8 - i * 4.6, 3.0)
finish("garden-with-pool", gp, (GW + 1.2, GD + 1.2, 6.8))

# ---- fountain-court: a small paved court, a fountain at its heart, benches and corner cypresses ------------------------
fc = Part("fountain-court", materials)
FW = 14.0
fc.box((FW + 0.4, FW + 0.4, 0.14), (0, 0, 0.05), material="cobble", bevel=0)
fc.cylinder(3.0, 0.5, (0, 0, 0.3), (0, 0, 0), material="stone", segments=16, radius_top=2.8)
fc.cylinder(2.5, 0.1, (0, 0, 0.52), (0, 0, 0), material="water", segments=16)
fc.cylinder(0.35, 1.8, (0, 0, 1.4), (0, 0, 0), material="stone", segments=10)
fc.cylinder(1.1, 0.28, (0, 0, 2.35), (0, 0, 0), material="stone", segments=12, radius_top=0.9)
fc.cylinder(0.85, 0.08, (0, 0, 2.55), (0, 0, 0), material="water", segments=12)
# Four benches tangent to the kerb line and a cypress at each corner beyond it.
for i in range(4):
    a = i * math.pi / 2 + math.pi / 4
    fc.box((2.2, 0.5, 0.45), (math.cos(a) * (FW / 2 - 1.4), math.sin(a) * (FW / 2 - 1.4), 0.28), (0, 0, a + math.pi / 2), material="wood", bevel=0.03, grain=1)
for i in range(4):
    a = i * math.pi / 2 + math.pi / 4
    cypress(fc, math.cos(a) * (FW / 2 + 1.6), math.sin(a) * (FW / 2 + 1.6), 5.0, 0.5)
finish("fountain-court", fc, (FW + 4.0, FW + 4.0, 5.6))

# ---- orange-court: a walled court given over to orange trees in a loose grid -------------------------------------------------
oc = Part("orange-court", materials)
OW = 18.0
oc.box((OW + 0.5, 0.5, 1.1), (0, -OW / 2 - 0.1, 0.55), material="plaster", bevel=0.04)
oc.box((OW + 0.5, 0.5, 1.1), (0, OW / 2 + 0.1, 0.55), material="plaster", bevel=0.04)
oc.box((0.5, OW + 0.5, 1.1), (-OW / 2 - 0.1, 0, 0.55), material="plaster", bevel=0.04)
oc.box((0.5, OW + 0.5, 1.1), (OW / 2 + 0.1, 0, 0.55), material="plaster", bevel=0.04)
oc.box((OW - 0.8, OW - 0.8, 0.1), (0, 0, 0.04), material="earth", bevel=0)
for gx in (-1, 0, 1):
    for gy in (-1, 0, 1):
        orange(oc, gx * OW / 4, gy * OW / 4, 3.2)
finish("orange-court", oc, (OW + 1.2, OW + 1.2, 4.6))

# ---- pavilion: a small open kiosk — four posts, a pyramidal tile roof, a finial ------------------------------------------------
pv = Part("pavilion", materials)
for sx in (-1, 1):
    for sy in (-1, 1):
        pv.box((0.3, 0.3, 3.0), (sx * 1.9, sy * 1.9, 1.5), material="wood", bevel=0.03, grain=1)
for sy in (-1, 1):
    pv.box((4.6, 0.3, 0.3), (0, sy * 1.9, 2.9), material="wood", bevel=0.03, grain=0)
for sx in (-1, 1):
    pv.box((0.3, 4.6, 0.3), (sx * 1.9, 0, 2.9), material="wood", bevel=0.03, grain=0)
pyramid(pv, 5.4, 1.8, (0, 0, 3.0), material="rooftile")
pv.cylinder(0.07, 0.8, (0, 0, 4.9), (0, 0, 0), material="dark", segments=5, radius_top=0.04)
finish("pavilion", pv, (5.8, 5.8, 6.1))

# ---- terraced-garden: three planted terraces stepping up the slope, a stair and a channel --------------------------------
tg = Part("terraced-garden", materials)
TW = 20.0
levels = [(0.0, -2.8), (-6.4, -9.2), (-12.8, -15.6)]  # terrace i: y-centre, y-front... see below
ty = [0.0, -6.4, -12.8]
tz = [0.0, 1.1, 2.2]
for i in range(3):
    tg.box((TW - 1.0, 5.6, 0.5), (0, ty[i], tz[i] + 0.25), material="stone", bevel=0.05)
    tg.box((TW - 1.4, 5.2, 0.14), (0, ty[i], tz[i] + 0.52), material="leaf" if i % 2 else "earth", bevel=0)
# Retaining faces on the high side of each upper terrace.
for i in (1, 2):
    tg.box((TW - 1.0, 0.4, 1.1), (0, ty[i] + 2.85, (tz[i - 1] + tz[i]) / 2 + 0.75), material="stone", bevel=0.04)
# A stair up the middle and a narrow water channel along the top terrace.
for i in range(7):
    tg.box((1.6, 0.55, 0.16), (0, -0.9 - i * 1.85, 0.55 + i * 0.37), material="cobble", bevel=0)
tg.box((0.5, 5.0, 0.3), (TW / 2 - 2.0, -12.8, 2.9), material="stone", bevel=0.03)
tg.box((0.3, 4.6, 0.08), (TW / 2 - 2.0, -12.8, 3.05), material="water", bevel=0)
for i, (tx, tyy, tz0) in enumerate([(-6, -1.5, 0.0), (6, -1.5, 0.0), (-6, -7.9, 1.1), (6, -7.9, 1.1), (-6, -14.3, 2.2), (6, -14.3, 2.2)]):
    orange(tg, tx, tyy, 2.6, tz0 + 0.55)
finish("terraced-garden", tg, (TW + 0.8, 17.6, 4.2))

export_gltf(os.path.join(out_dir, "catalogue-culture.gltf"), [m["object"] for m in made.values()])
with open(os.path.join(out_dir, "catalogue-culture.kit.json"), "w") as kit:
    json.dump({"pieces": {n: {"footprint": m["footprint"], "triangles": m["triangles"]} for n, m in made.items()}}, kit, indent=1)
    kit.write("\n")
print("ART culture: exported", os.path.join(out_dir, "catalogue-culture.gltf"), flush=True)

if preview:
    layout = {"town-mosque": (-24, 0, 0), "madrasa": (-24, 26, 0), "bathhouse": (-8, 26, 0), "library": (-8, 40, 0), "market-hall": (8, 26, 0), "garden-with-pool": (26, 26, 0), "fountain-court": (8, 44, 0), "orange-court": (26, 44, 0), "pavilion": (42, 44, 0), "terraced-garden": (0, 58, 0)}
    for name, where in layout.items():
        made[name]["object"].location = where
    render_preview(preview, look_at=(6, 26, 3), distance=80, azimuth_deg=-30, elevation_deg=24, ground_material=materials["earth"])
    print("ART culture: preview", preview)

print("ART culture: " + ", ".join(f"{n} {m['triangles']}" for n, m in made.items()))
