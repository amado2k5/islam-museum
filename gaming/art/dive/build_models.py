#!/usr/bin/env python3
"""DIVE media pack, step 3: rocks and corals -> three LODs each, plus their textures.

Two modes in one file.
  Driver (plain python, from gaming/):   python3 -I art/dive/build_models.py [--only ID,ID] [--kind coral|rock]
      runs Blender once per asset (headless), then packs the textures with Pillow (art/dive/build_textures.pack_set).
  Blender stage (called by the driver):  blender --background --factory-startup --python art/dive/build_models.py -- --asset ID

Per asset (Blender): import the glTF/GLB (Draco is read by Blender), join all meshes, apply transforms, turn it so it
stands as it grew (corals: the `up` euler of sources.json, degrees, XYZ, Z up inside Blender), put the origin at the
centre of its base (lowest point z = 0), Decimate (collapse) to three LODs keeping UVs, recompute smooth weighted
normals, export plain .glb (POSITION, NORMAL, TEXCOORD_0; no materials, no Draco) in metres, Y up.
Targets: corals 30000 / 6000 / 1000 triangles, rocks 40000 / 8000 / 1200 (a source with fewer keeps what it has).
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
PACK = ROOT / "media" / "dive"
SRC = PACK / "_src"
# (the fourth fineness of a coral is for the hundreds of colonies seen across a reef, each a few pixels tall)
TARGETS = {"coral": [30000, 6000, 1000, 180], "rock": [40000, 8000, 1200]}

try:
    import bpy  # noqa: F401
    IN_BLENDER = True
except ImportError:
    IN_BLENDER = False


def out_dir(kind):
    return PACK / "models" / ("coral" if kind == "coral" else "rock")


# ------------------------------------------------------------------ Blender ----
def blender_stage(asset_id):
    import math

    import bpy
    from mathutils import Euler, Vector

    doc = json.loads((HERE / "sources.json").read_text())
    a = next(x for x in doc["assets"] if x["id"] == asset_id)
    kind = a["kind"]
    d = SRC / a["source"] / asset_id
    entry = next(f for f in a["files"] if f["role"] in ("gltf", "glb"))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(d / entry["name"]))
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    # textures of corals live inside the glb: find them by what they feed, before anything is changed
    tmp = SRC / "_tmp" / asset_id
    tex = {}
    if kind == "coral" and meshes:
        tmp.mkdir(parents=True, exist_ok=True)
        tex = extract_coral_textures(meshes[0], tmp)
    # apply transforms, drop parents, join; `unit_scale` (sources.json) converts a scan not in metres
    from mathutils import Matrix as _M
    us = a.get("unit_scale", 1.0)
    for o in meshes:
        o.data.transform(_M.Scale(us, 4) @ o.matrix_world)
        o.parent = None
        o.matrix_world.identity()
    for o in list(bpy.data.objects):
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    for o in bpy.context.scene.objects:
        o.select_set(False)
    obj = meshes[0]
    with bpy.context.temp_override(active_object=obj, selected_editable_objects=meshes, selected_objects=meshes):
        if len(meshes) > 1:
            bpy.ops.object.join()
    mesh = obj.data
    # up direction, then origin at the centre of the base
    up = a.get("up", [0, 0, 0])
    if any(up):
        mesh.transform(Euler([math.radians(v) for v in up], "XYZ").to_matrix().to_4x4())
    ws = [Vector(v.co) for v in mesh.vertices]
    lo = Vector((min(v.x for v in ws), min(v.y for v in ws), min(v.z for v in ws)))
    hi = Vector((max(v.x for v in ws), max(v.y for v in ws), max(v.z for v in ws)))
    mesh.transform(__import__("mathutils").Matrix.Translation(Vector((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z))))
    size = hi - lo
    # strip everything but geometry + UV
    mesh.materials.clear()
    for attr in list(mesh.color_attributes):
        mesh.color_attributes.remove(attr)
    obj.name = asset_id
    # glTF splits vertices along UV seams; weld them (UVs live on the loops and stay) or Decimate stalls at the seams
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(mesh)
    bm.free()
    stripped = []
    if kind == "coral" and a.get("strip_mount"):
        img = bpy.data.images.load(str(tex["colour"]))
        img.colorspace_settings.name = "sRGB"
        stripped = strip_mounts(mesh, img, dark_ok=a["strip_mount"] != "flat", cut_below=a.get("cut_below_frac", 0.0))
    if stripped:
        # the mount sat under the specimen in the scan: the base of the coral is now the lowest point
        vs = [v.co for v in mesh.vertices]
        lo = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
        hi = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
        mesh.transform(__import__("mathutils").Matrix.Translation(Vector((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z))))
        size = hi - lo
    # triangulate, then LODs
    mod = obj.modifiers.new("tri", "TRIANGULATE")
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    tris = []
    outd = out_dir(kind)
    outd.mkdir(parents=True, exist_ok=True)
    base = obj.data.copy()
    for n, target in enumerate(TARGETS[kind]):
        obj.data = base.copy()  # every LOD is cut from the same clean triangulated mesh
        for _ in range(4):  # a collapse can stall short of its ratio on thin or open surfaces: go again from where it stopped
            cur = len(obj.data.polygons)
            if cur <= target * 1.08:
                break
            m = obj.modifiers.new("dec", "DECIMATE")
            m.decimate_type = "COLLAPSE"
            m.ratio = target / cur
            m.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier=m.name)
        if len(obj.data.polygons) > target * 3:
            # A shape of many thin, separate parts will not collapse this far. For the finenesses that are only seen
            # from a distance, wrap the whole colony in one skin, cut that, and give it the scan's own UVs back.
            src = bpy.data.objects.new("uv-source", base.copy())
            bpy.context.scene.collection.objects.link(src)
            obj.data = base.copy()
            skin = obj.modifiers.new("skin", "REMESH")
            skin.mode = "VOXEL"
            skin.voxel_size = max(size) / (11 if target < 400 else 24)
            skin.adaptivity = 0
            bpy.ops.object.modifier_apply(modifier=skin.name)
            for _ in range(4):
                cur = len(obj.data.polygons)
                if cur <= target * 1.08:
                    break
                m = obj.modifiers.new("dec", "DECIMATE")
                m.decimate_type = "COLLAPSE"
                m.ratio = target / cur
                m.use_collapse_triangulate = True
                bpy.ops.object.modifier_apply(modifier=m.name)
            if not obj.data.uv_layers:
                obj.data.uv_layers.new(name=base.uv_layers[0].name if base.uv_layers else "UVMap")
            dt = obj.modifiers.new("uv", "DATA_TRANSFER")
            dt.object = src
            dt.use_loop_data = True
            dt.data_types_loops = {"UV"}
            dt.loop_mapping = "POLYINTERP_NEAREST"
            bpy.ops.object.modifier_apply(modifier=dt.name)
            bpy.data.objects.remove(src)
        bpy.ops.object.shade_smooth()
        w = obj.modifiers.new("wn", "WEIGHTED_NORMAL")
        w.keep_sharp = False
        bpy.ops.object.modifier_apply(modifier=w.name)
        tris.append(len(obj.data.polygons))
        for o in bpy.context.scene.objects:
            o.select_set(o == obj)
        bpy.context.view_layer.objects.active = obj
        wanted = dict(filepath=str(outd / f"{asset_id}.lod{n}.glb"), export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
                      export_materials="NONE", export_image_format="NONE", export_draco_mesh_compression_enable=False, export_normals=True,
                      export_texcoords=True, export_tangents=False, export_attributes=False, export_vertex_color="NONE", export_cameras=False,
                      export_lights=False, export_extras=False, export_animations=False, export_skins=False)
        known = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
        bpy.ops.export_scene.gltf(**{k: v for k, v in wanted.items() if k in known})
    info = {"triangles": tris, "bbox_m": [round(size.x, 4), round(size.z, 4), round(size.y, 4)], "height_m": round(size.z, 4), "textures": {k: str(v) for k, v in tex.items() if k != "orm_channels"}, "orm_channels": tex.get("orm_channels", {}), "stripped_parts": stripped}
    (tmp.parent / f"{asset_id}.info.json").write_text(json.dumps(info))
    print("BUILT", asset_id, info["triangles"], info["bbox_m"])


def strip_mounts(mesh, image, threshold=0.10, dark_ok=True, cut_below=0.0):
    """Some scans carry their display mount, a black block joined to the specimen. Remove the faces whose texture
    (sampled at the face centre's UV) is nearly black, then keep only the largest connected piece. Only used for scans
    marked "strip_mount": true in sources.json, each checked by eye in the previews. Returns a report."""
    import bmesh
    import numpy as np
    w, h = image.size
    px = np.empty(w * h * 4, dtype=np.float32)
    image.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv = bm.loops.layers.uv.active
    dark = []
    zs = [v.co.z for v in bm.verts]
    z_lo, z_cut = min(zs), min(zs) + 0.22 * (max(zs) - min(zs))
    for f in bm.faces:
        u = sum(l[uv].uv.x for l in f.loops) / len(f.loops)
        v = sum(l[uv].uv.y for l in f.loops) / len(f.loops)
        c = px[min(h - 1, max(0, int(v * h))), min(w - 1, max(0, int(u * w))), :3]
        lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]  # texture pixels are linear in Blender
        zc = sum(v.co.z for v in f.verts) / len(f.verts)
        if not dark_ok:
            continue
        if lum < threshold or (lum < 0.30 and zc < z_cut):  # black anywhere, or darkish in the lowest fifth (the block's rim)
            dark.append(f)
    n_dark = len(dark)
    bmesh.ops.delete(bm, geom=dark, context="FACES")
    # the block's remaining walls are flat: flood-fill faces whose neighbours differ by under 3 degrees and drop big flat regions
    import math
    bm.faces.ensure_lookup_table()
    cos_t = math.cos(math.radians(3.0 if dark_ok else 8.0))
    done, flat = set(), []
    for f0 in bm.faces:
        if f0.index in done:
            continue
        stack, region = [f0], []
        done.add(f0.index)
        while stack:
            f = stack.pop()
            region.append(f)
            for e in f.edges:
                for g in e.link_faces:
                    if g.index not in done and g.normal.dot(f0.normal) > cos_t and g.normal.dot(f.normal) > cos_t:
                        done.add(g.index)
                        stack.append(g)
        if len(region) >= (120 if dark_ok else 40):
            flat.extend(region)
    n_flat = len(flat)
    if not dark_ok:  # also drop long thin slivers of the block's edges in the lowest third
        for f in bm.faces:
            if f.is_valid and sum(v.co.z for v in f.verts) / 3 < z_lo + 0.33 * (z_cut - z_lo) / 0.22 and max(e.calc_length() for e in f.edges) ** 2 > 12 * max(f.calc_area(), 1e-12):
                flat.append(f)
    if cut_below:  # `cut_below_frac` in sources.json: slice off the lowest part of the height (the block's remains)
        zc_cut = z_lo + cut_below * (max(zs) - z_lo)
        flat += [f for f in bm.faces if sum(v.co.z for v in f.verts) / len(f.verts) < zc_cut]
    flat = list({f.index: f for f in flat}.values())
    bmesh.ops.delete(bm, geom=flat, context="FACES")
    bm.verts.ensure_lookup_table()
    seen, parts = set(), []
    for v in bm.verts:
        if v.index in seen or not v.link_faces:
            continue
        stack, comp = [v], []
        seen.add(v.index)
        while stack:
            x = stack.pop()
            comp.append(x)
            for e in x.link_edges:
                o = e.other_vert(x)
                if o.index not in seen:
                    seen.add(o.index)
                    stack.append(o)
        parts.append(comp)
    parts.sort(key=len, reverse=True)
    drop = [x for comp in parts[1:] for x in comp] + [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=drop, context="VERTS")
    bm.to_mesh(mesh)
    bm.free()
    return [{"dark_faces_removed": n_dark, "flat_faces_removed": n_flat, "loose_vertices_removed": len(drop), "threshold_luminance": threshold}]


def extract_coral_textures(obj, tmp):
    """Save the images the glb carries, named by role: colour (to Base Color), normal (to a Normal Map node), orm (to a channel separator)."""
    found = {}
    for mat in obj.data.materials:
        if not mat or not mat.node_tree:
            continue
        for n in mat.node_tree.nodes:
            if n.type != "TEX_IMAGE" or not n.image:
                continue
            for lk in mat.node_tree.links:
                if lk.from_node != n:
                    continue
                t = lk.to_node
                role = None
                if t.type == "BSDF_PRINCIPLED" and lk.to_socket.name == "Base Color":
                    role = "colour"
                elif t.type == "NORMAL_MAP":
                    role = "normal"
                elif t.type == "SEPARATE_COLOR":
                    role = "orm"
                    chans = {}
                    for lk2 in mat.node_tree.links:
                        if lk2.from_node == t:
                            chans[lk2.from_socket.name] = lk2.to_socket.name
                    found["orm_channels"] = chans
                elif t.type == "GROUP" and "Occlusion" in lk.to_socket.name:
                    role = "occlusion"
                if role and role not in found:
                    img = n.image
                    p = tmp / f"{role}.png"
                    img.filepath_raw = str(p)
                    img.file_format = "PNG"
                    img.save()
                    found[role] = p
    return {k: v for k, v in found.items()}


# ------------------------------------------------------------------- driver ----
def driver():
    sys.path.insert(0, str(HERE))
    import build_textures as bt

    args = sys.argv[1:]
    only = set(args[args.index("--only") + 1].split(",")) if "--only" in args else None
    kind = args[args.index("--kind") + 1] if "--kind" in args else None
    doc = json.loads((HERE / "sources.json").read_text())
    info_path = PACK / "models" / "_info.json"
    info_all = json.loads(info_path.read_text()) if info_path.exists() else {}
    (SRC / "_tmp").mkdir(parents=True, exist_ok=True)
    for a in doc["assets"]:
        if a["kind"] == "texture" or (only and a["id"] not in only) or (kind and a["kind"] != kind):
            continue
        i = a["id"]
        if a["source"] == "smithsonian" and not a["licence_evidence"].get("passed"):
            print("SKIP (licence not verified)", i)
            continue
        if not (SRC / a["source"] / i).exists():
            print("SKIP (not downloaded)", i)
            continue
        r = subprocess.run(["/opt/homebrew/bin/blender", "--background", "--factory-startup", "--python", str(pathlib.Path(__file__).resolve()), "--", "--asset", i],
                           capture_output=True, text=True)
        built = [ln for ln in r.stdout.splitlines() if ln.startswith("BUILT")]
        if r.returncode or not built:
            print("FAIL", i, (r.stdout + r.stderr)[-600:])
            continue
        print(built[0])
        inf = json.loads((SRC / "_tmp" / f"{i}.info.json").read_text())
        od = out_dir(a["kind"])
        missing = []
        if a["kind"] == "coral":
            t = {k: pathlib.Path(v) for k, v in inf["textures"].items()}
            orm = t.get("orm")
            chans = inf.get("orm_channels", {})
            idx = {"Red": 0, "Green": 1, "Blue": 2}
            ao_ch = next((idx[k] for k, v in chans.items() if "Occlusion" in v), 0)
            ro_ch = next((idx[k] for k, v in chans.items() if "Rough" in v), 1)
            print("   orm channels", chans)
            if not t.get("colour"):
                missing.append("colour")
            if not t.get("normal"):
                missing.append("normal")
            notes = bt.pack_set(t.get("colour"), t.get("normal"), orm, orm, 1024, od / f"{i}_c", od / f"{i}_n", sizes=(1024,), rough_channel=ro_ch if orm else None, ao_channel=ao_ch if orm else None) if t.get("colour") else ["no colour map"]
            if not orm:
                missing.append("orm")
            missing += notes
        else:
            d = SRC / "polyhaven" / i
            by = {f["name"]: d / f["name"] for f in a["files"]}
            pick = lambda s: next((p for n, p in by.items() if n.endswith(s)), None)  # noqa: E731
            diff, nor, arm, rough = pick("_diff_2k.jpg"), pick("_nor_gl_2k.jpg"), pick("_arm_2k.jpg"), pick("_rough_2k.jpg")
            if arm:
                notes = bt.pack_set(diff, nor, arm, arm, 2048, od / f"{i}_c", od / f"{i}_n", rough_channel=1, ao_channel=0)
            else:
                notes = bt.pack_set(diff, nor, rough, None, 2048, od / f"{i}_c", od / f"{i}_n")
            missing += notes
        info_all[i] = {k: inf[k] for k in ("triangles", "bbox_m", "height_m")}
        # the page tells a coral from a rock, and one coral's way of growing from another's, by these
        info_all[i]["kind"] = "coral" if a["kind"] == "coral" else "rock"
        for k in ("scientific_name", "growth_form"):
            if a.get(k):
                info_all[i][k] = a[k]
        info_all[i]["missing_maps"] = missing
        info_path.write_text(json.dumps(info_all, indent=1) + "\n")


if __name__ == "__main__":
    if IN_BLENDER:
        argv = sys.argv[sys.argv.index("--") + 1:]
        blender_stage(argv[argv.index("--asset") + 1])
    else:
        driver()
