"""Granada N7: the trees kit — eight species, each a low-detail LOD0 and a lighter LOD1.

One mesh per node, named "<species>-lod0" / "<species>-lod1", feet at the origin's ground
plane, Blender z up (the exporter turns it to the game's y up). Every vertex carries a
COLOR_0 in the same convention the code-made trees use: crowns are pale-to-white
luminance (the valley's foliage material multiplies them by the season's tint), bark is a
warm multiplier, and the olive — which no grove tints — carries its own silver-green.
LOD1 meshes end in a dark ground patch, the far trees' painted shadow, as the code ones do.

Each species is a list of parts; every part is its own little mesh painted whole, then the
parts are joined into the one node the game instances.

Species and the spot kinds they serve: broad (mulberry) -> "trees", citrus -> "citrus" and
"gardens", almond -> "almonds", poplar -> "poplars", cypress -> "cypresses", pine -> "scrub",
olive -> "olives", vine -> the new trellis spots.
"""
import bmesh
import bpy
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import clear_scene, export_gltf, render_preview, triangles  # noqa: E402
from mathutils import Vector  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out_dir = os.path.abspath(argv[0]) if argv else os.path.abspath("gaming/media/models/granada/ns")
preview = os.path.abspath(argv[1]) if len(argv) > 1 else None

clear_scene()

MADE = {}
LEAF_MAT = None


def hash01(*xs):
    h = 0
    for x in xs:
        h = (h * 374761393 + int(x * 1000)) & 0xFFFFFFFF
    h = (h ^ (h >> 13)) * 1274126177 & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFF) / 65536.0


# ------------------------------------------------------------- geometry bits ----
# Each takes a fresh bmesh and adds one part's geometry.


def g_tube(bm, p0, p1, r0, r1, sides, cap=True):
    d = Vector(p1) - Vector(p0)
    if d.length < 1e-6:
        d = Vector((0, 0, 1))
    d.normalize()
    u = d.cross(Vector((0, 0, 1)))
    if u.length < 1e-4:
        u = Vector((1, 0, 0))
    u.normalize()
    v = d.cross(u).normalized()
    c0, c1 = Vector(p0), Vector(p1)
    ring0 = [bm.verts.new(c0 + (u * math.cos(a) + v * math.sin(a)) * r0) for a in [2 * math.pi * i / sides for i in range(sides)]]
    ring1 = [bm.verts.new(c1 + (u * math.cos(a) + v * math.sin(a)) * r1) for a in [2 * math.pi * i / sides for i in range(sides)]]
    for i in range(sides):
        bm.faces.new([ring0[i], ring0[(i + 1) % sides], ring1[(i + 1) % sides], ring1[i]])
    if cap:
        cb = bm.verts.new(c0)
        ct = bm.verts.new(c1)
        for i in range(sides):
            bm.faces.new([cb, ring0[i], ring0[(i + 1) % sides]])
            bm.faces.new([ct, ring1[(i + 1) % sides], ring1[i]])


def g_ball(bm, centre, radius, scale, sides=7, rings=4, jitter=0.0, jseed=0):
    cx, cy, cz = centre
    sx, sy, sz = scale
    pts = []
    for j in range(rings + 1):
        phi = math.pi * j / rings
        row = []
        for i in range(sides):
            th = 2 * math.pi * i / sides
            jx = (hash01(jseed, i, j, 1) - 0.5) * jitter
            jy = (hash01(jseed, i, j, 2) - 0.5) * jitter
            jz = (hash01(jseed, i, j, 3) - 0.5) * jitter
            row.append(bm.verts.new((cx + radius * sx * (1 + jx) * math.sin(phi) * math.cos(th),
                                     cy + radius * sy * (1 + jy) * math.sin(phi) * math.sin(th),
                                     cz + radius * sz * (1 + jz) * math.cos(phi))))
        pts.append(row)
    for j in range(rings):
        for i in range(sides):
            bm.faces.new([pts[j][i], pts[j][(i + 1) % sides], pts[j + 1][(i + 1) % sides], pts[j + 1][i]])


