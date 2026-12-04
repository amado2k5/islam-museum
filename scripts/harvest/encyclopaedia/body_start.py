#!/usr/bin/env python3
"""Find where the body (the entries) of an Encyclopaedia of Islam volume starts, and where it ends.

  python body_start.py <volume-dir> [--letter K]

The front matter (abbreviations, addenda and corrigenda, contributor lists) comes before the entries, and it
is not alphabetical. The entries of a volume run in alphabetical order. The body start is the first real
signed entry from which the headwords keep running in alphabetical order (allowing a few out-of-order
entries, which OCR and cross-volume noise cause). <letter>, when given, is the first letter the volume must start with.
Prints the start page and the first headwords so the boundary can be checked on the page image."""
import argparse, json, re, unicodedata
from pathlib import Path

def key(h):
    s = unicodedata.normalize("NFKD", h).encode("ascii", "ignore").decode().upper()
    s = re.sub(r"^(AL|EL)[- ]", "", s)
    return re.sub(r"[^A-Z]", "", s)[:12]

def body_start(recs, letter=None, window=25, need=0.85):
    """Index of the first record from which at least `need` of the next `window` real headwords are in order."""
    real = [r for r in recs if not r["cross_ref"] and r["author"]]
    for i, r in enumerate(real):
        if letter and not key(r["headword"]).startswith(letter):
            continue
        seq = [key(x["headword"]) for x in real[i:i + window]]
        if len(seq) < window // 2:
            break
        ok = sum(1 for a, b in zip(seq, seq[1:]) if b >= a) / max(1, len(seq) - 1)
        if ok >= need:
            return real[i]["page_start"], [x["headword"] for x in real[i:i + 6]]
    return None, []

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("volume_dir"); ap.add_argument("--letter"); a = ap.parse_args()
    d = Path(a.volume_dir)
    recs = [json.loads(l) for l in (d / "entries.jsonl").read_text().splitlines()]
    page, heads = body_start(recs, a.letter.upper() if a.letter else None)
    print(d.name, "body starts on page", page, heads)
