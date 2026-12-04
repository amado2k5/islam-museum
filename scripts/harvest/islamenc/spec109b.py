"""enc/109 cards on sects, schools, religions and ideologies that had no record (and the five polemical cards).
The museum reports the card in reported speech, names the encyclopedia as the speaker and labels its register as a doctrinal and
da'wa voice; it adds no verdict. Independent accounts: the museum holds the OCR text of al-Shahrastani's and al-Baghdadi's books on disk but
has not read them for these pages, and says so on each page."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from match_cards import norm
from spec_fatwa import strip_hon, isol

R = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/enc-109.jsonl")
CARDS = "islamenc.com encyclopedia cards enc/109 (sects, schools, religions and ideologies), read from the saved pages in sources/islamenc/raw/ar/enc/109"
CANARY = "{n} pages on sects, schools, religions and ideologies are added or enriched from the islamenc.com cards that had no record; each reports the card in reported speech, names the encyclopedia as the speaker, labels its register as a doctrinal and da'wa voice and adds no verdict; the page states that no independent account has been read for it yet; Arabic with an English label only."
SENSITIVE = True
CARD = {}
for l in open(R, encoding="utf8"):
    c = json.loads(l)
    CARD[c["id"]] = c
NOTE = "هذا عرض لكلام الموسوعة بصوتها العقدي والدعوي وليس قول المتحف، ولم تقرأ هذه الصفحة بعد مصدرًا مستقلًا أو أكاديميًا عن الموضوع، وإن كان نص كتابي الشهرستاني والبغدادي في الفرق ممسوحًا في مكتبة المتحف ولم يراجع لها."
HON = re.compile(r"ﷺ|صلى الله عليه|عليه الصلاة|عليه السلام|رضي الله عن|رحمه الله|\.\.\.|…|[﴿﴾]")

# id: (slug or @existing, english label, class, kind, hand-written summary or None to quote the brief)
M = {
 "10437": ("thanawiyya", "The Thanawiyya (dualists)", "group", "sect", None),
 "10439": ("qadianiyya", "The Qadianiyya", "group", "sect", None),
 "10444": ("al-firqa-al-najiya", "The saved sect (al-firqa al-najiya)", "concept", "doctrinal", None),
 "10445": ("@group/imamiyya", "", "", "", None),
 "10446": ("@group/ismaili-dawa", "", "", "", None),
 "10450": ("bahaiyya", "The Baha'iyya", "group", "sect", None),
 "10451": ("bohra", "The Bohra", "group", "sect", None),
 "10452": ("jabriyya", "The Jabriyya", "group", "sect", None),
 "10454": ("wujudiyya", "Existentialism (wujudiyya)", "concept", "doctrinal", None),
 "10455": ("yazidiyya", "The Yazidiyya", "group", "sect", None),
 "10457": ("hashwiyya", "The Hashwiyya", "group", "sect", None),
 "10458": ("sulaymaniyya", "The Sulaymaniyya", "group", "sect", None),
 "10461": ("rafida", "The Rafida", "group", "sect", None),
 "10472": ("maturidiyya", "The Maturidiyya", "group", "sect", None),
 "10478": ("nawasib", "The Nawasib", "group", "sect", None),
 "10479": ("mashshaiyya", "The Peripatetics (mashsha'iyya)", "group", "sect", None),
 "10481": ("wasatiyya", "Moderation (wasatiyya)", "concept", "doctrinal", None),
 "10482": ("sanusiyya", "The Sanusiyya", "group", "sect", None),
 "10483": ("kullabiyya", "The Kullabiyya", "group", "sect", None),
 "10486": ("najjariyya", "The Najjariyya", "group", "sect", None),
 "10487": ("@group/qaramita", "", "", "", None),
 "10438": ("hinduism-islamenc", "Hinduism, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة الهندوسية بأنها ديانة وثنية ظهرت في الهند يعتنقها كثير من أهلها، وتحكم عليها بوصفها ديانة وثنية، وهذا حكم الموسوعة بصوتها العقدي وليس وصف المتحف."),
 "10448": ("buddhism-islamenc", "Buddhism, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة البوذية بأنها ديانة وثنية تعتقد بأن بوذا ابن الله المخلص للبشرية من مآسيها وآلامها، وهذا وصف الموسوعة بصوتها العقدي وليس وصف المتحف ولا وصف أتباع البوذية لأنفسهم."),
 "10456": ("jainism-islamenc", "Jainism, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة الجينية بأنها ديانة وثنية شركية متفرعة عن الهندوسية يعتقد أصحابها بتناسخ الأرواح وإنكار الخالق، وهذا وصف الموسوعة بصوتها العقدي وليس وصف المتحف ولا وصف الجينيين لأنفسهم."),
 "10464": ("sikhism-islamenc", "Sikhism, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة السيخ بأنهم جماعة دينية هندية تدعو إلى دين جديد تزعم أنه خليط من الديانتين الإسلامية والهندوسية، وهذا وصف الموسوعة بصوتها العقدي وليس وصف المتحف ولا وصف السيخ لأنفسهم."),
 "10460": ("@concept/ahl-al-kitab", "", "", "", "تعرّف الموسوعة أهل الكتاب بأنهم اليهود والنصارى بفرقهم المختلفة."),
 "10471": ("@concept/al-ilmaniyya-wal-islam", "", "", "", "تعرّف الموسوعة العلمانية بأنها إقامة الحياة على غير الدين سواء بالنسبة للأمة أو للأفراد، وهذا تعريف الموسوعة بصوتها العقدي وليس تعريف المتحف."),
 "10480": ("@group/al-majus", "", "", "", "تعرّف الموسوعة الزرادشتية بأنها ديانة مجوسية تعتقد بوجود إلهين أحدهما إله الخير وهو أهورامزدا والثاني إله الشر وهو أهريمان، وهذا وصف الموسوعة بصوتها العقدي وليس وصف الزرادشتيين لأنفسهم."),
 "10442": ("judaism-islamenc", "Judaism, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة اليهودية بأنها ديانة العبرانيين المنحدرين من إبراهيم من أسباط بني إسرائيل، وتذكر أن الله أرسل إليهم موسى مؤيدًا بالتوراة، وتحكم بأن من زعموا اتباعه ضلوا بتحريف الدين الذي جاءهم به. وتورد البطاقة كذلك في تنبيهاتها أحكامًا قاسية على اليهود عمومًا لا ينقلها المتحف ولا يتبناها. هذا عرض لخطاب الموسوعة الدعوي وليس وصف المتحف ولا وصف اليهود لأنفسهم."),
 "10475": ("christianity-islamenc", "Christianity, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة النصرانية بأنها دين النصارى الذين يزعمون أنهم يتبعون المسيح وكتابهم الإنجيل، وتحكم بأنها دين انحرف عن الرسالة التي أنزلت على عيسى مكملة لرسالة موسى. هذا عرض لخطاب الموسوعة الدعوي وليس وصف المتحف ولا وصف المسيحيين لأنفسهم."),
 "10443": ("communism-islamenc", "Communism, as the encyclopedia presents it", "concept", "doctrinal", "تصف الموسوعة الشيوعية بأنها حركة فكرية واقتصادية تقوم على الإلحاد وإلغاء الملكية الفردية واشتراك الناس كلهم في الإنتاج على حد سواء، وتنسبها إلى اليهود وتصفها بالإباحية، وهذه النسبة والوصف من كلام الموسوعة وحدها ولا يتبناها المتحف ولا تدعمها المصادر التاريخية المعروفة للحركة."),
 "10466": ("zionism-islamenc", "Zionism, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة الصهيونية بأنها منظمة سياسية يهودية تهدف إلى إقامة دولة يهودية في فلسطين، وهذا تعريف الموسوعة بصوتها العقدي والسياسي وليس تعريف المتحف، ولم يضف المتحف بعد عرضًا مستقلًا للتاريخ السياسي للحركة."),
 "10473": ("freemasonry-islamenc", "Freemasonry, as the encyclopedia presents it", "concept", "doctrinal", "تعرّف الموسوعة الماسونية بأنها منظمة سرية فكرية وسياسية تنسبها إلى اليهود وتزعم أن هدفها نشر الكفر والفساد ومحاربة الأديان، وهذه النسبة وهذا الهدف من كلام الموسوعة وحدها ولا يتبناهما المتحف ولا تثبتهما مصادر مستقلة قرأها."),
}
ITEMS, NEW = [], []
for cid, (slug, en, cls, kind, hand) in M.items():
    c = CARD[cid]
    title = isol(strip_hon(re.sub(r"[ً-ْٰ]", "", c["title"]))).strip()
    sec0 = c["sections"][0]["text"].replace("\n", " ")
    if hand:
        text = hand
    else:
        q = strip_hon(sec0).strip().rstrip(".")
        qn = norm(sec0)
        if HON.search(q) or HON.search(qn) or len(q.split()) > 38:
            text = f"تعرض الموسوعة {title} في بطاقتها وتصدر عليها أحكامها العقدية بصوتها الدعوي."
        else:
            text = f"تعرّف الموسوعة {title} بقولها: «{q}»."
        text += " " + NOTE
    if slug.startswith("@"):
        ITEMS.append((slug[1:], [f"109/{cid}"], text, True))
    else:
        NEW.append(dict(slug=slug, ar=title, en=en, kind=kind, cls=cls, cites=[f"109/{cid}"], summary_ar=text, text=text, themes="sects-and-schools, creed", wings="ideas", periods=""))
