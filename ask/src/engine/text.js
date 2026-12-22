// How text becomes terms. The index builder (tools/) and the visitor's browser run this same file, so a word typed in
// a question always meets the word as it was indexed. No imports and no data files: plain rules only. The functions
// exported one by one are the English ones; textOf() at the end makes the same set for another language (lang/).

/** Spellings people type, folded to the spelling the museum uses. Whole words, after normalising. */
export const VARIANTS = {
  koran: "quran", quraan: "quran", coran: "quran", quranic: "quran", koranic: "quran",
  mohammed: "muhammad", mohammad: "muhammad", muhammed: "muhammad", mohamed: "muhammad", mohamad: "muhammad", muhamad: "muhammad", mahomet: "muhammad",
  moslem: "muslim", moslems: "muslims", mussulman: "muslim",
  omar: "umar", othman: "uthman", osman: "uthman", usman: "uthman", ottman: "uthman",
  ayesha: "aisha", aysha: "aisha", aishah: "aisha", khadijah: "khadija", khadeeja: "khadija", khadeejah: "khadija", fatimah: "fatima", hafsah: "hafsa",
  hussein: "husayn", hussain: "husayn", husain: "husayn", hosein: "husayn", husein: "husayn", hassan: "hasan",
  makkah: "mecca", makka: "mecca", mekka: "mecca", madinah: "medina", madina: "medina", madeenah: "medina",
  kaaba: "kaba", kabah: "kaba", caaba: "kaba", kaabah: "kaba",
  bin: "ibn", ben: "ibn", abou: "abu", aboo: "abu", abdul: "abd", abdel: "abd", abdal: "abd",
  salat: "salah", salaat: "salah", namaz: "salah", zakah: "zakat", zakaat: "zakat", sawm: "sawm", siyam: "sawm", roza: "sawm",
  haj: "hajj", hadj: "hajj", umra: "umrah", ramadhan: "ramadan", ramazan: "ramadan", eed: "eid",
  shiite: "shia", shiites: "shia", shii: "shia", shias: "shia", sunnis: "sunni", sunnite: "sunni", sufis: "sufi",
  sharia: "sharia", shariah: "sharia", shariat: "sharia", fikh: "fiqh",
  ahadith: "hadith", hadeeth: "hadith", hadiths: "hadith", hadees: "hadith", hadis: "hadith",
  surat: "sura", surah: "sura", surahs: "sura", suras: "sura", ayah: "aya", ayat: "aya", ayahs: "aya",
  sunnah: "sunna", sirah: "sira", seerah: "sira", seera: "sira", ummah: "umma", wudhu: "wudu", woodoo: "wudu", ablution: "wudu", ablutions: "wudu",
  tawheed: "tawhid", tauhid: "tawhid", shahadah: "shahada", kalima: "shahada", dhikr: "dhikr", zikr: "dhikr", dua: "dua", duaa: "dua",
  djinn: "jinn", jinns: "jinn", genie: "jinn", genies: "jinn", iblees: "iblis", shaitan: "shaytan", shaytaan: "shaytan",
  caliphs: "caliph", khalifa: "caliph", khalifah: "caliph", khaleefah: "caliph", caliphate: "caliphate", khilafah: "caliphate", khilafa: "caliphate",
  saladin: "saladin", avicenna: "avicenna", averroes: "averroes", ghazzali: "ghazali", gazali: "ghazali", bukhaari: "bukhari", bokhari: "bukhari",
  khaldoun: "khaldun", kaldun: "khaldun", batutta: "battuta", batuta: "battuta", battutah: "battuta", khawarizmi: "khwarizmi", khwarazmi: "khwarizmi", biruny: "biruni",
  shafii: "shafii", shafi: "shafii", hanafite: "hanafi", malikite: "maliki", hanbalite: "hanbali",
  masjid: "mosque", masjids: "mosque", mosques: "mosque", hijrah: "hijra", hegira: "hijra", taraweeh: "tarawih", itikaaf: "itikaf",
  jannah: "janna", jahannum: "jahannam", mahdee: "mahdi", masih: "messiah", kibla: "qibla", qiblah: "qibla", azan: "adhan", athan: "adhan",
  hejab: "hijab", nikab: "niqab", jihaad: "jihad", talaaq: "talaq", nikaah: "nikah", tafseer: "tafsir", imaam: "imam", imaan: "iman", eman: "iman",
  usury: "riba", ribaa: "riba", moses: "moses", jesus: "jesus", isa: "isa", eesa: "isa", moosa: "musa", ebrahim: "ibrahim", ibraheem: "ibrahim",
  yousuf: "yusuf", yousef: "yusuf", yusef: "yusuf", noah: "noah", nooh: "nuh", dawood: "dawud", daud: "dawud", sulaiman: "sulayman", suleiman: "sulayman", suleyman: "sulayman",
  zayd: "zayd", zaid: "zayd", zaynab: "zaynab", zainab: "zaynab", zeinab: "zaynab", sumayyah: "sumayya", hamzah: "hamza", talhah: "talha", hurairah: "hurayra", huraira: "hurayra", hurayrah: "hurayra",
  bakar: "bakr", mutazilah: "mutazila", mutazilites: "mutazila", asharites: "ashari", ashaarite: "ashari", kharijites: "khawarij", kharijite: "khawarij",
  qurayshi: "quraysh", quraish: "quraysh", koraish: "quraysh", qureshi: "quraysh", andalusia: "andalus", isfahan: "isfahan", esfahan: "isfahan", baghdaad: "baghdad",
  taymiyyah: "taymiyya", taimiyah: "taymiyya", taymiyah: "taymiyya", taimiyya: "taymiyya", qayyem: "qayyim", katheer: "kathir", nawawee: "nawawi",
  aljazari: "jazari", alhazen: "alhazen", haitham: "haytham", haithem: "haytham", hanifah: "hanifa", haneefa: "hanifa", haneefah: "hanifa",
};

