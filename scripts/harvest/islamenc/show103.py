#!/usr/bin/env python3
"""show103.py <repo> <card:record> ...: show an enc/103 card beside the museum record it may match."""
import json
import re
import sys
from pathlib import Path

import yaml

repo = Path(sys.argv[1])
rows = {json.loads(l)['id']: json.loads(l) for l in open('/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-103.jsonl', encoding='utf8')}


def cl(t):
    return re.sub(r'[ً-ْـ]', '', t).replace('\n', ' | ')


for a in sys.argv[2:]:
    cid, rec = a.split(':')
    r = rows[cid]
    print(f"## {r['cite']} {cl(r['title'])}  <=>  {rec}")
    if rec != '-':
        c, s = rec.split('/')
        d = yaml.load((repo / 'data' / c / f'{s}.yaml').read_text(encoding='utf8'), Loader=yaml.CSafeLoader)
        print('   MUSEUM:', (d.get('label') or {}).get('en'), '|', ((d.get('summary') or {}).get('en') or '')[:20])
    for s in r['sections']:
        print(f"- {s['label']}: {cl(s['text'])[:1400]}")
