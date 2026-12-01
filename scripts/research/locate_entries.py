#!/usr/bin/env python3
"""Locate each person record's own entry in three Arabic biographical dictionaries (lane prose-gaps).

Purpose: drafting workers should only receive rows whose source entry is already confirmed. This script reads every
`data/person/*.yaml` (run it from the repository root) and looks for the person's entry in:

  wafayat   Ibn Khallikan, Wafayat al-A'yan   (OpenITI mARkdown; entries start at `### $BIO_MAN$ <n> - <name>`)
  alam      al-Zirikli, al-A'lam              (OpenITI; entries start at `### ||| AUT <short name>`, the dates and the
                                               full name follow on the first text line; the book repeats the header on
                                               every chunk of one entry, so chunks are merged)
  shadharat Ibn al-'Imad, Shadharat al-Dhahab (organised by Hijri-year sections, `### || AUT سنة ...`; obituaries are not
                                               headed, so each `وفيها` / `في حدودها` opens a candidate obituary whose
                                               death year is its section's year)

Inputs (read-only), under /Volumes/exmicroSD/islam-museum-harvest/extracted/: wafayat/wafayat.txt,
alam-zirikli-openiti/1396KhayrDinZirikli.Aclam.Sham30K0012286-ara1, shadharat/shadharat.txt.

Page rule: a page marker `PageVnnPnnn` ENDS its page, so a passage is on the page of the next marker after it.

Matching rule (per record and book):
  * Name: the Arabic names of the record (label.ar and the `lang: ar` values of `names`, parenthetical parts removed) are
    normalised (diacritics and tatweel stripped; alef, ya, ta marbuta, hamza forms unified; leading "ال" dropped; "عبد"
    glued to the next word; ibn/bin/bint/abu/umm and a few titles dropped) and the record's distinctive tokens must ALL
    appear among the entry's name tokens (the printed header plus the full-name text of the entry).
  * Death year: the record's death year (Gregorian from `died.edtf`, and `died.hijri` converted with
    CE = AH x 0.970229 + 621.5643) must agree with the entry's death year (Hijri, converted the same way, or the
    Gregorian printed by al-Zirikli) within +-1 year.
  * confirmed  = name matches (at least two distinctive tokens, or one token equal to the entry's printed short name),
                 the death years agree, and exactly one entry of the book qualifies.
  * ambiguous  = two or more entries of the same book qualify (every one is listed as ambiguous).
  * name-only  = name matches but the death year cannot be compared (the record has no date, the entry's date was not
                 read, or only one weak token matched). Never treated as confirmed. At most 5 per record and book are
                 listed (more are summarised in one row).
An entry whose death year is known and disagrees with the record is NOT listed (a different person).

A "confirmed" row is a LEAD for the drafting worker: he still opens the entry, reads it and applies the identity gate
before any fact is used.

Output: TSV (default /Volumes/exmicroSD/islam-museum-harvest/prose-gaps/claude/triage/locate-person.tsv) with columns
id, book, entry_header, entry_line, page, death_ah_in_entry, record_died_ce, confidence, note; plus a summary on stdout.
Standard library + PyYAML only; deterministic.
"""
import argparse
import bisect
import collections
import glob
import os
import re
import sys
import time
import unicodedata

import yaml

ROOT = '/Volumes/exmicroSD/islam-museum-harvest/extracted/'
PATHS = {
    'wafayat': ROOT + 'wafayat/wafayat.txt',
    'alam': ROOT + 'alam-zirikli-openiti/1396KhayrDinZirikli.Aclam.Sham30K0012286-ara1',
    'shadharat': ROOT + 'shadharat/shadharat.txt',
}
DEFAULT_OUT = '/Volumes/exmicroSD/islam-museum-harvest/prose-gaps/claude/triage/locate-person.tsv'
TOL = 1
NAME_ONLY_CAP = 5


# ---------------------------------------------------------------- normalisation
_DIAC = re.compile('[ؐ-ًؚ-ٰٟۖ-ۭـ]')
_FMT = re.compile('[​-‏‪-‮⁦-⁩﻿]')
_TR = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي', 'ء': ''})


def norm(s):
    s = unicodedata.normalize('NFKC', s)
    s = _FMT.sub('', s)
    s = _DIAC.sub('', s)
    return s.translate(_TR)


