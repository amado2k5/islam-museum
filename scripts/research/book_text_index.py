#!/usr/bin/env python3
"""Page index of the books on the harvest drive (lane prose-gaps, book-mining step 1, 3 Dec 2026).

For every volume folder books/<cat>/<book-id>/<pdf stem>/ that the harvest register lists (and has not deleted), write one
gzipped JSON-lines file of its pages, OUTSIDE git:

  prose-gaps/claude/triage/booktext/<book-id>/<pdf stem>.jsonl.gz     one line per page: {"p": n, "src": ..., "t": text}
  prose-gaps/claude/triage/booktext/index.tsv                          one row per volume (pages kept, chars, source map)

The text of a page is the best of what is on the drive: the PDF text layer or the Apple Vision OCR (pages.json, made by
the library harvest with pdftotext/Vision), or the Vast OCR (ocr-vast/NNNN.txt), or book.txt's "===== [pN] =====" blocks.
A candidate is kept only when it reads as Arabic (Arabic letters at least 70% of letters, at least 40 of them, and common
function words present: a reversed or mojibake text layer fails this); the best-scoring candidate wins, the Vast OCR on a tie.
Cleaning is light (NFKC for presentation forms, bidi and control marks removed, spaces collapsed, lines without a letter
dropped); the words are the book's own, so quote_check can find a quote in them.

Each volume is also mapped to the museum's source record that cites it: a data/source/*.yaml that names "<book-id>/<stem>"
(the "harvest item" provenance lines; map `volume`), else the register's ingestion.graph_ids when the book has exactly one
source/ id (map `book`), else, for a book with no graph id, the one data/source record whose title equals the register title
(or one is the other's opening words, at least two words; map `title`: the work, not necessarily this edition; the order cites the PDF file and page, so the reader can tell).
Volumes with no source record are indexed but marked `none` (book_locate still finds mentions; the order builder skips them).

Run from the repository root (reads docs/library/harvest-register.yaml and data/source/ only):

  python3 scripts/research/book_text_index.py build [--books id,id] [--limit N] [--force]
        index the volumes (all register books by default); a volume whose inputs are older than its index file is skipped
  python3 scripts/research/book_text_index.py stats
        pages and characters per book, by text source
Memory: one volume in memory at a time.
"""
import argparse
import csv
import datetime
import gzip
import json
import os
import re
import sys
import unicodedata

import yaml

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
BOOKS = os.path.join(HARVEST, "books")
OUT = os.path.join(HARVEST, "prose-gaps", "claude", "triage", "booktext")
INDEX = os.path.join(OUT, "index.tsv")
HEAD = ["book", "category", "volume", "pages_total", "pages_kept", "chars", "src_counts", "source", "source_map", "built"]
SKIP_CATS = {"assabile", "web", "colocr"}
ARABIC = re.compile("[ء-ي]")
LETTER = re.compile(r"[^\W\d_]")
FUNC = {"في", "من", "على", "علي", "الى", "الي", "إلى", "عن", "ان", "أن", "إن", "التي", "الذي", "قال", "كان", "ثم", "لا", "ما", "هو", "و"}
BIDI = re.compile("[​-‏‪-‮⁦-⁩﻿­]")


def register():
    reg = yaml.load(open("docs/library/harvest-register.yaml", encoding="utf8"), Loader=yaml.CSafeLoader)
    return {b["id"]: b for b in reg["books"]}


