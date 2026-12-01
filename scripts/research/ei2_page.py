#!/usr/bin/env python3
"""Printed page numbers for the Encyclopaedia of Islam, 2nd ed. (EI2), from the OCR on the harvest drive (lane prose-gaps).

Drafting workers must cite the PRINTED page of EI2, never the scan page and never a guessed offset. This tool finds
the printed page of a passage, or the printed page range of an article.

  python3 scripts/research/ei2_page.py --volume 7 --quote "the Bahshamiyya ..."
  python3 scripts/research/ei2_page.py --volume 7 --headword "MU'TAZILA"
  python3 scripts/research/ei2_page.py --volume 7 --scan 837            # printed page of one scan page
  python3 scripts/research/ei2_page.py --index [--volume N]             # build/refresh the caches (all volumes by default)
  python3 scripts/research/ei2_page.py --selftest                       # the eleven articles of the pilot, expected vs found
  python3 scripts/research/ei2_page.py --volume 7 --quote "..." --json  # machine-readable result

Volumes are 1 to 13; volume 5 is stored in three parts (5.1, 5.2, 5.3; printed pages continue across them), so
`--volume 5` searches all three, and `--volume 5.2` names one.

Data: <harvest>/books/encyclopaedia-of-islam-2/<volume dir>/book.txt (Apple Vision OCR, one block per scan page,
introduced by "===== [pN] ====="). Cache: <harvest>/prose-gaps/claude/cache/ei2-pages-<vol>.json.

How a printed page is recognised
  1. Every scan page holds exactly one printed page of the book (the "straddle" of two printed pages in one scan was
     looked for and not found; see below), but its running head is read out of order: the page number sits on its
     own line at the top of the scan, or in the middle of it when the two columns were read before the head, or
     beside the headwords ("784 / MUTAZILA", "MUTAZILA 785"), and about a quarter of the scans lose it altogether.
  2. Candidates are bare number lines of 1 to 4 digits (OCR slips I, l, O read as 1 and 0 are repaired), and caps-and-
     number running heads on one short line. A candidate is strong when it is near the top or bottom of the scan or
     next to a head-like line (capitals, "Encyclopaedia of Islam, VII"); it is weak elsewhere (footnote numbers,
     tables, years).
  3. The scan-to-printed offset d = scan - printed is constant over long runs and changes only where a plate or a
     blank scan is inserted (or where a plate has no scan). A Viterbi alignment over the offsets that several
     candidates agree on picks the cheapest path: each candidate that agrees with the path pays off, a strong
     candidate that disagrees costs, and a change of offset costs more, but less at a plate-like scan (very little
     text). Numbers that no neighbour supports (page 983 for 923, a year, a table cell) are therefore outvoted.
  4. Each scan gets its printed page, and the basis: "head" (a candidate on that scan equals the aligned page), or
     "sequence" (inferred from the neighbours' offset), or "plate" (a scan with no text of its own).
  5. A quote is searched in a normalised copy of the volume (case, accents and diacritics, spacing, punctuation and
     line-break hyphenation removed; fuzzy matching by seeds and a similarity score for OCR noise), and mapped back to its scan.
     --headword ranges run from the entry's opening line ("MU'TAZILA, the name of ...") to the next entry's opening line, so
     they include the bibliography and the end-of-entry author signature, which may fall on a later page than the last
     body paragraph; the last signature's page is printed beside it. Plates (scans with no printed page) report "none".
     Confidence: high when the quote's scan carries a head that equals the aligned page and the neighbouring scans'
     heads agree with it (a printed head found before and after, differing by one per scan); medium when only that scan or only
     a neighbour confirms; low when the page is inferred by sequence alone, or the fuzzy score is under 0.9.
     A quote that crosses a scan boundary is reported as a range.
"""
import argparse
import bisect
import difflib
import json
import os
import re
import sys
import time
import unicodedata

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
BOOKS = os.path.join(HARVEST, "books", "encyclopaedia-of-islam-2")
CACHE = os.path.join(HARVEST, "prose-gaps", "claude", "cache")

