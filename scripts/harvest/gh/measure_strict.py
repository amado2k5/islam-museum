"""How many tier C/D passages fail the strict 'work's own source' rule. python3 -I scripts/harvest/gh/measure_strict.py"""
import collections
import csv
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import tiers as T

rows = list(csv.DictReader(open(L.HARVEST + '/gh-harvest/tables/tiers.tsv'), delimiter='\t'))
fail = collections.Counter()
ex = {}
total = 0
for r in rows:
    if r['tier'] != 'C':
        continue
    y = L.passage_record(r['slug'])
    w = y.get('work', '')
    total += 1
    srcs = [x for x in (y.get('sources') or []) if isinstance(x, str) and x.startswith('source/')]
    ws = T.work_sources(w)
    ok = any(x.split('/', 1)[1] == w.split('/', 1)[1] or (ws and ws[0] == x) for x in srcs)
    if not ok:
        fail[w] += 1
        ex.setdefault(w, (r['slug'], srcs[:2], ws[:2]))
print('tier C/D passages', total, 'failing strict', sum(fail.values()), 'works', len(fail), flush=True)
for w, v in fail.most_common(25):
    print(v, w, ex[w], flush=True)
