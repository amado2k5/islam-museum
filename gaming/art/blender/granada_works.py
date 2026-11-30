"""Granada: the farm and industry catalogue. The estate's and the river's working buildings, as a kit of its own.

Run:  blender --background --factory-startup --python gaming/art/blender/granada_works.py -- <out dir> [preview.png]

One file, catalogue-works.gltf, in granada/ns/, each piece an object of its own name with its origin on the ground
at the middle of its footprint — the same frame the town, landmarks and castle kits use. The two wheels are a piece of
their own ("works-wheel"): the noria's and the watermill's share it, and the game turns the clone about the wheel's
axle, which is the piece's own x.

The shapes follow the north-star catalogue pictures (a granary, a threshing floor, an oil press, an irrigation noria,
a watermill, a pottery kiln, a silk workshop, a warehouse, a carpenter's yard, beehives): lime plaster and timber on
stone footings, tile roofs, worn edges from the bevels. A modeller's general picture of a farmed river valley, in the
historical-review ledger a reconstruction, pending review (entry HR-GR-07).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import bmesh  # noqa: E402
from common import Part, clear_scene, export_gltf, make_materials, render_preview, textures, triangles  # noqa: E402
from kit import gable_ends, roof_at  # noqa: E402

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
    print(f"ART works: {name}: {count} triangles, footprint {footprint[0]} by {footprint[1]} m, {footprint[2]} m high", flush=True)
    return obj


def cheap_opening(e, x, y_face, z, w, h, facing=-1, shutters=False):
    """A small window on a -y/+y wall, un-bevelled: a dark reveal and a wooden head."""
    y = y_face + facing * 0.02
    e.box((w, 0.06, h), (x, y, z), material="dark", bevel=0)
    e.box((w + 0.2, 0.1, 0.12), (x, y + facing * 0.03, z + h / 2 + 0.06), material="wood", bevel=0, grain=0)
    if shutters:
        for sx in (-1, 1):
            e.box((w / 2, 0.04, h), (x + sx * (w / 2 + w / 4 + 0.02), y + facing * 0.04, z), material="wood", bevel=0, grain=2)


def arch_ring(e, cx, y, spring, w, depth, material="stone"):
    """A round arch band `w` wide springing at height `spring`, `depth` thick, spanning x."""
    ro, ri = w / 2 + 0.14, max(w / 2 - 0.02, 0.05)
    n = 9
    pts = [(math.cos(math.pi * k / n) * ro, spring + math.sin(math.pi * k / n) * ro) for k in range(n + 1)]
    pts += [(math.cos(math.pi * k / n) * ri, spring + math.sin(math.pi * k / n) * ri) for k in range(n, -1, -1)]
    e.prism(pts, depth, (cx, y, 0), (0, 0, 0), material=material)


def raised_door(e, x, y_face, base, w, h, facing=-1):
    """A board door standing on a `base`-high footing: dark reveal, two leaves and a head."""
    y = y_face + facing * 0.03
    e.box((w, 0.08, h), (x, y, base + h / 2), material="wood", bevel=0.01, grain=2)
    e.box((0.1, 0.06, h), (x, y + facing * 0.02, base + h / 2), material="dark", bevel=0)
    for sx in (-1, 1):
        e.box((0.2, 0.2, h + 0.1), (x + sx * (w / 2 + 0.1), y + facing * 0.04, base + (h + 0.1) / 2), material="stone", bevel=0.03)
    e.box((w + 0.5, 0.22, 0.2), (x, y + facing * 0.04, base + h + 0.1), material="wood", bevel=0.02, grain=0)


# ---- granary: a long store with a hipped tile roof, vents and a double door -----------------------------------------
gr = Part("granary", materials)
GW, GD, GH = 15.0, 9.0, 5.4
BASE = 0.8
gr.box((GW + 0.4, GD + 0.4, BASE), (0, 0, BASE / 2), material="stone", bevel=0.07)
gr.box((GW, GD, GH), (0, 0, BASE + GH / 2), material="plaster", bevel=0.05)
gr.box((GW + 0.2, GD + 0.2, 0.3), (0, 0, BASE + GH - 0.3), material="plaster_warm", bevel=0.03)
raised_door(gr, 0, -GD / 2, BASE, 2.2, 2.6)
gable_ends(gr, GW, GD, BASE + GH, 0, 0, material="plaster")
roof_at(gr, GW, GD, BASE + GH, 0, 0)
for sx in (-1, 1):
    yf = -GD / 2 if sx < 0 else GD / 2
    for vx in (-GW / 4, 0, GW / 4):
        cheap_opening(gr, vx, yf, BASE + GH - 1.2, 0.5, 0.6, facing=-sx)
finish("granary", gr, (GW + 0.5, GD + 0.5, BASE + GH + 2.6))

# ---- threshing-floor: a low circular court of cobbles inside a stone kerb --------------------------------------------
tf = Part("threshing-floor", materials)
TF_R = 8.0
tf.cylinder(TF_R + 0.7, 0.42, (0, 0, 0.5), (0, 0, 0), material="stone", segments=24, radius_top=TF_R + 0.35)
tf.cylinder(TF_R, 0.16, (0, 0, 0.62), (0, 0, 0), material="cobble", segments=24, radius_top=TF_R - 0.4)
tf.cylinder(1.6, 0.5, (0, 0, 0.85), (0, 0, 0), material="earth", segments=10, radius_top=1.2)
for i in range(4):
    a = i * math.pi / 2 + math.pi / 4
    tf.box((0.7, 0.5, 1.1), (math.cos(a) * (TF_R - 0.6), math.sin(a) * (TF_R - 0.6), 0.75), (0, 0, -a), material="stone", bevel=0.05)
finish("threshing-floor", tf, (2 * TF_R + 1.4, 2 * TF_R + 1.4, 1.6))

# ---- oil-press: two posts and a beam, a hanging stone, the collecting basins ------------------------------------------
op = Part("oil-press", materials)
op.box((4.6, 3.4, 0.5), (0, 0, 0.25), material="stone", bevel=0.05)
for sx in (-1, 1):
    op.box((0.4, 0.4, 3.6), (sx * 1.7, 0, 0.5 + 1.8), material="wood", bevel=0.04, grain=1)
op.box((4.6, 0.45, 0.45), (0, 0, 4.3), material="wood", bevel=0.04, grain=0)
op.cylinder(0.16, 1.6, (0, 0, 3.3), (0, 0, 0), material="wood", segments=8)
op.cylinder(0.85, 0.7, (0, 0, 2.2), (0, 0, 0), material="stone", segments=10)
op.cylinder(0.55, 0.3, (0, -1.5, 0.62), (0, 0, 0), material="dark", segments=10)
op.cylinder(0.55, 0.3, (0, 1.3, 0.62), (0, 0, 0), material="dark", segments=10)
finish("oil-press", op, (4.8, 3.8, 5.0))

# ---- irrigation-noria: two standards and an axle beam; the wheel is the shared "works-wheel" piece ---------------------
ni = Part("irrigation-noria", materials)
for sx in (-1, 1):
    ni.box((0.5, 0.5, 3.6), (sx * 1.6, 0, 0.3 + 1.8), material="wood", bevel=0.04, grain=1)
    ni.box((1.4, 1.0, 0.4), (sx * 1.6, 0, 0.2), material="stone", bevel=0.05)
ni.box((4.4, 0.5, 0.5), (0, 0, 3.7), material="wood", bevel=0.04, grain=0)
ni.box((5.6, 1.2, 0.35), (0, -3.2, 0.45), material="stone", bevel=0.04)
ni.box((0.9, 4.0, 0.3), (2.6, 0.5, 4.0), material="wood", bevel=0.03, grain=1)
finish("irrigation-noria", ni, (5.8, 6.0, 4.2))

# ---- works-wheel: the wheel itself, origin at the axle, disc in the y-z plane, spokes, paddles and rim ---------------
wh = Part("works-wheel", materials)
R = 2.6
# The rims: a ring of short boxes tangent to the circle, on both faces of the disc.
for sy in (-1, 1):
    for i in range(16):
        a = i * math.pi / 8
        wh.box((0.14, 0.74, 0.14), (sy * 0.28, math.cos(a) * R, math.sin(a) * R), (a + math.pi / 2, 0, 0), material="wood", bevel=0.01, grain=0)
# Paddles round the rim: boards tangent to the circle, catching the water on the way down.
for i in range(10):
    a = i * math.pi / 5
    wh.box((0.62, 0.3, 0.55), (0, math.cos(a) * (R + 0.12), math.sin(a) * (R + 0.12)), (a, 0, 0), material="wood", bevel=0.02, grain=1)
# Spokes from the hub to the rim, and the hub itself on the axle.
for i in range(8):
    a = i * math.pi / 4
    wh.box((0.1, R * 0.92, 0.1), (0, math.cos(a) * R * 0.46, math.sin(a) * R * 0.46), (a, 0, 0), material="wood", bevel=0.01, grain=0)
wh.cylinder(0.34, 0.8, (0, 0, 0), (0, math.pi / 2, 0), material="wood", segments=10)
wh.cylinder(0.1, 1.0, (0, 0, 0), (0, math.pi / 2, 0), material="dark", segments=6)
finish("works-wheel", wh, (0.9, R * 2 + 0.6, R * 2 + 0.6))

# ---- watermill: a small mill house of stone and timber under a gable roof; its wheel is "works-wheel" -----------------
wm = Part("watermill", materials)
WW, WD, WH2 = 10.0, 7.0, 4.6
BASE2 = 0.7
wm.box((WW + 0.4, WD + 0.4, BASE2), (0, 0, BASE2 / 2), material="stone", bevel=0.06)
wm.box((WW, WD, WH2), (0, 0, BASE2 + WH2 / 2), material="plaster_red", bevel=0.05)
wm.box((WW + 0.2, WD + 0.2, 0.25), (0, 0, BASE2 + WH2 - 0.25), material="wood", bevel=0.03)
for sx in (-1, 1):
    wm.box((0.22, 0.22, WH2 + 0.5), (sx * (WW / 2 - 0.4), -WD / 2 - 0.1, BASE2 + (WH2 + 0.5) / 2), material="wood", bevel=0.02, grain=1)
wm.box((WW - 0.6, 0.24, 0.24), (0, -WD / 2 - 0.1, BASE2 + WH2 + 0.35), material="wood", bevel=0.02, grain=0)
raised_door(wm, 0, -WD / 2, BASE2, 1.1, 2.2)
for sx in (-1, 1):
    cheap_opening(wm, sx * WW / 4, -WD / 2, BASE2 + WH2 - 1.0, 0.55, 0.7)
    cheap_opening(wm, sx * WW / 4, WD / 2, BASE2 + WH2 - 1.0, 0.55, 0.7, facing=1)
gable_ends(wm, WW, WD, BASE2 + WH2, 0, 0, material="plaster_red")
roof_at(wm, WW, WD, BASE2 + WH2, 0, 0)
finish("watermill", wm, (WW + 0.6, WD + 0.6, BASE2 + WH2 + 2.4))

# ---- pottery-kiln: a beehive kiln of brick, a domed crown, a fire mouth and firing ports ------------------------------
kiln = Part("pottery-kiln", materials)
kiln.cylinder(2.4, 1.2, (0, 0, 0.6), (0, 0, 0), material="stone", segments=16, radius_top=2.1)
kiln.cylinder(2.1, 1.6, (0, 0, 1.9), (0, 0, 0), material="plaster_red", segments=16, radius_top=1.5)
kiln.cylinder(1.5, 1.2, (0, 0, 3.3), (0, 0, 0), material="plaster_red", segments=16, radius_top=0.7)
kiln.cylinder(0.75, 0.9, (0, 0, 4.5), (0, 0, 0), material="stone", segments=12, radius_top=0.5)
# Three firing arches across the curved front, their mouths following the belly, and a vent either side.
for ax in (-1.5, 0.0, 1.5):
    yf = -math.sqrt(max(2.26 ** 2 - ax * ax, 0.2)) - 0.03
    kiln.box((0.62, 0.18, 0.8), (ax, yf + 0.1, 0.85), material="dark", bevel=0.03)
    arch_ring(kiln, ax, yf - 0.05, 1.5, 0.95, 0.2, material="stone")
for sx in (-1, 1):
    kiln.box((0.14, 0.6, 0.55), (sx * 1.75, 0, 2.35), material="dark", bevel=0.02)
for i in range(5):
    a = math.pi * (0.2 + 0.6 * i / 4)
    kiln.box((0.16, 0.34, 0.3), (math.cos(a) * 1.72, math.sin(a) * 1.72, 3.6 + math.sin(a) * 0.3), (0, 0, a), material="dark", bevel=0)
finish("pottery-kiln", kiln, (5.4, 5.4, 5.6))

# ---- silk-workshop: a long workshop, open arcade front, drying racks under the eave --------------------------------------
sw = Part("silk-workshop", materials)
SW, SD, SH = 13.0, 7.0, 3.6
BASE3 = 0.5
sw.box((SW + 0.3, SD + 0.3, BASE3), (0, 0.8, BASE3 / 2), material="stone", bevel=0.06)
sw.box((SW, SD - 1.6, SH), (0, 0.8, BASE3 + SH / 2), material="plaster", bevel=0.05)
sw.box((SW, 0.25, 0.3), (0, -SD / 2 + 0.75, BASE3 + SH - 0.15), material="plaster_warm", bevel=0.02)
for i in range(5):
    sw.box((0.42, 1.5, SH - 0.3), (-SW / 2 + 0.6 + i * (SW - 1.2) / 4, -SD / 2 + 0.75, BASE3 + (SH - 0.3) / 2), material="plaster", bevel=0.03)
for i in range(4):
    cx = -SW / 2 + 0.6 + (i + 0.5) * (SW - 1.2) / 4
    arch_ring(sw, cx, -SD / 2 + 0.75, 2.2, (SW - 1.2) / 4 - 0.42, 1.5)
# The roof runs the whole depth; the front stands open beneath it, the racks drying in the shade of the eave.
roof_at(sw, SW, SD + 0.8, BASE3 + SH, 0, 0.3)
gable_ends(sw, SW, SD + 0.8, BASE3 + SH, 0, 0.3, material="plaster")
for i, rx in enumerate((-SW / 2 + 1.6, SW / 2 - 1.6)):
    for px in (-0.7, 0.7):
        sw.box((0.16, 0.16, 2.0), (rx + px, -SD / 2 + 0.5, BASE3 + 1.0), material="wood", bevel=0.01, grain=1)
    sw.box((1.7, 0.08, 0.08), (rx, -SD / 2 + 0.5, BASE3 + 2.0), material="wood", bevel=0.01, grain=0)
    sw.box((1.4, 0.03, 1.5), (rx, -SD / 2 + 0.5, BASE3 + 1.1), material="plaster_warm", bevel=0.01, grain=0)
raised_door(sw, 0, SD / 2 - 0.1, BASE3, 1.0, 2.1, facing=1)
finish("silk-workshop", sw, (SW + 0.5, SD + 1.0, BASE3 + SH + 2.6))

# ---- warehouse: a big gabled store, board doors, a hoist beam over the doorway ---------------------------------------------
wh2 = Part("warehouse", materials)
WW2, WD2, WH3 = 16.0, 10.0, 6.0
BASE4 = 0.8
wh2.box((WW2 + 0.4, WD2 + 0.4, BASE4), (0, 0, BASE4 / 2), material="stone", bevel=0.07)
wh2.box((WW2, WD2, WH3), (0, 0, BASE4 + WH3 / 2), material="plaster_warm", bevel=0.05)
# A jettied upper storey on a timber frame: the inn's galleried face, small windows, a pent eave.
JZ = BASE4 + WH3 * 0.55
wh2.box((WW2 + 0.7, WD2 + 0.6, 0.22), (0, 0.05, JZ), material="wood", bevel=0.02, grain=1)
for i in range(7):
    wx = -WW2 / 2 + 0.9 + i * (WW2 - 1.8) / 6
    wh2.box((0.15, 0.15, JZ - BASE4 - 0.15), (wx, -WD2 / 2 - 0.18, BASE4 + (JZ - BASE4 - 0.15) / 2), material="wood", bevel=0.01, grain=1)
for i in range(6):
    cheap_opening(wh2, -WW2 / 2 + 1.3 + i * (WW2 - 2.6) / 5, -WD2 / 2 - 0.26, JZ + 1.0, 0.5, 0.65, facing=-1)
for sx in (-1, 1):
    wh2.box((1.7, 0.16, 3.2), (sx * 0.9, -WD2 / 2 - 0.05, BASE4 + 1.6), material="wood", bevel=0.03, grain=2)
    wh2.box((1.7, 0.08, 0.4), (sx * 0.9, -WD2 / 2 - 0.08, BASE4 + 2.9), material="wood", bevel=0.02, grain=0)
wh2.box((5.6, 0.3, 0.3), (0, -WD2 / 2 - 1.6, BASE4 + WH3 + 0.4), material="wood", bevel=0.03, grain=0)
for sx in (-1, 1):
    wh2.box((0.24, 0.24, WH3 + 0.4), (sx * 2.6, -WD2 / 2 - 1.6, BASE4 + (WH3 + 0.4) / 2), material="wood", bevel=0.02, grain=1)
wh2.cylinder(0.06, 0.9, (0, -WD2 / 2 - 1.6, BASE4 + WH3 - 0.3), (0, 0, 0), material="dark", segments=6)
for sx in (-1, 1):
    cheap_opening(wh2, sx * WW2 / 3, WD2 / 2, BASE4 + WH3 - 1.4, 0.6, 0.8, facing=1)
gable_ends(wh2, WW2, WD2, BASE4 + WH3, 0, 0, material="plaster_warm")
roof_at(wh2, WW2, WD2, BASE4 + WH3, 0, 0)
finish("warehouse", wh2, (WW2 + 0.6, WD2 + 2.4, BASE4 + WH3 + 2.4))

# ---- carpenter-yard: an open yard — lean-to shed, log pile, bench and plank stack -------------------------------------------
cy = Part("carpenter-yard", materials)
for px in (-3.4, 0, 3.4):
    cy.box((0.24, 0.24, 3.0), (px, 1.6, 1.5), material="wood", bevel=0.02, grain=1)
cy.box((7.6, 0.2, 0.2), (0, 1.6, 3.0), material="wood", bevel=0.02, grain=0)
cy.box((8.2, 3.0, 0.12), (0, 0.6, 3.55), (0.49, 0, 0), material="wood", bevel=0.02, grain=1)
cy.box((8.2, 0.12, 0.12), (0, 2.15, 3.05), material="wood", bevel=0.02, grain=0)
for i in range(5):
    cy.cylinder(0.32, 4.6, (-1.8 + i * 0.85, 0.2, 0.42), (0, math.pi / 2, 0), material="wood", segments=8)
for i in range(4):
    cy.cylinder(0.3, 4.6, (-1.35 + i * 0.85, 0.2, 1.0), (0, math.pi / 2, 0), material="wood", segments=8)
cy.box((2.6, 1.0, 0.16), (2.4, -1.4, 1.05), material="wood", bevel=0.03, grain=1)
for sx in (-1, 1):
    cy.box((0.2, 0.8, 0.9), (2.4 + sx * 1.1, -1.4, 0.45), material="wood", bevel=0.02, grain=1)
for i in range(4):
    cy.box((1.8, 0.5, 0.09), (-2.8, -1.9 - i * 0.55, 0.5 + i * 0.1), (0, 0.06 * (i % 2), 0), material="wood", bevel=0.01, grain=1)
finish("carpenter-yard", cy, (8.4, 4.6, 3.6))

# ---- beehives: a row of straw skeps on low stands ------------------------------------------------------------
bh = Part("beehives", materials)
for i in range(5):
    hx = -3.6 + i * 1.8
    bh.cylinder(0.14, 0.5, (hx, 0, 0.25), (0, 0, 0), material="wood", segments=6)
    bh.cylinder(0.62, 0.9, (hx, 0, 0.85), (0, 0, 0), material="earth", segments=12, radius_top=0.18)
    bh.cylinder(0.16, 0.3, (hx, 0, 1.45), (0, 0, 0), material="earth", segments=8, radius_top=0.1)
    bh.box((0.2, 0.14, 0.2), (hx, -0.55, 0.75), material="dark", bevel=0)
finish("beehives", bh, (9.4, 1.6, 1.8))

export_gltf(os.path.join(out_dir, "catalogue-works.gltf"), [m["object"] for m in made.values()])
with open(os.path.join(out_dir, "catalogue-works.kit.json"), "w") as kit:
    json.dump({"pieces": {n: {"footprint": m["footprint"], "triangles": m["triangles"]} for n, m in made.items()}}, kit, indent=1)
    kit.write("\n")
print("ART works: exported", os.path.join(out_dir, "catalogue-works.gltf"), flush=True)

if preview:
    layout = {"granary": (-26, -6, 0), "warehouse": (-26, 8, 0), "threshing-floor": (-10, 12, 0), "oil-press": (8, -10, 0), "irrigation-noria": (22, 10, 0), "works-wheel": (22, 10, 3.4), "watermill": (38, 6, 0), "pottery-kiln": (-2, 24, 0), "silk-workshop": (-16, 24, 0), "carpenter-yard": (8, 24, 0), "beehives": (22, 24, 0)}
    for name, where in layout.items():
        made[name]["object"].location = where
    render_preview(preview, look_at=(4, 8, 3), distance=75, azimuth_deg=-30, elevation_deg=22, ground_material=materials["earth"])
    print("ART works: preview", preview)

print("ART works: " + ", ".join(f"{n} {m['triangles']}" for n, m in made.items()))
