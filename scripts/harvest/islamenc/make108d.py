#!/usr/bin/env python3
"""make108d.py <repo>: sensitive packet islamenc-108-14 (five persons whose card judgments are attributed in the sentence)."""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
S = Path("/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/spec108b")
repo = sys.argv[1]
R = [
("person/sulayman-ibn-surad", 10298, "تعرّف البطاقة سليمان بن صرد الخزاعي الكوفي أبا مطرف بأنه أمير وصحابي، وتصفه بأنه كان دينًا عابدًا، وتقول إنه خرج في جيش من الذين ندموا على خذلانهم الحسين وساروا للطلب بدمه وسموا جيش التوابين، وإنه قُتل بعين الوردة التي تدعى رأس العين عام 65"),
("person/abd-al-rahman-ibn-muljam", 10307, "تذكر البطاقة أن عبد الرحمن بن ملجم المرادي هو قاتل علي بن أبي طالب، وتقول إنه أدرك الجاهلية وهاجر في خلافة عمر وقرأ على معاذ بن جبل فكان من القراء وأهل الفقه والعبادة، ثم شهد فتح مصر وسكنها، وكان من شيعة علي وشهد معه صفين ثم خرج عليه وتعهد بقتله. وتروي أنه قصد الكوفة واستعان برجل يدعى شبيبًا الأشجعي، وأنهما كمنا خلف الباب الذي يخرج منه علي لصلاة الفجر ليلة 17 رمضان، فضربه شبيب فأخطأه وضربه ابن ملجم فأصاب مقدم رأسه، وأن المغيرة بن نوفل ألقى عليه قطيفة وأمسكه، وتقول إنه قُتل بعد قتله عليًّا عام 40"),
("person/ahmad-ibn-abi-duad", 10319, "تعرّف البطاقة أحمد بن أبي دؤاد الإيادي أبا عبد الله بأنه قاضٍ بصري ثم بغدادي، ولد عام 160، وتصفه من منظورها السني بأنه جهمي وعدو للسنة وداعية إلى القول بخلق القرآن وسبب المحنة، وتذكر في المقابل أنه كان ذا كرم وسخاء وأدب. وتنقل قوله للمعتصم عن أحمد بن حنبل في المحنة إنه ضال مضل، وأنه أصابه الفالج في شيخوخته، وتؤرّخ وفاته بعام 240"),
("person/abu-hatim-ahmad-al-razi", 10321, "تعرّف البطاقة أبا حاتم الرازي، أحمد بن حمدان الورسامي الليثي، بأنه من زعماء الإسماعيلية وكتّابها، وتذكر من تصانيفه «الإصلاح» و«أعلام النبوة» و«الزينة» و«الجامع»، وتنقل عن ابن حجر العسقلاني ما نقله عن ابن بابويه في تاريخ الري من أنه كان من أهل الفضل والأدب والمعرفة باللغة وسمع الحديث كثيرًا ثم أظهر القول بالإلحاد وصار من دعاة الإسماعيلية، وهو حكم منسوب إلى ابن بابويه وابن حجر وإلى البطاقة لا يتبناه المتحف، وتؤرّخ وفاته بعام 322"),
("person/ibn-arabi-muhyi-al-din", 10394, "تعرّف البطاقة ابن عربي أبا بكر محمد بن علي الطائي الأندلسي بأنه فيلسوف صوفي يلقبه بعض الصوفية بالشيخ الأكبر، ولد بمرسية عام 560. وتقول إنه صنّف في تصوف الفلاسفة وأهل الوحدة والاتحاد، وتنقد من منظور سني سلفي أقوالًا تنسبها إليه في وحدة الوجود وفي إيمان فرعون، وتذكر أن طائفة من العلماء عدّوا هذه الأقوال خروجًا عن الدين وأن أنصاره قالوا إنها مكذوبة عليه، وتورد شهادات ينسبها إلى معاصريه منها قول إبراهيم الجعبري ونجم الدين ابن الحكيم. وهذه الأحكام منسوبة إلى البطاقة ومن تنقل عنهم، ولا يتبناها المتحف، ولا تعرض البطاقة هنا رأي المتصوفة في ابن عربي"),
]
spec = {
    "id": "islamenc-108-14", "sensitive": True,
    "cards": "islamenc.com encyclopedia cards enc/108 (persons), read from the saved pages in sources/islamenc/raw/ar/enc/108, cards 10298, 10307, 10319, 10321, 10394",
    "canary": "Five person pages on figures whom the source judges sharply (Sulayman ibn Surad, Ibn Muljam, Ahmad ibn Abi Du'ad, Abu Hatim al-Razi the Isma'ili and Ibn Arabi) now cite the islamenc.com encyclopedia card for the same person, with a short Arabic section that restates the card's facts and names every judgment as the card's own, not the museum's; Arabic only, the other languages of those pages are unchanged.",
    "ledger_line": "2026-12-03 | islamenc-108-14 | 5 persons enriched from islamenc enc/108 cards (sensitive, attributed)",
    "items": [{"id": r, "section": t + f" {{cite:islamenc 108/{c}}}."} for r, c, t in R],
}
f = S / "islamenc-108-14.json"
json.dump(spec, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=1)
subprocess.check_call([sys.executable, str(HERE / "build_packet.py"), repo, str(f)])
