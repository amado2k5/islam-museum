"""The Golden Age figures kit — the district's people, low detail, skinned, from people/golden-age's sheets.

Each figure is one mesh (about 400 triangles) on an 11-bone armature — root, spine, head, two upper arms,
two forearms, two thighs, two shins — inside the task's twelve-bone budget. Every body part is modelled as its
own island and skinned rigidly to the bone it hangs from, so no weight painting is needed. Each figure carries
two actions: "<id>-walk" and "<id>-<work>", the work loop one of pick, carry, hoe, mason, sell, task, sit,
play, sway, gather for the workers and townspeople, and the prayer cycle or the call for the mosque's people.

The dress is Abbasid Baghdad's circa 900 CE as the sheets describe it: the long qamis or dress, the mantle or
izar wrap read as the robe's colour, the turban, qalansuwa cap or headscarf as the headgear, natural dyes
only — madder, indigo, saffron, olive and undyed cream.

The rig faces Blender's -Y, which the glTF exporter turns to face the game's -Z like every other kit piece.
Origins at the feet' middle, ground plane z = 0, about 1.7 m tall — the code-made person's measure.
"""
import bpy
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import clear_scene, export_gltf, render_preview, triangles  # noqa: E402
from mathutils import Vector  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out_dir = os.path.abspath(argv[0]) if argv else os.path.abspath("gaming/media/models/golden-age")
preview = os.path.abspath(argv[1]) if len(argv) > 1 else None

clear_scene()

MADE = {}
KIT = {"pieces": {}}


