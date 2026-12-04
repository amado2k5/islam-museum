"""Distinct (work, cited source) pairs of tier C/D and why each passes the source-match rule. python3 -I scripts/harvest/gh/pairs.py"""
import collections
import csv
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import tiers as T

rows = list(csv.DictReader(open(L.HARVEST + '/gh-harvest/tables/tiers.tsv'), delimiter='\t'))
pairs = collections.Counter()
for r in rows:
    if r['tier'] != 'C':
        continue
    y = L.passage_record(r['slug'])
    w = y.get('work', '')
    src = T.cite_source(y)
    if src is None:
        continue
    pairs[(w, src)] += 1
out = []
for (w, src), n in sorted(pairs.items()):
    sid, wid = src.split('/', 1)[1], w.split('/', 1)[1]
    ws = T.work_sources(w)
    if sid == wid or sid in wid or wid in sid:
        reason = 'id'
    elif ws and ws[0] == src:
        reason = 'first'
    elif src in ws:
        reason = 'listed'
    else:
        reason = 'token/title'
    out.append((reason, n, wid, sid, (L.label_ar(w) or '')[:40], T.source_title(src)[:50]))
with open(L.HARVEST + '/gh-harvest/tables/work_source_pairs.tsv', 'w', encoding='utf-8', newline='') as f:
    wr = csv.writer(f, delimiter='\t')
    wr.writerow(['reason', 'passages', 'work', 'source', 'work_label', 'source_title'])
    wr.writerows(out)
c = collections.Counter(o[0] for o in out)
print(len(out), c)
for o in out:
    if o[0] in ('token/title', 'listed'):
        print(o)
