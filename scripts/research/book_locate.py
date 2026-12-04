#!/usr/bin/env python3
"""Find museum records named in the pages of the indexed books (lane prose-gaps, book-mining step 2, 3 Dec 2026).

Reads the page index of book_text_index.py (prose-gaps/claude/triage/booktext/) and the Arabic names of the museum's
records (label.ar and every Arabic-script names[].value of data/<class>/*.yaml, any class listed in CLASSES), and writes
one row per (record, volume, page) where a name occurs:

  prose-gaps/claude/triage/book-locate.tsv
     record, class, ar_state (empty|thin|full), ar_bytes, book, volume, page, source, source_map, mentions, free_mentions, headword (the name, without و/ف, opens a line),
     name, name_words, shared_by, name_df, confidence, context

Matching. Both sides are normalised the same way (diacritics, tatweel and Qur'anic marks dropped; alef, ya, ta marbuta,
hamza seats, Persian ya and kaf unified; "ابن" read as "بن"; "أبي"/"أبا" read as "أبو"; a leading و/ف and the
prepositions بال/كال/فال/لل before the article are allowed on the first word). The longest name wins at each position, so
"أبو الزناد" inside "عبد الرحمن بن أبي الزناد" is not counted. A name is used only when it is distinctive: at least two
words or six letters, not on the short stop list, and found on at most --max-df pages of all indexed books (a name on more
pages is a common word or a figure far too frequent to mine this way). One-word names are not used (--single turns them on,
6+ letters and under --max-df1 pages). A person's two-word name that is only a kunya, a title or a bare given name ("أبو
داود", "عبد العزيز", "الحافظ ...", "عماد الدين") is not used, nor a two-word work title of the "كتاب الصلاة" kind, nor a person's name made only of common given names
("محمد بن محمد بن محمد", "يوسف بن عمر"),
A mention right after "بن"/"بنت" is part of a son's nasab, and a place or thing named before "الدين" or after "أبو"/"أم" is part
of a person's name: neither is free. Bibliography, imprint, index and contents pages (8+ publishing words, or a quarter of the
words are numbers) are not read. A record whose Arabic label carries a qualifier in brackets ("معركة نهاوند (1730)") is never
strong: the bare name names another thing too. nor any name holding a blessing formula. A mention right after a citation or
narration cue (رواه، أخرجه، حدثنا، عن، قال، في ...) is counted but is not "free": a book that only cites a man is not
writing about him.

Confidence (the order builder sends only strong and good rows unless told otherwise; every row that is not strong also
gets an identity order):
  strong     the name belongs to one record only, the page names it freely twice or opens a line with it; for a person
             also: the book is biographical (BIO_CATS), the name has 3+ words and is named freely three times or opens a
             line; a work, a building or an object is never strong (a title is mostly a citation or a chapter heading;
             "دار العلم", "جامع البيان" are phrases or other things as often as the building)
  good       one record only, named freely twice or opening a line, but not strong (a person outside a biographical
             book, a two-word person's name, a work title in running text) (identity order required)
  ambiguous  2 or 3 records share the name (identity order required, one per record)
  single     a one-word name, only with --single (identity order required)
  mention    a name shared by 4+ records: listed, not sent (a single passing mention is only counted, not listed)

  python3 scripts/research/book_locate.py run [--books id,id] [--targets empty,thin] [--max-df 1500] [--max-df1 300]
  python3 scripts/research/book_locate.py stats          counts per class, per book and per confidence of the last run
Run from the repository root. Reads data/ and content/ only; writes only on the harvest drive. Memory: the name table
(about 60k names) plus one volume at a time and the hit list.
"""
import argparse
import collections
import csv
import glob
import gzip
import json
import os
import re
import sys

import yaml

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
TRIAGE = os.path.join(HARVEST, "prose-gaps", "claude", "triage")
BOOKTEXT = os.path.join(TRIAGE, "booktext")
OUT = os.path.join(TRIAGE, "book-locate.tsv")
CLASSES = ["person", "building", "event", "concept", "work", "place", "group", "object", "polity", "practice", "invention",
           "journey", "job", "period", "language", "sport"]
HEAD = ["record", "class", "ar_state", "ar_bytes", "book", "volume", "page", "source", "source_map", "mentions", "free_mentions", "headword", "name",
        "name_words", "shared_by", "name_df", "confidence", "context"]
