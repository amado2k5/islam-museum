CARDS = "islamenc.com encyclopedia cards enc/108 (persons) and enc/103 (places), read from the saved pages in sources/islamenc/raw/ar/enc"
CANARY = "{n} records on persons and places (al-Shatibi, Hafs, al-Amir al-San'ani, Ismail, Muhammad, Dhu Tuwa, the archers' hill at Uhud, the mosque at Dhu al-Hulayfa, the Prophet's chamber) now cite the matching islamenc.com card with a short Arabic section restating it, and one new person page (Ibn al-Nahhas of Damascus and Damietta, d. 814) is added; Arabic only."
ITEMS = [
 ("person/abu-ishaq-al-shatibi", ["108/10214"], "تعرّفه البطاقة بأنه إبراهيم بن موسى بن محمد أبو إسحاق اللخمي الغرناطي الشهير بالشاطبي، فقيه أصولي مفسر، وتذكر أن الأظهر أنه ولد بغرناطة وأنه لم يعلم أنه غادرها، وأنه توفي عام 790."),
 ("person/hafs-abu-umar-ibn-sulayman", ["108/10289"], "تعرّفه البطاقة بأنه حفص بن سليمان بن المغيرة الأسدي بالولاء أبو عمر ويعرف بحفيص، ولد عام 90 وكان قارئ أهل الكوفة، نزل بغداد وجاور بمكة، وكان أعلم أصحاب عاصم بقراءته وهو ربيبه أي ابن امرأته، ومن طريقه قراءة أهل المشرق، وتذكر أنه توفي عام 180."),
 ("person/muhammad-ibn-ismail-al-sanani", ["108/10429"], "تعرّفه البطاقة بأنه محمد بن إسماعيل بن صلاح بن محمد المعروف بابن الأمير الصنعاني، عالم مصنف من أهل اليمن ولد عام 1099 وتوفي عام 1182، جمع بين العلوم العقلية والنقلية واشتغل بالتعليم والتدريس، وتقدر مصنفاته بنحو ثلاثمائة ومن أشهرها سبل السلام شرح بلوغ المرام."),
 ("person/ismail", ["108/10331"], "تذكر البطاقة أنه إسماعيل بن إبراهيم الخليل بن آزر من نسل سام بن نوح، وأنه رأس السلالة العربية الثالثة المعروفة بالمستعربة، إذ اصطلح النسابون على تقسيم العرب إلى البائدة والعاربة والمستعربة، وتذكر أنه ساعد أباه في بناء الكعبة وتزوج بامرأة من جرهم الثانية فولدت له اثني عشر ابنًا منهم قيدار جد عدنان."),
 ("person/muhammad", ["108/10387"], "تذكر البطاقة نسبه إلى عدنان من ولد إسماعيل بن إبراهيم، وتصفه بأنه خاتم الأنبياء والمرسلين أبو القاسم أرسله الله رحمة للعالمين، وتذكر أنه بعث بمكة وعمره أربعون سنة وأقام بها ثلاث عشرة سنة ثم هاجر إلى المدينة فبقي بها عشر سنين وتوفي عام 11 من الهجرة."),
 ("place/dhu-tuwa", ["103/5365"], "تعرّف البطاقة ذا طوى بأنه وادٍ بوسط مكة المكرمة يمتد من شارع الجزائر إلى المسفلة، وتذكر أنه أحد أودية مكة المعمورة اليوم بالمباني، وأن النبي بات فيه ليلة الفتح واغتسل من بئره، وأن بئر طوى ما تزال معروفة فيه من جهة حي جرول."),
 ("place/archers-hill", ["103/5372"], "تعرّف البطاقة عينين بأنه جبل صغير قرب جبل أحد شمال المسجد النبوي ارتفاعه نحو عشرين مترًا، وتذكر أنه يسمى أيضًا جبل الرماة نسبة إلى الصحابة الذين أوصاهم النبي بالبقاء فوقه، وأن غزوة أحد كانت عنده في السنة الثالثة للهجرة، وتقول إن الشرع عندها هو زيارة قبور شهداء أحد من غير شد الرحال إليها."),
 ("place/dhu-al-hulayfa", ["103/5380"], "تعرّف البطاقة مسجد ذي الحليفة بأنه مسجد كبير عند ميقات أهل المدينة المنورة، وتذكر من أسمائه مسجد الشجرة ومسجد الميقات ومسجد الإحرام، وأن النبي صلى فيه ونزل تحت شجرة كانت فيه، وأنه بني في عهد عمر بن عبد العزيز وجدد في العصور العباسية والعثمانية ثم في عهد الملك فهد."),
 ("building/al-hujra-al-nabawiyya", ["103/5384"], "تعرّف البطاقة حجرة عائشة بأنها بيت عائشة بنت أبي بكر الذي سكنته مع النبي، وتذكر أن النبي دفن فيها ومعه أبو بكر وعمر، وأن طولها من الشرق إلى الغرب نحو أربعة أمتار وثمانين سنتيمترًا وعرضها نحو ثلاثة أمتار وثلاثة وأربعين سنتيمترًا، وتذكر أن المسجد وسع في عهد الوليد بن عبد الملك فأدخلت الحجرة من ثلاث جهات من غير أن تصبح مسجدًا."),
]
NEW = [dict(cls="person", slug="ibn-al-nahhas-al-dimyati", cites=["108/10318"],
 summary_ar="أبو زكريا أحمد بن إبراهيم بن محمد الدمشقي ثم الدمياطي المعروف بابن النحاس، فقيه شافعي فرضي، لازم المرابطة والجهاد بثغر دمياط وقتل في معركة مع الفرنج عام 814.",
 text="تعرّفه البطاقة بأنه أبو زكريا أحمد بن إبراهيم بن محمد الدمشقي ثم الدمياطي المعروف بابن النحاس، فقيه شافعي فرضي، ولد بدمشق ورحل أيام تيمورلنك إلى مصر فسكن المنزلة ولازم المرابطة والجهاد بثغر دمياط، وتذكر أنه قتل في معركة مع الفرنج عام 814، وأن من مؤلفاته المغنم في الورد الأعظم ومشارع الأشواق إلى مصارع العشاق ومثير الغرام إلى دار السلام.",
 data_raw='''id: person/ibn-al-nahhas-al-dimyati
class: person
label: { ar: "ابن النحاس الدمياطي", en: "Ibn al-Nahhas al-Dimyati" }
names:
  - { kind: full, lang: ar, value: "أبو زكريا أحمد بن إبراهيم بن محمد ابن النحاس الدمشقي الدمياطي" }
summary:
  ar: "أبو زكريا أحمد بن إبراهيم بن محمد الدمشقي ثم الدمياطي المعروف بابن النحاس، فقيه شافعي فرضي، لازم المرابطة والجهاد بثغر دمياط وقتل في معركة مع الفرنج عام 814. {cite:islamenc 108/10318}"
  en: "Abu Zakariya Ahmad ibn Ibrahim ibn Muhammad, known as Ibn al-Nahhas, of Damascus and later Damietta: a Shafi'i jurist and specialist in inheritance law who held the frontier post at Damietta and died in battle against the Franks in 814 AH, as the islamenc.com card for him (108/10318) states. {cite:islamenc 108/10318}"
traditions: [sunni]
roles: [scholar]
wings: [people]
sources: [source/islamenc]
status: { review: draft, completeness: 1, generated_by: "Claude (claude-sonnet-5-5), lane islamenc, 3 December 2026" }
provenance:
  generated_by: "Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code"
  model: claude-sonnet-5-5
  run: islamenc-108
  layer: own-research
  source: "islamenc.com card enc/108/10318 read from the saved page on 3 December 2026; facts restated in the museum's own words; dates are given in the text (no structured date fields yet); Arabic and English only, other languages to follow in the bulk translation stage"
'''),
]
