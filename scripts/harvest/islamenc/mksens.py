#!/usr/bin/env python3
"""mksens.py <prefix> <n> [<n> ...]: rename drafting packets <prefix>-<n> to <prefix>-<n>-sensitive and fix the manifest id."""
import sys
from pathlib import Path
D = Path("/Volumes/exmicroSD/islam-museum-harvest/packets/drafting")
pre = sys.argv[1]
for n in sys.argv[2:]:
    a, b = D / f"{pre}-{n}", D / f"{pre}-{n}-sensitive"
    if a.exists() and not b.exists():
        a.rename(b)
    m = b / "manifest.yaml"
    s = m.read_text(encoding="utf8").replace(f"id: {pre}-{n}\n", f"id: {pre}-{n}-sensitive\n", 1)
    m.write_text(s, encoding="utf8")
    print(b.name)
