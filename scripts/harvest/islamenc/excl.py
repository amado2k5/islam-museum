#!/usr/bin/env python3
"""excl.py: write exclusions-islamenc.tsv (card, title, reason) for cards held or skipped by decision."""
import json
from pathlib import Path
ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc")
rows = ["card\ttitle\treason"]
POL = {"109/10442": "يهودية", "109/10443": "شيوعية", "109/10466": "صهيونية", "109/10473": "ماسونية", "109/10475": "نصرانية"}
for k, t in POL.items():
    rows.append(f"{k}\t{t}\tpolemical card: skipped by Gemini decision decisions-20261203-004 item 1 (not drafted, not cited)")
for stem, pre in (("enc-102", ""), ("enc-cards-110", "110/")):
    for l in open(ROOT / "parsed" / f"{stem}.jsonl", encoding="utf8"):
        c = json.loads(l)
        cite = c["cite"] if not pre else pre + c["id"]
        rows.append(f"{cite}\t{c['title'][:70]}\tanonymous question-and-answer card, no named issuing scholar, council or institution: not imported as a fatwa (decision item 4)")
e101 = ROOT / "exclusions-101-ellipsis.tsv"
if e101.exists():
    rows += e101.read_text(encoding="utf8").splitlines()[1:]
um = ROOT / "unmatched-enc-101.tsv"
if um.exists():
    for l in um.read_text(encoding="utf8").splitlines()[1:]:
        f = l.split("\t")
        rows.append(f"{f[0]}\t{f[1]}\tno passage record matches the card's wording enough (best candidate {f[3] or 'none'}, score {f[4]}); listed in unmatched-enc-101.tsv, no passage record created")
rows.append("103/5380\tمسجد ذي الحليفة\tthe place page place/dhu-al-hulayfa already carries an islamenc section from an earlier packet; the mosque card adds no second section")
e2 = ROOT / "exclusions-extra2.tsv"
if e2.exists():
    rows += e2.read_text(encoding="utf8").splitlines()[1:]
extra = ROOT / "exclusions-extra.tsv"
if extra.exists():
    rows += extra.read_text(encoding="utf8").splitlines()[1:]
(ROOT / "exclusions-islamenc.tsv").write_text("\n".join(rows) + "\n", encoding="utf8")
print(len(rows) - 1, "exclusion rows")