def mat(name, rgba, rough=0.85, metal=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return m


SKIN = [mat("skin", (0.52, 0.36, 0.25, 1)), mat("skin_b", (0.44, 0.30, 0.21, 1)), mat("skin_c", (0.36, 0.25, 0.18, 1))]
WOOD = mat("wood_dark", (0.24, 0.16, 0.10, 1))

ROBES = {
    "undyed": (0.62, 0.55, 0.44, 1), "madder": (0.45, 0.22, 0.15, 1), "indigo": (0.18, 0.24, 0.38, 1),
    "saffron": (0.62, 0.45, 0.16, 1), "sage": (0.32, 0.40, 0.26, 1), "rust": (0.50, 0.26, 0.14, 1),
    "white": (0.78, 0.74, 0.66, 1), "brown": (0.34, 0.26, 0.18, 1),
}
TUNICS = {
    "undyed": (0.55, 0.48, 0.38, 1), "madder": (0.42, 0.20, 0.14, 1), "indigo": (0.16, 0.22, 0.35, 1),
    "saffron": (0.58, 0.42, 0.15, 1), "sage": (0.30, 0.38, 0.24, 1), "rust": (0.46, 0.24, 0.13, 1),
    "white": (0.72, 0.68, 0.60, 1), "brown": (0.32, 0.25, 0.18, 1),
}
TROUSER = (0.30, 0.24, 0.17, 1)

# name, work loop, robe colour, under-colour (the headwear's in a robe, the qamis' in a tunic), skin index,
# headgear ("cloth" turban or headscarf, "cap" qalansuwa, "hat" straw sun hat, "bare", "hood"), scale, build
# ("slim" | "average" | "broad"), dress ("robe" | "tunic"), props as (prop, bone, material).
# Every row is one of people/golden-age's sheets: the field and street roles first, then the townspeople
# who fill the lanes and the market, then the mosque's people for the prayer scene.
FIGURES = [
    # The fields and the farmstead.
    ("farmer-man", "hoe", "undyed", "white", 0, "cloth", 1.0, "broad", "robe", (("hoe", "fa.R", "wood"),)),
    ("farmer-woman", "hoe", "madder", "undyed", 1, "cloth", 0.95, "average", "robe", (("hoe", "fa.R", "wood"),)),
    ("harvester", "cut", "saffron", "undyed", 2, "hat", 1.02, "average", "robe", (("sickle", "fa.R", "iron"),)),
    ("olive-picker", "gather", "sage", "undyed", 0, "cloth", 0.97, "broad", "robe", (("basket", "spine", "wood"),)),
    ("water-carrier", "carry", "indigo", "white", 1, "cloth", 1.0, "broad", "robe", (("jar", "spine", "clay"),)),
    # The building trades and the market.
    ("mason", "mason", "sage", "undyed", 2, "cap", 1.05, "broad", "robe", (("stone", "fa.R", "stone"),)),
    ("merchant", "task", "madder", "white", 0, "cloth", 1.0, "average", "robe", ()),
    ("market-seller-woman", "sell", "madder", "indigo", 1, "cloth", 0.97, "average", "robe", (("basket", "spine", "wood"),)),
    ("porter", "sway", "indigo", "undyed", 2, "cloth", 1.05, "broad", "robe", (("bale", "spine", "wood"),)),
    ("shepherd", "sway", "undyed", "undyed", 0, "cloth", 1.0, "average", "tunic", (("staff", "fa.R", "wood"),)),
    # The children in the lanes.
    ("child-boy", "play", "saffron", "undyed", 0, "cap", 0.5, "slim", "tunic", (("hoop", "fa.R", "wood"),)),
    ("child-girl", "play", "madder", "sage", 1, "cloth", 0.48, "slim", "robe", (("doll", "fa.R", "cloth"),)),
    ("toddler", "task", "undyed", "undyed", 2, "cap", 0.32, "slim", "tunic", ()),
    ("child-boy-teen", "task", "indigo", "undyed", 0, "cap", 0.68, "slim", "tunic", (("satchel", "spine", "wood"),)),
    ("child-girl-teen", "task", "madder", "white", 1, "cloth", 0.66, "slim", "robe", (("satchel", "spine", "wood"),)),
    # The townspeople of the lanes and the market square.
    ("town-man-labourer", "task", "madder", "undyed", 2, "cap", 1.0, "broad", "tunic", ()),
    ("town-man-middle-aged", "task", "sage", "undyed", 0, "cloth", 1.0, "average", "robe", ()),
    ("town-man-stout", "task", "saffron", "undyed", 1, "cap", 1.1, "broad", "robe", ()),
    ("town-man-tall-thin", "carry", "indigo", "undyed", 2, "cloth", 1.08, "slim", "robe", (("satchel", "spine", "wood"),)),
    ("town-man-elder", "sway", "undyed", "white", 2, "cloth", 0.9, "slim", "robe", (("staff", "fa.R", "wood"),)),
    ("town-woman-middle-aged", "task", "indigo", "saffron", 1, "cloth", 0.96, "average", "robe", ()),
    ("town-woman-elder", "sway", "sage", "white", 0, "cloth", 0.93, "slim", "robe", (("staff", "fa.R", "wood"),)),
    ("town-woman-market", "carry", "saffron", "undyed", 1, "cloth", 0.97, "broad", "robe", (("basket", "spine", "wood"),)),
    ("town-woman-mother", "task", "indigo", "undyed", 2, "cloth", 0.96, "broad", "robe", ()),
    ("town-woman-weaver", "task", "indigo", "undyed", 0, "cloth", 0.94, "slim", "robe", ()),
    ("town-woman-young", "carry", "madder", "undyed", 1, "cloth", 0.95, "slim", "robe", (("hipjar", "spine", "clay"),)),
    # The mosque's people: the imam, the muezzin and the worshippers of the pose sheets.
    ("imam", "pray", "white", "undyed", 0, "cloth", 0.98, "average", "robe", ()),
    ("muezzin", "call", "undyed", "undyed", 1, "cloth", 1.0, "slim", "tunic", ()),
    ("worshipper-man-a", "pray", "madder", "undyed", 0, "cloth", 1.0, "average", "robe", ()),
    ("worshipper-man-b", "pray", "sage", "undyed", 2, "cloth", 1.02, "broad", "robe", ()),
    ("worshipper-woman", "pray", "rust", "madder", 1, "cloth", 0.95, "slim", "robe", ()),
    ("worshipper-boy", "pray", "saffron", "undyed", 0, "cap", 0.56, "slim", "tunic", ()),
]

# The rig: (name, head xyz, tail xyz, parent). Root at the hips, the figure faces -Y, about 1.7 m tall.
BONES = [
    ("root", (0, 0, 0.92), (0, 0, 1.0), None),
    ("spine", (0, 0, 1.0), (0, 0, 1.30), "root"),
    ("head", (0, 0, 1.30), (0, 0, 1.52), "spine"),
    ("ua.L", (-0.19, 0, 1.32), (-0.235, 0, 1.04), "spine"),
    ("fa.L", (-0.235, 0, 1.04), (-0.25, 0, 0.76), "ua.L"),
    ("ua.R", (0.19, 0, 1.32), (0.235, 0, 1.04), "spine"),
    ("fa.R", (0.235, 0, 1.04), (0.25, 0, 0.76), "ua.R"),
    ("th.L", (-0.09, 0, 0.94), (-0.10, 0, 0.52), "root"),
    ("sh.L", (-0.10, 0, 0.52), (-0.10, 0, 0.05), "th.L"),
    ("th.R", (0.09, 0, 0.94), (0.10, 0, 0.52), "root"),
    ("sh.R", (0.10, 0, 0.52), (0.10, 0, 0.05), "th.R"),
]


class Assigner:
    """Tags each bmesh vertex with its bone through an int layer, so the skin survives to_mesh."""
    def __init__(self, bm):
        self.layer = bm.verts.layers.int.new("bone")
        self.names = []
    def set(self, v, bone):
        if bone not in self.names:
            self.names.append(bone)
        v[self.layer] = self.names.index(bone)


def basis(p0, p1):
    """Two axes perpendicular to the p0->p1 direction, for ring vertices."""
    d = Vector(p1) - Vector(p0)
    d.normalize()
    up = Vector((0, 0, 1))
    if abs(d.z) > 0.9:
        up = Vector((0, 1, 0))
    u = d.cross(up).normalized()
    v = d.cross(u).normalized()
    return d, u, v


def tube(bm, assign, p0, p1, r0, r1, sides, bone, cap=True):
    """A tapered cylinder between two points; every vertex goes to `bone`. Returns nothing."""
    d, u, v = basis(p0, p1)
    c0, c1 = Vector(p0), Vector(p1)
    ring0 = [bm.verts.new(c0 + (u * math.cos(a) + v * math.sin(a)) * r0) for a in [2 * math.pi * i / sides for i in range(sides)]]
    ring1 = [bm.verts.new(c1 + (u * math.cos(a) + v * math.sin(a)) * r1) for a in [2 * math.pi * i / sides for i in range(sides)]]
    for i, a in enumerate(ring0):
        b = ring0[(i + 1) % sides]
        c = ring1[(i + 1) % sides]
        e = ring1[i]
        bm.faces.new([a, b, c, e])
        for v in (a, b, c, e):
            (assign.set(v, bone) if assign is not None else None)
    if cap:
        cbot = bm.verts.new(c0)
        ctop = bm.verts.new(c1)
        for i in range(sides):
            bm.faces.new([cbot, ring0[i], ring0[(i + 1) % sides]])
            bm.faces.new([ctop, ring1[(i + 1) % sides], ring1[i]])
        for i in range(sides):
            (assign.set(ring0[i], bone) if assign is not None else None)
            (assign.set(ring1[i], bone) if assign is not None else None)
        (assign.set(cbot, bone) if assign is not None else None)
        (assign.set(ctop, bone) if assign is not None else None)


def ball(bm, assign, centre, radius, scale, sides, rings, bone):
    """A low-detail ellipsoid (icosphere-ish via rings of vertices)."""
    cx, cy, cz = centre
    pts = []
    for j in range(rings + 1):
        phi = math.pi * j / rings
        row = []
        for i in range(sides):
            th = 2 * math.pi * i / sides
            row.append(bm.verts.new((cx + radius * scale[0] * math.sin(phi) * math.cos(th),
                                     cy + radius * scale[1] * math.sin(phi) * math.sin(th),
                                     cz + radius * scale[2] * math.cos(phi))))
        pts.append(row)
    for j in range(rings):
        for i in range(sides):
            a = pts[j][i]
            b = pts[j][(i + 1) % sides]
            c = pts[j + 1][(i + 1) % sides]
            d2 = pts[j + 1][i]
            if j > 0 or True:
                bm.faces.new([a, b, c, d2])
                for v in (a, b, c, d2):
                    (assign.set(v, bone) if assign is not None else None)
    for i in range(sides):
        (assign.set(pts[0][i], bone) if assign is not None else None)
        (assign.set(pts[-1][i], bone) if assign is not None else None)


def box(bm, assign, centre, size, bone):
    x, y, z = centre
    sx, sy, sz = size
    verts = [bm.verts.new((x + dx * sx / 2, y + dy * sy / 2, z + dz * sz / 2)) for dx, dy, dz in
             [(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)]]
    for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (4, 0, 3, 7)]:
        bm.faces.new([verts[i] for i in f])
    for v in verts:
        (assign.set(v, bone) if assign is not None else None)


