"""enc/102 and enc-cards/110 question-and-answer cards as fatwa-class works (work, kind fatwa), issuer: the Islamic Content Encyclopedia
answer service (islamenc.com). The museum reports the answer in reported speech; the first sentence of the answer is quoted (at most 35 words,
cited) when it holds no Qur'an text, honorific or ellipsis."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm

R = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc")
CARDS = "islamenc.com encyclopedia question-and-answer cards enc/102 and enc-cards/110, read from the saved pages in sources/islamenc/raw/ar"
CANARY = "{n} question-and-answer cards of the islamenc.com encyclopedia are added as fatwa-class pages whose issuer is the encyclopedia's answer service; each reports the question and the answer in reported speech, attributed to the encyclopedia and never in the museum's voice; Arabic with a generic English label only, the other languages follow in the bulk translation stage."
SENSITIVE = False
ENC = "fatwa"
BAD = re.compile(r"ﷺ|صلى الله عليه|عليه الصلاه|رضي الله عن|رحمه الله|\.\.\.|…|[﴿﴾]|تعالى:$")
urls = {}
for l in (R / "cards.tsv").read_text(encoding="utf8").splitlines()[1:]:
    f = l.split("\t")
    urls[f[2]] = f[4]

GROUP = dict(cls="group", slug="islamenc-answer-service", cites=["102/26011"], ar="خدمة الأسئلة والأجوبة في موسوعة المحتوى الإسلامي", en="Islamic Content Encyclopedia answer service (islamenc.com)", kind="institution",
 summary_ar="قسم الأسئلة والأجوبة في موقع موسوعة المحتوى الإسلامي، ولم تذكر صفحات الموقع جهة مشغلة معلومة، وتنسب المنسوخات إلى الموسوعة نفسها لا إلى عالم أو مجمع مسمى.",
 text="تنسب أجوبة هذا القسم إلى موسوعة المحتوى الإسلامي نفسها، فلا تذكر بطاقاته عالمًا مفتيًا ولا مجمعًا ولا هيئة بعينها، وقد قرئ موقعها في 2 ديسمبر 2026 فلم تذكر صفحة التعريف به جهة مشغلة.",
 data_raw='''id: group/islamenc-answer-service
class: group
kind: institution
label: { ar: "خدمة الأسئلة والأجوبة في موسوعة المحتوى الإسلامي", en: "Islamic Content Encyclopedia answer service (islamenc.com)" }
summary:
  ar: "قسم الأسئلة والأجوبة في موقع موسوعة المحتوى الإسلامي، ولم تذكر صفحات الموقع جهة مشغلة معلومة، وتنسب الأجوبة إلى الموسوعة نفسها لا إلى عالم أو مجمع مسمى. {cite:islamenc 102/26011}"
  en: "The question-and-answer section of the Islamic Content Encyclopedia (islamenc.com). The site names no operating body, and its answers are attributed to the encyclopedia itself, not to a named scholar or council. {cite:islamenc 102/26011}"
wings: [words]
regions: [global]
sources: [source/islamenc]
status: { review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-fatwa
  layer: own-research
  source: "islamenc.com cards enc/102 and enc-cards/110 read from the saved pages on 3 December 2026; the site's About page names no operator (read 2 December 2026)"
''')


HONP = ["صلى الله عليه وسلم", "صلى الله عليه وآله وسلم", "عليه الصلاة والسلام", "عليه السلام", "عليها السلام", "رضي الله عنه", "رضي الله عنها", "رضي الله عنهم", "رضي الله عنهما", "رحمه الله", "ﷺ", "تعالى", "سبحانه وتعالى", "عز وجل", "جل وعلا"]
DIA = re.compile(r"[\u064B-\u065F\u0670\u0640]")


def strip_hon(t):
    # remove honorific phrases even when written with diacritics
    plain = "".join(ch for ch in t if not DIA.match(ch))
    idx = [i for i, ch in enumerate(t) if not DIA.match(ch)]
    out = list(t)
    for ph in HONP:
        if ph in ("تعالى", "سبحانه وتعالى", "عز وجل", "جل وعلا"):
            continue
        st = 0
        while True:
            k = plain.find(ph, st)
            if k < 0:
                break
            for j in range(idx[k], idx[min(k + len(ph) - 1, len(idx) - 1)] + 1):
                out[j] = ""
            st = k + len(ph)
    return re.sub(r"\s+", " ", "".join(out)).strip()


def isol(s):
    return re.sub(r"(?<!\u2066)\(([^()\n]*[\u0600-\u06ff][^()\n]*)\)", "\u2066(\\1)\u2069", s)


def clean(t):
    t = re.sub(r"﴿[^﴾]*﴾", " ", t)
    t = re.sub(r"\.{2,}|…", " ", t)
    t = strip_hon(t)
    t = re.sub(r"\[\d+\]|\[[٠-٩]+\]", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def first_sentence(a):
    a = re.sub(r"^[جﺟ]\s*\d*\s*[:：]\s*", "", a.strip())
    a = clean(a.split("\n")[0])
    m = re.split(r"(?<=[.؟!])\s", a)
    return m[0].rstrip(".") if m else a


NEW = [GROUP]
for stem, pre in (("enc-102", ""), ("enc-cards-110", "110/")):
    for l in open(R / "parsed" / f"{stem}.jsonl", encoding="utf8"):
        c = json.loads(l)
        cite = c["cite"] if not pre else pre + c["id"]
        enc = cite.split("/")[0]
        title = clean(re.sub(r"^\s*س\s*\d+\s*[:：]\s*", "", c["title"]))
        ans = next((s["text"] for s in c["sections"] if s["label"] == "الجواب"), "")
        a1 = first_sentence(ans) if ans else ""
        if not a1 or BAD.search(a1) or BAD.search(norm(a1)) or len(a1.split()) > 35 or len(a1.split()) < 3:
            quote = ""
            body = "تعرض الموسوعة جوابها في بطاقته، وتذكر دليله من الكتاب والسنة وتنسب الجواب إلى نفسها."
        else:
            quote = a1
            body = f"تقول الموسوعة في جوابها: «{a1}»."
        if len(title) > 160:
            title = title[:160].rsplit(" ", 1)[0]
        summ = isol(f"سؤال وجواب في موسوعة المحتوى الإسلامي عنوانه {title}. {body} الجواب رأي الموسوعة وليس قول المتحف.")
        slug = f"fatwa-islamenc-{enc}-{c['id']}"
        lab = isol(title).replace('"', "'")
        data = f'''id: work/{slug}
class: work
kind: fatwa
label: {{ ar: "{lab}", en: "Islamic Content Encyclopedia answer {enc}/{c['id']}" }}
summary:
  ar: "{summ.replace('"', "'")} {{cite:islamenc {enc}/{c['id']}}}"
wings: [words]
publisher: group/islamenc-answer-service
url: "{urls.get(cite, '')}"
languages: [ar]
sources: [source/islamenc]
status: {{ review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }}
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-fatwa
  layer: own-research
  source: "islamenc.com card {enc}/{c['id']} read from the saved page on 3 December 2026; the question title is the card's; the answer is reported in the museum's words, with at most one cited sentence quoted; Arabic only, other languages to follow in the bulk translation stage"
'''
        NEW.append(dict(cls="work", slug=slug, cites=[f"{enc}/{c['id']}"], summary_ar=summ, text=body + " الجواب رأي الموسوعة وليس قول المتحف.", data_raw=data, ar=title, en=""))
ITEMS = []
