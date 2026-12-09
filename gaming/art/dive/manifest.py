#!/usr/bin/env python3
"""DIVE media pack, step 4: writes art/dive/manifest.json (format im.dive.media).

Walks media/dive/ (not _src/, not _preview/) and records every pack file's path, bytes and SHA-256, and per asset:
id, kind (texture | rock | coral), source, licence, credit line; for models the triangle count of each LOD, the
bounding box in metres and (corals) the scientific name and real height. Model facts come from
media/dive/models/_info.json, written by build_models.py.

Run from gaming/:  python3 -I art/dive/manifest.py [--check]
"""
import hashlib
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
PACK = ROOT / "media" / "dive"
SKIP = {"_src", "_preview"}


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()


def credit(a):
    if a["source"] == "polyhaven":
        who = (a["licence_evidence"].get("authors") or {})
        names = ", ".join(sorted(who)) if who else "Poly Haven contributors"
        return f"{a.get('title', a['id'])} by {names}, Poly Haven (polyhaven.com), CC0"
    ev = a["licence_evidence"]
    usnm = f", USNM {ev['usnm_number']}" if ev.get("usnm_number") else ""
    return f"{a['scientific_name']}{usnm}, Smithsonian National Museum of Natural History, Invertebrate Zoology, 3D scan (3d.si.edu), CC0"


def files_for(a):
    """Pack files that belong to asset `a`, as paths relative to PACK."""
    i = a["id"]
    if a["kind"] == "texture":
        return [f"tex/{i}_{x}{s}.webp" for x in "cn" for s in ("", ".1k")]
    sub = "coral" if a["kind"] == "coral" else "rock"
    out = [f"models/{sub}/{i}.lod{n}.glb" for n in range(4 if a["kind"] == "coral" else 3)]
    out += [f"models/{sub}/{i}_{x}{s}.webp" for x in "cn" for s in ("", ".1k")]
    return out


def main():
    sources = json.loads((HERE / "sources.json").read_text())
    info_path = PACK / "models" / "_info.json"
    info = json.loads(info_path.read_text()) if info_path.exists() else {}
    assets, listed = [], set()
    for a in sources["assets"]:
        rec = {"id": a["id"], "kind": a["kind"], "source": a["source"], "licence": a["licence"], "credit": credit(a), "files": []}
        for rel in files_for(a):
            p = PACK / rel
            if p.exists():
                rec["files"].append({"path": rel, "bytes": p.stat().st_size, "sha256": sha256(p)})
                listed.add(rel)
        if not rec["files"]:
            continue
        if a["kind"] != "texture" and a["id"] in info:
            m = info[a["id"]]
            rec.update({k: m[k] for k in ("triangles", "bbox_m", "height_m") if k in m})
            rec["missing_maps"] = m.get("missing_maps", [])
        if a["kind"] == "coral":
            rec.update({"scientific_name": a["scientific_name"], "growth_form": a.get("growth_form"), "up": a.get("up")})
            rec["real_height_m"] = rec.pop("height_m", None)
        if a["kind"] == "texture":
            notes = json.loads((PACK / "tex" / "_notes.json").read_text()).get(a["id"], []) if (PACK / "tex" / "_notes.json").exists() else []
            if notes:
                rec["notes"] = notes
        assets.append(rec)
    extra = []
    for p in sorted(PACK.rglob("*")):
        rel = p.relative_to(PACK)
        if p.is_file() and rel.parts[0] not in SKIP and rel.as_posix() not in listed and p.name != ".DS_Store" and not p.name.startswith("_"):
            extra.append({"path": rel.as_posix(), "bytes": p.stat().st_size, "sha256": sha256(p)})
    # the pack's index, which the page reads first (games/dive/src/view/media.ts): without it the page takes the
    # whole pack as absent and draws its fallback
    if info_path.exists():
        extra.insert(0, {"path": "models/_info.json", "bytes": info_path.stat().st_size, "sha256": sha256(info_path)})
    total = sum(f["bytes"] for a in assets for f in a["files"]) + sum(f["bytes"] for f in extra)
    doc = {"format": "im.dive.media", "version": 1, "licence": "CC0 (every asset; evidence in sources.json)", "total_bytes": total,
           "counts": {k: sum(1 for a in assets if a["kind"] == k) for k in ("texture", "rock", "coral")}, "assets": assets, "other_files": extra}
    out = HERE / "manifest.json"
    text = json.dumps(doc, indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text() == text else 1)
    out.write_text(text)
    print("manifest.json:", doc["counts"], f"{total / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