def cone_skirt(bm, assign, z0, z1, r_bottom, r_top, bone, sides=10):
    """A robe or tunic: a truncated cone, open at the top under the torso."""
    ring0 = [bm.verts.new((r_bottom * math.cos(2 * math.pi * i / sides), r_bottom * math.sin(2 * math.pi * i / sides), z0)) for i in range(sides)]
    ring1 = [bm.verts.new((r_top * math.cos(2 * math.pi * i / sides), r_top * math.sin(2 * math.pi * i / sides), z1)) for i in range(sides)]
    for i in range(sides):
        a, b = ring0[i], ring0[(i + 1) % sides]
        c, d = ring1[(i + 1) % sides], ring1[i]
        bm.faces.new([a, b, c, d])
        for v in (a, b, c, d):
            (assign.set(v, bone) if assign is not None else None)
    bot = bm.verts.new((0, 0, z0))
    for i in range(sides):
        bm.faces.new([bot, ring0[i], ring0[(i + 1) % sides]])
        (assign.set(ring0[i], bone) if assign is not None else None)
        (assign.set(bot, bone) if assign is not None else None)


def make_armature(name):
    arm_data = bpy.data.armatures.new(name)
    arm = bpy.data.objects.new(name, arm_data)
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    for bname, head, tail, parent in BONES:
        eb = arm_data.edit_bones.new(bname)
        eb.head = head
        eb.tail = tail
        if parent:
            eb.parent = arm_data.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    # Pose bones default to quaternion rotation; the poses below are written as Euler, so switch them.
    for pb in arm.pose.bones:
        pb.rotation_mode = "XYZ"
    return arm


