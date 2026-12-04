#!/usr/bin/env python3
"""finalize.py: classify the cards of enc-cards/113, 114, 115 still without a packet and write exclusions-extra2.tsv
(card, title, reason); then excl.py merges it. Run after the packets are built."""
import subprocess, sys, json
from pathlib import Path
ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc")
HERE = Path(__file__).parent
rows = ["card\ttitle\treason"]
R = {
 "113": "standalone da'wa leaflet (some addressed to Christians, Hindus or atheists, polemical register); its topics are covered by the enc-cards/115 and 114 pages; not drafted, held for the founder's ruling on da'wa material",
 "115": "apologetic or polemical subject (refutation of other beliefs, doubts, barriers to conversion), or a definition that could not be quoted within the 40-word limit: not drafted in this run",
 "114": "second card on a record that already carries a card section from a sibling card, or the record's own text has an ellipsis (check:packet refuses it), or the subject is held (enmity toward unbelievers, 22391); not drafted to avoid two sections under one heading",
}
for s in ("113", "114", "115"):
    out = subprocess.run([sys.executable, str(HERE / "uncov.py"), s], capture_output=True, text=True).stdout.splitlines()
    for l in out:
        cite, rest = l.split(" ", 1)
        title = rest.rsplit(" ", 1)[0]
        rows.append(f"{cite}\t{title}\t{R[s]}")
(ROOT / "exclusions-extra2.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
print(len(rows) - 1, "cards classified")
