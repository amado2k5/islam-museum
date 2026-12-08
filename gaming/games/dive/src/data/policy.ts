// Which museum records become things in the ocean, where each belongs, and which stay links to the museum.
//
// These are editorial rules, written down so that the founder can read and change them in one place. Every rule
// reads fields the records already carry; none of them judges a record's content. A record that is not placed is
// not hidden: wherever an edge names it, DIVE shows its name and opens its museum page.
//
// What is never made into an object of the ocean, and why:
//   - Scripture and attributed speech (passages, quotes, the Qur'an and its translations, tafsir volumes): the
//     museum's rule is that sacred text is never typed, moved or decorated; it is read on the museum's own pages.
//   - Prophets, the Prophet's family, the Companions and angels: no stand-in of any kind is drawn for them
//     (docs/plan/05-editorial.md section 3; docs/agents/lanes/illustrations.md).
//   - Sanctuaries, mosques, shrines, tombs and relics: sacred places and things are not scenery.
//   - Rulings and preaching (fatwas, sermons, lectures, legal and doctrinal concepts, acts of worship): the museum
//     presents rulings as historical documents on its own pages and DIVE issues and stages none.
//   - Anything a record marks with a `sensitivity`, and the events of war: the ocean is calm and safe for a child.
//   - Living people and anyone whose dates do not show them to be historical: DIVE profiles no one.
//   - The classes that belong to other front doors of the museum (the Screening Room, the Made directory, awards,
//     courses, datasets, media, exhibits, jobs).
import type { Eco, Entity } from "./types";

export const NEVER_CLASSES: ReadonlySet<string> = new Set(["passage", "quote", "media", "dataset", "course", "listing", "award", "screen", "exhibit", "job", "source"]);
/** Places the museum tags as sanctuaries are never scenery. */
const SANCTUARY_TAG = "places-sanctuaries";
const SACRED_WORKS: ReadonlySet<string> = new Set(["work/quran"]);
const NEVER_PERSON_ROLES: ReadonlySet<string> = new Set(["companion", "prophet", "prophet-figure", "family-of-the-prophet"]);
const NEVER_GROUPS: ReadonlySet<string> = new Set(["group/sahaba"]);

