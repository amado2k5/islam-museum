#!/usr/bin/env python3
"""lsg.py <repo> <class> <regex>: list data/<class> slugs matching the regex."""
import re, sys
from pathlib import Path
cls = {"src": "source"}.get(sys.argv[2], sys.argv[2])
for p in sorted((Path(sys.argv[1]) / "data" / cls).glob("*.yaml")):
    if re.search(sys.argv[3], p.stem):
        print(p.stem)