STOP = set(norm(w) for w in (
    'بن ابن بنت ابو ابي ابا ام ذو اخو الشيخ الامام الحافظ الفقيه الاديب القاضي السلطان الملك الامير الاستاذ العلامه '
    'الدين دين شيخ الاسلام امير المؤمنين الصحابي الخليفه').split())
_STOP_AL = set('ال' + w if not w.startswith('ال') else w for w in STOP) | STOP


def strip_al(t):
    if t.startswith('ال') and len(t) > 3:
        return t[2:]
    return t


def name_tokens(s):
    """Distinctive tokens of a name string (list, order kept)."""
    s = norm(s)
    s = re.sub(r'[^\w\s]|_|\d', ' ', s)
    toks = s.split()
    out = []
    i = 0
    while i < len(toks):
        t = toks[i]
        if t == 'عبد' and i + 1 < len(toks):          # glue the servant names: عبد الله -> عبدالله
            out.append('عبد' + strip_al(toks[i + 1]))
            i += 2
            continue
        if t.startswith('و') and len(t) > 3 and t[1:] in STOP:
            t = t[1:]
        i += 1
        t = strip_al(t) if t not in STOP else t
        if t in STOP or t in _STOP_AL or len(t) < 2:
            continue
        out.append(t)
    return out


# ---------------------------------------------------------------- number words (years)
def _build_numbers():
    d = {}
    for words, v in (
        ('واحد احد احدي اولي اول', 1), ('اثنين اثنان اثنتين اثنتان ثنتين ثنتان اثني ثاني ثانيه ثانيا', 2),
        ('ثلاث ثلاثه ثالثه', 3), ('اربع اربعه رابعه', 4), ('خمس خمسه خامسه', 5), ('ست سته سادسه', 6),
        ('سبع سبعه سابعه', 7), ('ثمان ثماني ثمانيه ثامنه', 8), ('تسع تسعه تاسعه', 9), ('عشر عشره عاشره', 10),
        ('عشرين عشرون', 20), ('ثلاثين ثلاثون', 30), ('اربعين اربعون', 40), ('خمسين خمسون', 50), ('ستين ستون', 60),
        ('سبعين سبعون', 70), ('ثمانين ثمانون', 80), ('تسعين تسعون', 90),
        ('مائه مئه ماية ميه مائة مئة', 100), ('مائتين مئتين مائتان مئتان مايتين', 200),
        ('ثلاثمائه ثلاثمئه ثلثمائه ثلثمئه ثلاثماية ثلثماية', 300), ('اربعمائه اربعمئه اربعماية', 400),
        ('خمسمائه خمسمئه خمسماية', 500), ('ستمائه ستمئه ستماية', 600), ('سبعمائه سبعمئه سبعماية', 700),
        ('ثمانمائه ثمانمئه ثمانماية ثمنمائه ثمنمئه', 800), ('تسعمائه تسعمئه تسعماية', 900), ('الف الفين', 1000),
    ):
        for w in words.split():
            d[norm(w)] = v
    return d


NUMS = _build_numbers()
UNIT_WORDS = {k for k, v in NUMS.items() if 3 <= v <= 9}
HUNDRED_SINGLE = {norm(w) for w in 'مائه مئه ماية ميه مائة مئة'.split()}


def num_lookup(tok):
    t = norm(tok)
    for c in (t, t[1:] if t.startswith('و') else None, t[2:] if t.startswith('ال') else None,
              t[3:] if t.startswith('وال') else None):
        if c and c in NUMS:
            return c
    return None


def parse_run(toks, i):
    """Parse a run of number words from toks[i:]; returns (value, next index). value 0 when none."""
    total = 0
    last_unit = 0
    j = i
    while j < len(toks):
        raw = norm(toks[j])
        k = num_lookup(toks[j])
        if k is None:
            break
        v = NUMS[k]
        if k in HUNDRED_SINGLE and last_unit and not raw.startswith('و'):
            total += last_unit * 99                     # "ثلاث مائة" -> 300
        else:
            total += v
        last_unit = v if k in UNIT_WORDS and not raw.startswith('و') else 0
        if k in UNIT_WORDS:
            last_unit = v
        else:
            last_unit = 0
        j += 1
    return total, j


