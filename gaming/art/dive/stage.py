"""Lay the DIVE media pack out for carrying to a media upload.

A draft release has no folders, so each file travels under a flat name: the pack's own path with "/" written as
"__" (tex/sand_01_c.webp is tex__sand_01_c.webp, front/banner-1600.webp is front__banner-1600.webp). That is the
name DIVE's publisher looks for (workers/dive/publish.mjs, flatName). DIVE has a draft release of its own,
dive-media, so no name needs a prefix to keep it apart from the games' files. This script copies every file the
manifest lists into one folder under its flat name, after checking it byte for byte against the size and SHA-256
the manifest records. It uploads nothing and contacts nothing: the upload is the founder's own step
(docs/gaming/dive/release-and-deploy.md).

    python3 -I art/dive/stage.py <empty folder>      (run from gaming/)

Exit 1, having copied nothing further, on the first file that is missing or differs from the manifest.
"""
import hashlib
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PACK = HERE.parent.parent / "media" / "dive"


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def flat(rel):
    return rel.replace("/", "__")


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()):
        sys.exit(f"{out} is not empty")
    manifest = json.loads((HERE / "manifest.json").read_text())
    files = [f for a in manifest["assets"] for f in a["files"]] + manifest.get("other_files", [])
    names = set()
    total = 0
    for f in files:
        src = PACK / f["path"]
        if not src.is_file():
            sys.exit(f"missing: {src}")
        if src.stat().st_size != f["bytes"] or sha256(src) != f["sha256"]:
            sys.exit(f"differs from the manifest: {f['path']}")
        name = flat(f["path"])
        if name in names:
            sys.exit(f"two files would share the name {name}")
        names.add(name)
        shutil.copyfile(src, out / name)
        total += f["bytes"]
    print(f"{len(files)} files, {total / 1e6:.1f} MB, in {out}")


if __name__ == "__main__":
    main()