def make_figure(fid, work, robe_c, tunic_c, skin_i, gear, scale, build="average", dress="tunic", props=()):
    import bmesh
    bm = bmesh.new()
    assign = Assigner(bm)
    robe_m = mat(f"robe_{robe_c[0]:.2f}_{robe_c[1]:.2f}_{robe_c[2]:.2f}", robe_c)
    tunic_m = mat(f"tunic_{tunic_c[0]:.2f}_{tunic_c[1]:.2f}_{tunic_c[2]:.2f}", tunic_c)
    trouser_m = mat("trouser", TROUSER)
    skin_m = SKIN[skin_i]
    # Materials get slots by index in face order of creation; record per-face material via a parallel list.
    face_mat = []

    # Legs: thigh + shin per side (visible below the robe for workers, under a shorter skirt for robes).
    wid = {"slim": 0.85, "average": 1.0, "broad": 1.18}[build]
    robe_len = 0.62 if dress == "robe" else 0.0
    for sx, tag in ((-1, "L"), (1, "R")):
        tube(bm, assign, (sx * 0.09 * wid, 0, 0.52), (sx * 0.10 * wid, 0, 0.28), 0.075, 0.065, 7, f"th.{tag}", cap=False)
        tube(bm, assign, (sx * 0.10 * wid, 0, 0.28), (sx * 0.10 * wid, 0, 0.05), 0.06, 0.045, 7, f"sh.{tag}", cap=True)
    # The robe or the trousers+ tunic.
    if robe_len:
        cone_skirt(bm, assign, 0.06, 1.02, 0.20 * scale * wid, 0.13 * scale * wid, "spine", 10)
        ball(bm, assign, (0, 0, 1.16), 0.20, (1.15 * wid, 0.72, 0.62), 8, 4, "spine")
    else:
        for sx, tag in ((-1, "L"), (1, "R")):
            tube(bm, assign, (sx * 0.10 * wid, 0, 0.52), (sx * 0.115 * wid, 0, 0.06), 0.085, 0.07, 7, f"th.{tag}", cap=False)
        box(bm, assign, (0, 0, 0.78), (0.30 * wid, 0.20, 0.55), "spine")
        cone_skirt(bm, assign, 0.55, 1.06, 0.17 * scale * wid, 0.14 * scale * wid, "spine", 9)
    # Arms: upper + fore + hand per side.
    for sx, tag in ((-1, "L"), (1, "R")):
        tube(bm, assign, (sx * 0.20 * wid, 0, 1.32), (sx * 0.235 * wid, 0, 1.04), 0.055, 0.048, 6, f"ua.{tag}", cap=False)
        tube(bm, assign, (sx * 0.235 * wid, 0, 1.04), (sx * 0.25 * wid, 0, 0.76), 0.045, 0.038, 6, f"fa.{tag}", cap=False)
        ball(bm, assign, (sx * 0.25 * wid, 0, 0.73), 0.045, (1, 1, 1.3), 6, 3, f"fa.{tag}")
    # Head: skull + neck, then the headgear. The headgear's faces are tracked by index so they can take
    # the under-colour — the turban's or headscarf's colour in a robe, the qamis' in a tunic — while the
    # straw hat takes its own.
    tube(bm, assign, (0, 0, 1.30), (0, 0, 1.44), 0.05, 0.055, 7, "head", cap=False)
    ball(bm, assign, (0, 0, 1.55), 0.105, (0.92, 0.98, 1.05), 8, 4, "head")
    gear_start = len(bm.faces)
    if gear == "cloth":
        cone_skirt(bm, assign, 1.50, 1.66, 0.125, 0.02, "head", 9)
        ball(bm, assign, (0, 0.005, 1.645), 0.03, (1, 1, 0.8), 6, 3, "head")
    elif gear == "cap":
        cone_skirt(bm, assign, 1.60, 1.70, 0.095, 0.06, "head", 8)
        box(bm, assign, (0, -0.10, 1.60), (0.16, 0.02, 0.03), "head")
    elif gear == "hat":
        # The harvester's broad woven sun hat: a shallow dome on a wide brim.
        cone_skirt(bm, assign, 1.60, 1.68, 0.10, 0.05, "head", 8)
        cyl = bm.verts.new
        ring = [cyl((0.24 * math.cos(2 * math.pi * i / 10), 0.24 * math.sin(2 * math.pi * i / 10), 1.575)) for i in range(10)]
        inner = [cyl((0.09 * math.cos(2 * math.pi * i / 10), 0.09 * math.sin(2 * math.pi * i / 10), 1.575)) for i in range(10)]
        for i in range(10):
            a, b = ring[i], ring[(i + 1) % 10]
            c, d = inner[(i + 1) % 10], inner[i]
            bm.faces.new([a, b, c, d])
            for v in (a, b, c, d):
                assign.set(v, "head")
    elif gear == "hood":
        ball(bm, assign, (0, 0.01, 1.58), 0.125, (0.95, 1.0, 1.0), 8, 4, "head")
        ball(bm, assign, (0, -0.045, 1.56), 0.085, (0.9, 0.9, 0.95), 8, 4, "head")
    # bare: nothing extra

    # What the figure carries, modelled into the same skin and kept as (face range, material) so each
    # prop takes its own colour: the clay jar, the wooden hoe and basket, the iron sickle, the stone.
    prop_start = len(bm.faces)
    prop_ranges = []
    for prop, bone, pmat in props:
        s = len(bm.faces)
        if prop == "jar":
            ball(bm, assign, (0.16, 0.0, 1.42), 0.075, (1, 1, 1.25), 7, 4, bone)
            tube(bm, assign, (0.16, 0.0, 1.50), (0.16, 0.0, 1.56), 0.028, 0.036, 6, bone, cap=True)
        elif prop == "hipjar":
            # The water jar a woman carries at her hip, steadied against the body.
            ball(bm, assign, (0.24, -0.14, 0.62), 0.085, (1, 0.95, 1.2), 7, 4, bone)
            tube(bm, assign, (0.24, -0.14, 0.70), (0.24, -0.14, 0.76), 0.03, 0.038, 6, bone, cap=True)
        elif prop == "bale":
            box(bm, assign, (0, 0.17, 1.10), (0.34, 0.20, 0.26), bone)
        elif prop == "hoop":
            r, seg = 0.22, 12
            for i in range(seg):
                a0 = i / seg * 2 * math.pi
                a1 = (i + 1) / seg * 2 * math.pi
                tube(bm, assign,
                     (0.28 + r * math.cos(a0), -0.30, 0.45 + r * math.sin(a0)),
                     (0.28 + r * math.cos(a1), -0.30, 0.45 + r * math.sin(a1)),
                     0.018, 0.018, 5, bone, cap=False)
        elif prop == "hoe":
            # A long-hafted hoe gripped in the right hand, its blade foot forward.
            tube(bm, assign, (0.28, -0.10, 0.72), (0.31, -0.24, 0.28), 0.022, 0.018, 5, bone, cap=True)
            box(bm, assign, (0.315, -0.27, 0.22), (0.20, 0.025, 0.13), bone)
        elif prop == "basket":
            # A woven basket carried at the hip.
            ball(bm, assign, (0.27, 0.02, 0.68), 0.14, (1, 0.95, 0.8), 7, 3, bone)
            tube(bm, assign, (0.20, 0.02, 0.76), (0.34, 0.02, 0.76), 0.10, 0.10, 8, bone, cap=False)
        elif prop == "stone":
            box(bm, assign, (0.29, -0.30, 0.56), (0.13, 0.11, 0.10), bone)
        elif prop == "staff":
            # The shepherd's crook or the elder's stick: a shaft with a hooked head.
            tube(bm, assign, (0.28, -0.04, 0.30), (0.30, -0.08, 1.42), 0.020, 0.016, 5, bone, cap=True)
            tube(bm, assign, (0.30, -0.08, 1.42), (0.24, -0.12, 1.52), 0.016, 0.014, 5, bone, cap=True)
            tube(bm, assign, (0.24, -0.12, 1.52), (0.22, -0.10, 1.44), 0.014, 0.012, 5, bone, cap=True)
        elif prop == "sickle":
            # The harvester's small curved blade in the right hand.
            tube(bm, assign, (0.28, -0.28, 0.64), (0.33, -0.36, 0.48), 0.014, 0.010, 5, bone, cap=True)
            box(bm, assign, (0.345, -0.375, 0.46), (0.03, 0.10, 0.05), bone)
        elif prop == "doll":
            # The little girl's rag doll: a small bundle of cloth with tied limbs.
            ball(bm, assign, (0.28, -0.30, 0.58), 0.045, (0.9, 0.8, 1.1), 6, 3, bone)
            tube(bm, assign, (0.25, -0.30, 0.55), (0.22, -0.30, 0.48), 0.012, 0.010, 4, bone, cap=True)
            tube(bm, assign, (0.31, -0.30, 0.55), (0.34, -0.30, 0.48), 0.012, 0.010, 4, bone, cap=True)
        elif prop == "satchel":
            # A satchel or a bundle of tools at the hip.
            box(bm, assign, (-0.27, 0.02, 0.70), (0.17, 0.11, 0.22), bone)
        prop_ranges.append((s, len(bm.faces), pmat))

    bm.verts.ensure_lookup_table()
    bone_of = {i: assign.names[v[assign.layer]] for i, v in enumerate(bm.verts)}
    mesh = bpy.data.meshes.new(fid)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    # Materials: robe/tunic parts share the figure's two colours by face count order is unreliable —
    # instead paint by vertex group is not possible; use two material slots and assign by face centre z/x.
    # Simpler: give every face the tunic material, then re-tag robe faces (skirt region) — detect by vert bone.
    obj = bpy.data.objects.new(fid, mesh)
    bpy.context.scene.collection.objects.link(obj)
    mesh.materials.append(tunic_m)
    mesh.materials.append(robe_m)
    mesh.materials.append(trouser_m)
    mesh.materials.append(skin_m)
    PROP_MATS = [("wood", (0.45, 0.32, 0.19, 1)), ("clay", (0.55, 0.30, 0.18, 1)),
                 ("iron", (0.36, 0.36, 0.40, 1)), ("stone", (0.52, 0.50, 0.46, 1)),
                 ("cloth", (0.70, 0.62, 0.50, 1))]
    prop_slot = {}
    for k, (name, rgba) in enumerate(PROP_MATS):
        mesh.materials.append(mat(f"prop_{name}", rgba))
        prop_slot[name] = 4 + k
    mesh.materials.append(mat("hat_straw", (0.72, 0.56, 0.30, 1)))
    STRAW = 4 + len(PROP_MATS)
    vgroup = {b: obj.vertex_groups.new(name=b) for b in set(bone_of.values())}
    for vi, bone in bone_of.items():
        vgroup[bone].add([vi], 1.0, "REPLACE")
    # Slots: 0 tunic (also the headwear's colour), 1 robe, 2 trouser, 3 skin, 4+ the prop materials,
    # last the straw hat. Head and hands are skin; a worker's legs are trouser and the rest tunic;
    # a townsman's whole body is the robe.
    skin_bones = {"head", "fa.L", "fa.R"}
    prop_of = {}
    for s, e, pmat in prop_ranges:
        for fi in range(s, e):
            prop_of[fi] = prop_slot.get(pmat, 4)
    for poly in mesh.polygons:
        bones = {bone_of.get(v) for v in poly.vertices}
        cz = sum(mesh.vertices[v].co.z for v in poly.vertices) / len(poly.vertices)
        if poly.index in prop_of:
            poly.material_index = prop_of[poly.index]
        elif gear_start <= poly.index < prop_start:
            poly.material_index = STRAW if gear == "hat" else 0
        elif bones & skin_bones:
            poly.material_index = 3
        elif robe_len:
            poly.material_index = 1
        elif cz < 0.62:
            poly.material_index = 2
        else:
            poly.material_index = 0
    print("DBG", fid, "n", len(bone_of), "names", len(assign.names), "vgs", [g.name for g in obj.vertex_groups][:12], "mod", [m.type for m in obj.modifiers])
    obj["figure"] = fid
    obj["work"] = work
    return obj, mesh


