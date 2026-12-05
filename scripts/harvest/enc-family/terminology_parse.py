#!/usr/bin/env python3
"""Parse the saved TerminologyEnc term pages (Arabic interface; every translation of a term is in the page) into
<harvest-root>/sources/enc-family/terminologyenc/terms.jsonl: id, Arabic title (with vowels), category path, and per field
(title, definitions) the text in each museum language. Nothing else is kept.
"""
import glob, html, json, os, re
R = "/Volumes/exmicroSD/islam-museum-harvest/sources/enc-family/terminologyenc/"
BLOCK = re.compile(r'<div class="softhide trans-([a-z]{2,3})"[^>]*>(.*?)</div>\s*</div>', re.S)
DET = re.compile(r'data-det="(\d+)/([a-z_0-9]+)/([a-z]{2,3})"')
def clean(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
out = open(R + "terms.jsonl", "w", encoding="utf-8"); n = 0
for f in sorted(glob.glob(R + "raw/ar/browse_term_*.html")):
    t = open(f, encoding="utf-8").read(); tid = re.search(r"term_(\d+)", f).group(1)
    rec = {"id": tid, "url": f"https://terminologyenc.com/ar/browse/term/{tid}", "tr": {}}
    m = re.search(r"<title>(.*?)</title>", t, re.S); rec["page_title"] = clean(m.group(1)) if m else ""
    rec["cats"] = [clean(x) for x in re.findall(r'href="https://terminologyenc.com/ar/browse/category/\d+"[^>]*>(.*?)</a>', t, re.S)][:8]
    for lang, body in BLOCK.findall(t):
        d = DET.search(body); field = d.group(2) if d else "?"
        txt = clean(re.sub(r"<span class=\"label.*?</span>|<button.*?</button>", " ", body, flags=re.S))
        rec["tr"].setdefault(field, {})[lang] = txt
    out.write(json.dumps(rec, ensure_ascii=False) + "\n"); n += 1
print(n, "terms")