def g_blob(bm, centre, radius, scale, jitter=0.16, jseed=0, subdiv=1):
    """An icosphere (subdivisions=2 gives 320 faces... checked below), scaled and set."""
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    cx, cy, cz = centre
    sx, sy, sz = scale
    for v in bm.verts:
        co = v.co
        jx = (hash01(jseed, round(co.x * 91), round(co.y * 91), round(co.z * 91), 11) - 0.5) * jitter
        jy = (hash01(jseed, round(co.x * 91), round(co.y * 91), round(co.z * 91), 23) - 0.5) * jitter
        jz = (hash01(jseed, round(co.x * 91), round(co.y * 91), round(co.z * 91), 37) - 0.5) * jitter
        v.co = Vector((cx + radius * sx * (1 + jx) * co.x,
                       cy + radius * sy * (1 + jy) * co.y,
                       cz + radius * sz * (1 + jz) * co.z))


def g_cone(bm, z0, z1, r0, r1, sides):
    ring0 = [bm.verts.new((r0 * math.cos(2 * math.pi * i / sides), r0 * math.sin(2 * math.pi * i / sides), z0)) for i in range(sides)]
    ring1 = [bm.verts.new((r1 * math.cos(2 * math.pi * i / sides), r1 * math.sin(2 * math.pi * i / sides), z1)) for i in range(sides)]
    for i in range(sides):
        bm.faces.new([ring0[i], ring0[(i + 1) % sides], ring1[(i + 1) % sides], ring1[i]])
    top = bm.verts.new((0, 0, z1))
    bot = bm.verts.new((0, 0, z0))
    for i in range(sides):
        bm.faces.new([top, ring1[(i + 1) % sides], ring1[i]])
        bm.faces.new([bot, ring0[i], ring0[(i + 1) % sides]])


def g_box(bm, centre, size):
    x, y, z = centre
    sx, sy, sz = size
    verts = [bm.verts.new((x + dx * sx / 2, y + dy * sy / 2, z + dz * sz / 2)) for dx, dy, dz in
             [(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)]]
    for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (4, 0, 3, 7)]:
        bm.faces.new([verts[i] for i in f])


def g_disc(bm, radius):
    """The far tree's painted shadow: a flat dark seven-point patch on the ground."""
    rim = [bm.verts.new((radius * math.cos(i / 7 * math.pi * 2), radius * math.sin(i / 7 * math.pi * 2) * 0.8, 0.03)) for i in range(7)]
    c = bm.verts.new((0, 0, 0.03))
    for i in range(7):
        bm.faces.new([c, rim[i], rim[(i + 1) % 7]])


# ------------------------------------------------------------- the shading ----


def shade_of(mode, z0, z1, seed, co):
    """A vertex's colour multiplier, in the code trees' convention."""
    j = (hash01(seed, round(co.x * 40), round(co.y * 40), round(co.z * 40)) - 0.5) * 0.14
    if mode == "disc":
        v = 0.75 + j
        return (0.16 * v, 0.17 * v, 0.2 * v)
    if mode == "bark":
        v = 1 + j
        # Darker toward the foot, as the code's trunks read.
        t = 0.75 + 0.25 * min(1.0, max(0.0, (co.z - z0) / max(0.5, z1 - z0)))
        return (0.52 * v * t, 0.38 * v * t, 0.27 * v * t)
    if mode == "olive-bark":
        t = 0.8 + 0.2 * min(1.0, max(0.0, (co.z - z0) / max(0.5, z1 - z0)))
        return (0.4 * t + j * 0.3, 0.32 * t + j * 0.3, 0.25 * t + j * 0.3)
    if mode == "olive":
        t = min(1.0, max(0.0, (co.z - z0) / max(0.5, z1 - z0)))
        return (0.36 + 0.26 * t + j * 0.4, 0.44 + 0.24 * t + j * 0.4, 0.36 + 0.22 * t + j * 0.4)
    # "crown": the code's SHADE_LO to SHADE_HI ramp — cool dark below, white above.
    t = min(1.0, max(0.0, (co.z - z0) / max(0.5, z1 - z0)))
    v = min(1.0, 0.55 + 0.45 * t + j * 0.5)
    return (0.36 + 0.64 * v, 0.38 + 0.62 * v, 0.44 + 0.56 * v)


