#!/usr/bin/env python3
"""Packets that add HadeethEnc's own topic classification to the passage pages that already cite a HadeethEnc hadith
(lane enc-family, 5 Dec 2026). Deterministic: the category path comes from the unchanged mirror's category tree
(Arabic edition 1.8.0), nothing is quoted but the category names (facts), and the sentence is attributed to the encyclopedia.

  python3 -I scripts/harvest/enc-family/hadeethenc_topics.py            # writes packets/drafting/enc-family-hadeethenc-<n>
Run from the root of a checkout of origin/main.
"""
import glob, gzip, json, os, re, subprocess, sys, yaml

ROOT = "/Volumes/exmicroSD/islam-museum-harvest"
M = os.path.join(ROOT, "sources/github/Younes12345698/hadeethenc-mirror/data/v1/hadeeths/ar-1.8.0.json.gz")
d = json.load(gzip.open(M)); VER = "v" + d["version"]
names = {c[0]: c[1] for c in d["categories"]}; parents = d["parents"]
HON = re.compile(r"صلى الله|عليه السلام|رضي الله|رحمه الله|ﷺ")

def path(c):
    p = []
    while c: p.append(names[c]); c = parents.get(c)
    return list(reversed(p))

def sentence(hid):
    cats = d["extra"][hid][2]
    ps = ["، ثم ".join(path(c)) for c in cats]
    if any(HON.search(p) for p in ps): return None
    ps = ["«%s»" % p for p in ps]
    cite = "{cite:hadeethenc %s %s}" % (hid, VER)
    if len(ps) == 1: return "وتضع الموسوعة هذا الحديث في تصنيفها تحت %s. %s" % (ps[0], cite)
    return "وتضع الموسوعة هذا الحديث في تصنيفها تحت الأبواب الآتية: %s. %s" % ("؛ ".join(ps), cite)

def main():
    todo = []
    for f in sorted(glob.glob("content/ar/passage/*-api-*.md")):
        t = open(f, encoding="utf-8").read()
        ids = sorted(set(re.findall(r"cite:hadeethenc (\d+) v", t)))
        if len(ids) != 1 or "تضع الموسوعة هذا الحديث في تصنيفها" in t: continue
        hid = ids[0]
        if hid not in d["extra"]: continue
        s = sentence(hid)
        if not s: continue
        m = re.search(r"\n## عند موسوعة الأحاديث النبوية المترجمة\n(.*?)(?=\n## |\Z)", t, re.S)
        if not m: continue
        body = m.group(1).rstrip("\n")
        new = t[:m.start(1)] + body + " " + s + "\n" + t[m.end(1):].lstrip("\n").join(["", ""]) if False else t[:m.start(1)] + body + " " + s + t[m.end(1):]
        todo.append((os.path.basename(f)[:-3], new))
    base = subprocess.run(["git", "rev-parse", "origin/main"], capture_output=True, text=True).stdout.strip()
    for i in range(0, len(todo), 25):
        n = i // 25 + 1; chunk = todo[i:i + 25]
        pk = f"{ROOT}/packets/drafting/enc-family-hadeethenc-{n}"
        for slug, text in chunk:
            p = f"{pk}/files/content/ar/passage/{slug}.md"; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w", encoding="utf-8").write(text)
        man = dict(id=f"enc-family-hadeethenc-{n}", lane="enc-family", stage="drafting", author_agent="Claude Code (coordinator enc-family)", verifier_agent="", model="claude-sonnet-5-5", date="2026-12-05", base_commit=base,
                   entities=["passage/" + s for s, _ in chunk], new_entities=[], depends_on=[],
                   sources=["HadeethEnc.com Arabic edition 1.8.0 (updated 2026-10-14): category tree and per-hadith category ids, read from the unchanged mirror Younes12345698/hadeethenc-mirror and cross-checked against the site's own pages saved on 4 Dec 2026"],
                   canary=dict(kind="Added", text=f"{len(chunk)} hadith passage pages that already cite the Encyclopedia of Translated Prophetic Hadiths now also say where the Encyclopedia files the hadith in its own topic tree (for example fiqh of worship, funerals, washing the dead), attributed to the Encyclopedia."),
                   ledger=dict(file="docs/delegation/lane-ledgers/enc-family-hadeethenc.md", lines=[f"2026-12-05 | enc-family-hadeethenc-{n} | {len(chunk)} passages given the Encyclopedia's topic classification sentence"]),
                   registers={}, gemini=[], exclusions=[], checks=dict(scoped_check="not-run", cite_check="not-run", verifier_notes=""))
        open(pk + "/manifest.yaml", "w", encoding="utf-8").write(yaml.safe_dump(man, allow_unicode=True, sort_keys=False, width=1000))
    print(len(todo), "pages in", (len(todo) + 24) // 25, "packets")

main()