THIN = 1500
EMPTY = 200
MARKS = re.compile("[ؐ-ًؚ-ٰٟۖ-ۭـ]")
TOK = re.compile(r"(?:\w|[ؐ-ًؚ-ٰٟۖ-ۭـ])+")
UNIFY = str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ة": "ه", "ؤ": "و", "ئ": "ي", "ی": "ي", "ک": "ك", "ۀ": "ه"})
URDU = re.compile("[ٹڈڑںےھہۓۃ]")
STOP = {"رحمه الله", "رضي الله عنه", "صلي الله عليه", "عليه السلام", "رضي الله عنهم", "ابن عباس", "ابن عمر", "ابن مسعود", "الله", "رسول الله", "النبي", "الاسلام", "المسلمين", "المسلمون", "القران", "الصلاه", "الزكاه", "الصيام", "الحج", "الجنه",
        "النار", "الايمان", "الكفر", "الشرك", "العلم", "العلماء", "الدين", "الدنيا", "الاخره", "التوحيد", "السنه", "الحديث", "الفقه",
        "التفسير", "الشيخ", "الامام", "الخليفه", "السلطان", "الملك", "الامير", "الوزير", "القاضي", "المسجد", "المدينه", "الكتاب",
        "الباب", "الفصل", "المقدمه", "الخاتمه", "الجزء", "المجلد", "الصفحه", "الطبعه", "التحقيق", "المحقق", "الناشر", "الصحابه",
        "التابعين", "الرحمن", "الرحيم", "سبحانه", "تعالي", "عبد الله", "عبد الرحمن", "بن عبد الله", "ابو بكر", "ابو عبد الله",
        "رضي الله", "صلي الله", "عليه وسلم", "الحمد لله", "بسم الله", "الجهاد", "الشريعه", "الطهاره", "البيع", "النكاح", "الطلاق"}
_cache = {}


def canon(w):
    """One token in the matching form (see the module text)."""
    c = _cache.get(w)
    if c is None:
        c = MARKS.sub("", w).translate(UNIFY).lower()
        if c == "ابن":
            c = "بن"
        elif c in ("ابي", "ابا"):
            c = "ابو"
        if len(_cache) < 2_000_000:
            _cache[w] = c
    return c


def first_variants(c):
    """Forms a first name-word may take in running text: as is, without a leading و/ف, and with بال/كال/فال/لل -> ال."""
    out = [c]
    if len(c) > 3 and c[0] in "وف":
        out.append(c[1:])
    for p in ("وبال", "فبال", "وال", "فال", "بال", "كال", "وكال"):
        if c.startswith(p) and len(c) > len(p) + 2:
            out.append("ال" + c[len(p):])
    for p in ("ولل", "فلل", "لل"):
        if c.startswith(p) and len(c) > len(p) + 2:
            out.append("ال" + c[len(p):])
    return out


def tokens(text):
    return [canon(w) for w in TOK.findall(text)]


def name_key(s):
    return tuple(t for t in tokens(s) if t)


# ------------------------------------------------------------------ records
def ar_bytes(cls, slug):
    p = f"content/ar/{cls}/{slug}.md"
    if not os.path.exists(p):
        return 0
    t = open(p, encoding="utf8").read()
    m = re.match(r"^---\n.*?\n---\n?(.*)$", t, re.S)
    return len((m.group(1) if m else t).strip().encode("utf8"))


def load_records(classes):
    """{record id: {class, names:[str], ar_bytes, label_en}}"""
    recs = {}
    for cls in classes:
        for f in glob.glob(f"data/{cls}/*.yaml"):
            try:
                d = yaml.load(open(f, encoding="utf8"), Loader=yaml.CSafeLoader) or {}
            except yaml.YAMLError:
                continue
            slug = os.path.basename(f)[:-5]
            lab = d.get("label") or {}
            names = []
            if isinstance(lab, dict) and isinstance(lab.get("ar"), str):
                names.append(lab["ar"])
            for n in d.get("names") or []:
                v = n.get("value") if isinstance(n, dict) else None
                if isinstance(v, str) and (not isinstance(n, dict) or n.get("lang") in (None, "ar")):
                    names.append(v)
            keep = []
            for n in names:
                n = re.sub(r"[⁦-⁩]", "", n)
                n = re.sub(r"\(.*?\)|\[.*?\]", " ", n)  # a bracketed place or date is not part of the name as books print it
                for part in re.split(r"[،,؛;/|]| — | - ", n):
                    part = part.strip()
                    if re.search("[ء-ي]", part) and not re.search("[A-Za-z]", part) and not URDU.search(part):
                        keep.append(part)
            if keep:
                qual = isinstance(lab, dict) and bool(re.search(r"\(.*?\)", str(lab.get("ar") or "")))
                recs[f"{cls}/{slug}"] = {"class": cls, "names": sorted(set(keep)), "ar_bytes": ar_bytes(cls, slug), "qualified": qual,
                                         "label_en": (lab.get("en") if isinstance(lab, dict) else "") or ""}
    return recs


