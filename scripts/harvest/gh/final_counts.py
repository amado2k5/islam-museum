"""Exact counts after the pilot-471 fixes. python3 -I scripts/harvest/gh/final_counts.py"""
import collections, csv, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L, tiers as T
rows = list(csv.DictReader(open(L.HARVEST + '/gh-harvest/tables/tiers.tsv'), delimiter='\t'))
c = collections.Counter(); skip = collections.Counter(); div = 0; neutral = 0; refdrop = 0
skiplist = []
for r in rows:
    d = T.derive_any(r['slug'])
    if d is None:
        skip[r['work']] += 1; skiplist.append((r['slug'], r['work'])); continue
    key = 'D' if r['state'] == 'thin' else d['tier']
    c[key] += 1
    t = ' '.join(x for _, ss in d['sections'] for x in ss)
    if 'قسم من' in t and 'وليس مقطعا' in t: div += 1
    if '|' + L.NEUTRAL_WORK + ']]' in t: neutral += 1
print('written', dict(c), 'total', sum(c.values()), 'skipped', sum(skip.values()), 'divisions', div, 'neutral label', neutral)
print('skipped by work', skip.most_common(8))
with open(L.HARVEST + '/gh-harvest/tables/skipped_source_mismatch.tsv', 'w') as f:
    f.write('slug\twork\n' + '\n'.join('%s\t%s' % x for x in skiplist) + '\n')
