// Muqatta‘at Explorer shared facts (docs/plan/99-muqattaat-browser.md). The occurrence table is the
// editorial checksum; the page build verifies it against the frozen Tanzil passage records and never
// retypes Qur'an text into prose.
export const MUQATTAAT_TAG = "muqattaat-browser";
export const MUQATTAAT_COMBINATION_TAG = "muqattaat-combination";

export interface MuqattaatCombination {
  slug: string; letters: string; transliteration: string; surahs: number[]; concept: string;
}
export const MUQATTAAT_COMBINATIONS: MuqattaatCombination[] = [
  { slug: "alif-lam-mim", letters: "الم", transliteration: "Alif-Lām-Mīm", surahs: [2, 3, 29, 30, 31, 32], concept: "concept/muqattaat-alif-lam-mim" },
  { slug: "alif-lam-mim-sad", letters: "المص", transliteration: "Alif-Lām-Mīm-Ṣād", surahs: [7], concept: "concept/muqattaat-alif-lam-mim-sad" },
  { slug: "alif-lam-ra", letters: "الر", transliteration: "Alif-Lām-Rāʾ", surahs: [10, 11, 12, 14, 15], concept: "concept/muqattaat-alif-lam-ra" },
  { slug: "alif-lam-mim-ra", letters: "المر", transliteration: "Alif-Lām-Mīm-Rāʾ", surahs: [13], concept: "concept/muqattaat-alif-lam-mim-ra" },
  { slug: "kaf-ha-ya-ain-sad", letters: "كهيعص", transliteration: "Kāf-Hāʾ-Yāʾ-ʿAyn-Ṣād", surahs: [19], concept: "concept/muqattaat-kaf-ha-ya-ain-sad" },
  { slug: "ta-ha", letters: "طه", transliteration: "Ṭāʾ-Hāʾ", surahs: [20], concept: "concept/muqattaat-ta-ha" },
  { slug: "ta-sin-mim", letters: "طسم", transliteration: "Ṭāʾ-Sīn-Mīm", surahs: [26, 28], concept: "concept/muqattaat-ta-sin-mim" },
  { slug: "ta-sin", letters: "طس", transliteration: "Ṭāʾ-Sīn", surahs: [27], concept: "concept/muqattaat-ta-sin" },
  { slug: "ya-sin", letters: "يس", transliteration: "Yāʾ-Sīn", surahs: [36], concept: "concept/muqattaat-ya-sin" },
  { slug: "sad", letters: "ص", transliteration: "Ṣād", surahs: [38], concept: "concept/muqattaat-sad" },
  { slug: "ha-mim", letters: "حم", transliteration: "Ḥāʾ-Mīm", surahs: [40, 41, 42, 43, 44, 45, 46], concept: "concept/muqattaat-ha-mim" },
  { slug: "ain-sin-qaf", letters: "عسق", transliteration: "ʿAyn-Sīn-Qāf", surahs: [42], concept: "concept/muqattaat-ain-sin-qaf" },
  { slug: "qaf", letters: "ق", transliteration: "Qāf", surahs: [50], concept: "concept/muqattaat-qaf" },
  { slug: "nun", letters: "ن", transliteration: "Nūn", surahs: [68], concept: "concept/muqattaat-nun" },
];

export interface MuqattaatInterpretation {
  id: string; frame: "early" | "classical" | "sufi" | "modern-muslim" | "academic" | "numerical";
  who: { ar: string; en: string }; position: { ar: string; en: string };
  works?: string[]; people?: string[]; sources: string[]; note?: { ar: string; en: string };
  combos?: string[]; reference?: string;
}
const KOC = "source/koc-muqattaat-chronological-2021";
const NGUYEN = "source/nguyen-exegesis-muqattaat";
const TABARI = "source/tafsir-tabari-shakir-v01";
const RAZI = "source/mafatih-al-ghayb-quran-tafsir-net";
const ITQAN = "source/itqan-suyuti";
const DURR = "source/durr-manthur-turki-2003";

