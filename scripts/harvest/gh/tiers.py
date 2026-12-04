"""Tiers B, C and D for the hadith prose generator (founder override of 3 Dec 2026). Tier A is hadith_prose_lib.derive, unchanged.

  A  number-matched hadith-api record, matn identity >= 0.96 (the slug number, or the number the passage record's own provenance
     gives): the verified templates, sentence for sentence.
  B  number-matched record whose matn overlap is 0.60 to 0.96: collection, number, book heading and the grades of the allowed
     graders as 'the record for the same number', no grader named, because identity is unconfirmed.
  C  no hadith-api record (other collections and books): a minimal page from the passage record's own fields and its own source.
  D  a page that exists but is under 1.5 KB: the sentences of A, B or C appended as new sections after the existing text.
Qur'an passage records (quran-*) are never touched.
"""
import re
from pathlib import Path

import yaml

import hadith_prose_lib as L

API_BOOKS = {'bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik', 'nawawi'}
UNIT_AR = {'hadith': 'حديث أو أثر', 'chapter': 'مقطع من كتاب', 'other': 'مقطع', 'poem-line': 'بيت أو أبيات من قصيدة'}
SAFE_REF = re.compile(r'^[A-Za-z0-9:.\-_/ ]{1,40}$')
B_MIN = 0.60


def _prov(y):
    p = y.get('provenance')
    if isinstance(p, dict):
        return str(p.get('source', ''))
    return str(p or '')


def resolve_api(slug):
    """(book, number) of the hadith-api record this passage claims: the slug number for the *-api-N passages, else the
    'edition ara-<book>, hadith N' of its own provenance. None when the record names no hadith-api record."""
    pre = slug.rsplit('-', 1)[0]
    if pre in L.BOOKS:
        _, b, n = L.split_slug(slug)
        return b, n
    y = L.passage_record(slug)
    m = re.search(r'edition ara-([a-z]+), hadith (\d+(?:\.\d+)?)', _prov(y))
    if m and m.group(1) in API_BOOKS:
        key = int(m.group(2)) if '.' not in m.group(2) else m.group(2)
        if str(key) not in L.hadith_api(m.group(1))['rows']:
            return None   # the exact record is not in the dataset: no number and no grade is written
        _KEYS_set(slug, m.group(1), key)
        return m.group(1), key
    return None


def _KEYS_set(slug, book, num):
    L._KEYS[slug] = (book, num)


def identity_cov(slug):
    """-> (worst segment cover, most blocks, reason). Same measure as L.api_identity, but returns the number."""
    r = resolve_api(slug)
    pre, book, num = L.split_slug(slug) if r else (None, None, None)
    api = L.hadith_api(book)
    full = api['texts'].get(str(num))
    if not full:
        return 0.0, 0, 'no record'
    y = L.passage_record(slug)
    hay = ' '.join(L.norm_tokens(full))
    segs = L.segments(str(y.get('text', '')))
    if not segs:
        return 0.0, 0, 'no text'
    worst, nbmax = 1.0, 0
    if str(num) not in api['rows']:
        return 0.0, 0, 'no row'
    for sg in segs:
        t = ' '.join(L.norm_tokens(sg))
        if len(t.replace(' ', '')) < 8:
            return 0.0, 0, 'segment too short'
        cov, nb = L.covered(t, hay)
        worst, nbmax = min(worst, cov), max(nbmax, nb)
    return worst, nbmax, ''


def classify(slug):
    """-> dict(tier 'A'|'B'|'C'|'X', book, num, cov). X = never written (Qur'an record)."""
    if slug.startswith('quran-'):
        return dict(tier='X', why="Qur'an passage record (frozen)")
    r = resolve_api(slug)
    if not r:
        return dict(tier='C')
    cov, nb, why = identity_cov(slug)
    if cov >= L.IDENT_MIN and nb <= 8:
        return dict(tier='A', book=r[0], num=r[1], cov=cov)
    if cov >= B_MIN:
        return dict(tier='B', book=r[0], num=r[1], cov=cov)
    return dict(tier='C', book=r[0], num=r[1], cov=cov, why='record number does not match the matn (cover %.2f)' % cov)


