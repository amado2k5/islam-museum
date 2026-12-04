#!/usr/bin/env python3
"""issuers.py: for enc/102 and enc-cards/110, find cards whose text or source line names a fatwa issuer; write issuers-102-110.tsv."""
import json, re
from pathlib import Path
ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc")
ISS = ["اللجنة الدائمة", "ابن باز", "ابن عثيمين", "الألباني", "دار الإفتاء", "مجمع الفقه", "هيئة كبار العلماء", "الإفتاء", "فتاوى", "سئل", "شيخ الإسلام", "ابن تيمية", "الشيخ ", "المجمع الفقهي", "الفوزان", "ابن جبرين", "القرضاوي"]
rows = ["card\ttitle\tmatched_issuer_words\tsource_section\tsection_labels"]
n = 0
for stem in ("enc-102", "enc-cards-110"):
    for l in open(ROOT / "parsed" / f"{stem}.jsonl", encoding="utf8"):
        c = json.loads(l)
        txt = " ".join(s["text"] for s in c["sections"])
        src = next((s["text"] for s in c["sections"] if s["label"] in ("المصدر", "المراجع")), "")
        hit = [w for w in ISS if w in txt]
        n += 1
        rows.append("\t".join([c["cite"] if "cards" not in stem else "110/" + c["id"], c["title"][:60], ",".join(hit), src[:80].replace("\n", " "), ",".join(s["label"] for s in c["sections"])]))
(ROOT / "issuers-102-110.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
named = [r for r in rows[1:] if r.split("\t")[2]]
print(n, "cards;", len(named), "mention an issuer word")
import collections
print(collections.Counter(w for r in named for w in r.split("\t")[2].split(",")).most_common())