# volume key -> directory under BOOKS
VOLUMES = {
    "1": "Encyclopaedia_of_Islam_vol_1_A-B",
    "2": "Encyclopaedia_of_Islam_vol_2_C-G",
    "3": "Encyclopaedia_of_Islam_vol_3_H-Iram",
    "4": "Encyclopaedia_of_Islam_vol_4_Iran-Kha",
    "5.1": "Encyclopaedia_of_Islam_vol_5_1",
    "5.2": "Encyclopaedia_of_Islam_vol_5_2",
    "5.3": "Encyclopaedia_of_Islam_vol_5_3",
    "6": "Encyclopaedia_of_Islam_vol_6_Mahk-Mid",
    "7": "Encyclopaedia_of_Islam_vol_7_Mif-Naz",
    "8": "Encyclopaedia_of_Islam_vol_8_Ned-Sam",
    "9": "Encyclopaedia_of_Islam_vol_9_San-Sze",
    "10": "Encyclopaedia_of_Islam_vol_10_T-U",
    "11": "Encyclopaedia_of_Islam_vol_11_W-Z",
    "12": "Encyclopaedia_of_Islam_vol_12_Supplement",
    "13": "Encyclopaedia_of_Islam_vol_13_Index",
}
ROMAN = {"1": "I", "2": "II", "3": "III", "4": "IV", "5": "V", "6": "VI", "7": "VII", "8": "VIII", "9": "IX",
         "10": "X", "11": "XI", "12": "Supplement", "13": "Index"}
CACHE_VERSION = 4
MAX_PRINTED = 1300

MARK = re.compile(r"\n*===== \[p(\d+)\] =====\n")
UPPER = "A-ZÀ-ÖØ-ÞĀ-ŽȚŞ"
LETTERS = re.compile(r"[^\W\d_]", re.U)


def part_keys(vol):
    vol = str(vol).strip().lower().replace("_", ".")
    if vol in VOLUMES:
        return [vol]
    if vol == "5":
        return ["5.1", "5.2", "5.3"]
    raise SystemExit("unknown volume %r (use 1-13; 5 means 5.1, 5.2 and 5.3)" % vol)


# ---------------------------------------------------------------- loading


def load_scans(key):
    """-> (text, scans) with scans = [(scan_no, start_offset_of_body, end_offset)]; offsets index `text`."""
    path = os.path.join(BOOKS, VOLUMES[key], "book.txt")
    with open(path, encoding="utf-8", errors="replace") as f:
        text = f.read()
    scans = []
    ms = list(MARK.finditer(text))
    for i, m in enumerate(ms):
        end = ms[i + 1].start() if i + 1 < len(ms) else len(text)
        scans.append((int(m.group(1)), m.end(), end))
    return text, scans


# ---------------------------------------------------------------- candidates

OCR_DIGIT = str.maketrans({"I": "1", "l": "1", "i": "1", "O": "0", "o": "0", "S": "5", "Z": "2", "B": "8", "g": "9", "б": "6", "Б": "6", "З": "3", "з": "3", "О": "0", "о": "0", "І": "1", "Ӏ": "1"})
RE_BARE = re.compile(r"^\s*([0-9IlOoiбБЗзОоІ]{1,4})\s*[.,]?\s*$")
RE_FRONT = re.compile(r"^\s*([0-9Il]{2,4})\s+([A-ZÀ-ÞĀ-ŽȚŞ][A-ZÀ-ÞĀ-ŽȚŞ'’ʿʾ\-—–. ,&]+)\s*$")
RE_BACK = re.compile(r"^\s*([A-ZÀ-ÞĀ-ŽȚŞ][A-ZÀ-ÞĀ-ŽȚŞ'’ʿʾ\-—–. ,&]+?)\s+([0-9Il]{2,4})\s*$")
RE_HEADY = re.compile(r"^[A-ZÀ-ÞĀ-ŽȚŞ][A-ZÀ-ÞĀ-ŽȚŞ'’ʿʾ\-—–. ,\[\]]{3,}$|ncyclop[a-z]*dia of Islam|ENCYCLOP", re.I)


def is_headish(line):
    s = line.strip()
    if not s or len(s) > 70:
        return False
    if re.search(r"ncyclop", s, re.I) and re.search(r"Islam", s, re.I):
        return True
    letters = LETTERS.findall(s)
    if len(letters) < 4:
        return False
    up = sum(1 for c in letters if c.isupper())
    return up / len(letters) >= 0.8


def candidates(lines):
    """Number candidates of one scan: [(line_index, number, strength)]."""
    n = len(lines)
    head = [is_headish(l) for l in lines]
    out = []
    for i, l in enumerate(lines):
        if len(l) > 80:
            continue
        m = RE_BARE.match(l)
        num = None
        strong = False
        if m:
            raw = m.group(1)
            if not any(c.isdigit() for c in raw):
                continue
            if sum(c.isdigit() for c in raw) < len(raw) - 1:
                continue
            num = int(raw.translate(OCR_DIGIT))
            near = any(head[j] for j in range(max(0, i - 2), min(n, i + 3)) if j != i)
            strong = i <= 2 or i >= n - 2 or near
            if not strong and len(raw) < 3:
                continue
            strength = 1.0 if strong else 0.35
            if len(raw) == 1:
                strength *= 0.5
        else:
            m = RE_FRONT.match(l) or RE_BACK.match(l)
            if not m:
                continue
            raw = m.group(1) if m.re is RE_FRONT else m.group(2)
            num = int(raw.translate(OCR_DIGIT))
            strength = 1.0
        if 1 <= num <= MAX_PRINTED:
            out.append((i, num, strength))
    return out


