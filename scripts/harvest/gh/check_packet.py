"""Re-derives every sentence of every generated hadith page from the source record; fails on any it cannot.

  python3 -I scripts/harvest/gh/check_packet.py <packet dir>

Two independent layers:
  1. membership: the page's headings and sentences must equal, in order, what the generator derives afresh from the sources;
  2. facts: each sentence is re-read against the raw source files (hadith-api core and Arabic edition, HadeethEnc Arabic file,
     the museum's data records) with its own small parsers, not through the generator's templates.
Exit code 0 only when every sentence of every page is re-derived.
"""
import glob
import gzip
import json
import re
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L

CITE = re.compile(r'\{cite:([a-z0-9-]+) ([^{}]+)\}')
LRI, PDI = '⁦', '⁩'
AR = '؀-ۿ'
INV_SCH = {v: k for k, v in L.SCHOLARS.items()}
INV_GR = {v: k for k, v in L.GRADES.items()}


def raw_core(book):
    return json.loads(gzip.open(glob.glob(L.HB + book + '/core.*')[0]).read())


def raw_ara(book):
    a = json.loads(gzip.open(glob.glob(L.HB + book + '/ara-*')[0]).read())
    return a


def raw_he():
    d = json.loads(gzip.open(L.HE_FILE).read())
    return {str(dict(zip(d['fields'], r))['id']): dict(zip(d['fields'], r)) for r in d['rows']}, d['extra']


def split_sentences(par):
    return [x for x in re.split(r'(?<=\})\s+', par.strip()) if x]


def parse_page(text):
    m = re.match(r'^---\nid: passage/([a-z0-9-]+)\nlang: ar\nsource_lang: ar\ntranslators: \[\]\n---\n(.*)$', text, re.S)
    if not m:
        return None, None
    slug, body = m.group(1), m.group(2)
    secs = []
    for blk in re.split(r'^## ', body, flags=re.M):
        blk = blk.strip('\n')
        if not blk:
            continue
        head, _, par = blk.partition('\n')
        secs.append((head.strip(), split_sentences(par)))
    return slug, secs


def undo_wrap(s):
    return s.replace(LRI, '').replace(PDI, '')


