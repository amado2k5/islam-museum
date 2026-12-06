// Each game's walkthrough film on the museum's YouTube channel (@islam_museum), where one has been made. A game
// with no film shows no link. When a film is posted, follow docs/gaming/walkthroughs.md: its address goes here AND in
// the website's games page (site/src/pages/[lang]/games/index.astro), and a test holds the two equal. Granada has its
// short English film (3 December 2026), The Golden Age its English film (3 December 2026); Atlas has none yet.
export const WALKTHROUGHS: Readonly<Record<string, Partial<Record<"en" | "ar", string>>>> = {
  granada: { en: "https://www.youtube.com/watch?v=xb5dkDu7470" },
  "golden-age": { en: "https://www.youtube.com/watch?v=AQ_BdvEnzvU" },
  hudhud: { en: "https://www.youtube.com/watch?v=_-NxBchrjfA", ar: "https://www.youtube.com/watch?v=Yi7-P6x9CXI" },
  thread: { en: "https://www.youtube.com/watch?v=mz6xCBB_Fqs" },
  lantern: { en: "https://www.youtube.com/watch?v=_UtvhuDqDDs" },
  "five-questions": { en: "https://www.youtube.com/watch?v=H5s2vZn5NHM" },
  lamp: { en: "https://www.youtube.com/watch?v=Miy1b6d7x-M" },
  kalima: { en: "https://www.youtube.com/watch?v=P754rAuxT5M" },
};

// "Watch the walkthrough", and the language the film is in, said in the page's language.
const WATCH: Record<string, string> = { en: "Watch the walkthrough", ar: "شاهد جولة اللعبة", ur: "کھیل کا تعارفی ویڈیو دیکھیں", fr: "Voir la présentation en vidéo", es: "Ver el recorrido en vídeo", tr: "Tanıtım videosunu izle", id: "Tonton video panduan" };
const IN: Record<string, Record<"en" | "ar", string>> = {
  en: { en: "in English", ar: "in Arabic" },
  ar: { en: "بالإنجليزية", ar: "بالعربية" },
  ur: { en: "انگریزی میں", ar: "عربی میں" },
  fr: { en: "en anglais", ar: "en arabe" },
  es: { en: "en inglés", ar: "en árabe" },
  tr: { en: "İngilizce", ar: "Arapça" },
  id: { en: "dalam bahasa Inggris", ar: "dalam bahasa Arab" },
};
const YOUTUBE = "YouTube";

/**
 * One film per game (founder rule, 29 November 2026): the Arabic film for a game played in Arabic, and the English
 * film in every other language, Urdu included. Where a game has only one of the two, that one is linked.
 */
export function walkthrough(game: string, lang: string): { url: string; label: string } | null {
  const films = WALKTHROUGHS[game];
  if (!films) return null;
  const filmLang: "en" | "ar" | null = lang === "ar" && films.ar ? "ar" : films.en ? "en" : films.ar ? "ar" : null;
  if (!filmLang) return null;
  const watch = WATCH[lang] ?? WATCH.en!;
  const inLang = (IN[lang] ?? IN.en!)[filmLang];
  // The film's own language is named only where it is not the page's.
  // In Arabic and Urdu a parenthesis round Arabic script is isolated (⁦(…)⁩), so that it is not mirrored to the wrong side.
  const said = filmLang === lang ? watch : lang === "ar" || lang === "ur" ? `${watch} ⁦(${inLang})⁩` : `${watch} (${inLang})`;
  return { url: films[filmLang]!, label: `${said} · ${YOUTUBE}` };
}

/** The link itself: it opens the film in a new tab, and says so to a screen reader. */
export function walkthroughLink(game: string, lang: string, className = "walkthrough"): HTMLAnchorElement | null {
  const w = walkthrough(game, lang);
  if (!w) return null;
  const a = document.createElement("a");
  a.className = className;
  a.href = w.url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = w.label;
  return a;
}