/** Words that carry no subject. "al" and "el" are here because people type a name with or without the article. */
export const STOP = new Set(("a an the and or but if of in on at to for from by with about into over after before between through during as is are was were be been being am do does did doing done have has had having " +
  "i me my we us our you your he him his she her hers it its they them their this that these those there here what which who whom whose when where why how can could will would shall should may might must " +
  "not no nor so than too very just also any some such only own same more most other each few both all please tell explain describe give know want like mean means meaning called call say says said " +
  "al el ul ud ad as ar at az ash us let get got does whats whos wheres hows im ive one two").split(" "));

/** Lower case, no accents, no apostrophes or ayn/hamza marks, the honorific signs out, hyphens to spaces. */
export function normalize(s) {
  return String(s ?? "")
    .replace(/[\ufdfa\ufdfb\ufdfd]|[\u2066-\u2069\u200e\u200f]/g, " ")
    .replace(/['’](s|S)\b/g, "")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’‘`ʿʾʼʻ´]/g, "")
    .replace(/ı/g, "i").replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/ø/g, "o").replace(/đ/g, "d").replace(/ł/g, "l")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

/** Every word of the text in order, folded to one spelling. */
export function words(s) {
  const n = normalize(s);
  if (!n) return [];
  // Muqaddimah and Muqaddima, sunnah and sunna: a closing "ah" is written both ways, so both lose the h
  return n.split(" ").map((w) => (Object.hasOwn(VARIANTS, w) ? VARIANTS[w] : w)).map((w) => (w.length > 4 && w.endsWith("ah") ? w.slice(0, -1) : w));
}

// ---- The Porter stemmer (M. F. Porter, 1980), the plain algorithm, so "prayed", "prays" and "praying" meet. ----
const isC = (w, i) => { const c = w[i]; return "aeiou".includes(c) ? false : c === "y" ? (i === 0 ? true : !isC(w, i - 1)) : true; };
const measure = (w) => { let m = 0, i = 0; const n = w.length; while (i < n && isC(w, i)) i++; while (i < n) { while (i < n && !isC(w, i)) i++; if (i >= n) break; m++; while (i < n && isC(w, i)) i++; } return m; };
const hasV = (w) => { for (let i = 0; i < w.length; i++) if (!isC(w, i)) return true; return false; };
const dbl = (w) => w.length > 1 && w[w.length - 1] === w[w.length - 2] && isC(w, w.length - 1);
const cvc = (w) => { const n = w.length; return n > 2 && isC(w, n - 1) && !isC(w, n - 2) && isC(w, n - 3) && !"wxy".includes(w[n - 1]); };
const S2 = [["ational", "ate"], ["tional", "tion"], ["enci", "ence"], ["anci", "ance"], ["izer", "ize"], ["abli", "able"], ["alli", "al"], ["entli", "ent"], ["eli", "e"], ["ousli", "ous"], ["ization", "ize"], ["ation", "ate"], ["ator", "ate"], ["alism", "al"], ["iveness", "ive"], ["fulness", "ful"], ["ousness", "ous"], ["aliti", "al"], ["iviti", "ive"], ["biliti", "ble"]];
const S3 = [["icate", "ic"], ["ative", ""], ["alize", "al"], ["iciti", "ic"], ["ical", "ic"], ["ful", ""], ["ness", ""]];
const S4 = ["al", "ance", "ence", "er", "ic", "able", "ible", "ant", "ement", "ment", "ent", "ou", "ism", "ate", "iti", "ous", "ive", "ize"];
const cache = new Map();
export function stem(word) {
  if (word.length < 4 || /\d/.test(word)) return word;
  const hit = cache.get(word);
  if (hit) return hit;
  let w = word;
  if (w.endsWith("sses")) w = w.slice(0, -2); else if (w.endsWith("ies")) w = w.slice(0, -2); else if (!w.endsWith("ss") && w.endsWith("s")) w = w.slice(0, -1);
  if (w.endsWith("eed")) { if (measure(w.slice(0, -3)) > 0) w = w.slice(0, -1); }
  else {
    let cut = null;
    if (w.endsWith("ed") && hasV(w.slice(0, -2))) cut = w.slice(0, -2); else if (w.endsWith("ing") && hasV(w.slice(0, -3))) cut = w.slice(0, -3);
    if (cut !== null) { w = cut; if (/(at|bl|iz)$/.test(w)) w += "e"; else if (dbl(w) && !/[lsz]$/.test(w)) w = w.slice(0, -1); else if (measure(w) === 1 && cvc(w)) w += "e"; }
  }
  if (w.endsWith("y") && hasV(w.slice(0, -1))) w = w.slice(0, -1) + "i";
  for (const [a, b] of S2) if (w.endsWith(a)) { const st = w.slice(0, -a.length); if (measure(st) > 0) w = st + b; break; }
  for (const [a, b] of S3) if (w.endsWith(a)) { const st = w.slice(0, -a.length); if (measure(st) > 0) w = st + b; break; }
  { let done = false; for (const a of [...S4].sort((x, y) => y.length - x.length)) if (w.endsWith(a)) { const st = w.slice(0, -a.length); if (measure(st) > 1) w = st; done = true; break; }
    if (!done && /[st]ion$/.test(w) && measure(w.slice(0, -3)) > 1) w = w.slice(0, -3); }
  if (w.endsWith("e")) { const st = w.slice(0, -1); if (measure(st) > 1 || (measure(st) === 1 && !cvc(st))) w = st; }
  if (measure(w) > 1 && dbl(w) && w.endsWith("l")) w = w.slice(0, -1);
  if (cache.size > 400000) cache.clear();
  cache.set(word, w);
  return w;
}

/** The index terms of a text, in order: folded, without stop words, stemmed. */
export function terms(s) {
  const out = [];
  for (const w of words(s)) if (!STOP.has(w) && (w.length > 1 || /\d/.test(w))) out.push(stem(w));
  return out;
}

/** The key a name is filed under: words in order without the article, so "al-Ghazali", "Al Ghazzali" and "ghazali" are one key. */
export const nameKey = (s) => words(s).filter((w) => !["al", "el", "the", "ul", "ad", "ar", "as", "az", "ash", "at", "an"].includes(w)).join(" ");
/** The consonants of a key: the fallback when a name is spelled in a way no list foresees (Khattaab, Batoota). */
export function skeleton(key) {
  const s = key.replace(/ph/g, "f").replace(/ck/g, "k").replace(/q/g, "k").replace(/dh|z/g, "d").replace(/th/g, "t").replace(/[aeiouy]+/g, "").replace(/w/g, "").replace(/h\b/g, "").replace(/(.)\1+/g, "$1").trim();
  return s.replace(/ /g, "").length >= 4 ? s : "";
}

/** FNV-1a: which shard a key lives in. */
export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Plain words of a stored passage: [[id|label]] is a link to a card, *x* emphasis. */
export const plain = (s) => String(s ?? "").replace(/\[\[([^\]|]+)\|([^\]]*)\]\]/g, "$2").replace(/\*\*?|__/g, "");

