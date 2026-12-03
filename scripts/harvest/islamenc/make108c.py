#!/usr/bin/env python3
"""make108c.py <repo>: packet islamenc-108-13, the seven records that could not take the card section earlier
(their text contained an ellipsis at the time; the current texts on main have none, checked 3 December 2026)."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
S = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/spec108b")
repo = sys.argv[1]
R = [
("person/juwayriya-bint-al-harith", 10154, "تعرّف البطاقة جويرية بنت الحارث بن أبي ضرار الخزاعية المصطلقية بأنها من أمهات المؤمنين، وتقول إن النبي تزوجها سنة خمس أو ست وإن اسمها كان برّة فغيّره النبي، وتؤرّخ وفاتها بعام 56"),
("person/sufyan-al-thawri", 10187, "تعرّف البطاقة سفيان الثوري أبا عبد الله سفيان بن سعيد بن مسروق الكوفي بأنه فقيه محدث إمام مجتهد، ولد عام 97، وتنقل قول يحيى القطان إنه إذا خالف شعبة أخذ بقول سفيان، وخبر الرجل الذي رأى في يده دنانير فسأله أتمسكها فقال سفيان إنها لولاها لتمندل به الملوك، وتؤرّخ وفاته بعام 161"),
("person/umm-sulaym", 10171, "تعرّف البطاقة أم سليم بنت ملحان بن خالد الأنصارية بأنها أم أنس بن مالك وأخت أم حرام وصحابية لها رواية، وتذكر لقبها الغميصاء ويقال الرميصاء واختلاف الأقوال في اسمها: سهلة أو رملة أو رميثة أو أنيفة أو مليكة، وتنقل عن أنس حديثًا أن النبي سمع في الجنة خشفة فقيل له إنها الغميصاء بنت ملحان، وأنه لم يكن يدخل بيتًا بالمدينة غير بيتها وبيوت أزواجه لأن أخاها قُتل معه، وتقول إنها كانت زوجة مالك بن النضر في الجاهلية فولدت له أنسًا وأسلمت مع قومها وعرضت الإسلام على زوجها فغضب وخرج إلى الشام فهلك، وتؤرّخ وفاتها بنحو عام 30"),
("person/ibn-taymiyya", 10216, "تعرّف البطاقة ابن تيمية أحمد بن عبد الحليم بن عبد السلام الحراني بأنه شيخ الإسلام وإمام مجتهد مجدّد، ولد عام 661، وتذكر أنه كان يكره أن يقال له تقي الدين لكنه اشتهر بذلك، وتنقل ثناء ابن دقيق العيد وابن حجر عليه في سعة علمه بالمنقول والمعقول وسرعة استحضاره"),
("person/abu-bakr", 10247, "تعرّف البطاقة أبا بكر الصديق عبد الله بن أبي قحافة عثمان بن عامر القرشي التيمي بأنه خليفة رسول الله وأول من أسلم من الرجال وأحد العشرة المبشرين بالجنة وصاحب النبي في الغار، وتقول إن النبي تزوج ابنته وإنه شهد المشاهد كلها مع النبي وصلى بالناس إمامًا في مرض النبي الذي مات فيه، وتنقل حديثًا رواه البخاري يذكر فيه النبي فضل أبي بكر في صحبته وماله، وتصفه بأنه أفضل هذه الأمة بعد نبيها، وتؤرّخ وفاته بسنة 13"),
("person/al-mughira-ibn-shuba", 10270, "تعرّف البطاقة المغيرة بن شعبة بن أبي عامر الثقفي بأنه صحابي من كبار الصحابة أولي الشجاعة والمكيدة، وتقول إنه أسلم عام الخندق وشهد المشاهد بعد ذلك وبيعة الرضوان، وكان يقال له مغيرة الرأي ووصف بأنه داهية، وإنه مات في خلافة معاوية"),
("person/umar-ibn-abd-al-aziz", 10338, "تعرّف البطاقة عمر بن عبد العزيز أبا حفص القرشي الأموي بأنه أمير المؤمنين، ولد عام 61، وتصفه بأنه حسن الخلق جيد السياسة حريص على العدل وافر العلم زاهد مع الخلافة، وتذكر أن كثيرًا من الأمراء ملّوه وكرهوا محاققته لهم ونقصه أعطياتهم وأخذه ما أخذوه بغير حق، وتؤرّخ وفاته بعام 101"),
]
spec = {
    "id": "islamenc-108-13",
    "cards": "islamenc.com encyclopedia cards enc/108 (persons), read from the saved pages in sources/islamenc/raw/ar/enc/108, cards 10154, 10187, 10171, 10216, 10247, 10270, 10338",
    "canary": "Seven well-known person pages (Abu Bakr al-Siddiq, Ibn Taymiyya, Sufyan al-Thawri, Umar ibn Abd al-Aziz, al-Mughira ibn Shu'ba, Umm Sulaym and Juwayriya bint al-Harith) now cite the islamenc.com encyclopedia card for the same person, with a short Arabic section giving the facts the card states; Arabic only, the other languages of those pages are unchanged.",
    "ledger_line": "2026-12-03 | islamenc-108-13 | 7 persons enriched from islamenc enc/108 cards (the seven held back earlier for an ellipsis)",
    "items": [{"id": r, "section": t + f" {{cite:islamenc 108/{c}}}."} for r, c, t in R],
}
f = S / "islamenc-108-13.json"
json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])
