"""The Golden Age's Friday mosque: the district's mosque at all times (founder's ruling, 30 November 2026).

Run: blender --background --factory-startup --python gaming/art/blender/golden_age_mosque.py -- <out dir>

Two exports: mosque.gltf and mosque-lod1.gltf, into the game's models folder. The game reads the primitives
apart by material name (the same names golden_age_buildings.py uses) and merges them into its own per-material
meshes, so the mosque costs no draw call of its own. Materials carry the colours the game's vertex colours
carry, because those colours are baked into the vertices on reading.

Conventions: 1 unit = 1 metre; the origin is on the ground at the centre of the court (the point the game's
MOSQUE_AT names); the gate — the side that faces the district — faces Blender -Y, which the glTF exporter
writes as the game's +Z. The court is 32 x 24 m of paving; the prayer hall stands across the north side under
a great turquoise dome and two small ones; arcades run the length of the east and west sides; a square brick
minaret with a balcony and a glazed cap stands at the south-east corner beside the gate. The four court trees
stay the game's own props. An original, generic building in the game's vocabulary, not a reconstruction;
prototype only, historical review pending.
"""
import math, os, sys
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = os.path.abspath(argv[0]) if argv else os.path.abspath('gaming/media/models/golden-age')
os.makedirs(out, exist_ok=True)

# The colours the game's procedural buildings carry in their vertices (games/golden-age/src/view/board.ts).
def mat(name, rgb):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1); m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Roughness'].default_value = .85
    return m

M = {k: mat(k, v) for k, v in {
    'plaster': (.86, .82, .72),
    'plaster_dark': (.62, .56, .46),
    'glaze': (.1, .62, .62),
    'startile': (1, 1, 1),
    'cobalt': (.13, .32, .88),
    'wood': (.5, .4, .3),
    'darkwood': (.3, .22, .16),
    'brick': (.9, .62, .44),
    'ashlar': (.8, .72, .58),
    'roof': (.72, .64, .5),
    'fabric': (.85, .5, .12),
    'lattice': (.45, .34, .24),
    'gold': (.85, .66, .26),
    'water': (.05, .3, .32),
}.items()}
# The basin's still water reads as the game's canal water.
M['water'].diffuse_color = (0.05, 0.3, 0.32, 1)
M['water'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.05, 0.3, 0.32, 1)

def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