def leaf_material():
    global LEAF_MAT
    if LEAF_MAT is None:
        m = bpy.data.materials.new("leaf")
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        # The vertex colour is the tree's own shading; wire it in so the exporter keeps it.
        vcol = nt.nodes.new("ShaderNodeVertexColor")
        vcol.layer_name = "Col"
        mix = nt.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs["Fac"].default_value = 1.0
        mix.inputs["Color2"].default_value = (1.0, 1.0, 1.0, 1)
        nt.links.new(vcol.outputs["Color"], mix.inputs["Color1"])
        nt.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.9
        LEAF_MAT = m
    return LEAF_MAT


def part_object(draw, mode, z0, z1, seed):
    """One part as its own mesh, every vertex painted by shade_of."""
    bm = bmesh.new()
    draw(bm)
    me = bpy.data.meshes.new("part")
    bm.to_mesh(me)
    bm.free()
    me.update()
    attr = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            attr.data[li].color = (*shade_of(mode, z0, z1, seed, co), 1.0)
    me.materials.append(leaf_material())
    obj = bpy.data.objects.new("part", me)
    bpy.context.scene.collection.objects.link(obj)
    return obj


# ------------------------------------------------------------- the species ----
# A species is a list of (draw, mode, z0, z1, seed). Heights are the code trees'
# own measures at spot scale 1.


def tube(p0, p1, r0, r1, sides, mode, seed, cap=True):
    z0, z1 = min(p0[2], p1[2]), max(p0[2], p1[2])
    return (lambda bm: g_tube(bm, p0, p1, r0, r1, sides, cap), mode, z0, z1, seed)


def ball(centre, radius, scale, mode, seed, sides=7, rings=4, jitter=0.0, jseed=0):
    return (lambda bm: g_ball(bm, centre, radius, scale, sides, rings, jitter, jseed), mode, centre[2] - radius * scale[2], centre[2] + radius * scale[2], seed)


def blob(centre, radius, scale, mode, seed, jitter=0.16, fine=False):
    return (lambda bm: g_blob(bm, centre, radius, scale, jitter, seed * 31 + 7, 2 if fine else 1), mode, centre[2] - radius * scale[2], centre[2] + radius * scale[2], seed)


def cone(z0, z1, r0, r1, sides, mode, seed):
    return (lambda bm: g_cone(bm, z0, z1, r0, r1, sides), mode, z0, z1, seed)


def box(centre, size, mode, seed):
    return (lambda bm: g_box(bm, centre, size), mode, centre[2] - size[2] / 2, centre[2] + size[2] / 2, seed)


def disc(radius, seed=1):
    return (lambda bm: g_disc(bm, radius), "disc", 0.0, 0.1, seed)


def broad(lod):
    """Mulberry: a leaning trunk under a broad, irregular crown."""
    if lod == 0:
        return [
            tube((0, 0, 0), (0.28, 0.16, 2.4), 0.34, 0.2, 7, "bark", 1),
            tube((0.28, 0.16, 2.2), (0.8, 0.4, 3.1), 0.18, 0.08, 6, "bark", 2, cap=False),
            blob((0, 0, 3.7), 1.9, (1, 1, 0.82), "crown", 3, 0.18, fine=True),
            *[blob((math.cos(i / 6 * math.pi * 2 + 0.4) * (1.5 + (i % 3) * 0.35),
                    math.sin(i / 6 * math.pi * 2 + 0.4) * (1.5 + (i % 3) * 0.35),
                    3.1 + (i % 2) * 0.7), 1.25 + (i % 2) * 0.3, (1, 1, 0.8), "crown", 10 + i, 0.2, fine=True) for i in range(6)],
            *[blob((math.cos(i / 3 * math.pi * 2 + 1.1) * 0.8, math.sin(i / 3 * math.pi * 2 + 1.1) * 0.8, 4.9 + i * 0.3),
                 1.0, (1, 1, 0.75), "crown", 20 + i, 0.2) for i in range(3)],
        ]
    return [
        disc(3.4),
        tube((0, 0, 0.1), (0.15, 0.1, 2.0), 0.3, 0.16, 5, "bark", 1),
        blob((0, 0, 3.0), 2.1, (1, 1, 0.85), "crown", 3, 0.2),
        blob((0.9, 0.4, 2.6), 1.2, (1, 1, 0.8), "crown", 4, 0.2),
    ]


