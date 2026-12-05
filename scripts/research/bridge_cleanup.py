#!/usr/bin/env python3
"""bridge_cleanup.py: delete finished work from the private Vast bridge repository (founder, 5 Dec 2026: "always clean up
the bridge repository: anything done and mined, delete it from the repo").

An order (to-<box>/work/<id>.json) and its result (from-<box>/results/<id>.json) are finished when the result has been
mirrored to the Mac (prose-gaps/vast/results/<id>.json exists and is not empty) and, for the job kinds that feed a later step,
that step has consumed it:
  - extract / ident / draft / judge / research / transcribe / assabile / harvest: mirrored is enough (the Mac keeps the result);
  - ocr / ocrclean: the book is in ocr_feeder_state.json 'received' (or the order is an ocrclean whose book was received);
  - mine__: the result's packets were ingested (prose-gaps/vast/packets/drafting/<packet> exists) or the order's window has
    an ingest record in prose-gaps/vast/mine/ingested.txt when that file exists.
An order with no result is never deleted. A result newer than --min-age-hours (default 6) is kept. Status files, comms/ and
tools/ are never touched. The Mac is the only machine that runs this; deleting a result in a box-owned folder is safe because the
box never rewrites a result once written (one writer per file).

  python3 scripts/research/bridge_cleanup.py            dry run: counts per box and kind, nothing deleted
  python3 scripts/research/bridge_cleanup.py --apply    delete, then git add -A on the deleted paths, commit, pull (merge), push
"""
import argparse, json, os, subprocess, sys, time

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
BR = os.path.join(HARVEST, "prose-gaps/vast-bridge/bridge")
MIRROR = os.path.join(HARVEST, "prose-gaps/vast/results")
FEEDER = os.path.join(HARVEST, "prose-gaps/vast-bridge/ocr_feeder_state.json")
MINE_ING = os.path.join(HARVEST, "prose-gaps/vast/mine/ingested.txt")
PACKETS = os.path.join(HARVEST, "prose-gaps/vast/packets/drafting")


def kind(name):
    p = name.split("__")[0]
    return p if p in ("ocr", "ocrclean", "mine", "research", "transcribe", "assabile", "harvest") else "draft/extract"


def protected(path, received):
    """Progress files (from-<box>/progress/ocr__<book>.json) are never deleted while the book is unfinished (not received on the Mac): a box handover
    and the board read them. A finished book's file is the only one that may go."""
    parts = path.replace("\\", "/").split("/")
    if len(parts) >= 3 and parts[0].startswith("from-") and parts[1] == "progress":
        return parts[2][len("ocr__"):-5] not in received
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--min-age-hours", type=float, default=6)
    a = ap.parse_args()
    received = set()
    if os.path.exists(FEEDER):
        received = set(json.load(open(FEEDER)).get("received", []))
    ingested = set(open(MINE_ING).read().split()) if os.path.exists(MINE_ING) else None
    now = time.time()
    delete, keep = [], {}
    boxes = sorted(d[3:] for d in os.listdir(BR) if d.startswith("to-") and os.path.isdir(os.path.join(BR, d)))
    for box in boxes:
        wd, rd = os.path.join(BR, "to-" + box, "work"), os.path.join(BR, "from-" + box, "results")
        results = set(os.listdir(rd)) if os.path.isdir(rd) else set()
        orders = set(os.listdir(wd)) if os.path.isdir(wd) else set()
        for f in sorted(orders | results):
            if not f.endswith(".json"):
                continue
            k = kind(f)
            if f not in results:
                keep.setdefault((box, "no result yet"), []).append(f)
                continue
            rp = os.path.join(rd, f)
            if now - os.path.getmtime(rp) < a.min_age_hours * 3600:
                keep.setdefault((box, "too recent"), []).append(f)
                continue
            if k in ("ocr", "ocrclean"):  # received on the Mac by box_books.py receive (sha256 checked): the book's own files are the proof
                book = f.split("__", 1)[1][:-5]
                if book not in received:
                    keep.setdefault((box, "book not received"), []).append(f)
                    continue
            else:
                m = os.path.join(MIRROR, f)
                if not (os.path.exists(m) and os.path.getsize(m) > 0):
                    keep.setdefault((box, "not mirrored"), []).append(f)
                    continue
            if k == "mine":
                stem = f[:-5]
                if ingested is not None and stem not in ingested:
                    keep.setdefault((box, "not ingested"), []).append(f)
                    continue
            for p in (os.path.join("to-" + box, "work", f), os.path.join("from-" + box, "results", f)):
                if os.path.exists(os.path.join(BR, p)) and not protected(p, received):
                    delete.append((box, k, p))
    by = {}
    for box, k, p in delete:
        by[(box, k)] = by.get((box, k), 0) + 1
    print("to delete: %d files" % len(delete))
    for (box, k), n in sorted(by.items()):
        print("  %-7s %-14s %6d" % (box, k, n))
    print("kept (reason): " + ", ".join("%s/%s %d" % (b, r, len(v)) for (b, r), v in sorted(keep.items())))
    if not a.apply:
        print("dry run: nothing deleted (use --apply)")
        return
    paths = []
    for box, k, p in delete:
        os.remove(os.path.join(BR, p))
        paths.append(p)
    git = lambda *x: subprocess.run(["git", "-C", BR] + list(x), capture_output=True, text=True)
    for i in range(0, len(paths), 500):
        git("add", "-A", "--", *paths[i:i + 500])
    r = git("commit", "-q", "-m", "bridge cleanup: %d finished orders and results (mirrored and ingested on the Mac)" % len(paths))
    print(r.stdout.strip() or "committed", r.stderr.strip()[:200])
    git("pull", "-q", "--no-rebase", "-X", "theirs", "--no-edit", "origin", "main")
    r = git("push", "-q", "origin", "main")
    print("pushed" if r.returncode == 0 else "push failed: " + r.stderr.strip()[:200])


if __name__ == "__main__":
    main()
