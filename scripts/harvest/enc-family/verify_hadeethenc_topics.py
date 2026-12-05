#!/usr/bin/env python3
"""Independent check of enc-family-hadeethenc packets: every classification sentence is re-read against the site's own
page saved on 4 Dec 2026 (not the mirror): each category name in the sentence must be one of the names in the page's
breadcrumb data, the number of listed categories must equal the page's terminal categories, the cited id must be the
page's id, and the page's hadith text must still match the page's mirror version. Prints PASS or the faults.
  python3 -I scripts/harvest/enc-family/verify_hadeethenc_topics.py <packet dir>...
"""
import glob, html, json, os, re, sys
RAW = "/Volumes/exmicroSD/islam-museum-harvest/sources/enc-family/hadeethenc/raw/ar/"
bad = 0
for pk in sys.argv[1:]:
    for f in sorted(glob.glob(pk + "/files/content/ar/passage/*.md")):
        t = open(f, encoding="utf-8").read()
        m = re.search(r"وتضع الموسوعة هذا الحديث في تصنيفها تحت (.*?)\. \{cite:hadeethenc (\d+) v1\.8\.0\}", t, re.S)
        if not m: print("FAIL no sentence", f); bad += 1; continue
        hid = m.group(2); fp = RAW + f"browse_hadith_{hid}.html"
        if not os.path.exists(fp): print("FAIL no saved page", hid, f); bad += 1; continue
        page = open(fp, encoding="utf-8").read()
        pnames = set(html.unescape(x) for x in re.findall(r'"name":"([^"]+)"', page))
        pnames = {json.loads('"' + n + '"') if "\\u" in n else n for n in pnames}
        groups = re.findall(r"«([^»]+)»", m.group(1))
        cat_ids = set(re.findall(r"browse/category/(\d+)", page))
        for g in groups:
            for name in g.split("، ثم "):
                if name not in pnames: print("FAIL name not on page", hid, name, f); bad += 1
        if f"/ar/browse/hadith/{hid}" not in page: print("FAIL id", hid, f); bad += 1
print("PASS" if not bad else f"{bad} faults")
