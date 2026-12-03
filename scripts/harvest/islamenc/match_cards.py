#!/usr/bin/env python3
"""Match parsed islamenc cards to museum records by Arabic label.

Usage: match_cards.py <repo> <enc> <class>[,<class>...]
Reads <harvest>/sources/islamenc/parsed/<enc>.jsonl (run cards_parse.py first) and
<repo>/data/<class>/*.yaml; writes <harvest>/sources/islamenc/match-<enc>.tsv.
Columns: card, title, museum_id, confidence, candidates.
"""
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc")
TASH = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ‌‍‎‏⁦⁩]")


def norm(s: str) -> str:
    s = TASH.sub("", s or "")
    s = re.sub(r"[إأآٱ]", "ا", s).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def strip_al(s: str) -> str:
    return " ".join(w[2:] if w.startswith("ال") and len(w) > 4 else w for w in s.split())


def index(repo: Path, classes: list[str]):
    idx: dict[str, set[str]] = {}
    for c in classes:
        for p in (repo / "data" / c).glob("*.yaml"):
            try:
                d = yaml.load(p.read_text(encoding="utf8"), Loader=yaml.CSafeLoader)
            except Exception:
                continue
            if not isinstance(d, dict):
                continue
            keys = []
            lab = (d.get("label") or {})
            if isinstance(lab, dict) and lab.get("ar"):
                keys.append(lab["ar"])
            for n in d.get("names") or []:
                if isinstance(n, dict) and n.get("lang") == "ar" and n.get("value"):
                    keys.append(n["value"])
            for k in keys:
                for part in re.split(r"\s+[-–—/،]\s*|[–—/]|\s*[،]\s*", k):
                    for form in (norm(part), strip_al(norm(part))):
                        if form:
                            idx.setdefault(form, set()).add(f"{c}/{p.stem}")
    return idx


def main() -> None:
    repo = Path(sys.argv[1])
    enc = sys.argv[2]
    classes = sys.argv[3].split(",")
    idx = index(repo, classes)
    cards = [json.loads(l) for l in open(ROOT / "parsed" / (enc.replace("/", "-") + ".jsonl"), encoding="utf8")]
    out = ["card\ttitle\tmuseum_id\tconfidence\tcandidates"]
    n = 0
    for c in cards:
        cands: dict[str, int] = {}
        for part in re.split(r"\s*[-–—/]\s*|\s+و\s+", c["title"]):
            for form in (norm(part), strip_al(norm(part))):
                for m in idx.get(form, ()):
                    cands[m] = cands.get(m, 0) + 1
        full = norm(c["title"])
        for form in (full, strip_al(full)):
            for m in idx.get(form, ()):
                cands[m] = cands.get(m, 0) + 2
        if cands:
            best = sorted(cands.items(), key=lambda kv: -kv[1])
            top = best[0][0]
            conf = "high" if len(best) == 1 else "multiple"
            n += 1
        else:
            top, conf = "", "none"
        out.append(f"{c['cite']}\t{c['title']}\t{top}\t{conf}\t{';'.join(k for k, _ in sorted(cands.items(), key=lambda kv: -kv[1]))}")
    f = ROOT / ("match-" + enc.replace("/", "-") + ".tsv")
    f.write_text("\n".join(out) + "\n", encoding="utf8")
    print(f"{enc}: {n}/{len(cards)} matched -> {f}")


if __name__ == "__main__":
    main()
