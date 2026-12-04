"""Provenance patterns of passages with no or a thin page. python3 -I scripts/harvest/gh/survey2.py"""
import collections
import re
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import gen_batch as B

have = B.covered()
pat = collections.Counter()
ex = {}
for p in sorted((L.REPO / 'data' / 'passage').glob('*.yaml')):
    slug = p.stem
    pre = re.sub(r'-\d+$', '', slug)
    if pre.startswith('quran-'):
        continue
    f = L.REPO / 'content' / 'ar' / 'passage' / (slug + '.md')
    state = None
    if f.exists():
        if f.stat().st_size < 1500:
            state = 'thin'
    elif slug not in have:
        state = 'none'
    if not state:
        continue
    y = yaml.load(open(p, encoding='utf-8'), Loader=yaml.CSafeLoader)
    prov = y.get('provenance') or {}
    src = prov.get('source', '') if isinstance(prov, dict) else ''
    m = re.search(r'edition (ara-[a-z]+), hadith (\d+)', src)
    kind = 'api-edition:' + m.group(1) if m else ('hadith-unit' if y.get('unit') == 'hadith' else 'unit:' + str(y.get('unit')))
    if pre in L.BOOKS:
        kind = 'slug-api'
    k = (state, kind)
    pat[k] += 1
    ex.setdefault(k, slug)
for k, v in sorted(pat.items()):
    print(k, v, ex[k])
