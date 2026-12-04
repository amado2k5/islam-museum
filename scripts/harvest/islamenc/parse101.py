#!/usr/bin/env python3
"""parse101.py: parse enc/101 hadith card pages into parsed/enc-101-full.jsonl:
cite, title, topics (classification paths), matn (text inside the guillemets), source_line, grading."""
import html as H
import json
import re
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from cards_parse import text_of, ROOT

out = []
d = ROOT / "raw" / "ar" / "enc" / "101"
for p in sorted(d.glob("card-*.html"), key=lambda p: int(re.search(r"(\d+)", p.name).group(1))):
    h = p.read_text(encoding="utf8")
    cid = re.search(r"card-(\d+)", p.name).group(1)
    t = re.search(r"<h1[^>]*>(.*?)</h1>", h, re.S)
    title = text_of(t.group(1)) if t else ""
    topics = []
    segs = h.split('class="card-prop-path"')[1:]
    for seg in segs:
        seg = seg.split("</dd>")[0]
        seg = seg.split('class="card-prop-path"')[0]
        names = [text_of(x) for x in re.findall(r"<a [^>]*>(.*?)</a>", seg, re.S)]
        if names:
            topics.append(" › ".join(names))
    topics = list(dict.fromkeys(topics))
    i = h.find("</dl>")
    body = text_of(h[i:i + 120000]) if i != -1 else ""
    mm = re.findall(r"«(.*?)»", body, re.S)
    matn = " ".join(x.strip() for x in mm[:3])
    src = next((l for l in body.split("\n") if re.match(r"^(رواه|أخرجه|متفق|رواه البخاري|رواه مسلم)", l.strip())), "")
    gr = next((l for l in body.split("\n") if re.match(r"^حديث (صحيح|حسن|ضعيف)", l.strip())), "")
    out.append({"cite": f"101/{cid}", "id": cid, "title": title, "topics": topics, "matn": matn, "source_line": src.strip(), "grading": gr.strip()})
(ROOT / "parsed" / "enc-101-full.jsonl").write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in out) + "\n", encoding="utf8")
print(len(out), "cards;", sum(1 for r in out if r["matn"]), "with matn;", sum(1 for r in out if r["topics"]), "with topics")
