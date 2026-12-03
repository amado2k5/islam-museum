#!/usr/bin/env python3
"""show108.py <id> ...: print enc/108 cards (no references) compactly; honorific formulas removed from the view."""
import json
import re
import sys

rows = {json.loads(l)['id']: json.loads(l) for l in open('/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-108.jsonl', encoding='utf8')}
HON = re.compile(r"(صلى\s+اللَّه\s+عليه\s+وسلم|صلى\s+الله\s+عليه\s+وسلم|صلى\s+الله\s+عليه\s+وآله\s+وسلم|رضي\s+الله\s+عنه[مها]*|رضي\s+اللَّه\s+عنه[مها]*|رحمه\s+الله|رحمه\s+اللَّه|عليه\s+السلام|ﷺ|\(\s*\))")
for i in sys.argv[1:]:
    r = rows[i]
    print(f"## {r['cite']} {r['title']}")
    for s in r['sections']:
        if s['kind'] == 'refs':
            continue
        t = HON.sub('', s['text']).replace('\n', ' ')
        t = re.sub(r'\s+', ' ', t)
        print(f"- {s['label']}: {t[:900]}")
