"""Runs the checker over a random sample of every writable page (all tiers). python3 -I scripts/harvest/gh/sweep.py [N]"""
import csv
import random
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import tiers as T
import check_packet as C

n = int(sys.argv[1]) if len(sys.argv) > 1 else 2500
rows = list(csv.DictReader(open(L.HARVEST + '/gh-harvest/tables/tiers.tsv'), delimiter='\t'))
random.seed(11)
sample = random.sample(rows, min(n, len(rows)))
he_raw, he_extra = C.raw_he()
tmp = Path(tempfile.mkdtemp())
bad = 0
cc, ac = {}, {}
for r in sample:
    slug = r['slug']
    d = T.derive_any(slug)
    if d is None:
        continue
    orig = L.REPO / 'content' / 'ar' / 'passage' / (slug + '.md')
    text = T.appended(orig.read_text(encoding='utf-8'), d) if orig.exists() else L.render(slug, d)
    f = tmp / (slug + '.md')
    f.write_text(text, encoding='utf-8')
    errs = C.check_page(f, he_raw, he_extra, cc, ac)
    if errs:
        bad += 1
        if bad <= 15:
            print('FAIL', slug, errs[:2])
print('swept', len(sample), 'failing', bad)
