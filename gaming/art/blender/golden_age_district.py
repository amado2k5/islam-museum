"""The Golden Age's district kit: every building type that was still plain geometry, authored in Blender.

Run: blender --background --factory-startup --python gaming/art/blender/golden_age_district.py -- <out dir>

One export, district.gltf, into the game's models folder. Each object in it is one quarter-piece, named for the
slot it stands in (`house-a`, `workshop-kilns`, `granary-vaults`, ...); the game reads the primitives apart by
material name and by the object's name, so each piece joins the same per-material meshes the code-made geometry
feeds and costs no draw call of its own.

Coordinates: 1 unit = 1 metre; every piece is modelled in its quarter's own frame — the origin is the quarter's
centre on the ground, local +Z is the front (the side that looks onto the lane), and the quarter's buildable
square is about 18.4 m across (h = 9.2). The pieces keep the footprints and anchors the code-made builders
use, so a piece stands exactly where its procedural shape stood. An original, generic vocabulary in the same
palette as golden_age_buildings.py and golden_age_mosque.py — not reconstructions; prototype only, historical
review pending.
"""
import math, os, sys
import bpy

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = os.path.abspath(argv[0]) if argv else os.path.abspath('gaming/media/models/golden-age')
os.makedirs(out, exist_ok=True)
H = 9.2  # the quarter's half-size, as board.ts computes it

# The colours the game's procedural buildings carry in their vertices (games/golden-age/src/view/board.ts).
def mat(name, rgb):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1); m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Roughness'].default_value = .85
    return m

M = {k: mat(k, v) for k, v in {
    'plaster': (.86, .82, .72), 'plaster_dark': (.62, .56, .46), 'glaze': (.1, .62, .62),
    'startile': (1, 1, 1), 'cobalt': (.13, .32, .88), 'wood': (.5, .4, .3), 'darkwood': (.3, .22, .16),
    'brick': (.9, .62, .44), 'ashlar': (.8, .72, .58), 'roof': (.72, .64, .5), 'fabric': (.85, .5, .12),
    'lattice': (.45, .34, .24), 'gold': (.85, .66, .26), 'water': (.05, .3, .32), 'earth': (.72, .62, .48),
    'paving': (.9, .84, .72), 'field': (.7, .8, .45), 'grass': (.6, .7, .5), 'canalwater': (.05, .3, .32),
    'litwindow': (.95, .75, .35), 'prop': (.6, .5, .4), 'foliage': (.4, .6, .3),
}.items()}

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

