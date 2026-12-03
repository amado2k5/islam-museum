#!/usr/bin/env python3
"""more109.py i i i ...: print the rest of the explanation (chars 480-1250) of enc/109 cards by index."""
import json
import re
import sys

rows = [json.loads(l) for l in open('/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-109.jsonl', encoding='utf8')]


def cl(t):
    return re.sub(r'[ً-ْـ]', '', t).replace('\n', ' ')


for a in sys.argv[1:]:
    i = int(a)
    d = {s['label']: s['text'] for s in rows[i]['sections']}
    print(i, rows[i]['title'], '::', cl(d.get('شرح المختصر', ''))[480:1250])
    print()
