"""New passage records for the enc/101 hadith cards that match no museum passage (unmatched-enc-101.tsv).
Wording: the card's title (a short excerpt, honorifics left out) is the passage text; the summary states the topic filing, source line and grading
the card carries, attributed to the encyclopedia. No full hadith text is typed."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from spec_fatwa import strip_hon, isol

R = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc")
CARDS = "islamenc.com encyclopedia cards enc/101 (hadith cards), read from the saved pages in sources/islamenc/raw/ar/enc/101; no museum passage matched the card's wording"
CANARY = "{n} new hadith pages are added from the islamenc.com encyclopedia hadith cards for which the museum had no matching passage; each gives the card's short excerpt, the topics the encyclopedia files the hadith under, and the source line and grading its card states, attributed to the encyclopedia; the full hadith wording is not typed; Arabic only, the other languages follow in the bulk translation stage."
SENSITIVE = False
BAD = re.compile(r"[﴿﴾]|\.\.\.|…")
WORK = dict(cls="work", slug="islamenc-hadith-cards", cites=["101/7913"], ar="بطاقات الحديث في موسوعة المحتوى الإسلامي", en="Hadith cards of the Islamic Content Encyclopedia (enc/101)",
 summary_ar="مجموعة من نحو ألف وثمانين بطاقة حديثية في موسوعة المحتوى الإسلامي، لكل بطاقة نص الحديث وتصنيفه الموضوعي وعزوه إلى مصدره ودرجته.",
 text="تضم المجموعة بطاقات للأحاديث مرتبة بأرقام ثابتة، وتذكر كل بطاقة تصنيفًا موضوعيًا وتخريجًا ودرجة وشرحًا وفوائد، وقد قرئت في 3 ديسمبر 2026.",
 data_raw='''id: work/islamenc-hadith-cards
class: work
kind: collection
label: { ar: "بطاقات الحديث في موسوعة المحتوى الإسلامي", en: "Hadith cards of the Islamic Content Encyclopedia (enc/101)" }
summary:
  ar: "مجموعة من نحو ألف وثمانين بطاقة حديثية في موسوعة المحتوى الإسلامي، لكل بطاقة نص الحديث وتصنيفه الموضوعي وعزوه إلى مصدره ودرجته. {cite:islamenc 101/7913}"
  en: "A set of about 1,080 hadith cards in the Islamic Content Encyclopedia; each card gives the hadith, its topic classification, its source line and its grading. {cite:islamenc 101/7913}"
wings: [words]
languages: [ar]
sources: [source/islamenc]
status: { review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-hadith-new
  layer: own-research
  source: "islamenc.com enc/101 cards read from the saved pages on 3 December 2026"
''')
NEW = [WORK]
full = {}
for l in open(R / "parsed" / "enc-101-full.jsonl", encoding="utf8"):
    c = json.loads(l)
    full[c["cite"]] = c
for l in open(R / "unmatched-enc-101.tsv", encoding="utf8").read().splitlines()[1:]:
    cite = l.split("\t")[0]
    c = full[cite]
    title = strip_hon(re.sub(r"[﴿﴾]", "", c["title"]))
    title = re.sub(r"\.{2,}|…", " ", title)
    title = re.sub(r"\s+", " ", title).strip(" ،,:")
    if len(title.split()) > 38:
        title = " ".join(title.split()[:38])
    notext = bool(re.search(r"صلى الله عليه|عليه السلام|رضي الله عن|رحمه الله|ﷺ", title))
    if notext:
        title = ""
    tops = [strip_hon(t).replace(" › ", "، ") for t in c["topics"][:4]]
    parts = ["بطاقة حديث في موسوعة المحتوى الإسلامي رقم %s." % c["id"]]
    if tops:
        parts.append("تصنفه الموسوعة في الأبواب الآتية: " + "؛ ".join(tops) + ".")
    if c["source_line"]:
        parts.append("وتذكر البطاقة في تخريجه: %s." % strip_hon(c["source_line"]))
    if c["grading"]:
        parts.append("وتصفه بقولها: %s." % c["grading"])
    parts.append("التصنيف والتخريج والدرجة من كلام الموسوعة وليست حكم المتحف.")
    summ = isol(" ".join(parts))
    lab = isol("حديث في موسوعة المحتوى الإسلامي %s%s" % (c["id"], (": " + title) if title else "")).replace('"', "'")
    slug = "islamenc-101-%s" % c["id"]
    data = f'''id: passage/{slug}
class: passage
unit: hadith
work: work/islamenc-hadith-cards
ref: "{c['id']}"
label: {{ ar: "{lab}", en: "Hadith card {c['id']} of the Islamic Content Encyclopedia" }}
{('text: "' + isol(title).replace('"', "'") + '"') if title else '# wording in the hadith itself contains the words of a blessing formula and is not typed here'}
summary:
  ar: "{summ.replace('"', "'")} {{cite:islamenc 101/{c['id']}}}"
sources: [source/islamenc]
status: {{ review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }}
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-hadith-new
  layer: own-research
  source: "islamenc.com card 101/{c['id']} read from the saved page on 3 December 2026; the card's title (a short excerpt, honorifics left out) is the text; no passage matched its wording in a shingle search of the museum's hadith passages; Arabic only"
'''
    NEW.append(dict(cls="passage", slug=slug, cites=[cite], summary_ar=summ, text="تصنيف الموسوعة وتخريجها كما في الملخص.", data_raw=data, ar=title, en=""))
ITEMS = []
