#!/usr/bin/env python3
"""make108e.py <repo>: packet islamenc-108-15, eight further persons matched by hand (name, kunya and death year checked)."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
S = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/spec108b")
repo = sys.argv[1]
R = [
("person/abd-al-rahman-ibn-nasir-al-sadi", 10213, "تعرّف البطاقة عبد الرحمن بن ناصر بن عبد الله ابن سعدي التميمي بأنه من أهل نجد وفقيه حنبلي مفسّر، ولد ومات في عنيزة بالقصيم، ولد عام 1307، وتقول إنه أول من أنشأ مكتبة فيها سنة 1358 وإن من أبرز تلاميذه الشيخ محمد العثيمين، وإن له نحو ثلاثين كتابًا منها «تيسير الكريم الرحمن في تفسير كلام المنان» و«القواعد الحسان في تفسير القرآن»"),
("person/abd-al-rahman-ibn-qudama", 10305, "تعرّف البطاقة أبا الفرج عبد الرحمن بن أبي عمر محمد بن أحمد بن قدامة المقدسي الجماعيلي الحنبلي، المعروف بالشارح، بأنه فقيه حنبلي ولد عام 597 في دمشق ومات بها، وتقول إنه من أعيان الحنابلة وأول من ولي قضاء الحنابلة بدمشق نحو 12 عامًا، وإن من تصانيفه «الشافي» وهو الشرح الكبير للمقنع في فقه الحنابلة، وتؤرّخ وفاته بعام 682"),
("person/abd-allah-ibn-umm-maktum", 10229, "تعرّف البطاقة ابن أم مكتوم بأنه صحابي كان ضرير البصر، اسمه عمرو عند الأكثر وقيل عبد الله، وهو ابن قيس بن زائدة القرشي العامري وأمه عاتكة المخزومية، أسلم بمكة وهاجر إلى المدينة بعد وقعة بدر وكان يؤذن للنبي في المدينة مع بلال، وكان النبي يستخلفه على المدينة في عامة غزواته، وله رواية، وحضر حرب القادسية ومعه راية سوداء وقاتل وهو أعمى، ثم رجع إلى المدينة فتوفي بها قبيل وفاة عمر بن الخطاب"),
("person/abdullah-ibn-ubayy", 10353, "تعرّف البطاقة عبد الله بن أبي بن مالك الخزرجي أبا الحباب، المشهور بابن سلول، بأنه من أهل المدينة وكان سيد الخزرج في أواخر جاهليتهم، وتصفه بأنه رأس المنافقين في الإسلام، وهو وصف منسوب إلى البطاقة، وتقول إنه أظهر الإسلام بعد وقعة بدر تقية، وإنه رجع بثلث الجيش وهم ثلاثمائة رجل لما تهيأ النبي لوقعة أحد وفعل ذلك عند التهيؤ لغزوة تبوك، وتؤرّخ وفاته بعام 9"),
("person/ali-ibn-al-madini", 10371, "تعرّف البطاقة ابن المديني أبا الحسن علي بن عبد الله بن جعفر السعدي بالولاء المديني البصري بأنه مؤرخ محدث حافظ وإمام في الجرح والتعديل والعلل، ولد بالبصرة عام 161 وكان حافظ عصره، وتقول إن له نحو مائتي مصنف منها «الأسامي والكنى» و«الطبقات» و«قبائل العرب» و«التاريخ»، وإنه توفي بسامراء عام 234"),
("person/al-hakim-al-nisaburi", 10389, "تعرّف البطاقة الحاكم أبا عبد الله محمد بن عبد الله بن حمدويه الضبي الطهماني النيسابوري، ويعرف بابن البيّع، بأنه محدث حافظ ولد عام 321 ومن أكابر حفاظ الحديث والمصنفين فيه، مولده ووفاته في نيسابور، وتذكر أنه رحل إلى العراق سنة 341 وحج وجال في خراسان وما وراء النهر وأخذ عن نحو ألفي شيخ، وولي قضاء نيسابور سنة 359 ثم قُلّد قضاء جرجان فامتنع، وكان يحسن السفارة بين بني بويه والسامانيين"),
("person/ibn-abd-al-hadi-shams", 10351, "تعرّف البطاقة ابن عبد الهادي أبا عبد الله محمد بن أحمد بن عبد الهادي المقدسي الجماعيلي الأصل الدمشقي الصالحي بأنه محدث مقرئ فقيه حنبلي ولد عام 705 حافظ للحديث عارف بالأدب من كبار الحنابلة، أخذ عن ابن تيمية والذهبي والمزي، وصنّف ما يزيد على سبعين كتابًا منها «تنقيح التحقيق» في التعليق على تخريج أحاديث الأحكام من كتاب «التحقيق» لابن الجوزي، وتؤرّخ وفاته بعام 744"),
]
spec = {
    "id": "islamenc-108-15",
    "cards": "islamenc.com encyclopedia cards enc/108 (persons), read from the saved pages in sources/islamenc/raw/ar/enc/108, cards " + ", ".join(str(c) for _, c, _ in R),
    "canary": "Seven more person pages (al-Sa'di, Ibn Qudama al-Sharih, Ibn Umm Maktum, Abdullah ibn Ubayy, Ali ibn al-Madini, al-Hakim al-Nisaburi and Ibn Abd al-Hadi) now cite the islamenc.com encyclopedia card for the same person, with a short Arabic section giving the facts the card states; Arabic only, the other languages of those pages are unchanged.",
    "ledger_line": f"2026-12-03 | islamenc-108-15 | {len(R)} persons enriched from islamenc enc/108 cards (hand-matched)",
    "items": [{"id": r, "section": t + f" {{cite:islamenc 108/{c}}}."} for r, c, t in R],
    "exclusions": [
        {"id": "enc/108 cards 10214 (al-Shatibi) and 10289 (Hafs)", "reason": "the museum records person/al-shatibi (d. 590, the reciter) and person/hafs-ibn-ashim (a different Hafs) are not the persons of the cards (Ibrahim ibn Musa al-Shatibi d. 790; Hafs ibn Sulayman al-Asadi d. 180); not attached; proposal: new person records or aliases"},
    ],
}
f = S / "islamenc-108-15.json"
json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])
