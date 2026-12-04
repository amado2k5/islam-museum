#!/usr/bin/env python3
"""Pull facts (identifiers, shelfmarks, dates, places, types) from the Princeton Geniza Project metadata dataset into the harvest workspace.

  facts.py [--sample N] [--out FILE]

Reads raw/geniza/pgp-zenodo-22663982/extracted/*/data/documents.csv (CC BY-NC 4.0: facts only, sources.yaml princeton-geniza-project).
Writes one JSON line per document with: pgpid, url, shelfmark, type, origin, location, standard date with its rationale. The transcription and
translation columns are never read. Output stays in $HARVEST/layers/nc/geniza/, never in git."""
import argparse, csv, glob, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from common import HARVEST, require_source

ap = argparse.ArgumentParser(); ap.add_argument("--sample", type=int); ap.add_argument("--out")
args = ap.parse_args()
require_source("princeton-geniza-project")
src = next(iter(glob.glob(str(HARVEST / "raw/geniza/pgp-zenodo-22663982/extracted/*/data/documents.csv"))))
FIELDS = ["pgpid", "url", "shelfmark", "type", "origin", "location", "inferred_date_standard", "inferred_date_rationale", "doc_date_standard"]
out = Path(args.out) if args.out else HARVEST / "layers/nc/geniza/documents-facts.jsonl"
out.parent.mkdir(parents=True, exist_ok=True)
rows = []
with open(src, encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        if not r["pgpid"] or not r["shelfmark"]: continue
        rows.append({k: r.get(k) or None for k in FIELDS})
if args.sample:
    dated = [r for r in rows if r["inferred_date_standard"] and r["origin"] and r["type"]]
    step = max(1, len(dated) // args.sample); rows = dated[::step][: args.sample]
with open(out, "w", encoding="utf-8") as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(f"{len(rows)} documents -> {out}")
