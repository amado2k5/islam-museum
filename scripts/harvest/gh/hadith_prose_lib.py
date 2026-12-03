"""Deterministic Arabic prose for hadith passages (lane gh-harvest). Run with python3 -I.

Every sentence is a template filled from the record's own fields:
  - hadith-api (Younes12345698/hadith-books-data, a pinned copy of fawazahmed0/hadith-api): standard number,
    book heading (sections_ar), number inside the book, Abd al-Baqi number (Muslim), grades by named scholar;
  - HadeethEnc (Arabic 1.8.0): title, grade, takhrij line, reference lines, only when the passage is linked to
    a HadeethEnc hadith by collection and number and the Arabic matn passes the identity check;
  - the museum's own passage record: work, relations to persons and concepts (labels read from their data files).
Nothing is written that is not a template filled with such a field. No hadith or Qur'an text is typed.
"""
import glob
import gzip
import json
import os
import re
from pathlib import Path

import yaml

HARVEST = '/Volumes/exmicroSD/islam-museum-harvest'
HB = HARVEST + '/sources/github/Younes12345698/hadith-books-data/data/v1/books/'
HE_FILE = HARVEST + '/sources/github/Younes12345698/hadeethenc-mirror/data/v1/hadeeths/ar-1.8.0.json.gz'
HE_INDEX = HARVEST + '/sources/github/Younes12345698/hadeethenc-mirror/data/v1/index.json'
REPO = Path(__file__).resolve().parents[3]

# passage id prefix -> hadith-api book
BOOKS = {'bukhari-api': 'bukhari', 'muslim-api': 'muslim', 'abudawud-api': 'abudawud', 'tirmidhi-api': 'tirmidhi',
         'nasai-api': 'nasai', 'ibnmajah-api': 'ibnmajah', 'muwatta-api': 'malik'}
HE_VER = 'v1.8.0'
API_SRC = 'hadith-api-fawazahmed0'