def citrus(lod):
    """Orange: a short trunk under a dense, rounded crown."""
    if lod == 0:
        return [
            tube((0, 0, 0), (0.12, 0.08, 1.4), 0.22, 0.14, 6, "bark", 1),
            blob((0, 0, 2.3), 1.5, (1, 1, 0.85), "crown", 3, 0.18, fine=True),
            *[blob((math.cos(i / 5 * math.pi * 2 + 0.7) * (0.95 + (i % 2) * 0.3),
                    math.sin(i / 5 * math.pi * 2 + 0.7) * (0.95 + (i % 2) * 0.3),
                    1.9 + (i % 3) * 0.45), 1.05, (1, 1, 0.85), "crown", 10 + i, 0.2, fine=True) for i in range(5)],
            *[blob((math.cos(i / 4 * math.pi * 2 + 2.0) * 1.3, math.sin(i / 4 * math.pi * 2 + 2.0) * 1.3, 2.6 + (i % 2) * 0.5),
                 0.7, (1, 1, 0.8), "crown", 30 + i, 0.22) for i in range(4)],
        ]
    return [
        disc(2.6),
        tube((0, 0, 0.1), (0.08, 0.05, 1.1), 0.18, 0.11, 5, "bark", 1),
        blob((0, 0, 1.9), 1.7, (1, 1, 0.85), "crown", 3, 0.2),
    ]


def almond(lod):
    """Almond: airier than the orange, its crown lifted a little higher."""
    if lod == 0:
        return [
            tube((0, 0, 0), (0.1, 0.06, 1.7), 0.2, 0.13, 6, "bark", 1),
            blob((0, 0, 2.5), 1.4, (1, 1, 0.85), "crown", 3, 0.2, fine=True),
            *[blob((math.cos(i / 4 * math.pi * 2 + 0.2) * (1.0 + (i % 2) * 0.35),
                    math.sin(i / 4 * math.pi * 2 + 0.2) * (1.0 + (i % 2) * 0.35),
                    2.1 + (i % 2) * 0.6), 1.0, (1, 1, 0.85), "crown", 10 + i, 0.22, fine=True) for i in range(4)],
            *[blob((math.cos(i / 3 * math.pi * 2 + 1.4) * 1.5, math.sin(i / 3 * math.pi * 2 + 1.4) * 1.5, 3.1 + (i % 2) * 0.4),
                 0.65, (1, 1, 0.8), "crown", 30 + i, 0.22) for i in range(3)],
        ]
    return [
        disc(2.4),
        tube((0, 0, 0.1), (0.07, 0.05, 1.3), 0.16, 0.1, 5, "bark", 1),
        blob((0, 0, 2.1), 1.6, (1, 1, 0.85), "crown", 3, 0.22),
    ]


def poplar(lod):
    """Poplar: a tall narrow column of foliage on a short trunk."""
    if lod == 0:
        return [
            tube((0, 0, 0), (0.08, 0.05, 2.4), 0.24, 0.15, 6, "bark", 1),
            *[blob(((i % 2) * 0.3 - 0.15, (i % 3 - 1) * 0.2, z), r, (0.8, 0.8, 1.35), "crown", 10 + i, 0.14, fine=True)
              for i, (z, r) in enumerate([(4.2, 1.5), (6.6, 1.45), (9.0, 1.3), (11.2, 1.0), (13.0, 0.6)])],
        ]
    return [
        disc(2.2),
        tube((0, 0, 0.1), (0.06, 0.04, 1.8), 0.18, 0.11, 5, "bark", 1),
        blob((0, 0, 5.0), 1.5, (0.85, 0.85, 1.9), "crown", 10, 0.16),
        blob((0.2, 0, 9.5), 1.1, (0.8, 0.8, 1.5), "crown", 11, 0.16),
        blob((0, 0, 12.8), 0.55, (0.9, 0.9, 1.2), "crown", 12, 0.16),
    ]