export const MUQATTAAT_INTERPRETATIONS: MuqattaatInterpretation[] = [
  { id: "tafwid", frame: "early", who: { ar: "الشعبي وجماعة، كما ينقل البغوي", en: "al-Sha'bi and others, as transmitted by al-Baghawi" },
    position: { ar: "الحروف من المتشابه الذي استأثر الله بعلمه؛ تُؤمن بها ويُوكَل علمها إلى الله.", en: "The letters belong to the ambiguous matters whose knowledge God kept to Himself; they are believed in and their meaning is entrusted to God." },
    people: ["person/al-baghawi-al-husayn-ibn-muhammad"], sources: ["source/tahdhib-tafsir-baghawi-tayba-2009"] },
  { id: "abu-bakr-secret", frame: "early", who: { ar: "قول منسوب إلى أبي بكر الصديق", en: "A saying attributed to Abu Bakr" },
    position: { ar: "لكل كتاب سر، وسر القرآن في فواتح السور.", en: "Every book has a secret, and the Qur'an's secret is in the openings of its surahs." },
    note: { ar: "ينقل بلا إسناد عند كثير من المفسرين؛ لذلك يُعرض بصيغة النسبة لا التثبت.", en: "It is often transmitted without a chain; it is therefore shown as an attribution, not a verified report." },
    sources: [KOC, TABARI], reference: "Koç 2021, p. 35; al-Tabari, Jami' 1/210" },
  { id: "ali-crown", frame: "early", who: { ar: "أقوال منسوبة إلى علي بن أبي طالب", en: "Sayings attributed to Ali ibn Abi Talib" },
    position: { ar: "فواتح السور ذروة الكتاب، ورويت عنه أيضاً صيغ دعاء بالحروف.", en: "The openings are the crown or summit of the Book; supplications using the letters are also attributed to him." },
    note: { ar: "بعض الروايات بلا إسناد، وبعضها ردّه أبو بكر الأصم لعدم ثبوته في أسماء الله المشهورة.", en: "Some reports lack chains, and Abu Bakr al-Asamm rejected one because it was not established among God's well-known names." },
    sources: [KOC], reference: "Koç 2021, p. 35" },
  { id: "ibn-masud-greatest-name", frame: "early", who: { ar: "عبد الله بن مسعود، في خبر عن جمع من الصحابة", en: "Abdullah ibn Mas'ud, in a report from unnamed Companions" },
    position: { ar: "الم مقتطعة من مقاطع أسماء الله.", en: "Alif-lam-mim is drawn from the syllables or segments of God's names." },
    note: { ar: "جاء الخبر عن صحابة لم يُسمّوا في الإسناد، فهو ضعيف التثبت.", en: "The report comes through Companions not named in the chain, so its verification is weak." },
    people: ["person/abdullah-ibn-masud"], sources: [KOC, TABARI], reference: "al-Tabari, Jami' 1/208; Koç 2021, p. 35" },
  { id: "ibn-abbas-greatest-name", frame: "early", who: { ar: "رواية عن ابن عباس", en: "A report from Ibn Abbas" },
    position: { ar: "الحروف المقطعة هي اسم الله الأعظم.", en: "The disjoined letters are God's greatest name." },
    people: ["person/abdullah-ibn-abbas"], sources: [KOC, TABARI], reference: "al-Tabari, Jami' 1/206; Koç 2021, p. 36" },
  { id: "ibn-abbas-oaths", frame: "early", who: { ar: "رواية عن ابن عباس", en: "A report from Ibn Abbas" },
    position: { ar: "الحروف كلمات أقسم الله بها.", en: "The letters are words by which God swore." },
    people: ["person/abdullah-ibn-abbas"], sources: [KOC, TABARI], reference: "al-Tabari, Jami' 1/207; 15/451" },
  { id: "ibn-abbas-acronyms", frame: "early", who: { ar: "روايات متعددة منسوبة إلى ابن عباس ورواته", en: "Multiple reports attributed to Ibn Abbas and his transmitters" },
    position: { ar: "الحروف اختصارات أو إشارات إلى ألفاظ تامة من أسماء الله وصفاته؛ فالم قد تُقرأ «أنا الله أعلم»، وكهيعص قد تُفكك إلى معانٍ مثل الكافي والهادي والعليم والصديق في بعض الروايات.", en: "The letters abbreviate or point to complete divine names and attributes: alif-lam-mim may be read “I am God, I know”, while kaf-ha-ya-ain-sad is decomposed in some reports into meanings such as the Sufficient, the Guide, the Knowing and the Truthful." },
    note: { ar: "الروايات عن ابن عباس نفسه متعددة ومتعارضة أحياناً؛ وفيها أيضاً أن العلماء عجزوا عن معرفتها وأنه لا يصح استعمال حساب الجمل.", en: "The Ibn Abbas reports are numerous and sometimes mutually incompatible; they also include reports that scholars could not comprehend the letters and that abjad reckoning should not be used." },
    people: ["person/abdullah-ibn-abbas"], works: ["work/jami-al-bayan-al-tabari"], sources: [TABARI, KOC], reference: "al-Tabari, Jami' 1/204–209; Koç 2021, pp. 36–37" },
  { id: "kalbi-scripture-attributes", frame: "early", combos: ["kaf-ha-ya-ain-sad"], who: { ar: "قول نسبه ابن قتيبة إلى الكلبي", en: "A view Ibn Qutayba ascribed to al-Kalbi" }, position: { ar: "كهيعص اختصارات لصفات الكتاب: كافٍ هادٍ حكيمٌ عالمٌ صادق.", en: "Kaf-ha-ya-ain-sad abbreviates attributes of Scripture: sufficient, guiding, wise, knowing and truthful." }, sources: [NGUYEN], reference: "Nguyen 2012, p. 10" },
  { id: "qaf-emerald-mountain", frame: "early", combos: ["qaf"], who: { ar: "تفسير كوني مبكر", en: "An early cosmological interpretation" }, position: { ar: "قاف جبل زمرد أو ياقوت أخضر يحيط بالأرض.", en: "Qaf is a mountain of green emerald or sapphire encircling the earth." }, sources: [NGUYEN], reference: "Nguyen 2012, p. 10" },
  { id: "nun-inkwell-fish", frame: "early", combos: ["nun"], who: { ar: "تفاسير مبكرة لنون", en: "Early interpretations of nun" }, position: { ar: "نون دواة سماوية أو حوت عظيم تستقر عليه الأرض.", en: "Nun is a celestial inkwell or an immense fish on which the earth rests." }, sources: [NGUYEN], reference: "Nguyen 2012, p. 10" },
  { id: "taha-yasin-prophet-names", frame: "early", combos: ["ta-ha", "ya-sin"], who: { ar: "قراءة مبكرة", en: "An early reading" }, position: { ar: "طه ويس قد تكونان اسمين للنبي محمد.", en: "Ta-Ha and Ya-Sin may be names of the Prophet Muhammad." }, sources: [NGUYEN], reference: "Nguyen 2012, pp. 10–11" },
  { id: "abu-aliya-periods", frame: "early", who: { ar: "أبو العالية الرياحي (ت 90هـ/709م)", en: "Abu al-Aliya al-Riyahi (d. 90/709)" },
    position: { ar: "كل حرف يخبر عن آجال الأمم، مع احتمال أن يكون لكل حرف معانٍ كثيرة.", en: "Each letter gives information about the lifetimes of nations, while each may also carry many meanings." },
    sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/253; Koç 2021, p. 37" },
  { id: "said-jubayr-ana-allah", frame: "early", who: { ar: "سعيد بن جبير (ت 94هـ/713م)", en: "Sa'id ibn Jubayr (d. 94/713)" },
    position: { ar: "الم تعني عنده «أنا الله أعلم»، وبعض الحروف اختصارات لكلمات لا نعرف جميع مفرداتها.", en: "For him alif-lam-mim means “I am God, I know”; some letters are abbreviations whose full words are not all known." },
    sources: [KOC, TABARI, RAZI], reference: "al-Tabari, Jami' 1/208; al-Razi, Mafatih 2/253" },
  { id: "mujahid-alphabet", frame: "early", who: { ar: "مجاهد بن جبر (ت 103هـ/721م)", en: "Mujahid ibn Jabr (d. 103/721)" },
    position: { ar: "روي عنه أنها حروف الهجاء، وأنها كلمات ابتدأ الله بها، وأنها أسماء للقرآن.", en: "He is reported to have called them alphabet letters, words with which God began, and names of the Qur'an." },
    note: { ar: "تعدد الروايات عن الراوي الواحد جزء من تاريخ المسألة نفسه.", en: "The coexistence of alternative reports from one transmitter is part of the history of the question itself." },
    people: ["person/mujahid-ibn-jabr"], sources: [KOC, TABARI], reference: "al-Tabari, Jami' 1/204–205, 209" },
  { id: "ikrimah-oath", frame: "early", who: { ar: "عكرمة مولى ابن عباس (ت 105هـ/723م)", en: "Ikrimah, client of Ibn Abbas (d. 105/723)" },
    position: { ar: "الم قسم، وروي عنه تأويل حروف أخرى داخل ألفاظ أو صفات.", en: "Alif-lam-mim is an oath; other letters are interpreted through words or attributes in further reports." },
    people: ["person/ikrima-mawla-ibn-abbas"], sources: [KOC, TABARI, ITQAN], reference: "al-Tabari, Jami' 1/207; al-Suyuti, Itqan 3/26" },
  { id: "dahhak-kaf-ha-ya", frame: "early", combos: ["kaf-ha-ya-ain-sad"], who: { ar: "الضحاك بن مزاحم (ت 105هـ/723م)", en: "al-Dahhak ibn Muzahim (d. 105/723)" },
    position: { ar: "في كهيعص: الكاف من الله، والهاء من جبريل، والياء من محمد، في قراءة اختزالية منقولة عنه.", en: "In kaf-ha-ya-ain-sad, a transmitted abbreviated reading assigns kaf to God, ha to Gabriel and ya to Muhammad." },
    people: ["person/al-dahhak-ibn-muzahim"], sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/253; Koç 2021, p. 38" },
  { id: "abu-rawq-attention", frame: "early", who: { ar: "أبو روق عطية بن الحارث (ت 105هـ/723م)", en: "Abu Rawq Atiyya ibn al-Harith (d. 105/723)" },
    position: { ar: "استعمل القرآن هذه الحروف لجذب انتباه المخاطبين إليه.", en: "The Qur'an used these letters to draw the addressees' attention to it." },
    sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/253; Koç 2021, p. 38" },
  { id: "muhammad-kab-acts", frame: "early", who: { ar: "محمد بن كعب القرظي (ت 108هـ/726م)", en: "Muhammad ibn Ka'b al-Qurazi (d. 108/726)" },
    position: { ar: "الم تدل عنده على أفعال الله، وتُفكك حروف أخرى إلى صفات وأفعال إلهية.", en: "Alif-lam-mim signifies acts of God, and other letters are decomposed into divine attributes and acts." },
    sources: [KOC, RAZI, ITQAN], reference: "al-Razi, Mafatih 2/253; al-Suyuti, Itqan 3/25" },
  { id: "hasan-words-started", frame: "early", who: { ar: "الحسن البصري (ت 110هـ/728م)", en: "al-Hasan al-Basri (d. 110/728)" },
    position: { ar: "هذه كلمات ابتدأ الله بها.", en: "These are words with which God began." },
    note: { ar: "روي عنه أيضاً في صاد أنها أمر من «صاد» بمعنى اعرضوا أعمالكم على القرآن، لا حرف مقطع.", en: "A report also takes sad of Surah 38 as an imperative meaning “measure your deeds against the Qur'an”, not as a disjoined letter." },
    sources: [KOC, TABARI], reference: "Ibn Abi Hatim 8/847; al-Tabari, Jami' 20/5–6" },
  { id: "qatada-names-quran", frame: "early", who: { ar: "قتادة والكلبي وابن جريج", en: "Qatada, al-Kalbi and Ibn Jurayj" },
    position: { ar: "الحروف أسماء للقرآن.", en: "The letters are names of the Qur'an." },
    sources: [KOC, TABARI, RAZI], reference: "al-Tabari, Jami' 1/204; al-Razi, Mafatih 2/253" },
  { id: "suddi-names", frame: "early", who: { ar: "السدي (ت 127هـ/745م)", en: "al-Suddi (d. 127/745)" },
    position: { ar: "روي عنه أنها أسماء للقرآن، وروي أيضاً أنها أسماء لله.", en: "He is reported both as calling them names of the Qur'an and as calling them names of God." },
    sources: [KOC, RAZI, DURR], reference: "al-Razi, Mafatih 2/253; al-Suyuti, al-Durr 1/57" },
  { id: "names-of-surahs", frame: "early", who: { ar: "زيد بن أسلم والخليل بن أحمد وسيبويه وعبد الرحمن بن زيد بن أسلم", en: "Zayd ibn Aslam, al-Khalil ibn Ahmad, Sibawayh and Abd al-Rahman ibn Zayd ibn Aslam" },
    position: { ar: "الحروف أسماء للسور التي افتتحت بها.", en: "The letters are names of the surahs they open." },
    sources: [KOC, TABARI, RAZI], reference: "al-Tabari, Jami' 1/206; al-Razi, Mafatih 2/252" },
  { id: "rabi-rewards-periods", frame: "early", who: { ar: "الربيع بن أنس (ت 139هـ/757م)", en: "al-Rabi' ibn Anas (d. 139/757)" },
    position: { ar: "الحروف أجور الله وابتلاءاته؛ وفي رواية أخرى كل حرف مدة لقوم وأمم.", en: "The letters are God's rewards and trials; in another report every letter is a period for peoples and nations." },
    sources: [KOC, TABARI, RAZI], reference: "al-Tabari, Jami' 1/209; al-Razi, Mafatih 2/253" },
  { id: "tabari-polyvalence", frame: "classical", who: { ar: "الطبري (ت 310هـ/923م)", en: "al-Tabari (d. 310/923)" },
    position: { ar: "الحرف الواحد يحتمل المعاني الصحيحة مجتمعة ولا يُقصر على معنى واحد بلا برهان؛ ويرد التفسير بحساب الجمل.", en: "One letter may carry its sound meanings together and is not restricted to a single meaning without proof; he rejects abjad-reckoning explanations." },
    people: ["person/al-tabari"], works: ["work/jami-al-bayan-al-tabari"], sources: [TABARI], reference: "al-Tabari, Jami' 1/204–220" },
  { id: "tahaddi-challenge", frame: "classical", who: { ar: "الفراء والمبرد وقطرب", en: "al-Farra', al-Mubarrad and Qutrub" },
    position: { ar: "الحروف جزء من تحدي القرآن للعرب: حُديّوا بمادة حروفهم نفسها؛ وعند قطرب أيضاً معنى جذب الانتباه.", en: "The letters are part of the Qur'an's challenge to the Arabs: they are challenged through the very material of their alphabet; Qutrub also gives the attention-catching explanation." },
    sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/253; Koç 2021, p. 39" },
  { id: "akhfash-special-oaths", frame: "classical", who: { ar: "الأخفش الأوسط (ت 215هـ/830م)", en: "al-Akhfash al-Awsat (d. 215/830)" },
    position: { ar: "الحروف ألفاظ خاصة جداً قصد الله القسم بها.", en: "The letters are very special expressions with which God intended to swear." },
    sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/254" },
  { id: "uwaysi-alphabet-primer", frame: "classical", who: { ar: "عبد العزيز بن يحيى الأويسي (ت 220هـ/835م)", en: "Abd al-Aziz ibn Yahya al-Uwaysi (d. 220/835)" },
    position: { ar: "الحروف رسالة للعرب أنهم يتعلمون أبسط الكلمات أولاً كما يفعل الطفل ثم يشتغلون بالقرآن.", en: "The letters tell the Arabs that they learn the simplest elements first, as a child does, and then engage the Qur'an." },
    sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/253" },
  { id: "thalab-sentence-boundary", frame: "classical", who: { ar: "أحمد بن يحيى ثعلب (ت 291هـ/904م)", en: "Ahmad ibn Yahya Tha'lab (d. 291/904)" },
    position: { ar: "الحروف نهاية جملة وابتداء جملة أخرى.", en: "The letters mark the end of one sentence and the beginning of another." },
    sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/254" },
  { id: "qaffal-letter-usage", frame: "classical", who: { ar: "القفال الشاشي (ت 365هـ/976م)", en: "al-Qaffal al-Shashi (d. 365/976)" },
    position: { ar: "العرب تستعمل بعض الحروف أسماءً لكلمات، فهذه الحروف أسماء لكلمات.", en: "Arabs use some letters as names for words, so these letters are names of words." },
    sources: [KOC, RAZI], reference: "al-Razi, Mafatih 2/252" },
  { id: "zamakhshari-challenge", frame: "classical", who: { ar: "الزمخشري، كما ينقل الزركشي", en: "al-Zamakhshari, as transmitted by al-Zarkashi" },
    position: { ar: "هذه الحروف نصف حروف المعجم ومن أكثرها دوراناً في الكلام؛ فالإعجاز قائم بمادة لغة العرب نفسها.", en: "The letters are half the alphabet and among its most recurrent letters; the Qur'an's inimitability is thus built from the Arabs' own language-material." },
    people: ["person/al-zamakhshari", "person/badr-al-din-al-zarkashi"], works: ["work/al-kashshaf", "work/al-itqan-fi-ulum-al-quran"], sources: ["source/burhan-dar-al-hadith-2006"], reference: "al-Zarkashi, al-Burhan, p. 118" },
  { id: "abjad-duration-criticised", frame: "classical", who: { ar: "أصحاب قول حساب الجمل، وردّهم الطبري وابن كثير والسيوطي ورشيد رضا", en: "The abjad-duration opinion, criticised by al-Tabari, Ibn Kathir, al-Suyuti and Rashid Rida" },
    position: { ar: "زُعم أن الحروف شيفرة عددية لمدة بقاء أمة النبي؛ حفظه التراث غالباً مع تضعيفه أو إسقاط إسناده.", en: "It was claimed that the letters encode how long the Prophet's community would endure; the tradition often preserved the claim while weakening its chain or discrediting it." },
    sources: [NGUYEN, TABARI, ITQAN], reference: "Nguyen 2012, pp. 15–16; al-Tabari, Jami' 1/220" },
  { id: "jalalayn-tafwid", frame: "classical", who: { ar: "جلال الدين المحلي وجلال الدين السيوطي في تفسير الجلالين", en: "Jalal al-Din al-Mahalli and Jalal al-Din al-Suyuti in Tafsir al-Jalalayn" },
    position: { ar: "في جميع المواضع تقريباً: الله أعلم بمراده بذلك.", en: "At nearly every occurrence: God knows best what He meant by it." },
    people: ["person/jalal-al-din-al-mahalli"], sources: ["source/tafsir-jalalayn-dar-al-marifa-uthmani", NGUYEN], reference: "Nguyen 2012, pp. 16–17" },
  { id: "legal-tafsir-omission", frame: "classical", who: { ar: "الجصاص وابن العربي صاحبا تفسيري الأحكام", en: "al-Jassas and Ibn al-Arabi, authors of legal tafsir works" },
    position: { ar: "لا يعالجان الحروف لأن غرضهما استخراج الأحكام لا التأويل اللغوي أو الإشاري.", en: "They do not treat the letters because their genre extracts legal rulings rather than linguistic or esoteric interpretation." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 16" },
  { id: "sulami-tsm", frame: "sufi", combos: ["ta-sin-mim"], who: { ar: "السلمي النيشابوري (ت 412هـ/1021م)", en: "al-Sulami of Nishapur (d. 412/1021)" },
    position: { ar: "طسم عنده: طرب أولياء الله، وسرور العارفين، ومقام المحبين.", en: "For him ta-sin-mim is the joy of God's friends, the delight of the gnostics and the spiritual station of the lovers of God." },
    people: ["person/al-sulami"], sources: [NGUYEN], reference: "Nguyen 2012, p. 12; al-Sulami, Haqa'iq al-tafsir" },
  { id: "qushayri-alif", frame: "sufi", combos: ["alif-lam-mim", "alif-lam-mim-sad", "alif-lam-ra", "alif-lam-mim-ra"], who: { ar: "القشيري (ت 465هـ/1072م)", en: "al-Qushayri (d. 465/1072)" },
    position: { ar: "يتأمل الألف في الم تارة عابداً قائماً وحده بين يدي الله، وتارة علامة على تفرد الله المطلق عن الخلق.", en: "He contemplates the alif of alif-lam-mim sometimes as a devoted servant standing alone before God, and sometimes as a sign of God's absolute uniqueness beyond creation." },
    people: ["person/al-qushayri"], sources: [NGUYEN], reference: "Nguyen 2012, p. 12; al-Qushayri, Lata'if al-isharat 1/65–66" },
  { id: "ibn-arabi-alm", frame: "sufi", combos: ["alif-lam-mim"], who: { ar: "ابن عربي (ت 638هـ/1240م) في الفتوحات المكية", en: "Ibn Arabi (d. 638/1240) in al-Futuhat al-Makkiyya" },
    position: { ar: "الألف المنفصل صورة للذات المتعالية المطلقة، والم في رؤاه رمزٌ لكلية الوجود بما فيه من تجليات علوية وإنسانية.", en: "The unconnected alif images the transcendent, unqualified Essence, while alif-lam-mim becomes in his visionary reading a symbolic totality of existence, divine and human." },
    people: ["person/ibn-arabi-muhyi-al-din"], sources: ["source/ibn-arabi-society-futuhat-editions", NGUYEN], reference: "Nguyen 2012, p. 12" },
  { id: "sulami-nun-light", frame: "sufi", combos: ["nun"], who: { ar: "السلمي في حرف النون", en: "al-Sulami on the letter nun" },
    position: { ar: "النون نور أزلي جُعل للنبي محمد، يضيء سره وقلوب أولياء أمته.", en: "Nun is a pre-eternal light made for the Prophet Muhammad, illumining his inner being and the hearts of the saints of his community." },
    people: ["person/al-sulami"], sources: [NGUYEN], reference: "Nguyen 2012, p. 12" },
  { id: "qashani-sad-ra", frame: "sufi", combos: ["sad", "alif-lam-ra", "alif-lam-mim-ra"], who: { ar: "عبد الرزاق القاشاني (ت 730هـ/1329م)", en: "Abd al-Razzaq al-Qashani (d. 730/1329)" },
    position: { ar: "الصاد الصورة المحمدية الكاملة، والراء الرحمة التي هي الذات المحمدية في قراءته الإشارية.", en: "In his esoteric reading, sad is the complete Muhammadan form and ra is mercy, itself the Muhammadan essence." },
    people: ["person/abd-al-razzaq-al-qashani"], sources: [NGUYEN], reference: "Nguyen 2012, p. 12" },
  { id: "ruzbihan-occurrences", frame: "sufi", combos: ["alif-lam-mim"], who: { ar: "روزبهان البقلي (ت 606هـ/1209م)", en: "Ruzbihan al-Baqli (d. 606/1209)" },
    position: { ar: "يجعل للحروف في كل موضع معاني جديدة؛ فالم في البقرة ذات وصفات وإظهار آيات، وفي آل عمران أولياء وجلال وجمال ومحبة.", en: "He gives the letters fresh meanings at different occurrences: alif-lam-mim in al-Baqarah points to essence, attributes and manifestation of signs; in Al Imran to God's friends, glory, beauty and love." },
    sources: [NGUYEN], reference: "Nguyen 2012, pp. 12–13" },
  { id: "ibn-ajiba-prophet-invocation", frame: "sufi", who: { ar: "ابن عجيبة", en: "Ibn Ajiba" }, position: { ar: "الحروف إشارات أو أدعية مختصرة إلى النبي محمد في ضوء النور المحمدي.", en: "The letters are abbreviated invocations or references to the Prophet Muhammad within the doctrine of Muhammadan light." }, sources: [NGUYEN], reference: "Nguyen 2012, pp. 10–11" },
  { id: "shadhili-hizb-al-bahr", frame: "sufi", combos: ["kaf-ha-ya-ain-sad", "ya-sin", "ta-sin", "ha-mim", "ain-sin-qaf"], who: { ar: "حزب البحر الشاذلي", en: "The Shadhili Litany of the Sea" }, position: { ar: "تُقرأ الحروف في الذكر ولا تُفك لغوياً؛ وتكرر حم سبعاً ويُروى أن الحزب يتضمن اسم الله الأعظم.", en: "The letters are recited devotionally rather than decoded; ha-mim is repeated seven times and a report says the litany contains God's greatest name." }, sources: [NGUYEN], reference: "Nguyen 2012, pp. 13–15" },
  { id: "shiite-imamate", frame: "modern-muslim", who: { ar: "روايات وقراءات في التقليد الشيعي", en: "Reports and readings in the Shi'i tradition" },
    position: { ar: "ترد أقوال شبيهة بالمأثور السني، كما تربط بعض المصادر الحروف بالإمامة وكربلاء والمهدي المنتظر.", en: "Similar transmitted explanations appear, while some sources connect the letters with the imamate, Karbala and the awaited mahdi." },
    note: { ar: "يعرض المتحف هذا التقليد موسوماً بمذهبه، كما يعرض حذف أسماء الأئمة من بعض التفاسير السنية ظاهرةً تاريخية في حدود النقل.", en: "The museum labels this tradition by school, and also presents the gradual omission of Imami names from some Sunni tafsir works as a historical feature of transmission." },
    sources: [KOC, NGUYEN], reference: "Koç 2021, p. 40; Nguyen 2012, p. 16" },
  { id: "tabatabai-similar-surahs", frame: "modern-muslim", who: { ar: "محمد حسين الطبطبائي", en: "Muhammad Husayn Tabataba'i" },
    position: { ar: "يلاحظ اجتماع الحروف نفسها على سور متقاربة في المضمون.", en: "He observes that the same letters tend to open surahs with similar content." },
    sources: [KOC], reference: "Koç 2021, p. 40" },
  { id: "rashid-rida-attention", frame: "modern-muslim", who: { ar: "محمد رشيد رضا", en: "Muhammad Rashid Rida" },
    position: { ar: "الحكمة المختارة عنده تنبيه السامع إلى ما يأتي بعد الحروف، وكثير من هذه السور يتصل بإثبات الرسالة والكتاب.", en: "His preferred wisdom is that the openings alert the listener to what follows; most of these surahs are connected with proving the message and the Book." },
    people: ["person/rashid-rida"], works: ["work/tafsir-al-manar"], sources: ["source/tafsir-manar-v08"], reference: "Tafsir al-Manar 8/261–262" },
  { id: "mawdudi-arabs-understood", frame: "modern-muslim", who: { ar: "أبو الأعلى المودودي", en: "Abu al-A'la Mawdudi" },
    position: { ar: "استدل بسكوت النبي عن شرحها على أن العرب الأولين فهموا وظيفتها أو دلالتها بطريقة ما.", en: "He argued from the Prophet's silence about explaining them that the first Arabs must in some way have understood their function or significance." },
    sources: [NGUYEN], reference: "Nguyen 2012, pp. 7–8" },
  { id: "bint-al-shati-anti-revisionist", frame: "modern-muslim", who: { ar: "بنت الشاطئ عائشة عبد الرحمن", en: "Bint al-Shati' A'isha Abd al-Rahman" },
    position: { ar: "ترد النظريات التي تجعل الحروف زائدة أجنبية؛ فهي تأتي بعد البسملة في المصحف، ولا تقبل جعلها علامات تحريرية لاحقة.", en: "She rejects theories that make the letters foreign additions; they occur after the basmalah in the mushaf and she does not accept them as later editorial marks." },
    sources: [NGUYEN], reference: "Nguyen 2012, pp. 17–18" },
  { id: "muallim-naci", frame: "modern-muslim", who: { ar: "معلم ناجي، كتاب «معماي إلهي» العثماني (1302هـ)", en: "Muallim Naci, the Ottoman book Muamma-yi Ilahi (1302 AH)" },
    position: { ar: "يعالج الحروف بوصفها معمى إلهياً ويناقش تصورات عصره، مثال على استمرار السؤال في الأدب العثماني الحديث.", en: "He treats the letters as a divine enigma and discusses the theories of his age, evidence that the question continued in late Ottoman letters." },
    sources: [KOC], reference: "Koç 2021, p. 43; Muallim Naci, Muamma-yi Ilahi (Istanbul, 1302)" },
  { id: "modern-inimitability-inheritance", frame: "modern-muslim", who: { ar: "عبده ورشيد رضا وقطب وأسد والصابوني وبنت الشاطئ وأونال", en: "Abduh, Rashid Rida, Qutb, Asad, al-Sabuni, Bint al-Shati' and Ünal" }, position: { ar: "الحروف من مادة لسان العرب والقرآن مع ذلك فوق قدرة البشر.", en: "The letters are part of the Arabs' linguistic material, yet the Qur'an remains beyond human power." }, sources: [NGUYEN], reference: "Nguyen 2012, pp. 11–12" },
  { id: "qutb-soil-inimitability", frame: "modern-muslim", who: { ar: "سيد قطب", en: "Sayyid Qutb" }, position: { ar: "الحروف كعناصر التربة المألوفة التي يتكون منها الكائن الحي العجيب.", en: "The letters are like familiar elements of soil from which a wondrous living being is formed." }, people: ["person/sayyid-qutb"], sources: [NGUYEN], reference: "Nguyen 2012, p. 12" },
  { id: "hashim-amir-ali-prophet-names", frame: "modern-muslim", who: { ar: "هاشم أمير علي", en: "Hashim Amir Ali" }, position: { ar: "أحال الحروف إلى النبي في قراءة تشبه ابن عجيبة وقدّمها بوصفها حلاً جديداً.", en: "He referred the letters to the Prophet in a reading like Ibn Ajiba's, presenting it as new." }, sources: [NGUYEN], reference: "Nguyen 2012, pp. 10–11" },
  { id: "daryabadi-psalm119", frame: "modern-muslim", combos: ["alif-lam-mim"], who: { ar: "عبد الماجد دريابادي", en: "Abdul Majid Daryabadi" }, position: { ar: "قارن الحروف بالترتيب الأبجدي في المزمور 119.", en: "He compared the letters with the alphabetic acrostic of Psalm 119." }, sources: [NGUYEN], reference: "Nguyen 2012, pp. 12–13" },
  { id: "golius-command", frame: "academic", combos: ["alif-lam-mim"], who: { ar: "يعقوب غوليوس (ت 1667م)، كما نقل جورج سيل", en: "Jacob Golius (d. 1667), as reported by George Sale" },
    position: { ar: "افترض أن الم اختصار «أمر لمحمد»، وأنها إضافة كاتب أو ناسخ لا جزء أصلي من النص.", en: "He conjectured that alif-lam-mim abbreviated amar li-Muhammad, “at the command of Muhammad”, and was a scribe's addition rather than part of the original text." },
    sources: [NGUYEN], reference: "Nguyen 2012, pp. 3–4" },
  { id: "noldeke-scribes", frame: "academic", who: { ar: "تيودور نولدكه", en: "Theodor Nöldeke" },
    position: { ar: "كل مجموعة حروف مونوغرام لصاحب مصحف رجع إليه زيد بن ثابت عند الجمع؛ فقُرئت الر في بعض التصورات لز ففُسّرت بالزبير، والمر بالمغيرة.", en: "Each letter-group was a monogram for the owner of a Qur'an manuscript consulted by Zayd ibn Thabit; in one reconstruction alif-lam-ra was read as alif-lam-zay and taken for al-Zubayr, while alif-lam-mim-ra was taken for al-Mughira." },
    note: { ar: "فرضية نصية تاريخية لا تعترف بالحروف جزءاً أصلياً من الوحي؛ وهي متنازع فيها حتى داخل الدرس الأكاديمي.", en: "A textual-historical hypothesis that does not treat the letters as original revelation; it is contested even within academic scholarship." },
    sources: [KOC, NGUYEN], reference: "Nguyen 2012, p. 4; Nöldeke, Geschichte des Qorans" },
  { id: "hirschfeld-initials", frame: "academic", who: { ar: "هارتفيغ هيرشفلد", en: "Hartwig Hirschfeld" },
    position: { ar: "عدّل فرضية نولدكه فجعل كل حرف مفرداً يشير إلى شخص من جماعة النبي؛ فكاف عنده أبو بكر ونون عثمان.", en: "He modified Nöldeke by making each individual letter point to a member of the Prophet's community: kaf for Abu Bakr and nun for Uthman, for example." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 4" },
  { id: "loth-word-abbreviations", frame: "academic", who: { ar: "أوتو لوث", en: "Otto Loth" },
    position: { ar: "احتمل أن تكون الحروف اختصارات لكلمات داخل السور لا لأصحاب مصاحف.", en: "He proposed that the letters might abbreviate words within the surahs rather than owners of manuscripts." },
    sources: [KOC], reference: "Koç 2021, pp. 40–41; Loth, ZDMG 35 (1881)" },
  { id: "robinson-sura-blocks", frame: "academic", who: { ar: "نيل روبنسون", en: "Neal Robinson" },
    position: { ar: "رغم عدم اقتناعه بنولدكه، اقترح أن الحروف قد تدل على كتل من السور كانت مقترنة قبل جمع القرآن فأبقاها المحررون معاً.", en: "While unconvinced by Nöldeke, he proposed that the letters might mark blocks of surahs grouped before the Qur'an's collection and kept together by its final editors." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 4; Robinson, Discovering the Qur'an, pp. 261–263" },
  { id: "dayeh-hawamim-intertextuality", frame: "academic", combos: ["ha-mim"], who: { ar: "إسلام دايه", en: "Islam Dayeh" }, position: { ar: "الحواميم قرينة محتملة على التناص والاتساق الزمني بين السور المكية.", en: "The hawamim are possible evidence of intertextuality and coherence among Meccan surahs." }, sources: [NGUYEN], reference: "Nguyen 2012, p. 22 n. 19; Dayeh 2010" },
  { id: "babi-qayyum-imitation", frame: "academic", who: { ar: "علي محمد الشيرازي كما يحلل نغوين", en: "Ali Muhammad Shirazi, as analysed by Nguyen" }, position: { ar: "افتتح سور قيوم الأسماء بحروف تحاكي السمة القرآنية؛ وهذا استقبال لا تفسير.", en: "The Qayyum al-asma' opens its surahs with letters imitating the Qur'anic feature; this is reception, not decoding." }, note: { ar: "استقبال تاريخي خارج الإطار السني.", en: "Historical reception outside the Sunni frame." }, sources: [NGUYEN], reference: "Nguyen 2012, p. 2" },
  { id: "bellamy-basmalah", frame: "academic", who: { ar: "جيمس بيلامي", en: "James A. Bellamy" },
    position: { ar: "اقترح أن معظم الحروف اختصارات قديمة للبسملة، وأن تنوعها ناتج عن تصحيف؛ فرضية محل نزاع.", en: "He proposed that most letters were old abbreviations of the basmalah and that their variation resulted from textual corruption; the hypothesis is contested." },
    sources: ["source/bellamy-mysterious-letters-jaos-1973", "source/massey-mysterious-letters-eq", NGUYEN], reference: "Bellamy, JAOS 93:3 (1973), pp. 267–285" },
  { id: "massey-apparatus", frame: "academic", who: { ar: "كيث ماسي", en: "Keith Massey" },
    position: { ar: "لاحظ ترتيباً هرمياً في الحروف واقترح أنها جهاز نقدي نصي استعمله زيد بن ثابت في الجمع، مستشهداً بممارسات في مخطوطات العهد الجديد.", en: "He observed a hierarchy in the letters and proposed that they were a critical textual apparatus used by Zayd ibn Thabit in compilation, citing pre-Islamic New Testament codex practices." },
    sources: ["source/massey-mysterious-letters-eq", NGUYEN], reference: "Nguyen 2012, pp. 4–5; Massey, Encyclopaedia of the Qur'an" },
  { id: "bauer-catchwords", frame: "academic", combos: ["nun", "sad"], who: { ar: "هانز باور", en: "Hans Bauer" },
    position: { ar: "الحروف اختصارات لكلمات مفتاحية في السور؛ فنون سورة القلم عنده من «مجنون» وصاد سورة ص من «الصافنات».", en: "The letters abbreviate catch-words in their surahs: nun of Surah 68 for majnun and sad of Surah 38 for al-safinat, for example." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 5" },
  { id: "seale-pointers", frame: "academic", combos: ["ta-ha"], who: { ar: "م. س. سيل", en: "M. S. Seale" },
    position: { ar: "الحروف إشارات إلى مواضع مركزية أو لافتة؛ فطاء طه تشير إلى الوادي المقدس طوى، وهاء إلى هارون.", en: "The letters point to central or striking passages: in Ta-Ha, ta indicates the sacred valley Tuwa and ha Aaron, Moses' brother." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 5; Seale, Qur'an and Bible" },
  { id: "goossens-sura-titles", frame: "academic", combos: ["alif-lam-ra", "alif-lam-mim-ra"], who: { ar: "إدوارد غوسنز", en: "Eduard Goossens" },
    position: { ar: "الحروف اختصارات لعناوين بديلة أو محتملة للسور؛ فالر قد تعني الرسل والمر المرسل، ما يربط سوراً ذات موضوع نبوي مشترك.", en: "The letters abbreviate actual or alternative surah titles: alif-lam-ra may mean al-rusul and alif-lam-mim-ra al-mursal, linking surahs concerned with prophets." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 5" },
  { id: "taha-husayn-codices", frame: "academic", who: { ar: "طه حسين، متأثراً برودويل", en: "Taha Husayn, influenced by Rodwell" },
    position: { ar: "قبِل احتمال أن تكون الحروف رموزاً ميزت مصاحف مختلفة قبل الجمع النهائي.", en: "He entertained the possibility that the letters were symbols distinguishing different Qur'anic codices before the definitive compilation." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 17" },
  { id: "blanchot-musical-signs", frame: "academic", who: { ar: "مسيو بلانشو، كما نقل زكي مبارك", en: "Monsieur Blanchot, as reported by Zaki Mubarak" },
    position: { ar: "اقترح أن الحروف علامات موسيقية أو إيقاعية تشبه الحروف في ملاحم الفرنسية القديمة.", en: "He proposed that the letters were musical or rhythmic signs akin to letters found in Old French chansons de geste." },
    sources: [NGUYEN], reference: "Nguyen 2012, p. 17" },
  { id: "ali-nasuh-al-tahir-verse-counts", frame: "numerical", combos: ["alif-lam-mim-sad"], who: { ar: "علي نصوح الطاهر", en: "Ali Nasuh al-Tahir" }, position: { ar: "قرأ القيم الجملية أعداداً للآيات الأولى؛ فالمص 161 عنده عدد آيات الأعراف المكية.", en: "He read abjad values as numbers of first-revealed verses: alif-lam-mim-sad equals 161, matched to Meccan verses of al-A'raf." }, sources: [NGUYEN], reference: "Nguyen 2012, pp. 17–18" },
  { id: "number-19", frame: "numerical", who: { ar: "رشاد خليفة", en: "Rashad Khalifa" },
    position: { ar: "دعوى بناء عددي على الرقم تسعة عشر مرتبطة بالحروف المقطعة؛ تُعرض كدعوى صاحبها لا كإجماع ولا كتحقق مستقل.", en: "A claimed numerical structure based on the number nineteen associated with the disjoined letters; it is presented as his claim, not consensus or independent verification." },
    sources: [KOC], reference: "Koç 2021, modern numerical discussion" },
  { id: "kaheel-kaf-ha-ya", frame: "numerical", combos: ["kaf-ha-ya-ain-sad"], who: { ar: "عبد الدائم الكحيل، مقطع «سر كهيعص في كلام المسيح»", en: "Abd al-Daim Kaheel, the reel “the secret of كهيعص in Jesus' speech”" },
    position: { ar: "يدعي أن كلام عيسى في مريم 19:30–33 يتكون من 33 كلمة، وأن حروف كهيعص تتكرر فيه 33 مرة، بما يوافق عنده عمر المسيح 33 سنة ورقم الآية 33.", en: "He claims that Jesus' speech in Maryam 19:30–33 consists of 33 words, that the letters of كهيعص recur in it 33 times, and that this matches what he takes as Jesus' age of 33 and verse number 33." },
    note: { ar: "هذه دعوى المتحدث بحسب تفريغ المقطع نحو 00:00–10:22؛ تحقق فحص المتحف الآلي من الأرقام بقيودها: حذف «قال» لأنها من كلام الراوي، وعدّ الألف المقصورة مع الياء والتاء المربوطة مع الهاء؛ أما دلالة الإعجاز فتبقى دعوى المتحدث لا حكماً للمتحف.", en: "This is the speaker's claim from the approximately 00:00–10:22 transcript; the museum’s mechanical check confirms the arithmetic only under those explicit conventions: the narrator’s qal is excluded, final aleph-maqsura is counted with ya, and taa marbuta with ha; the miracle inference remains the speaker’s claim, not a museum verdict." },
    people: ["person/abdel-daim-kaheel"], sources: ["source/facebook-engkaheel-reels", "source/tanzil-quran"], reference: "Facebook reel 1108489528212393, transcript c. 00:00–10:22" },
  { id: "kaheel-qaf", frame: "numerical", combos: ["qaf", "ain-sin-qaf"], who: { ar: "عبد الدائم الكحيل، مقطع إعجاز حرف القاف", en: "Abd al-Daim Kaheel, the reel on the letter qaf" },
    position: { ar: "يدعي أن القاف تتكرر 57 مرة في سورة الشورى و57 مرة في سورة ق، وأن مجموعها 114 بعدد سور القرآن، وأن 57 = 19×3، كما يستعمل جمع رقم كل سورة وعدد آياتها (95 = 19×5) وترتيب القاف الأبجدي.", en: "He claims that qaf occurs 57 times in Surah al-Shura and 57 times in Surah Qaf, totalling 114 like the number of Qur'an surahs; he also uses 57 = 19×3, the sums of each surah number and verse count (95 = 19×5), and qaf's abjad position." },
    note: { ar: "ينقل المقطع أيضاً تعليلاً لاستعمال «إخوان لوط» بدل «قوم لوط» في سورة ق؛ تحقق فحص المتحف الآلي من تكرار القاف 57+57 في النص المصحفي المجمد ومن مجموعي 95؛ أما دلالة الإعجاز فتبقى دعوى المتحدث لا حكماً للمتحف.", en: "The reel also explains the wording “brothers of Lot” rather than “people of Lot” in Surah Qaf; the 57+57 qaf counts and the two 95 sums check mechanically against the frozen mushaf text; the miracle inference remains the speaker’s claim, not a museum verdict." },
    people: ["person/abdel-daim-kaheel"], sources: ["source/facebook-engkaheel-reels", "source/tanzil-quran"], reference: "EngKaheel qaf reel, transcript c. 00:00–06:50" },
];

const FRAME_ORDER: MuqattaatInterpretation["frame"][] = ["early", "classical", "sufi", "modern-muslim", "academic", "numerical"];
export function muqattaatInterpretationsFor(slug: string) {
  return MUQATTAAT_INTERPRETATIONS.filter((i) => !i.combos || i.combos.includes(slug))
    .sort((a, b) => Number(Boolean(b.combos)) - Number(Boolean(a.combos)) || FRAME_ORDER.indexOf(a.frame) - FRAME_ORDER.indexOf(b.frame) || (a.combos?.length ?? 99) - (b.combos?.length ?? 99));
}

// Kaheel's two reels make countable claims. These checks do not adopt the miracle inference; they pin down
// the exact counting conventions so the claim is reproducible against the frozen Tanzil records. In the
// Jesus-speech count the narrative قال is outside the quoted speech; final aleph-maqsura is counted with ya,
// and taa marbuta with ha, matching the speaker's own explanation.
export function checkMuqattaatArithmetic(nodes: any[]) {
  const passages = nodes.filter((n: any) => n.class === "passage" && n.data?.unit === "ayah");
  const suraText = (sura: number, verses: number) => passages.filter((n: any) => n.data.sura === sura && n.data.aya <= verses)
    .sort((a: any, b: any) => a.data.aya - b.data.aya).map((n: any) => n.data.text as string).join(" ");
  const count = (text: string, chars: string) => [...chars].reduce((n, ch) => n + [...text].filter((x) => x === ch).length, 0);
  const q42 = count(suraText(42, 53), "ق");
  const q50 = count(suraText(50, 45), "ق");
  const speechRaw = [30, 31, 32, 33].map((aya) => passages.find((n: any) => n.data.sura === 19 && n.data.aya === aya)?.data.text ?? "").join(" ");
  const wordCount = speechRaw.trim().split(/\s+/).filter(Boolean).length - 1; // remove the narrator's قال
  const counts = {
    kaf: count(speechRaw, "ك"), ha: count(speechRaw, "هة"), ya: count(speechRaw, "يى"),
    ain: count(speechRaw, "ع"), sad: count(speechRaw, "ص"),
  };
  const total = counts.kaf + counts.ha + counts.ya + counts.ain + counts.sad;
  if (q42 !== 57 || q50 !== 57) throw new Error(`muqattaat qaf count checksum failed: 42=${q42}, 50=${q50}`);
  if (wordCount !== 33 || total !== 33 || counts.kaf !== 4 || counts.ha !== 3 || counts.ya !== 18 || counts.ain !== 6 || counts.sad !== 2) {
    throw new Error(`muqattaat Jesus-speech checksum failed: words=${wordCount}, letters=${total}, counts=${JSON.stringify(counts)}`);
  }
  return { qaf: { q42, q50, total: q42 + q50 }, jesusSpeech: { words: wordCount, counts, total } };
}

export function muqattaatItems(nodes: any[]) {
  const byId = new Map(nodes.map((n: any) => [n.id, n]));
  const missing: string[] = [];
  const items = MUQATTAAT_COMBINATIONS.map((c) => {
    const node = byId.get(c.concept);
    if (!node) missing.push(c.concept);
    const passages = c.surahs.map((s) => {
      const id = `passage/quran-${s}-1`;
      const p = byId.get(id);
      if (!p) missing.push(id);
      return { surah: s, id, node: p };
    });
    return { ...c, node, passages };
  });
  if (missing.length) throw new Error(`muqattaat: missing graph records: ${missing.join(", ")}`);
  checkMuqattaatArithmetic(nodes);
  return items;
}