SCHOLARS = {
    'Al-Albani': 'الألباني', 'Muhammad Muhyi Al-Din Abdul Hamid': 'محمد محيي الدين عبد الحميد',
    'Shuaib Al Arnaut': 'شعيب الأرناؤوط', 'Abu Ghuddah': 'أبو غدة', 'Bashar Awad Maarouf': 'بشار عواد معروف',
    'Ahmad Muhammad Shakir': 'أحمد محمد شاكر', 'Zubair Ali Zai': 'زبير علي زئي',
    'Muhammad Fouad Abd al-Baqi': 'محمد فؤاد عبد الباقي', 'Salim al-Hilali': 'سليم الهلالي',
}
# Only these are treated as graders. The dataset also lists the edition editors (Abd al-Baqi for Ibn Majah, Muhyi al-Din for
# Abu Dawud, Abu Ghuddah for Nasai, Ahmad Shakir for Tirmidhi) beside the graders; their "grades" agree with al-Albani on
# 95-96 percent of the hadith, so the dataset most likely carries the edition's grading, not a grader's. They are not named.
GRADERS = {'Al-Albani', 'Zubair Ali Zai', 'Shuaib Al Arnaut', 'Bashar Awad Maarouf', 'Salim al-Hilali'}
# exact grade strings of the dataset -> Arabic wording of the same grade (a vetted closed vocabulary)
GRADES = {
    'Sahih': 'صحيح', 'Daif': 'ضعيف', 'Hasan': 'حسن', 'Hasan Sahih': 'حسن صحيح', 'Very Daif': 'ضعيف جدا',
    'Mawdu': 'موضوع', 'Munkar': 'منكر', 'Shadh': 'شاذ', 'Batil': 'باطل', 'Mursal': 'مرسل',
    'Isnaad Sahih': 'إسناده صحيح', 'Isnaad Hasan': 'إسناده حسن', 'Sahih Isnaad': 'صحيح الإسناد',
    'Hasan Isnaad': 'حسن الإسناد', 'Daif Isnaad': 'ضعيف الإسناد', 'Sanad Daif': 'سنده ضعيف',
    'Very Daif Isnaad': 'ضعيف جدا الإسناد', 'Isnaad Malool': 'إسناده معلول',
    'Sahih Lighairihi': 'صحيح لغيره', 'Hasan Lighairihi': 'حسن لغيره', 'Sahih Hadith': 'حديث صحيح',
    'Sahih Matn': 'صحيح المتن', 'Sahih Mutawatir': 'صحيح متواتر',
    'Sahih Maqtu': 'صحيح مقطوع', 'Sahih Muquf': 'صحيح موقوف', 'Sahih Isnaad Maqtu': 'صحيح الإسناد مقطوع',
    'Sahih Isnaad Mauquf': 'صحيح الإسناد موقوف', 'Maqtu': 'مقطوع', 'Mauquf': 'موقوف',
    'Daif Maqtu': 'ضعيف مقطوع', 'Daif Muquf': 'ضعيف موقوف', 'Hasan Maqtu': 'حسن مقطوع',
    'Daif Isnaad Maqtu': 'ضعيف الإسناد مقطوع', 'Daif Munkar': 'ضعيف منكر', 'Munkar Daif': 'منكر ضعيف',
    'Hasan Sahih Isnaad': 'حسن صحيح الإسناد', 'Sahih Isnaad Mursal': 'صحيح الإسناد مرسل',
    'Mauquf Sahih': 'موقوف صحيح', 'Maqtu Sahih': 'مقطوع صحيح', 'Mauquf Daif': 'موقوف ضعيف',
    'Maqtu Daif': 'مقطوع ضعيف', 'Mauquf Hasan': 'موقوف حسن', 'Maqtu Hasan': 'مقطوع حسن',
    'Mauquf Sahih Lighairihi': 'موقوف صحيح لغيره', 'Mauquf Hasan Lighairihi': 'موقوف حسن لغيره',
    'Maqtu Sahih Lighairihi': 'مقطوع صحيح لغيره', 'Isnaad Daif': 'إسناده ضعيف', 'Mauquf Munkar': 'موقوف منكر',
    'Sahih Muslim': 'في صحيح مسلم', 'Sahih Bukhari': 'في صحيح البخاري',
    'Sahih - Agreed Upon': 'صحيح متفق عليه', 'Sahih - Bukhari And Muslim': 'صحيح في البخاري ومسلم',
    'Isnaad Sahih Agreed Upon': 'إسناده صحيح متفق عليه', 'Isnaad Sahih Sahih Muslim': 'إسناده صحيح وفي صحيح مسلم',
    'Isnaad Sahih Sahih Bukhari': 'إسناده صحيح وفي صحيح البخاري',
    'Isnaad Sahih Bukhari And Muslim': 'إسناده صحيح وفي البخاري ومسلم',
    'Isnaad Hasan Sahih Muslim': 'إسناده حسن وفي صحيح مسلم',
}
GRADE_REFS = re.compile(r'^Sahih Bukhari \((\d+)\)(?: Sahih Muslim \((\d+)\))?$')
GRADE_REF_M = re.compile(r'^Sahih Muslim \((\d+)\)$')

HON_RE = re.compile(
    r'ﷺ|صلى الله عليه وسلم|صلى الله عليه و سلم|صلى الله عليهما وسلم|صلى الله عليه وآله وسلم|صلى الله عليهم وسلم|'
    r'صلى الله وسلم عليه|عليه الصلاة والسلام|عليه السلام|عليها السلام|عليهما السلام|عليهم السلام|رضي الله عنهما|'
    r'رضي الله عنهم|رضي الله عنهن|رضي الله عنه|رضي الله عنها|رضي الله تعالى عنه|رضي الله تعالى عنها|'
    r'رحمه الله تعالى|رحمه الله|رحمها الله|تبارك وتعالى|عز وجل|عليه الصلاة و السلام|صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ|'
    r'رَضِيَ اللَّهُ عَنْهُ|رَضِيَ اللَّهُ عَنْهَا|رَضِيَ اللَّهُ عَنْهُمَا|رَضِيَ اللَّهُ عَنْهُمْ')
HON_FORBIDDEN = re.compile(r'صلى الله|رضي الله|عليه السلام|عليه الصلاة|رحمه الله|ﷺ|صلى اللَّه|رضي اللَّه')
SENS_STEMS = ('حرم', 'حرام', 'تحريم', 'يحل', 'تحل', 'يجوز', 'تجوز', 'واجب', 'وجوب', 'فرض', 'كفر', 'كافر', 'مرتد', 'لعن', 'قتل',
              'اقتل', 'يقتل', 'تقتل', 'فاقتل', 'قاتل', 'تقاتل', 'قتال', 'حرب', 'محارب', 'غزو', 'جهاد', 'حدود', 'عقوب', 'عذب',
              'عذاب', 'جلد', 'رجم', 'قطع', 'ضرب', 'سفك', 'دماء', 'يهود', 'نصاري', 'كفار', 'مشرك', 'منافق', 'يستحل', 'بغي',
              'باغي', 'خوارج', 'فتنه', 'ردة', 'سبي', 'اسر', 'جزيه', 'ذمه', 'ذمي', 'صلب', 'نفي', 'ثار', 'قصاص', 'ديه', 'شرك')