def cypress(lod):
    """Cypress: a dark flame of foliage, widest at the foot."""
    if lod == 0:
        return [
            tube((0, 0, 0), (0.05, 0.03, 1.2), 0.18, 0.13, 6, "bark", 1),
            *[blob(((i % 2) * 0.2 - 0.1, (i % 3 - 1) * 0.15, z), r, (1, 1, sz), "crown", 10 + i, 0.14, fine=(i < 3))
              for i, (z, r, sz) in enumerate([(1.9, 1.05, 1.1), (3.6, 0.95, 1.25), (5.4, 0.8, 1.35), (7.2, 0.6, 1.4), (8.7, 0.38, 1.3)])],
        ]
    return [
        disc(1.7),
        tube((0, 0, 0.1), (0.04, 0.03, 0.9), 0.15, 0.11, 5, "bark", 1),
        blob((0, 0, 2.6), 1.0, (1, 1, 1.6), "crown", 10, 0.16),
        blob((0.1, 0, 6.4), 0.65, (1, 1, 1.7), "crown", 11, 0.16),
        blob((0, 0, 9.2), 0.3, (1, 1, 1.3), "crown", 12, 0.16),
    ]


def pine(lod):
    """Pine: tiered cones on a short trunk — the dry hills' evergreen."""
    if lod == 0:
        return [
            tube((0, 0, 0), (0.06, 0.04, 1.4), 0.16, 0.1, 6, "bark", 1),
            cone(1.0, 2.7, 1.5, 0.55, 8, "crown", 2),
            cone(2.3, 3.7, 1.15, 0.4, 8, "crown", 3),
            cone(3.3, 4.5, 0.8, 0.18, 8, "crown", 4),
        ]
    return [
        disc(1.9),
        tube((0, 0, 0.1), (0.05, 0.03, 1.1), 0.13, 0.09, 5, "bark", 1),
        cone(0.9, 2.6, 1.4, 0.3, 7, "crown", 2),
        cone(2.4, 3.9, 0.85, 0.1, 7, "crown", 3),
    ]


def olive(lod):
    """Olive: a gnarled trunk under a broad silver-green crown. Its own colours — no tint."""
    if lod == 0:
        return [
            tube((0, 0, 0), (0.34, 0.2, 1.5), 0.42, 0.3, 7, "olive-bark", 1),
            tube((0.3, 0.15, 1.3), (0.95, 0.4, 2.3), 0.2, 0.1, 6, "olive-bark", 2, cap=False),
            tube((-0.2, -0.1, 1.2), (-0.75, -0.35, 2.1), 0.16, 0.08, 6, "olive-bark", 3, cap=False),
            *[blob((math.cos(i / 7 * math.pi * 2 + 0.5) * (1.3 + (i % 3) * 0.4),
                    math.sin(i / 7 * math.pi * 2 + 0.5) * (1.3 + (i % 3) * 0.4),
                    2.5 + (i % 3) * 0.55), 1.35, (1, 1, 0.72), "olive", 10 + i, 0.18, fine=(i < 4)) for i in range(7)],
            blob((0.3, 0.1, 3.6), 1.2, (1, 1, 0.7), "olive", 20, 0.18),
        ]
    return [
        disc(3.0),
        tube((0, 0, 0.1), (0.28, 0.16, 1.3), 0.36, 0.24, 5, "olive-bark", 1),
        *[blob((math.cos(i / 3 * math.pi * 2 + 0.9) * (1.1 + (i % 2) * 0.4),
                math.sin(i / 3 * math.pi * 2 + 0.9) * (1.1 + (i % 2) * 0.4),
                2.3 + (i % 2) * 0.5), 1.3, (1, 1, 0.75), "olive", 10 + i, 0.2) for i in range(3)],
    ]