# ---------------------------------------------------------------- alignment

CHANGE_COST = 6.0


def align(scan_nos, cands, plate_like):
    """Viterbi over offsets d = scan - printed. Returns d per scan index."""
    support = {}
    for s, cs in zip(scan_nos, cands):
        seen = set()
        for _, num, st in cs:
            d = s - num
            if d not in seen:
                seen.add(d)
                support[d] = support.get(d, 0.0) + st
    states = sorted(d for d, v in support.items() if v >= 2.0)
    if not states:
        return [0] * len(scan_nos)
    ns = len(states)
    INF = float("inf")
    cost = [0.0] * ns
    back = []
    for idx, (s, cs) in enumerate(zip(scan_nos, cands)):
        best_by_d = {}
        for _, num, st in cs:
            d = s - num
            if st > best_by_d.get(d, 0):
                best_by_d[d] = st
        has_strong = any(st >= 1.0 for _, _, st in cs)
        emit = []
        for d in states:
            if plate_like[idx] == 2:
                e = 0.0
            elif d in best_by_d:
                e = -2.0 * best_by_d[d]
            elif has_strong:
                e = 1.0
            else:
                e = 0.0
            if plate_like[idx] != 2 and s - d < 1:
                e += 0.3
            emit.append(e)
        if idx == 0:
            new = emit[:]
            back.append([k for k in range(ns)])
        else:
            chg = CHANGE_COST - (4.0 if plate_like[idx] == 2 else 2.0 if plate_like[idx] == 1 else 0.0)
            m = min(range(ns), key=lambda k: cost[k])
            new = []
            bk = []
            for k in range(ns):
                stay = cost[k]
                move = cost[m] + chg
                if stay <= move:
                    new.append(stay + emit[k])
                    bk.append(k)
                else:
                    new.append(move + emit[k])
                    bk.append(m)
            back.append(bk)
        cost = new
    k = min(range(ns), key=lambda j: cost[j])
    path = [0] * len(scan_nos)
    for idx in range(len(scan_nos) - 1, -1, -1):
        path[idx] = states[k]
        k = back[idx][k]
    return path


def plate_level(lines, body):
    """2: a plate or blank scan (no printed page of its own); 1: very little text; 0: a text page."""
    head = " ".join(l.strip() for l in lines[:4])
    if len(lines) <= 8 or re.match(r"^\s*PLATE\b", head) or len(body.strip()) < 220:
        return 2
    if len(lines) < 40:
        return 1
    return 0


def build_index(key):
    """Recognise the printed pages of one volume part. Returns the cache dict."""
    text, scans = load_scans(key)
    scan_nos = [s for s, _, _ in scans]
    cands, plate = [], []
    for s, a, b in scans:
        body = text[a:b]
        lines = body.split("\n")
        pl = plate_level(lines, body)
        plate.append(pl)
        cands.append([] if pl == 2 else candidates(lines))
    path = align(scan_nos, cands, plate)
    scan_rows = []
    heads = []
    for (s, a, b), cs, d, pl in zip(scans, cands, path, plate):
        printed = s - d
        body = text[a:b]
        line_starts = [0]
        for m in re.finditer("\n", body):
            line_starts.append(m.end())
        matches = [(li, num, st) for li, num, st in cs if num == printed]
        basis = "sequence"
        if pl == 2:
            basis, printed = "plate", None
        elif matches:
            basis = "head"
        for li, num, st in matches:
            heads.append([a + line_starts[li] if li < len(line_starts) else a, num, s, st])
        if printed is not None and printed < 1:
            basis, printed = "front", None
        scan_rows.append([s, a, b, printed, basis, d])
    # a change of offset between two text scans with no plate in between: the scans between the last head before and
    # the first head after the change cannot be placed exactly
    for i in range(len(scan_rows) - 1):
        a_, b_ = scan_rows[i], scan_rows[i + 1]
        if a_[5] != b_[5] and a_[4] not in ("plate", "front") and b_[4] not in ("plate", "front"):
            j = i
            while j >= 0 and scan_rows[j][4] != "head":
                j -= 1
            m = i + 1
            while m < len(scan_rows) and scan_rows[m][4] != "head":
                m += 1
            for q in range(j + 1, min(m, len(scan_rows))):
                if scan_rows[q][4] == "sequence":
                    scan_rows[q][4] = "ambiguous"
    return {"version": CACHE_VERSION, "key": key, "size": os.path.getsize(os.path.join(BOOKS, VOLUMES[key], "book.txt")),
            "scans": scan_rows, "heads": heads}


