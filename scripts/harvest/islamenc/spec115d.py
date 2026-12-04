"""enc-cards/115 apologetic and polemical cards and the enc-cards/113 da'wa leaflets, reported as the encyclopedia's own advocacy voice."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm
from spec_fatwa import strip_hon, isol

P = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed")
CARDS = "islamenc.com encyclopedia cards enc-cards/115 (apologetic cards) and enc-cards/113 (da'wa leaflets), read from the saved pages in sources/islamenc/raw/ar/enc-cards"
CANARY = "{n} pages report the apologetic cards and da'wa leaflets of the islamenc.com encyclopedia (on the Trinity, the worship of others, objections to Islam, barriers to conversion, and standalone leaflets); each is in reported speech, names the encyclopedia as the speaker, labels the register as da'wa and adds no verdict; the page says no independent account has been added; Arabic with an English label only."
SENSITIVE = True
HON = re.compile(r"ﷺ|صلى الله عليه|عليه الصلاة|عليه السلام|رضي الله عن|رحمه الله|\.\.\.|…|[﴿﴾]|سبحانه|تعالى")
NOTE = "هذا من خطاب الموسوعة الدعوي بصوتها هي وليس قول المتحف، ولم يضف المتحف بعد عرضًا مستقلًا للموضوع من مصدر أكاديمي."


def load(stem):
    d = {}
    for l in open(P / stem, encoding="utf8"):
        c = json.loads(l)
        d[c["id"]] = c
    return d


C115, C113 = load("enc-cards-115.jsonl"), load("enc-cards-113.jsonl")
EN = {
 "35779": "General introduction to Islam", "35782": "Introducing the Prophet Muhammad", "35783": "The Qur'an", "35785": "The Muslim",
 "35802": "Refuting the Trinity", "35807": "Refuting a plurality of gods", "35811": "Refuting the worship of the Messiah", "35812": "Refuting idol worship",
 "35813": "Refuting the worship of nature", "35814": "Refuting the worship of energy", "35815": "Refuting the worship of devils", "35816": "Refuting the worship of angels",
 "35817": "Refuting the worship of ancestors", "35821": "The falsity of polytheism and its forms", "35834": "The proofs of his prophethood", "35835": "What he brought of guidance",
 "35836": "The universality of his message", "35838": "The duty to follow him", "35839": "The Qur'an as revelation from God", "35852": "The mercy of Islam",
 "35855": "Earlier prophets and the standing of Jesus", "35857": "The reality of Jesus", "35858": "Jesus, servant and messenger of God", "35859": "Refuting the divinity of Jesus",
 "35860": "Correct belief in Jesus", "35866": "Salvation by entering Islam", "35867": "The danger of turning away from the truth",
 "35868": "Objections about God's existence", "35869": "Objections about divine oneness", "35870": "Objections about prophethood", "35871": "Objections about the Qur'an",
 "35872": "Objections about the Sunna", "35873": "Objections about women", "35874": "Objections about jihad", "35875": "Objections about the hudud penalties",
 "35876": "Objections about divine decree", "35877": "Objections about polygyny", "35878": "Barriers to entering Islam", "35879": "Fear of family and society",
 "35880": "Fear of changing one's way of life", "35881": "Fear of giving up habits or desires", "35882": "Fear of being unable to commit", "35883": "Attachment to an inherited religion",
 "35884": "Procrastinating over Islam", "35885": "Fear of people's opinion", "35886": "Fear of the consequences of announcing Islam", "35887": "The meaning of entering Islam",
}
ITEMS, NEW = [], []


def first_sentence(t):
    t = t.replace("\n", " ").strip()
    return re.split(r"(?<=[.؟])\s", t)[0].rstrip(".")


def body(c, title):
    d = first_sentence(c["sections"][0]["text"])
    if HON.search(d) or HON.search(norm(d)) or len(d.split()) > 38 or len(d.split()) < 4:
        return f"تعرض الموسوعة {title} في بطاقتها بصوتها الدعوي."
    return f"تقول الموسوعة في تعريفها المختصر: «{d}»."


for cid, en in EN.items():
    c = C115[cid]
    title = isol(strip_hon(re.sub(r"[ً-ْٰ]", "", c["title"]))).strip()
    t = body(c, title) + " " + NOTE
    NEW.append(dict(slug=f"islamenc-card-115-{cid}", ar=title, en=f"{en} (encyclopedia card 115/{cid})", kind="doctrinal", cls="concept", cites=[f"115/{cid}"], summary_ar=t, text=t, themes="creed", wings="ideas", periods=""))
for cid, c in C113.items():
    title = isol(strip_hon(re.sub(r"[ً-ْٰ]", "", c["title"]))).strip()
    brief = c["sections"][0]["text"].replace("\n", " ")
    parts = re.split(r"(?<=[.؟])\s", brief)
    q = parts[1].rstrip(".") if len(parts) > 1 else ""
    if not q or HON.search(q) or HON.search(norm(q)) or len(q.split()) > 38 or len(q.split()) < 4:
        t = f"منشور دعوي في موسوعة المحتوى الإسلامي عنوانه {title}، موجّه إلى غير المسلمين بحسب نبذته."
    else:
        t = f"منشور دعوي في موسوعة المحتوى الإسلامي عنوانه {title}، موجّه إلى غير المسلمين بحسب نبذته، وتقول نبذته: «{q}»."
    if cid in ("36042", "36044", "36046", "36553"):
        t += " وهو منشور مخاطب فيه أتباع دين أو موقف آخر، ولا ينقل المتحف حججه ولا أوصافه لهم."
    t = isol(t) + " " + NOTE
    NEW.append(dict(slug=f"islamenc-dawa-leaflet-{cid}", ar=title, en=f"Islamic Content Encyclopedia da'wa leaflet 113/{cid}", kind="other", cls="work", cites=[f"113/{cid}"], summary_ar=t, text=t, themes="creed", wings="words", periods=""))
ITEMS = [
 ("concept/allah", ["115/35780"], "وتقول الموسوعة في بطاقة أخرى من بطاقاتها التعريفية إن الله تعالى هو موضوع تعريف مختصر قصير يقدم للقارئ غير المسلم، وهذا من خطابها الدعوي.", True),
 ("concept/al-masih", ["115/35792"], "وتفرد الموسوعة بطاقة تعريفية لعيسى عليه السلام ضمن خطابها الدعوي الموجه إلى غير المسلمين، وهذا من كلامها وليس قول المتحف.".replace(" عليه السلام", ""), True),
]
