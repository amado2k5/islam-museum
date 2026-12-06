#!/usr/bin/env python3
"""Slug policy (founder delegation, 5 Dec 2026): the id slug is the standard Latin transliteration of the vowelled Arabic title (translit.py), never an English gloss; a slug that already exists as an id or an alias of any class is skipped (a duplicate is an alias of the richer record, found by hand); a title without vowels is skipped.
Stub candidates for TerminologyEnc terms that matched no museum record -> one packet, one file data/_stubs.d/enc-family.yaml.
A stub is {id, label} only (the museum's stub format): the Arabic title and the title translations the site gives in the museum's
languages. Records are written later from sources; nothing here is prose. Run from a checkout of origin/main."""
import csv, glob, json, os, re, subprocess, sys, yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import translit
ROOT = "/Volumes/exmicroSD/islam-museum-harvest"; R = f"{ROOT}/sources/enc-family/terminologyenc/"
HON = re.compile(r"صلى الله|صلّى الله|عليه السلام|عليهم السلام|رضي الله|رضى الله|رحمه الله|ﷺ|sallallah|ṣall|peace be|paix et|may allah|alayhi|alaihi|\(pbuh\)|selam", re.I)
ELL = re.compile(r"\.\.\.|…")
CLS = {"الأعلام": "person", "الأماكن": "place", "الفرق والأديان": "group"}
existing = set(os.path.basename(f)[:-5] for f in glob.glob("data/*/*.yaml") if "/_" not in f)
ids = {f.split("/")[1] + "/" + os.path.basename(f)[:-5] for f in glob.glob("data/*/*.yaml")}
slugs = set(i.split("/")[1] for i in ids)
for f in glob.glob("data/_stubs.d/*.yaml") + ["data/_stubs.yaml"]:
    try:
        for e in yaml.safe_load(open(f, encoding="utf-8")) or []:
            if isinstance(e, dict) and "id" in e: slugs.add(e["id"].split("/")[1])
    except Exception: pass
terms = {}
for l in open(R + "terms.jsonl", encoding="utf-8"):
    r = json.loads(l); terms[r["id"]] = r
def top(tid):
    t = open(R + f"raw/ar/browse_term_{tid}.html", encoding="utf-8").read()
    x = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t)); m = re.search(r"التصنيف:(.*?)عرض", x)
    return m.group(1).split(" . ")[0].strip(" .") if m else ""
def slugify(s):
    s = re.sub(r"[ʿʾ‘’'`]", "", s.lower()); s = re.sub(r"^(the|al|an)[- ]+", "", s.strip()); s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:60].strip("-")
def vocal_title(tid):
    t = open(R + f"raw/ar/browse_term_{tid}.html", encoding="utf-8").read()
    x = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S)))
    m = re.search(r"اتصل بنا[^؟]*?\s(.+?) الرئيسية أقسام الموسوعة", x)
    if not m: return ""
    s = m.group(1); s = s.split(" اللغة العربية ")[-1] if " اللغة العربية " in s else s
    s = re.sub(r"^(?:.*?\b(?:中文|Русский)\s)", "", s)
    return s.strip()
SLUGMAP = {}
for f_ in sorted(glob.glob('/private/tmp/claude-501/s/269988260588/scratchpad/slugs/out-*.tsv')):
    for l_ in open(f_, encoding='utf-8').read().splitlines()[1:]:
        a1, _, a2 = l_.partition('\t'); SLUGMAP[a1] = a2.strip()
sys.path.insert(0, 'scripts/research')
from safe_slug import safe_slug
aliases = set()
for f in glob.glob("data/*/*.yaml"):
    if "/_" in f: continue
    try: d = yaml.safe_load(open(f, encoding="utf-8")) or {}
    except Exception: continue
    al = d.get("aliases") or []
    for a_ in (al if isinstance(al, list) else []):
        if isinstance(a_, str) and "/" in a_: aliases.add(a_.split("/")[1])
