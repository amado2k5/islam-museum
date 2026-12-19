// Explicit policy for decorative motion in existing museum browser families.
// Build-time only: no client state, URL parameter, listener or new image request.
// This never animates the browser frame, prose, controls, maps or their ancestors.
import type { ExplorePage } from "./nav";
import type { Lang } from "./i18n";

type Mode = "ground" | "static";
interface FamilyPolicy { prefix: string; mode: Mode }
export const EXPLORER_MOTION = {
  "quran": { prefix: "words/quran", mode: "ground" },
  "hadith": { prefix: "words/hadith", mode: "ground" },
  "qudsi": { prefix: "qudsi", mode: "ground" },
  "tafsir": { prefix: "tafsir", mode: "ground" },
  // The Time wing owns a horizontal timeline; keep its exploration view still.
  "timeline": { prefix: "time", mode: "static" },
  "calendar": { prefix: "calendar", mode: "ground" },
  // The signature view is a geographic journey map.
  "journeys": { prefix: "journeys", mode: "static" },
  // Graph cameras and the graph workbench stay still.
  "graph": { prefix: "graph", mode: "static" },
  // The Place wing owns the full geographic map.
  "map": { prefix: "place", mode: "static" },
  "revelation": { prefix: "words/revelation", mode: "ground" },
  "surahmaps": { prefix: "surah", mode: "ground" },
  "cards": { prefix: "cards", mode: "ground" },
  // Independent children’s layout and task pacing; no shared museum atmosphere.
  "sighar": { prefix: "sighar", mode: "static" },
  "timeexplorer": { prefix: "time-browser", mode: "ground" },
  "khutab": { prefix: "khutab", mode: "ground" },
  "fatwa": { prefix: "fatwa", mode: "ground" },
  "poetry": { prefix: "words/poetry", mode: "ground" },
  "jobs": { prefix: "jobs", mode: "ground" },
  "inventions": { prefix: "inventions", mode: "ground" },
  "modern": { prefix: "modern", mode: "ground" },
  "heroes": { prefix: "heroes", mode: "ground" },
  "seerah": { prefix: "seerah", mode: "ground" },
  "companions": { prefix: "companions", mode: "ground" },
  "asma": { prefix: "asma", mode: "ground" },
  "khulafa": { prefix: "khulafa", mode: "ground" },
  "battles": { prefix: "battles", mode: "ground" },
  "ghayb": { prefix: "ghayb", mode: "ground" },
  "maajim": { prefix: "maajim", mode: "ground" },
  "arabiyya": { prefix: "arabiyya", mode: "ground" },
  "tajwid": { prefix: "tajwid", mode: "ground" },
  "nature": { prefix: "nature", mode: "ground" },
  "angels": { prefix: "angels", mode: "ground" },
  "dreams": { prefix: "dreams", mode: "ground" },
  "dua": { prefix: "dua", mode: "ground" },
  "sayyiat": { prefix: "sayyiat", mode: "ground" },
  "hudud": { prefix: "hudud", mode: "ground" },
  "arkan": { prefix: "arkan", mode: "ground" },
  "ahkam": { prefix: "ahkam", mode: "ground" },
  "halal": { prefix: "halal", mode: "ground" },
  "hasanat": { prefix: "hasanat", mode: "ground" },
  "hisab": { prefix: "hisab", mode: "ground" },
  "numbers": { prefix: "numbers", mode: "ground" },
  "muqattaat": { prefix: "muqattaat", mode: "ground" },
  "mukatabat": { prefix: "mukatabat", mode: "ground" },
  "nuzul": { prefix: "nuzul", mode: "ground" },
  "munazarat": { prefix: "munazarat", mode: "ground" },
  "ritha": { prefix: "ritha", mode: "ground" },
  "juha": { prefix: "juha", mode: "ground" },
  "islamiceconomy": { prefix: "islamic-economy", mode: "ground" },
  "magic": { prefix: "magic", mode: "ground" },
  "cosmos": { prefix: "cosmos", mode: "ground" },
  "qiraat": { prefix: "qiraat", mode: "ground" },
  "wasaya": { prefix: "wasaya", mode: "ground" },
  "messengers": { prefix: "messengers", mode: "ground" },
  "miracles": { prefix: "miracles", mode: "ground" },
  "jinn-devils": { prefix: "jinn-devils", mode: "ground" },
  "madhahib": { prefix: "madhahib", mode: "ground" },
  "umam": { prefix: "umam", mode: "ground" },
  "bayt": { prefix: "bayt", mode: "ground" },
  "signs": { prefix: "signs", mode: "ground" },
  "nubuwat": { prefix: "nubuwat", mode: "ground" },
  "ibadat": { prefix: "ibadat", mode: "ground" },
  "places": { prefix: "places", mode: "ground" },
  "nar": { prefix: "nar", mode: "ground" },
  "janna": { prefix: "janna", mode: "ground" },
  "qiyama": { prefix: "qiyama", mode: "ground" },
  "usra": { prefix: "usra", mode: "ground" },
  "ukhuwwa": { prefix: "ukhuwwa", mode: "ground" },
  "ubuwwa": { prefix: "ubuwwa", mode: "ground" },
  "bunuwwa": { prefix: "bunuwwa", mode: "ground" },
  "umuma": { prefix: "umuma", mode: "ground" },
  "sport": { prefix: "sport", mode: "ground" },
  "tibb": { prefix: "tibb", mode: "ground" },
  "akhlaq": { prefix: "akhlaq", mode: "ground" },
  "ansab": { prefix: "ansab", mode: "ground" },
  "i3lam": { prefix: "i3lam", mode: "ground" },
  "trade": { prefix: "trade", mode: "ground" },
  "qurun": { prefix: "qurun", mode: "ground" },
  "ulama": { prefix: "ulama", mode: "ground" },
  "imara": { prefix: "imara", mode: "ground" },
  "collection": { prefix: "collection", mode: "ground" },
  "tasawwuf": { prefix: "tasawwuf", mode: "ground" },
  "kalam": { prefix: "kalam", mode: "ground" },
  "nisa": { prefix: "nisa", mode: "ground" },
  "uhud": { prefix: "uhud", mode: "ground" },
  "maahid": { prefix: "maahid", mode: "ground" },
  "mawt": { prefix: "mawt", mode: "ground" },
  "ulum": { prefix: "ulum", mode: "ground" },
  "funun": { prefix: "funun", mode: "ground" },
  "aayad": { prefix: "aayad", mode: "ground" },
  "himam": { prefix: "himam", mode: "ground" },
  "zakat": { prefix: "zakat", mode: "ground" },
  "itq": { prefix: "itq", mode: "ground" },
  "hukm": { prefix: "hukm", mode: "ground" },
  "atfal": { prefix: "atfal", mode: "ground" },
  "masakin": { prefix: "masakin", mode: "ground" },
  "muamalat": { prefix: "muamalat", mode: "ground" },
  "dukhul": { prefix: "dukhul", mode: "ground" },
  "maadin": { prefix: "maadin", mode: "ground" },
  "tanmiya": { prefix: "tanmiya", mode: "ground" },
} satisfies Record<ExplorePage["key"], FamilyPolicy>;

