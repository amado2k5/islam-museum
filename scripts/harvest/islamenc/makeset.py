#!/usr/bin/env python3
"""makeset.py <repo> <spec-module> <set-label> <packet-prefix> <first-number>

The spec module (in this folder) defines
  ITEMS = [(record_id, [card cites like '114/22392'], 'Arabic text without cites'), ...]   enrich existing records
  NEW   = [dict(id=, ar=, en=, kind=, summary_ar=, cites=[...], text=, wings=, themes=) ...]  optional new concept/practice records
  CARDS = 'description of the source cards'
  CANARY = 'release note'
Builds packets of at most 25 entities via build_packet.py.
"""
import importlib
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
repo, mod, label, prefix, first = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5])
m = importlib.import_module(mod)
OUTSPEC = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/specs")
OUTSPEC.mkdir(exist_ok=True)
ENC = getattr(m, "ENC", "enc-cards")


def cites(enc_cites):
    return " ".join("{cite:islamenc %s}" % c for c in enc_cites)


def isol(s):
    return re.sub(r"(?<!⁦)\(([^()\n]*[؀-ۿ][^()\n]*)\)", "⁦(\\1)⁩", s)


items = []
for tup in m.ITEMS:
    rid, cs, text = tup[:3]
    d = {"id": rid, "section": f"{isol(text.strip())} {cites(cs)}"}
    if len(tup) > 3 and tup[3]:
        d["stack"] = True
    items.append(d)


def new_data(n):
    cid = n["cites"][0]
    ar = isol(n["ar"])
    en = n["en"]
    sar = isol(n["summary_ar"]).replace('"', "'")
    return f"""class: {n.get('cls', 'concept')}
id: {n.get('cls', 'concept')}/{n['slug']}
kind: {n.get('kind', 'term')}
label:
  ar: "{ar}"
  en: "{en}"
summary:
  ar: "{sar} {cites(n['cites'])}"
wings: [{n.get('wings', 'ideas')}]
themes: [{n.get('themes', 'faith-and-belief')}]
{('periods: [' + n.get('periods', 'period/prophetic-era') + ']') if n.get('periods', 'x') else ''}
regions: [global]
sources: [source/islamenc]
status: {{ review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }}
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: {prefix}
  layer: own-research
  source: "islamenc.com card {cid} read from the saved page on 3 December 2026; restated in the museum's own words; Arabic only, other languages to follow in the bulk translation stage"
"""


news = []
for n in getattr(m, "NEW", []):
    cls = n.get("cls", "concept")
    if "data_raw" in n:
        prose = f"## موجز\n{isol(n['summary_ar'])}\n\n## في موسوعة المحتوى الإسلامي\n{isol(n['text'].strip())} {cites(n['cites'])}\n"
        news.append({"id": f"{cls}/{n['slug']}", "data": n["data_raw"], "prose": prose})
        continue
    prose = f"## موجز\n{isol(n['summary_ar'])}\n\n## في موسوعة المحتوى الإسلامي\n{isol(n['text'].strip())} {cites(n['cites'])}\n"
    news.append({"id": f"{cls}/{n['slug']}", "data": new_data(n), "prose": prose})

allunits = [("i", x) for x in items] + [("n", x) for x in news]
npk = (len(allunits) + 24) // 25
for k in range(npk):
    chunk = allunits[k * 25:(k + 1) * 25]
    pid = f"{prefix}-{first + k}"
    spec = {
        "id": pid, "cards": label, "canary": m.CANARY.replace("{n}", str(len(chunk))),
        "ledger_line": f"2026-12-03 | {pid} | {len(chunk)} records from {label}",
        "items": [x for t, x in chunk if t == "i"], "new": [x for t, x in chunk if t == "n"],
        "exclusions": getattr(m, "EXCL", []) if k == 0 else [],
        "sensitive": getattr(m, "SENSITIVE", False),
    }
    f = OUTSPEC / f"{pid}.json"
    json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])
