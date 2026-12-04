#!/usr/bin/env python3
"""held101.py <repo>: (1) rewrite unmatched-enc-101.tsv with the best candidate passage and score for every unmatched card;
(2) write exclusions-101-ellipsis.tsv for cards whose passage was held because the passage text contains an ellipsis.
Uses the same shingle matching as make101.py. Does not build packets."""
import json, re, sys
from collections import defaultdict
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm, ROOT

repo = Path(sys.argv[1])
K = 5
H = Path("/Volumes/exmicroSD/islam-museum-harvest")


def words(s):
    return norm(re.sub(r"[«»]", " ", s)).split()


def sh(ws):
    return {" ".join(ws[i:i + K]) for i in range(len(ws) - K + 1)}


idx = defaultdict(set)
for p in (repo / "data" / "passage").glob("*.yaml"):
    if p.stem.startswith("quran"):
        continue
    try:
        d = yaml.load(p.read_text(encoding="utf8"), Loader=yaml.CSafeLoader)
    except Exception:
        continue
    t = (d or {}).get("text")
    if isinstance(t, str) and d.get("unit") == "hadith":
        for s in sh(words(t)):
            idx[s].add(p.stem)

# held passages from the 101 manifests (ellipsis)
held = {}
for base in ("verified", "drafting", "landed"):
    for m in (H / "packets" / base).glob("islamenc-101-*/manifest.yaml"):
        man = yaml.safe_load(m.read_text(encoding="utf8"))
        for e in man.get("exclusions") or []:
            if "ellipsis" in str(e.get("reason", "")):
                held[e["id"]] = man["id"]
spec_cites = {}
for f in (ROOT / "specs").glob("islamenc-101-*.json"):
    for it in json.load(open(f, encoding="utf8"))["items"]:
        spec_cites[it["id"]] = re.findall(r"islamenc (101/\d+)", it["section"])

matched_cards = set()
rows = ["card\ttitle\tsource_line\tbest_candidate\tscore\tnote"]
n = 0
for l in open(ROOT / "match-enc-101.tsv", encoding="utf8").read().splitlines()[1:]:
    f = l.split("\t")
    if f[4] and not f[4].startswith("ambiguous"):
        matched_cards.add(f[0])
full = {json.loads(l)["cite"]: json.loads(l) for l in open(ROOT / "parsed" / "enc-101-full.jsonl", encoding="utf8")}
for cite, c in full.items():
    if cite in matched_cards:
        continue
    ws = words(c["matn"] or c["title"])
    hits = defaultdict(int)
    for s in sh(ws):
        for pid in idx.get(s, ()):
            hits[pid] += 1
    best = sorted(hits.items(), key=lambda kv: -kv[1])[:2]
    cand = ";".join(f"passage/{k}" for k, v in best)
    score = best[0][1] if best else 0
    note = "words in card: %d; passage text is an excerpt of at most 55 words, so a short or differently worded card may not overlap enough; no passage record is created" % len(ws)
    rows.append("\t".join([cite, c["title"][:70], c["source_line"], cand, str(score), note]))
    n += 1
(ROOT / "unmatched-enc-101.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
ex = ["card\ttitle\treason"]
seen = set()
for pid, pk in sorted(held.items()):
    for cite in spec_cites.get(pid, []):
        if cite not in seen:
            seen.add(cite)
            ex.append(f"{cite}\t{full.get(cite, {}).get('title', '')[:60]}\tmatched passage {pid} not enriched: its existing text contains an ellipsis, which check:packet refuses (packet {pk}); repair of the passage text is a separate job")
# cards whose every matched passage was held count as held; cards also matched elsewhere are covered by those packets
(ROOT / "exclusions-101-ellipsis.tsv").write_text("\n".join(ex) + "\n", encoding="utf8")
print(n, "unmatched cards;", len(ex) - 1, "ellipsis-held cards (some may be covered by another passage)")
