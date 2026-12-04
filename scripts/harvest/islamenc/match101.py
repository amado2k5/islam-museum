#!/usr/bin/env python3
"""match101.py <repo>: match enc/101 hadith cards to data/passage records by Arabic matn similarity (6-word shingles).
Writes <harvest>/sources/islamenc/match-enc-101.tsv: card, title, source line, grading, passage ids, score, topic labels."""
import json, re, sys
from collections import defaultdict
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm, ROOT

repo = Path(sys.argv[1])
K = 5


def words(s):
    return norm(re.sub(r"[«»]", " ", s)).split()


def shingles(ws):
    return {" ".join(ws[i:i + K]) for i in range(len(ws) - K + 1)}


idx = defaultdict(set)
npass = 0
for p in (repo / "data" / "passage").glob("*.yaml"):
    if p.stem.startswith("quran"):
        continue
    try:
        d = yaml.load(p.read_text(encoding="utf8"), Loader=yaml.CSafeLoader)
    except Exception:
        continue
    t = (d or {}).get("text")
    if not isinstance(t, str) or (d.get("unit") != "hadith"):
        continue
    npass += 1
    for sh in shingles(words(t)):
        idx[sh].add(f"passage/{p.stem}")
rows = ["card\ttitle\tsource_line\tgrading\tpassages\tscore\tmatn_words\ttopics"]
nm = 0
for l in open(ROOT / "parsed" / "enc-101-full.jsonl", encoding="utf8"):
    c = json.loads(l)
    src, gr = c["source_line"], c["grading"]
    ws = words(c["matn"] or c["title"])
    sh = shingles(ws)
    hits = defaultdict(int)
    for s_ in sh:
        for pid in idx.get(s_, ()):
            hits[pid] += 1
    best = sorted(hits.items(), key=lambda kv: -kv[1])[:3]
    score = best[0][1] if best else 0
    need = 3 if len(ws) >= 8 else 1
    ok = score >= need
    nm += ok
    rows.append("\t".join([c["cite"], c["title"][:80], src, gr, ";".join(k for k, v in best) if ok else "", str(score), str(len(ws)), " | ".join(c["topics"])]))
(ROOT / "match-enc-101.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
print(f"passages indexed {npass}; cards matched {nm}/{len(rows) - 1}")
