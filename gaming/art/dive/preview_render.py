#!/usr/bin/env python3
"""DIVE media pack: preview renders (Blender, Workbench engine, headless). Output goes to media/dive/_preview/, never git.

  blender --background --factory-startup --python art/dive/preview_render.py -- orient ID,ID...   six candidate "up" axes of each raw coral scan
  blender --background --factory-startup --python art/dive/preview_render.py -- final  coral|rock lod0|lod1|lod2 [ID,ID...]
The `final` mode renders the built .glb with its _c texture applied, on a grey floor, side view from slightly above.
art/dive/sheets.py (Pillow) then lays the PNGs out as labelled JPEG sheets. Run from gaming/ (the driver in README does).
"""
import json
import math
import pathlib
import sys

import bpy
from mathutils import Euler, Vector

HERE = pathlib.Path(__file__).resolve().parent
PACK = HERE.parent.parent / "media" / "dive"
SRC = PACK / "_src"
# rotations (degrees, XYZ euler, Z up) that bring each of the six axis directions to "up"
CANDIDATES = {"+Z": (0, 0, 0), "-Z": (180, 0, 0), "+Y": (90, 0, 0), "-Y": (-90, 0, 0), "+X": (0, -90, 0), "-X": (0, 90, 0)}


def setup(size):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.render.resolution_x = sc.render.resolution_y = size
    sc.display.shading.light = "STUDIO"
    sc.display.shading.color_type = "TEXTURE"
    sc.display.shading.show_shadows = True
    sc.display.shading.shadow_intensity = 0.5
    sc.display.shading.show_cavity = False
    sc.display.shading.background_type = "WORLD"
    w = bpy.data.worlds.new("w")
    w.color = (0.16, 0.2, 0.25)
    sc.world = w
    sc.view_settings.view_transform = "Standard"
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    return sc, cam


def ground(r):
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=r, fill_type="NGON")
    g = bpy.context.active_object
    m = bpy.data.materials.new("floor")
    m.diffuse_color = (0.55, 0.55, 0.52, 1)
    m.use_nodes = False
    g.data.materials.append(m)
    g.location.z = -0.001 * r
    return g


def frame(cam, obj, az=38, el=16):
    pts = [v.co.copy() for v in obj.data.vertices]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    c = (lo + hi) / 2
    r = (hi - lo).length / 2
    cam.data.lens = 50
    d = r * 2.9
    a, e = math.radians(az), math.radians(el)
    cam.location = c + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d
    cam.rotation_euler = (c - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.clip_start, cam.data.clip_end = d / 100, d * 10
    return r


def import_mesh(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    ms = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
    for o in ms:
        o.data.transform(o.matrix_world)
        o.parent = None
        o.matrix_world.identity()
    for o in list(bpy.data.objects):
        if o not in before and o.type != "MESH":
            bpy.data.objects.remove(o)
    if len(ms) > 1:
        with bpy.context.temp_override(active_object=ms[0], selected_editable_objects=ms, selected_objects=ms):
            bpy.ops.object.join()
    return ms[0]


def to_floor(obj):
    vs = [v.co for v in obj.data.vertices]
    cx = (min(v.x for v in vs) + max(v.x for v in vs)) / 2
    cy = (min(v.y for v in vs) + max(v.y for v in vs)) / 2
    obj.data.transform(__import__("mathutils").Matrix.Translation((-cx, -cy, -min(v.z for v in vs))))


def render(path):
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def texture_material(obj, colour_path):
    m = bpy.data.materials.new("t")
    m.use_nodes = True
    img = bpy.data.images.load(str(colour_path))
    t = m.node_tree.nodes.new("ShaderNodeTexImage")
    t.image = img
    m.node_tree.links.new(t.outputs["Color"], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    obj.data.materials.clear()
    obj.data.materials.append(m)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:]
    mode = argv[0]
    if mode == "orient":
        out = PACK / "_preview" / "_orient"
        out.mkdir(parents=True, exist_ok=True)
        doc = json.loads((HERE / "sources.json").read_text())
        for a in doc["assets"]:
            if a["id"] not in argv[1].split(","):
                continue
            raw = SRC / "smithsonian" / a["id"] / a["files"][0]["name"]
            for k, rot in CANDIDATES.items():
                sc, cam = setup(300)
                obj = import_mesh(raw)
                obj.data.transform(Euler([math.radians(v) for v in rot], "XYZ").to_matrix().to_4x4())
                to_floor(obj)
                r = frame(cam, obj)
                ground(r * 1.1)
                render(out / f"{a['id']}__{k}.png")
            print("oriented", a["id"])
    else:
        kind, lod = argv[1], argv[2]
        ids = argv[3].split(",") if len(argv) > 3 else None
        out = PACK / "_preview" / f"_{kind}_{lod}"
        out.mkdir(parents=True, exist_ok=True)
        d = PACK / "models" / kind
        for glb in sorted(d.glob(f"*.{lod}.glb")):
            i = glb.name.split(".")[0]
            if ids and i not in ids:
                continue
            sc, cam = setup(480)
            obj = import_mesh(glb)
            c = d / f"{i}_c.1k.webp"
            if not c.exists():
                c = d / f"{i}_c.webp"
            texture_material(obj, c)
            r = frame(cam, obj)
            ground(r * 1.1)
            render(out / f"{i}.png")
            print("rendered", i)


main()