def cache_path(key):
    return os.path.join(CACHE, "ei2-pages-%s.json" % key)


def get_index(key, rebuild=False):
    p = cache_path(key)
    size = os.path.getsize(os.path.join(BOOKS, VOLUMES[key], "book.txt"))
    if not rebuild and os.path.exists(p):
        try:
            with open(p) as f:
                idx = json.load(f)
            if idx.get("version") == CACHE_VERSION and idx.get("size") == size:
                return idx
        except (OSError, ValueError):
            pass
    idx = build_index(key)
    try:
        os.makedirs(CACHE, exist_ok=True)
        with open(p, "w") as f:
            json.dump(idx, f)
    except OSError as e:
        print("cache not written: %s" % e, file=sys.stderr)
    return idx


def scan_info(idx, scan_no):
    for row in idx["scans"]:
        if row[0] == scan_no:
            return row
    return None


def neighbours_confirm(idx, row_i):
    """How many of the two neighbouring scans carry a head that equals their aligned page."""
    rows = idx["scans"]
    n = 0
    for j in (row_i - 1, row_i + 1):
        if 0 <= j < len(rows) and rows[j][4] == "head":
            n += 1
    return n


# ---------------------------------------------------------------- normalised text and quote search

LIG = {"æ": "ae", "œ": "oe", "ß": "ss", "ı": "i", "ł": "l", "đ": "d", "ø": "o", "ʿ": "", "ʾ": "", "’": "", "'": ""}


def norm_char(ch):
    ch = LIG.get(ch, ch)
    out = []
    for c in unicodedata.normalize("NFKD", ch):
        if unicodedata.combining(c):
            continue
        if c.isalnum():
            out.append(c.lower())
    return "".join(out)


def normalise(raw):
    """Letters and digits only, lower case, accents off. Returns (string, map normalised index -> raw index)."""
    out = []
    pos = []
    for i, ch in enumerate(raw):
        if ch.isascii():
            if ch.isalnum():
                out.append(ch.lower())
                pos.append(i)
            continue
        for c in norm_char(ch):
            out.append(c)
            pos.append(i)
    return "".join(out), pos


def normalise_quote(q):
    q = re.sub(r"(\w)-\s+(\w)", r"\1\2", q)
    return normalise(q)[0]


def ratio(a, b):
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()


