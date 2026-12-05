#!/usr/bin/env python3
"""Verify enc-family-terminologyenc packets: (1) every sentence is re-derived against the saved TerminologyEnc page
(title, category chain and each title translation must be found in the page); (2) the local judge (ollama) is asked once per
packet whether each museum record and its TerminologyEnc entry denote the same thing (ids it doubts are listed and, with
--drop, removed from the packet). Writes verification.json next to the manifest.
  python3 -I verify_terminology.py <packet dir> [--drop]      (run from a checkout of origin/main)
"""
import json, os, re, sys, yaml, urllib.request
R = "/Volumes/exmicroSD/islam-museum-harvest/sources/enc-family/terminologyenc/"
pk = sys.argv[1]; drop = "--drop" in sys.argv
terms = {}
for l in open(R + "terms.jsonl", encoding="utf-8"):
    r = json.loads(l); terms[r["id"]] = r
def txt(h): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", __import__("html").unescape(h)))
items = []; faults = []
for f in sorted(os.popen(f"find {pk}/files/content/ar -name '*.md'").read().split()):
    t = open(f, encoding="utf-8").read(); rid = "/".join(f.split("/")[-2:])[:-3]
    m = re.search(r"\{cite:terminologyenc (\d+)\}\s*$", t.rstrip())
    sec = t.split("## في موسوعة المصطلحات والقواميس الإسلامية المترجمة\n")[-1]
    if not m: faults.append((rid, "no cite")); continue
    tid = m.group(1); page = txt(open(R + f"raw/ar/browse_term_{tid}.html", encoding="utf-8").read())
    for q in re.findall(r"«([^»]+)»", sec):
        for part in q.split("، ثم "):
            if part not in page and part.replace("⁦", "").replace("⁩", "") not in page: faults.append((rid, "not on page: " + part))
    d = yaml.safe_load(open(f"data/{rid}.yaml", encoding="utf-8"))
    tr = terms[tid]["tr"]; defn = (tr.get("idio_def") or tr.get("brief_ling_def") or tr.get("brief_expl") or {}).get("en", "")
    items.append({"id": rid, "museum": (d.get("label") or {}).get("en", "") + " — " + ((d.get("summary") or {}).get("en", "") if isinstance(d.get("summary"), dict) else "")[:170],
                  "site": (tr.get("title") or {}).get("en", "") + " — " + defn[:170]})
doubt = []
if items:
    prompt = "For each numbered pair, a museum record and a dictionary entry, answer whether both denote the SAME Islamic term, person, place or group (not merely similar words). Reply with JSON only: {\"different\": [list of numbers that are NOT the same thing]}.\n\n" + "\n".join(f"{i+1}. MUSEUM: {x['museum']}\n   ENTRY: {x['site']}" for i, x in enumerate(items))
    prompt = prompt[:12000]
    body = json.dumps({"model": "qwen3.5:27b", "prompt": prompt, "stream": False, "think": False, "format": "json", "options": {"temperature": 0}}).encode()
    try:
        r = json.load(urllib.request.urlopen(urllib.request.Request("http://localhost:11434/api/generate", body, {"Content-Type": "application/json"}), timeout=600))
        diff = json.loads(r["response"]).get("different", []); doubt = [items[int(i) - 1]["id"] for i in diff if str(i).isdigit() and 0 < int(i) <= len(items)]
        judge = "qwen3.5:27b answered"
    except Exception as e: judge = "judge unavailable: " + str(e)[:80]
else: judge = "no items"
json.dump({"faults": faults, "judge_doubts": doubt, "judge": judge, "items": len(items)}, open(pk + "/verification.json", "w"), ensure_ascii=False)
if drop and doubt:
    for rid in doubt: os.remove(f"{pk}/files/content/ar/{rid}.md")
print(os.path.basename(pk), "items", len(items), "faults", len(faults), "doubts", doubt, judge)
