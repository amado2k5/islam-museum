#!/usr/bin/env python3
"""coverage.py <repo>: every card id in cards.tsv vs the cites found in packets (drafting and landed), the repository,
and the exclusions TSV. Writes coverage-islamenc.tsv (card, title, status) and prints counts per set."""
import re, subprocess, sys
from collections import Counter
from pathlib import Path
repo = sys.argv[1]
H = Path("/Volumes/exmicroSD/islam-museum-harvest")
ROOT = H / "sources/islamenc"
found = {}
pat = r"cite:islamenc [0-9]+/[0-9]+"
for label, path in (("repo", repo + "/content"), ("repo-data", repo + "/data"), ("drafting", str(H / "packets/drafting")), ("landed", str(H / "packets/landed")), ("verified", str(H / "packets/verified"))):
    out = subprocess.run(["grep", "-rhoE", "--include=*.md", "--include=*.yaml", pat, path], capture_output=True, text=True).stdout
    for m in set(out.split("\n")):
        if m:
            found.setdefault(m.split()[-1], label)
excl = {}
ef = ROOT / "exclusions-islamenc.tsv"
if ef.exists():
    for l in ef.read_text(encoding="utf8").splitlines()[1:]:
        f = l.split("\t")
        if len(f) >= 3:
            excl[f[0]] = f[2]
rows = ["card\ttitle\tstatus"]
cnt = Counter()
for l in (ROOT / "cards.tsv").read_text(encoding="utf8").splitlines()[1:]:
    f = l.split("\t")
    cid = f[2]
    st = found.get(cid) or ("excluded: " + excl[cid] if cid in excl else "NOT COVERED")
    enc = f[0]
    cnt[(enc, "covered" if cid in found else ("excluded" if cid in excl else "NOT COVERED"))] += 1
    rows.append(f"{cid}\t{f[3][:60]}\t{st}")
(ROOT / "coverage-islamenc.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
for k in sorted(cnt):
    print(k, cnt[k])
