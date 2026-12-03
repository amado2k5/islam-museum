"""Unit-style self-check of the hadith prose generator and its checker. Run: python3 -I scripts/harvest/gh/selfcheck.py"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hadith_prose_lib as L
import check_packet as C

fails = []


def ok(name, cond):
    print(('ok   ' if cond else 'FAIL ') + name)
    if not cond:
        fails.append(name)


# normaliser and honorifics
ok('honorific removed', 'صلى' not in ' '.join(L.norm_tokens('قال النبي صلى الله عليه وسلم كذا')))
ok('diacritics unified', L.norm_tokens('الْمُسْلِمُ') == L.norm_tokens('المسلم'))
ok('paren wrap', L.wrap_parens('كتاب (الحج)') == 'كتاب ⁦(الحج)⁩')
ok('paren wrap idempotent', L.wrap_parens(L.wrap_parens('كتاب (الحج)')) == 'كتاب ⁦(الحج)⁩')
ok('latin paren untouched', L.wrap_parens('(abc)') == '(abc)')
ok('clean drops ellipsis', L.clean_he_text('كذا … كذا') is None)
ok('clean drops quote marks', L.clean_he_text('قال «كذا»') is None)
ok('grade vocabulary', L.grade_ar(None, 'Sahih') == 'صحيح' and L.grade_ar(None, '-') is None)
ok('grade refs', L.grade_ar(None, 'Sahih Bukhari (142) Sahih Muslim (375)') == 'في صحيح البخاري برقم 142 وصحيح مسلم برقم 375')
ok('he_cited', L.he_cited('- صحيح مسلم (4/ 2074) (2699).').get('muslim') == {2699})
# identity: right number passes, a wrong number fails
ok('identity right number', L.api_identity('bukhari-api-100')[0] if (L.REPO / 'data/passage/bukhari-api-100.yaml').exists() else True)
import yaml
y = L.passage_record('bukhari-api-100')
real = L.hadith_api('bukhari')['texts']
swap = real['100']
real['100'] = real['101']
ok('identity wrong record fails', not L.api_identity('bukhari-api-100')[0])
real['100'] = swap
ok('identity restored', L.api_identity('bukhari-api-100')[0])
# HadeethEnc link by number: a known linked passage and a known control
hid, why = L.he_link('bukhari-api-1640')
ok('he link bukhari-api-1640 -> 65643', hid == '65643')
ok('he link rejects non-cited collection', L.he_link('nasai-api-2016')[0] is None)
# derive: every sentence ends in a cite token
d = L.derive('abudawud-api-326')
ok('sentences end in cite', all(s.endswith('}') for _, ss in d['sections'] for s in ss))

# --- pilot-10 verification fixes (3 Dec 2026)
# D1 every honorific spelling is stripped, and the detector catches them
for t in ['كتاب فضائل الصحابة رضى الله تعالى عنهم', 'قال صلى الله عليه وسلم', 'ابن عباس رضي الله عنهما', 'عليه السلام', 'رحمه الله', 'ﷺ', 'رَضِيَ اللَّهُ عَنْهَا', 'الله تعالى']:
    ok('D1 detector sees: ' + t, L.has_hon(t))
    ok('D1 strip clears: ' + t, not L.has_hon(L.strip_hon(t)))
ok('D1 heading of muslim-api-6483 has no honorific', not any(L.has_hon(x) for _, ss in L.derive('muslim-api-6483')['sections'] for x in ss))
ok('D1 clean_he_text refuses a surviving honorific', L.clean_he_text('كتاب رضى الله تعالى عنهم') is None or not L.has_hon(L.clean_he_text('كتاب رضى الله تعالى عنهم')))
# D2 verse text is never quoted
he = L.he_records()
ok('D2 braces detected', L.is_verse('{أيود أحدكم أن تكون له جنة}'))
ok('D2 HadeethEnc 65075 title is a verse', L.is_verse(he['65075']['title']))
ok('D2 HadeethEnc 66306 title is a verse', L.is_verse(he['66306']['title']))
ok('D2 bukhari-api-4538 prints no title', not any(x.startswith('تعنون') for _, ss in L.derive('bukhari-api-4538')['sections'] for x in ss))
# D3 ruling, command and killing titles are withheld
for t in ['إن الله ورسوله حرم بيع الخمر', 'من بدل دينه فاقتلوه', 'أما إنه من أهل النار', 'تقاتلون اليهود', 'لا تبدؤوا اليهود والنصارى بالسلام', 'هذا ركس', 'أفلا آذنتموني؟']:
    ok('D3 withheld: ' + t, L.sensitive_title(t))
ok('D3 neutral title kept', not L.sensitive_title('الطهور شطر الإيمان والحمد لله تملأ الميزان'))
ok('D3 muslim-api-4048 prints no title', not any(x.startswith('تعنون') for _, ss in L.derive('muslim-api-4048')['sections'] for x in ss))
# D4 only genuine graders are named
for sl in ('abudawud-api-326', 'tirmidhi-api-149', 'nasai-api-2016', 'ibnmajah-api-285'):
    txt = ' '.join(x for _, ss in L.derive(sl)['sections'] for x in ss)
    ok('D4 no editor named in ' + sl, not any(n in txt for n in ('عبد الباقي', 'محيي الدين', 'أبو غدة', 'أحمد محمد شاكر')))
ok('D4 Albani still named', 'الألباني' in ' '.join(x for _, ss in L.derive('abudawud-api-326')['sections'] for x in ss))
g, r, dr = L.grades_for('abudawud', 1923)
ok('D4 cross-reference separated from grades', r and not any('برقم' in x[1] for x in g))
# D5 no dangling opener
t = ' '.join(x for _, ss in L.derive('bukhari-api-3366')['sections'] for x in ss)
ok('D5 no dangling opener', 'وتصف الموسوعة' not in t and 'تصف موسوعة الأحاديث النبوية المترجمة' in t)
# D3 final: no Encyclopedia title and no hadith wording is ever quoted; only the takhrij phrase and a short book name
missed = ['bukhari-api-1294', 'bukhari-api-5089', 'bukhari-api-2741', 'muslim-api-653', 'muslim-api-2005', 'muslim-api-4782', 'muslim-api-4461', 'bukhari-api-757', 'bukhari-api-3826', 'bukhari-api-713']
for sl in missed:
    txt = ' '.join(x for _, ss in L.derive(sl)['sections'] for x in ss)
    import re as _re
    rest = _re.sub(r'(?:وتورد تخريجه بعبارة|ويقع في) «[^»]*»', '', txt)
    ok('D3 no title or quotation on ' + sl, 'تعنون' not in txt and '«' not in rest)
# book heading only when short and neutral
ok('heading neutral kept', L.neutral_book_name('كتاب الطهارة'))
ok('heading long dropped', not L.neutral_book_name('كتاب العلم عن رسول الله والأحكام الكثيرة جدا في الباب'))
ok('heading non-book dropped', not L.neutral_book_name('باب ما جاء في كذا'))
# D6 no sentence refers to a missing antecedent
for sl in ('tirmidhi-api-1747', 'tirmidhi-api-2161'):
    d6 = L.derive(sl)['sections']
    txt = ' '.join(x for _, ss in d6 for x in ss)
    ok('D6 no antecedent-less sentence ' + sl, 'هؤلاء' not in txt and all(not ss[0].startswith('و') for _, ss in d6))

# checker: passes a generated page, fails each tampering
tmp = Path(tempfile.mkdtemp())
slug = 'bukhari-api-1199'
good = L.render(slug, L.derive(slug))
pk = tmp / 'p'
(pk / 'files/content/ar/passage').mkdir(parents=True)
page = pk / 'files/content/ar/passage' / (slug + '.md')
he_raw, he_extra = C.raw_he()


def run(text):
    page.write_text(text, encoding='utf-8')
    return C.check_page(page, he_raw, he_extra, {}, {})


ok('checker passes the generated page', run(good) == [])
ok('checker fails an invented sentence', run(good.rstrip('\n') + ' وهذا الحديث يدل على كذا. {cite:hadeethenc 65471 v1.8.0}\n') != [])
ok('checker fails a changed number', run(good.replace('رقم 1199 في', 'رقم 1200 في')) != [])
ok('checker fails a changed grade word', run(good.replace('بأنه صحيح', 'بأنه ضعيف')) != [])
ok('checker fails a changed HadeethEnc id', run(good.replace('65471 v1.8.0', '65472 v1.8.0')) != [])
ok('checker fails a typed honorific', run(good.replace('هذا الحديث بأنه', 'هذا الحديث صلى الله عليه وسلم بأنه')) != [])
ok('checker fails a sentence without cite', run(good.replace(' {cite:hadith-api-fawazahmed0 ara-bukhari 1199}', '', 1)) != [])
ok('checker fails a quoted title', run(good.replace('تصف موسوعة', 'تعنون موسوعة الأحاديث النبوية المترجمة هذا الحديث بقولها: «إن في الصلاة شغلا». {cite:hadeethenc 65471 v1.8.0} تصف موسوعة', 1)) != [])
ok('checker fails a dangling section opener', run(good.replace('## عند موسوعة الأحاديث النبوية المترجمة\nتصف', '## عند موسوعة الأحاديث النبوية المترجمة\nوتصف', 1)) != [])
ok('checker fails a spelled honorific variant', run(good.replace('هذا الحديث بأنه', 'هذا الحديث رضى الله تعالى عنهم بأنه')) != [])
ok('checker fails a named editor', run(good + ' درجات العلماء، ما أمكن نقله منها، كما تنشرها بيانات مستودع hadith-api لكل عالم باسمه، وهي أحكام أصحابها لا حكم المتحف: محمد فؤاد عبد الباقي: صحيح. {cite:hadith-api-fawazahmed0 ara-bukhari 1199}') != [])
shutil.rmtree(tmp)
print('FAILED: %s' % fails if fails else 'ALL SELF-CHECKS PASS')
sys.exit(1 if fails else 0)