def check_page(path, he_raw, he_extra, core_cache, ara_cache):
    errs = []
    text = Path(path).read_text(encoding='utf-8')
    slug, secs = parse_page(text)
    if slug is None:
        return ['frontmatter or shape not as the generator writes it']
    if Path(path).stem != slug:
        errs.append('file name differs from id')
    pre, book, num = L.split_slug(slug)

    # ---- layer 1: membership against a fresh derivation
    ok, why = L.api_identity(slug)
    if not ok:
        errs.append('identity check fails: ' + why)
        return errs
    d = L.derive(slug)
    want = d['sections']
    if [h for h, _ in secs] != [h for h, _ in want]:
        errs.append('headings differ: %s vs %s' % ([h for h, _ in secs], [h for h, _ in want]))
    wm = dict(want)
    for h, sents in secs:
        for s in sents:
            if s not in wm.get(h, []):
                errs.append('sentence not re-derivable under "%s": %s' % (h, s[:90]))
        for s in wm.get(h, []):
            if s not in sents:
                errs.append('derivable sentence missing under "%s": %s' % (h, s[:90]))

    # ---- layer 2: facts against the raw files
    if book not in core_cache:
        core_cache[book] = raw_core(book)
        ara_cache[book] = raw_ara(book)
    core, ara = core_cache[book], ara_cache[book]
    row = [r for r in core['h'] if r[0] == str(num)]
    if len(row) != 1:
        errs.append('no unique hadith-api row for %s %d' % (book, num))
        return errs
    row = row[0]
    allsents = [s for _, ss in secs for s in ss]
    for h, ss in secs:
        if ss and ss[0].startswith('و'):
            errs.append('section "%s" opens with a dangling conjunction: %s' % (h, ss[0][:40]))
    for s in allsents:
        cites = CITE.findall(s)
        if len(cites) != 1 or not s.endswith('}'):
            errs.append('sentence must end in exactly one cite token: ' + s[:60])
            continue
        src, loc = cites[0]
        if src == L.API_SRC:
            if loc != 'ara-%s %d' % (book, num):
                errs.append('api cite locator wrong: ' + loc)
        elif src == 'hadeethenc':
            if not re.fullmatch(r'\d+ v1\.8\.0', loc):
                errs.append('hadeethenc cite locator wrong: ' + loc)
            elif loc.split()[0] not in he_raw:
                errs.append('HadeethEnc id not in the source file: ' + loc)
        else:
            errs.append('unknown cite source ' + src)
        body = undo_wrap(CITE.sub('', s))
        if HON_FORBIDDEN_RE.search(body) or L.has_hon(body):
            errs.append('honorific formula in sentence: ' + s[:60])
        if re.search(r'…|\.\.|[﴿﴾{}]', body):
            errs.append('ellipsis or Qur\'an marker in sentence')
        # every Arabic parenthesis wrapped
        if re.search('(?<!' + LRI + r')\([^()]*[' + AR + r'][^()]*\)', s):
            errs.append('unwrapped Arabic parenthesis')
        if re.search(r'[A-Za-z]', re.sub(r'\[\[[^\]]*\]\]', '', body).replace('hadith-api', '')):
            errs.append('Latin letters in prose: ' + body[:60])
        # facts
        m = re.match(r'^هذا المقطع هو الحديث رقم (\d+) في \[\[(work/[a-z0-9-]+)\|', s)
        if m:
            if int(m.group(1)) != num:
                errs.append('number differs from passage id')
            y = yaml.load(open(L.REPO / 'data/passage' / (slug + '.yaml'), encoding='utf-8'), Loader=yaml.CSafeLoader)
            if y['work'] != m.group(2):
                errs.append('work differs from the passage record')
        m = re.match(r'^ويقع في «(.*)» بحسب تقسيم المستودع، ورقمه في ذلك القسم (\d+)\.', s)
        if m:
            sec_ar = json.loads(json.dumps(ara['sections_ar'])) if isinstance(ara['sections_ar'], dict) else {}
            if L.norm_tokens(undo_wrap(m.group(1))) != L.norm_tokens(sec_ar.get(row[2], '')):
                errs.append('book heading differs from sections_ar of the edition')
            if m.group(2) != str(row[3]):
                errs.append('in-section number differs from the core row')
        m = re.match(r'^ورقمه في ترقيم محمد فؤاد عبد الباقي (\d+)\.', s)
        if m:
            if book != 'muslim' or int(float(row[1])) != int(m.group(1)):
                errs.append('Abd al-Baqi number differs from the core row')
        for lead, kind in (('^درجات العلماء، ما أمكن نقله منها، كما تنشرها بيانات مستودع hadith-api لكل عالم باسمه، وهي أحكام أصحابها لا حكم المتحف: ', 'grades'),
                           ('^(?:و)?تحيل بيانات مستودع hadith-api، فيما نسبته إلى العلماء المسمين، إلى مراجع تخريج لا إلى درجات: ', 'refs')):
            m = re.match(lead + r'(.*)\. \{cite', s, re.S)
            if not m:
                continue
            got = []
            for part in undo_wrap(m.group(1)).split('؛ '):
                sc, _, gr = part.partition(': ')
                got.append((sc, gr))
            exp = []
            for si, gi in row[4]:
                sc = core['S'][si]
                gn = core['G'][gi][0]
                ga = L.grade_ar(None, gn)
                if sc in L.GRADERS and ga and L.is_ref_grade(gn) == (kind == 'refs'):
                    exp.append((L.SCHOLARS[sc], ga))
            if got != exp:
                errs.append('%s differ from the core row: %s vs %s' % (kind, got, exp))
            for sc, gr in got:
                if sc not in {L.SCHOLARS[x] for x in L.GRADERS}:
                    errs.append('named person is not a genuine grader: ' + sc)
        m = re.match(r'^تعنون موسوعة الأحاديث النبوية المترجمة هذا الحديث بقولها: «(.*)»\. \{cite:hadeethenc (\d+) ', s, re.S)
        if m:
            raw = he_raw[m.group(2)]['title']
            if L.sensitive_title(raw):
                errs.append('quoted title is a verse, command, ruling or sensitive title')
            if L.is_verse(undo_wrap(m.group(1))):
                errs.append("quoted title is Qur'an text")
            q = undo_wrap(m.group(1))
            if q not in re.sub(r'\s+', ' ', L.strip_hon(raw)).replace('  ', ' ') and ' '.join(q.split()) not in ' '.join(L.strip_hon(raw).split()):
                # honorific removal can leave tidy-up differences; compare on word lists
                qw = [w for w in q.split() if re.search('[' + AR + ']', w)]
                rw = set(L.norm_tokens(raw))
                if not all(x in rw for x in L.norm_tokens(q)):
                    errs.append('quoted title not found in the HadeethEnc title')
            _link_facts(slug, book, num, m.group(2), he_raw, he_extra, errs)
        rest = re.sub(r'(?:وتورد تخريجه بعبارة|ويقع في) «[^»]*»', '', s)
        if s.startswith('تعنون') or '«' in rest or '»' in rest:
            errs.append('a quoted title or other quotation (only the takhrij phrase and the book name may be quoted): ' + s[:60])
        if 'هؤلاء' in s:
            errs.append('sentence refers to a missing antecedent: ' + s[:60])
        m = re.match(r'^(?:تصف موسوعة الأحاديث النبوية المترجمة) هذا الحديث بأنه (.*)، وتورد تخريجه بعبارة «(.*?)»', s)
        if m:
            hid = re.search(r'hadeethenc (\d+)', s).group(1)
            if undo_wrap(m.group(1)) != L.strip_hon(he_raw[hid]['grade']).strip():
                errs.append('HadeethEnc grade differs from the source')
            if undo_wrap(m.group(2)) != L.strip_hon(he_raw[hid]['takhrij']).strip():
                errs.append('HadeethEnc takhrij differs from the source')
            _link_facts(slug, book, num, hid, he_raw, he_extra, errs)
        m = re.match(r'^و?ربط المقطع بالحديث رقم (\d+) ', s)
        if m:
            _link_facts(slug, book, num, m.group(1), he_raw, he_extra, errs)
    return errs