const WORK_KINDS: ReadonlySet<string> = new Set(["book", "treatise", "poem", "diwan", "charter", "other", "epistle", "map", "encyclopedia", "dictionary"]);
const BUILDING_KINDS: ReadonlySet<string> = new Set(["madrasa", "palace", "fort", "bazaar", "garden", "hammam", "khan", "bimaristan", "library", "bridge", "observatory", "caravanserai", "other"]);
const CONCEPT_KINDS: ReadonlySet<string> = new Set(["scientific", "natural", "art_form", "discipline", "architectural_element", "term", "social"]);
const PRACTICE_KINDS: ReadonlySet<string> = new Set(["custom", "food", "art", "craft", "music", "etiquette"]);
const EVENT_KINDS: ReadonlySet<string> = new Set(["other", "founding", "treaty", "declaration", "gathering", "migration", "publication", "council", "discovery", "truce", "conference", "census"]);
const GROUP_KINDS: ReadonlySet<string> = new Set(["people", "tribe", "clan", "family", "institution", "school", "university", "guild"]);
const OBJECT_KINDS: ReadonlySet<string> = new Set(["other", "folio", "ceramic", "manuscript", "metalwork", "textile", "tile", "glass", "carpet", "lamp", "instrument", "astrolabe", "coin"]);
const JOURNEY_KINDS: ReadonlySet<string> = new Set(["travel", "pilgrimage_route", "trade_route", "migration"]);
const GAP_CLASSES: ReadonlySet<string> = new Set(["object", "work", "place", "building", "concept", "invention", "polity", "language"]);
const PROPHETIC_ERA = "period/prophetic-era";
/** Themes of law, creed and worship: a concept, term or question that carries one is read on the museum, not staged. */
const RULING_THEMES: ReadonlySet<string> = new Set(["law-and-courts", "crime-and-punishment", "creed", "scripture-and-its-sciences", "prophets", "worship-and-the-pillars", "afterlife-and-eschatology", "sects-and-schools", "takfir-and-its-critics", "halal-and-haram", "sexuality-gender-diversity", "violent-extremism-and-the-muslim-response", "dissent-heresy-freethought", "polemic-and-apologetic", "hostility-to-jews-and-christians", "anti-muslim-hatred"]);
/** Themes a question may carry to stand in the Forgotten Abyss: the open questions of history, science and the arts. */
const QUESTION_THEMES: ReadonlySet<string> = new Set(["history-writing-and-social-thought", "astronomy-and-timekeeping", "mathematics", "optics-and-physics", "chemistry-and-alchemy", "engineering-and-technology", "geography-and-cartography", "agriculture-and-botany", "zoology", "medicine", "philosophy-and-logic", "linguistics", "libraries-paper-and-the-book", "translation-and-transmission", "golden-age-and-decline", "trade-and-finance", "cities", "architecture", "arts-of-the-book", "literature", "travel", "seafaring-and-ports", "education", "music", "cuisines", "foods-that-travelled"]);

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const has = (set: ReadonlySet<string>, values: string[]) => values.some((v) => set.has(v));
export const yearOf = (d: unknown): number | undefined => {
  const s = d && typeof d === "object" ? String((d as { edtf?: unknown }).edtf ?? "") : "";
  const m = /^(-?\d{1,4})/.exec(s);
  return m ? Number(m[1]) : undefined;
};
const storyRoles = (e: Entity): string[] => (Array.isArray(e.story_roles) ? e.story_roles : []).map((r) => (r && typeof r === "object" ? String((r as { role?: unknown }).role ?? "") : String(r)));
const MODERN_PERIODS: ReadonlySet<string> = new Set(["period/colonial-era", "period/modern-era", "period/contemporary-era"]);

/** Why a record is never an object of the ocean, or null when it may be one. */
export function neverPlaced(e: Entity): string | null {
  if (NEVER_CLASSES.has(e.class)) return "class";
  const sens = e.sensitivity;
  if (typeof sens === "string" && sens !== "none") return "sensitivity";
  const themes = list(e.themes);
  const periods = list(e.periods);
  switch (e.class) {
    case "person": {
      if (e.being) return "sacred";
      if (has(NEVER_PERSON_ROLES, list(e.roles)) || has(NEVER_PERSON_ROLES, storyRoles(e))) return "sacred";
      if (periods.includes(PROPHETIC_ERA)) return "sacred";
      const died = yearOf(e.died);
      const born = yearOf(e.born);
      if (died !== undefined) return died <= 1950 ? null : "living-or-recent";
      if (born !== undefined) return born < 1850 ? null : "living-or-recent";
      if (e.floruit) return (yearOf(e.floruit) ?? 0) < 1850 ? null : "living-or-recent";
      // no date at all: historical only when the record's own periods say so
      return periods.length > 0 && !has(MODERN_PERIODS, periods) ? null : "undated";
    }
    case "work":
      if (SACRED_WORKS.has(e.id) || list(e.genre).some((g) => g.startsWith("quran") || g === "tafsir")) return "sacred";
      if (!WORK_KINDS.has(String(e.kind))) return "ruling-or-preaching";
      return null;
    case "place":
      return list(e.tags).includes(SANCTUARY_TAG) ? "sacred" : null;
    case "building":
      return BUILDING_KINDS.has(String(e.kind)) && !list(e.tags).includes(SANCTUARY_TAG) ? null : "sacred";
    case "object":
      return OBJECT_KINDS.has(String(e.kind)) ? null : "sacred";
    case "concept":
      if (!CONCEPT_KINDS.has(String(e.kind))) return "ruling-or-doctrine";
      return has(RULING_THEMES, themes) ? "ruling-or-doctrine" : null;
    case "practice":
      return PRACTICE_KINDS.has(String(e.kind)) ? null : "worship";
    case "event":
      if (periods.includes(PROPHETIC_ERA)) return "sacred";
      return EVENT_KINDS.has(String(e.kind)) ? null : "conflict";
    case "group":
      return GROUP_KINDS.has(String(e.kind)) && !NEVER_GROUPS.has(e.id) ? null : "movement-or-sect";
    case "journey":
      if (periods.includes(PROPHETIC_ERA)) return "sacred";
      return JOURNEY_KINDS.has(String(e.kind)) ? null : "conflict";
    case "invention":
      return e.domain === "military" ? "conflict" : null;
    case "question": {
      if (themes.length === 0 || !themes.every((t) => QUESTION_THEMES.has(t))) return "ruling-or-doctrine";
      return null;
    }
    case "polity":
    case "period":
    case "language":
    case "sport":
      return null;
    default:
      return "class";
  }
}
export const gapAllowed = (id: string): boolean => GAP_CLASSES.has(id.split("/")[0] ?? "");