def key(bone_pb, frame, rot=None, loc=None):
    if rot is not None:
        bone_pb.rotation_euler = rot
        bone_pb.keyframe_insert("rotation_euler", frame=frame)
    if loc is not None:
        bone_pb.location = loc
        bone_pb.keyframe_insert("location", frame=frame)


def add_action(arm, name, pose_fn, frames):
    act = bpy.data.actions.new(name)
    arm.animation_data_create()
    arm.animation_data.action = act
    for f in frames:
        bpy.context.scene.frame_set(f)
        pose_fn(arm, f)
    try:
        arm.animation_data.action_slot = act.slots[0]
    except Exception:
        pass
    arm.animation_data.action = None
    track = arm.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 1, act)
    return act


def rest_pose(arm):
    for pb in arm.pose.bones:
        pb.rotation_euler = (0, 0, 0)
        pb.location = (0, 0, 0)


def walk_pose(arm, f):
    t = f / 25.0 * 2 * math.pi
    s = math.sin(t)
    c = math.cos(t)
    rest_pose(arm)
    pb = arm.pose.bones
    pb["th.L"].rotation_euler = (0.5 * s, 0, 0.03)
    pb["th.R"].rotation_euler = (-0.5 * s, 0, -0.03)
    pb["sh.L"].rotation_euler = (-0.35 * s, 0, 0.02)
    pb["sh.R"].rotation_euler = (0.35 * s, 0, -0.02)
    pb["ua.L"].rotation_euler = (-0.3 * s, 0, 0)
    pb["ua.R"].rotation_euler = (0.3 * s, 0, 0)
    pb["fa.L"].rotation_euler = (0.35 + 0.15 * c, 0, 0)
    pb["fa.R"].rotation_euler = (0.35 - 0.15 * c, 0, 0)
    pb["spine"].rotation_euler = (0.06 * math.sin(2 * t), 0.04 * s, 0)
    pb["spine"].location = (0, 0, 0.015 * math.sin(2 * t))
    pb["head"].rotation_euler = (-0.03 * math.sin(2 * t), 0, 0)
    for name in ["th.L", "th.R", "sh.L", "sh.R", "ua.L", "ua.R", "fa.L", "fa.R", "spine", "head"]:
        pb[name].keyframe_insert("rotation_euler", frame=f)
    pb["spine"].keyframe_insert("location", frame=f)