HON_FORBIDDEN_RE = L.HON_FORBIDDEN


def _link_facts(slug, book, num, hid, he_raw, he_extra, errs):
    """The HadeethEnc hadith's own reference lines must cite this number, and the matn overlap must hold."""
    ref = he_extra.get(hid, ['', '', []])[0]
    cited = L.he_cited(ref).get(book, set())
    key = num if book == 'bukhari' else None
    if book == 'muslim':
        core = raw_core('muslim')
        r = [x for x in core['h'] if x[0] == str(num)][0]
        key = int(float(r[1]))
    if book not in ('bukhari', 'muslim') or key not in cited:
        errs.append('HadeethEnc %s does not cite %s %s by number' % (hid, book, key))
    sh, n = L.he_overlap(slug, hid)
    if sh < L.HE_MIN_SHARE:
        errs.append('matn overlap %.2f below threshold' % sh)


def main():
    pk = Path(sys.argv[1])
    he_raw, he_extra = raw_he()
    core_cache, ara_cache = {}, {}
    man = yaml.safe_load(open(pk / 'manifest.yaml', encoding='utf-8'))
    files = sorted((pk / 'files' / 'content' / 'ar' / 'passage').glob('*.md'))
    names = {'passage/' + f.stem for f in files}
    bad = 0
    if names != set(man['entities']):
        print('FAIL manifest entities differ from the files')
        bad += 1
    total = 0
    for f in files:
        errs = check_page(f, he_raw, he_extra, core_cache, ara_cache)
        txt = f.read_text(encoding='utf-8')
        total += sum(len(s) for _, s in parse_page(txt)[1] or [])
        if errs:
            bad += 1
            print('FAIL', f.name)
            for e in errs:
                print('   ', e)
    print('%s: %d pages, %d sentences re-derived, %d pages failing' % ('FAIL' if bad else 'PASS', len(files), total, bad))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
