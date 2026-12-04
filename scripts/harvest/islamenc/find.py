#!/usr/bin/env python3
"""find.py <repo> <term> [<term> ...]: records whose Arabic or English label/names contain the term (cache in harvest dir)."""
import pickle, re, sys
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm, strip_al, ROOT
repo = Path(sys.argv[1])
CACHE = ROOT / "find-cache.pkl"
CL = "concept practice group person object work event place passage".split()
if CACHE.exists() and "--rebuild" not in sys.argv:
    recs = pickle.load(open(CACHE, "rb"))
else:
    recs = []
    for c in CL:
        for p in (repo / "data" / c).glob("*.yaml"):
            try:
                d = yaml.load(p.read_text(encoding="utf8"), Loader=yaml.CSafeLoader)
            except Exception:
                continue
            if not isinstance(d, dict):
                continue
            lab = d.get("label") or {}
            ar = [lab.get("ar") or ""] if isinstance(lab, dict) else []
            en = (lab.get("en") or "") if isinstance(lab, dict) else ""
            for n in d.get("names") or []:
                if isinstance(n, dict) and n.get("value"):
                    (ar if n.get("lang") == "ar" else ar).append(n["value"]) if n.get("lang") == "ar" else None
            recs.append((f"{c}/{p.stem}", [strip_al(norm(a)) for a in ar if a], en.lower(), ar[0] if ar else ""))
    pickle.dump(recs, open(CACHE, "wb"))
for t in [a for a in sys.argv[2:] if a != "--rebuild"]:
    tl = t.lower()
    n = strip_al(norm(t))
    hits = [r for r in recs if (re.search("[؀-ۿ]", t) and any(n in a for a in r[1])) or (not re.search("[؀-ۿ]", t) and tl in (r[0] + " " + r[2]))]
    print(f"## {t}: " + " ; ".join(f"{r[0]} [{r[3][:25]}|{r[2][:25]}]" for r in hits[:8]))
