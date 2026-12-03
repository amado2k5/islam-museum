#!/usr/bin/env python3
"""Parse the saved islamenc.com card pages into plain records.

Usage: cards_parse.py <enc> [<enc> ...]   (for example enc/105 enc/104)
Writes <harvest>/sources/islamenc/parsed/<enc with slash replaced>.jsonl
Each record: enc, id, cite, title, sections [{label, kind, text}], refs.
Reads only the saved pages; no network.
"""
import html as H
import json
import re
import sys
from pathlib import Path

ROOT = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc")
PART = re.compile(r'<div class="relative" data-share-part="[^"]*" data-share-kind="([^"]*)" data-share-label="([^"]*)"')


def text_of(frag: str) -> str:
    frag = re.sub(r"<(script|style|svg)\b.*?</\1>", " ", frag, flags=re.S)
    frag = re.sub(r"<br\s*/?>|</p>|</li>|</div>", "\n", frag)
    frag = re.sub(r"<[^>]+>", " ", frag)
    frag = H.unescape(frag)
    lines = [re.sub(r"[ \t ]+", " ", l).strip() for l in frag.split("\n")]
    return "\n".join(l for l in lines if l)


def parse(path: Path, enc: str) -> dict:
    h = path.read_text(encoding="utf8")
    cid = re.search(r"card-(\d+)\.html", path.name).group(1)
    t = re.search(r"<h1[^>]*>(.*?)</h1>", h, re.S)
    title = text_of(t.group(1)) if t else ""
    ms = list(PART.finditer(h))
    secs = []
    for i, m in enumerate(ms):
        end = ms[i + 1].start() if i + 1 < len(ms) else len(h)
        chunk = h[m.end():end]
        # stop at the page footer area for the last section
        cut = re.search(r"</main>|<footer", chunk)
        if cut:
            chunk = chunk[:cut.start()]
        txt = re.sub(r"^>\s*", "", text_of(chunk))
        lab = H.unescape(m.group(2))
        if txt.startswith(lab):
            txt = txt[len(lab):].strip()
        for stop in ("\nالسابق", "العودة إلى القائمة", "\nنسخ الرابط"):
            k = txt.find(stop)
            if k != -1:
                txt = txt[:k].strip()
        secs.append({"label": lab, "kind": m.group(1), "text": txt})
    return {"enc": enc, "id": cid, "cite": f"{enc.split('/')[-1]}/{cid}", "title": title, "sections": secs}


def main() -> None:
    out = ROOT / "parsed"
    out.mkdir(exist_ok=True)
    for enc in sys.argv[1:]:
        d = ROOT / "raw" / "ar" / enc
        recs = [parse(p, enc) for p in sorted(d.glob("card-*.html"), key=lambda p: int(re.search(r"(\d+)", p.name).group(1)))]
        f = out / (enc.replace("/", "-") + ".jsonl")
        f.write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in recs) + "\n", encoding="utf8")
        print(enc, len(recs), f)


if __name__ == "__main__":
    main()
