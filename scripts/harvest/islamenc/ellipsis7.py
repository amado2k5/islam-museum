#!/usr/bin/env python3
"""ellipsis7.py <repo> slug ...: show every ellipsis in the data record and Arabic prose of person slugs."""
import re
import sys
from pathlib import Path

E = re.compile(r"\.{3}|…")
repo = Path(sys.argv[1])
for s in sys.argv[2:]:
    for p in (repo / "data/person" / f"{s}.yaml", repo / "content/ar/person" / f"{s}.md"):
        if not p.exists():
            print(p, "missing")
            continue
        t = p.read_text(encoding="utf8")
        for m in E.finditer(t):
            print(p.name, repr(t[max(0, m.start() - 120):m.end() + 80]))