def work_pose(kind):
    def pose(arm, f):
        t = f / 24.0 * 2 * math.pi
        s = math.sin(t)
        c = math.cos(t)
        rest_pose(arm)
        pb = arm.pose.bones
        if kind == "pick":  # reaching up a ladder, alternating hands
            up = -1.9 - 0.35 * math.sin(2 * t)
            pb["ua.L"].rotation_euler = (up + 0.4 * max(0, s), 0, -0.25)
            pb["ua.R"].rotation_euler = (up + 0.4 * max(0, -s), 0, 0.25)
            pb["fa.L"].rotation_euler = (0.5 + 0.3 * max(0, s), 0, 0)
            pb["fa.R"].rotation_euler = (0.5 + 0.3 * max(0, -s), 0, 0)
            pb["spine"].rotation_euler = (0.12 * s, 0, 0.06 * s)
            pb["th.L"].rotation_euler = (0.15 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.15 * s, 0, 0)
        elif kind == "carry":  # basket held in front, a walking sway
            pb["ua.L"].rotation_euler = (-1.15, 0, -0.2)
            pb["ua.R"].rotation_euler = (-1.15, 0, 0.2)
            pb["fa.L"].rotation_euler = (0.9, 0, 0)
            pb["fa.R"].rotation_euler = (0.9, 0, 0)
            pb["spine"].rotation_euler = (0.18, 0.08 * s, 0)
            pb["head"].rotation_euler = (-0.08, 0, 0)
            pb["th.L"].rotation_euler = (0.3 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.3 * s, 0, 0)
            pb["sh.L"].rotation_euler = (-0.2 * s, 0, 0)
            pb["sh.R"].rotation_euler = (0.2 * s, 0, 0)
        elif kind == "hoe":  # chopping down and drawing back
            rock = 0.35 * s
            pb["ua.L"].rotation_euler = (0.85 - rock, 0, -0.15)
            pb["ua.R"].rotation_euler = (0.85 - rock, 0, 0.15)
            pb["fa.L"].rotation_euler = (0.25 + rock * 0.6, 0, 0)
            pb["fa.R"].rotation_euler = (0.25 + rock * 0.6, 0, 0)
            pb["spine"].rotation_euler = (0.28 * s, 0, 0)
            pb["head"].rotation_euler = (0.15 * s, 0, 0)
            pb["th.L"].rotation_euler = (0.12 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.12 * s, 0, 0)
        elif kind == "mason":  # one arm taps stone, the other braces
            tap = -0.5 - 0.9 * max(0, s)
            pb["ua.R"].rotation_euler = (tap, 0, 0.2)
            pb["ua.L"].rotation_euler = (-0.7, 0, -0.35)
            pb["fa.R"].rotation_euler = (0.4 + 0.3 * max(0, s), 0, 0)
            pb["fa.L"].rotation_euler = (1.1, 0, 0)
            pb["spine"].rotation_euler = (0.22 + 0.08 * s, 0, 0)
            pb["head"].rotation_euler = (0.3, 0, 0)
            pb["th.L"].rotation_euler = (0.1 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.1 * s, 0, 0)
        elif kind == "sell":  # presenting the stall's goods, a small wave
            wave = math.sin(4 * t)
            pb["ua.R"].rotation_euler = (-1.35, 0, 0.3)
            pb["ua.L"].rotation_euler = (-0.5, 0, -0.5)
            pb["fa.R"].rotation_euler = (0.4 + 0.35 * wave, 0, 0)
            pb["fa.L"].rotation_euler = (1.4, 0, 0)
            pb["spine"].rotation_euler = (0.05, -0.1 * s, 0)
            pb["head"].rotation_euler = (0.05, 0.15 * s, 0)
        elif kind == "task":  # townsfolk's shared work: a bend and a reach, unhurried
            pb["ua.L"].rotation_euler = (0.5 + 0.3 * s, 0, -0.2)
            pb["ua.R"].rotation_euler = (0.2 - 0.2 * s, 0, 0.2)
            pb["fa.L"].rotation_euler = (0.6 + 0.3 * max(0, s), 0, 0)
            pb["fa.R"].rotation_euler = (0.5, 0, 0)
            pb["spine"].rotation_euler = (0.22 + 0.06 * s, 0, 0)
            pb["head"].rotation_euler = (0.12 * s, 0.1 * c, 0)
            pb["th.L"].rotation_euler = (0.06 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.06 * s, 0, 0)
        elif kind == "cut":  # the harvester's scythe: a long sweep low across the corn
            sw = 0.9 * s
            pb["ua.L"].rotation_euler = (0.55, 0, 0.55 * sw)
            pb["ua.R"].rotation_euler = (0.55, 0, -0.55 * sw)
            pb["fa.L"].rotation_euler = (0.35 + 0.25 * sw, 0, 0)
            pb["fa.R"].rotation_euler = (0.35 - 0.25 * sw, 0, 0)
            pb["spine"].rotation_euler = (0.3, 0, 0.3 * sw)
            pb["head"].rotation_euler = (0.1, 0, -0.2 * sw)
            pb["th.L"].rotation_euler = (0.1 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.1 * s, 0, 0)
        elif kind == "gather":  # the olive-picker: a bend and a reach down into the basket, alternating
            reach = 0.5 + 0.45 * max(0, s)
            pb["ua.L"].rotation_euler = (reach, 0, -0.3)
            pb["ua.R"].rotation_euler = (0.4 - 0.3 * max(0, -s), 0, 0.3)
            pb["fa.L"].rotation_euler = (0.5 + 0.3 * max(0, s), 0, 0)
            pb["fa.R"].rotation_euler = (0.6, 0, 0)
            pb["spine"].rotation_euler = (0.3 + 0.08 * s, 0, 0.05 * s)
            pb["head"].rotation_euler = (0.35, 0, 0.1 * s)
            pb["th.L"].rotation_euler = (0.15 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.15 * s, 0, 0)
        elif kind == "sit":  # the elder at rest: thighs forward, shins down, a slow sway
            pb["th.L"].rotation_euler = (1.15, 0, 0.18)
            pb["th.R"].rotation_euler = (1.15, 0, -0.18)
            pb["sh.L"].rotation_euler = (-1.05, 0, -0.18)
            pb["sh.R"].rotation_euler = (-1.05, 0, 0.18)
            pb["spine"].rotation_euler = (0.1 + 0.05 * s, 0, 0.04 * c)
            pb["spine"].location = (0, 0, -0.30 + 0.01 * s)
            pb["head"].rotation_euler = (0.15 + 0.06 * s, 0.12 * c, 0)
            pb["ua.L"].rotation_euler = (0.35, 0, -0.3)
            pb["ua.R"].rotation_euler = (0.35, 0, 0.3)
            pb["fa.L"].rotation_euler = (0.9, 0, 0)
            pb["fa.R"].rotation_euler = (0.9, 0, 0)
        elif kind == "play":  # children at a hoop: arms wide, quick little turns and hops
            hop = abs(math.sin(2 * t))
            pb["spine"].rotation_euler = (0.05 * s, 0.15 * c, 0.1 * s)
            pb["spine"].location = (0, 0, 0.03 * hop)
            pb["head"].rotation_euler = (0, 0.25 * s, 0)
            pb["th.L"].rotation_euler = (0.45 * s, 0, 0.05)
            pb["th.R"].rotation_euler = (-0.45 * s, 0, -0.05)
            pb["sh.L"].rotation_euler = (-0.3 * s, 0, 0)
            pb["sh.R"].rotation_euler = (0.3 * s, 0, 0)
            pb["ua.L"].rotation_euler = (-0.9 - 0.4 * max(0, s), 0, -0.7)
            pb["ua.R"].rotation_euler = (-0.9 - 0.4 * max(0, -s), 0, 0.7)
            pb["fa.L"].rotation_euler = (0.5, 0, 0)
            pb["fa.R"].rotation_euler = (0.5, 0, 0)
        else:  # sway: standing about, a small shift of weight
            pb["spine"].rotation_euler = (0.04 * s, 0.05 * c, 0.02 * s)
            pb["head"].rotation_euler = (0, 0.1 * s, 0)
            pb["th.L"].rotation_euler = (0.03 * s, 0, 0)
            pb["th.R"].rotation_euler = (-0.03 * s, 0, 0)
            pb["ua.L"].rotation_euler = (0.05 * s, 0, 0)
            pb["ua.R"].rotation_euler = (-0.05 * s, 0, 0)
        for name in pb.keys():
            pb[name].keyframe_insert("rotation_euler", frame=f)
        pb["spine"].keyframe_insert("location", frame=f)

    return pose


