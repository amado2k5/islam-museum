#!/usr/bin/env python3
"""Match TerminologyEnc terms to museum records by normalised Arabic label or alias -> terminologyenc/matches.tsv.
Run from a checkout of origin/main."""
import glob, json, re, yaml, collections, os
R = "/Volumes/exmicroSD/islam-museum-harvest/sources/enc-family/terminologyenc/"
def norm(s):
    s = re.sub(r"[ً-ٰٟـۖ-ۭ]", "", s or "")
    s = re.sub(r"[إأآٱ]", "ا", s); s = s.replace("ى", "ي").replace("ة", "ه")
    s = re.sub(r"⁦|⁩|[()«»\"'،:؛.\-]", " ", s)
    s = re.sub(r"^(ال)", "", s.strip()); return re.sub(r"\s+", " ", s).strip()
idx = collections.defaultdict(list)
for cls in ("concept", "place", "person", "group", "practice", "object", "work", "event", "building", "polity", "language", "job", "invention", "period"):
    for f in glob.glob(f"data/{cls}/*.yaml"):
        try: d = yaml.safe_load(open(f, encoding="utf-8"))
        except Exception: continue
        names = []
        lab = d.get("label") or {}
        if isinstance(lab, dict) and lab.get("ar"): names.append(lab["ar"])
        al = d.get("aliases") or []
        if isinstance(al, list): names += [a for a in al if isinstance(a, str)]
        elif isinstance(al, dict): names += [a for v in al.values() for a in (v if isinstance(v, list) else [v]) if isinstance(a, str)]
        for n in names:
            k = norm(n)
            if k: idx[k].append(d["id"])
out = open(R + "matches.tsv", "w", encoding="utf-8"); out.write("term_id\tar_title\tmatch_ids\n"); cnt = collections.Counter()
for l in open(R + "terms.jsonl", encoding="utf-8"):
    r = json.loads(l); t = r["page_title"]; t = re.sub(r"^شرح وترجمة مصطلح:\s*", "", t); t = re.sub(r"\s*-\s*موسوعة.*$", "", t)
    ids = sorted(set(idx.get(norm(t), [])))
    cnt["matched" if ids else "none"] += 1; cnt["multi"] += len(ids) > 1
    out.write(f"{r['id']}\t{t}\t{' '.join(ids)}\n")
print(dict(cnt))
