#!/usr/bin/env python3
"""make105.py <repo> [packet ids]: build the enc/105 packets from spec105/{enrich,new}.json."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
S = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/spec105")
repo = sys.argv[1]
ONLY = set(sys.argv[2:])
enrich = json.load(open(S / "enrich.json", encoding="utf8"))
new = json.load(open(S / "new.json", encoding="utf8"))
HOLD = {"id": "enc/105 card 1668 (visiting the Prophet's grave)", "reason": "the card states a contested ruling on travelling to visit the grave; opinion rulings are held for the founder and the topic needs a perspectives block (Sunni positions, then academic, no verdict); not drafted in this packet; proposal: a sensitive packet with cited voices"}


def data_yaml(n):
    cid = n["ids"][0]
    import re
    ar, tr, en = re.sub(r"\(([^)]*)\)", "\u2066(\\1)\u2069", n["ar"]), n["tr"], n["en"]
    return f"""class: concept
id: concept/{n['slug']}
kind: term
label:
  ar: "{ar}"
  en: "{en}"
  ur: "{ar}"
  fr: "{tr}"
  es: "{tr}"
  tr: "{tr}"
  id: "{tr}"
summary:
  ar: "{n['lead'].replace('"', "'")}"
  en: "{tr}: {n['gloss']}, as the islamenc.com card for it (105/{cid}) defines it. {{cite:islamenc 105/{cid}}}"
wings: [ideas]
themes: [worship-and-the-pillars]
periods: [period/prophetic-era]
regions: [global]
sources: [source/islamenc]
status: {{ review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }}
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-105
  layer: own-research
  source: "islamenc.com card enc/105/{cid} read from the saved page on 3 December 2026; definition restated in the museum's own words; Arabic and English only, other languages to follow in the bulk translation stage"
"""


def prose(n):
    return f"## موجز\n{n['lead']}\n\n## في موسوعة المحتوى الإسلامي\n{n['section']}\n"


def build(pid, items, news, canary, excl=None):
    if ONLY and pid not in ONLY:
        return
    spec = {
        "id": pid, "cards": "islamenc.com encyclopedia cards enc/105 (Islamic terms: the hajj and umra glossary), read from the saved pages in sources/islamenc/raw/ar/enc/105",
        "canary": canary, "ledger_line": f"2026-12-03 | {pid} | {len(items) + len(news)} records from islamenc enc/105 cards ({len(news)} new)",
        "items": items, "new": [{"id": f"concept/{n['slug']}", "data": data_yaml(n), "prose": prose(n)} for n in news],
        "exclusions": excl or [],
    }
    f = S / f"{pid}.json"
    json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])


build("islamenc-105-1", enrich[:25], [], "25 existing pages on the rites and terms of the hajj and umra (ihram, tawaf, umra, the stoning, the sacrifice and the sacred months among them) now cite the islamenc.com encyclopedia card for the same term, with a short Arabic section giving the card's definition and explanation; Arabic only, the other languages of those pages are unchanged.")
build("islamenc-105-2", enrich[25:], new[:21], "4 existing pages gain the islamenc.com card section and 21 hajj and umra terms the museum did not yet hold (ihlal, idtiba, the three stoning places, forbidden acts in ihram, nafr and others) get their own pages with the card's definition and explanation; Arabic and English summaries, the other languages follow in the bulk translation stage.")
build("islamenc-105-3", [], new[21:], "2 more hajj terms (the forbidden acts of ihram and the departure from Mina) get their own pages from the islamenc.com encyclopedia cards; Arabic and English summaries, the other languages follow in the bulk translation stage.", [HOLD])