SENS_EXACT = {'حد', 'دم', 'النار', 'نار', 'امر', 'نهي', 'نهى', 'اهل'}
RULING_RE = re.compile(r'حرام|تحريم|يحرم|لا يجوز|يجوز|لا يحل|واجب|وجوب|كفر|كافر|مرتد|لعن|فرض|الحدود|عقوبة')
ISOL_OPEN, ISOL_CLOSE = '⁦', '⁩'
AR = '؀-ۿ'

_NORM_TASHKEEL = re.compile('[ً-ٰٟـ‏‎ۖ-ۭ]')


_DIA = '[\u064B-\u065F\u0670\u0640]*'
_VAR = {'ي': '[يى]', 'ى': '[يى]', 'ا': '[اأإآٱ]', 'ه': '[هة]', 'ة': '[هة]'}
HON_PHRASES = [
    r'صلي الله عليه و ?سلم', r'صلي الله عليهما و ?سلم', r'صلي الله عليهم و ?سلم', r'صلي الله عليه واله و ?سلم',
    r'صلي الله عليها و ?سلم', r'عليه الصلاه و ?السلام', r'عليه السلام', r'عليها السلام', r'عليهما السلام', r'عليهم السلام',
    r'ر?ضي الله (?:تعالي )?عن(?:هما|هم|هن|ها|ه)', r'رحمه الله(?: تعالي)?', r'رحمها الله', r'رحمهم الله',
    r'تبارك و ?تعالي', r'سبحانه و ?تعالي', r'عز و ?جل', r'جل جلاله']


def _fuzzy(p):
    out = []
    i = 0
    while i < len(p):
        c = p[i]
        if c == '\\' or c in '?()|[]:+*':
            out.append(c)
            if c == '\\' and i + 1 < len(p):
                out.append(p[i + 1])
                i += 1
            i += 1
            continue
        if c == ' ' and p[i + 1:i + 2] == '?':
            out.append('[ \u00a0]*')
            i += 1
        elif c == ' ':
            out.append('[ \u00a0]+')
        elif c == '?' :
            out.append(c)
        else:
            out.append(_VAR.get(c, c) + _DIA)
        i += 1
    return ''.join(out)


HON_FUZZY = re.compile('(?:' + '|'.join(_fuzzy(x) for x in HON_PHRASES) + ')|ﷺ')
ALLAH_TAALA = re.compile('(ال[لّ]' + _DIA + 'ه?)' + r'\s+ت[عَ]*ا?ل[يى]' , re.U)