// ---------------------------------------------------------------------------------------------------------------
// Where a placed record belongs

const TRADE_THEMES: ReadonlySet<string> = new Set(["trade-and-finance", "travel", "seafaring-and-ports", "geography-and-cartography", "foods-that-travelled"]);
const TRAVEL_ROLES: ReadonlySet<string> = new Set(["traveller", "traveler", "merchant", "explorer", "geographer", "navigator", "cartographer", "diplomat", "envoy", "traveller-observer", "sailor"]);
const SCIENCE_ROLES: ReadonlySet<string> = new Set(["scientist", "physician", "astronomer", "mathematician", "engineer", "inventor", "chemist", "alchemist", "pharmacist", "botanist", "surgeon", "physicist", "optician", "instrument-maker", "clockmaker"]);
const ART_ROLES: ReadonlySet<string> = new Set(["poet", "calligrapher", "musician", "artist", "singer", "architect", "painter", "composer", "illuminator", "craftsman", "potter", "weaver"]);
const WATER_KINDS: ReadonlySet<string> = new Set(["sea", "river", "island", "oasis"]);
const REEF_OBJECTS: ReadonlySet<string> = new Set(["ceramic", "metalwork", "textile", "tile", "glass", "carpet", "lamp", "coin", "other"]);

export interface Context {
  /** how many `traveled_to` edges a person has */
  travels: (id: string) => number;
  /** whether a person has an invention tie in the graph */
  inventor: (id: string) => boolean;
  /** whether a journey names this person among its travellers */
  onJourney: (id: string) => boolean;
}

/** The ecosystem of a record that may be placed. */
export function ecoOf(e: Entity, ctx: Context): Eco {
  const kind = String(e.kind ?? "");
  const themes = list(e.themes);
  const roles = [...list(e.roles), ...storyRoles(e)];
  switch (e.class) {
    case "period":
      return "surface";
    case "question":
      return "abyss";
    case "journey":
      return "trade";
    case "invention":
      return "inv";
    case "language":
    case "sport":
    case "practice":
      return "reef";
    case "polity":
    case "building":
      return e.class === "building" && kind === "library" ? "lib" : e.class === "building" && kind === "observatory" ? "inv" : "city";
    case "event":
      return "city";
    case "place":
      return WATER_KINDS.has(kind) ? "trade" : "city";
    case "group":
      return kind === "institution" || kind === "school" || kind === "university" ? "lib" : "reef";
    case "object":
      return kind === "instrument" || kind === "astrolabe" ? "inv" : REEF_OBJECTS.has(kind) ? "reef" : "lib";
    case "concept":
      if (kind === "discipline") return "lib";
      if (kind === "scientific" || kind === "natural") return has(TRADE_THEMES, themes) ? "trade" : "inv";
      if (has(TRADE_THEMES, themes)) return "trade";
      return "reef";
    case "work":
      return has(TRADE_THEMES, themes) ? "trade" : "lib";
    case "person":
      if (ctx.onJourney(e.id) || has(TRAVEL_ROLES, roles) || ctx.travels(e.id) >= 3) return "trade";
      if (ctx.inventor(e.id) || has(SCIENCE_ROLES, roles)) return "inv";
      if (has(ART_ROLES, roles)) return "reef";
      if (roles.some((r) => LIB_ROLES.has(r))) return "lib";
      return "city";
    default:
      return "city";
  }
}
const LIB_ROLES: ReadonlySet<string> = new Set(["scholar", "writer", "historian", "jurist", "muhaddith", "theologian", "philosopher", "translator", "teacher", "professor", "qadi", "mufti", "faqih", "grammarian", "linguist", "lexicographer", "biographer", "mystic", "sufi", "preacher", "transmitter", "judge", "exegete", "mufassir", "logician", "librarian", "copyist", "author", "critic", "orientalist-scholar"]);

