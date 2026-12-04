#!/usr/bin/env python3
"""uncov.py <set e.g. 114>: list cards of that set (enc-cards/<set>, or 108 for enc/108) with no cite in any packet
(drafting, verified, landed) and not in the exclusions list. Output: cite, title, text length."""
import json, subprocess, sys
from pathlib import Path
H = Path("/Volumes/exmicroSD/islam-museum-harvest")
pre = sys.argv[1]
found = set()
for b in ("drafting", "verified", "landed"):
    out = subprocess.run(["grep", "-rhoE", "--include=*.md", "--include=*.yaml", "cite:islamenc " + pre + "/[0-9]+", str(H / "packets" / b)], capture_output=True, text=True).stdout
    found |= {m.split()[-1] for m in out.split("\n") if m}
excl = {l.split("\t")[0] for l in (H / "sources/islamenc/exclusions-islamenc.tsv").read_text(encoding="utf8").splitlines()[1:]}
f = H / ("sources/islamenc/parsed/enc-108.jsonl" if pre == "108" else f"sources/islamenc/parsed/enc-cards-{pre}.jsonl")
for l in open(f, encoding="utf8"):
    c = json.loads(l)
    if c["cite"] not in found and c["cite"] not in excl:
        print(c["cite"], c["title"][:50], sum(len(s["text"]) for s in c["sections"]))