PRINT_REF = re.compile(r'^[0-9][0-9:.\-]*$')
DIVISION = re.compile(r'^kitab-\d+$')


import functools


@functools.lru_cache(maxsize=None)
def work_sources(work):
    p = L.REPO / 'data' / 'work' / (str(work).split('/', 1)[1] + '.yaml')
    if not p.exists():
        return []
    y = yaml.load(open(p, encoding='utf-8'), Loader=yaml.CSafeLoader)
    return [x for x in (y.get('sources') or []) if isinstance(x, str)]


def source_title(src):
    p = L.REPO / 'data' / 'source' / (src.split('/', 1)[1] + '.yaml')
    if not p.exists():
        return ''
    y = yaml.load(open(p, encoding='utf-8'), Loader=yaml.CSafeLoader)
    t = y.get('title') or (y.get('label') or {}).get('ar') or ''
    return re.split(r'\s+[—-]\s+', str(t))[0]


@functools.lru_cache(maxsize=1)
def reviewed_pairs():
    """(work id, source id) -> 'ok' | 'deny', from reviewed_pairs.tsv (each pair read once by eye, 3 Dec 2026)."""
    import csv
    out = {}
    with open(Path(__file__).resolve().parent / 'reviewed_pairs.tsv', encoding='utf-8') as f:
        for r in csv.DictReader(f, delimiter='\t'):
            out[(r['work'], r['source'])] = r['verdict']
    return out


def source_is_works_own(src, work):
    """D7b: the cited source is the named work's OWN source record: the same id, or a
    (work, source) pair reviewed as the same book (the work's first listed source is NOT enough: bibliographic dictionaries head many lists) (a volume or edition of it). A pair reviewed as a different book is refused,
    and so is any pair nobody reviewed."""
    sid, wid = src.split('/', 1)[1], str(work).split('/', 1)[1]
    v = reviewed_pairs().get((wid, sid))
    if v == 'deny':
        return False
    if sid == wid:
        return True
    return v == 'ok'


def cite_source(y):
    """The record's own source for the work it names; None otherwise, and nothing is written."""
    for x in (y.get('sources') or []):
        if isinstance(x, str) and x.startswith('source/') and source_is_works_own(x, y.get('work', '')):
            return x
    return None


def cite_of(y, slug):
    src = cite_source(y)
    if not src:
        return None
    ref = str(y.get('ref', ''))
    loc = ref if SAFE_REF.match(ref) else slug
    return '{cite:%s %s}' % (src.split('/', 1)[1], loc)


def is_division(slug, y):
    return bool(DIVISION.match(str(y.get('ref', ''))))


def derive_B(slug, book, num):
    api = L.hadith_api(book)
    y = L.passage_record(slug)
    row = api['rows'][str(num)]
    ca = L.cite_api(book, num)
    work = '[[%s|%s]]' % (y['work'], L.work_label(y['work']))
    s1 = ['يشير سجل المتحف إلى أن هذا المقطع هو الحديث رقم %s في %s بحسب ترقيم مستودع hadith-api، غير أن نص المقطع لم يطابق نص ذلك الحديث في المستودع مطابقة تامة. %s' % (num, work, ca)]
    heading = api['secs'].get(str(row[2]))
    heading = L.clean_he_text(heading, drop_tashkeel=True) if heading else None
    if heading and L.neutral_book_name(heading) and row[2] not in ('0', 0):
        s1.append('ويقع الحديث ذو هذا الرقم في المستودع في «%s»، ورقمه في ذلك القسم %s. %s' % (heading, row[3], ca))
    secs = [('التعريف بالحديث', [L.wrap_parens(x) for x in s1])]
    gl, rl, _ = L.grades_for(book, num)
    seen = []
    for _, g in gl:
        if g not in seen:
            seen.append(g)
    if seen:
        secs.append(('درجات الحديث ذي الرقم نفسه', [L.wrap_parens('تنشر بيانات مستودع hadith-api للحديث ذي هذا الرقم الدرجات الآتية، من غير تسمية أصحابها لأن تطابق نص المقطع معه لم يتأكد، وهي أحكام أصحابها لا حكم المتحف: %s. %s' % ('؛ '.join(seen), ca))]))
    return dict(sections=secs, he=None, notes=[], dropped=[], book=book, num=num)