def cube(loc, scale, material, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    if bevel:
        mod = o.modifiers.new('soft', 'BEVEL'); mod.width = bevel; mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return o

def cyl(loc, radius, depth, material, rot=(0, 0, 0), verts=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object; o.data.materials.append(material); return o

def dome(loc, radius, height, material, seg=18, rings=7, pointed=1.15):
    """A pointed dome of revolution about Blender Z at loc (x, y, base z)."""
    import bmesh
    me = bpy.data.meshes.new('dome')
    verts, faces = [], []
    for j in range(rings + 1):
        t = j / rings
        ang = (t * math.pi) / 2
        r = radius * math.cos(ang) ** 0.9
        y = height * math.sin(ang) ** pointed * (1 + 0.18 * t)
        for i in range(seg):
            a = (i / seg) * math.pi * 2
            verts.append((r * math.cos(a), r * math.sin(a), y))
    for j in range(rings):
        for i in range(seg):
            a = j * seg + i
            b = j * seg + (i + 1) % seg
            c = (j + 1) * seg + (i + 1) % seg
            d = (j + 1) * seg + i
            faces.append((a, b, d) if j == rings - 1 else (a, b, c, d))
    me.from_pydata(verts, [], faces)
    me.materials.append(material)
    o = bpy.data.objects.new('dome', me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    return o

def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    parts[0].name = name
    return parts[0]

def crenellation(parts, length, y0, y1, ztop, material, step=1.1):
    """Merlons along Blender X over a wall whose y extent is y0..y1."""
    n = max(1, int(length / step))
    for i in range(n):
        x = -length / 2 + (i + 0.5) * length / n
        parts.append(cube((x, (y0 + y1) / 2, ztop + 0.14), (0.22, abs(y1 - y0) / 2, 0.14), material))

def arcade(parts, cx, cy, length, depth, h, bays, material, shade, bay_pitch=None):
    """An arcade wall along Blender X at (cx, cy): piers, stepped pointed arches, shade behind.

    The wall stands `depth` thick centred on cy, `length` along x, `h` tall. The open side is -Y
    (toward the court / the game's +Z).
    """
    pitch = bay_pitch or length / bays
    n = int(round(length / pitch))
    pitch = length / n
    # The wall behind the arches, and the shade panel just inside the opening.
    parts.append(cube((cx, cy + depth / 2 - 0.05, h / 2), (length / 2, 0.1, h / 2), shade))
    for i in range(n + 1):
        x = cx - length / 2 + i * pitch
        parts.append(cube((x, cy - depth / 2 + 0.14, h / 2), (0.26, 0.28, h / 2), material))
    for i in range(n):
        x = cx - length / 2 + (i + 0.5) * pitch
        half = pitch / 2 - 0.26
        spring, crown = h * 0.52, h * 0.82
        # stepped pointed arch: four steps a side, then the band to the top
        for st in range(4):
            t0, t1 = st / 4, (st + 1) / 4
            x0 = half * (1 - t0 ** 1.3); x1 = half * (1 - t1 ** 1.3)
            y0 = spring + (crown - spring) * t0; y1 = spring + (crown - spring) * t1
            xm = (x0 + x1) / 2
            zm = (y0 + y1) / 2
            for sx in (-1, 1):
                parts.append(cube((x + sx * xm, cy - depth / 2 + 0.14, zm),
                                  (max(xm, 0.07), 0.28, (y1 - y0) / 2 + 0.02), material))
        parts.append(cube((x, cy - depth / 2 + 0.14, (h + crown) / 2 - 0.05),
                          (half - 0.1, 0.28, (h - crown) / 2 + 0.1), material))
        # The dark reveal inside the arch.
        parts.append(cube((x, cy - depth / 2 + 0.30, 1.45), (half - 0.42, 0.06, 1.45), shade))
    # The architrave band over the whole run.
    parts.append(cube((cx, cy - depth / 2 + 0.14, h - 0.12), (length / 2 + 0.1, 0.3, 0.12), material))

def side_arcade(parts, sx, cy, length, depth, h, bays, material, shade):
    """An arcade running along Blender Y at x = sx, centred at Blender y = cy (the court's east/west sides).

    Piers along y, stepped pointed arches in the y-z plane, a shade wall just inside them.
    """
    pitch = length / bays
    # Wall behind the arches and the piers on the court side.
    wx = sx + (depth / 2 - 0.05) if sx > 0 else sx - (depth / 2 - 0.05)
    parts.append(cube((wx, cy, h / 2), (0.1, length / 2, h / 2), shade))
    px = sx - depth / 2 + 0.14 if sx > 0 else sx + depth / 2 - 0.14
    for i in range(bays + 1):
        y = cy - length / 2 + i * pitch
        parts.append(cube((px, y, h / 2), (0.28, 0.26, h / 2), material))
    for i in range(bays):
        y = cy - length / 2 + (i + 0.5) * pitch
        half = pitch / 2 - 0.26
        spring, crown = h * 0.52, h * 0.82
        for st in range(4):
            t0, t1 = st / 4, (st + 1) / 4
            y0 = half * (1 - t0 ** 1.3); y1 = half * (1 - t1 ** 1.3)
            ym = (y0 + y1) / 2
            zm = spring + (crown - spring) * (t0 + t1) / 2
            zh = (crown - spring) * (t1 - t0) / 2 + 0.02
            for sy in (-1, 1):
                parts.append(cube((px, y + sy * ym, zm), (0.28, max(ym, 0.07), zh), material))
        parts.append(cube((px, y, (h + crown) / 2 - 0.05), (0.28, half - 0.1, (h - crown) / 2 + 0.1), material))
        parts.append(cube((px + (0.24 if sx > 0 else -0.24), y, 1.45), (0.06, half - 0.42, 1.45), shade))
    parts.append(cube((px, cy, h - 0.12), (0.3, length / 2 + 0.1, 0.12), material))

# ---------------------------------------------------------------- the mosque ----
def mosque(lod=0):
    clear(); P = []
    wall, roof, shade = M['plaster'], M['roof'], M['plaster_dark']
    # The platform the whole mosque stands on: 44 x 44, top at the court's paving level.
    P.append(cube((0, 3.0, -0.625), (22.0, 22.0, 0.975), M['ashlar'], bevel=0.04))
    # The court's paving: 32 x 24 round the fountain.
    P.append(cube((0, 0.0, 0.33), (16.0, 12.0, 0.03), M['ashlar']))
    # The ablution fountain in the middle of the court: a stone basin and its still water.
    P.append(cyl((0, -2.0, 0.36), 2.6, 0.55, M['ashlar'], verts=16))
    P.append(cyl((0, -2.0, 0.62), 2.35, 0.04, M['water'], verts=16))
    P.append(cyl((0, -2.0, 1.5), 0.14, 1.8, M['ashlar'], verts=8))
    P.append(cone_small((0, -2.0, 2.45), 0.5, 0.12, M['glaze']) if lod == 0 else cube((0, -2.0, 2.45), (0.5, 0.5, 0.12), M['glaze']))
    # The prayer hall across the north side (Blender y = +13..+27): arcade to the court, dome over
    # the bay before the mihrab wall.
    hy = 20.0  # hall centre in Blender y (game z -20)
    hd = 14.0
    if lod == 0:
        arcade(P, 0, hy - hd / 2 + 0.9, 40.0, 5.4, 7.2, 9, wall, shade, 4.4)
        # The hall's body behind the arcade.
        P.append(cube((0, hy + 3.4, 3.6), (20.0, 3.3, 3.6), wall, bevel=0.05))
        P.append(cube((0, hy + 3.4, 7.3), (20.15, 3.45, 0.12), roof))
        # The great dome on its drum and two small ones, turquoise.
        P.append(cyl((0, hy, 8.05), 4.3, 1.1, wall, verts=18))
        P.append(cyl((0, hy, 9.15), 4.36, 0.4, M['startile'], verts=18))
        P.append(dome((0, hy, 9.35), 4.1, 3.9, M['glaze'], seg=20, rings=8, pointed=1.1))
        for sx in (-12, 12):
            P.append(cyl((sx, hy, 8.05), 2.0, 0.8, wall, verts=14))
            P.append(dome((sx, hy, 8.45), 1.8, 1.9, M['glaze'], seg=14, rings=6, pointed=1.05))
        crenellation(P, 40.0, hy - hd / 2 + 0.9 - 2.7, hy + 3.4 + 3.3, 7.42, wall)
    else:
        # LOD1: the hall as masses — front wall with three arch openings suggested by piers, plain dome shells.
        P.append(cube((0, hy - hd / 2 + 0.9, 3.6), (20.0, 0.35, 3.6), wall))
        for i in range(10):
            P.append(cube((-18 + i * 4.0, hy - hd / 2 + 0.9, 3.4), (0.5, 0.4, 3.2), wall))
        P.append(cube((0, hy + 3.4, 3.6), (20.0, 3.3, 3.6), wall, bevel=0.05))
        P.append(cyl((0, hy, 8.05), 4.3, 1.1, wall, verts=12))
        P.append(dome((0, hy, 9.15), 4.1, 3.6, M['glaze'], seg=12, rings=5, pointed=1.1))
        for sx in (-12, 12):
            P.append(dome((sx, hy, 8.05), 1.9, 1.8, M['glaze'], seg=10, rings=4, pointed=1.05))
        # A parapet's merlons along the hall's front, so the distance making keeps the roofline.
        for i in range(9):
            P.append(cube((-17.6 + i * 4.4, hy - hd / 2 + 0.9, 7.5), (0.3, 0.4, 0.16), wall))
    # The east and west arcades round the court (Blender x = ±14..±20, y -16..+12).
    if lod == 0:
        side_arcade(P, 17.0, -2.0, 28.0, 6.0, 5.0, 8, wall, shade)
        side_arcade(P, -17.0, -2.0, 28.0, 6.0, 5.0, 8, wall, shade)
    else:
        for sx in (17.0, -17.0):
            wx = sx + (3.0 - 0.05) if sx > 0 else sx - (3.0 - 0.05)
            P.append(cube((wx, -2.0, 2.5), (0.1, 14.0, 2.5), shade))
            P.append(cube((sx - 2.86 if sx > 0 else sx + 2.86, -2.0, 2.5), (0.3, 14.0, 2.5), wall))
            P.append(cube((sx - 2.86 if sx > 0 else sx + 2.86, -2.0, 5.05), (0.35, 14.1, 0.12), roof))
    # The south wall towards the district (Blender y = -18), with its gate at the middle.
    if lod == 0:
        for sx in (-12.5, 12.5):
            P.append(cube((sx, -18.0, 2.7), (7.5, 1.0, 2.7), wall, bevel=0.03))
            crenellation(P, 15.0, -19.0, -17.0, 5.42, wall)
        # The gate's tall block and its deep pointed opening in shade.
        P.append(cube((0, -18.0, 4.2), (5.0, 1.3, 4.2), wall, bevel=0.04))
        P.append(cube((0, -19.35, 3.1), (2.1, 0.06, 3.1), shade))
        P.append(cube((0, -19.3, 6.6), (1.6, 0.1, 0.5), M['startile']))
        P.append(cube((0, -19.32, 3.4), (0.8, 0.05, 2.2), M['darkwood']))
    else:
        for sx in (-12.5, 12.5):
            P.append(cube((sx, -18.0, 2.7), (7.5, 1.0, 2.7), wall))
        P.append(cube((0, -18.0, 4.2), (5.0, 1.3, 4.2), wall))
        P.append(cube((0, -19.3, 3.1), (2.1, 0.06, 3.1), shade))
    # The minaret at the south-east corner (game 21.5, 18 → Blender 21.5, -18): a square brick
    # shaft, a balcony, a lantern stage and a small glazed cap.
    mx, my = 21.5, -18.0
    if lod == 0:
        P.append(cube((mx, my, 11.0), (2.1, 2.1, 11.5), M['brick'], bevel=0.03))
        # Brick courses suggested by thin string courses.
        for zc in (6.0, 12.0, 18.0):
            P.append(cube((mx, my, zc), (2.16, 2.16, 0.14), M['plaster_dark']))
        P.append(cube((mx, my, 22.25), (2.7, 2.7, 0.25), wall))
        P.append(cube((mx, my, 24.6), (1.5, 1.5, 2.1), wall, bevel=0.03))
        # The lantern's open arches on four faces.
        for i in range(4):
            a = i * math.pi / 2
            P.append(cube((mx + math.sin(a) * 1.52, my - math.cos(a) * 1.52, 24.6), (0.5, 0.06, 1.6), shade, rot=(0, 0, a)))
        P.append(dome((mx, my, 26.7), 1.6, 1.9, M['glaze'], seg=12, rings=5, pointed=1.15))
        P.append(cyl((mx, my, 28.7), 0.07, 0.9, M['gold'], verts=6))
    else:
        P.append(cube((mx, my, 11.0), (2.1, 2.1, 11.5), M['brick']))
        for zc in (6.0, 12.0, 18.0):
            P.append(cube((mx, my, zc), (2.16, 2.16, 0.14), M['plaster_dark']))
        P.append(cube((mx, my, 22.25), (2.7, 2.7, 0.25), wall))
        P.append(cube((mx, my, 24.6), (1.5, 1.5, 2.1), wall))
        P.append(dome((mx, my, 26.7), 1.6, 1.7, M['glaze'], seg=10, rings=4, pointed=1.15))
    return join(P, 'mosque' if lod == 0 else 'mosque-lod1')

def cone_small(loc, r, depth, material, verts=8):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=0.02, depth=depth, location=loc)
    o = bpy.context.object; o.data.materials.append(material); return o

results = {}
for lod, kind in ((0, 'mosque'), (1, 'mosque-lod1')):
    obj = mosque(lod)
    bpy.ops.object.select_all(action='SELECT')
    path = os.path.join(out, kind + '.gltf')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLTF_SEPARATE', use_selection=True, export_yup=True, export_apply=True)
    tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
    results[kind] = (path, tris)
print('GOLDEN_AGE_MOSQUE', {k: v[1] for k, v in results.items()})
