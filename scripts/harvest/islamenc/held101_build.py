#!/usr/bin/env python3
"""held101_build.py <repo> <first number>: topic notes for the hadith passages held because their data text contains an ellipsis.
Prose file only (the data file and the passage text are not touched). Packets islamenc-101-<n> of up to 25."""
import json, subprocess, sys
from pathlib import Path
import yaml
HERE = Path(__file__).parent
H = Path("/Volumes/exmicroSD/islam-museum-harvest")
ROOT = H / "sources/islamenc"
repo, first = sys.argv[1], int(sys.argv[2])
held = set()
for base in ("verified", "drafting", "landed"):
    for m in (H / "packets" / base).glob("islamenc-101-*/manifest.yaml"):
        man = yaml.safe_load(m.read_text(encoding="utf8"))
        for e in man.get("exclusions") or []:
            if "ellipsis" in str(e.get("reason", "")) and e["id"].startswith("passage/"):
                held.add(e["id"])
items = {}
for f in sorted((ROOT / "specs").glob("islamenc-101-*.json")):
    for it in json.load(open(f, encoding="utf8"))["items"]:
        if it["id"] in held:
            items[it["id"]] = {"id": it["id"], "section": it["section"], "prose_only": True}
lst = [items[k] for k in sorted(items)]
print(len(lst), "held passages")
out = ROOT / "specs"
for n, k in enumerate(range(0, len(lst), 25)):
    pid = f"islamenc-101-h{first + n}"
    chunk = lst[k:k + 25]
    spec = {"id": pid, "cards": "islamenc.com encyclopedia cards enc/101 (hadith cards: topic classification, source line and grading), read from the saved pages in sources/islamenc/raw/ar/enc/101; the passage data text is not touched",
            "canary": f"{len(chunk)} hadith pages gain a short Arabic note giving the topics the islamenc.com encyclopedia files the hadith under and the source line and grading its card states, attributed to the card; only the Arabic prose page changes, the hadith text and data record are untouched.",
            "ledger_line": f"2026-12-03 | {pid} | {len(chunk)} passage notes (prose only) from islamenc enc/101 cards",
            "items": chunk, "new": [], "exclusions": []}
    f = out / f"{pid}.json"
    json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])