def source_map(reg):
    """(book, stem) -> source id from data/source texts naming '<book>/<stem>'; book -> source id when the register gives exactly one."""
    vol, book, titles = {}, {}, {}
    pat = re.compile(r"(?:harvest item |books/)(?:[A-Za-z0-9_.-]+/)?([A-Za-z0-9_.-]+)/([^\s\"',;()]+)")
    for f in os.listdir("data/source"):
        if not f.endswith(".yaml"):
            continue
        t = open(os.path.join("data/source", f), encoding="utf8").read()
        for m in pat.finditer(t):
            vol.setdefault((m.group(1), m.group(2).rstrip("/.")), "source/" + f[:-5])
        m = re.search(r'^title: "?([^"\n]+)"?\s*$', t, re.M)
        if m and re.search("[ء-ي]", m.group(1)):
            titles.setdefault(tnorm(m.group(1)), set()).add("source/" + f[:-5])
    for bid, b in reg.items():
        ids = [g for g in ((b.get("ingestion") or {}).get("graph_ids") or []) if str(g).startswith("source/")]
        if len(ids) == 1:
            book[bid] = (ids[0], "book")
        elif not ids:
            rt = tnorm(re.sub(r"^\d+\s*-\s*|\s*\(\+\d+ more scans?\)", "", str(b.get("title") or "")))
            ts = set()
            for st, ids in titles.items():  # one title is the other's opening words (at least two words in common)
                short = st if len(st) <= len(rt) else rt
                if rt and len(short.split()) >= 2 and ((rt + " ").startswith(st + " ") or (st + " ").startswith(rt + " ")):
                    ts |= {i for i in ids if not re.match(r"source/(wikipedia|wikidata|wiki)", i)}
            if len(ts) == 1:  # one source record with exactly this title: the work, not necessarily this edition (flagged `title`)
                book[bid] = (next(iter(ts)), "title")
    return vol, book


def tnorm(s):
    s = re.sub("[ً-ٰٟـ]", "", s or "")
    for a, b in (("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ى", "ي"), ("ة", "ه")):
        s = s.replace(a, b)
    return re.sub(r"\s+", " ", re.sub(r"[^\w]+", " ", s)).strip()


def clean(t):
    t = unicodedata.normalize("NFKC", t or "")
    t = BIDI.sub("", t).replace("\r", "\n").replace("\t", " ")
    lines = [re.sub(r" {2,}", " ", l).strip() for l in t.split("\n")]
    return "\n".join(l for l in lines if LETTER.search(l))


def score(t):
    """0 when the text does not read as Arabic; else the count of Arabic letters, plus a bonus for function words."""
    ar = len(ARABIC.findall(t))
    let = len(LETTER.findall(t))
    if ar < 40 or ar < 0.7 * max(1, let):
        return 0
    toks = re.findall(r"[ء-ي]+", t)
    fw = sum(1 for w in toks if w in FUNC)
    if fw < max(2, 0.02 * len(toks)):
        return 0
    return ar * (1 + min(fw / max(1, len(toks)), 0.2))


def book_txt_pages(path):
    out, cur, buf = {}, None, []
    for line in open(path, encoding="utf8", errors="ignore"):
        m = re.match(r"^===== \[p(\d+)\] =====", line)
        if m:
            if cur is not None:
                out[cur] = "".join(buf)
            cur, buf = int(m.group(1)), []
        elif cur is not None:
            buf.append(line)
    if cur is not None:
        out[cur] = "".join(buf)
    return out


def volume(vdir):
    """{page: (src, cleaned text)} for the best candidate of each page."""
    cands = {}
    pj = os.path.join(vdir, "pages.json")
    if os.path.exists(pj):
        try:
            for p in json.load(open(pj, encoding="utf8")):
                cands.setdefault(int(p["page"]), []).append((p.get("source") or "layer", p.get("text") or ""))
        except (ValueError, KeyError, TypeError):
            pass
    elif os.path.exists(os.path.join(vdir, "book.txt")):
        for n, t in book_txt_pages(os.path.join(vdir, "book.txt")).items():
            cands.setdefault(n, []).append(("book.txt", t))
    od = os.path.join(vdir, "ocr-vast")
    if os.path.isdir(od):
        for f in os.listdir(od):
            m = re.match(r"^(\d+)\.txt$", f)
            if m:
                cands.setdefault(int(m.group(1)), []).append(("ocr-vast", open(os.path.join(od, f), encoding="utf8", errors="ignore").read()))
    pages = {}
    for n, cs in cands.items():
        best = None
        for src, t in cs:
            c = clean(t)
            s = score(c)
            if s and (best is None or s > best[0] or (s == best[0] and src == "ocr-vast")):
                best = (s, src, c)
        if best:
            pages[n] = (best[1], best[2])
    return len(cands), pages


