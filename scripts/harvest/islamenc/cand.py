#!/usr/bin/env python3
"""cand.py <stem e.g. enc-cards-114>: for each card with no exact match, concept/practice candidates by word containment."""
import json, pickle, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm, strip_al, ROOT
recs = pickle.load(open(ROOT / "find-cache.pkl", "rb"))
recs = [r for r in recs if r[0].split("/")[0] in ("concept", "practice", "group", "object")]
stem = sys.argv[1]
exact = {}
for l in open(ROOT / f"match-{stem}.tsv", encoding="utf8").read().splitlines()[1:]:
    f = l.split("\t")
    exact[f[0]] = f[3]
STOP = {"في", "من", "على", "عن", "بغير", "او", "ما", "هل", "حكم", "احكام", "الى"}
for l in open(ROOT / "parsed" / f"{stem}.jsonl", encoding="utf8"):
    c = json.loads(l)
    if exact.get(c["cite"], "none") != "none":
        continue
    t = strip_al(norm(c["title"]))
    ws = [w for w in t.split() if w not in STOP and len(w) > 2]
    sc = []
    for r in recs:
        s = max((sum(1 for w in ws if w in a) / max(len(ws), 1) for a in r[1]), default=0)
        if s >= 0.5:
            sc.append((s, r))
    sc.sort(key=lambda x: (-x[0], len(x[1][0])))
    print(c["cite"], c["title"][:40], "=>", " ; ".join(f"{r[0]}[{r[3][:18]}]" for s, r in sc[:4]))
