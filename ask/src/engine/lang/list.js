// The museum's seven languages, in its own order, and which of them a question is written in.
export const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
export const RTL = ["ar", "ur"];

// Words that are common in questions of one language and rare in the others. Accents are left in: they are evidence too.
const MARKS = {
  en: "what who whom whose when where why how which is are was were did does do the of and in to about tell explain",
  fr: "qui que quoi quand où ou pourquoi comment combien quel quelle quels quelles est sont était etait étaient a été le la les l' d' qu' du des un une et dans en de pour sur ce cette elle il ils elles",
  es: "quién quien quiénes quienes qué que cuándo cuando dónde donde cómo como cuál cual cuáles cuántos cuantos cuántas por es son fue fueron era eran está el la los las del un una y en de para sobre se",
  tr: "kim kimdir kimdi kimler ne nedir neden niçin nicin nasıl nasil nerede nereye nereden zaman hangi kaç kac mi mı mu mü ve ile için icin bir oldu öldü oldü doğdu dogdu var bu olan kimin nelerdir",
  id: "siapa siapakah apa apakah kapan kapankah mana dimana di mengapa kenapa bagaimana bagaimanakah berapa yang adalah itu dan dari dalam untuk pada ini dengan oleh ke tentang jelaskan sebutkan para nabi",
};
// The question words weigh double: "En iyi pizza tarifi nedir?" has the Spanish and French "en", and is Turkish.
const ASKS = Object.fromEntries(Object.entries({
  en: "what who whom whose when where why how which", fr: "qui quand où pourquoi comment combien quel quelle quels quelles", es: "quién quien quiénes quienes qué cuándo cuando dónde donde cómo cuál cual cuáles cuántos cuántas",
  tr: "kim kimdir kimdi kimler nedir neden niçin nasıl nerede hangi kaç nelerdir", id: "siapa siapakah apa apakah kapan kapankah mana dimana mengapa kenapa bagaimana berapa",
}).map(([l, s]) => [l, new Set(s.split(" "))]));
const SETS = Object.fromEntries(Object.entries(MARKS).map(([l, s]) => [l, new Set(s.split(" "))]));

/** The language of a question, or null when its words do not say ("Saladin", "محمد"): then the page's own language is meant. */
export function detect(question) {
  const s = String(question ?? "").replace(/[’‘`]/g, "'"), arabic = (s.match(/[\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufefc]/g) ?? []).length, letters = (s.match(/\p{L}/gu) ?? []).length;
  if (arabic > letters / 2) {
    if (/[ٹڈڑںےھہگچپژۓۂ]/.test(s) || /(^|\s)(کا|کی|کے|کو|میں|ہے|کیا|کون|کب|سے|نے|تھا|تھی|اور)(?=[\s؟?،۔.]|$)/.test(s)) return "ur";
    if (/[كيةىأإؤ]|(^|\s)(من|ما|ماذا|متى|أين|اين|لماذا|كيف|هل|كم|هو|هي|في|على|عن|الذي|التي)(?=[\s؟?،.]|$)/.test(s)) return "ar";
    return null;
  }
  const words = s.toLowerCase().replace(/([a-zà-ÿ])'(?=\p{L})/gu, "$1' ").split(/[^\p{L}'-]+/u).flatMap((w) => /^\p{L}+-(?:t-)?(?:ils?|elles?|on|ce)$/u.test(w) ? [w.split("-")[0], "elle"] : [w]).filter(Boolean), score = {};
  for (const [l, set] of Object.entries(SETS)) score[l] = words.reduce((n, w) => n + (ASKS[l].has(w) ? 2 : set.has(w) ? 1 : 0), 0);
  if (/[¿¡ñ]/.test(s)) score.es += 3; if (/[ğışİ]/.test(s)) score.tr += 2; if (/[êèœûîïë]/i.test(s)) score.fr += 1; if (/[áíóú]/i.test(s)) score.es += 1; if (/[öü]/.test(s)) score.tr += 1;
  if (/(^|\s)(de|la)(\s|$)/i.test(s)) { score.en -= 1; }
  const order = Object.entries(score).sort((a, b) => b[1] - a[1]); if (order[0][1] <= 0 || order[0][1] === order[1][1]) return null;
  return order[0][0];
}
/** The language to answer in: the question's own; when it does not say, the page's. An Arabic word on an English page is Arabic. */
export function languageOf(question, page = "en") {
  const d = detect(question); if (d) return d;
  const arabic = /[\u0600-\u06ff]/.test(question); return arabic === RTL.includes(page) ? page : arabic ? "ar" : "en";
}
