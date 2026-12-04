#!/usr/bin/env python3
"""checkall.py <repo> <glob e.g. islamenc-101-*>: run check:packet on each drafting packet and print the verdict (errors shown)."""
import subprocess, sys
from pathlib import Path
repo, pat = sys.argv[1], sys.argv[2]
for d in sorted(Path("/Volumes/exmicroSD/islam-museum-harvest/packets/drafting").glob(pat), key=lambda p: (len(p.name), p.name)):
    r = subprocess.run(["npm", "run", "check:packet", "--", str(d)], cwd=repo, capture_output=True, text=True)
    out = (r.stdout + r.stderr).splitlines()
    import re
    errs = [l for l in out if (l.startswith("ERROR") or l.startswith("ERR ")) and not re.search(r"no (en|ur|fr|es|tr|id) file", l) and "missing language" not in l and "lacks" not in l.lower()]
    last = [l for l in out if l.startswith("check-packet")]
    print(d.name, (last[-1] if last else "NO RESULT")[:60], "| real errors:", len(errs))
    for e in errs[:6]:
        print("   ", e[:220])