// More-specific stage exceptions take precedence over their catalogue family.
const STATIC_STAGES: { prefix: string; match: "tree" | "children" | "exact" }[] = [
  // Standalone inspection camera, native fullscreen and local zoom controls.
  { prefix: "collection/gallery", match: "tree" },
  // Prepared-subject stage owns event selection, rail, horizontal strip and map.
  { prefix: "time-browser/s", match: "tree" },
  // The thematic map has its own camera, readout and automatic Journey; the index remains a normal catalogue.
  { prefix: "surah", match: "children" },
  // The root signature view is BattlesCampaignMap; era/kind reading catalogues remain eligible.
  { prefix: "battles", match: "exact" },
  // World map and country data views preserve their stable geographic interface.
  { prefix: "world", match: "tree" },
  // Tour3D camera and direct-manipulation navigation.
  { prefix: "3d", match: "tree" },
  // Guided tour owns its stage and pacing.
  { prefix: "tour", match: "tree" },
  // Era exploration keeps its direct-manipulation stage stable.
  { prefix: "time-machine", match: "tree" },
  // Screen/kiosk composition is already its own viewing mode.
  { prefix: "screen", match: "tree" },
  // Games and their independent app have their own interaction/motion contracts.
  { prefix: "games", match: "tree" },
 ];
// Additional museum catalogue/reading families, reviewed independently of Explore.
const READING_FAMILIES = ["browse", "art", "themes", "questions", "references", "exhibits", "coverage", "grand-tour", "learn", "wander", "future", "quran", "decisions", "festivities", "shabab", "people", "ideas", "objects", "words/all", "living", "today", "made"];
const inTree = (local: string, prefix: string) => local === prefix || local.startsWith(prefix + "/");

export function innerMotionFor(path: string, lang: Lang): Mode {
  const start = `/${lang}/`;
  if (!path.startsWith(start)) return "static";
  const local = path.slice(start.length).split(/[?#]/, 1)[0].replace(/\/+$/, "");
  if (!local || STATIC_STAGES.some(({ prefix, match }) =>
    match === "exact" ? local === prefix : match === "children" ? local !== prefix && inTree(local, prefix) : inTree(local, prefix)
  )) return "static";
  const family = Object.values(EXPLORER_MOTION).find(({ prefix }) => inTree(local, prefix));
  if (family) return family.mode;
  if (local === "words") return "ground"; // The Words wing index, not an unreviewed reader subtree.
  return READING_FAMILIES.some(prefix => inTree(local, prefix)) ? "ground" : "static";
}
