#!/usr/bin/env python3
"""Turn the Hadith Unlocked files in $HARVEST/raw/hadithunlocked/ into text the library tools can read.

  extract.py [--only ID,ID] [--group tafsir]

Each book goes to books/<cat>/<id>/hadithunlocked/, the layout the library uses (ocr_book.py), so make_work_order.py, locate_names.py,
dict_entry.py and verify_cites.py find it. <id> is the library's canon id where books.yaml has one (the same work as its PDF copies, as a second
edition); otherwise hu-<id>, under the category of its group. Per book:
  pages.json    one page per entry, in reading order: each chapter's introduction, then its items. page = 1..N in that order. Arabic text
                (English for the translation group, whose Arabic is the Qur'an and is never copied). The entry's own number opens each page,
                so a reader can find a hadith by its number; the page number is only the position in this copy.
  book.txt      the same pages with '===== [pN] =====' markers
  items.jsonl   every entry: chapter, section, number, both languages, chain, grades, narrators, Qur'an range (no verse text)
  ar.txt, en.txt the text in reading order, for search and reading
  epub.txt      the EPUB's XHTML text, when the EPUB is present
  meta.json     title, author, death year, pages count (verify_cites.py reads 'pages'), source URL, raw file and its SHA-256
Reads raw files only; nothing here is written back to raw/."""
import argparse, json, sys, zipfile
from html.parser import HTMLParser
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from common import HARVEST, sha256

ap = argparse.ArgumentParser()
ap.add_argument("--only"); ap.add_argument("--group")
args = ap.parse_args()

RAW = HARVEST / "raw/hadithunlocked"
BOOKS = HARVEST / "books"
ITEM = "hadithunlocked"
cfg = yaml.safe_load((Path(__file__).parent / "books.yaml").read_text())
books = cfg["books"]
if args.only: books = [b for b in books if b["id"] in set(args.only.split(","))]
if args.group: books = [b for b in books if b["group"] == args.group]

LIB_CAT = {b["id"]: b["cat"] for b in yaml.safe_load((Path(__file__).parent.parent / "library/books.yaml").read_text())["books"]}
GROUP_CAT = {"hadith": "hadith", "sira": "seerah", "history": "tareekh", "tafsir": "tafsir", "translation": "quran-sciences"}


def home(b):
    """books/<cat>/<id>/hadithunlocked/: the canon id where the book has one, otherwise hu-<id> under its group's category."""
    if b.get("canon"):
        assert b["canon"] in LIB_CAT, f"canon id {b['canon']} is not in library/books.yaml"
        return BOOKS / LIB_CAT[b["canon"]] / b["canon"] / ITEM
    return BOOKS / GROUP_CAT[b["group"]] / f"hu-{b['id']}" / ITEM


def tr(obj, lang):
    """The text of a {en, ar} field, or None."""
    return (obj or {}).get(lang) if isinstance(obj, dict) else None


def walk_items(chapter):
    """(section title, item) for each item of a chapter: its own items first, then its sections, in reading order."""
    for it in chapter.get("items", []): yield "", it
    for sec in chapter.get("sections", []):
        for it in sec.get("items", []): yield tr(sec.get("title"), "en") or "", it


def item_row(chapter, section, it):
    row = {"chapter": chapter.get("number"), "chapter_en": tr(chapter.get("title"), "en"), "chapter_ar": tr(chapter.get("title"), "ar"),
           "section": section, "number": it.get("number"), "id": it.get("id"), "path": it.get("path"),
           "text_ar": tr(it.get("text"), "ar"), "text_en": tr(it.get("text"), "en")}
    if it.get("chain"):
        row["chain_ar"], row["chain_en"] = tr(it["chain"], "ar"), tr(it["chain"], "en")
    grades = (it.get("metadata") or {}).get("grades")
    if grades:
        row["grades"] = [{"grade": g.get("grade"), "grade_en": g.get("grade_en"), "grader": g.get("grader"), "grader_en": g.get("grader_en"),
                          "primary": g.get("primary", False)} for g in grades]
    narrators = (it.get("metadata") or {}).get("narrators")
    if narrators:
        row["narrators"] = [{"ordinal": n.get("ordinal"), "name": n.get("name"), "name_en": n.get("name_ala_lc"),
                             "reliability": n.get("reliability"), "formula": n.get("formula")} for n in narrators]
    if it.get("quran"):
        row["quran_range"] = it["quran"].get("range")  # a reference only; the verse text is not copied
    return row


