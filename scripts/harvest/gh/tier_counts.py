"""Regression of tier A against the verified packets, and exact counts per tier and collection (works). python3 -I scripts/harvest/gh/tier_counts.py"""
import collections
import csv
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import tiers as T

# 1 regression: the verified tier A packets still reproduce byte for byte
files = sorted(Path(L.HARVEST + '/packets/verified').glob('gh-harvest-hadith-prose-*/files/content/ar/passage/*.md'))
random.seed(7)
sample = random.sample(files, 400)
bad = 0
for f in sample:
    slug = f.stem
    if f.read_text(encoding='utf-8') != L.render(slug, L.derive(slug)):
        bad += 1
print('regression: %d of %d sampled verified pages differ' % (bad, len(sample)))

# 2 counts
rows = list(csv.DictReader(open(L.HARVEST + '/gh-harvest/tables/tiers.tsv'), delimiter='\t'))
tally = collections.Counter()
per = collections.Counter()
nothing = []
for r in rows:
    d = T.derive_any(r['slug'])
    if d is None:
        nothing.append(r['slug'])
        continue
    key = 'D' if r['state'] == 'thin' else d['tier']
    tally[key] += 1
    per[(key, r['work'])] += 1
print('tier counts (written pages):', dict(tally), 'nothing derivable:', len(nothing))
with open(L.HARVEST + '/gh-harvest/tables/tier_counts_by_work.tsv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter='\t')
    w.writerow(['tier', 'work', 'passages'])
    for (k, wk), v in sorted(per.items(), key=lambda kv: (kv[0][0], -kv[1])):
        w.writerow([k, wk, v])
with open(L.HARVEST + '/gh-harvest/tables/tier_nothing_derivable.tsv', 'w', encoding='utf-8') as f:
    f.write('slug\n' + '\n'.join(nothing) + '\n')
for k in 'ABCD':
    top = [(wk, v) for (kk, wk), v in per.most_common() if kk == k][:8]
    print(k, 'works', len({wk for (kk, wk) in per if kk == k}), top)
