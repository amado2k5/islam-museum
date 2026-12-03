#!/usr/bin/env python3
"""fuzzy.py <repo> <enc> <class,...>: for cards with no exact match, list records whose Arabic label contains the card title."""
import json, re, sys
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm, strip_al, ROOT
repo = Path(sys.argv[1]); enc = sys.argv[2]; classes = sys.argv[3].split(',')
recs = []
for c in classes:
    for p in (repo/'data'/c).glob('*.yaml'):
        try:
            d = yaml.load(p.read_text(encoding='utf8'), Loader=yaml.CSafeLoader)
        except Exception:
            continue
        if isinstance(d, dict) and isinstance(d.get('label'), dict) and d['label'].get('ar'):
            recs.append((f"{c}/{p.stem}", norm(d['label']['ar']), d['label']['ar'], (d['label'].get('en') or '')[:60]))
cards = [json.loads(l) for l in open(ROOT/'parsed'/(enc.replace('/', '-')+'.jsonl'), encoding='utf8')]
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
for c in cards:
    if only and c['cite'] not in only: continue
    t = strip_al(norm(c['title']))
    if len(t) < 3: continue
    hits = [r for r in recs if t in strip_al(r[1])][:6]
    print(c['cite'], c['title'], '=>', ' ; '.join(f"{r[0]} [{r[3]}]" for r in hits))