def find_quote(nvol, nq, max_hits=5):
    """Locate nq in the normalised volume. Returns [(start, end, score)] best first."""
    if len(nq) < 8:
        raise SystemExit("quote too short to place (needs at least 8 letters)")
    hits = []
    i = nvol.find(nq)
    while i != -1 and len(hits) < max_hits:
        hits.append((i, i + len(nq), 1.0))
        i = nvol.find(nq, i + 1)
    if hits:
        return hits
    # fuzzy: seed with k-grams, cluster, verify
    k = 12 if len(nq) >= 40 else 8
    seeds = {}
    step = max(1, (len(nq) - k) // 24)
    for off in range(0, len(nq) - k + 1, step):
        g = nq[off:off + k]
        j = nvol.find(g)
        c = 0
        while j != -1 and c < 40:
            start = j - off
            seeds[start // 8] = seeds.get(start // 8, 0) + 1
            j = nvol.find(g, j + 1)
            c += 1
    ranked = sorted(seeds.items(), key=lambda kv: -kv[1])[:8]
    for bucket, _ in ranked:
        base = bucket * 8
        best = None
        lo = max(0, base - 24)
        for s in range(lo, base + 32, 2):
            seg = nvol[s:s + len(nq)]
            if len(seg) < len(nq) * 0.8:
                continue
            r = ratio(nq, seg)
            if best is None or r > best[2]:
                best = (s, s + len(seg), r)
        if best and best[2] >= 0.8:
            hits.append(best)
    hits.sort(key=lambda h: -h[2])
    return hits[:max_hits]


class VolumeText:
    def __init__(self, key):
        self.key = key
        self.text, self.scans = load_scans(key)
        self.idx = get_index(key)
        self.starts = [a for _, a, _ in self.scans]
        self._norm = None

    def norm(self):
        if self._norm is None:
            self._norm = normalise(self.text)
        return self._norm

    def scan_row_of(self, offset):
        i = bisect.bisect_right(self.starts, offset) - 1
        return max(i, 0)


def printed_of_row(idx, i):
    r = idx["scans"][i]
    return r[3], r[4]


def head_near(idx, i, step, reach=3):
    """Row index of the nearest scan (up to `reach` away in direction `step`) whose head was found, with the same offset."""
    rows = idx["scans"]
    for k in range(1, reach + 1):
        j = i + step * k
        if 0 <= j < len(rows) and rows[j][4] == "head" and rows[j][5] == rows[i][5]:
            return j
    return None


def confidence_of_row(idx, i):
    rows = idx["scans"]
    own = rows[i][4] == "head"
    before = i if own else head_near(idx, i, -1)
    after = i if own else head_near(idx, i, +1)
    if own and (head_near(idx, i, -1, 1) is not None or head_near(idx, i, +1, 1) is not None):
        return 2
    if before is not None and after is not None and (i - before) <= 1 and (after - i) <= 1:
        return 2
    if own or before is not None or after is not None:
        return 1
    return 0


def confidence(idx, ia, ib):
    """high: a printed head is found before and after the quote (own scan or the next ones, one offset throughout, so the
    heads differ by one page per scan); medium: one side only; low: inferred by sequence. A range takes its weaker end."""
    return ["low", "medium", "high"][min(confidence_of_row(idx, ia), confidence_of_row(idx, ib))]


def locate(vt, a_raw, b_raw):
    """Printed pages and confidence for the raw span [a_raw, b_raw)."""
    ia = vt.scan_row_of(a_raw)
    ib = vt.scan_row_of(max(a_raw, b_raw - 1))
    pa, basis_a = printed_of_row(vt.idx, ia)
    pb, basis_b = printed_of_row(vt.idx, ib)
    return ia, ib, pa, pb, basis_a, basis_b, confidence(vt.idx, ia, ib)


def nearest_headword(vt, raw_off):
    """The article headword the offset falls under: the last article start before it."""
    starts = article_starts(vt)
    offs = [s[0] for s in starts]
    i = bisect.bisect_right(offs, raw_off) - 1
    return starts[i] if i >= 0 else None


# ---------------------------------------------------------------- articles

ROMAN_ONLY = re.compile(r"^[ivxlc]+$")
SIG = re.compile(r"^\s*\(([A-ZÀ-ÞĀ-ŽȚŞ][A-Za-zÀ-ÿĀ-ž.'’ʿʾ\- ]{2,50}?)\)\.?\s*$", re.M)
PARTICLES = {"al", "el", "banu", "bani", "ibn", "b", "bin", "abu", "the"}


def capsish(tok):
    letters = LETTERS.findall(tok)
    if not letters:
        return True  # punctuation, numerals, hyphens
    up = sum(1 for c in letters if c.isupper())
    if len(letters) == 1:
        return letters[0].isupper()
    return up / len(letters) >= 0.5 and not (tok[:1].islower() and up < 2)


def parse_head(line):
    """If the line opens an encyclopaedia entry, return (headword, is_cross_reference); else None."""
    if not line or len(line) > 160 or not line[0].isalpha() and line[0] not in "'’ʿʾ":
        return None
    toks = line.split(" ")
    head = []
    i = 0
    while i < len(toks):
        t = toks[i]
        if t.startswith("[see") or t.startswith("(see"):
            break
        core = t.strip(",.;:")
        if re.match(r"^\([A-Za-z.,\- ]{1,6}\)?[,.]?$", t) and head:
            break  # language label such as (A.), (T.)
        if t.startswith("(") and head:
            break
        if not capsish(core):
            if core in ("and", "or", "of", "in") and head and i + 1 < len(toks) and capsish(toks[i + 1].strip(",.;:")) \
                    and len(LETTERS.findall(toks[i + 1])) >= 3:
                head.append(t)
                i += 1
                continue
            break
        head.append(t)
        i += 1
        if t.endswith((".", ",")) and i < len(toks) and not capsish(toks[i].strip(",.;:")):
            break
        if len(head) > 9:
            return None
    if not head:
        return None
    popped = False
    if len(head) > 1 and head[-1] in ("A", "I") and head[-2].endswith((".", ",")) and i < len(toks):
        popped = True
        head.pop()  # "BAHMANIS. A line of ..." : the article "A" opens the sentence
        i -= 1
    word = " ".join(head).strip(" ,.;")
    letters = [c for c in word if c.isalpha()]
    if len(letters) < 3 or len(word) > 70 or re.search(r"[\d\[\]]", word):
        return None
    rest = toks[i:]
    if not rest:
        return None
    first = rest[0]
    if popped and first in ("A", "I") and len(rest) > 1:
        first = rest[1]
    if first.startswith("[see") or first.startswith("(see"):
        return word, True
    if re.match(r"^\([A-Za-z.,\- ]{1,6}\)", first):
        return word, False
    w = first.strip(",.;:()[]\"“‘")
    if len(w) >= 1 and w[0].islower() and not ROMAN_ONLY.match(w) and head[-1].endswith((",", ".")):
        return word, False
    return None


def article_starts(vt):
    cached = getattr(vt, "_starts", None)
    if cached is not None:
        return cached
    out = []
    pos = 0
    for line in vt.text.split("\n"):
        if line and not line.startswith("====="):
            r = parse_head(line)
            if r:
                out.append((pos, r[0], r[1]))
        pos += len(line) + 1
    vt._starts = out
    return out


def head_tokens(h):
    h = h.replace("’", "'")
    toks = [normalise(t)[0] for t in re.split(r"[\s,.;]+", h) if t]
    return [t for t in toks if t]


def head_key(h):
    toks = [t for t in head_tokens(h) if t not in PARTICLES]
    return "".join(toks)


def find_articles(vt, headword):
    want_toks = head_tokens(headword)
    want_full = "".join(want_toks)
    want = head_key(headword)
    starts = article_starts(vt)
    tiers = ([], [], [], [], [])
    for i, (off, head, cross) in enumerate(starts):
        toks = head_tokens(head)
        full = "".join(toks)
        k = head_key(head)
        if full == want_full:
            tiers[0].append(i)
        elif k == want and k:
            tiers[1].append(i)
        elif len(want_toks) >= 2 and toks[: len(want_toks)] == want_toks:
            tiers[2].append(i)
        elif len(want_toks) >= 2 and ratio("".join(toks[: len(want_toks)]), want_full) >= 0.85:
            tiers[3].append(i)
        elif len(want) >= 5 and ratio(k, want) >= 0.88:
            tiers[4].append(i)
    for t in tiers:
        if t:
            return t, starts
    return [], starts


def running_head_runs(vt, headword):
    """Fallback when no entry opening is recognised: runs of consecutive scans whose running head holds the headword."""
    want = head_key(headword)
    wtoks = [t for t in head_tokens(headword) if t not in PARTICLES]
    rows = vt.idx["scans"]
    hit = []
    for i, r in enumerate(rows):
        body = vt.text[r[1]:r[2]]
        lines = body.split("\n")
        found = False
        for l in lines:
            if len(l) > 70 or not is_headish(l):
                continue
            for part in re.split(r"\s+[-—–]+\s+", l.strip()):
                toks = [t for t in head_tokens(part) if t not in PARTICLES]
                if toks == wtoks or (toks and "".join(toks) == want):
                    found = True
        hit.append(found)
    runs, i = [], 0
    while i < len(rows):
        if hit[i]:
            j = i
            while j + 1 < len(rows) and hit[j + 1]:
                j += 1
            runs.append((i, j))
            i = j + 1
        else:
            i += 1
    return runs


def article_pages(vt, i, starts):
    off, head, cross = starts[i]
    nxt = starts[i + 1][0] if i + 1 < len(starts) else len(vt.text)
    # continuation entries with the same headword (OCR splits "MU'TAZILA" into "MU TAZILA") belong to the article
    j = i + 1
    while j < len(starts) and head_key(starts[j][1]) == head_key(head) and not starts[j][2]:
        j += 1
    nxt = starts[j][0] if j < len(starts) else len(vt.text)
    ia = vt.scan_row_of(off)
    ib = vt.scan_row_of(max(off, nxt - 2))
    sigs = [m for m in SIG.finditer(vt.text, off, nxt)]
    sig_row = vt.scan_row_of(sigs[-1].start()) if sigs else None
    return ia, ib, nxt, (sigs[-1].group(1) if sigs else None), sig_row, (j < len(starts) and starts[j][1] or None)


# ---------------------------------------------------------------- commands


def fmt_pages(pa, pb):
    if pa is None or pb is None:
        return "none (plate or front matter)"
    return str(pa) if pa == pb else "%d-%d" % (pa, pb)


def cmd_quote(args):
    quote = args.quote
    nq = normalise_quote(quote)
    results = []
    for key in part_keys(args.volume):
        vt = VolumeText(key)
        nvol, pos = vt.norm()
        for s, e, score in find_quote(nvol, nq):
            a_raw = pos[s]
            b_raw = pos[min(e, len(pos)) - 1] + 1
            ia, ib, pa, pb, ba, bb, conf = locate(vt, a_raw, b_raw)
            hw = nearest_headword(vt, a_raw)
            if pa is None or pb is None:
                conf = "low"  # the passage sits on a plate or front-matter scan: no printed page
            if score < 0.9 and conf == "high":
                conf = "medium"
            if score < 0.85:
                conf = "low"
            sa, sb = vt.idx["scans"][ia][0], vt.idx["scans"][ib][0]
            results.append({
                "volume": key, "printed": fmt_pages(pa, pb), "printed_start": pa, "printed_end": pb,
                "scan": sa if sa == sb else "%d-%d" % (sa, sb), "headword": hw[1] if hw else None,
                "confidence": conf, "match": round(score, 3), "basis": [ba, bb],
                "context": vt.text[a_raw:a_raw + 90].replace("\n", " "),
            })
    results.sort(key=lambda r: -r["match"])
    if args.json:
        print(json.dumps(results, ensure_ascii=False, indent=1))
        return 0 if results else 1
    if not results:
        print("not found in volume %s (quote normalised to %d letters)" % (args.volume, len(nq)))
        return 1
    for r in results[:5]:
        print("EI2 vol. %s, printed p. %s  (scan %s; headword: %s; confidence: %s; text match %.2f; page basis: %s)"
              % (r["volume"], r["printed"], r["scan"], r["headword"] or "not detected", r["confidence"], r["match"],
                 "/".join(sorted(set(r["basis"])))))
        print("    ..." + r["context"])
    return 0


def cmd_headword(args):
    found = False
    out = []
    for key in part_keys(args.volume):
        vt = VolumeText(key)
        hits, starts = find_articles(vt, args.headword)
        for i in hits:
            found = True
            ia, ib, nxt, sig, sig_row, nxt_head = article_pages(vt, i, starts)
            pa, ba = printed_of_row(vt.idx, ia)
            pb, bb = printed_of_row(vt.idx, ib)
            conf = "high" if ba == "head" and bb == "head" else "medium" if "head" in (ba, bb) else "low"
            out.append({"volume": key, "headword": starts[i][1], "printed": fmt_pages(pa, pb), "printed_start": pa,
                        "printed_end": pb, "scan": "%d-%d" % (vt.idx["scans"][ia][0], vt.idx["scans"][ib][0]),
                        "cross_reference": starts[i][2], "confidence": conf, "next_entry": nxt_head,
                        "last_page_share": round(max(0.0, min(1.0, (nxt - vt.idx["scans"][ib][1]) / max(1, vt.idx["scans"][ib][2] - vt.idx["scans"][ib][1]))), 2),
                        "last_signature": sig,
                        "last_signature_page": printed_of_row(vt.idx, sig_row)[0] if sig_row is not None else None,
                        "method": "entry opening"})
        if not hits:
            for ia, ib in running_head_runs(vt, args.headword):
                found = True
                pp = [vt.idx["scans"][k][3] for k in range(ia, ib + 1) if vt.idx["scans"][k][3] is not None]
                if not pp:
                    continue  # only plates carry the headword
                pa, pb = min(pp), max(pp)
                out.append({"volume": key, "headword": args.headword, "printed": fmt_pages(pa, pb), "printed_start": pa,
                            "printed_end": pb, "scan": "%d-%d" % (vt.idx["scans"][ia][0], vt.idx["scans"][ib][0]),
                            "cross_reference": False, "confidence": "low", "next_entry": None, "last_page_share": None,
                            "last_signature": None, "last_signature_page": None,
                            "method": "running heads (the entry's opening line was not recognised: the range may include pages shared with the neighbouring entries)"})
    if args.json:
        print(json.dumps(out, ensure_ascii=False, indent=1))
        return 0 if found else 1
    if not found:
        print("headword %r not found in volume %s (neither as an entry opening nor in the running heads)" % (args.headword, args.volume))
        return 1
    for r in out:
        if r["method"] == "entry opening":
            extra = ""
            if r["last_signature"] and r["last_signature_page"] != r["printed_end"]:
                extra = "; last author signature (%s) on p. %s: later pages are bibliography, plates or the next entry's start" % (
                    r["last_signature"], r["last_signature_page"])
            print("EI2 vol. %s, %s%s: printed pp. %s (scan %s; the entry fills about %d%% of its last page, where %s begins; confidence: %s%s)"
                  % (r["volume"], r["headword"], " (cross-reference)" if r["cross_reference"] else "", r["printed"],
                     r["scan"], round(100 * r["last_page_share"]), r["next_entry"], r["confidence"], extra))
        else:
            print("EI2 vol. %s, %s: printed pp. %s (scan %s; confidence: low; %s)"
                  % (r["volume"], r["headword"], r["printed"], r["scan"], r["method"]))
    return 0


def cmd_scan(args):
    for key in part_keys(args.volume):
        idx = get_index(key)
        row = scan_info(idx, args.scan)
        if row:
            print("volume %s scan %d -> printed %d (%s)" % (key, args.scan, row[3], row[4]))
            return 0
    print("scan not found")
    return 1


def cmd_index(args):
    keys = list(VOLUMES) if not args.volume else [k for v in str(args.volume).split(",") for k in part_keys(v)]
    t0 = time.time()
    for key in keys:
        t1 = time.time()
        idx = get_index(key, rebuild=True)
        rows = idx["scans"]
        n = len(rows)
        heads = sum(1 for r in rows if r[4] == "head")
        seq = sum(1 for r in rows if r[4] == "sequence")
        pl = sum(1 for r in rows if r[4] in ("plate", "front"))
        changes = sum(1 for a, b in zip(rows, rows[1:]) if a[5] != b[5])
        amb = sum(1 for r in rows if r[4] == "ambiguous")
        print("vol %-5s scans %4d  head %4d (%.0f%%)  sequence %4d  ambiguous %2d  plate/front %3d  offset changes %2d  %.1fs"
              % (key, n, heads, 100.0 * heads / max(n, 1), seq, amb, pl, changes, time.time() - t1))
    print("index built for %d volume parts in %.1fs; cache folder %s" % (len(keys), time.time() - t0, CACHE))
    return 0


SELFTEST = [  # (volume, headword, first printed page, last printed page) as established by a verifier reading the OCR
    ("4", "KALBIDS", 496, 497),
    ("3", "HAMMUDIDS", 147, 147),
    ("6", "BANU MAZYAD", None, 966),
    ("10", "UKAYL", 784, 786),
    ("10", "UKAYLIDS", 786, 787),
    ("7", "MU'TAZILA", 783, 786),
    ("8", "RASULIDS", 455, 456),
    ("10", "TUGHLUKIDS", 591, 593),
    ("9", "SELIM I", 127, 130),
    ("6", "MEHMED V", 983, 984),
    ("1", "BAHMANIS", 923, 925),
]


def cmd_selftest(args):
    ok = 0
    for vol, hw, first, last in SELFTEST:
        vt = VolumeText(vol)
        hits, starts = find_articles(vt, hw)
        if not hits:
            print("MISS %-12s vol %-3s headword not found" % (hw, vol))
            continue
        i = hits[0]
        ia, ib, nxt, sig, sig_row, nxt_head = article_pages(vt, i, starts)
        pa, pb = printed_of_row(vt.idx, ia)[0], printed_of_row(vt.idx, ib)[0]
        ps = printed_of_row(vt.idx, sig_row)[0] if sig_row is not None else None
        good = (first is None or pa == first) and pb == last
        by_sig = (first is None or pa == first) and ps == last
        ok += 1 if good or by_sig else 0
        print("%-4s %-12s vol %-3s expected %s-%s, tool %s-%s (last signature on p. %s)"
              % ("OK" if good else "OK*" if by_sig else "DIFF", hw, vol, first, last, pa, pb, ps))
    print("%d of %d match (OK* = matches the page of the last author signature, not the end of the entry)" % (ok, len(SELFTEST)))
    return 0


def main():
    ap = argparse.ArgumentParser(description="Printed page numbers for the Encyclopaedia of Islam, 2nd ed. (OCR).")
    ap.add_argument("--volume", help="volume 1-13 (5 = 5.1+5.2+5.3; 5.1/5.2/5.3 one part)")
    ap.add_argument("--quote", help="a passage to place (verbatim from the OCR, or from the printed book)")
    ap.add_argument("--headword", help="an article headword, e.g. \"MU'TAZILA\"")
    ap.add_argument("--scan", type=int, help="a scan page number: print its printed page")
    ap.add_argument("--index", action="store_true", help="build and cache the printed-page index (all volumes, or --volume)")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--selftest", action="store_true", help="check the tool against the known articles of the prose-gaps pilot")
    args = ap.parse_args()
    if args.selftest:
        return cmd_selftest(args)
    if args.index:
        return cmd_index(args)
    if not args.volume:
        ap.error("--volume is required")
    if args.quote:
        return cmd_quote(args)
    if args.headword:
        return cmd_headword(args)
    if args.scan:
        return cmd_scan(args)
    ap.error("give --quote, --headword, --scan or --index")


if __name__ == "__main__":
    sys.exit(main())
