#!/usr/bin/env python3
"""Restore the `state: done` and `date:` lines of prose-gaps claims in docs/library/enrichment/claims.yaml.

A merge of two branches that both append claims can drop the repeated trailing lines of an entry (seen three times on 2 December 2026).
Only entries whose id starts with c-YYYYMMDD-prose-gaps- are touched; the date comes from the id. Idempotent.
  python3 scripts/research/fix_claims.py [path]
"""
import re
import sys

p = sys.argv[1] if len(sys.argv) > 1 else "docs/library/enrichment/claims.yaml"
lines = open(p, encoding="utf8").read().split("\n")
out, i, fixed = [], 0, 0
starts = [k for k, l in enumerate(lines) if re.match(r"  - id: ", l)] + [len(lines)]
head = lines[:starts[0]] if starts[0] else []
out = list(head)
for a, b in zip(starts, starts[1:]):
    block = lines[a:b]
    m = re.match(r"  - id: (c-(\d{4})(\d{2})(\d{2})-prose-gaps-\S+)", block[0])
    if m:
        text = "\n".join(block)
        tail = [k for k in range(len(block) - 1, -1, -1) if block[k].strip()][0]
        add = []
        if not re.search(r"^    agent:", text, re.M):
            who = re.match(r"c-\d{8}-prose-gaps-(\w+)-([\w-]+)", m.group(1))
            add.append('    agent: "%s subagent (prose-gaps %s)"' % (who.group(1).capitalize(), who.group(2)) if who else '    agent: "prose-gaps subagent"')
        if not re.search(r"^    state:", text, re.M):
            add.append("    state: done")
        if not re.search(r"^    date:", text, re.M):
            add.append(f'    date: "{m.group(2)}-{m.group(3)}-{m.group(4)}"')
        if add:
            block = block[:tail + 1] + add + block[tail + 1:]
            fixed += 1
    out.extend(block)
open(p, "w", encoding="utf8").write("\n".join(out))
print("fixed", fixed, "claims")
