#!/usr/bin/env python3
"""show109.py <from> <to> [explain-chars]: compact view of enc/109 cards."""
import json
import re
import sys

R = '/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-109.jsonl'
a, b = int(sys.argv[1]), int(sys.argv[2])
n = int(sys.argv[3]) if len(sys.argv) > 3 else 520
rows = [json.loads(l) for l in open(R, encoding='utf8')]


def cl(t):
    return re.sub(r'[ً-ْـ]', '', t).replace('\n', ' | ')


for i, r in enumerate(rows[a:b], a):
    d = {s['label']: s['text'] for s in r['sections']}
    print(f"## [{i}] {r['cite']} {cl(r['title'])}")
    print('- مختصر:', cl(d.get('التعريف المختصر', ''))[:300])
    print('- شرح:', cl(d.get('شرح المختصر', ''))[:n])
    print('- لغة:', cl(d.get('التعريف اللغوي', ''))[:160])
