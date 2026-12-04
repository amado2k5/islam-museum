#!/usr/bin/env python3
"""fastcov.py: card coverage from the packets only (drafting, verified, landed); exclusions are NOT counted as coverage.
Prints per-set counts and lists every card with no cite in any packet. Writes coverage-islamenc.tsv."""
import subprocess
from collections import Counter
from pathlib import Path
H = Path("/Volumes/exmicroSD/islam-museum-harvest")
R = H / "sources/islamenc"
found = {}
for b in ("landed", "verified", "drafting"):
    out = subprocess.run(["grep", "-rhoE", "--include=*.md", "--include=*.yaml", "cite:islamenc [0-9]+/[0-9]+", str(H / "packets" / b)], capture_output=True, text=True).stdout
    for m in set(out.split("\n")):
        if m:
            found.setdefault(m.split()[-1], b)
rows = ["card\ttitle\tstatus"]
cnt = Counter()
missing = []
for l in (R / "cards.tsv").read_text(encoding="utf8").splitlines()[1:]:
    f = l.split("\t")
    cid = f[2]
    st = found.get(cid, "NOT COVERED")
    cnt[(f[0], "covered" if cid in found else "NOT COVERED")] += 1
    rows.append(f"{cid}\t{f[3][:60]}\t{st}")
    if cid not in found:
        missing.append(f"{cid} {f[3][:40]}")
(R / "coverage-islamenc.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
for k in sorted(cnt):
    print(k, cnt[k])
print(len(missing), "not covered")
print("\n".join(missing[:60]))