def vine(lod):
    """Vine on a trellis: four posts, rails and a lattice, leafed over the top."""
    parts = [
        *[box((sx * 1.3, sy * 0.95, 1.15), (0.14, 0.14, 2.3), "bark", 1 + sx * 2 + sy) for sx in (-1, 1) for sy in (-1, 1)],
        *[box((0, sy, 1.7), (2.7, 0.07, 0.07), "bark", 5) for sy in (-0.95, 0.95)],
        *[box((0, sy, 2.15), (2.7, 0.07, 0.07), "bark", 6) for sy in (-0.95, 0.95)],
        *[box((sx, 0, 1.95), (0.06, 1.9, 0.06), "bark", 7) for sx in (-0.8, 0.8)],
    ]
    if lod == 0:
        parts += [
            blob((0, 0, 2.35), 1.15, (1.15, 0.85, 0.42), "crown", 10, 0.2, fine=True),
            blob((-0.9, 0.4, 2.2), 0.75, (1, 0.9, 0.5), "crown", 11, 0.2, fine=True),
            blob((0.9, -0.4, 2.25), 0.8, (1, 0.9, 0.5), "crown", 12, 0.2, fine=True),
            blob((0.2, -0.7, 2.1), 0.6, (1, 0.9, 0.5), "crown", 13, 0.2),
            blob((-0.3, 0.75, 2.15), 0.62, (1, 0.9, 0.5), "crown", 14, 0.2),
        ]
    else:
        parts = [disc(2.0)] + parts + [blob((0, 0, 2.2), 1.3, (1.1, 0.85, 0.4), "crown", 15, 0.22)]
    return parts


SPECIES = {
    "broad": broad,
    "citrus": citrus,
    "almond": almond,
    "poplar": poplar,
    "cypress": cypress,
    "pine": pine,
    "olive": olive,
    "vine": vine,
}


def build(name, specs):
    objs = [part_object(*spec) for spec in specs]
    # Join the parts into the one node the game instances.
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = name
    me = obj.data
    me.name = name
    print("   attrs:", [(a.name, a.domain, a.data_type) for a in me.color_attributes], flush=True)
    tri = triangles([obj])
    MADE[name] = {"object": obj, "triangles": tri}
    return obj


os.makedirs(out_dir, exist_ok=True)
all_objects = []
for name, fn in SPECIES.items():
    for lod in (0, 1):
        obj = build(f"{name}-lod{lod}", fn(lod))
        all_objects.append(obj)
        print(f"  {name}-lod{lod}: {MADE[f'{name}-lod{lod}']['triangles']} triangles", flush=True)

# export_gltf's defaults would carry every colour attribute twice over; this kit wants
# exactly the one it painted, as COLOR_0.
for obj in bpy.context.scene.objects:
    obj.select_set(obj in all_objects)
bpy.context.view_layer.objects.active = all_objects[0]
wanted = dict(filepath=os.path.join(out_dir, "trees.gltf"), export_format="GLTF_SEPARATE", use_selection=True, export_apply=True, export_yup=True, export_tangents=True, export_texture_dir="textures", export_image_format="JPEG", export_image_quality=90, export_jpeg_quality=90, export_materials="EXPORT", export_cameras=False, export_lights=False, export_extras=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False)
known = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
bpy.ops.export_scene.gltf(**{k: v for k, v in wanted.items() if k in known})

kit = {"pieces": {}}
for name, info in MADE.items():
    kit["pieces"][name] = {"triangles": info["triangles"]}
with open(os.path.join(out_dir, "trees.kit.json"), "w") as fh:
    import json
    json.dump(kit, fh, indent=1)
    fh.write("\n")
print("ART trees: exported", len(all_objects), "objects,", sum(i["triangles"] for i in MADE.values()), "triangles", flush=True)

if preview:
    # A contact sheet: the eight species in two rows of four, each pair LOD0 then LOD1.
    ground = bpy.data.materials.new("preview-ground")
    ground.use_nodes = True
    ground.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.55, 0.62, 0.42, 1)
    i = 0
    for name in SPECIES:
        for lod in (0, 1):
            o = MADE[f"{name}-lod{lod}"]["object"]
            col, row = i % 4, i // 4
            o.location = ((col - 1.5) * 14.0, (row - 0.5) * 20.0, 0)
            i += 1
    render_preview(preview, look_at=(0, 0, 5), distance=46, azimuth_deg=-28, elevation_deg=16, ground_material=ground, size=(1600, 900), samples=48)
    print("ART trees: preview at", preview, flush=True)