def strip_hon(s):
    """Remove every typed honorific variant (any spelling of alef/ya/ta marbuta, with or without diacritics)."""
    s = HON_FUZZY.sub(' ', s)
    s = re.sub(r'(الل[\u064B-\u065F\u0670\u0651]*ه[\u064B-\u065F\u0670]*)\s+تعال[يى][\u064B-\u065F\u0670]*', r'\1', s)
    s = re.sub(r'\s*ـ\s*', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


HON_NORM_DETECT = re.compile(
    r'(?:' + '|'.join(HON_PHRASES) + r')|الله تعالي|صلي الله|رضي الله|رحمه الله|عليه السلام|عليه الصلاه|ﷺ')


def has_hon(s):
    """True when any honorific variant survives in s (checked on the normalised spelling, so alef maqsura and ya match)."""
    t = _NORM_TASHKEEL.sub('', s)
    t = re.sub('[إأآٱ]', 'ا', t).replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[\u200b-\u200f\u00a0]', ' ', t)
    t = re.sub(r'\s+', ' ', t)
    return bool(HON_NORM_DETECT.search(t))


HON_NORM = re.compile(
    r'صلي الله عليه و ?سلم|صلي الله عليهما وسلم|صلي الله عليهم وسلم|صلي الله عليه واله وسلم|عليه الصلاه و ?السلام|'
    r'عليه السلام|عليها السلام|عليهما السلام|عليهم السلام|(?:ر?ضي|رضي) الله (?:تعالي )?عن(?:ه|ها|هما|هم|هن)(?= |$)|'
    r'رحمه الله(?: تعالي)?|رحمها الله|رحمهم الله|تبارك و ?تعالي|عز و ?جل|ـ')


def norm_tokens(s, drop_hon=True):
    """Normalised word list: diacritics and tatweel removed, alef/ya/ta marbuta unified, honorific formulas removed."""
    s = s.replace('\u200f', ' ').replace('\u200e', ' ').replace('ﷺ', ' ')
    t = _NORM_TASHKEEL.sub('', s)
    t = re.sub('[إأآٱ]', 'ا', t).replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub('[^ء-ي ]', ' ', t)
    t = re.sub(r'\s+', ' ', t)
    if drop_hon:
        t = HON_NORM.sub(' ', t)
    return t.split()


STOP = set('حدثنا حدثني اخبرنا اخبرني انبانا قال قالت قلت عن بن ابن ابي ابو ابا انه انها ان كان كانت من في على الى الله رسول يقول سمعت'
           ' ثم ما لا هو هي هذا هذه الذي التي يعني و'.split())


def distinctive(tokens):
    return {t for t in tokens if t not in STOP and len(t) >= 3}


def wrap_parens(s):
    """Wrap every parenthetical that holds Arabic script as LRI ( ... ) PDI (idempotent)."""
    def rep(m):
        return ISOL_OPEN + '(' + m.group(1) + ')' + ISOL_CLOSE
    return re.sub('(?<!' + ISOL_OPEN + r')\(([^()]*[' + AR + r'][^()]*)\)(?!' + ISOL_CLOSE + ')', rep, s)


# ----------------------------------------------------------------------------------------------
# sources (loaded lazily, cached)
_cache = {}


def hadith_api(book):
    if book in _cache:
        return _cache[book]
    c = json.loads(gzip.open(glob.glob(HB + book + '/core.*')[0]).read())
    a = json.loads(gzip.open(glob.glob(HB + book + '/ara-*')[0]).read())
    rows = {r[0]: r for r in c['h']}
    texts = dict(zip(a['n'], a['t']))
    secs = a['sections_ar']
    out = dict(rows=rows, S=c['S'], G=c['G'], texts=texts, secs=secs)
    _cache[book] = out
    return out


def he_records():
    if 'he' in _cache:
        return _cache['he']
    d = json.loads(gzip.open(HE_FILE).read())
    out = {}
    for r in d['rows']:
        rec = dict(zip(d['fields'], r))
        ref, intro, cats = d['extra'].get(rec['id'], ['', '', []])
        rec['reference'] = ref
        out[str(rec['id'])] = rec
    _cache['he'] = out
    return out


BKNAME = {'صحيح البخاري': 'bukhari', 'صحيح مسلم': 'muslim'}


def he_cited(ref):
    """{book: set(numbers)} from reference lines such as 'صحيح مسلم (4/ 2074) (2699).' (volume/page, then the number)."""
    out = {}
    for line in re.split(r'\n', ref):
        line = re.sub(r'^[\d\s\-–]+', '', line.strip()).strip()
        for name, b in BKNAME.items():
            if line.startswith(name):
                m = re.match(r'^' + re.escape(name) + r'\s*\(\s*\d+\s*/\s*\d+\s*\)\s*\(([^()]*)\)', line)
                if m:
                    t = m.group(1)
                    ns = set()
                    for a, c in re.findall(r'(\d+)\s*[-–]\s*(\d+)', t):
                        a, c = int(a), int(c)
                        if 0 <= c - a < 30:
                            ns |= set(range(a, c + 1))
                    ns |= {int(x) for x in re.findall(r'\d+', t)}
                    out.setdefault(b, set()).update(ns)
    return out


def he_index():
    """(book, number) -> [HadeethEnc ids] where the Encyclopedia's own reference lines cite that number.
    Bukhari numbers are the standard (Fath al-Bari) numbers; Muslim numbers are Abd al-Baqi numbers."""
    if 'heidx' in _cache:
        return _cache['heidx']
    idx = {}
    for hid, rec in he_records().items():
        for b, ns in he_cited(rec['reference']).items():
            for n in ns:
                idx.setdefault((b, n), []).append(hid)
    _cache['heidx'] = idx
    return idx


def muslim_ab(num):
    r = hadith_api('muslim')['rows'].get(str(num))
    if not r or r[1] in (None, ''):
        return None
    v = float(r[1])
    return int(v) if v >= 1 else None


def passage_record(slug):
    return yaml.load(open(REPO / 'data' / 'passage' / (slug + '.yaml'), encoding='utf-8'), Loader=yaml.CSafeLoader)


def label_ar(target):
    cls, slug = target.split('/', 1)
    p = REPO / 'data' / cls / (slug + '.yaml')
    if not p.exists():
        return None
    y = yaml.load(open(p, encoding='utf-8'), Loader=yaml.CSafeLoader)
    lab = (y.get('label') or {}).get('ar')
    return lab


def work_label(work):
    return label_ar(work)


def split_slug(slug):
    pre, num = slug.rsplit('-', 1)
    return pre, BOOKS[pre], int(num)


# ----------------------------------------------------------------------------------------------
# identity checks

def segments(text):
    return [s for s in re.split('[…]|\\.\\.\\.', text) if s.strip()]


def covered(seg, hay):
    """Share of the letters of seg that lie in matching blocks of hay (SequenceMatcher on letters only)."""
    import difflib
    a, b = seg.replace(' ', ''), hay.replace(' ', '')
    if not a:
        return 0.0
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    blocks = [m for m in sm.get_matching_blocks() if m.size]
    return sum(m.size for m in blocks) / len(a), len(blocks)


IDENT_MIN = 0.96


def api_identity(slug):
    """Passage matn excerpt must lie inside the hadith-api Arabic record of the same collection and number.
    Each excerpt segment (the museum text, honorifics left out, '...' marks gaps) must be covered at least 96 percent
    by a few matching blocks of the record, which tolerates the stray letters honorific removal leaves behind."""
    pre, book, num = split_slug(slug)
    api = hadith_api(book)
    full = api['texts'].get(str(num))
    if full is None:
        return False, 'no record %s %d in hadith-api' % (book, num)
    y = passage_record(slug)
    hay = ' '.join(norm_tokens(full))
    segs = segments(y.get('text', ''))
    if not segs:
        return False, 'passage has no text'
    for sg in segs:
        t = ' '.join(norm_tokens(sg))
        if len(t.replace(' ', '')) < 8:
            return False, 'excerpt segment too short to confirm'
        cov, nb = covered(t, hay)
        if cov < IDENT_MIN or nb > 8:
            return False, 'matn excerpt not found inside hadith-api record (cover %.2f, %d blocks)' % (cov, nb)
    return True, ''


def he_overlap(slug, hid):
    y = passage_record(slug)
    p = distinctive(norm_tokens(y.get('text', '')))
    h = set(norm_tokens(he_records()[hid]['hadith_text']))
    if len(p) < 6:
        return 0.0, len(p)
    return len(p & h) / len(p), len(p)


HE_MIN_SHARE = 0.60


def he_link(slug):
    """HadeethEnc id for this passage by collection and number (Bukhari, Muslim), confirmed by the matn; else None."""
    pre, book, num = split_slug(slug)
    if book not in ('bukhari', 'muslim'):
        return None, 'collection not cited by number in HadeethEnc'
    key = num if book == 'bukhari' else muslim_ab(num)
    if key is None:
        return None, 'no Abd al-Baqi number'
    cands = he_index().get((book, key), [])
    if not cands:
        return None, 'no HadeethEnc hadith cites this number'
    best = None
    for hid in cands:
        sh, n = he_overlap(slug, hid)
        if best is None or sh > best[0]:
            best = (sh, hid, n)
    if best[0] >= HE_MIN_SHARE:
        return best[1], '%.2f' % best[0]
    return None, 'number cited by HadeethEnc %s but matn overlap %.2f below %.2f (%d distinctive words)' % (best[1], best[0], HE_MIN_SHARE, best[2])


# ----------------------------------------------------------------------------------------------
# sentence templates

def cite_api(book, num):
    return '{cite:%s ara-%s %d}' % (API_SRC, book, num)


def cite_he(hid):
    return '{cite:hadeethenc %s %s}' % (hid, HE_VER)


_QURAN = {}


def skel(s):
    """Consonant skeleton words (alef and hamza carriers dropped) so Uthmani spelling and ordinary spelling compare equal."""
    out = []
    for w in norm_tokens(s):
        w = re.sub('[اءؤئأإآٱىـ]', '', w)
        if w:
            out.append(w)
    return out


def quran_corpus():
    """Normalised text of every frozen Qur'an passage record (data/passage/quran-*.yaml): the Tanzil text."""
    if 'q' not in _QURAN:
        parts = []
        for f in (REPO / 'data' / 'passage').glob('quran-*.yaml'):
            y = yaml.load(open(f, encoding='utf-8'), Loader=yaml.CSafeLoader)
            parts.append(' '.join(skel(str(y.get('text', '')))))
        _QURAN['q'] = ' ' + ' | '.join(parts) + ' '
    return _QURAN['q']


def is_verse(s):
    """True when s has braces or any window of 3 to 4 consecutive words lies in the Tanzil text."""
    if re.search(r'[{}\[\]﴿﴾]', s):
        return True
    t = skel(s)
    if len(t) < 3:
        return False
    w = 4 if len(t) >= 4 else 3
    q = quran_corpus()
    return any((' ' + ' '.join(t[i:i + w]) + ' ') in q for i in range(len(t) - w + 1))


def sensitive_title(s):
    """Titles that are a command, a question, a fragment, a ruling, or about killing, fighting or punishment are not quoted."""
    if is_verse(s) or RULING_RE.search(s):
        return True
    t = norm_tokens(s)
    if len(t) < 4 or s.strip().endswith(('؟', '?', '!')) or t[0] in ('لا', 'ولا', 'الا', 'ا', 'يا', 'فلا'):
        return True
    return any(x in SENS_EXACT or x.startswith(SENS_STEMS) or any(x.startswith('ال' + st) or x.startswith('و' + st) or x.startswith('ف' + st) or x.startswith('لا' + st) for st in SENS_STEMS) for x in t)


def clean_he_text(s, drop_tashkeel=False):
    """HadeethEnc line made safe to quote: honorific formulas removed. Returns None when it cannot be quoted."""
    s = strip_hon(s)
    s = re.sub('[\u200b\u200c\u200d\u200e\u200f\ufeff]', '', s)
    s = re.sub(r'-\s*-', ' ', s)
    s = re.sub(r'\(\s*\)', ' ', s)
    s = _NORM_TASHKEEL.sub('', s) if drop_tashkeel else s
    s = re.sub(r'\s+', ' ', s).strip(' -–')
    if not s or HON_FORBIDDEN.search(s) or has_hon(s):
        return None
    if re.search(r'…|\.\.|[﴿﴾«»"“”]', s):
        return None
    if s.count('(') != s.count(')'):
        return None
    return wrap_parens(s)


def grade_ar(c_g, name):
    if name in GRADES:
        return GRADES[name]
    m = GRADE_REFS.match(name)
    if m:
        out = 'في صحيح البخاري برقم %s' % m.group(1)
        if m.group(2):
            out += ' وصحيح مسلم برقم %s' % m.group(2)
        return out
    m = GRADE_REF_M.match(name)
    if m:
        return 'في صحيح مسلم برقم %s' % m.group(1)
    return None


def is_ref_grade(name):
    return bool(name in ('Sahih Muslim', 'Sahih Bukhari') or GRADE_REFS.match(name) or GRADE_REF_M.match(name))


def grades_for(book, num):
    api = hadith_api(book)
    r = api['rows'].get(str(num))
    grades, refs, dropped = [], [], []
    if not r:
        return grades, refs, dropped
    for si, gi in r[4]:
        sc = api['S'][si]
        gn = api['G'][gi][0]
        a = grade_ar(api['G'], gn)
        if sc not in GRADERS:
            dropped.append((sc, gn, 'not a grader (edition editor or unmapped)'))
        elif a is None:
            dropped.append((sc, gn, 'unmapped grade'))
        elif is_ref_grade(gn):
            refs.append((SCHOLARS[sc], a))
        else:
            grades.append((SCHOLARS[sc], a))
    return grades, refs, dropped


def he_refs(ref):
    out = []
    for nm, key in (('صحيح البخاري', 'bukhari'), ('صحيح مسلم', 'muslim')):
        m = re.search(nm + r' \([^)]*\) \((\d+)\)', ref)
        if m:
            out.append('%s برقم %s' % (nm, m.group(1)))
    return ' و'.join(out)


def neutral_book_name(h):
    """A book name from the edition's own fixed list of books: short, and of the form 'كتاب ...' (or the introduction)."""
    w = h.split()
    return 0 < len(w) <= 6 and (w[0] == 'كتاب' or h == 'المقدمة')


def derive(slug):
    """-> dict(sections=[(heading, [sentence, ...])], he=hid|None, notes=[...], dropped=[...]). Every sentence ends in a cite token."""
    pre, book, num = split_slug(slug)
    api = hadith_api(book)
    y = passage_record(slug)
    row = api['rows'][str(num)]
    ca = cite_api(book, num)
    notes, dropped = [], []
    wl = work_label(y['work'])
    work = '[[%s|%s]]' % (y['work'], wl)
    secs = []

    # 1 identity
    s1 = ['هذا المقطع هو الحديث رقم %d في %s بحسب ترقيم مستودع hadith-api. %s' % (num, work, ca)]
    sec_id = row[2]
    heading = api['secs'].get(str(sec_id))
    heading = clean_he_text(heading, drop_tashkeel=True) if heading else None
    if heading and not neutral_book_name(heading):
        heading = None
    if heading and sec_id not in ('0', 0):
        s1.append('ويقع في «%s» بحسب تقسيم المستودع، ورقمه في ذلك القسم %s. %s' % (heading, row[3], ca))
    if book == 'muslim':
        ab = muslim_ab(num)
        if ab is not None:
            s1.append('ورقمه في ترقيم محمد فؤاد عبد الباقي %d. %s' % (ab, ca))
    secs.append(('التعريف بالحديث', [wrap_parens(x) for x in s1]))

    # 2 HadeethEnc
    hid, why = he_link(slug)
    if hid:
        rec = he_records()[hid]
        he = []
        # The Encyclopedia's title is never quoted: it is mostly the hadith's own wording (or a command or ruling).
        g = clean_he_text(rec['grade'].strip()) if rec['grade'].strip() else None
        t = clean_he_text(rec['takhrij'].strip()) if rec['takhrij'].strip() else None
        refs = he_refs(rec['reference'])
        if g and t:
            extra = ('، وتذكر في مراجعها ' + refs) if refs else ''
            opener = 'تصف موسوعة الأحاديث النبوية المترجمة'
            he.append('%s هذا الحديث بأنه %s، وتورد تخريجه بعبارة «%s»%s؛ وهذه عبارة الموسوعة نفسها لا حكم المتحف. %s' % (opener, g, t, extra, cite_he(hid)))
        sh, n = he_overlap(slug, hid)
        he.append('%sربط المقطع بالحديث رقم %s في الموسوعة قائم على اتفاق الرقم في مراجعها وعلى اتفاق الألفاظ المميزة لمتن المقطع مع نص الموسوعة. %s' % ('و' if he else '', hid, cite_he(hid)))
        secs.append(('عند موسوعة الأحاديث النبوية المترجمة', [wrap_parens(x) for x in he]))
    else:
        hid = None

    # 3 grades by named grader (genuine graders only) and their cross-references
    gl, rl, dropped = grades_for(book, num)
    gs = []
    if gl:
        gs.append('درجات العلماء، ما أمكن نقله منها، كما تنشرها بيانات مستودع hadith-api لكل عالم باسمه، وهي أحكام أصحابها لا حكم المتحف: %s. %s' % ('؛ '.join('%s: %s' % x for x in gl), ca))
    if rl:
        gs.append('%s بيانات مستودع hadith-api، فيما نسبته إلى العلماء المسمين، إلى مراجع تخريج لا إلى درجات: %s. %s' % ('وتحيل' if gl else 'تحيل', '؛ '.join('%s: %s' % x for x in rl), ca))
    if gs:
        secs.append(('درجات العلماء', [wrap_parens(x) for x in gs]))

    # The museum's own relations (persons, concepts) are deliberately not turned into prose: they come from keyword
    # detectors and can be spurious for a given matn, so they are not restated as facts about the hadith.
    return dict(sections=secs, he=hid, he_note=why, notes=notes, dropped=dropped, book=book, num=num)


def render(slug, d):
    out = ['---', 'id: passage/%s' % slug, 'lang: ar', 'source_lang: ar', 'translators: []', '---']
    for h, sents in d['sections']:
        out.append('## ' + h)
        out.append(' '.join(sents))
        out.append('')
    return '\n'.join(out)
