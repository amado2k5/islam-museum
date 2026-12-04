#!/usr/bin/env python3
"""peek.py <enc> <index>: print one card record from cards.jsonl."""
import json, sys
n = 0
for l in open("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/cards.jsonl", encoding="utf8"):
    c = json.loads(l)
    if c["enc"] == sys.argv[1]:
        n += 1
        if n == int(sys.argv[2]):
            print(json.dumps(c, ensure_ascii=False, indent=1)[:3000])
            break
