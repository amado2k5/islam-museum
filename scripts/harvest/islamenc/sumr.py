#!/usr/bin/env python3
"""sumr.py <repo> <class/slug> ...: print the Arabic label and the English summary start of each record."""
import sys
from pathlib import Path
import yaml
repo = Path(sys.argv[1])
for rid in sys.argv[2:]:
    p = repo / "data" / (rid + ".yaml")
    if not p.exists():
        print(rid, "MISSING")
        continue
    d = yaml.load(p.read_text(encoding="utf8"), Loader=yaml.CSafeLoader)
    s = d.get("summary") or {}
    print(rid, "|", (d.get("label") or {}).get("ar"), "|", (s.get("en") or s.get("ar") or "")[:130].replace("\n", " "))
