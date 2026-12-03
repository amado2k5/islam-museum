#!/usr/bin/env python3
"""show.py <enc> <from> <to> [maxchars] [skip-labels]: print parsed cards compactly, verses removed."""
import json
import re
import sys

R = '/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/'
enc, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
mx = int(sys.argv[4]) if len(sys.argv) > 4 else 500
skip = set(sys.argv[5].split(',')) if len(sys.argv) > 5 else {'الأدلة', 'الآثار الإيمانية', 'المراجع', 'التعريف الإجمالي', 'جذر'}
rows = [json.loads(l) for l in open(R + enc.replace('/', '-') + '.jsonl', encoding='utf8')]
for i, r in enumerate(rows[a:b], a):
    print(f"## [{i}] {r['cite']} {r['title']}")
    for s in r['sections']:
        if s['label'] in skip:
            continue
        t = re.sub(r'﴿.*?﴾', '[آية]', s['text']).replace('\n', ' | ')
        print(f"- {s['label']}: {t[:mx]}")