PARTICLE = {"بن", "ابو", "عبد", "ال", "الله", "بنت", "ام", "الرحمن"}
TITLE = {"ابو", "ام", "بن", "بنت", "عبد", "الامام", "الشيخ", "الحافظ", "القاضي", "السيد", "الملك", "السلطان", "الامير", "الفقيه", "العلامه"}
FORMULA = {"رحمه", "رحمها", "رضي", "صلي", "عليه", "عليها", "السلام", "تعالي", "سبحانه"}
CUE = {"رواه", "ورواه", "اخرجه", "واخرجه", "خرجه", "اخرج", "حدثنا", "اخبرنا", "حدثني", "اخبرني", "ثنا", "انا", "نا", "عن", "وعن",
       "سمعت", "قال", "وقال", "ذكره", "وذكره", "اورده", "صححه", "وصححه", "حسنه", "وحسنه", "ضعفه", "وضعفه", "في", "انظر", "وانظر", "راجع"}
_stopk = set()
COMMON_GIVEN = {"محمد", "احمد", "علي", "عمر", "عثمان", "حسن", "الحسن", "حسين", "الحسين", "ابراهيم", "اسماعيل", "يوسف", "موسي", "عيسي",
                "سليمان", "داود", "يحيي", "خالد", "سعيد", "سعد", "زيد", "عمرو", "عبيد", "جعفر", "الحارث", "مالك", "عامر", "عبد",
                "الله", "الرحمن", "العزيز", "يعقوب", "اسحاق", "محمود", "مصطفي", "طاهر", "صالح", "قاسم", "القاسم", "حمزه", "عباس", "العباس"}
BIO_CATS = {"tabaqat", "rijal", "sahaba", "sahabiyat", "seerah", "tareekh", "history", "shamail", "ali-ibn-abi-talib"}
FUNCW = {"من", "او", "لا", "في", "الي", "عن", "ما", "ثم", "قد", "لم", "ان", "هو", "هي", "كان", "قال", "اذا", "وهو", "التي", "الذي"}
GENERIC_WORK = {"كتاب", "رساله", "باب", "فصل", "جزء", "مسند", "سنن", "شرح"}


def usable(cls, k, single):
    """Is name key k distinctive enough for a record of class cls (see the module text)."""
    if len(k) == 1:
        return single and len(k[0]) >= 6
    if not _stopk:
        _stopk.update(" ".join(name_key(x)) for x in STOP)
    if k[0] in FUNCW or k[-1] in FUNCW or (len(k) == 2 and any(t in FUNCW for t in k)):
        return False  # "من الأنصار", "أو لا": a phrase, not a name
    if " ".join(k) in _stopk or all(t in PARTICLE for t in k) or any(t in FORMULA for t in k):
        return False
    if cls == "person" and all(t in COMMON_GIVEN or t in PARTICLE for t in k):
        return False  # "محمد بن محمد بن محمد", "يوسف بن عمر": common given names only, hundreds of men
    if cls == "person" and len(k) == 2 and (k[0] in TITLE or k[1] in PARTICLE or k[1] == "الدين"):
        return False  # a kunya, a bare given name or a title alone ("ابو داود", "عبد العزيز", "الحافظ ...") names too many men
    if cls == "work" and len(k) == 2 and k[0] in GENERIC_WORK:
        return False  # "كتاب الصلاة", "باب الزكاة": a chapter heading of every fiqh or hadith book, not the work
    return True


def name_table(recs, single=False):
    """name key -> set of record ids, for distinctive names only."""
    tab = collections.defaultdict(set)
    for rid, r in recs.items():
        for n in r["names"]:
            k = name_key(n)
            if k and usable(r["class"], k, single):
                tab[k].add(rid)
    return tab


# ------------------------------------------------------------------ pages
def index_rows(books):
    p = os.path.join(BOOKTEXT, "index.tsv")
    if not os.path.exists(p):
        sys.exit("no page index: run book_text_index.py build first")
    return [r for r in csv.DictReader(open(p, encoding="utf8"), delimiter="\t") if not books or r["book"] in books]


