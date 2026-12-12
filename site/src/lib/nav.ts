// Shared navigation data (Part 3, A): wing counts for the menus and the landing cards, and the Explore pages with their readiness.
import { realNodes } from "./graph";
import { fmt, ui, NUM_LOCALE, type Lang, type Wing } from "./i18n";
import { wingCounts } from "../../../scripts/wings";

// What each counted wing holds, by class (scripts/wings.ts; the three uncounted wings show a phrase instead of a number).
const counts = wingCounts(realNodes);
export const wingCount = (w: Wing | string) => counts[w] ?? 0;
export const num = (n: number, lang: Lang) => new Intl.NumberFormat(NUM_LOCALE[lang]).format(n);
/** "764 حدثًا" / "Worship and practice": the counted thing for the six counted wings, a phrase for the other three.
 *  Only for pages that change with the content anyway (the landing page). Shared layouts must not bake a count into every
 *  page: they use wingCountTemplate and let the client fill the number from /api/v1/meta/counts.json (docs/site/README.md). */
export const wingCountLabel = (lang: Lang, w: Wing | string) => fmt(ui(lang).wings.counts[w] ?? "{n}", { n: num(wingCount(w), lang) });
/** The "{n} events" template of a counted wing, or null for a wing that shows a phrase (rendered as static text). */
export const wingCountTemplate = (lang: Lang, w: Wing | string): string | null => { const t = ui(lang).wings.counts[w]; return typeof t === "string" && t.includes("{n}") ? t : null; };

export interface ExplorePage { key: "quran" | "qudsi" | "tafsir" | "hadith" | "timeline" | "journeys" | "graph" | "revelation" | "surahmaps" | "cards" | "sighar" | "calendar" | "khutab" | "fatwa" | "timeexplorer" | "poetry" | "jobs" | "inventions" | "modern" | "map" | "asma" | "khulafa" | "battles" | "ghayb" | "companions" | "seerah" | "nature" | "angels" | "dreams" | "dua" | "sayyiat" | "hudud" | "arkan" | "ahkam" | "halal" | "hasanat" | "hisab" | "mukatabat" | "nuzul" | "islamiceconomy" | "jinn-devils" | "magic" | "cosmos" | "qiraat" | "wasaya" | "messengers" | "miracles" | "madhahib" | "bayt" | "signs" | "nubuwat" | "ibadat" | "places" | "nar" | "janna" | "qiyama" | "qurun" | "akhlaq" | "usra" | "ukhuwwa" | "bunuwwa" | "umuma" | "ubuwwa" | "tibb" | "ansab" | "umam" | "sport" | "i3lam" | "trade" | "munazarat" | "ritha" | "ulama" | "heroes" | "juha" | "maajim" | "arabiyya" | "tajwid" | "imara" | "collection" | "tasawwuf" | "kalam" | "nisa" | "uhud" | "maahid" | "mawt" | "ulum" | "funun" | "aayad" | "himam" | "zakat" | "itq" | "hukm" | "atfal" | "masakin" | "muamalat" | "dukhul" | "maadin" | "tanmiya" | "numbers" | "muqattaat"; href: string; ready: boolean }