def unit_phrase(y):
    """The class phrase for a record's unit. The Muwatta holds sayings and practices beside hadith, so its records are only called
    what the unit says and no more: a narration (hadith unit) or a chapter of the Muwatta; never a hadith, never Malik's own statement."""
    if y.get('work') == 'work/muwatta-malik':
        return {'hadith': 'رواية في الموطأ', 'chapter': 'باب من الموطأ'}.get(y.get('unit'), UNIT_AR.get(y.get('unit')))
    return UNIT_AR.get(y.get('unit'))


def derive_C(slug):
    y = L.passage_record(slug)
    wl = L.work_label(y['work']) if y.get('work') else None
    cite = cite_of(y, slug)
    if not wl or not cite:
        return None
    ref = str(y.get('ref', ''))
    s = []
    if is_division(slug, y):   # D6: a division of the work, not a passage of its text
        s.append('هذا السجل في المتحف قسم من [[%s|%s]] وليس مقطعا من نصه. %s' % (y['work'], wl, cite))
        return dict(sections=[('التعريف بالسجل', [L.wrap_parens(x) for x in s])], he=None, notes=[], dropped=[], book=None, num=None)
    if PRINT_REF.match(ref):   # D5: only a plain number-like reference is printed
        s.append('هذا المقطع مسجل في المتحف من [[%s|%s]]، ومرجعه في سجلاته %s. %s' % (y['work'], wl, ref, cite))
    else:
        s.append('هذا المقطع مسجل في المتحف من [[%s|%s]]. %s' % (y['work'], wl, cite))
    u = unit_phrase(y)
    if u:
        s.append('ويصنفه سجل المتحف بأنه %s. %s' % (u, cite))
    pv = _prov(y)
    if 'Apple Vision OCR' in pv:
        m = re.search(r'(?:\bpage|\bp\.|\bpp\.) ?(\d+)', pv)
        pg = ' من الصفحة %s' % m.group(1) if m else ''
        if 'OCR text not corrected' in pv:   # D8: the record itself says so
            s.append('ونصه في سجل المتحف مقتطف قصير قُرئ آليا%s من نسخة مصورة للكتاب ولم يُصحح. %s' % (pg, cite))
        else:
            s.append('ونصه في سجل المتحف مقروء آليا%s من نسخة مصورة للكتاب. %s' % (pg, cite))
    return dict(sections=[('التعريف بالمقطع', [L.wrap_parens(x) for x in s])], he=None, notes=[], dropped=[], book=None, num=None)


def derive_any(slug):
    """-> dict(tier, sections, ...) or None when nothing may be written."""
    c = classify(slug)
    t = c['tier']
    if t == 'X':
        return None
    if t == 'A':
        d = L.derive(slug)
    elif t == 'B':
        d = derive_B(slug, c['book'], c['num'])
    else:
        d = derive_C(slug)
        if d is None:
            return None
    d['tier'] = t
    return d


def render_sections(d):
    out = []
    for h, sents in d['sections']:
        out += ['## ' + h, ' '.join(sents), '']
    return '\n'.join(out)


def appended(original, d):
    """Tier D: the existing page text unchanged, then the generated sections."""
    return original.rstrip('\n') + '\n\n' + render_sections(d)
