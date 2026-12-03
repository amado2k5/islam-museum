#!/usr/bin/env python3
"""make108f.py <repo>: packets islamenc-108-16 (nine more matched persons) and -17 (sixteen new person records)."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
S = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/spec108b")
repo = sys.argv[1]
ONLY = set(sys.argv[2:])

R = [
("person/umm-hakim-bint-al-harith", 10162, "تعرّف البطاقة أم حكيم بنت الحارث بن هشام المخزومية بأنها صحابية حضرت يوم أحد مع المشركين ثم أسلمت يوم فتح مكة، وتذكر أن زوجها عكرمة بن أبي جهل فرّ إلى اليمن فتوجهت إليه بإذن من النبي فجاء معها وأسلم، ثم خرجت معه إلى غزو الروم فاستشهد، فتزوجها خالد بن سعيد بن العاص قبيل وقعة مرج الصفر جنوبي دمشق، فلما استشهد فيها قاتلت عند جسر سمي بعد ذلك قنطرة أم حكيم وقتلت بعمود الفسطاط سبعة من الروم، وتؤرّخ ذلك بعام 14"),
("person/abd-al-rahim-al-iraqi", 10308, "تعرّف البطاقة الحافظ العراقي أبا الفضل عبد الرحيم بن الحسين بأنه من كبار حفاظ الحديث، ولد عام 725 وأصله من الكرد ومولده في رازنان من أعمال إربل، وتحوّل صغيرًا مع أبيه إلى مصر ثم رحل إلى الحجاز والشام وفلسطين وعاد إلى مصر فتوفي بالقاهرة عام 806، وتذكر من كتبه «المغني عن حمل الأسفار في تخريج أحاديث الإحياء» و«نكت منهاج البيضاوي» و«ذيل على الميزان» وألفيته في مصطلح الحديث وشرحها «فتح المغيث»"),
("person/abdullah-ibn-al-mughaffal-al-muzani", 10252, "تعرّف البطاقة عبد الله بن مغفل المزني أبا سعيد وأبا زياد بأنه صحابي سكن البصرة وأحد البكّائين في غزوة تبوك، شهد بيعة الشجرة وكان أحد العشرة الذين بعثهم عمر ليفقّهوا الناس بالبصرة، وتقول إنه أول من دخل من باب مدينة تستر، وتؤرّخ وفاته بعام 57"),
("person/abu-marthad-al-ghanawi", 10239, "تعرّف البطاقة أبا مرثد الغنوي كناز بن الحصين بأنه صحابي مشهور بكنيته من كبار الصحابة شهد بدرًا وأحدًا والخندق والمشاهد كلها، وتقول إنه مات بالمدينة في خلافة أبي بكر سنة 12 وهو ابن ست وستين سنة"),
("person/al-mansur-ibn-abi-amir", 10388, "تعرّف البطاقة المنصور ابن أبي عامر محمد بن عبد الله المعافري القحطاني بأنه أمير الأندلس في دولة المؤيد الأموي، ولد عام 326 وأصله من الجزيرة الخضراء، وتذكر أنه ضمن لأم المؤيد سكون البلاد حين مات المستنصر وابنه صغير، وأن إمرته دامت 26 سنة غزا فيها بلاد الإفرنج 56 غزوة لم ينهزم له فيها جيش، وأن الدعوة على المنابر كانت للمؤيد والملك لابن أبي عامر، وتؤرّخ وفاته بعام 392"),
("person/kayr-al-din-al-zirikli", 10421, "تعرّف البطاقة خير الدين الزركلي الدمشقي، سعودي الجنسية مصري الوفاة، بأنه مؤرخ وشاعر ضُم إلى عضوية المجمع العربي بدمشق سنة 1930 ومجمع اللغة العربية بالقاهرة سنة 1946 والمجمع العلمي العراقي سنة 1960، وتذكر من مؤلفاته «الأعلام» الذي جمع فيه نحو خمسة عشر ألف ترجمة وعمل فيه منذ عام 1912 حتى وفاته، وديوانه و«الوجيز في سيرة الملك عبد العزيز»، وتؤرّخ وفاته بعام 1396"),
("person/shah-waliullah-al-dahlawi", 10322, "تعرّف البطاقة أحمد بن عبد الرحيم الفاروقي الدهلوي الملقب شاه ولي الله بأنه فقيه حنفي من المحدّثين من أهل دهلي بالهند، ولد عام 1110 وزار الحجاز بين 1143 و1145، وتنقل قول صاحب فهرس الفهارس إن الله أحيا به وبأولاده وتلاميذه الحديث والسنة بالهند، وتذكر من كتبه «الفوز الكبير في أصول التفسير» بالفارسية و«فتح الخبير» و«حجة الله البالغة»، وتؤرّخ وفاته بعام 1176 وقيل 1179"),
("person/majd-al-din-ibn-taymiyya", 10311, "تعرّف البطاقة مجد الدين أبا البركات عبد السلام بن عبد الله الحراني ابن تيمية بأنه فقيه حنبلي ولد عام 590 وانتهت إليه الإمامة في الفقه، وتقول إنه كان يدري القراءات وصنّف فيها أرجوزة، وتنقل قول حفيده شيخ الإسلام ابن تيمية إن جمال الدين ابن مالك كان يقول إنه ألان للمجد الفقه كما ألان لداود الحديد، وتؤرّخ وفاته بعام 652"),
("person/muhammad-ibn-sad", 10383, "تعرّف البطاقة ابن سعد أبا عبد الله محمد بن سعد بن منيع الزهري مولاهم بأنه مؤرخ ثقة حافظ، ولد في البصرة عام 168 وسكن بغداد وتوفي فيها عام 230، وعُرف بكاتب الواقدي لأنه صحبه زمانًا وكتب له وروى عنه، وتنقل قول الخطيب البغدادي إنه من أهل العدالة وإنه يتحرى في كثير من رواياته، وتذكر أن أشهر كتبه «طبقات الصحابة»"),
]
N = [
("abdullah-ibn-abi-awfa", "عبد الله بن أبي أوفى", "Abdullah ibn Abi Awfa", "Companion of the Prophet, of the pledge of al-Ridwan, last of the Companions to die in Kufa", ["companion"], 10248, "تعرّف البطاقة عبد الله بن أبي أوفى علقمة بن خالد بن الحارث الخزاعي بأنه صحابي من أهل بيعة الرضوان وخاتمة من مات بالكوفة من الصحابة، وتؤرّخ وفاته بعام 87"),
("umm-al-darda-al-kubra", "أم الدرداء الكبرى خيرة بنت أبي حدرد", "Umm al-Darda al-Kubra (Khayra bint Abi Hadrad)", "Companion, wife of Abu al-Darda, praised for her sense and devotion", ["companion"], 10292, "تعرّف البطاقة أم الدرداء الكبرى خيرة بنت أبي حدرد بأنها صحابية سماها بهذا الاسم أحمد بن حنبل ويحيى بن معين فيما رواه ابن أبي خيثمة، وتصفها بأنها من فضليات النساء وعقلائهن ذات رأي مع العبادة والنسك، توفيت قبل أبي الدرداء وروت عن النبي وعن زوجها، وتؤرّخ وفاتها بنحو سنة 30"),
("asma-bint-al-numan-al-kindiyya", "أسماء بنت النعمان الكندية", "Asma bint al-Nu'man al-Kindiyya", "Companion from Kinda whom the Prophet married; the reports differ on how the marriage ended", ["companion"], 10329, "تعرّف البطاقة أسماء بنت النعمان بن الجون بن شرحبيل الكندية، وقيل بنت النعمان بن الأسود بن الحارث، بأنها صحابية أجمعوا على أن النبي تزوجها واختلفوا في قصة فراقه لها"),
("abu-bakr-jabir-al-jazairi", "أبو بكر الجزائري جابر بن موسى", "Abu Bakr al-Jaza'iri (Jabir ibn Musa)", "Algerian-born teacher at the Prophet's Mosque for over forty years, author of Minhaj al-Muslim", ["scholar", "teacher"], 10283, "تعرّف البطاقة أبا بكر جابر بن موسى بن عبد القادر الجزائري بأنه كان مدرسًا بالمسجد النبوي أكثر من أربعين سنة، وتذكر من مؤلفاته «منهاج المسلم» و«عقيدة المؤمن» و«أيسر التفاسير»، وأنه عاش 97 سنة وتوفي في 4/12/1439"),
("ibn-duwayyan", "ابن ضويان إبراهيم بن محمد", "Ibn Duwayyan (Ibrahim ibn Muhammad)", "Hanbali jurist of Najd, author of Manar al-Sabil", ["jurist", "qadi"], 10314, "تعرّف البطاقة ابن ضويان إبراهيم بن محمد بن سالم من بني زيد سكان شقراء بنجد بأنه فقيه حنبلي ولد عام 1275 وله علم بالأنساب واشتغال بالتأريخ، ويرجع إليه أهل الرس في حل معضلاتهم وتولى القضاء بها، وتذكر من كتبه «منار السبيل في شرح الدليل» ورسالة في أنساب أهل نجد، وأنه كُف بصره عام 1350 وتوفي 1353"),
("ibn-al-nahhas-al-dimyati", "ابن النحاس الدمياطي", "Ibn al-Nahhas al-Dimyati", "Shafi'i jurist and fighter at the frontier of Damietta, killed in battle in 814 AH", ["jurist", "scholar"], 10318, "تعرّف البطاقة ابن النحاس أبا زكريا أحمد بن إبراهيم الدمشقي ثم الدمياطي بأنه فقيه شافعي فرضي مجاهد ولد في دمشق ورحل أيام تيمورلنك إلى مصر ولازم المرابطة والجهاد بثغر دمياط وقُتل شهيدًا في معركة مع الفرنج، وتذكر من تآليفه «مشارع الأشواق إلى مصارع العشاق»، وتؤرّخ وفاته بعام 814"),
("ibn-adi-al-jurjani", "ابن عدي الجرجاني", "Ibn Adi al-Jurjani", "hadith critic, author of al-Kamil fi Du'afa' al-Rijal", ["scholar"], 10358, "تعرّف البطاقة ابن عدي أبا أحمد عبد الله بن عدي الجرجاني، ويعرف أيضًا بابن القطان، بأنه حافظ ناقد من علماء الجرح والتعديل ولد عام 277 ومن شيوخه النسائي وابن خزيمة، وتذكر أنه صاحب «الكامل في ضعفاء الرجال» وتنقل قول الذهبي إنه منصف في الرجال بحسب اجتهاده"),
("abd-allah-ibn-lahia", "ابن لهيعة عبد الله", "Abd Allah ibn Lahi'a", "hadith transmitter and judge of Egypt", ["scholar", "qadi"], 10360, "تعرّف البطاقة ابن لهيعة أبا عبد الرحمن عبد الله بن لهيعة الحضرمي المصري بأنه محدث وقاضي مصر في عصره، ولد عام 97، وتنقل قول أحمد بن حنبل إنه ما كان محدث مصر إلا ابن لهيعة، وتذكر أنه ولي قضاء مصر للمنصور العباسي سنة 154 وصُرف سنة 164 واحترقت داره وكتبه سنة 170"),
("al-mardawi-ali-ibn-sulayman", "المرداوي علي بن سليمان", "al-Mardawi (Ali ibn Sulayman)", "Hanbali jurist, author of al-Insaf", ["jurist"], 10370, "تعرّف البطاقة المرداوي علي بن سليمان بن أحمد بأنه فقيه حنبلي ولد عام 817 في مردا قرب نابلس وانتقل في كبره إلى دمشق وتوفي فيها، وتذكر من كتبه «الإنصاف في معرفة الراجح من الخلاف»، وتؤرّخ وفاته بعام 885"),
("ibn-al-murahhil-sadr-al-din", "ابن المرحل صدر الدين ابن الوكيل", "Ibn al-Murahhil (Sadr al-Din Ibn al-Wakil)", "Shafi'i jurist and poet of Damascus, famed for his memory", ["jurist", "poet"], 10395, "تعرّف البطاقة ابن المرحل صدر الدين محمد بن عمر بن مكي، المعروف بابن الوكيل، بأنه فقيه شافعي شاعر ولد عام 665 بدمياط وانتقل مع أبيه إلى دمشق، وتذكر أن له ذاكرة عجيبة حفظ فيها المقامات الحريرية في خمسين يومًا وديوان المتنبي في أسبوع، وأنه ولي مشيخة دار الحديث الأشرفية بدمشق سبع سنين"),
("ibn-muflih-shams-al-din", "ابن مفلح شمس الدين", "Ibn Muflih (Shams al-Din)", "Hanbali jurist, student of Ibn Taymiyya", ["jurist"], 10399, "تعرّف البطاقة ابن مفلح شمس الدين أبا عبد الله محمد بن مفلح بن محمد المقدسي بأنه فقيه حنبلي ولد عام 708 وحضر عند ابن تيمية ونقل عنه كثيرًا، وتنقل قول ابن القيم إنه ما تحت قبة الفلك أعلم بمذهب أحمد منه، وتذكر أن ابن القيم كان يراجعه في مسائل المذهب واختياراته"),
("ihsan-ilahi-zahir", "إحسان إلهي ظهير", "Ihsan Ilahi Zahir", "contemporary Pakistani scholar and debater, general secretary of Ahl-i Hadith Pakistan", ["scholar", "writer"], 10423, "تعرّف البطاقة إحسان إلهي ظهير بن ظهور إلهي بأنه عالم معاصر ومناظر ومصنف ولد في سيالكوت بباكستان عام 1369، وكان أمينًا عامًا لجمعية أهل الحديث بباكستان، ويجيد الأردية والعربية والفارسية والإنجليزية، وتقول إنه تخرج في الجامعة الإسلامية بالمدينة المنورة"),
("ibn-jibrin-abd-allah", "ابن جبرين عبد الله", "Ibn Jibrin (Abd Allah ibn Abd al-Rahman)", "Hanbali jurist of Saudi Arabia", ["jurist", "scholar"], 10425, "تعرّف البطاقة ابن جبرين عبد الله بن عبد الرحمن بن عبد الله بأنه فقيه حنبلي ولد عام 1349 وتخرج في معهد إمام الدعوة العلمي ثم حصل على الماجستير من المعهد العالي للقضاء برسالة «أخبار الآحاد في الحديث النبوي» ثم الدكتوراه من كلية الشريعة بالرياض برسالة «تحقيق الزركشي على مختصر الخرقي»"),
("faysal-al-mubarak", "فيصل آل مبارك", "Faysal Al Mubarak", "Najdi judge and author, appointed qadi by King Abd al-Aziz in 1341 AH", ["qadi", "scholar"], 10428, "تعرّف البطاقة فيصل بن عبد العزيز آل مبارك بأنه شيخ قاضٍ ولد عام 1313 وعيّنه الملك عبد العزيز قاضيًا عام 1341، وتقول إنه كانت له مكانة علمية تتجلى في مؤلفاته الكثيرة في فنون مختلفة، وإن الشيخ محمد بن إبراهيم كان دائم الثناء عليه"),
("ibn-al-amir-al-sanani", "ابن الأمير الصنعاني", "Ibn al-Amir al-San'ani", "Yemeni scholar, author of Subul al-Salam", ["scholar"], 10429, "تعرّف البطاقة ابن الأمير الصنعاني محمد بن إسماعيل بن صلاح بأنه عالم مصنف من أهل اليمن ولد عام 1099 جمع بين العلوم العقلية والنقلية واشتغل بالتعليم، وتقول إنه ترك نحو ثلاثمائة مصنف من أشهرها «سبل السلام شرح بلوغ المرام»"),
("ibn-al-mufaddal-al-maliki", "ابن المفضل علي بن المفضل", "Ibn al-Mufaddal (Ali ibn al-Mufaddal)", "Maliki hadith scholar and judge of Alexandria and Cairo, d. 611 AH", ["scholar", "qadi"], 10336, "تعرّف البطاقة ابن المفضل أبا الحسن علي بن المفضل المقدسي ثم الإسكندراني المالكي بأنه محدث فقيه مالكي مفتٍ ولد عام 544 وهو شيخ المنذري والبرزالي، وتذكر أنه ناب في الحكم بالإسكندرية ودرّس بمدرسته فيها ثم تحوّل إلى القاهرة ودرّس بمدرسة الصاحب ابن شكر إلى أن مات عام 611"),
]


def pdata(n):
    slug, ar, en, gloss, roles, cid, text = n
    lead = text.split("،")[0] + f" {{cite:islamenc 108/{cid}}}."
    return f"""id: person/{slug}