def dome(loc, radius, height, material, seg=16, rings=6, pointed=1.12):
    """A pointed dome of revolution about Blender Z at loc (x, y, base z)."""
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
            c = (i + 1) % seg + (j + 1) * seg
            d = (j + 1) * seg + i
            faces.append((a, b, d) if j == rings - 1 else (a, b, c, d))
    me.from_pydata(verts, [], faces)
    me.materials.append(material)
    o = bpy.data.objects.new('dome', me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    return o

def halfvault(name, cx, cz, w, length, wall_h, material):
    """A barrel vault running along game Z at (cx, cz): plaster walls and a half-round roof, end walls.

    Game coords in, Blender coords out (Blender y = -game z). Returns every object it made.
    """
    parts = [cube((cx, -cz, (wall_h - 0.6) / 2), (w / 2, length / 2, (wall_h + 0.6) / 2), material)]
    # Roof: half cylinder, axis along Blender Y (game Z), radius w/2, springing at wall_h.
    seg, rings = 10, 1
    me = bpy.data.meshes.new(name + '-roof')
    verts, faces = [], []
    r = w / 2
    for j in range(rings + 1):
        zoff = -length / 2 + length * j / rings
        for i in range(seg + 1):
            a = math.pi * i / seg
            verts.append((cx + r * math.cos(a), -cz + zoff, wall_h + r * 0.9 * math.sin(a)))
    for j in range(rings):
        for i in range(seg):
            a = j * (seg + 1) + i
            faces.append((a, a + 1, a + seg + 2, a + seg + 1))
    me.from_pydata(verts, [], faces)
    me.materials.append(material)
    o = bpy.data.objects.new(name + '-roof', me)
    bpy.context.collection.objects.link(o)
    parts.append(o)
    # End walls: half-disc fans at both z ends.
    for sz in (-1, 1):
        verts = [(cx, -cz + sz * length / 2, wall_h - 0.6)]
        for i in range(seg + 1):
            a = math.pi * i / seg
            verts.append((cx + r * math.cos(a), -cz + sz * length / 2, wall_h - 0.6 + r * 0.9 * math.sin(a) + 0.6))
        faces = [(0, i + 1, i + 2) for i in range(seg)]
        me2 = bpy.data.meshes.new(name + '-end')
        me2.from_pydata(verts, [], faces)
        me2.materials.append(material)
        o2 = bpy.data.objects.new(name + '-end', me2)
        bpy.context.collection.objects.link(o2)
        parts.append(o2)
    return parts

# Game-coord helpers: (x, z) is the quarter frame's local ground point, y is up. Blender y = -z.
def box(parts, x, z, y0, w, h, d, material, bevel=0.0):
    parts.append(cube((x, -z, y0 + h / 2), (w / 2, d / 2, h / 2), material, bevel))

def cylg(parts, x, z, r, h, material, y0=0.0, verts=12):
    parts.append(cyl((x, -z, y0 + h / 2), r, h, material, verts=verts))

def domeg(parts, x, z, r, y, material, seg=16, rings=6, pointed=1.12):
    parts.append(dome((x, -z, y), r, r * pointed * 1.35, material, seg=seg, rings=rings, pointed=pointed))

def window(parts, x, z, y, w, h, mat='lattice', frame='darkwood'):
    """A window on a wall whose outward face looks toward +z (front): dark reveal, frame, sill."""
    box(parts, x, z - 0.02, y, w + 0.24, h + 0.24, 0.1, M[frame])
    box(parts, x, z - 0.1, y, w, h, 0.06, M[mat])
    box(parts, x, z - 0.14, y - 0.1, w + 0.4, 0.1, 0.3, M['ashlar'])

def doorw(parts, x, z, w=1.15, h=2.15, wallmat='ashlar'):
    """A door on a +z-facing wall: darkwood leaf, ashlar jambs and lintel."""
    box(parts, x, z - 0.02, 0, w + 0.5, h + 0.4, 0.16, M[wallmat])
    box(parts, x, z - 0.12, 0, w, h, 0.08, M['darkwood'])

def parapet(parts, cx, cz, w, d, y, wall='plaster', roof='roof'):
    """The flat roof's parapet and cap, as wing()/parapetRoof draw it: a low wall round the edge, roof tint on top."""
    t = 0.4
    box(parts, cx, cz + d / 2 - t / 2, y, w, 0.85, t, M[wall])
    box(parts, cx, cz - d / 2 + t / 2, y, w, 0.85, t, M[wall])
    box(parts, cx + w / 2 - t / 2, cz, y, t, 0.85, d - 2 * t, M[wall])
    box(parts, cx - w / 2 + t / 2, cz, y, t, 0.85, d - 2 * t, M[wall])
    box(parts, cx, cz, y + 0.85, w - 2 * t, 0.12, d - 2 * t, M[roof])

def wingg(parts, cx, cz, w, d, h, wall='plaster', roof='roof', door_front=True, windows=True):
    """A plain wing like kit.ts wing(): plaster block from y=-1.2 to h+0.85, parapet and roof cap, front door."""
    box(parts, cx, cz, -1.2, w, h + 0.85 + 1.2, d, M[wall])
    parapet(parts, cx, cz, w, d, h, wall, roof)
    if door_front:
        doorw(parts, cx, cz + d / 2, 1.15, 2.15)
    if windows:
        n = max(1, int((w - 1.6) / 3.1))
        for i in range(n):
            x = cx - w / 2 + (i + 0.5) * w / n
            window(parts, x, cz + d / 2, 2.0, 0.7, 0.8)
            window(parts, x, cz - d / 2, 2.0, 0.7, 0.8)
        for sz in (-1, 1):
            for i in range(max(1, int((d - 1.6) / 3.1))):
                z = cz - d / 2 + (i + 0.5) * d / max(1, int((d - 1.6) / 3.1))
                # side windows face ±x: thin boxes proud of the side wall
                box(parts, cx + sz * (w / 2 + 0.02), z, 2.0, 0.1, 0.8, 0.7, M['lattice'])
                box(parts, cx + sz * (w / 2 + 0.08), z, 1.95, 0.16, 0.9, 0.78, M['darkwood'])

def join_named(parts, name):
    """Join a piece's objects into one object carrying the piece's name."""
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    parts[0].name = name
    parts[0].data.name = name
    return parts[0]

# ---------------------------------------------------------------- the pieces ----
def p_house_a():
    """A courtyard house: four wings round a paved court, one front door and windows, a small dome on the back wing."""
    P = []
    w, d, t = 16.4, 15.2, 4.4
    cx, cz = 0.0, 0.4
    h = 6.8
    # Four wings around the court (front +z lower, back taller), the front one with the door.
    wingg(P, cx, cz + d / 2 - t / 2, w, t, 5.2, door_front=False, windows=True)
    wingg(P, cx, cz - d / 2 + t / 2, w, t, h, door_front=False, windows=True)
    wingg(P, cx - w / 2 + t / 2, cz, t, d - 2 * t, h - 0.6, door_front=False, windows=True)
    wingg(P, cx + w / 2 - t / 2, cz, t, d - 2 * t, h - 0.6, door_front=False, windows=True)
    doorw(P, cx, cz + d / 2, 1.3, 2.3)
    # The court's paving.
    box(P, cx, cz, 0.0, w - 2 * t, 0.08, d - 2 * t, M['paving'])
    # A tree's spot stays the game's prop; a little dome over the back wing's corner.
    domeg(P, cx + w / 2 - t / 2, cz - d / 2 + t / 2, t * 0.4, h + 0.85, M['glaze'], seg=10, rings=4)
    return join_named(P, 'house-a')

def p_house_b():
    """Two narrower houses side by side, each with its own door and windows."""
    P = []
    for sx in (-1, 1):
        cx = sx * 4.75
        wingg(P, cx, 1.6, 8.6, 13.0, 5.8 if sx < 0 else 6.8, windows=True)
    return join_named(P, 'house-b')

def p_house_c():
    """A taller town house: two storeys, a deeper parapet and a row of upper windows."""
    P = []
    cx, cz, w, d, h = 0.3, 0.6, 14.6, 14.6, 7.4
    wingg(P, cx, cz, w, d, h, windows=False)
    n = 3
    for i in range(n):
        x = cx - w / 2 + (i + 0.5) * w / n
        window(P, x, cz + d / 2, 2.0, 0.8, 0.9)
        window(P, x, cz + d / 2, 4.6, 1.0, 1.3)
        window(P, x, cz - d / 2, 2.0, 0.8, 0.9)
        window(P, x, cz - d / 2, 4.6, 1.0, 1.3)
    return join_named(P, 'house-c')

def p_farmhouse():
    """The farmstead's house: a small block with a parapet and a door, at the quarter's back corner."""
    P = []
    # quarterFarm builds on h = QUARTER_HALF + 0.5 = 9.7 and puts the house at (h - 4.2, -h + 4).
    wingg(P, 9.7 - 4.2, -9.7 + 4.0, 6.4, 5.6, 3.1, windows=True)
    return join_named(P, 'farmhouse')

def p_workshop_hall():
    """The workshop's main hall with its lean-to along the side, as quarterWorkshop's qi 0 builds it."""
    P = []
    wingg(P, -1.5, -H + 5.2, 13.0, 9.0, 4.6, windows=True)
    # The lean-to on posts along the +x side: two posts and a shallow roof.
    for z in (-H + 2.0, -H + 8.4):
        box(P, H - 0.9, z, 0, 0.18, 2.9, 0.18, M['wood'])
    box(P, H - 2.6, -H + 5.2, 2.9, 4.2, 0.14, 7.4, M['wood'])
    return join_named(P, 'workshop-hall')

def p_workshop_kilns():
    """Two beehive kilns with chimneys and the fuel stacks, as qi 1 builds them."""
    P = []
    for x, z, r in [(-3.6, -2.4, 2.9), (3.4, 1.2, 2.4)]:
        cylg(P, x, z, r, 1.3, M['brick'], y0=0, verts=14)
        domeg(P, x, z, r * 1.02, 1.3, M['brick'], seg=14, rings=5, pointed=1.0)
        cylg(P, x, z, 0.42, 0.9, M['darkwood'], y0=1.3 + r * 0.98, verts=8)
    # Fuel stacks.
    for i in range(3):
        box(P, -H + 2.2 + i * 2.3, H - 2.4, 0, 1.9, 0.9 + 0.3 * (i % 2), 3.2, M['wood'])
    return join_named(P, 'workshop-kilns')

def p_workshop_dyes():
    """Six dye vats and the drying lines with their cloth, as qi 2 builds them."""
    P = []
    dyes = [(.5, .1, .12), (.1, .22, .5), (.8, .62, .12), (.18, .42, .22), (.62, .2, .5), (.2, .45, .55)]
    for i in range(6):
        x = -H + 2.6 + (i % 3) * 3.6
        z = H - 2.6 - (i // 3) * 3.6
        cylg(P, x, z, 1.35, 0.75, M['ashlar'], y0=0, verts=14)
        cylg(P, x, z, 1.15, 0.03, mat('fabric%d' % (10 + i), dyes[i]), y0=0.55, verts=14)
    for i in range(3):
        z = -H + 1.6 + i * 2.6
        box(P, -H + 1, z, 0, 0.14, 2.6, 0.14, M['wood'])
        box(P, H - 1, z, 0, 0.14, 2.6, 0.14, M['wood'])
        c = dyes[(i * 2 + 1) % 6]
        # Two hanging cloths per line, facing ±z like the code-made faces: a panel the width of the quarter.
        dm = mat('fabric%d' % (20 + i), tuple(v * 1.3 for v in c))
        box(P, 0, z - 0.04, 0.7, 2 * (H - 1.4), 1.8, 0.06, dm)
        box(P, 0, z + 0.04, 0.7, 2 * (H - 1.4), 1.8, 0.06, mat('fabric%d' % (30 + i), c))
    return join_named(P, 'workshop-dyes')

def p_workshop_store():
    """The store room and its wood piles, as qi 3 builds them (the jars stay the game's props)."""
    P = []
    # block() takes the wing's centre: (-h + 3.6, -h + 3.2), not its corner.
    wingg(P, -H + 3.6, -H + 3.2, 6.4, 5.4, 3.2, windows=True)
    for i in range(4):
        box(P, -H + 2 + i * 3.6, H - 2.6, 0, 3.0, 0.5 + 0.35 * ((i + 1) % 2), 2.2, M['wood'])
    return join_named(P, 'workshop-store')

def p_granary_vaults():
    """Two long vaulted stores side by side, doors on the lane (the doors stay the game's own)."""
    P = []
    for sx in (-1, 1):
        P += halfvault('granary-vaults', sx * 4.3, -0.8, 7.2, 2 * H - 2.2, 3.1, M['plaster'])
    return join_named(P, 'granary-vaults')

def p_granary_floor():
    """The threshing floor with its heaps of grain."""
    P = []
    cylg(P, 0, 0, 7.2, 0.14, M['paving'], y0=0, verts=24)
    for x, z, r in [(-2.6, -1.8, 2.1), (2.4, 0.6, 1.7), (-0.4, 3.2, 1.4)]:
        # A heap: a squat cone of grain.
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r, radius2=0.05, depth=r * 0.72, location=(x, -z, 0.14 + r * 0.36))
        o = bpy.context.object
        o.data.materials.append(mat('fabric50', (1.2, 0.98, 0.5)))
        P.append(o)
    return join_named(P, 'granary-floor')

def p_granary_store():
    """The sack store: a small block with stacks of sacks (the jars stay the game's props)."""
    P = []
    wingg(P, -H + 3.6, -H + 3.2, 6.4, 5.6, 3.1, windows=True)
    sack = mat('fabric52', (0.9, 0.8, 0.6))
    for i in range(9):
        box(P, 1.2 + (i % 3) * 1.5, -H + 1.4 + ((i // 3) % 2) * 1.1, (i // 6) * 0.55, 1.2, 0.55, 0.8, sack)
    return join_named(P, 'granary-store')

def p_caravanserai_range():
    """The lodging range with its arcade toward the yard, as qi 0 and 1 build them."""
    P = []
    wingg(P, 0, -H + 3.2, 2 * H - 1.2, 5.6, 5.2, door_front=False, windows=True)
    # The arcade in front: piers and stepped arches on the +z face at z ≈ -1.8.
    az = -H + 7.4
    n = 7
    for i in range(n + 1):
        x = -(2 * H - 3) / 2 + i * ((2 * H - 3) / n)
        box(P, x, az - 1.3, 0, 0.4, 3.4, 0.5, M['plaster'])
    for i in range(n):
        x = -(2 * H - 3) / 2 + (i + 0.5) * ((2 * H - 3) / n)
        half = (2 * H - 3) / n / 2 - 0.3
        spring, crown = 3.4 * 0.52, 3.4 * 0.82
        for st in range(3):
            t0, t1 = st / 3, (st + 1) / 3
            y0 = spring + (crown - spring) * t0; y1 = spring + (crown - spring) * t1
            xm = half * (1 - t0 ** 1.3 + 1 - t1 ** 1.3) / 2
            for sx in (-1, 1):
                box(P, x + sx * xm, az - 1.3, (y0 + y1) / 2 - 0.1, max(xm, 0.1), y1 - y0 + 0.1, 0.5, M['plaster'])
        box(P, x, az - 1.3, (3.4 + crown) / 2 - 0.05, half - 0.15, (3.4 - crown) / 2 + 0.15, 0.5, M['plaster'])
        box(P, x, az - 1.05, 1.45, half - 0.4, 1.45, 0.1, M['plaster_dark'])
    box(P, 0, az - 1.3, 3.4 - 0.12, (2 * H - 3) / 2 + 0.2, 0.24, 0.55, M['plaster'])
    return join_named(P, 'caravanserai-range')

def p_caravanserai_yard():
    """The yard's basin for the animals and the bales of goods (the paving stays the game's own)."""
    P = []
    cylg(P, 0, 0, 2.0, 0.6, M['ashlar'], y0=0, verts=16)
    cylg(P, 0, 0, 1.75, 0.04, M['canalwater'], y0=0.44, verts=16)
    cloth = [(.85, .5, .12), (.5, .1, .12), (.1, .22, .5), (.18, .42, .22), (.8, .62, .12), (.62, .2, .5)]
    for i in range(6):
        c = cloth[i % 6]
        box(P, -H + 2 + (i % 3) * 1.6, H - 2.6, (i // 3) * 0.7, 1.3, 0.7, 1.0, mat('fabric%d' % (40 + i), c))
    return join_named(P, 'caravanserai-yard')

def p_caravanserai_stables():
    """The stables under their long roof, open to the yard."""
    P = []
    wingg(P, 0, H - 3.4, 2 * H - 1.2, 5.2, 3.6, door_front=False, windows=True)
    return join_named(P, 'caravanserai-stables')

def p_mill_house():
    """The mill house over its race (the wheel and the race stay the game's own)."""
    P = []
    wingg(P, 0, -H + 5.2, 8.4, 8.6, 5.4, windows=True)
    return join_named(P, 'mill-house')

def p_fountain_kiosk():
    """The fountain house: a small domed kiosk with its basin at the window."""
    P = []
    wingg(P, 0, 0, 6, 6, 3.6, door_front=False, windows=False)
    domeg(P, 0, 0, 2.6, 3.6, M['glaze'], seg=14, rings=5, pointed=1.0)
    cylg(P, 0, 4.2, 1.4, 0.6, M['ashlar'], y0=0, verts=14)
    cylg(P, 0, 4.2, 1.15, 0.04, M['canalwater'], y0=0.44, verts=14)
    return join_named(P, 'fountain-kiosk')

def p_cistern_vault():
    """The cistern: a long low vault barely above the ground, with the steps down."""
    P = []
    P += halfvault('cistern-vault', 0, 0, 2 * H - 2, 2 * H - 3, 2.2, M['plaster'])
    box(P, 0, H - 1.4, 0, 3, 0.6, 1.6, M['ashlar'])
    return join_named(P, 'cistern-vault')

def p_papermill_beater():
    """The beating house over its race (the race stays the game's own)."""
    P = []
    wingg(P, 0, -H + 5.0, 2 * H - 3, 8.0, 4.6, windows=True)
    return join_named(P, 'papermill-beater')

def p_papermill_dry():
    """The sheets hung to dry in the yard."""
    P = []
    sheet = mat('fabric51', (0.97, 0.95, 0.88))
    for r in range(3):
        for i in range(6):
            box(P, -5 + i * 2, -3 + r * 3, 1.2, 1.4, 1.0, 0.04, sheet)
    return join_named(P, 'papermill-dry')

def p_dyehouse_block():
    """The dyehouse's main block."""
    P = []
    wingg(P, 0, -H + 4.6, 2 * H - 3, 7.6, 4.0, windows=True)
    return join_named(P, 'dyehouse-block')

def p_dyehouse_vats():
    """The vats, each its own colour, with the cloth drying above the yard (the water stays the game's own)."""
    P = []
    colours = [(.5, .1, .12), (.1, .22, .5), (.8, .62, .12), (.18, .42, .22)]
    for i, c in enumerate(colours):
        x = -4.5 + i * 3
        cylg(P, x, -2, 1.1, 0.9, M['ashlar'], y0=0, verts=12)
        box(P, x, 3, 2.2, 2.4, 1.6, 0.05, mat('fabric%d' % (60 + i), c))
    return join_named(P, 'dyehouse-vats')

def p_observatory_tower():
    """The tower with its dome and the great quadrant beside it."""
    P = []
    wingg(P, 0, 0, 8, 8, 7.5, door_front=False, windows=False)
    domeg(P, 0, 0, 3.6, 7.5, M['glaze'], seg=16, rings=6, pointed=0.9)
    box(P, H - 2.4, 0, 0, 0.8, 6.5, 6.0, M['ashlar'])
    return join_named(P, 'observatory-tower')

def p_observatory_rooms():
    """The observatory's lower rooms."""
    P = []
    wingg(P, 0, 0, 9, 7, 3.4, windows=True)
    return join_named(P, 'observatory-rooms')

PIECES = [
    p_house_a, p_house_b, p_house_c, p_farmhouse,
    p_workshop_hall, p_workshop_kilns, p_workshop_dyes, p_workshop_store,
    p_granary_vaults, p_granary_floor, p_granary_store,
    p_caravanserai_range, p_caravanserai_yard, p_caravanserai_stables,
    p_mill_house, p_fountain_kiosk, p_cistern_vault,
    p_papermill_beater, p_papermill_dry, p_dyehouse_block, p_dyehouse_vats,
    p_observatory_tower, p_observatory_rooms,
]

clear()
for fn in PIECES:
    fn()

bpy.ops.object.select_all(action='SELECT')
path = os.path.join(out, 'district.gltf')
bpy.ops.export_scene.gltf(filepath=path, export_format='GLTF_SEPARATE', use_selection=True, export_yup=True, export_apply=True)
tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
print('GOLDEN_AGE_DISTRICT', len(PIECES), 'pieces', tris, 'polygons')
