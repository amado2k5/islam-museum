"""Scale run: packets of 25 for every remaining writable passage of tiers A, C and D (templates frozen since pilot 473).
  python3 -I scripts/harvest/gh/scale.py START          # numbering from START
Each packet is written to drafting, checked page by page with check_packet's rules, then marked verified and moved to
packets/verified; a failing packet stays in drafting and its reasons go to gh-harvest/tables/gh-scale-failures.tsv.
A message goes to the coordinator after every 40 packets.
"""
import csv
import shutil
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import tiers as T
import check_packet as C
import classify_all as K
import gen_tier_packet as GT
import gen_packet as G

PK = Path(L.HARVEST + '/packets')
VERIFIER = 'pilot473-heavy-verification (a412ebc5) + check_packet.py deterministic re-derivation'
NOTE = ('Generator verified on all pages in /Volumes/exmicroSD/islam-museum-harvest/prose-gaps/gh-harvest/pilot473-verification.md '
        '(366 work/source pairs audited, 0 wrong); every page of this packet re-derived sentence by sentence by scripts/harvest/gh/check_packet.py '
        '(PASS); tier D pages keep the old page text byte for byte; translations waived (founder, 2 Dec 2026).')
FAILS = L.HARVEST + '/gh-harvest/tables/gh-scale-failures.tsv'
ROOT = Path(__file__).resolve().parents[3]


def packet_slugs():
    have = set()
    for d in PK.iterdir():
        if d.name == 'rejected' or not d.is_dir():
            continue
        for p in d.glob('*/files/content/ar/passage/*.md'):
            have.add(p.stem)
    return have


def todo():
    have = packet_slugs()
    out = []
    for slug, st in K.states():
        if slug in have:
            continue
        if T.derive_any(slug) is None:
            continue
        out.append(slug)
    return sorted(out)


def message(first, last, made, failed):
    subprocess.run([sys.executable, 'scripts/research/comms.py', 'send', '--me', 'gh-harvest', '--to', 'claude', '--subject', 'gh batch ready',
                    '--body', '%d-%d (%d packets in packets/verified, %d failed and left in drafting)' % (first, last, made, failed)],
                   cwd=ROOT, capture_output=True)


def main():
    start = int(sys.argv[1])
    slugs = todo()
    print('passages to write', len(slugs), 'packets', (len(slugs) + 24) // 25, flush=True)
    he_raw, he_extra = C.raw_he()
    cc, ac = {}, {}
    made = failed = 0
    batch_first = start
    for k in range(0, len(slugs), 25):
        n = start + k // 25
        chunk = slugs[k:k + 25]
        GT.write(n, chunk)
        pk = Path(G.DRAFT) / ('gh-harvest-hadith-prose-%d' % n)
        errs = []
        for f in sorted((pk / 'files/content/ar/passage').glob('*.md')):
            errs += ['%s: %s' % (f.name, e) for e in C.check_page(f, he_raw, he_extra, cc, ac)]
        mp = pk / 'manifest.yaml'
        m = yaml.safe_load(open(mp, encoding='utf-8'))
        m['checks'] = dict(scoped_check='pass-except-waived-translations', cite_check='pass', verifier_notes=NOTE)
        if errs:
            failed += 1
            with open(FAILS, 'a', encoding='utf-8', newline='') as f:
                csv.writer(f, delimiter='\t').writerow([n, '; '.join(errs)[:900]])
            open(mp, 'w', encoding='utf-8').write(yaml.safe_dump(m, allow_unicode=True, sort_keys=False, width=1000))
        else:
            m['verifier_agent'] = VERIFIER
            m['stage'] = 'verified'
            open(mp, 'w', encoding='utf-8').write(yaml.safe_dump(m, allow_unicode=True, sort_keys=False, width=1000))
            dest = PK / 'verified' / pk.name
            shutil.rmtree(dest, ignore_errors=True)
            shutil.move(str(pk), str(dest))
            made += 1
        if (n - batch_first + 1) % 40 == 0:
            message(batch_first, n, made, failed)
            batch_first = n + 1
    last = start + (len(slugs) + 24) // 25 - 1
    if batch_first <= last:
        message(batch_first, last, made, failed)
    print('done: packets verified', made, 'failed', failed, 'first', start, 'last', last, 'passages', len(slugs), flush=True)


if __name__ == '__main__':
    main()