class: person
label: {{ ar: "{ar}", en: "{en}", ur: "{ar}", fr: "{en}", es: "{en}", tr: "{en}", id: "{en}" }}
names:
  - {{ kind: full, lang: ar, value: "{ar}" }}
summary:
  ar: "{lead}"
  en: "{en}: {gloss}, as the islamenc.com card for this person (108/{cid}) describes. {{cite:islamenc 108/{cid}}}"
traditions: [sunni]
roles: [{", ".join(roles)}]
wings: [people]
sources: [source/islamenc]
status: {{ review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }}
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-108
  layer: own-research
  source: "islamenc.com card enc/108/{cid} read from the saved page on 3 December 2026; facts restated in the museum's own words; dates are given in the text (no structured date fields yet); Arabic and English only, other languages to follow in the bulk translation stage"
"""


def build(pid, spec):
    if ONLY and pid not in ONLY:
        return
    f = S / f"{pid}.json"
    spec["id"] = pid
    json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])


build("islamenc-108-16", {
    "cards": "islamenc.com encyclopedia cards enc/108 (persons), read from the saved pages in sources/islamenc/raw/ar/enc/108, cards " + ", ".join(str(c) for _, c, _ in R),
    "canary": "Nine more person pages (Umm Hakim bint al-Harith, al-Hafiz al-Iraqi, Abdullah ibn al-Mughaffal, Abu Marthad al-Ghanawi, al-Mansur ibn Abi Amir, al-Zirikli, Shah Waliullah, Majd al-Din ibn Taymiyya and Ibn Sa'd) now cite the islamenc.com encyclopedia card for the same person, with a short Arabic section giving the facts the card states; Arabic only, the other languages of those pages are unchanged.",
    "ledger_line": f"2026-12-03 | islamenc-108-16 | {len(R)} persons enriched from islamenc enc/108 cards (hand-matched)",
    "items": [{"id": r, "section": t + f" {{cite:islamenc 108/{c}}}."} for r, c, t in R]})
build("islamenc-108-17", {
    "cards": "islamenc.com encyclopedia cards enc/108 (persons), read from the saved pages in sources/islamenc/raw/ar/enc/108, cards " + ", ".join(str(n[5]) for n in N),
    "canary": "Sixteen scholars and Companions the museum did not yet hold (Abdullah ibn Abi Awfa, Umm al-Darda al-Kubra, Ibn Adi, Ibn Lahi'a, al-Mardawi, Ibn Muflih, Ibn Jibrin, Ibn al-Amir al-San'ani and others) get their own person pages from the islamenc.com encyclopedia cards, with an Arabic section and Arabic and English summaries; the other languages and structured dates follow later.",
    "ledger_line": f"2026-12-03 | islamenc-108-17 | {len(N)} new persons from islamenc enc/108 cards",
    "items": [],
    "new": [{"id": f"person/{n[0]}", "data": pdata(n), "prose": f"## موجز\n{n[6].split('،')[0]} {{cite:islamenc 108/{n[5]}}}.\n\n## في موسوعة المحتوى الإسلامي\n{n[6]} {{cite:islamenc 108/{n[5]}}}.\n"} for n in N]})
