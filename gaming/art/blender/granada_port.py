"""Granada: the port kit — the quay, two warehouses, a harbour crane, a merchant ship and two fishing boats.

Run:  blender --background --factory-startup --python gaming/art/blender/granada_port.py -- <out dir> [preview.png]

One file, port.gltf, in granada/ns/, each piece an object of its own name with its origin on the ground (the
waterline for the boats) at the middle of its footprint — the same frame the other kits use. x runs along a
piece's front, y from the front (negative, the water side) to the back, z up. The boats' origins sit at the
waterline so the game can rock them about it; the merchant ship is named "port-ship" for that.

The shapes follow the north-star reference pictures (a stone quay with bollards and coping, plaster-and-timber
warehouses with loading doors to the water, a timber crane with a jib over the quay, a lateen-rigged merchant
ship and two small fishing boats): a modeller's general picture of a river port, in the historical-review ledger
a reconstruction, pending review.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from common import Part, clear_scene, export_gltf, make_materials, render_preview, textures, triangles  # noqa: E402
from kit import door, gable_ends, opening, roof_at  # noqa: E402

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
    print(f"ART port: {name}: {count} triangles, footprint {footprint[0]} by {footprint[1]} m, {footprint[2]} m high", flush=True)
    return obj


def cheap_opening(e, x, y_face, z, w, h, facing=-1):
    """A small window on a -y/+y wall: a dark reveal and a wooden head (as the culture kit's)."""
    y = y_face + facing * 0.02
    e.box((w, 0.06, h), (x, y, z), material="dark", bevel=0)
    e.box((w + 0.2, 0.1, 0.12), (x, y + facing * 0.03, z + h / 2 + 0.06), material="wood", bevel=0, grain=0)


def bollard(p, x, y, z=1.12):
    p.cylinder(0.16, 0.5, (x, y, z + 0.25), (0, 0, 0), material="iron", segments=8)
    p.cylinder(0.24, 0.12, (x, y, z + 0.52), (0, 0, 0), material="iron", segments=8)


def warehouse(name, w, d, wall_h, upper_h, mat, roof_mat="rooftile"):
    """A quay warehouse: stone ground floor, timber upper storey, a loading door to the water (-y), a hoist beam."""
    p = Part(name, materials)
    p.box((w + 0.5, d + 0.5, 0.5), (0, 0, 0.25), material="stone", bevel=0.06)
    p.box((w, d, wall_h), (0, 0, 0.5 + wall_h / 2), material=mat, bevel=0.05)
    # The upper storey projects a little over the water side, on timber brackets.
    p.box((w - 0.3, d - 0.3, upper_h), (0, 0.15, 0.5 + wall_h + upper_h / 2), material="wood", bevel=0.04, grain=1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.box((0.22, 0.22, upper_h * 0.8), (sx * (w / 2 - 0.6), sy * (d / 2 - 0.6), 0.5 + wall_h + upper_h * 0.4), material="wood", bevel=0.02, grain=1)
    gable_ends(p, w - 0.3, d - 0.3, 0.5 + wall_h + upper_h, 0, 0.15, material=mat)
    roof_at(p, w - 0.2, d - 0.2, 0.5 + wall_h + upper_h, 0, 0.15)
    # Loading door to the quay (-y face) with a hoist beam and tackle on it.
    door(p, 0, -d / 2 - 0.03, 2.6, 3.4, facing=-1, arch=True)
    p.box((3.6, 0.24, 0.3), (0, -d / 2 - 0.5, 0.5 + wall_h + 0.6), material="wood", bevel=0.03, grain=0)
    for sx in (-1, 1):
        p.box((0.2, 0.2, upper_h * 0.9), (sx * 1.5, -d / 2 - 0.5, 0.5 + wall_h + upper_h * 0.45), material="wood", bevel=0.02, grain=1)
    p.cylinder(0.05, 1.4, (0, -d / 2 - 0.5, 0.5 + wall_h - 0.4), (0, 0, 0), material="dark", segments=6)
    p.box((0.4, 0.4, 0.3), (0, -d / 2 - 0.5, 0.5 + wall_h - 1.2), material="wood", bevel=0.02)
    # A person's door on the back and two small windows each floor.
    door(p, w / 2 - 1.4, d / 2 + 0.03, 1.1, 2.2, facing=1)
    for x in (-w / 4, w / 4):
        cheap_opening(p, x, -d / 2 - 0.03, 0.5 + wall_h - 1.2, 0.7, 0.9, facing=-1)
        cheap_opening(p, x, d / 2 + 0.03, 0.5 + wall_h + upper_h - 1.0, 0.6, 0.8, facing=1)
    finish(name, p, (w + 0.8, d + 1.6, 0.5 + wall_h + upper_h + 2.6))


# ---- port-quay: the stone quay — deck, coping, bollards, steps ------------------------------------------------------
q = Part("port-quay", materials)
QW, QD = 34.0, 10.0
q.box((QW, QD, 1.15), (0, 0, -0.575), material="stone", bevel=0.05)
q.box((QW - 0.6, QD - 0.6, 0.12), (0, 0, 0.02), material="cobble", bevel=0.02)
# Water-side coping stones and a low parapet on the land side.
for i in range(int(QW / 2.2)):
    q.box((2.0, 0.5, 0.5), (-QW / 2 + 1.1 + i * 2.2, -QD / 2 + 0.25, 0.95), material="stone", bevel=0.04)
q.box((QW, 0.4, 0.55), (0, QD / 2 - 0.2, 0.85), material="stone", bevel=0.04)
for x in (-QW / 2 + 2, -QW / 4, QW / 4, QW / 2 - 2):
    bollard(q, x, -QD / 2 + 0.9)
# Steps down to the water at two places, and a couple of crates and a barrel on the deck.
for sx in (-1, 1):
    for k in range(3):
        q.box((2.4, 0.9, 0.3), (sx * 8, -QD / 2 - 0.45 - k * 0.8, -0.15 - k * 0.3), material="stone", bevel=0.03)
q.box((1.4, 1.4, 1.4), (-4, 1.5, 0.82), material="wood", bevel=0.04, grain=1)
q.box((1.2, 1.2, 1.2), (-1.8, 1.7, 0.78), (0, 0, 0.4), material="wood", bevel=0.04, grain=1)
q.cylinder(0.55, 1.1, (3.5, 2.0, 0.67), (0, 0, 0), material="wood", segments=12)
finish("port-quay", q, (QW + 2.0, QD + 2.4, 1.4))

# ---- warehouse-a / warehouse-b: the two quay warehouses -------------------------------------------------------------
warehouse("warehouse-a", 12.0, 9.0, 3.4, 2.8, "plaster_warm")
warehouse("warehouse-b", 9.0, 8.0, 3.0, 2.4, "plaster_red")

# ---- port-crane: a timber A-frame with a jib over the water ----------------------------------------------------------
c = Part("port-crane", materials)
CH = 7.0
for sx in (-1, 1):
    c.box((0.35, 0.35, CH), (sx * 1.5, 0.8, CH / 2), (sx * 0.22, 0, 0), material="wood", bevel=0.03, grain=1)
    c.box((0.35, 0.35, CH * 0.8), (sx * 1.5, -1.4, CH * 0.4), (-sx * 0.5, 0, 0), material="wood", bevel=0.03, grain=1)
c.box((0.4, 3.2, 0.4), (0, -0.3, CH - 0.6), material="wood", bevel=0.03, grain=0)  # crossbeam
c.box((0.5, 0.5, 0.5), (0, -0.3, 0.25), material="stone", bevel=0.04)  # sill
# The jib reaches out over the water (-y), its foot on the crossbeam.
c.box((0.45, 9.0, 0.45), (0, -4.0, CH - 0.4), (0.62, 0, 0), material="wood", bevel=0.03, grain=0)
# Shrouds from the jib head back to the frame.
for sx in (-1, 1):
    c.box((0.08, 3.4, 0.08), (sx * 0.9, -3.0, CH - 1.6), (0.62, 0, sx * 0.35), material="dark", bevel=0)
# Rope and hook at the jib's end.
c.cylinder(0.04, 3.2, (0, -8.0, CH - 2.6), (0, 0, 0), material="dark", segments=6)
c.box((0.5, 0.3, 0.6), (0, -8.0, CH - 4.4), material="wood", bevel=0.03)
# A treadwheel on the frame's side.
c.cylinder(1.5, 0.3, (2.0, 0.8, 1.7), (math.pi / 2, 0, 0), material="wood", segments=12)
c.cylinder(0.12, 0.5, (2.0, 0.8, 1.7), (math.pi / 2, 0, 0), material="dark", segments=6)
finish("port-crane", c, (5.4, 10.5, 8.2))

# ---- hull(p, L, B, D): a small lateen hull, origin at the waterline -----------------------------------------------
def hull(p, L, B, D, sail=True, mast_h=6.0):
    """A clinker-style hull: keel, two strakes, a stem and a transom, deck, bulwark rails, mast and furled sail."""
    hl = L / 2
    p.box((B * 0.55, L * 0.9, D * 0.4), (0, 0, -D * 0.55), material="wood", bevel=0.05)  # keel
    p.box((B, L * 0.86, D * 0.55), (0, -L * 0.02, -D * 0.05), material="wood", bevel=0.06)  # lower strake
    p.box((B * 0.94, L * 0.8, D * 0.4), (0, -L * 0.02, D * 0.42), material="wood", bevel=0.05)  # upper strake
    # Bow: a stem post leaning forward and a small foredeck.
    p.box((B * 0.7, L * 0.16, D * 0.7), (0, -hl + L * 0.08, D * 0.05), (0.5, 0, 0), material="wood", bevel=0.05)
    p.cylinder(0.09, D * 1.5, (0, -hl + 0.1, D * 0.5), (0.35, 0, 0), material="wood", segments=6)
    # Stern: transom board and a quarter.
    p.box((B * 0.96, 0.18, D * 0.8), (0, hl - L * 0.07, D * 0.1), material="wood", bevel=0.03)
    p.box((B * 0.8, L * 0.14, D * 0.6), (0, hl - L * 0.08, D * 0.15), (-0.4, 0, 0), material="wood", bevel=0.05)
    # Deck and bulwark.
    p.box((B * 0.8, L * 0.78, 0.1), (0, 0, D * 0.62), material="wood", bevel=0.02)
    for sy in (-1, 1):
        p.box((0.1, L * 0.8, 0.35), (sy * B * 0.4, 0, D * 0.8), material="wood", bevel=0.02)
    if sail:
        mx = 0.4
        p.cylinder(0.09, mast_h, (mx, -0.3, mast_h / 2 - 0.4), (0, 0, 0), material="wood", segments=8)
        p.cylinder(0.06, mast_h * 0.62, (mx, -0.3 + mast_h * 0.12, mast_h * 0.55), (0, 0, math.pi / 2), material="wood", segments=6)  # yard
        p.cylinder(0.34, mast_h * 0.58, (mx, -0.3 + mast_h * 0.12, mast_h * 0.55), (0, 0, math.pi / 2), material="plaster_warm", segments=8)  # furled sail
        # Bowsprit.
        p.cylinder(0.06, L * 0.3, (0, -hl - L * 0.1, D * 0.75), (1.1, 0, 0), material="wood", segments=6)
    return p


# ---- port-ship: the merchant ship, 24 m, lateen rig; origin at the waterline -----------------------------------------
s = hull(Part("port-ship", materials), 24.0, 6.4, 2.4, sail=True, mast_h=11.0)
# A sterncastle and a small cabin on deck.
s.box((4.4, 3.4, 1.7), (0, 8.6, 1.55), material="wood", bevel=0.05)
s.box((3.8, 2.8, 0.16), (0, 8.6, 2.45), (0.12, 0, 0), material="rooftile", bevel=0.03)
s.box((2.2, 1.8, 1.3), (-0.8, 3.0, 1.4), material="plaster_warm", bevel=0.04)
s.box((2.4, 2.0, 0.14), (-0.8, 3.0, 2.1), material="rooftile", bevel=0.03)
# Cargo: a couple of amphorae-like jars and a coil of rope on deck.
for i, (jx, jy) in enumerate([(-1.6, -2.0), (-0.9, -1.7), (1.4, 1.5)]):
    s.cylinder(0.32 - i * 0.04, 0.8, (jx, jy, 1.15), (0, 0, 0), material="earth", segments=8, radius_top=0.14)
s.cylinder(0.3, 0.5, (2.2, -3.5, 1.05), (0, 0, math.pi / 2), material="dark", segments=8)
finish("port-ship", s, (7.6, 26.0, 13.2))

# ---- fishing-boat-a / fishing-boat-b: two small boats ----------------------------------------------------------------
fa = hull(Part("fishing-boat-a", materials), 8.0, 2.6, 1.1, sail=True, mast_h=5.2)
fa.box((1.2, 1.0, 0.7), (0, 2.2, 0.9), material="wood", bevel=0.04)  # small thwart/cabin
finish("fishing-boat-a", fa, (3.4, 9.4, 6.4))
fb = hull(Part("fishing-boat-b", materials), 6.4, 2.2, 0.95, sail=False, mast_h=0)
fb.box((0.9, 0.8, 0.25), (0.2, 0.8, 0.75), material="plaster_warm", bevel=0.03)  # a folded sail bundle
fb.cylinder(0.05, 3.4, (0, 0.5, 1.9), (0, 0, 0.3), material="wood", segments=6)  # a steering oar
finish("fishing-boat-b", fb, (2.8, 7.6, 2.6))

export_gltf(os.path.join(out_dir, "port.gltf"), [m["object"] for m in made.values()])
with open(os.path.join(out_dir, "port.kit.json"), "w") as kit:
    json.dump({"pieces": {n: {"footprint": m["footprint"], "triangles": m["triangles"]} for n, m in made.items()}}, kit, indent=1)
    kit.write("\n")
print("ART port: exported", os.path.join(out_dir, "port.gltf"), flush=True)

if preview:
    layout = {"port-quay": (-16, 8, 0), "warehouse-a": (-10, 16, 0), "warehouse-b": (8, 16, 0), "port-crane": (-20, 4, 0), "port-ship": (6, -6, 0), "fishing-boat-a": (14, -4, 0), "fishing-boat-b": (-2, -8, 0)}
    for name, where in layout.items():
        made[name]["object"].location = where
    render_preview(preview, look_at=(0, 4, 2), distance=55, azimuth_deg=-35, elevation_deg=24, ground_material=materials["earth"])
    print("ART port: preview", preview)

print("ART port: " + ", ".join(f"{n} {m['triangles']}" for n, m in made.items()))
