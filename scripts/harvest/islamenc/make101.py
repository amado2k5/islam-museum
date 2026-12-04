#!/usr/bin/env python3
"""make101.py <repo> <first packet number>: match enc/101 hadith cards to data/passage records and build packets.

Each matched passage gains source/islamenc and one Arabic section stating the topics the encyclopedia files the hadith
under and the source line and grading the card carries (attributed to the card). No hadith text is typed.
Writes match-enc-101.tsv (final) and unmatched-enc-101.tsv.
"""
import json, re, subprocess, sys
from collections import defaultdict
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm, ROOT

repo = Path(sys.argv[1])
first = int(sys.argv[2])
K = 5
COLL = {"البخاري": "bukhari", "مسلم": "muslim", "أبو داود": "abudawud", "الترمذي": "tirmidhi", "النسائي": "nasai", "ابن ماجه": "ibnmajah", "مالك": "muwatta", "الموطأ": "muwatta"}


def words(s):
    return norm(re.sub(r"[«»]", " ", s)).split()


def shingles(ws):
    return {" ".join(ws[i:i + K]) for i in range(len(ws) - K + 1)}


idx = defaultdict(set)
for p in (repo / "data" / "passage").glob("*.yaml"):
    if p.stem.startswith("quran"):
        continue
    try:
        d = yaml.load(p.read_text(encoding="utf8"), Loader=yaml.CSafeLoader)
    except Exception:
        continue
    t = (d or {}).get("text")
    if isinstance(t, str) and d.get("unit") == "hadith":
        for sh in shingles(words(t)):
            idx[sh].add(p.stem)


def coll_of(stem):
    for v in ("bukhari", "muslim", "abudawud", "tirmidhi", "nasai", "ibnmajah", "muwatta"):
        if stem.startswith(v):
            return v
    return ""


rows = ["card\ttitle\tsource_line\tgrading\tpassages\tscore\ttopics"]
unmatched = ["card\ttitle\tsource_line\tscore\treason"]
per_pass = defaultdict(list)
for l in open(ROOT / "parsed" / "enc-101-full.jsonl", encoding="utf8"):
    c = json.loads(l)
    ws = words(c["matn"] or c["title"])
    hits = defaultdict(int)
    for s_ in shingles(ws):
        for pid in idx.get(s_, ()):
            hits[pid] += 1
    best = sorted(hits.items(), key=lambda kv: -kv[1])
    need = 3 if len(ws) >= 8 else 1
    if not best or best[0][1] < need:
        unmatched.append("\t".join([c["cite"], c["title"][:70], c["source_line"], str(best[0][1] if best else 0), "no passage shares enough wording"]))
        rows.append("\t".join([c["cite"], c["title"][:70], c["source_line"], c["grading"], "", "0", " | ".join(c["topics"])]))
        continue
    top = best[0][1]
    cand = [pid for pid, sc in best if sc >= max(need, 0.6 * top)]
    named = {v for k, v in COLL.items() if k in c["source_line"]}
    if c["source_line"].startswith("متفق"):
        named |= {"bukhari", "muslim"}
    chosen = [pid for pid in cand if coll_of(pid) in named] if named else []
    if not chosen and len(cand) == 1 and top >= 8:
        chosen = cand
    if not chosen:
        unmatched.append("\t".join([c["cite"], c["title"][:70], c["source_line"], str(top), "passages found (" + ";".join(cand[:3]) + ") but not in the collection the card names, or ambiguous"]))
        rows.append("\t".join([c["cite"], c["title"][:70], c["source_line"], c["grading"], "ambiguous:" + ";".join(cand[:3]), str(top), " | ".join(c["topics"])]))
        continue
    chosen = chosen[:3]
    rows.append("\t".join([c["cite"], c["title"][:70], c["source_line"], c["grading"], ";".join("passage/" + x for x in chosen), str(top), " | ".join(c["topics"])]))
    for pid in chosen:
        per_pass[pid].append(c)

(ROOT / "match-enc-101.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
(ROOT / "unmatched-enc-101.tsv").write_text("\n".join(unmatched) + "\n", encoding="utf8")


def leaf(t):
    t = re.sub(r"\s*(صلى الله عليه وسلم|صلى اللَّه عليه وسلم|ﷺ|رضي الله عنه\S*|رضي الله عنهم)", "", t)
    return t.replace(" › ", "، ").strip()


items = []
for pid, cards in sorted(per_pass.items()):
    c = cards[0]
    # merge several cards on one passage: use the first card's topics, cite all
    tops = []
    for cc in cards:
        for t in cc["topics"]:
            if t not in tops:
                tops.append(t)
    tops = tops[:4]
    parts = []
    if tops:
        parts.append("تصنف موسوعة المحتوى الإسلامي هذا الحديث في الأبواب الآتية: " + "؛ ".join(leaf(t) for t in tops) + ".")
    else:
        parts.append("تورد موسوعة المحتوى الإسلامي هذا الحديث في بطاقة من بطاقاتها.")
    if c["source_line"]:
        parts.append(f"وتذكر البطاقة في تخريجه: {c['source_line']}.")
    if c["grading"]:
        parts.append(f"وتصفه بقولها: {c['grading']}.")
    sec = " ".join(parts) + " " + " ".join("{cite:islamenc %s}" % cc["cite"] for cc in cards)
    sec = re.sub(r"(?<!⁦)\(([^()\n]*[؀-ۿ][^()\n]*)\)", "⁦(\\1)⁩", sec)
    items.append({"id": "passage/" + pid, "section": sec})
print(len(items), "passages to enrich;", len(unmatched) - 1, "cards unmatched")
OUTSPEC = ROOT / "specs"
OUTSPEC.mkdir(exist_ok=True)
HERE = Path(__file__).parent
n = 0
for k in range(0, len(items), 25):
    pid = f"islamenc-101-{first + n}"
    chunk = items[k:k + 25]
    spec = {"id": pid, "cards": "islamenc.com encyclopedia cards enc/101 (hadith cards: topic classification, source line and grading), read from the saved pages in sources/islamenc/raw/ar/enc/101; the museum's hadith wording is not changed",
            "canary": f"{len(chunk)} hadith pages now cite the islamenc.com encyclopedia card for the same hadith, with a short Arabic section giving the topics the encyclopedia files it under and the source line and grading its card states, attributed to the card; no hadith text is added; Arabic only.",
            "ledger_line": f"2026-12-03 | {pid} | {len(chunk)} passages from islamenc enc/101 cards",
            "items": chunk, "new": [], "exclusions": []}
    f = OUTSPEC / f"{pid}.json"
    json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), str(repo), str(f)])
    n += 1
