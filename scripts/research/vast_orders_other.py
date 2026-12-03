#!/usr/bin/env python3
"""Draft orders for the rented server from dossiers of OTHER lanes and classes (prose-gaps, 3 Dec 2026).

vast_sync.py draft-orders handles person dossiers with at least four facts. This script offers the server more work:
  * person dossiers with exactly 3 facts (the Sonnet assembler adds what the server omits);
  * dossiers of other classes whose museum page is still thin on main: claude/dossiers/<class>/, devin/dossiers/<class>/,
    deepseek/dossiers/<class>/ (the owning lane may already draft them itself: a server draft is an extra input, never a landing).
One order per record and language (ar, en); the id is <ns>__<slug>__draft-<lang>, the same shape the assemblers read in results/.

  python3 scripts/research/vast_orders_other.py [--min 3] [--thin-bytes 1500] [--limit 400]
"""
import glob
import json
import os
import subprocess
import sys

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
PG = os.path.join(HARVEST, "prose-gaps")
BR = os.path.join(PG, "vast-bridge", "bridge")
OUT = os.path.join(BR, "to-vast", "work")
REPO = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()


def main():
    import yaml
    a = sys.argv[1:]
    mn = int(a[a.index("--min") + 1]) if "--min" in a else 3
    thin = int(a[a.index("--thin-bytes") + 1]) if "--thin-bytes" in a else 1500
    limit = int(a[a.index("--limit") + 1]) if "--limit" in a else 400
    os.makedirs(OUT, exist_ok=True)
    have = {os.path.basename(f).split("__")[1] for f in glob.glob(os.path.join(OUT, "*__draft-*.json"))}
    dirs = []
    for lane in ("claude", "devin", "deepseek"):
        for d in sorted(glob.glob(os.path.join(PG, lane, "dossiers", "*"))):
            cls = os.path.basename(d)
            if cls in ("person", "_texts", "held-thin") or not os.path.isdir(d):
                continue
            dirs.append((lane, cls, d))
    k = 0
    for lane, cls, d in dirs:
        for f in sorted(glob.glob(os.path.join(d, "*.yaml"))):
            slug = os.path.basename(f)[:-5]
            key = f"{cls}-{slug}"
            if key in have or slug in have:
                continue
            page = os.path.join(REPO, "content", "ar", cls, slug + ".md")
            if os.path.exists(page) and os.path.getsize(page) >= thin:
                continue
            try:
                dd = yaml.safe_load(open(f, encoding="utf8"))
            except Exception:
                continue
            facts = [{"fact": x["fact"], "cite": f"{str(x.get('source', '')).split('/', 1)[-1]} {x.get('loc', '')}".strip(), "quote": (x.get("quote") or "")[:300]}
                     for x in (dd.get("facts") or []) if x.get("fact") and x.get("source")]
            if len(facts) < mn:
                continue
            label = slug.replace("-", " ")
            for lang in ("ar", "en"):
                oid = f"oth{cls[:4]}__{key}__draft-{lang}"
                fp = os.path.join(OUT, oid + ".json")
                if not os.path.exists(fp):
                    json.dump({"id": oid, "job": "draft", "to": lang, "label": label, "facts": facts}, open(fp, "w", encoding="utf8"), ensure_ascii=False)
                    k += 1
            if k >= limit * 2:
                break
    print(f"{k} orders written")


if __name__ == "__main__":
    main()