def volumes(reg, only):
    for cat in sorted(os.listdir(BOOKS)):
        if cat in SKIP_CATS or not os.path.isdir(os.path.join(BOOKS, cat)):
            continue
        for bid in sorted(os.listdir(os.path.join(BOOKS, cat))):
            if only and bid not in only:
                continue
            b = reg.get(bid)
            if not b or b.get("completion") == "deleted":
                continue
            bdir = os.path.join(BOOKS, cat, bid)
            if not os.path.isdir(bdir):
                continue
            for stem in sorted(os.listdir(bdir)):
                vdir = os.path.join(bdir, stem)
                if os.path.isdir(vdir) and any(os.path.exists(os.path.join(vdir, x)) for x in ("pages.json", "ocr-vast", "book.txt")):
                    yield cat, bid, stem, vdir


def mtime(vdir):
    ts = [os.path.getmtime(os.path.join(vdir, x)) for x in ("pages.json", "book.txt", "ocr-vast") if os.path.exists(os.path.join(vdir, x))]
    return max(ts or [0])


def load_index():
    rows = {}
    if os.path.exists(INDEX):
        for r in csv.DictReader(open(INDEX, encoding="utf8"), delimiter="\t"):
            rows[(r["book"], r["volume"])] = r
    return rows


def build(only, limit, force):
    reg = register()
    vmap, bmap = source_map(reg)
    rows = load_index()
    done = 0
    for cat, bid, stem, vdir in volumes(reg, only):
        if limit and done >= limit:
            break
        of = os.path.join(OUT, bid, stem + ".jsonl.gz")
        src = vmap.get((bid, stem)) or ""
        how = "volume" if src else ""
        if not src and bid in bmap:
            src, how = bmap[bid]
        if not force and os.path.exists(of) and os.path.getmtime(of) >= mtime(vdir) and (bid, stem) in rows:
            rows[(bid, stem)].update(source=src or "", source_map=how or "none")
            continue
        total, pages = volume(vdir)
        os.makedirs(os.path.dirname(of), exist_ok=True)
        tmp = of + ".tmp"
        with gzip.open(tmp, "wt", encoding="utf8") as g:
            for n in sorted(pages):
                g.write(json.dumps({"p": n, "src": pages[n][0], "t": pages[n][1]}, ensure_ascii=False) + "\n")
        os.replace(tmp, of)
        cnt = {}
        for s, _ in pages.values():
            cnt[s] = cnt.get(s, 0) + 1
        rows[(bid, stem)] = {"book": bid, "category": cat, "volume": stem, "pages_total": total, "pages_kept": len(pages),
                             "chars": sum(len(t) for _, t in pages.values()), "src_counts": json.dumps(cnt, sort_keys=True),
                             "source": src or "", "source_map": how or "none", "built": datetime.date.today().isoformat()}
        done += 1
        print(f"{bid}/{stem}: {len(pages)}/{total} pages kept {cnt} source={src or 'none'}", flush=True)
    os.makedirs(OUT, exist_ok=True)
    with open(INDEX + ".tmp", "w", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=HEAD, delimiter="\t")
        w.writeheader()
        for k in sorted(rows):
            w.writerow({h: rows[k].get(h, "") for h in HEAD})
    os.replace(INDEX + ".tmp", INDEX)
    print(f"{done} volumes indexed; index {INDEX} has {len(rows)} volumes")


def stats():
    rows = load_index()
    books = {}
    for r in rows.values():
        b = books.setdefault(r["book"], [0, 0, 0, set()])
        b[0] += int(r["pages_total"] or 0)
        b[1] += int(r["pages_kept"] or 0)
        b[2] += int(r["chars"] or 0)
        b[3].add(r["source"] or "none")
    for k, b in sorted(books.items(), key=lambda x: -x[1][1]):
        print(f"{k}\t{b[1]}/{b[0]} pages\t{b[2] / 1e6:.1f} M chars\t{','.join(sorted(b[3]))}")
    print(f"{len(books)} books, {len(rows)} volumes, {sum(b[1] for b in books.values())} pages kept, "
          f"{sum(1 for b in books.values() if b[3] != {'none'})} books with a source record")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build")
    b.add_argument("--books", default="")
    b.add_argument("--limit", type=int, default=0)
    b.add_argument("--force", action="store_true")
    sub.add_parser("stats")
    a = ap.parse_args()
    if not os.path.isdir("data/source"):
        sys.exit("run from the repository root")
    if a.cmd == "build":
        build({x.strip() for x in a.books.split(",") if x.strip()}, a.limit, a.force)
    else:
        stats()
