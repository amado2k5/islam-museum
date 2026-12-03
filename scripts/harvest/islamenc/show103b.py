#!/usr/bin/env python3
"""show103b.py <id> ...: enc/103 card, definition, features and modern location (honorifics removed)."""
import json
import re
import sys

rows = {json.loads(l)['id']: json.loads(l) for l in open('/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-103.jsonl', encoding='utf8')}
HON = re.compile(r"(صلى\s+اللَّه\s+عليه\s+وسلم|صلى\s+الله\s+عليه\s+وسلم|رضي\s+الله\s+عنه[مها]*|عليه\s+السلام|عليه\s+الصلاة\s+والسلام|ﷺ)")
for i in sys.argv[1:]:
    r = rows[i]
    d = {s['label']: re.sub(r'[ً-ْـ]', '', HON.sub('', s['text'])).replace('\n', ' ') for s in r['sections']}
    print(f"## {i} {re.sub(r'[ً-ْ]', '', r['title'])}")
    print('- تعريف:', d.get('تعريف المكان', '')[:300])
    print('- خصائص:', d.get('خصائص المكان', '')[:650])
    print('- موقع:', d.get('موقع المكان حديثا', '')[:250])
