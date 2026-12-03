#!/usr/bin/env python3
"""make104.py <repo>: turn spec104/{enrich,new}.json into packet specs and build the packets."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
S = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/spec104")
repo = sys.argv[1]
enrich = json.load(open(S / "enrich.json", encoding="utf8"))
new = json.load(open(S / "new.json", encoding="utf8"))

EN = {
32: "the Encompassing: God's knowledge, power and dominion take in everything, and the name points to His height above creation.",
37: "the Patron or Lord: master, owner, creator and rightful object of worship of all creatures, and the helper of the believers, whom He loves, guides and supports.",
49: "the Glorified: free of every fault and imperfection, declared holy by all in the heavens and the earth.",
53: "the Appreciative: the One who praises those who obey Him and rewards their obedience beyond what it deserves.",
56: "the Clear: His oneness is evident and He makes the truth clear to His servants.",
57: "the All-Powerful: possessed of complete power that no weakness or fatigue touches.",
64: "the Sufficient: He supplies His servants with all they need, so that His help makes them need no other.",
65: "the Guarantor: the One who takes charge of creatures' affairs and answers for their sustenance and provision.",
67: "the Helper: He gives victory to the believers among His servants and aids them.",
68: "the Supporter: He decrees victory and triumph for whomever He wills among His servants.",
71: "the Near: close to the one who obeys Him by rewarding, to the one who calls upon Him by answering, and to all His servants by knowledge, which does not contradict His height.",
76: "the Doer of Good: He is gracious to His servants with every kind of outward and inward blessing.",
77: "the Requiter: He repays servants according to their deeds and holds them to account for them.",
80: "the Healer: He heals servants of the illnesses of the body, the doubts of the heart and the cravings of the self.",
81: "the Beautiful: He has absolute beauty in His essence, names, attributes and acts.",
82: "the Bestower: the generous giver of great gifts, who grants a favour before it is asked for.",
83: "the Modest or Shy: much modesty, in a manner that befits Him and is unlike the modesty of creatures; it means leaving what does not suit the breadth of His mercy, generosity, forgiveness and forbearance.",
84: "the Master: the Lord and owner, truly possessed of mastery, to whom creatures return in the affairs of this world and the next.",
85: "the Gentle: unhurried and gradual in His dealings, He does not rush to punish the disobedient.",
86: "the Odd or Single: the One without partner or peer.",
88: "the Most Generous: great in giving, His giving reaches all that exists.",
89: "the Deity: the One who gathers every attribute of perfection and majesty and is the only one worthy of worship.",
93: "the Best of Creators: the finest in measuring out and in making and shaping, none creates as He creates.",
}


def data_yaml(n):
    slug, ar, tr, en = n["slug"], n["ar"], n["tr"], n["en"]
    glossar = f"{ar}: اسم من أسماء الله تعالى، عرّفته بطاقة موسوعة المحتوى الإسلامي بأنه {n['mean']} {{cite:islamenc {n['cite']}}}."
    glossen = f"{tr}, {en}: a name of God. The islamenc.com card for it ({n['cite']}) reads it as {EN[n['idx']]} {{cite:islamenc {n['cite']}}}"
    return f"""class: concept
id: concept/{slug}
kind: divine-name
label:
  ar: "{ar}"
  en: "{tr} — {en}"
  ur: "{ar}"
  fr: "{tr}"
  es: "{tr}"
  tr: "{tr}"
  id: "{tr}"
name_meta:
  transliteration: "{tr}"
  enumeration: [other]
summary:
  ar: "{glossar}"
  en: "{glossen}"
relations:
  - {{ type: part_of, target: concept/asma-allah-al-husna, sources: [source/islamenc] }}
sources: [source/islamenc]
status: {{ review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }}
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-104
  layer: own-research
  source: "islamenc.com card enc/104/{n['cite'].split('/')[1]} read from the saved page on 3 December 2026; meaning restated in the museum's own words; Arabic and English only, other languages to follow in the bulk translation stage"
"""


def prose(n):
    return f"## موجز\n{n['ar']}: اسم من أسماء الله تعالى، عرّفته بطاقة موسوعة المحتوى الإسلامي بأنه {n['mean']} {{cite:islamenc {n['cite']}}}.\n\n## في موسوعة المحتوى الإسلامي\n{n['section']}\n"


ONLY = set(sys.argv[2:])


def build(pid, items, news, canary):
    if ONLY and pid not in ONLY:
        return
    spec = {
        "id": pid, "cards": "islamenc.com encyclopedia cards enc/104 (the divine names), read from the saved pages in sources/islamenc/raw/ar/enc/104",
        "canary": canary, "ledger_line": f"2026-12-03 | {pid} | {len(items) + len(news)} records from islamenc enc/104 cards ({len(news)} new)",
        "items": items, "new": [{"id": f"concept/{n['slug']}", "data": data_yaml(n), "prose": prose(n)} for n in news],
    }
    f = S / f"{pid}.json"
    json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])


c1 = "{n} existing divine-name pages (the names of God) now cite the islamenc.com encyclopedia card for the same name, with a short Arabic section giving the card's definition, the scholars it quotes, how it grades the name and the Qur'anic verses it lists; Arabic only, the other languages of those pages are unchanged."
build("islamenc-104-1", enrich[0:25], [], c1.format(n=25))
build("islamenc-104-2", enrich[25:50], [], c1.format(n=25))
build("islamenc-104-3", enrich[50:75], [], c1.format(n=25))
build("islamenc-104-4", enrich[75:], new[:23], "2 existing divine-name pages gain the islamenc.com card section and 23 names of God that the museum did not yet hold get their own pages (each with the card's definition, the scholars it quotes, how it grades the name and its Qur'anic verses); Arabic and English summaries, the other languages follow in the bulk translation stage.")
