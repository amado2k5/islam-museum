#!/usr/bin/env python3
"""showd.py <stem> <lead> <deflen> <id> ...: print the lead and the paragraph that defines the topic."""
import json, re, sys
from pathlib import Path
ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed")
stem, lead, dl = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
want = set(sys.argv[4:])
for l in open(ROOT / f"{stem}.jsonl", encoding="utf8"):
    c = json.loads(l)
    if c["id"] not in want:
        continue
    secs = [s for s in c["sections"] if s["label"] not in ("المراجع", "جهة الإعداد")]
    txt = "\n".join(s["text"] for s in secs)
    paras = [p for p in txt.split("\n") if p.strip()]
    d = next((p for p in paras[1:] if re.match(r"^[‌‍‏ ]*(و)?(حقيقة|تعريف|معنى|ال\S+ (هو|هي)|ال\S+ في اللغة|والمراد)", p) or " هو:" in p[:60] or "حقيقة" in p[:25]), "")
    print(f"== {c['id']} {c['title'][:30]}\n L: {paras[0][:lead]}\n D: {d[:dl]}")
