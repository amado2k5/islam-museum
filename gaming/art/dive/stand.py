"""DIVE media pack: which way is up for a coral scan, measured from the scan itself.

A museum scan stands as it lay on the scanner's table, not as the colony grew. The six axis candidates of
preview_render.py (orient) are enough when a specimen was scanned square; they are not when it leans. This prints
the "up" rotation (XYZ euler degrees, as sources.json holds it) from the raw mesh:

  blender --background --factory-startup --python art/dive/stand.py -- flat  ID:rx,ry,rz[;ID:rx,ry,rz...]
      the flattest large faces of each scan (a cut or broken base), and the rotation that sets each on the ground.
      "unevenness" is the face's roughness as a share of the scan's span (a cut base is under 0.035), "outermost"
      says how near the edge of the body the face lies (a base is near 1). Choose by these and by the picture.
  blender --background --factory-startup --python art/dive/stand.py -- level ID:rx,ry,rz
      for a coral that lies free on the bottom and has no cut base (a mushroom coral): the rotation that sets its
      thinnest way upright, keeping uppermost the side that is up now.

rx,ry,rz is the rotation the measurement starts from (the scan's present "up", or 0,0,0). Run from gaming/. The
result is judged in the test room (games/dive/tools/room.ts) before it is kept: a number is not a posture.
"""
import json
import math
import pathlib
import sys

import bpy
from mathutils import Euler, Vector

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parent.parent / "media" / "dive" / "_src"


def load(aid, base):
    doc = json.loads((HERE / "sources.json").read_text())
    a = next(x for x in doc["assets"] if x["id"] == aid)
    entry = next(f for f in a["files"] if f["role"] in ("gltf", "glb"))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(SRC / a["source"] / aid / entry["name"]))
    R = Euler([math.radians(v) for v in base], "XYZ").to_matrix()
    faces = []
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        M = o.matrix_world
        M3 = M.to_3x3()
        s = M3.determinant() ** (1 / 3)
        for p in o.data.polygons:
            faces.append(((R @ (M3 @ p.normal)).normalized(), p.area * s * s, R @ (M @ p.center)))
    return R, faces


def flat(aid, base):
    R, faces = load(aid, base)
    total = sum(f[1] for f in faces)
    lo = Vector([min(f[2][k] for f in faces) for k in range(3)])
    hi = Vector([max(f[2][k] for f in faces) for k in range(3)])
    size = (hi - lo).length
    # coarse bins of direction, then each of the heaviest refined by the faces within 14 degrees of it
    bins = {}
    for n, ar, c in faces:
        k = (round(math.degrees(math.acos(max(-1, min(1, n.z)))) / 10), round(math.degrees(math.atan2(n.y, n.x)) / 15))
        b = bins.setdefault(k, [Vector((0, 0, 0)), 0.0])
        b[0] += n * ar
        b[1] += ar
    out = []
    near = math.cos(math.radians(14))
    for k, (v, ar) in sorted(bins.items(), key=lambda kv: -kv[1][1])[:10]:
        d = v.normalized()
        for _ in range(3):
            acc = Vector((0, 0, 0))
            area = 0.0
            for n, a2, c in faces:
                if n.dot(d) > near:
                    acc += n * a2
                    area += a2
            d = acc.normalized()
        if any(d.dot(o[0]) > math.cos(math.radians(20)) for o in out):
            continue
        members = [(a2, c.dot(d)) for n, a2, c in faces if n.dot(d) > near]
        mean = sum(a2 * h for a2, h in members) / area
        rms = math.sqrt(sum(a2 * (h - mean) ** 2 for a2, h in members) / area)
        heights = [c.dot(d) for n, a2, c in faces]
        edge = (mean - min(heights)) / (max(heights) - min(heights))
        e = (d.rotation_difference(Vector((0, 0, -1))).to_matrix() @ R).to_euler("XYZ")
        out.append((d, area / total, rms / size, edge, [round(math.degrees(v), 1) for v in e]))
    print("SCAN", aid, "faces", len(faces), "span %.3f m" % size)
    for d, share, rough, edge, e in sorted(out, key=lambda o: -o[1])[:4]:
        print("  FLAT share %.3f  unevenness %.4f  outermost %.2f  normal (%.2f %.2f %.2f)  tilt from down %.0f deg  up -> %s"
              % (share, rough, edge, d.x, d.y, d.z, math.degrees(math.acos(max(-1, min(1, -d.z)))), e))


def level(aid, base):
    import numpy as np

    R, faces = load(aid, base)
    pts = np.array([tuple(c) for n, a2, c in faces])
    w = np.array([a2 for n, a2, c in faces])
    w = w / w.sum()
    mean = (pts * w[:, None]).sum(0)
    cov = ((pts - mean) * w[:, None]).T @ (pts - mean)
    vals, vecs = np.linalg.eigh(cov)
    e = Vector(vecs[:, 0].tolist())
    if e.z < 0:
        e = -e
    up = (e.rotation_difference(Vector((0, 0, 1))).to_matrix() @ R).to_euler("XYZ")
    print("LEVEL", aid, "thin axis (%.2f %.2f %.2f)" % (e.x, e.y, e.z), "tilt %.0f deg" % math.degrees(math.acos(min(1, e.z))),
          "spreads", [round(float(math.sqrt(v)) * 1000) for v in vals], "mm  up ->", [round(math.degrees(v), 1) for v in up])


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:]
    for item in argv[1].split(";"):
        aid, rot = item.split(":")
        (flat if argv[0] == "flat" else level)(aid, [float(v) for v in rot.split(",")])