# The prayer cycle is slower than a work loop — about 4.6 seconds a rak'a — so it is keyed on
# its own frame list, every four frames, and the bones fold between the keys.
PRAY_FRAMES = list(range(1, 113, 4))

# Key poses of one rak'a at frames 1, 17, 29, 37, 57, 71, 91, 105 (then back to standing).
# Each entry: spine pitch (forward is +), spine drop along the bone, head pitch, thigh pitch
# (forward is −, verified on the rig), shin pitch (folds back under at large +), upper-arm
# pitch (reach forward is −), forearm pitch, arm spread, and the root's drop toward the
# ground — the hips must come down before the legs can fold into sujud and jalsa.
PRAY_POSES = [
    (0.05, 0.00, -0.05, 0.00, 0.00, -0.55, 1.20, 0.28, 0.00),  # qiyam: hands folded at the chest
    (0.80, 0.00, 0.35, 0.00, 0.00, -0.50, 0.50, 0.15, 0.00),  # ruku': bowed, arms toward the knees
    (0.05, 0.00, -0.05, 0.00, 0.00, -0.55, 1.20, 0.28, 0.00),  # qawma
    (1.30, 0.20, 0.55, -0.95, 2.85, -1.25, 0.35, 0.12, 0.55),  # sujud: prostrate on the ground
    (0.18, 0.10, 0.12, -0.85, 2.50, -0.45, 0.90, 0.30, 0.50),  # jalsa: sitting on the heels
    (1.30, 0.20, 0.55, -0.95, 2.85, -1.25, 0.35, 0.12, 0.55),  # sujud again
    (0.50, 0.10, 0.20, -0.50, 1.40, -0.90, 0.80, 0.20, 0.28),  # rising halfway up
    (0.05, 0.00, -0.05, 0.00, 0.00, -0.55, 1.20, 0.28, 0.00),  # standing again; the loop wraps to qiyam
]
PRAY_AT = [1, 17, 29, 37, 57, 71, 91, 105]


def _smooth(u):
    return u * u * (3 - 2 * u)


def pray_pose(arm, f):
    """One rak'a of the prayer at frame f: the worshipper folds through qiyam, ruku',
    sujud, jalsa and sujud again, then rises. The pose is blended between the key
    poses above so every bone travels together."""
    rest_pose(arm)
    pb = arm.pose.bones
    # Find the segment f falls in and blend its two key poses.
    i = 0
    while i < len(PRAY_AT) - 2 and f >= PRAY_AT[i + 1]:
        i += 1
    f0, f1 = PRAY_AT[i], PRAY_AT[i + 1]
    u = _smooth(max(0.0, min(1.0, (f - f0) / max(1, f1 - f0))))
    p0, p1 = PRAY_POSES[i], PRAY_POSES[i + 1]
    (sp, sz, hd, th, sh, ua, fa, uz, rz) = [a + (b - a) * u for a, b in zip(p0, p1)]
    sway = 0.02 * math.sin(f * 0.11)
    pb["root"].location = (0, -rz, 0)
    pb["root"].keyframe_insert("location", frame=f)
    pb["spine"].rotation_euler = (sp + sway, 0, 0)
    pb["spine"].location = (0, -sz, 0)
    pb["head"].rotation_euler = (hd + 0.5 * sway, 0, 0)
    pb["th.L"].rotation_euler = (th, 0, uz)
    pb["th.R"].rotation_euler = (th, 0, -uz)
    pb["sh.L"].rotation_euler = (sh, 0, -uz)
    pb["sh.R"].rotation_euler = (sh, 0, uz)
    pb["ua.L"].rotation_euler = (ua, 0, -uz)
    pb["ua.R"].rotation_euler = (ua, 0, uz)
    pb["fa.L"].rotation_euler = (fa, 0, 0)
    pb["fa.R"].rotation_euler = (fa, 0, 0)
    for name in pb.keys():
        pb[name].keyframe_insert("rotation_euler", frame=f)
    pb["spine"].keyframe_insert("location", frame=f)


