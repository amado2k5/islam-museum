"""Full-set run into a scratch folder under gh-harvest/: derive every writable page, run EVERY checker rule on it, report counts.
  python3 -I scripts/harvest/gh/fullrun.py SCRATCH_DIR
"""
import collections
import csv
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import tiers as T
import check_packet as C
import classify_all as K

out = Path(sys.argv[1])
shutil.rmtree(out, ignore_errors=True)
(out / 'content/ar/passage').mkdir(parents=True)
he_raw, he_extra = C.raw_he()
cc, ac = {}, {}
tally = collections.Counter()
per = collections.Counter()
fails = []
skipped = []
n = 0
for slug, st in K.states():
    d = T.derive_any(slug)
    y = L.passage_record(slug)
    if d is None:
        c = T.classify(slug)
        skipped.append((slug, y.get('work', ''), 'quran record' if c['tier'] == 'X' else 'cited source is not the work\'s own, or no work/source'))
        continue
    orig = L.REPO / 'content' / 'ar' / 'passage' / (slug + '.md')
    text = T.appended(orig.read_text(encoding='utf-8'), d) if orig.exists() else L.render(slug, d)
    f = out / 'content/ar/passage' / (slug + '.md')
    f.write_text(text, encoding='utf-8')
    errs = C.check_page(f, he_raw, he_extra, cc, ac)
    key = 'D' if st == 'thin' else d['tier']
    tally[key] += 1
    per[(key, y.get('work', ''))] += 1
    n += 1
    if errs:
        fails.append((slug, '; '.join(errs)[:300]))
print('pages written', n, dict(tally), 'checker failures', len(fails), 'skipped', len(skipped), flush=True)
for s, e in fails[:20]:
    print('FAIL', s, e)
done = {Path(f).stem for f in out.glob('content/ar/passage/*.md')}
listed = {x[0] for x in skipped}
for p in sorted((L.REPO / 'data' / 'passage').glob('arbaun-*.yaml')):   # pages of 1.5 KB or more are outside tier D; list their refusals too
    if p.stem not in done and p.stem not in listed:
        skipped.append((p.stem, 'work/arbaun-nawawi', 'page not thin and cited source is not the work\'s own (Ibn Rajab\'s Jami al-Ulum wal-Hikam)'))
T_ = L.HARVEST + '/gh-harvest/tables/'
with open(T_ + 'skipped_source_mismatch.tsv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter='\t')
    w.writerow(['slug', 'work', 'reason'])
    w.writerows(skipped)
with open(T_ + 'tier_counts_by_work.tsv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter='\t')
    w.writerow(['tier', 'work', 'passages'])
    for (k, wk), v in sorted(per.items(), key=lambda kv: (kv[0][0], -kv[1])):
        w.writerow([k, wk, v])
for k in 'ACD':
    print(k, [(wk, v) for (kk, wk), v in per.most_common() if kk == k][:6], flush=True)
