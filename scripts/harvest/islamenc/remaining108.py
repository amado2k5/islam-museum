#!/usr/bin/env python3
"""remaining108.py: matched enc/108 cards not yet in any packet or draft file."""
import glob
import json
import re

H = '/Volumes/exmicroSD/islam-museum-harvest/'
done = set()
for f in glob.glob(H + 'sources/islamenc/drafts/*.json'):
    for k in json.load(open(f, encoding='utf8')):
        done.add(k.split('|')[0])
for m in glob.glob(H + 'packets/*/islamenc-*/manifest.yaml'):
    t = open(m, encoding='utf8').read()
    for c in re.findall(r'\b(\d{5})\b', t):
        done.add(c)
rows = [l.rstrip('\n').split('\t') for l in open(H + 'sources/islamenc/matches.tsv', encoding='utf8')][1:]
rem = [r for r in rows if r[2].startswith(('person/')) and r[0].split('/')[1] not in done]
print(len(rows), 'rows;', len(done), 'cards in packets/drafts;', len(rem), 'matched but not drafted')
for r in rem:
    print(r[0], r[1], r[2], r[3], r[4][:70])