def pages_of(book, vol):
    f = os.path.join(BOOKTEXT, book, vol + ".jsonl.gz")
    if not os.path.exists(f):
        return
    with gzip.open(f, "rt", encoding="utf8") as g:
        for line in g:
            yield json.loads(line)


_starts = {}


def variants(t):
    r = _starts.get(t)
    if r is None:
        r = tuple(first_variants(t))
        if len(_starts) < 3_000_000:
            _starts[t] = r
    return r


def starts_of(t, nxt, first):
    """Name keys that may start at a token t followed by nxt; `first` is keyed by the first two words ((word, "") for a
    one-word name), so a common first word ("بن", "أبو") does not walk thousands of names."""
    out = []
    for v in variants(t):
        out.extend(first.get((v, nxt), ()))
        out.extend(first.get((v, ""), ()))
    return out


def scan(toks, first):
    """Greedy longest match: [(start, length, key)]."""
    out, i, n = [], 0, len(toks)
    while i < n:
        best = None
        t = toks[i]
        if t:
            for k in starts_of(t, toks[i + 1] if i + 1 < n else "", first):
                L = len(k)
                if L > 1 and tuple(toks[i + 1:i + L]) != k[1:]:
                    continue
                if best is None or L > len(best):
                    best = k
        if best:
            out.append((i, len(best), best))
            i += len(best)
        else:
            i += 1
    return out


NASAB = {"بن", "بنت"}


def recs_cls(rids):
    return "person" if any(r.startswith("person/") for r in rids) else "other"


def bound(toks, s, n, cls):
    """The match is part of a longer personal name: after "بن"/"بنت" (a father's or grandfather's name), or, for a place or
    a thing, before "الدين" ("الشيخ بدر الدين") or after "ابو"/"ام" ("أبو نهاوند")."""
    prev = toks[s - 1] if s > 0 else ""
    nxt = toks[s + n] if s + n < len(toks) else ""
    if prev in NASAB:
        return True
    return cls != "person" and (nxt == "الدين" or prev in ("ابو", "ام"))


def skip_page(toks):
    """Bibliography, imprint, index and contents pages: many publishing words or mostly numbers."""
    if not toks:
        return True
    pub = sum(1 for t in toks if t in ("الطبعه", "طبعه", "دار", "الناشر", "تحقيق", "بيروت", "القاهره", "ط"))
    num = sum(1 for t in toks if t.isdigit())
    return pub >= 8 or num > 0.25 * len(toks)


def line_starts(text):
    """Token indexes that open a line (the first token, or the second after a number or a one-letter marker)."""
    pos, k = set(), 0
    for line in text.split("\n"):
        ts = TOK.findall(line)
        if ts:
            pos.add(k)
            if len(ts) > 1 and (ts[0].isdigit() or len(ts[0]) == 1):
                pos.add(k + 1)
        k += len(ts)
    return pos


def context(text, start, length, width=10):
    spans = [m.span() for m in TOK.finditer(text)]
    a = spans[max(0, start - width)][0]
    b = spans[min(len(spans) - 1, start + length - 1 + width)][1]
    return re.sub(r"\s+", " ", text[a:b]).strip()


def confidence(rec, key, shared, subst, head, category):
    """subst: mentions not introduced by a citation or narration cue; head: the name opens a line."""
    if not (subst >= 2 or head):
        return "mention"
    if shared > 1:
        return "ambiguous" if shared <= 3 else "mention"
    if len(key) == 1:
        return "single"
    cls = rec["class"]
    if cls == "person":  # outside biographical books a man is mostly a narrator or an authority cited, not the subject
        return "strong" if category in BIO_CATS and len(key) >= 3 and (subst >= 3 or head) else "good"
    if cls == "work":  # a title is mostly a citation (often a footnote opening "(1) السنن الكبرى"); "كتاب الصلاة" is a fiqh chapter
        return "good"
    if rec.get("qualified"):  # "معركة نهاوند (1730)": the label needed a qualifier, so the bare name names another thing too
        return "good"
    if cls in ("building", "object") or (cls == "place" and any(t in TITLE for t in key)):  # "دار العلم", "جامع البيان", "خاتم النبي": often a phrase or another thing of that name
        return "good"
    return "strong"


