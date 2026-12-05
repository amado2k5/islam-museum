#!/usr/bin/env python3
"""Packets enriching matched museum records with TerminologyEnc facts (lane enc-family, 5 Dec 2026): how the encyclopedia
titles and classifies the term and how it translates the title into the museum's languages. Deterministic, Arabic only,
attributed, no definition text copied. Run from a checkout of origin/main.  python3 -I .../terminology_packets.py [first_packet_number]
"""
import collections, csv, json, os, re, subprocess, sys, yaml
ROOT = "/Volumes/exmicroSD/islam-museum-harvest"; R = f"{ROOT}/sources/enc-family/terminologyenc/"
HON = re.compile(r"عليهم السلام|عليها السلام|رضى الله|صلى الله|صلّى الله|عليه السلام|رضي الله|رحمه الله|ﷺ|sallallah|ṣall|salla l|peace be|peace and|paix et|may allah|alayhi|alaihi|saw\b|s\.a\.w|\(pbuh\)|barış|selam|bendisi|بركات", re.I)
ELL = re.compile(r"\.\.\.|…")
ARP = re.compile(r"(?<!⁦)\(([^()\n]*[؀-ۿ][^()\n]*)\)(?!⁩)")
LN = {"en": "الإنجليزية", "ur": "الأردية", "fr": "الفرنسية", "es": "الإسبانية", "tr": "التركية", "id": "الإندونيسية"}
ALLOWED = {"الأماكن": {"place", "building"}, "default": {"concept", "practice", "work", "object", "group", "job", "language", "person"}}
def wrap(s): return ARP.sub("⁦(\\1)⁩", s)
def chain(page):
    x = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<script.*?</script>|<style.*?</style>", "", page, flags=re.S)))
    m = re.search(r"التصنيف:(.*?)عرض", x)
    if not m: return None
    parts = [p.strip() for p in m.group(1).split(" . ") if p.strip(" .")]
    return [p.strip(" .") for p in parts]
terms = {}; 
for l in open(R + "terms.jsonl", encoding="utf-8"):
    r = json.loads(l); terms[r["id"]] = r
m = {}; per_rec = collections.Counter()
for r in csv.DictReader(open(R + "matches.tsv", encoding="utf-8"), delimiter="\t"):
    ids = r["match_ids"].split()
    if len(ids) == 1: m[r["term_id"]] = (r["ar_title"], ids[0]); per_rec[ids[0]] += 1
todo = []
for tid, (title, rid) in sorted(m.items(), key=lambda kv: (kv[1][1].split("/")[0], kv[1][1])):
    if per_rec[rid] != 1: continue
    cls, slug = rid.split("/"); f = f"content/ar/{cls}/{slug}.md"
    if not os.path.exists(f): continue
    page = open(R + f"raw/ar/browse_term_{tid}.html", encoding="utf-8").read(); ch = chain(page)
    if not ch: continue
    allowed = ALLOWED["الأماكن"] if ch[0] == "الأماكن" else ALLOWED["default"]
    if cls not in allowed: continue
    t = open(f, encoding="utf-8").read()
    if "cite:terminologyenc" in t or ELL.search(t) or HON.search(t) or HON.search(title) or ELL.search(title) or title != title.strip(): continue
    tr = terms[tid]["tr"].get("title", {}); tr = {k: v.strip().rstrip(".") for k, v in tr.items() if k in LN and v.strip() and not HON.search(v) and not ELL.search(v) and len(v) < 120}
    if not tr: continue
    cite = "{cite:terminologyenc %s}" % tid
    s = "تورد موسوعة المصطلحات والقواميس الإسلامية المترجمة هذا المدخل بعنوان «%s»، وتصنفه تحت «%s»." % (title, "، ثم ".join(ch))
    s += " وتترجم عنوانه إلى " + "، وإلى ".join("%s «%s»" % (LN[k], wrap(tr[k])) for k in LN if k in tr) + ". " + cite
    s = s.replace(" . ", ". ")
    if HON.search(s) or ELL.search(s): continue
    new = t.rstrip("\n") + "\n\n## في موسوعة المصطلحات والقواميس الإسلامية المترجمة\n" + s + "\n"
    todo.append((cls, slug, tid, new))
print(len(todo), "records", collections.Counter(c for c, *_ in todo))
base = subprocess.run(["git", "rev-parse", "origin/main"], capture_output=True, text=True).stdout.strip()
start = int(sys.argv[1]) if len(sys.argv) > 1 else 1
for i in range(0, len(todo), 25):
    n = start + i // 25; chunk = todo[i:i + 25]; pk = f"{ROOT}/packets/drafting/enc-family-terminologyenc-{n}"
    for cls, slug, tid, text in chunk:
        p = f"{pk}/files/content/ar/{cls}/{slug}.md"; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w", encoding="utf-8").write(text)
    man = dict(id=f"enc-family-terminologyenc-{n}", lane="enc-family", stage="drafting", author_agent="Claude Code (coordinator enc-family)", verifier_agent="", model="claude-sonnet-5-5", date="2026-12-05", base_commit=base,
               entities=[f"{c}/{s}" for c, s, _, _ in chunk], new_entities=[], depends_on=[],
               sources=["TerminologyEnc.com term pages (Arabic interface, every translation of the term in the page) saved 4-5 Dec 2026: " + ", ".join("terminologyenc " + t for _, _, t, _ in chunk)],
               canary=dict(kind="Added", text=f"{len(chunk)} records (concepts, places and others) now state how the Encyclopedia of Translated Islamic Terms titles and classifies them and how it translates the title into English, Urdu, French, Spanish, Turkish and Indonesian, attributed to the Encyclopedia; no definition text is copied."),
               ledger=dict(file="docs/delegation/lane-ledgers/enc-family-terminologyenc.md", lines=[f"2026-12-05 | enc-family-terminologyenc-{n} | {len(chunk)} records given the title, classification and title translations of their TerminologyEnc entry"]),
               registers={}, gemini=[], exclusions=[], checks=dict(scoped_check="not-run", cite_check="not-run", verifier_notes=""))
    open(pk + "/manifest.yaml", "w", encoding="utf-8").write(yaml.safe_dump(man, allow_unicode=True, sort_keys=False, width=1000))