/** The interactive explorers; `ready` flips as each phase ships, and an unfinished one links to the nearest page that exists. */
export const explorePages = (lang: Lang): ExplorePage[] => [
  { key: "quran", href: `/${lang}/words/quran/`, ready: true },
  { key: "hadith", href: `/${lang}/words/hadith/`, ready: true },
  { key: "qudsi", href: `/${lang}/qudsi/`, ready: true },
  { key: "tafsir", href: `/${lang}/tafsir/`, ready: true },
  { key: "timeline", href: `/${lang}/time/`, ready: true },
  { key: "calendar", href: `/${lang}/calendar/`, ready: true },
  { key: "journeys", href: `/${lang}/journeys/`, ready: true },
  { key: "graph", href: `/${lang}/graph/`, ready: true },
  { key: "map", href: `/${lang}/place/`, ready: true },
  { key: "revelation", href: `/${lang}/words/revelation/`, ready: true },
  { key: "surahmaps", href: `/${lang}/surah/`, ready: true },
  { key: "cards", href: `/${lang}/cards/`, ready: true },
  { key: "sighar", href: `/${lang}/sighar/`, ready: true },
  { key: "timeexplorer", href: `/${lang}/time-browser/`, ready: true },
  { key: "khutab", href: `/${lang}/khutab/`, ready: true },
  { key: "fatwa", href: `/${lang}/fatwa/`, ready: true },
  { key: "poetry", href: `/${lang}/words/poetry/`, ready: true },
  { key: "jobs", href: `/${lang}/jobs/`, ready: true },
  { key: "inventions", href: `/${lang}/inventions/`, ready: true },
  { key: "modern", href: `/${lang}/modern/`, ready: true },
  { key: "heroes", href: `/${lang}/heroes/`, ready: true },
  { key: "seerah", href: `/${lang}/seerah/`, ready: true },
  { key: "companions", href: `/${lang}/companions/`, ready: true },
  { key: "asma", href: `/${lang}/asma/`, ready: true },
  { key: "khulafa", href: `/${lang}/khulafa/`, ready: true },
  { key: "battles", href: `/${lang}/battles/`, ready: true },
  { key: "ghayb", href: `/${lang}/ghayb/`, ready: true },
  { key: "maajim", href: `/${lang}/maajim/`, ready: true },
  { key: "arabiyya", href: `/${lang}/arabiyya/`, ready: true },
  { key: "tajwid", href: `/${lang}/tajwid/`, ready: true },
  { key: "nature", href: `/${lang}/nature/`, ready: true },
  { key: "angels", href: `/${lang}/angels/`, ready: true },
  { key: "dreams", href: `/${lang}/dreams/`, ready: true },
  { key: "dua", href: `/${lang}/dua/`, ready: true },
  { key: "sayyiat", href: `/${lang}/sayyiat/`, ready: true },
  { key: "hudud", href: `/${lang}/hudud/`, ready: true },
  { key: "arkan", href: `/${lang}/arkan/`, ready: true },
  { key: "ahkam", href: `/${lang}/ahkam/`, ready: true },
  { key: "halal", href: `/${lang}/halal/`, ready: true },
  { key: "hasanat", href: `/${lang}/hasanat/`, ready: true },
  { key: "hisab", href: `/${lang}/hisab/`, ready: true },
  { key: "numbers", href: `/${lang}/numbers/`, ready: true },
  { key: "muqattaat", href: `/${lang}/muqattaat/`, ready: true },
  { key: "mukatabat", href: `/${lang}/mukatabat/`, ready: true },
  { key: "nuzul", href: `/${lang}/nuzul/`, ready: true },
  { key: "munazarat", href: `/${lang}/munazarat/`, ready: true },
  { key: "ritha", href: `/${lang}/ritha/`, ready: true },
  { key: "juha", href: `/${lang}/juha/`, ready: true },
  { key: "islamiceconomy", href: `/${lang}/islamic-economy/`, ready: true },
  { key: "magic", href: `/${lang}/magic/`, ready: true },
  { key: "cosmos", href: `/${lang}/cosmos/`, ready: true },
  { key: "qiraat", href: `/${lang}/qiraat/`, ready: true },
  { key: "wasaya", href: `/${lang}/wasaya/`, ready: true },
  { key: "messengers", href: `/${lang}/messengers/`, ready: true },
  { key: "miracles", href: `/${lang}/miracles/`, ready: true },
  { key: "jinn-devils", href: `/${lang}/jinn-devils/`, ready: true },
  { key: "madhahib", href: `/${lang}/madhahib/`, ready: true },
  { key: "umam", href: `/${lang}/umam/`, ready: true },
  { key: "bayt", href: `/${lang}/bayt/`, ready: true },
  { key: "signs", href: `/${lang}/signs/`, ready: true },
  { key: "nubuwat", href: `/${lang}/nubuwat/`, ready: true },
  { key: "ibadat", href: `/${lang}/ibadat/`, ready: true },
  { key: "places", href: `/${lang}/places/`, ready: true },
  { key: "nar", href: `/${lang}/nar/`, ready: true },
  { key: "janna", href: `/${lang}/janna/`, ready: true },
  { key: "qiyama", href: `/${lang}/qiyama/`, ready: true },
  { key: "usra", href: `/${lang}/usra/`, ready: true },
  { key: "ukhuwwa", href: `/${lang}/ukhuwwa/`, ready: true },
  { key: "ubuwwa", href: `/${lang}/ubuwwa/`, ready: true },
  { key: "bunuwwa", href: `/${lang}/bunuwwa/`, ready: true },
  { key: "umuma", href: `/${lang}/umuma/`, ready: true },
  { key: "sport", href: `/${lang}/sport/`, ready: true },
  { key: "tibb", href: `/${lang}/tibb/`, ready: true },
  { key: "akhlaq", href: `/${lang}/akhlaq/`, ready: true },
  { key: "ansab", href: `/${lang}/ansab/`, ready: true },
  { key: "i3lam", href: `/${lang}/i3lam/`, ready: true },
  { key: "trade", href: `/${lang}/trade/`, ready: true },
  { key: "qurun", href: `/${lang}/qurun/`, ready: true },
  { key: "ulama", href: `/${lang}/ulama/`, ready: true },
  { key: "imara", href: `/${lang}/imara/`, ready: true },
  { key: "collection", href: `/${lang}/collection/`, ready: true },
  { key: "tasawwuf", href: `/${lang}/tasawwuf/`, ready: true },
  { key: "kalam", href: `/${lang}/kalam/`, ready: true },
  { key: "nisa", href: `/${lang}/nisa/`, ready: true },
  { key: "uhud", href: `/${lang}/uhud/`, ready: true },
  { key: "maahid", href: `/${lang}/maahid/`, ready: true },
  { key: "mawt", href: `/${lang}/mawt/`, ready: true },
  { key: "ulum", href: `/${lang}/ulum/`, ready: true },
  { key: "funun", href: `/${lang}/funun/`, ready: true },
  { key: "aayad", href: `/${lang}/aayad/`, ready: true },
  { key: "himam", href: `/${lang}/himam/`, ready: true },
  { key: "zakat", href: `/${lang}/zakat/`, ready: true },
  { key: "itq", href: `/${lang}/itq/`, ready: true },
  { key: "hukm", href: `/${lang}/hukm/`, ready: true },
  { key: "atfal", href: `/${lang}/atfal/`, ready: true },
  { key: "masakin", href: `/${lang}/masakin/`, ready: true },
  { key: "muamalat", href: `/${lang}/muamalat/`, ready: true },
  { key: "dukhul", href: `/${lang}/dukhul/`, ready: true },
  { key: "maadin", href: `/${lang}/maadin/`, ready: true },
  { key: "tanmiya", href: `/${lang}/tanmiya/`, ready: true },
];

