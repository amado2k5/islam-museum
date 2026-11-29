"""Granada: the castle catalogue. The hill's wall pieces and the buildings within them, as a kit of its own.

Run:  blender --background --factory-startup --python gaming/art/blender/granada_castle.py -- <out dir> [preview.png]

One file, catalogue-castle.gltf, in a folder of its own (granada/ns/), each piece an object of its own name with its
origin on the ground at the middle of its footprint. x runs along a piece's front, y from the front (negative) to the
back, z up — the same frame the town and landmarks kits use, so the pieces stand where the valley's wall grid puts
them. The wall piece is ten metres long like the town kit's, so the grid's stretch still fits it.

The shapes follow the north-star catalogue pictures (a rammed-earth wall on a stone footing, square wall towers, a
gatehouse with a horseshoe arch, a keep, a courtyard of arcaded galleries round a pool, palace wings, a barbican and a
watchtower): red-ochre walls on stone, whitewashed galleries, tiled eaves, dark timber doors. They are a modeller's
general picture of a fortified palace of the western Mediterranean and copy no building; in the historical-review
ledger they are a reconstruction, pending review (entry HR-GR-06).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import bmesh  # noqa: E402
from common import Part, clear_scene, export_gltf, make_materials, render_preview, textures, triangles  # noqa: E402
from kit import PITCH, door, gable_ends, merlons, opening, pyramid, roof_at, roof_y  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out_dir = os.path.abspath(argv[0]) if argv else os.path.abspath("gaming/media/models/granada/ns")
preview = os.path.abspath(argv[1]) if len(argv) > 1 else None

clear_scene()
materials = make_materials(textures(os.path.join(out_dir, "_work")))
made = {}


def finish(name, part, footprint):
    obj = part.build()
    count = triangles([obj])
    footprint = tuple(round(v, 2) for v in footprint)
    made[name] = {"object": obj, "footprint": footprint, "triangles": count}
    print(f"ART castle: {name}: {count} triangles, footprint {footprint[0]} by {footprint[1]} m, {footprint[2]} m high", flush=True)
    return obj


def cheap_opening(e, x, y_face, z, w, h, facing=-1, shutters=False):
    """A small window on a -y/+y wall, un-bevelled: a dark reveal and a wooden head."""
    y = y_face + facing * 0.02
    e.box((w, 0.06, h), (x, y, z), material="dark", bevel=0)
    e.box((w + 0.2, 0.1, 0.12), (x, y + facing * 0.03, z + h / 2 + 0.06), material="wood", bevel=0, grain=0)
    if shutters:
        for sx in (-1, 1):
            e.box((w / 2, 0.04, h), (x + sx * (w / 2 + w / 4 + 0.02), y + facing * 0.04, z), material="wood", bevel=0, grain=2)


def cheap_opening_x(e, y, x_face, z, w, h, facing=-1):
    """As cheap_opening, on a wall that faces -x or +x."""
    x = x_face + facing * 0.02
    e.box((0.06, w, h), (x, y, z), material="dark", bevel=0)
    e.box((0.1, w + 0.2, 0.12), (x + facing * 0.03, y, z + h / 2 + 0.06), material="wood", bevel=0, grain=0)


def arch_ring(e, cx, y, spring, w, depth, material="stone", rot=(0, 0, 0)):
    """A round arch band `w` wide springing at height `spring`, `depth` thick; `rot` turns it to span y instead of x."""
    ro, ri = w / 2 + 0.14, max(w / 2 - 0.02, 0.05)
    n = 9
    pts = [(math.cos(math.pi * k / n) * ro, spring + math.sin(math.pi * k / n) * ro) for k in range(n + 1)]
    pts += [(math.cos(math.pi * k / n) * ri, spring + math.sin(math.pi * k / n) * ri) for k in range(n, -1, -1)]
    e.prism(pts, depth, (cx, y, 0), rot, material=material)


def arcade(e, x0, x1, y_face, depth, spring, top, bays=3, pier=0.5, material="plaster"):
    """An open arcade on a -y/+y face: square piers, arch bands, a band to `top`. Symmetric in y, so it serves both faces."""
    span = x1 - x0
    ys = y_face + depth / 2
    for i in range(bays + 1):
        e.box((pier, depth, spring), (x0 + i * span / bays, ys, spring / 2), material=material, bevel=0.03)
    crown = None
    for i in range(bays):
        cx = x0 + (i + 0.5) * span / bays
        bw = span / bays - pier
        arch_ring(e, cx, ys, spring, bw, depth)
        crown = spring + bw / 2 + 0.14
    if crown is not None and crown < top:
        e.box((span, depth, top - crown), (x0 + span / 2, ys, (crown + top) / 2), material=material, bevel=0.02)


def arcade_y(e, y0, y1, x_face, depth, spring, top, bays=3, pier=0.5, material="plaster"):
    """As arcade(), on a -x/+x face: piers along y, arch bands spanning y."""
    span = y1 - y0
    xs = x_face + depth / 2
    for i in range(bays + 1):
        e.box((depth, pier, spring), (xs, y0 + i * span / bays, spring / 2), material=material, bevel=0.03)
    crown = None
    for i in range(bays):
        cy = y0 + (i + 0.5) * span / bays
        bw = span / bays - pier
        # The arch's outline lies in x-z and is extruded along y; a quarter turn lays it along y, its depth along x.
        arch_ring(e, xs, cy, spring, bw, depth, rot=(0, 0, math.pi / 2))
        crown = spring + bw / 2 + 0.14
    if crown is not None and crown < top:
        e.box((depth, span, top - crown), (xs, y0 + span / 2, (crown + top) / 2), material=material, bevel=0.02)


def merlon_square(e, w, at, material="plaster_red", size=(1.0, 0.45, 0.8), gap=2.0):
    """Merlons on all four sides of a square top of width `w`, centred on `at` (x, y, z of their feet)."""
    for along in ("x", "y"):
        for s in (-1, 1):
            off = s * (w / 2 - 0.3)
            at2 = (at[0] + off, at[1], at[2]) if along == "y" else (at[0], at[1] + off, at[2])
            merlons(e, w - 1.2, at2, along, material=material, size=size, gap=gap)


def slit(e, x, y_face, z, h=1.7, facing=-1):
    """A narrow unglazed lookout slit on a -y/+y wall."""
    cheap_opening(e, x, y_face, z, 0.34, h, facing=facing)


# ---- wall-segment: a length of curtain wall on the grid ---------------------------------------------------------
WL, WT, WH = 10.0, 1.7, 6.6
w = Part("wall-segment", materials)
w.box((WL + 0.3, WT + 0.6, 1.1), (0, 0, 0.55), material="stone", bevel=0.07)
w.box((WL, WT, WH), (0, 0, 1.1 + WH / 2), material="plaster_red", bevel=0.05)
# The wall walk: a low inner parapet on the town side, the outer edge left open behind the merlons.
w.box((WL, 0.35, 0.8), (0, WT / 2 - 0.18, 1.1 + WH + 0.4), material="plaster_red", bevel=0.03)
w.box((WL, 0.3, 0.35), (0, -WT / 2 + 0.15, 1.1 + WH + 0.95), material="plaster_red", bevel=0.02)
merlons(w, WL - 1.4, (0, -WT / 2 + 0.15, 1.1 + WH + 1.15), "x", material="plaster_red", size=(1.0, 0.4, 0.75), gap=2.0)
# The ends are plain thickness: the merlons stop short of them.
finish("wall-segment", w, (WL, WT + 0.6, 1.1 + WH + 1.9))

# ---- tower: a square wall tower on a spread foot -----------------------------------------------------------------
TW, TH = 6.4, 12.5
t = Part("tower", materials)
t.box((TW + 0.9, TW + 0.9, 1.9), (0, 0, 0.95), material="stone", bevel=0.09)
t.box((TW, TW, TH), (0, 0, 1.9 + TH / 2), material="plaster_red", bevel=0.06)
t.box((TW + 0.4, TW + 0.4, 0.4), (0, 0, 1.9 + TH - 2.4), material="stone", bevel=0.05)
# The head: a wider slab carrying the merlons, a timber door in the foot, lookouts near the top.
t.box((TW + 0.8, TW + 0.8, 0.7), (0, 0, 1.9 + TH + 0.35), material="plaster_red", bevel=0.04)
merlon_square(t, TW + 0.4, (0, 0, 1.9 + TH + 0.7), material="plaster_red", size=(1.0, 0.45, 0.85), gap=2.1)
for face in (-1, 1):
    slit(t, 0, face * TW / 2, 1.9 + TH - 3.4, facing=face)
    slit(t, face * TW / 5, face * TW / 2, 1.9 + TH - 5.6, facing=face)
    cheap_opening_x(t, 0, face * TW / 2, 1.9 + TH - 4.4, 0.6, 1.4, facing=face)
door(t, 0, -TW / 2, 1.2, 2.3)
finish("tower", t, (TW + 0.9, TW + 0.9, 1.9 + TH + 1.55))

# ---- gate: two square towers joined by a gatehouse, one deep horseshoe arch, closed timber doors -----------------
GW, GD, GH = 10.4, 3.6, 9.6
PASS_W, PASS_H = 3.0, 3.4
g = Part("gate", materials)
for sx in (-1, 1):
    cx = sx * (PASS_W / 2 + (GW - PASS_W) / 4)
    w2 = (GW - PASS_W) / 2
    g.box((w2 + 0.7, GD + 0.7, 1.5), (cx, 0, 0.75), material="stone", bevel=0.08)
    g.box((w2, GD, GH - 2.2), (cx, 0, 1.5 + (GH - 2.2) / 2), material="plaster_red", bevel=0.05)
    g.box((w2 + 0.4, GD + 0.4, 0.4), (cx, 0, GH - 0.9), material="plaster_red", bevel=0.04)
    merlon_square(g, w2 - 0.3, (cx, 0, GH - 0.7), material="plaster_red", size=(0.9, 0.4, 0.75), gap=1.9)
    slit(g, cx, -GD / 2, GH - 3.4)
    slit(g, cx, GD / 2, GH - 4.6, facing=1)
# The gatehouse block over the passage, between the towers' inner faces.
GH_H = GH - PASS_H - 1.4
g.box((PASS_W + 1.0, GD, GH_H), (0, 0, PASS_H + 0.9 + GH_H / 2), material="plaster_red", bevel=0.04)
# The dark of the passage, and the horseshoe arch of voussoirs on both faces.
g.box((PASS_W, GD - 0.7, PASS_H), (0, 0, PASS_H / 2), material="dark", bevel=0)
for face in (-1, 1):
    for k in range(11):
        ang = math.pi * (k + 0.5) / 11
        r = PASS_W / 2 + 0.28
        g.box((0.55, 0.42, 0.55), (math.cos(ang) * r, face * (GD / 2 + 0.06), PASS_H + math.sin(ang) * r), (0, -(ang - math.pi / 2), 0), material="stone", bevel=0.04)
    g.prism([(-PASS_W / 2, 0)] + [(math.cos(math.pi * (1 - k / 10)) * PASS_W / 2, math.sin(math.pi * k / 10) * PASS_W / 2) for k in range(1, 10)] + [(PASS_W / 2, 0)], 0.3, (0, face * (GD / 2 - 0.45), PASS_H), material="dark")
# Closed heavy timber doors, a little proud of the faces.
for face in (-1, 1):
    for sx in (-1, 1):
        g.box((PASS_W / 2 - 0.05, 0.16, PASS_H - 0.1), (sx * PASS_W / 4 - (0.02 if sx < 0 else -0.02), face * (GD / 2 - 0.55), PASS_H / 2 + 0.05), (0, sx * face * 0.03, 0), material="wood", bevel=0.02, grain=2)
    g.box((PASS_W + 0.3, 0.2, 0.3), (0, face * (GD / 2 - 0.5), PASS_H + 0.1), material="wood", bevel=0.02, grain=0)
# Merlons on the gatehouse's own head, on both faces.
for face in (-1, 1):
    merlons(g, PASS_W + 0.6, (0, face * (GD / 2 - 0.2), PASS_H + 0.9 + GH_H + 0.02), "x", material="plaster_red", size=(0.9, 0.4, 0.75), gap=1.8)
finish("gate", g, (GW + 0.8, GD + 0.8, GH + 1.2))

# ---- keep: a compact square keep, stepped terraces, corner turrets, one timber door ------------------------------
KW, KH1, KH2 = 14.0, 7.0, 4.2
k = Part("keep", materials)
k.box((KW + 0.8, KW + 0.8, 2.0), (0, 0, 1.0), material="stone", bevel=0.09)
k.box((KW, KW, KH1), (0, 0, 2.0 + KH1 / 2), material="plaster_red", bevel=0.06)
# A string course and the first terrace.
k.box((KW + 0.25, KW + 0.25, 0.35), (0, 0, 2.0 + KH1 - 0.4), material="stone", bevel=0.04)
k.box((KW - 3.2, KW - 3.2, KH2), (0, 0, 2.0 + KH1 + KH2 / 2), material="plaster_red", bevel=0.05)
# Corner turrets, a little taller than the second terrace, each with its own head of merlons.
for sx in (-1, 1):
    for sy in (-1, 1):
        tx, ty = sx * (KW / 2 - 1.6), sy * (KW / 2 - 1.6)
        k.box((3.0, 3.0, 2.0), (tx, ty, 0.0), material="stone", bevel=0.06)
        k.box((2.6, 2.6, KH1 + KH2 + 1.6), (tx, ty, 2.0 + (KH1 + KH2 + 1.6) / 2), material="plaster_red", bevel=0.05)
        k.box((3.0, 3.0, 0.5), (tx, ty, 2.0 + KH1 + KH2 + 1.35), material="plaster_red", bevel=0.04)
        merlon_square(k, 2.7, (tx, ty, 2.0 + KH1 + KH2 + 1.6), material="plaster_red", size=(0.9, 0.4, 0.75), gap=1.8)
# The top terrace's own parapet and merlons.
k.box((KW - 3.2, 0.35, 0.7), (0, -(KW - 3.2) / 2 + 0.18, 2.0 + KH1 + KH2 + 0.35), material="plaster_red", bevel=0.03)
merlons(k, KW - 4.0, (0, -(KW - 3.2) / 2 + 0.18, 2.0 + KH1 + KH2 + 0.7), "x", material="plaster_red", size=(1.0, 0.4, 0.75), gap=2.0)
# Lookouts on the lower storey, the door on the front.
for sx in (-1, 1):
    slit(k, sx * KW / 4, -KW / 2, 4.6)
    slit(k, sx * KW / 4, KW / 2, 4.6, facing=1)
door(k, 0, -KW / 2, 1.4, 2.6, arch=True)
finish("keep", k, (KW + 0.8, KW + 0.8, 2.0 + KH1 + KH2 + 3.4))

# ---- courtyard: a court of four arcaded galleries round a blue-green pool ----------------------------------------
CW, CD = 24.0, 16.0       # the whole assembly
GWID, GH2 = 3.4, 3.1      # a gallery's depth and wall height
c = Part("courtyard", materials)
# The court's floor and the pool with its stone rim.
c.box((CW - 2 * GWID, CD - 2 * GWID, 0.14), (0, 0, 0.55), material="cobble", bevel=0)
for sx in (-1, 1):
    for sy in (-1, 1):
        c.box((1.7, 0.24, 0.42), (sx * 0.8, 0.3 + sy * 0.8, 0.82), material="stone", bevel=0.03)
c.box((10.0, 5.4, 0.3), (0, 0.4, 0.85), material="stone", bevel=0.04)
c.box((9.0, 4.4, 0.07), (0, 0.4, 1.12), material="water", bevel=0)
# Four galleries: an outer red-ochre wall, an arcade of square piers on the court side, a tiled pent eave.
# `face` is the way the court lies from the bar: +1 toward +y/+x, -1 toward -y/-x.
def gallery(x0, x1, y0, y1, face):
    """One gallery bar."""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    w, d = x1 - x0, y1 - y0
    along_x = w >= d
    c.box((w, d, GH2), (cx, cy, 0.62 + GH2 / 2), material="plaster_red", bevel=0.04)
    slope = math.radians(14)
    if along_x:
        # The pent roof runs from the outer wall down toward the court.
        c.box((w + 0.3, (d + 0.5) / math.cos(slope), 0.14), (cx, cy, GH2 + 0.65), (-face * slope, 0, 0), material="rooftile", bevel=0.02, grain=1)
        bays = max(4, round(w / 2.6))
        arcade(c, x0 + 0.4, x1 - 0.4, (y1 - 0.9) if face > 0 else y0, 0.9, 2.0, 3.35, bays=bays, pier=0.45)
    else:
        c.box(((w + 0.5) / math.cos(slope), d + 0.3, 0.14), (cx, cy, GH2 + 0.65), (0, face * slope, 0), material="rooftile", bevel=0.02, grain=0)
        bays = max(2, round(d / 2.6))
        arcade_y(c, y0 + 0.4, y1 - 0.4, (x1 - 0.9) if face > 0 else x0, 0.9, 2.0, 3.35, bays=bays, pier=0.45)


in_x, in_y = CW / 2 - GWID, CD / 2 - GWID
gallery(-CW / 2, CW / 2, -CD / 2, -CD / 2 + GWID, 1)      # south gallery, court to its +y
gallery(-CW / 2, CW / 2, CD / 2 - GWID, CD / 2, -1)      # north gallery, court to its -y
gallery(-CW / 2, -CW / 2 + GWID, -in_y, in_y, 1)         # west gallery, court to its +x
gallery(CW / 2 - GWID, CW / 2, -in_y, in_y, -1)          # east gallery, court to its -x
finish("courtyard", c, (CW + 0.6, CD + 0.6, GH2 + 1.6))

# ---- palace-wing: a two-storey block, open arcade below, low tiled roof, a small square end tower ----------------
WW, WD, WH1, WH2 = 15.0, 7.6, 3.0, 2.9
v = Part("palace-wing", materials)
v.box((WW + 0.2, WD + 0.2, 0.7), (0, 0, 0.35), material="stone", bevel=0.06)
v.box((WW, WD - 1.2, WH1), (0, 0.6, WH1 / 2), material="plaster", bevel=0.05)
arcade(v, -WW / 2 + 0.5, WW / 2 - 0.5, -WD / 2, 1.1, 1.9, WH1, bays=5, pier=0.5)
v.box((WW, 0.2, 0.2), (0, -WD / 2 + 0.55, WH1 - 0.15), material="wood", bevel=0.02, grain=0)
v.box((WW, WD, WH2), (0, 0, WH1 + WH2 / 2), material="plaster", bevel=0.05)
v.box((WW + 0.15, WD + 0.15, 0.18), (0, 0, WH1 + WH2 - 0.3), material="plaster_warm", bevel=0.02)
for x in (-WW / 2 + 2.4, 0, WW / 2 - 2.4):
    cheap_opening(v, x, -WD / 2, WH1 + 1.35, 0.75, 1.1)
cheap_opening(v, WW / 4, WD / 2, WH1 + 1.35, 0.7, 1.0, facing=1)
gable_ends(v, WW, WD, WH1 + WH2, 0, 0, material="plaster")
roof_at(v, WW, WD, WH1 + WH2, 0, 0)
# The small square end tower at the wing's east end, with its own head and merlons.
tx = WW / 2 - 1.9
v.box((3.6, 3.6, 0.8), (tx, WD / 2 - 2.2, 0.4), material="stone", bevel=0.07)
v.box((3.2, 3.2, WH1 + WH2 + 2.4), (tx, WD / 2 - 2.2, 0.8 + (WH1 + WH2 + 2.4) / 2), material="plaster_red", bevel=0.05)
v.box((3.6, 3.6, 0.5), (tx, WD / 2 - 2.2, 0.8 + WH1 + WH2 + 2.15), material="plaster_red", bevel=0.04)
merlon_square(v, 3.4, (tx, WD / 2 - 2.2, 0.8 + WH1 + WH2 + 2.4), material="plaster_red", size=(0.9, 0.4, 0.75), gap=1.8)
slit(v, tx, WD / 2 - 3.85, 0.8 + WH1 + 1.2, facing=1)
finish("palace-wing", v, (WW + 0.6, WD + 1.4, 0.8 + WH1 + WH2 + 3.2))

# ---- barbican: a low bent enclosure before the gate, one watch turret, a closed outer gate -----------------------
BW, BD = 13.0, 9.0
b = Part("barbican", materials)
bh = 3.1
# The two side walls and the outer wall, leaving the inner side open to the curtain; the passage floor.
b.box((BW, 0.5, bh), (0, -BD / 2 + 0.25, bh / 2), material="plaster_red", bevel=0.04)
b.box((0.5, BD, bh), (-BW / 2 + 0.25, 0, bh / 2), material="plaster_red", bevel=0.04)
b.box((0.5, BD, bh), (BW / 2 - 0.25, 0, bh / 2), material="plaster_red", bevel=0.04)
b.box((BW - 1.0, BD - 0.8, 0.12), (0, -0.2, 0.1), material="earth", bevel=0)
# The outer gate in the outer wall: stone jambs, a timber door, a small arch band.
b.box((0.6, 0.7, 2.6), (-1.5, -BD / 2 + 0.25, 1.3), material="stone", bevel=0.05)
b.box((0.6, 0.7, 2.6), (1.5, -BD / 2 + 0.25, 1.3), material="stone", bevel=0.05)
b.box((2.6, 0.14, 2.3), (0, -BD / 2 + 0.1, 1.15), material="wood", bevel=0.02, grain=2)
arch_ring(b, 0, -BD / 2 + 0.25, 2.3, 2.4, 0.5)
# Merlons along the three walls: the outer wall and the two sides; the inner side stays open to the curtain.
merlons(b, BW - 1.0, (0, -BD / 2 + 0.25, bh + 0.35), "x", material="plaster_red", size=(0.9, 0.4, 0.7), gap=2.0)
for sx in (-1, 1):
    merlons(b, BD - 1.0, (sx * (BW / 2 - 0.25), 0, bh + 0.35), "y", material="plaster_red", size=(0.9, 0.4, 0.7), gap=2.0)
# The watch turret at the outer corner, square, with a head and merlons.
tx, ty = -BW / 2 + 0.25, -BD / 2 + 0.25
b.box((3.2, 3.2, 0.9), (tx, ty, 0.45), material="stone", bevel=0.07)
b.box((2.8, 2.8, 5.6), (tx, ty, 0.9 + 2.8), material="plaster_red", bevel=0.05)
b.box((3.1, 3.1, 0.45), (tx, ty, 0.9 + 5.6 + 0.22), material="plaster_red", bevel=0.04)
merlon_square(b, 3.0, (tx, ty, 0.9 + 5.6 + 0.45), material="plaster_red", size=(0.9, 0.4, 0.7), gap=1.8)
slit(b, tx, ty - 1.45, 0.9 + 4.2)
finish("barbican", b, (BW + 0.5, BD + 0.5, 0.9 + 5.6 + 1.2))

# ---- watchtower: a slender square tower on a stone foot ------------------------------------------------------------
WW2, WH3 = 4.2, 12.0
s = Part("watchtower", materials)
s.box((WW2 + 0.8, WW2 + 0.8, 1.6), (0, 0, 0.8), material="stone", bevel=0.08)
s.box((WW2, WW2, WH3), (0, 0, 1.6 + WH3 / 2), material="plaster_red", bevel=0.05)
s.box((WW2 + 0.3, WW2 + 0.3, 0.35), (0, 0, 1.6 + WH3 - 1.8), material="stone", bevel=0.04)
s.box((WW2 + 0.6, WW2 + 0.6, 0.55), (0, 0, 1.6 + WH3 + 0.27), material="plaster_red", bevel=0.04)
merlon_square(s, WW2 + 0.3, (0, 0, 1.6 + WH3 + 0.55), material="plaster_red", size=(0.85, 0.4, 0.7), gap=1.9)
for face in (-1, 1):
    slit(s, 0, face * WW2 / 2, 1.6 + WH3 - 1.2, h=1.2, facing=face)
    slit(s, face * WW2 / 5, face * WW2 / 2, 1.6 + WH3 - 3.0, h=1.0, facing=face)
    cheap_opening_x(s, 0, face * WW2 / 2, 1.6 + WH3 - 2.1, 0.9, 1.0, facing=face)
door(s, 0, -WW2 / 2, 0.95, 2.0)
finish("watchtower", s, (WW2 + 0.8, WW2 + 0.8, 1.6 + WH3 + 1.25))

export_gltf(os.path.join(out_dir, "catalogue-castle.gltf"), [m["object"] for m in made.values()])
with open(os.path.join(out_dir, "catalogue-castle.kit.json"), "w") as kit:
    json.dump({"pieces": {n: {"footprint": m["footprint"], "triangles": m["triangles"]} for n, m in made.items()}}, kit, indent=1)
    kit.write("\n")
print("ART castle: exported", os.path.join(out_dir, "catalogue-castle.gltf"), flush=True)

if preview:
    layout = {"wall-segment": (-30, -8, 0), "tower": (-20, 6, 0), "gate": (-8, 6, 0), "barbican": (-8, -14, 0), "keep": (14, 8, 0), "courtyard": (34, -6, 0), "palace-wing": (16, -22, 0), "watchtower": (34, 10, 0)}
    for name, where in layout.items():
        made[name]["object"].location = where
    render_preview(preview, look_at=(4, -4, 5), distance=78, azimuth_deg=-30, elevation_deg=22, ground_material=materials["earth"])
    print("ART castle: preview", preview)

print("ART castle: " + ", ".join(f"{n} {m['triangles']}" for n, m in made.items()))