// ---------------------------------------------------------------------------------------------------------------
// The drawn form that stands for a record. This is art direction, not history: a lantern is not a portrait and a
// pavilion is not a reconstruction. view/landmarks draws each key.

export function archetypeOf(e: { class: string; kind?: string; domain?: unknown }, eco: Eco, gap: boolean): string {
  if (gap) return "plinth";
  const kind = String(e.kind ?? "");
  switch (e.class) {
    case "period":
      return "buoy";
    case "person":
      return eco === "trade" ? "lantern-compass" : eco === "inv" ? "lantern-orb" : eco === "reef" ? "lantern-shell" : "lantern";
    case "work":
      return kind === "poem" || kind === "diwan" ? "scroll" : "codex";
    case "object":
      return kind === "astrolabe" ? "astrolabe" : kind === "instrument" ? "instrument" : kind === "manuscript" || kind === "folio" ? "lectern" : kind === "ceramic" || kind === "glass" || kind === "lamp" ? "vessel" : kind === "textile" || kind === "carpet" ? "fan" : kind === "tile" ? "tile" : "relief";
    case "place":
      return kind === "city" ? "gate" : kind === "sea" || kind === "river" ? "wave-stone" : kind === "island" || kind === "oasis" ? "isle" : kind === "region" || kind === "province" ? "obelisk" : "arch";
    case "building":
      return kind === "library" ? "library" : kind === "palace" ? "palace" : kind === "fort" ? "tower" : kind === "madrasa" ? "court" : kind === "garden" ? "isle" : kind === "observatory" ? "observatory" : kind === "bridge" ? "bridge" : "pavilion";
    case "polity":
      return "standard";
    case "event":
      return "marker";
    case "invention": {
      const d = String(e.domain ?? "");
      return d === "astronomy-instruments" ? "armillary" : d === "timekeeping" || d === "mechanics-automata" ? "gears" : d === "optics-physics" ? "lens" : d === "mathematics" ? "polyhedron" : d === "medicine-surgery" || d === "pharmacy-chemistry" ? "alembic" : d === "water-agriculture" ? "wheel" : d === "navigation-geography" ? "compass" : d === "institutions-systems" || d === "architecture-building" ? "model" : "device";
    }
    case "concept":
      return kind === "discipline" ? "pillar" : kind === "art_form" ? "coral-fan" : kind === "architectural_element" ? "arch" : kind === "natural" ? "anemone" : kind === "scientific" ? "polyhedron" : "coral-brain";
    case "language":
      return "coral-tree";
    case "practice":
    case "sport":
      return "coral-brain";
    case "group":
      return eco === "lib" ? "court" : "coral-cluster";
    case "journey":
      return "dhow";
    case "question":
      return "question";
    default:
      return "marker";
  }
}
