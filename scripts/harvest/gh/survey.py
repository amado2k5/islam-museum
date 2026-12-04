"""Survey: passages with no Arabic page (and thin pages) by class, for the tier plan. python3 -I scripts/harvest/gh/survey.py"""
import collections
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import gen_batch as B

have = B.covered()
cnt = collections.Counter()
thin = collections.Counter()
ex = {}
for p in sorted((L.REPO / 'data' / 'passage').glob('*.yaml')):
    slug = p.stem
    pre = re.sub(r'-\d+$', '', slug)
    if pre.startswith('quran-'):
        continue
    f = L.REPO / 'content' / 'ar' / 'passage' / (slug + '.md')
    if slug in have and not f.exists():
        continue
    if f.exists():
        if f.stat().st_size < 1500:
            thin[pre] += 1
        continue
    cnt[pre] += 1
    ex.setdefault(pre, slug)
print('no page, by prefix:', sum(cnt.values()))
for k, v in cnt.most_common(60):
    print(' ', k, v, ex[k])
print('thin by prefix:', sum(thin.values()))
for k, v in thin.most_common(30):
    print(' ', k, v)