/**
 * The Explore menu in groups (audit of 13 November 2026, S34): fifty-odd destinations in one column are now read by
 * kind. Every destination of explorePages stands in exactly one group, in this order; the build fails if one is
 * left out or named twice. No destination is removed or renamed by the grouping.
 */
export const EXPLORE_GROUPS: { id: "texts" | "people" | "places" | "unseen" | "conduct" | "tools"; keys: ExplorePage["key"][] }[] = [
  { id: "texts", keys: ["quran", "hadith", "qudsi", "tafsir", "qiraat", "surahmaps", "revelation", "poetry", "khutab", "fatwa", "dua", "mukatabat", "nuzul", "munazarat", "juha", "ritha", "maajim", "arabiyya", "tajwid", "muqattaat"] },
  { id: "people", keys: ["seerah", "companions", "khulafa", "ulama", "wasaya", "messengers", "nubuwat", "bayt", "usra", "ukhuwwa", "bunuwwa", "umuma", "ubuwwa", "ansab", "i3lam", "madhahib", "umam", "qurun", "jobs", "modern", "heroes", "nisa", "tasawwuf", "kalam", "ulum", "funun", "himam", "tanmiya"] },
  { id: "places", keys: ["timeline", "timeexplorer", "calendar", "map", "places", "journeys", "battles", "trade", "imara", "maahid", "mawt", "collection", "uhud"] },
  { id: "unseen", keys: ["ghayb", "angels", "jinn-devils", "dreams", "magic", "cosmos", "miracles", "asma", "signs", "qiyama", "janna", "nar"] },
  { id: "conduct", keys: ["arkan", "ahkam", "ibadat", "akhlaq", "hasanat", "sayyiat", "halal", "hudud", "hisab", "islamiceconomy", "nature", "sport", "tibb", "inventions", "aayad", "zakat", "itq", "hukm", "atfal", "masakin", "muamalat", "dukhul", "maadin"] },
  { id: "tools", keys: ["graph", "cards", "sighar", "numbers"] },
];
export function exploreGroups(lang: Lang): { id: string; pages: ExplorePage[] }[] {
  const pages = explorePages(lang);
  const grouped = EXPLORE_GROUPS.flatMap((g) => g.keys);
  if (grouped.length !== new Set(grouped).size || grouped.length !== pages.length || pages.some((p) => !grouped.includes(p.key)))
    throw new Error("nav: every Explore destination must stand in exactly one menu group");
  return EXPLORE_GROUPS.map((g) => ({ id: g.id, pages: g.keys.map((k) => pages.find((p) => p.key === k)!) }));
}
