"""Classify every non-Qur'an passage with no Arabic page (state none) or a page under 1.5 KB (state thin) into tiers A/B/C.
  python3 -I scripts/harvest/gh/classify_all.py   -> gh-harvest/tables/tiers.tsv and counts
"""
import collections
import csv
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import gen_batch as B
import tiers as T

THIN = 1500


def states():
    have = B.covered()
    for p in sorted((L.REPO / 'data' / 'passage').glob('*.yaml')):
        slug = p.stem
        if slug.startswith('quran-'):
            continue
        f = L.REPO / 'content' / 'ar' / 'passage' / (slug + '.md')
        if f.exists():
            if f.stat().st_size < THIN:
                yield slug, 'thin'
        elif slug not in have:
            yield slug, 'none'


def main():
    rows = []
    for slug, st in states():
        c = T.classify(slug)
        y = L.passage_record(slug)
        rows.append((slug, st, c['tier'], y.get('work', ''), '%.2f' % c['cov'] if 'cov' in c else ''))
    with open(L.HARVEST + '/gh-harvest/tables/tiers.tsv', 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, delimiter='\t')
        w.writerow(['slug', 'state', 'tier', 'work', 'cov'])
        w.writerows(rows)
    cnt = collections.Counter((r[1], r[2]) for r in rows)
    print('state/tier', sorted(cnt.items()))
    per = collections.Counter((r[1], r[2], r[3]) for r in rows)
    for tier in 'ABC':
        print('--', tier)
        for (st, t, w), v in sorted(per.items(), key=lambda kv: -kv[1]):
            if t == tier and v >= 1:
                pass
        top = [(k, v) for k, v in per.most_common() if k[1] == tier]
        for (st, t, w), v in top[:12]:
            print('  ', st, w, v)
        print('   works:', len({k[2] for k in per if k[1] == tier}))


if __name__ == '__main__':
    main()
