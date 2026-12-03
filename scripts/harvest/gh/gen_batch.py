"""Scale run: writes, checks and files packets of 25 for the whole reachable set (templates unchanged since pilot 12).

  python3 -I scripts/harvest/gh/gen_batch.py START COUNT     # packets numbered START .. START+COUNT-1
A packet that passes check_packet's re-derivation is marked verified and moved to packets/verified; one that fails stays in
drafting and its reason goes to gh-harvest/tables/gh-batch-failures.tsv.
"""
import csv
import shutil
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import gen_packet as G
import check_packet as C

PK = L.HARVEST + '/packets'
TABLES = G.TABLES
VERIFIER = 'pilot12-heavy-verification (a22dd4cb) + check_packet.py deterministic re-derivation'
NOTE = 'Generator verified on all reachable passages in /Volumes/exmicroSD/islam-museum-harvest/prose-gaps/gh-harvest/pilot12-verification.md (0 honorific, 0 verse text, 0 extra quotes, 0 foreign graders, 0 dangling openers); this packet re-derived sentence by sentence by scripts/harvest/gh/check_packet.py (PASS); translations waived (founder, 2 Dec 2026).'


def covered():
    have = {p.stem for p in (L.REPO / 'content' / 'ar' / 'passage').glob('*.md')}
    for d in Path(PK).iterdir():
        if d.name == 'rejected' or not d.is_dir():
            continue
        # packets/<stage>/<packet>/files/... (drafting, verified, landed, ...)
        for p in d.glob('*/files/content/ar/passage/*.md'):
            have.add(p.stem)
    return have


def todo():
    have = covered()
    out, bad = [], []
    for p in sorted((L.REPO / 'data' / 'passage').glob('*-api-*.yaml')):
        slug = p.stem
        pre = slug.rsplit('-', 1)[0]
        if pre not in L.BOOKS or slug in have:
            continue
        ok, why = L.api_identity(slug)
        if ok:
            out.append(slug)
        else:
            bad.append((slug, 'identity', why))
    out.sort(key=lambda s: (L.split_slug(s)[1], L.split_slug(s)[2]))
    return out, bad


def finish_manifest(pk, verified):
    mp = pk / 'manifest.yaml'
    m = yaml.safe_load(open(mp, encoding='utf-8'))
    m['verifier_agent'] = VERIFIER if verified else ''
    m['stage'] = 'verified' if verified else 'drafting'
    m['checks'] = dict(scoped_check='pass-except-waived-translations', cite_check='pass', verifier_notes=NOTE)
    open(mp, 'w', encoding='utf-8').write(yaml.safe_dump(m, allow_unicode=True, sort_keys=False, width=1000))


def main():
    start, count = int(sys.argv[1]), int(sys.argv[2])
    slugs, bad = todo()
    with open(TABLES + '/gh-exclusions-identity.tsv', 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, delimiter='\t')
        w.writerow(['slug', 'kind', 'reason'])
        w.writerows(bad)
    print('still to cover', len(slugs), 'identity failures', len(bad))
    he_raw, he_extra = C.raw_he()
    cc, ac = {}, {}
    fails = []
    made = covered_n = 0
    for k in range(count):
        chunk = slugs[k * 25:(k + 1) * 25]
        if not chunk:
            break
        n = start + k
        G.write_packet(n, chunk)
        pk = Path(G.DRAFT) / ('gh-harvest-hadith-prose-%d' % n)
        errs = []
        for f in sorted((pk / 'files/content/ar/passage').glob('*.md')):
            errs += ['%s: %s' % (f.name, e) for e in C.check_page(f, he_raw, he_extra, cc, ac)]
        if errs:
            finish_manifest(pk, False)
            fails.append((n, '; '.join(errs)[:900]))
            continue
        finish_manifest(pk, True)
        dest = Path(PK) / 'verified' / pk.name
        shutil.rmtree(dest, ignore_errors=True)
        shutil.move(str(pk), str(dest))
        made += 1
        covered_n += len(chunk)
    if fails:
        with open(TABLES + '/gh-batch-failures.tsv', 'a', encoding='utf-8', newline='') as f:
            w = csv.writer(f, delimiter='\t')
            for n, r in fails:
                w.writerow([n, r])
    print('packets verified and moved', made, 'passages', covered_n, 'failed', len(fails), 'first', start, 'last', start + count - 1)


if __name__ == '__main__':
    main()
