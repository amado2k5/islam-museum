// The museum never types an honorific in its text: it is added where the text is shown, once in a passage, and after
// Muhammad's title alone. The rules follow site/src/lib/markdown.ts, narrowed: when in doubt it adds nothing.
const AR = "\u0600-\u06ff\u0750-\u077f", end = (l) => `(?![${l}])`, names = (s, l) => new RegExp(`(?<![${l}])(?:${s})${end(l)}`);
const LAT = "A-Za-zÀ-ɏ";
const TITLE = {
  en: /\b(?:the )?Prophet Muhammad\b(?!['’\w-])|\b[Tt]he (?:Prophet|Messenger of (?:God|Allah))\b(?!['’\w-])(?!\s+(?:of|to)\b)(?!,?\s+(?:[A-Z]|al-))/g,
  ar: new RegExp(`(?<![${AR}])(?:النبي محمد|رسول الله|النبي)${end(AR)}(?!\\s+(?:الوحيد|الذي|محمد|إلى|من بني|في بني))`, "g"),
  ur: new RegExp(`(?<![${AR}])(?:رسول اللہ|نبی کریم|نبی اکرم)${end(AR)}`, "g"),
  fr: new RegExp(`(?<![${LAT}])(?:[Ll]e Prophète Muhammad|[Ll]e Messager de Dieu|[Ll]’Envoyé de Dieu|[Ll]'Envoyé de Dieu|[Ll]e Prophète)(?![${LAT}'’-])(?!\\s+(?:de|des|du|d['’])(?![${LAT}]))(?!,?\\s+(?:\\p{Lu}|al-))`, "gu"),
  es: new RegExp(`(?<![${LAT}])(?:[Ee]l Profeta Muhammad|[Ee]l Profeta Mahoma|[Ee]l Mensajero de Dios|[Ee]l Enviado de Dios|[Ee]l Profeta)(?![${LAT}'’-])(?!\\s+(?:de|del)(?![${LAT}]))(?!,?\\s+(?:\\p{Lu}|al-))`, "gu"),
  tr: new RegExp(`(?<![${LAT}])(?:Hz\\. Muhammed|Peygamber Muhammed|Allah['’]ın (?:Elçisi|Resulü)|Hz\\. Peygamber)(?![${LAT}'’-])(?!,?\\s+(?:\\p{Lu}|el-))`, "gu"),
  id: new RegExp(`(?<![${LAT}])(?:Nabi Muhammad|Rasulullah|Utusan Allah)(?![${LAT}'’-])(?!,?\\s+(?:\\p{Lu}|al-))`, "gu"),
};
const OTHERS = {
  en: /\b(Adam|Idris|Nuh|Noah|Hud|Salih|Ibrahim|Abraham|Lut|Lot|Ismail|Isma'il|Ishmael|Ishaq|Isaac|Yaqub|Jacob|Yusuf|Joseph|Ayyub|Job|Shu'?ayb|Musa|Moses|Harun|Aaron|Dawud|David|Sulayman|Solomon|Ilyas|Elijah|Yunus|Jonah|Zakariyya|Zechariah|Yahya|John|Isa|Jesus|Daniel|Samuel|Musaylima|Mani|Zoroaster)\b/,
  ar: names("آدم|إدريس|نوح|هود|صالح|إبراهيم|لوط|إسماعيل|إسحاق|يعقوب|يوسف|أيوب|شعيب|موسى|هارون|ذو الكفل|ذي الكفل|داود|سليمان|إلياس|اليسع|يونس|زكريا|يحيى|عيسى|المسيح|صموئيل|شموئيل|دانيال|يوشع|شيث|حزقيال|إرميا|إشعيا|عزير|الخضر|لقمان|مسيلمة|زرادشت|ماني", AR),
  ur: names("آدم|ادریس|نوح|ہود|صالح|ابراہیم|لوط|اسماعیل|اسحاق|یعقوب|یوسف|ایوب|شعیب|موسیٰ|موسی|ہارون|داؤد|داود|سلیمان|الیاس|الیسع|یونس|زکریا|یحییٰ|یحیی|عیسیٰ|عیسی|مسیح|سموئیل|شموئیل|دانیال|یوشع|شیث|حزقیل|یرمیاہ|عزیر|خضر|لقمان|مسیلمہ|زرتشت|مانی", AR),
  fr: names("Adam|Idris|Noé|Houd|Hud|Salih|Abraham|Ibrahim|Loth|Ismaël|Isaac|Jacob|Joseph|Yusuf|Job|Chouayb|Moïse|Musa|Aaron|David|Salomon|Élie|Élisée|Jonas|Zacharie|Jean|Jésus|Issa|Samuel|Daniel|Josué|Ézéchiel|Jérémie|Isaïe|Musaylima|Mani|Zoroastre", LAT),
  es: names("Adán|Idris|Noé|Hud|Salih|Abraham|Ibrahim|Lot|Ismael|Ismail|Isaac|Jacob|José|Yusuf|Job|Shuayb|Moisés|Musa|Aarón|David|Salomón|Elías|Eliseo|Jonás|Zacarías|Juan|Jesús|Isa|Samuel|Daniel|Josué|Ezequiel|Jeremías|Isaías|Esdras|Luqman|Musaylima|Mani|Zoroastro", LAT),
  tr: names("Âdem|Adem|İdris|Nuh|Hûd|Hud|Sâlih|Salih|İbrahim|Lût|Lut|İsmail|İshak|Yakup|Yakub|Yusuf|Eyyub|Eyüp|Şuayb|Musa|Harun|Zülkifl|Davut|Davud|Süleyman|İlyas|Elyesa|Yunus|Zekeriya|Yahya|İsa|Şemuel|Danyal|Yuşa|Hızır|Üzeyir|Lokman|Müseylime|Mani|Zerdüşt", LAT),
  id: names("Adam|Idris|Nuh|Hud|Saleh|Ibrahim|Luth|Ismail|Ishak|Yakub|Yusuf|Ayub|Syu'?aib|Musa|Harun|Zulkifli|Daud|Sulaiman|Ilyas|Ilyasa|Yunus|Zakaria|Yahya|Isa|Samuel|Daniel|Yusya|Khidr|Khidir|Uzair|Luqman|Musailamah|Mani|Zoroaster", LAT),
};
// a title that carries his name, or that no other prophet is given in these texts
const HIS = { en: /Muhammad/, ar: /محمد/, ur: /$^/, fr: /Muhammad/, es: /Muhammad|Mahoma/, tr: /Muhammed/, id: /Muhammad|Rasulullah/ };
/** `next` is the label of the link that follows: "the Prophet [[Muhammad]]" is one name. */
export function honour(text, state, next = "", lang = "en") {
  if (state.done) return text;
  return text.replace(TITLE[lang], (m, ...a) => {
    const at = a[a.length - 2], close = at + m.length;
    if (state.done || (close === text.trimEnd().length && next)) return m;
    if (!HIS[lang].test(m) && (state.other || OTHERS[lang].test(text))) return m;
    if (/لا إله إلا الله|لا الہ الا اللہ/.test(text.slice(Math.max(0, at - 60), at))) return m; // the words of the creed stay as they are
    state.done = true; return `${m} \ufdfa`;
  });
}