class _Text(HTMLParser):
    BLOCK = {"p", "div", "br", "h1", "h2", "h3", "h4", "h5", "h6", "li", "tr"}
    HIDDEN = {"style", "script"}

    def __init__(self):
        super().__init__(); self.parts = []; self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in self.HIDDEN: self.hidden += 1
        if tag in self.BLOCK: self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in self.HIDDEN: self.hidden -= 1

    def handle_data(self, data):
        if not self.hidden: self.parts.append(data)


def epub_text(path: Path) -> str:
    chunks = []
    with zipfile.ZipFile(path) as z:
        for name in sorted(n for n in z.namelist() if n.lower().endswith((".xhtml", ".html", ".htm"))):
            parser = _Text(); parser.feed(z.read(name).decode("utf-8", errors="replace"))
            lines = [" ".join(line.split()) for line in "".join(parser.parts).splitlines()]
            chunks.append("\n".join(line for line in lines if line))
    return "\n\n".join(chunks) + "\n"


for b in books:
    raw = RAW / b["group"] / f"{b['id']}.json"
    if not raw.exists(): print(f"== {b['group']}/{b['id']}: no raw JSON yet, skipped"); continue
    print(f"== {b['group']}/{b['id']}", flush=True)
    data = json.loads(raw.read_text(encoding="utf-8"))
    dest = home(b); dest.mkdir(parents=True, exist_ok=True)
    lang = "en" if b["group"] == "translation" else "ar"

    rows, units, ar_lines, en_lines = [], [], [], []
    for intro in data.get("introductions", []):
        rows.append({"kind": "introduction", "number": intro.get("number"), "title_en": tr(intro.get("title"), "en"),
                     "text_ar": tr(intro.get("intro"), "ar"), "text_en": tr(intro.get("intro"), "en")})
        units.append((intro.get("number"), tr(intro.get("intro"), lang)))
    for ch in data.get("chapters", []):
        heading_ar, heading_en = tr(ch.get("title"), "ar"), tr(ch.get("title"), "en")
        if ch.get("intro"):
            rows.append({"kind": "chapter_intro", "chapter": ch.get("number"), "chapter_en": heading_en, "chapter_ar": heading_ar,
                         "text_ar": tr(ch["intro"], "ar"), "text_en": tr(ch["intro"], "en")})
            units.append((ch.get("number"), tr(ch["intro"], lang)))
        ar_lines.append(f"# {ch.get('number')} {heading_ar or ''}".rstrip()); en_lines.append(f"# {ch.get('number')} {heading_en or ''}".rstrip())
        for section, it in walk_items(ch):
            row = item_row(ch, section, it); rows.append(row)
            units.append((row["number"], row["text_en"] if lang == "en" else row["text_ar"]))
            label = f"[{row['number']}]" if row["number"] not in (None, "") else ""
            if row["text_ar"]: ar_lines.append(f"{label} {row['text_ar']}".strip())
            if row["text_en"]: en_lines.append(f"{label} {row['text_en']}".strip())

    pages = []
    for number, text in units:
        body = (text or "").strip()
        if body: pages.append({"page": len(pages) + 1, "number": number, "text": body, "source": "layer"})
    (dest / "items.jsonl").write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")
    (dest / "pages.json").write_text(json.dumps(pages, ensure_ascii=False), encoding="utf-8")
    (dest / "book.txt").write_text("\n".join(f"\n\n===== [p{p['page']}] =====\n[{p['number']}] {p['text']}" for p in pages), encoding="utf-8")
    (dest / "ar.txt").write_text("\n\n".join(ar_lines) + "\n", encoding="utf-8")
    (dest / "en.txt").write_text("\n\n".join(en_lines) + "\n", encoding="utf-8")
    epub = RAW / b["group"] / f"{b['id']}.epub"
    if epub.exists(): (dest / "epub.txt").write_text(epub_text(epub), encoding="utf-8")
    book = data.get("book", {})
    meta = {"group": b["group"], "id": b["id"], "canon": b.get("canon"), "format": data.get("format"), "type": book.get("type"),
            "language": book.get("language"), "text_used": lang, "title": book.get("title"), "author": book.get("author"),
            "death": book.get("death"), "url": book.get("url"), "pages": len(pages), "ocr_pages": 0,
            "chars": sum(len(p["text"]) for p in pages),
            "items": sum(1 for r in rows if r.get("kind") is None), "introductions": sum(1 for r in rows if r.get("kind") == "introduction"),
            "raw": str(raw.relative_to(HARVEST)), "raw_sha256": sha256(raw),
            "source_kind": "site JSON: no page images; a page is one entry, numbered by position",
            "licence_note": "Hadith Unlocked terms of service; see sources.yaml hadith-unlocked"}
    (dest / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"  {meta['items']} items, {len(pages)} pages -> {dest.relative_to(HARVEST)}", flush=True)
