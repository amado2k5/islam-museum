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
}
export const MUQATTAAT_INTERPRETATIONS: MuqattaatInterpretation[] = [
  { id: "tafwid", frame: "early", who: { ar: "الشعبي وجماعة، كما ينقل البغوي", en: "al-Sha'bi and others, as transmitted by al-Baghawi" },
    position: { ar: "الحروف من المتشابه الذي استأثر الله بعلمه؛ تُؤمن بها ويُوكَل علمها إلى الله.", en: "The letters belong to the ambiguous matters whose knowledge God kept to Himself; they are believed in and their meaning is entrusted to God." },
    people: ["person/al-baghawi-al-husayn-ibn-muhammad"], sources: ["source/tahdhib-tafsir-baghawi-tayba-2009"] },
  { id: "ibn-abbas-acronyms", frame: "early", who: { ar: "روايات منسوبة إلى ابن عباس ورواته", en: "Reports attributed to Ibn Abbas and his transmitters" },
    position: { ar: "الحروف اختصارات أو إشارات إلى ألفاظ تامة من أسماء الله وصفاته؛ الأسانيد والروايات فيها مختلفة.", en: "The letters abbreviate or point to complete divine names and attributes; the transmitting chains and reports differ." },
    works: ["work/jami-al-bayan-al-tabari"], sources: ["source/tafsir-tabari-shakir-v01"] },
  { id: "tabari-polyvalence", frame: "classical", who: { ar: "الطبري", en: "al-Tabari" },
    position: { ar: "الحرف الواحد يحتمل المعاني الصحيحة مجتمعة ولا يُقصر على معنى واحد بلا برهان؛ ويرد التفسير بحساب الجمل.", en: "One letter may carry its sound meanings together and is not restricted to a single meaning without proof; he rejects abjad-reckoning explanations." },
    people: ["person/al-tabari"], works: ["work/jami-al-bayan-al-tabari"], sources: ["source/tafsir-tabari-shakir-v01"] },
  { id: "zamakhshari-challenge", frame: "classical", who: { ar: "الزمخشري، كما ينقل الزركشي", en: "al-Zamakhshari, as transmitted by al-Zarkashi" },
    position: { ar: "هذه الحروف نصف حروف المعجم ومن أكثرها دوراناً في الكلام؛ فالإعجاز قائم بمادة لغة العرب نفسها.", en: "The letters are half the alphabet and among its most recurrent letters; the Qur'an's inimitability is thus built from the Arabs' own language-material." },
    people: ["person/al-zamakhshari", "person/badr-al-din-al-zarkashi"], works: ["work/al-kashshaf", "work/al-itqan-fi-ulum-al-quran"], sources: ["source/burhan-dar-al-hadith-2006"] },
  { id: "sufi-letter-science", frame: "sufi", who: { ar: "تقليد علوم الحروف عند ابن عربي والبوني ومن بعدهما", en: "The letter-science tradition associated with Ibn Arabi, al-Buni and later writers" },
    position: { ar: "للحروف مراتب وأسرار إشارية؛ قراءة داخل التقليد الصوفي لا قياساً لغوياً أو تاريخياً عاماً.", en: "The letters possess inner ranks and secrets; this is an esoteric reading within Sufi tradition, not a general linguistic or historical measurement." },
    people: ["person/ibn-arabi-muhyi-al-din"], sources: ["source/ibn-arabi-society-futuhat-editions"] },
  { id: "rashid-rida-attention", frame: "modern-muslim", who: { ar: "محمد رشيد رضا", en: "Muhammad Rashid Rida" },
    position: { ar: "الحكمة المختارة عنده تنبيه السامع إلى ما يأتي بعد الحروف، وكثير من هذه السور يتصل بإثبات الرسالة والكتاب.", en: "His preferred wisdom is that the openings alert the listener to what follows; most of these surahs are connected with proving the message and the Book." },
    people: ["person/rashid-rida"], works: ["work/tafsir-al-manar"], sources: ["source/tafsir-manar-v08"] },
  { id: "western-revisionary", frame: "academic", who: { ar: "نولدكه وهيرشفلد ومن تبع نقاشهما", en: "Nöldeke, Hirschfeld and the discussion following them" },
    position: { ar: "فرضيات تاريخية نصية تجعل الحروف علامات نسّاخ أو أسماء/اختصارات قديمة؛ تُعرض كفرضيات أكاديمية متنازع فيها.", en: "Textual-historical hypotheses treat the letters as scribal marks or old names/abbreviations; they are presented as contested academic hypotheses." },
    sources: ["source/koc-muqattaat-chronological-2021", "source/nguyen-exegesis-muqattaat"] },
  { id: "bellamy-basmalah", frame: "academic", who: { ar: "جيمس بيلامي", en: "James A. Bellamy" },
    position: { ar: "اقترح أن بعض الحروف بقايا اختصارات قديمة للبسملة أصابها تصحيف؛ فرضية محل نزاع.", en: "He proposed that some letters are corrupted remnants of old abbreviations of the basmalah; the hypothesis is contested." },
    sources: ["source/bellamy-mysterious-letters-jaos-1973", "source/massey-mysterious-letters-eq"] },
  { id: "number-19", frame: "numerical", who: { ar: "رشاد خليفة", en: "Rashad Khalifa" },
    position: { ar: "دعوى بناء عددي على الرقم تسعة عشر مرتبطة بالحروف المقطعة؛ تُعرض كدعوى صاحبها لا كإجماع ولا كتحقق مستقل.", en: "A claimed numerical structure based on the number nineteen associated with the disjoined letters; it is presented as his claim, not consensus or independent verification." },
    sources: ["source/koc-muqattaat-chronological-2021"] },
  { id: "kaheel-numerical", frame: "numerical", who: { ar: "عبد الدائم الكحيل", en: "Abd al-Daim Kaheel" },
    position: { ar: "يرى في كهيعص وحرف القاف تناظرات وإشارات عددية ولغوية تدعم عنده الإعجاز؛ مقاطعه مصدر أولي لأقواله لا تحققاً مستقلاً لها.", en: "He argues that كهيعص and qaf display numerical and linguistic symmetries supporting inimitability; his videos are primary evidence of his claims, not independent verification." },
    people: ["person/abdel-daim-kaheel"], sources: ["source/facebook-engkaheel-reels"] },
];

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
  return items;
}