def years_after_sana(text):
    """Year candidates from the first 'سنة <number words>' (plus 'وقيل <alt>' alternatives)."""
    toks = re.sub(r'[^\w\s]|_|\d', ' ', text).split()
    for i, t in enumerate(toks):
        if norm(t) in ('سنه', 'وسنه', 'بسنه'):
            v, j = parse_run(toks, i + 1)
            if v == 0:
                continue
            cands = {v}
            while j < len(toks) and norm(toks[j]) in ('وقيل', 'او', 'قيل', 'وقيل:'):
                k = j + 1
                if k < len(toks) and norm(toks[k]) in ('سنه', 'في'):
                    k += 1
                v2, j2 = parse_run(toks, k)
                if v2 == 0:
                    break
                cands.add(v2)
                if v < 10 and v2 >= 20:
                    cands.add(v + v2 - v2 % 10)
                if v < 100 and v2 >= 100:
                    cands.add(v + (v2 // 100) * 100)
                j = j2
            return {c for c in cands if 1 <= c <= 1500}
    return set()


def ah_to_ce(ah):
    return int(round(ah * 0.970229 + 621.5643))


# ---------------------------------------------------------------- page markers
MARK = re.compile(r'PageV(\d+)P(\d+)')


class Pages:
    def __init__(self, lines):
        self.pos = []
        self.lab = []
        for n, l in enumerate(lines):
            for m in MARK.finditer(l):
                self.pos.append((n, m.start()))
                self.lab.append('V%sP%s' % (m.group(1), m.group(2)))

    def page(self, line, col=0):
        i = bisect.bisect_right(self.pos, (line, col))
        return self.lab[i] if i < len(self.lab) else ''


def clean_text(s):
    s = MARK.sub(' ', s)
    s = re.sub(r'\bms\d+\b', ' ', s)
    s = re.sub(r'\[\d+\]|\(\d+\)', ' ', s)
    return s


def read_lines(path):
    with open(path, encoding='utf8') as f:
        return f.read().split('\n')


class Entry:
    __slots__ = ('book', 'header', 'line', 'page', 'ah', 'ce', 'toks', 'short', 'note')

    def __init__(self, book, header, line, page, ah, ce, toks, short, note=''):
        self.book, self.header, self.line, self.page = book, header, line, page
        self.ah, self.ce, self.toks, self.short, self.note = ah, ce, set(toks), set(short), note


def entry_ce_set(ah_list, ce_given):
    s = set()
    for a in ah_list:
        s.add(ah_to_ce(a))
    for c in ce_given:
        s.add(c)
    return s


# ---------------------------------------------------------------- parsers
def parse_wafayat(stats):
    lines = read_lines(PATHS['wafayat'])
    pages = Pages(lines)
    starts = [n for n, l in enumerate(lines) if l.startswith('### $BIO_MAN$')]
    out = []
    for si, n in enumerate(starts):
        end = starts[si + 1] if si + 1 < len(starts) else len(lines)
        header = lines[n].replace('### $BIO_MAN$', '').strip()
        hname = re.sub(r'^\d+\s*-\s*', '', header)
        hname = re.sub(r'\(\d+\)', ' ', hname)
        body = ' '.join(l.lstrip('#~ ').strip() for l in lines[n + 1:end])
        body = body.split('__________')[0] if False else body
        text = clean_text(body)
        seg = re.split(r'[؛:]| توفي | ولد | وتوفي ', text, maxsplit=1)[0]
        seg = ' '.join(seg.split()[:45])
        toks = name_tokens(hname + ' ' + seg)
        short = name_tokens(hname)
        yrs = set()
        for pat in (r'(?:توفي|توفيت|وتوفي|وتوفيت)', r'(?:وفاته|ووفاته|وفاة|مات|ماتت|قتل|استشهد)'):
            for m in re.finditer(pat, text):
                yrs = years_after_sana(text[m.end():m.end() + 160])
                if yrs:
                    break
            if yrs:
                break
        if not yrs:
            stats['wafayat_nodate'] += 1
        out.append(Entry('wafayat', header, n + 1, pages.page(n + 1, 0), sorted(yrs), entry_ce_set(yrs, ()), toks, short))
    return out


DATE_RE = re.compile(r'^#\s*\(([^)]{3,90})\)')


def parse_zirikli_dates(txt):
    """('(661 - 728 ه = 1263 - 1328 م)') -> (ah_death or None, ce_death or None)"""
    parts = txt.split('=')
    nums = [re.findall(r'\d+', p) for p in parts]
    ah = ce = None
    if len(parts) >= 2:
        if 'ه' in parts[0] and nums[0]:
            ah = int(nums[0][-1])
        if 'م' in parts[1] and nums[1]:
            ce = int(nums[1][-1])
    elif 'ه' in parts[0] and nums[0]:
        ah = int(nums[0][-1])
    if ah == 0:
        ah = None
    if ce == 0:
        ce = None
    return ah, ce


def parse_alam(stats):
    lines = read_lines(PATHS['alam'])
    pages = Pages(lines)
    hdr_idx = [n for n, l in enumerate(lines) if l.startswith('### ||| AUT')]
    out = []
    prev_header = None
    i = 0
    # group chunks into entries
    groups = []
    for hi, n in enumerate(hdr_idx):
        header = lines[n][len('### ||| AUT'):].strip()
        end = hdr_idx[hi + 1] if hi + 1 < len(hdr_idx) else len(lines)
        first = lines[n + 1] if n + 1 < len(lines) else ''
        dated = DATE_RE.match(first) is not None
        if header.endswith('NOTMATCH'):
            header_clean = header[:-len('NOTMATCH')].strip()
        else:
            header_clean = header
        if groups and groups[-1]['header'] == header_clean and not dated:
            groups[-1]['chunks'].append((n, end))
        else:
            groups.append({'header': header_clean, 'line': n, 'chunks': [(n, end)]})
    for g in groups:
        n, end = g['chunks'][0]
        first = lines[n + 1] if n + 1 < len(lines) else ''
        m = DATE_RE.match(first)
        ah = ce = None
        rest = first.lstrip('# ').strip()
        if m:
            ah, ce = parse_zirikli_dates(m.group(1))
            rest = first[m.end():]
        if 'NOTMATCH' in rest or not rest.strip():
            # take following non-header lines of the chunk
            pass
        body = rest + ' ' + ' '.join(l.lstrip('#~ ').strip() for l in lines[n + 2:end] if not l.startswith('###'))
        body = body.split('__________')[0]
        body = clean_text(body)
        seg = re.split(r':', body, maxsplit=1)[0]
        seg = ' '.join(seg.split()[:40])
        toks = name_tokens(g['header'] + ' ' + seg)
        short = name_tokens(g['header'])
        ahs = [ah] if ah else []
        ces = [ce] if ce else []
        if not ahs and not ces:
            stats['alam_nodate'] += 1
        out.append(Entry('alam', g['header'], g['line'] + 1, pages.page(g['line'] + 1, 0), ahs,
                         entry_ce_set(ahs, ces), toks, short))
    stats['alam_chunks'] = len(hdr_idx)
    return out


SKIP_HEAD = re.compile(r'^(الفصل|المجلد|مقدمه|تقديم|بسم|مصادر|فهرس)')
STOP_WINDOW = set(norm(w) for w in (
    'ولد ولدت مولده ومولده وله قال وقال سمع اخذ كان وكان قدم تفقه مات ترجمته ذكره وذكره روي وروي وقد').split())


def parse_shadharat(stats):
    lines = read_lines(PATHS['shadharat'])
    pages = Pages(lines)
    heads = [n for n, l in enumerate(lines) if l.startswith('### |')]
    # sections: consecutive `||` headings that parse to a year
    sections = []   # (year, start_line, end_line)
    cur_year = None
    prev = None
    anomalies = []
    for hi, n in enumerate(heads):
        l = lines[n]
        end = heads[hi + 1] if hi + 1 < len(heads) else len(lines)
        title = re.sub(r'\[\d+\]|\bms\d+\b', ' ', l.split('AUT', 1)[1] if 'AUT' in l else '').strip()
        t = norm(title)
        if l.startswith('### ||| ') or l.startswith('### | '):
            # chapters/volumes: text under them stays with the current year
            if cur_year is not None and not l.startswith('### | '):
                sections.append((cur_year, n + 1, end))
            continue
        toks = t.split()
        year = None
        if toks and not SKIP_HEAD.match(t) and ('سنه' in toks or all(num_lookup(x) for x in toks if x not in ('وفي', 'في'))):
            for i, tk in enumerate(toks):
                if num_lookup(tk):
                    v, _ = parse_run(toks, i)
                    year = v
                    break
        if year and 1 <= year <= 1100:
            if prev is not None and (year < prev - 3 or year > prev + 40):
                anomalies.append((n + 1, title, year, prev))
            cur_year = year
            prev = year
        elif not (toks and SKIP_HEAD.match(t)) and cur_year is not None and 'سنه' in toks:
            stats['shadharat_unparsed_year_headings'] += 1
        if cur_year is not None:
            sections.append((cur_year, n + 1, end))
    stats['shadharat_sections'] = len(sections)
    stats['shadharat_anomalies'] = anomalies[:12]
    stats['shadharat_anomaly_count'] = len(anomalies)
    out = []
    for year, a, b in sections:
        # build text with offsets; blank the footnotes
        segs = []
        starts = []
        off = 0
        for ln in range(a, b):
            s = lines[ln].lstrip('#~ ') if lines[ln][:1] in '#~' else lines[ln]
            starts.append((off, ln))
            segs.append(s)
            off += len(s) + 1
        text = '\n'.join(segs)
        text = re.sub(r'__________.*?(?:PageV\d+P\d+|$)', lambda m: ' ' * len(m.group()), text, flags=re.S)
        text = re.sub(r'\bms\d+\b|\[\d+\]', lambda m: ' ' * len(m.group()), text)
        offs = [o for o, _ in starts]
        cuts = [0] + [m.start() for m in re.finditer(r'وفيها|وفي حدودها|في حدودها', text)]
        for ci, c in enumerate(cuts):
            e = cuts[ci + 1] if ci + 1 < len(cuts) else len(text)
            chunk = text[c:e]
            # name window: tokens up to the first stop word
            words = re.sub(r'[^\w\s]|_|\d', ' ', MARK.sub(' ', chunk)).split()
            win = []
            for w in words[:40]:
                if norm(w) in STOP_WINDOW and len(win) > 3:
                    break
                win.append(w)
            win = win[:28]
            if len(win) < 3:
                continue
            k = bisect.bisect_right(offs, c) - 1
            ln = starts[k][1]
            col = c - starts[k][0]
            toks = name_tokens(' '.join(win))
            if not toks:
                continue
            hdr = ' '.join(win[:10])
            out.append(Entry('shadharat', hdr, ln + 1, pages.page(ln, col + 1), [year], entry_ce_set([year], ()), toks, ()))
    return out


# ---------------------------------------------------------------- record side
def record_info(d):
    names = []
    lab = (d.get('label') or {}).get('ar')
    if lab:
        names.append(lab)
    for n in d.get('names') or []:
        if isinstance(n, dict) and n.get('lang') == 'ar' and n.get('value'):
            names.append(n['value'])
    seen = set()
    variants = []
    for nm in names:
        base = re.sub(r'⁦\([^)]*\)⁩|\([^)]*\)', ' ', nm)
        toks = tuple(name_tokens(base))
        if toks and toks not in seen:
            seen.add(toks)
            variants.append(toks)
    died = d.get('died') or {}
    yrs = set()
    ah_list = []
    if isinstance(died, dict):
        e = died.get('edtf')
        if e is not None:
            for y in re.findall(r'(?<!\d)(\d{3,4})(?!\d)', str(e).lstrip('-')):
                yrs.add(int(y))
        h = died.get('hijri')
        if h is not None:
            m = re.match(r'\s*(\d{1,4})', str(h))
            if m and int(m.group(1)) > 0:
                ah_list.append(int(m.group(1)))
                yrs.add(ah_to_ce(int(m.group(1))))
    return variants, sorted(yrs)


def index_book(entries):
    by_year = collections.defaultdict(list)
    post = collections.defaultdict(list)
    for i, e in enumerate(entries):
        for c in e.ce:
            by_year[c].append(i)
        for t in e.toks:
            post[t].append(i)
    return by_year, post


def match_record(rid, variants, yrs, entries, by_year, post, book):
    strong_dated = {}    # idx -> note
    weak = {}            # idx -> note
    if not variants:
        return [], []
    cand_year = set()
    for y in yrs:
        for dy in range(-TOL, TOL + 1):
            cand_year.update(by_year.get(y + dy, ()))
    for v in variants:
        vs = set(v)
        if not vs:
            continue
        single = len(vs) == 1
        # candidate pool
        if yrs:
            pool = list(cand_year)
        else:
            rare = min(vs, key=lambda t: len(post.get(t, ())))
            pool = post.get(rare, ())
        for idx in pool:
            e = entries[idx]
            if not vs <= e.toks:
                continue
            ok_name = (not single) or (vs <= e.short)
            if yrs:
                if any(abs(c - y) <= TOL for c in e.ce for y in yrs):
                    if ok_name:
                        strong_dated[idx] = ''
                    else:
                        weak.setdefault(idx, 'single distinctive token, death year agrees')
        if yrs:
            # entries with name match but no readable death year
            rare = min(vs, key=lambda t: len(post.get(t, ())))
            for idx in post.get(rare, ()):
                e = entries[idx]
                if not e.ce and vs <= e.toks:
                    weak.setdefault(idx, 'entry death year not read from text; record has a date')
        else:
            if not single:
                pass
            for idx in pool:
                e = entries[idx]
                if vs <= e.toks:
                    weak.setdefault(idx, 'record has no death date' + ('; single token' if single else ''))
    return sorted(strong_dated), [i for i in sorted(weak) if i not in strong_dated]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--out', default=DEFAULT_OUT)
    ap.add_argument('--data', default='data/person')
    ap.add_argument('--limit', type=int, default=0)
    a = ap.parse_args()
    t0 = time.time()
    stats = collections.Counter()
    books = {}
    for name, fn in (('wafayat', parse_wafayat), ('alam', parse_alam), ('shadharat', parse_shadharat)):
        ents = fn(stats)
        books[name] = (ents,) + index_book(ents)
        print('parsed %-9s %6d entries, %6d with a readable death year (%.0fs)' % (
            name, len(ents), sum(1 for e in ents if e.ce), time.time() - t0), file=sys.stderr)
    files = sorted(glob.glob(os.path.join(a.data, '*.yaml')))
    if a.limit:
        files = files[:a.limit]
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    rows = []
    rec_conf = collections.Counter()
    rec_amb = collections.Counter()
    rec_name = collections.Counter()
    nrec = ndated = 0
    try:
        loader = yaml.CSafeLoader
    except AttributeError:
        loader = yaml.SafeLoader
    for f in files:
        try:
            d = yaml.load(open(f, encoding='utf8'), Loader=loader)
        except Exception as ex:      # noqa
            print('skip %s: %s' % (f, ex), file=sys.stderr)
            continue
        if not isinstance(d, dict) or not d.get('id'):
            continue
        nrec += 1
        variants, yrs = record_info(d)
        if yrs:
            ndated += 1
        ce_str = ';'.join(str(y) for y in yrs)
        for bk in ('wafayat', 'alam', 'shadharat'):
            ents, by_year, post = books[bk]
            strong, weak = match_record(d['id'], variants, yrs, ents, by_year, post, bk)
            if len(strong) == 1:
                e = ents[strong[0]]
                rows.append((d['id'], bk, e, ce_str, 'confirmed', ''))
                rec_conf[bk] += 1
            elif len(strong) > 1:
                for i in strong:
                    rows.append((d['id'], bk, ents[i], ce_str, 'ambiguous', '%d entries match name and death year' % len(strong)))
                rec_amb[bk] += 1
            if weak and not strong:
                rec_name[bk] += 1
            if weak and not (len(strong) == 1):
                shown = weak[:NAME_ONLY_CAP]
                for i in shown:
                    note = ''
                    rows.append((d['id'], bk, ents[i], ce_str, 'name-only', note or 'name matches; death year not compared'))
                if len(weak) > NAME_ONLY_CAP:
                    rows.append((d['id'], bk, None, ce_str, 'name-only', '%d name-only candidates, %d not listed' % (len(weak), len(weak) - NAME_ONLY_CAP)))
    with open(a.out, 'w', encoding='utf8') as o:
        o.write('\t'.join(['id', 'book', 'entry_header', 'entry_line', 'page', 'death_ah_in_entry', 'record_died_ce', 'confidence', 'note']) + '\n')
        for rid, bk, e, ce_str, conf, note in rows:
            if e is None:
                o.write('\t'.join([rid, bk, '', '', '', '', ce_str, conf, note]) + '\n')
            else:
                o.write('\t'.join([rid, bk, e.header.replace('\t', ' '), str(e.line), e.page,
                                   ';'.join(str(x) for x in e.ah), ce_str, conf, note]) + '\n')
    print('records scanned: %d (with a death date: %d)' % (nrec, ndated))
    for bk in ('wafayat', 'alam', 'shadharat'):
        print('%-9s records with exactly one confirmed entry: %5d | ambiguous: %5d | name-only (no confirmed): %5d' % (
            bk, rec_conf[bk], rec_amb[bk], rec_name[bk]))
    print('rows written: %d -> %s' % (len(rows), a.out))
    print('parse notes:', dict(stats), file=sys.stderr)
    print('runtime: %.1fs' % (time.time() - t0))


if __name__ == '__main__':
    main()
