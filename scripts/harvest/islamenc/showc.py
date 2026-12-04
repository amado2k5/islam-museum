#!/usr/bin/env python3
"""showc.py <stem> <nchars> <cite> [<cite> ...]: print card title and the start of each section (for drafting)."""
import json, sys
from pathlib import Path
ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed")
stem, n = sys.argv[1], int(sys.argv[2])
want = set(sys.argv[3:])
for i, l in enumerate(open(ROOT / f"{stem}.jsonl", encoding="utf8")):
    c = json.loads(l)
    if c["cite"] in want or c["id"] in want or f"idx:{i}" in want:
        print("=====", c["cite"], c["title"])
        for s in c["sections"]:
            if s["label"] in ("المراجع", "جهة الإعداد"):
                continue
            t = s["text"].replace("\n", " ¶ ")
            print(f"[{s['label']}] {t[:n]}")