def run(books, targets, max_df, max_df1, single):
    recs = load_records(CLASSES)
    tab = name_table(recs, single)
    first = collections.defaultdict(list)
    for k in tab:
        first[(k[0], k[1] if len(k) > 1 else "")].append(k)
    print(f"{len(recs)} records with an Arabic name, {len(tab)} distinctive names", flush=True)

    def state(rid):
        b = recs[rid]["ar_bytes"]
        return "empty" if b < EMPTY else "thin" if b < THIN else "full"

    df = collections.Counter()
    passing = collections.Counter()
    hits = []  # (rid, key, book, vol, page, mentions, head, context, source, source_map)
    rows = index_rows(books)
    for vi, r in enumerate(rows):
        for pg in pages_of(r["book"], r["volume"]):
            text = pg["t"]
            toks = tokens(text)
            if skip_page(toks):
                continue
            found = scan(toks, first)
            if not found:
                continue
            per = {}
            for s, L, k in found:
                per.setdefault(k, []).append(s)
            heads = None
            for k, starts in per.items():
                df[k] += 1
                rids = [x for x in tab[k] if state(x) in targets]
                if not rids:
                    continue
                if heads is None:
                    heads = line_starts(text)
                free = [s for s in starts if not (s > 0 and toks[s - 1] in CUE) and not bound(toks, s, len(k), recs_cls(rids))]
                head = any(s in heads and toks[s] == k[0] for s in free)  # "وأبو بكر ..." at a line start continues a list
                if not (len(free) >= 2 or head):
                    passing[k] += len(rids)  # a single passing mention: counted, not kept (memory)
                    continue
                ctx = context(text, (free or starts)[0], len(k))
                for rid in rids:
                    hits.append((rid, k, r["book"], r["volume"], pg["p"], len(starts), len(free), head, ctx, r["source"], r["source_map"]))
        if vi % 20 == 0:
            print(f"  {vi + 1}/{len(rows)} volumes, {len(hits)} hits", flush=True)
    kept = collections.Counter()
    cats = {r["book"]: r["category"] for r in rows}
    with open(OUT + ".tmp", "w", encoding="utf8") as f:
        w = csv.writer(f, delimiter="\t", lineterminator="\n")
        w.writerow(HEAD)
        for rid, k, book, vol, page, m, subst, head, ctx, src, smap in hits:
            lim = max_df1 if len(k) == 1 else max_df
            if df[k] > lim:
                kept["dropped: name too common"] += 1
                continue
            rec = recs[rid]
            conf = confidence(rec, k, len(tab[k]), subst, head, cats.get(book, ""))
            kept[conf] += 1
            w.writerow([rid, rec["class"], state(rid), rec["ar_bytes"], book, vol, page, src, smap, m, subst, int(head), " ".join(k),
                        len(k), len(tab[k]), df[k], conf, ctx.replace("\t", " ")])
    os.replace(OUT + ".tmp", OUT)
    print(f"{len(hits)} hits kept; {sum(passing.values())} single passing mentions not kept; rows by confidence: {dict(kept)}; written {OUT}")
    stats()


def stats():
    by_cls, by_book, by_conf, recs_cls = collections.Counter(), collections.Counter(), collections.Counter(), collections.defaultdict(set)
    nosrc = 0
    for r in csv.DictReader(open(OUT, encoding="utf8"), delimiter="\t"):
        by_conf[r["confidence"]] += 1
        if r["confidence"] in ("strong", "good", "ambiguous", "single"):
            by_cls[r["class"]] += 1
            by_book[r["book"]] += 1
            recs_cls[r["class"]].add(r["record"])
            nosrc += not r["source"]
    print("rows by confidence:", dict(by_conf))
    print("usable rows (strong/good/ambiguous/single) and distinct records per class:")
    for c, n in by_cls.most_common():
        print(f"  {c}\t{n} rows\t{len(recs_cls[c])} records")
    print("usable rows per book (top 40):")
    for b, n in by_book.most_common(40):
        print(f"  {b}\t{n}")
    print(f"usable rows without a source record (not sent): {nosrc}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run")
    r.add_argument("--books", default="")
    r.add_argument("--targets", default="empty,thin")
    r.add_argument("--max-df", type=int, default=1500)
    r.add_argument("--max-df1", type=int, default=300)
    r.add_argument("--single", action="store_true", help="also use one-word names of 6+ letters (noisy: off by default)")
    sub.add_parser("stats")
    a = ap.parse_args()
    if not os.path.isdir("data") or not os.path.isdir("content"):
        sys.exit("run from the repository root")
    if a.cmd == "run":
        run({x.strip() for x in a.books.split(",") if x.strip()}, set(a.targets.split(",")), a.max_df, a.max_df1, a.single)
    else:
        stats()