COLL = []
out = []; used = set(); skipped = {"no_slug_or_skip": 0, "exists_as_id_or_alias": 0, "homonym_of_another_stub": 0, "honorific_or_ellipsis": 0}
for r in csv.DictReader(open(R + "matches.tsv", encoding="utf-8"), delimiter="\t"):
    if r["match_ids"]: continue
    tid = r["term_id"]; t = terms[tid]["tr"].get("title", {}); ar = r["ar_title"].strip()
    lab = {"ar": ar}
    for k in ("en", "ur", "fr", "es", "tr", "id"):
        v = t.get(k, "").strip().rstrip(".")
        if v: lab[k] = v
    if any(HON.search(v) or ELL.search(v) or len(v) > 100 for v in lab.values()): skipped["honorific_or_ellipsis"] += 1; continue
    s = SLUGMAP.get(tid)
    if not s or s == 'SKIP': skipped["no_slug_or_skip"] += 1; continue
    s = safe_slug(s)
    cls = CLS.get(top(tid), "concept")
    if s in slugs or s in aliases or len(s) < 3:
        skipped["exists_as_id_or_alias"] += 1; COLL.append((tid, s, ar)); continue
    if s in used: skipped["homonym_of_another_stub"] += 1; continue
    used.add(s); out.append({"id": f"{cls}/{s}", "label": lab, "note": f"terminologyenc {tid}"})
print(len(out), skipped)
open(R + "stub-collisions.tsv", "w", encoding="utf-8").write("term_id\tslug\tarabic_title\n" + "\n".join("\t".join(c) for c in COLL) + "\n")
ARP = re.compile(r"\(([^()\n]*[؀-ۿ][^()\n]*)\)")
txt = "# Stubs from TerminologyEnc terms that matched no museum record (lane enc-family, 5 Dec 2026): Arabic title and the title translations the site gives; each note names the term page ({cite:terminologyenc <id>}).\n"
for e in out:
    lab = ", ".join("%s: %s" % (k, json.dumps(ARP.sub("⁦(\\1)⁩", v), ensure_ascii=False)) for k, v in e["label"].items())
    txt += "- { id: %s, label: { %s }, note: %s }\n" % (e["id"], lab, json.dumps(e["note"]))
base = subprocess.run(["git", "rev-parse", "origin/main"], capture_output=True, text=True).stdout.strip()
pk = f"{ROOT}/packets/drafting/enc-family-terminologyenc-stubs-1"; os.makedirs(pk + "/files/data/_stubs.d", exist_ok=True)
open(pk + "/files/data/_stubs.d/enc-family.yaml", "w", encoding="utf-8").write(txt)
man = dict(id="enc-family-terminologyenc-stubs-1", lane="enc-family", stage="drafting", author_agent="Claude Code (coordinator enc-family)", verifier_agent="", model="claude-sonnet-5-5", date="2026-12-05", base_commit=base, entities=[], new_entities=[], depends_on=[],
           sources=["TerminologyEnc.com term pages saved 4-5 Dec 2026 (each stub's note names its term id)"],
           canary=dict(kind="Data", text=f"{len(out)} stubs for Islamic terms, persons, places and groups that the Encyclopedia of Translated Islamic Terms lists and the museum does not yet hold, each with its Arabic title and the title translations the Encyclopedia gives; records are written from sources later."),
           ledger=dict(file="docs/delegation/lane-ledgers/enc-family-terminologyenc.md", lines=[f"2026-12-05 | enc-family-terminologyenc-stubs-1 | {len(out)} stubs for unmatched terms"]),
           registers={}, gemini=[], exclusions=[dict(what=f"{sum(skipped.values())} unmatched terms without a usable English title or slug", reason="no stub written: " + json.dumps(skipped))], checks=dict(scoped_check="not-run", cite_check="not-run", verifier_notes=""))
open(pk + "/manifest.yaml", "w", encoding="utf-8").write(yaml.safe_dump(man, allow_unicode=True, sort_keys=False, width=1000))
