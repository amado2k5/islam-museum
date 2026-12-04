#!/usr/bin/env python3
"""grpkinds.py <repo>: counts of group kinds; fields of group/murjia."""
import collections, sys
from pathlib import Path
import yaml
repo = Path(sys.argv[1])
c = collections.Counter()
for p in (repo / "data" / "group").glob("*.yaml"):
    try:
        d = yaml.load(p.read_text(encoding="utf8"), Loader=yaml.CSafeLoader)
    except Exception:
        continue
    c[d.get("kind")] += 1
print(c.most_common(20))
d = yaml.safe_load((repo / "data/group/murjia.yaml").read_text(encoding="utf8"))
print({k: ("..." if k in ("summary", "label", "perspectives") else v) for k, v in d.items()})
print(list((d.get("perspectives") or [{}])[0].keys()) if d.get("perspectives") else None)