def call_pose(arm, f):
    """The muezzin's call from the minaret's foot in the court: tall, the right arm
    raised to the mouth, the head lifted, a slow sway — the adhan before the prayer."""
    t = f / 28.0 * 2 * math.pi
    s = math.sin(t)
    c = math.cos(t)
    rest_pose(arm)
    pb = arm.pose.bones
    pb["spine"].rotation_euler = (0.03 + 0.02 * s, 0.06 * c, 0.02 * s)
    pb["head"].rotation_euler = (-0.12 - 0.05 * s, 0.15 * c, 0)
    pb["ua.R"].rotation_euler = (-2.5 - 0.15 * s, 0, 0.35)
    pb["fa.R"].rotation_euler = (-0.5 - 0.2 * max(0, s), 0, 0)
    pb["ua.L"].rotation_euler = (0.45, 0, -0.55)
    pb["fa.L"].rotation_euler = (-1.9, 0, 0)
    pb["th.L"].rotation_euler = (0.02 * s, 0, 0.02)
    pb["th.R"].rotation_euler = (-0.02 * s, 0, -0.02)
    pb["sh.L"].rotation_euler = (0, 0, 0)
    pb["sh.R"].rotation_euler = (0, 0, 0)
    for name in pb.keys():
        pb[name].keyframe_insert("rotation_euler", frame=f)
    pb["spine"].keyframe_insert("location", frame=f)


FRAMES = [1, 4, 7, 10, 13, 16, 19, 22, 25]

all_objects = []
for row in FIGURES:
    fid, work, robe_c, tunic_c, skin_i, gear, scale, build, dress = row[:9]
    props = row[9] if len(row) > 9 else ()
    obj, mesh = make_figure(fid, work, ROBES[robe_c], TUNICS[tunic_c], skin_i, gear, scale, build, dress, props)
    arm = make_armature(f"{fid}-rig")
    # Parent mesh to armature with an armature modifier; scale the whole figure.
    obj.parent = arm
    obj.matrix_parent_inverse = arm.matrix_world.inverted()
    mod = obj.modifiers.new("armature", "ARMATURE")
    mod.object = arm
    obj.scale = (scale, scale, scale)
    # Actions: walk always; the figure's own work loop.
    wframes = FRAMES
    a1 = add_action(arm, f"{fid}-walk", walk_pose, wframes)
    if work == "pray":
        a2 = add_action(arm, f"{fid}-pray", pray_pose, PRAY_FRAMES)
    elif work == "call":
        a2 = add_action(arm, f"{fid}-call", call_pose, PRAY_FRAMES)
    else:
        a2 = add_action(arm, f"{fid}-{work}", work_pose(work), wframes)
    print("DBGACT", fid, "slot", arm.animation_data.action_slot)
    all_objects += [arm, obj]
    tri = triangles([obj])
    MADE[fid] = {"object": obj, "triangles": tri, "footprint": (0.6, 0.6, 1.8)}
    print(f"ART figures: {fid}: {tri} triangles", flush=True)

# Export.
os.makedirs(out_dir, exist_ok=True)
export_gltf(os.path.join(out_dir, "people.gltf"), all_objects)

# kit.json
kit = {"pieces": {}}
for name, info in MADE.items():
    fp = info["footprint"]
    kit["pieces"][name] = {"footprint": [round(fp[0], 2), round(fp[1], 2), round(fp[2], 2)], "triangles": info["triangles"]}
with open(os.path.join(out_dir, "people.kit.json"), "w") as fh:
    import json
    json.dump(kit, fh, indent=1)
    fh.write("\n")

if preview:
    # A contact sheet of the ten roles mid-loop, so a person can judge the new gaits and carried things.
    ground = bpy.data.materials.new("preview-ground")
    ground.use_nodes = True
    ground.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.55, 0.62, 0.42, 1)
    bpy.context.scene.frame_set(13)
    bpy.context.view_layer.update()
    # Pose sanity for the record: where the elder's head and feet rest, and a child's hoop hand.
    for probe in ("town-man-elder-rig", "child-boy-rig", "harvester-rig"):
        arm = bpy.data.objects[probe]
        bpy.context.view_layer.objects.active = arm
        for pb in arm.pose.bones:
            if pb.name in ("head", "sh.L", "sh.R", "fa.R"):
                print("POSE", probe, pb.name, tuple(round(v, 2) for v in (arm.matrix_world @ pb.head).to_3d()))
    # And the prayer cycle's fold: the worshipper's head should stand tall at qiyam and
    # reach the ground at sujud.
    warm = bpy.data.objects["worshipper-man-a-rig"]
    for f in (1, 20, 33, 47, 64, 80, 97, 110):
        bpy.context.scene.frame_set(f)
        bpy.context.view_layer.update()
        h = warm.matrix_world @ warm.pose.bones["head"].head
        r = warm.matrix_world @ warm.pose.bones["root"].head
        print("PRAYF", f, "head", tuple(round(v, 2) for v in h), "root", tuple(round(v, 2) for v in r))
    i = 0
    for row in FIGURES:
        arm = bpy.data.objects[f"{row[0]}-rig"]
        if row[1] in ("pray", "call"):
            arm.location = (0, -300, 0)  # out of the first sheet's frame
            continue
        col, rr = i % 5, i // 5
        arm.location = ((col - 2) * 4.2, (rr - 0.5) * 5.0, 0)
        i += 1
    render_preview(preview, look_at=(0, 0, 1.0), distance=30, azimuth_deg=-20, elevation_deg=12, ground_material=ground, size=(1600, 900), samples=48)
    print("ART figures: preview at", preview, flush=True)
    # A second sheet mid-prostration, so the prayer poses can be judged too.
    pray_path = preview.rsplit(".", 1)[0] + "-pray.png"
    bpy.context.scene.frame_set(48)
    bpy.context.view_layer.update()
    i = 0
    for row in FIGURES:
        arm = bpy.data.objects[f"{row[0]}-rig"]
        if row[1] in ("pray", "call"):
            col = i % 3
            arm.location = ((col - 1) * 4.5, -((i // 3) * 5.0), 0)
            i += 1
        else:
            arm.location = (0, 300, 0)  # out of the prayer sheet's frame
    render_preview(pray_path, look_at=(0, -4, 0.8), distance=22, azimuth_deg=-90, elevation_deg=10, ground_material=ground, size=(1200, 800), samples=48)
    print("ART figures: prayer preview at", pray_path, flush=True)
print("ART figures: exported", len(all_objects), "objects,", sum(i["triangles"] for i in MADE.values()), "triangles", flush=True)
