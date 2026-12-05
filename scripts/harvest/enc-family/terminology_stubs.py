#!/usr/bin/env python3
"""Stub candidates for TerminologyEnc terms that matched no museum record -> one packet, one file data/_stubs.d/enc-family.yaml.
A stub is {id, label} only (the museum's stub format): the Arabic title and the title translations the site gives in the museum's
languages. Records are written later from sources; nothing here is prose. Run from a checkout of origin/main."""
import csv, glob, json, os, re, subprocess, yaml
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
out = []; used = set(); skipped = {"no_en": 0, "exists": 0, "hon": 0}
for r in csv.DictReader(open(R + "matches.tsv", encoding="utf-8"), delimiter="\t"):
    if r["match_ids"]: continue
    tid = r["term_id"]; t = terms[tid]["tr"].get("title", {}); en = t.get("en", "").strip().rstrip(".")
    ar = r["ar_title"].strip()
    if not en: skipped["no_en"] += 1; continue
    lab = {"ar": ar, "en": en}
    for k in ("ur", "fr", "es", "tr", "id"):
        v = t.get(k, "").strip().rstrip(".")
        if v: lab[k] = v
    if any(HON.search(v) or ELL.search(v) or len(v) > 100 for v in lab.values()): skipped["hon"] += 1; continue
    cls = CLS.get(top(tid), "concept"); s = slugify(en)
    if not s or s in slugs or s in used: skipped["exists"] += 1; continue
    used.add(s); out.append({"id": f"{cls}/{s}", "label": lab, "note": f"terminologyenc {tid}"})
print(len(out), skipped)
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