const ABBR = /(?:\b(?:Dr|Mr|Mrs|St|vol|no|p|pp|ed|eds|ca|c|d|b|r|fl|e\.g|i\.e|cf|etc|Abu|Ibn|v|vv|ch)|\b[A-Z])\.$/;
/** Sentences of a passage. Never cuts inside a [[link]] or after a common abbreviation. */
export function sentences(s) {
  const out = [];
  let cur = "";
  for (const part of String(s).split(/(?<=[.!?]["”’)\]]*)\s+(?=["“‘(\[*]*[A-Z0-9'ʿ])|\n+/)) {
    if (!part) continue;
    cur = cur ? `${cur} ${part}` : part;
    const open = (cur.match(/\[\[/g) || []).length !== (cur.match(/\]\]/g) || []).length;
    if (open || ABBR.test(cur)) continue;
    out.push(cur.trim());
    cur = "";
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const FIRST = /[\ufdfa\ufdfb\ufdfd]|[\u2066-\u2069\u200e\u200f]/g;
/** Lower case Latin letters and digits, whatever the accents. `before` handles what the language ties to a word with an apostrophe. */
export const latin = (before) => (s) => before(String(s ?? "").replace(FIRST, " ").replace(/İ/g, "I").replace(/[’‘`ʿʾʼʻ´]/g, "'"))
  .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/'/g, "").replace(/ı/g, "i").replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/ø/g, "o").replace(/đ/g, "d").replace(/ł/g, "l").replace(/[^a-z0-9]+/g, " ").trim();
/** Arabic script without its vowel signs, one letter for the spellings people mix, plain digits. `map` is the language's own. */
export const arabic = (map) => (s) => map(String(s ?? "").replace(FIRST, " ").normalize("NFKC").replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200c\u200d]/g, ""))
  .replace(/[أإآٱ]/g, "ا").replace(/ؤ/g, "و").replace(/ء/g, "").replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0)
  .normalize("NFKD").replace(/[\u0300-\u036f\u0653-\u0655]/g, "").toLowerCase().replace(/['’‘`ʿʾʼʻ´]/g, "").replace(/[^a-z0-9\u0621-\u064a\u066e-\u06d3]+/g, " ").trim();

/** The functions above for another language. `bare` takes the article off a word of a name; `alts` gives the other forms the
 *  first word of a name may stand for in a question (a preposition written onto it, a case ending). */
export function textOf({ normalize, variants = {}, stop, stem, articles = "", bare = (w) => w, alts = () => [], loose = () => [], closing = false, starts, abbr, skeleton = () => "" }) {
  const V = new Map(Object.entries(variants)), kept = new Map();
  const words = (s) => { const n = normalize(s); return n ? n.split(" ").map((w) => V.get(w) ?? w).map((w) => (closing && w.length > 4 && w.endsWith("ah") ? w.slice(0, -1) : w)) : []; };
  const STOP = new Set(words(stop)), OFF = new Set(words(articles)), core = (w) => (STOP.has(w) ? w : bare(w));
  const st = (w) => { if (w.length < 3 || /\d/.test(w)) return w; let k = kept.get(w); if (k === undefined) { if (kept.size > 400000) kept.clear(); kept.set(w, (k = stem(w))); } return k; };
  return {
    normalize, words, STOP, stem: st, alts, loose, core, skeleton,
    terms: (s) => words(s).filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w))).map(st),
    nameKey: (s) => words(s).filter((w) => !OFF.has(w)).map(core).join(" "),
    sentences: (s) => cutAt(s, starts, abbr),
  };
}
const cutAt = (s, starts, abbr) => {
  const out = []; let cur = "";
  for (const part of String(s).split(new RegExp(`(?<=[.!?؟۔]["”’»)\\]\u2069]*)\\s+(?=["“‘«(\\[*\u2066¿¡]*${starts})|\\n+`, "u"))) {
    if (!part) continue; cur = cur ? `${cur} ${part}` : part;
    if ((cur.match(/\[\[/g) || []).length !== (cur.match(/\]\]/g) || []).length || abbr.test(cur)) continue;
    out.push(cur.trim()); cur = "";
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};
