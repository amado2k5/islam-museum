#!/usr/bin/env python3
"""grepbook.py <dir-with-pages.json> <regex> [max]: print page numbers and context for a regex in an OCR'd book (pages.json)."""
import json, re, sys
from pathlib import Path
d = json.load(open(Path(sys.argv[1]) / "pages.json", encoding="utf8"))
rx = re.compile(sys.argv[2])
mx = int(sys.argv[3]) if len(sys.argv) > 3 else 6
n = 0
for p in d:
    t = p["text"] if isinstance(p, dict) else p
    for m in rx.finditer(t):
        a = max(0, m.start() - 160)
        print("p", p.get("page") if isinstance(p, dict) else "?", "::", t[a:m.end() + 320].replace("\n", " "))
        n += 1
        break
    if n >= mx:
        break
print(n, "pages shown")
