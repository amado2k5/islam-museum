// Choosing the records of a snapshot and gathering them into clusters. Pure and seeded: the same records and the
// same profile always give the same ocean.
//
// A record is chosen by signs the museum itself keeps: its importance mark, how many relationships it has, whether
// it is published, how many sources it cites. Then every chosen record is put with its own kind: a city with the
// people, buildings and events the graph ties to it; a book with its author; an invention with its field. These
// groupings are thematic neighbourhoods — where things stand — and are never shown as historical relationships;
// only edges of the graph are drawn as currents.
import type { CompiledGraph } from "./graph";
import { archetypeOf, ecoOf, gapAllowed, neverPlaced, yearOf, type Context } from "./policy";
import type { Eco, Edge, Entity } from "./types";

export interface Profile {
  name: string;
  seed: number;
  /** the most records each ecosystem may hold */
  caps: Record<Eco, number>;
  /** the most records gathered round one centre */
  clusterCap: number;
  /** the most wanted records shown as empty plinths */
  gapCap: number;
  /** the largest share of an ecosystem one class may take, so no slope becomes a list of one kind of thing */
  quota: Partial<Record<Eco, Record<string, number>>>;
}
export const RELEASE: Profile = { name: "release", seed: 20261208, caps: { surface: 13, reef: 900, city: 1150, inv: 1050, trade: 520, lib: 1500, abyss: 240 }, clusterCap: 32, gapCap: 130, quota: { inv: { concept: 0.38 }, city: { person: 0.42 }, lib: { person: 0.6 }, trade: { place: 0.3 } } };
/** A small ocean for tests: every rule runs, on a few dozen records. */
export const SMALL: Profile = { name: "small", seed: 20261208, caps: { surface: 13, reef: 24, city: 40, inv: 40, trade: 16, lib: 40, abyss: 12 }, clusterCap: 12, gapCap: 8, quota: {} };

export interface Chosen {
  id: string;
  entity?: Entity;
  class: string;
  eco: Eco;
  score: number;
  gap: boolean;
  archetype: string;
  degree: number;
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const CLASS_BOOST: Record<string, number> = { period: 500, language: 80, invention: 60, journey: 60, question: 25, polity: 15 };
/** Classes that may stand in the ocean without a relationship of their own: their record is the point. */
const ALONE_OK: ReadonlySet<string> = new Set(["period", "invention", "journey", "question", "language"]);

export function scoreOf(e: Entity, degree: number): number {
  const imp = e.importance === 1 ? 120 : e.importance === 2 ? 70 : 0;
  const review = (e.status as { review?: string } | undefined)?.review;
  const published = review && review !== "draft" ? 6 : 0;
  const langs = Object.keys((e.summary as object | undefined) ?? {}).length;
  const sources = Math.min(list(e.sources).length, 6);
  const alone = degree === 0 && !ALONE_OK.has(e.class) && !imp ? -40 : 0;
  return imp + 9 * Math.log2(1 + degree) + published + sources + (langs >= 6 ? 5 : 0) + (CLASS_BOOST[e.class] ?? 0) + alone;
}

export interface Selection {
  chosen: Map<string, Chosen>;
  /** why each record that is not in the ocean is not: a policy reason, or "not-selected" */
  why: Map<string, string>;
  degree: Map<string, number>;
  ctx: Context;
}

/**
 * Choose the snapshot. `must` are records the curated expeditions and signature landmarks name: they are chosen
 * whatever their score, and the compile fails if policy forbids one of them.
 */
export function select(graph: CompiledGraph, profile: Profile, must: readonly string[]): Selection {
  const degree = new Map<string, number>();
  const travels = new Map<string, number>();
  const inventors = new Set<string>();
  for (const e of graph.edges) {
    degree.set(e.from, (degree.get(e.from) ?? 0) + 1);
    degree.set(e.to, (degree.get(e.to) ?? 0) + 1);
    if (e.type === "traveled_to") travels.set(e.from, (travels.get(e.from) ?? 0) + 1);
    if (e.type === "invented" || e.type === "improved") inventors.add(e.from);
  }
  const onJourney = new Set<string>();
  for (const n of graph.nodes.values()) if (n.entity?.class === "journey") for (const p of list(n.entity.travelers)) onJourney.add(p);
  const ctx: Context = { travels: (id) => travels.get(id) ?? 0, inventor: (id) => inventors.has(id), onJourney: (id) => onJourney.has(id) };

  const why = new Map<string, string>();
  const candidates: Chosen[] = [];
  for (const [id, n] of graph.nodes) {
    if (!n.entity) continue;
    const never = neverPlaced(n.entity);
    if (never) { why.set(id, never); continue; }
    const eco = ecoOf(n.entity, ctx);
    const deg = degree.get(id) ?? 0;
    candidates.push({ id, entity: n.entity, class: n.class, eco, score: scoreOf(n.entity, deg), gap: false, archetype: archetypeOf(n.entity, eco, false), degree: deg });
  }
  for (const id of must) {
    if (why.has(id)) throw new Error(`a curated record may not be placed in the ocean: ${id} (${why.get(id)})`);
    if (!graph.nodes.get(id)?.entity) throw new Error(`a curated record does not exist in the museum: ${id}`);
  }
  const mustSet = new Set(must);
  const byScore = (a: Chosen, b: Chosen) => b.score - a.score || (a.id < b.id ? -1 : 1);

  // First pass: the best of each ecosystem. Second pass: a record none of whose relationships reaches another chosen
  // record gives its place to the next that would not stand alone, so the ocean has no dead ends where it can help it.
  const neighbours = new Map<string, string[]>();
  for (const e of graph.edges) {
    (neighbours.get(e.from) ?? neighbours.set(e.from, []).get(e.from)!).push(e.to);
    (neighbours.get(e.to) ?? neighbours.set(e.to, []).get(e.to)!).push(e.from);
  }
  const chosen = new Map<string, Chosen>();
  const pools = new Map<Eco, Chosen[]>();
  for (const c of candidates) (pools.get(c.eco) ?? pools.set(c.eco, []).get(c.eco)!).push(c);
  for (const pool of pools.values()) pool.sort(byScore);
  for (const [eco, pool] of pools) {
    const cap = profile.caps[eco];
    for (const c of pool) if (mustSet.has(c.id)) chosen.set(c.id, c);
    let n = [...chosen.values()].filter((c) => c.eco === eco).length;
    const quota = profile.quota[eco] ?? {};
    const perClass = new Map<string, number>();
    for (const c of chosen.values()) if (c.eco === eco) perClass.set(c.class, (perClass.get(c.class) ?? 0) + 1);
    for (const c of pool) {
      if (n >= cap) break;
      if (chosen.has(c.id)) continue;
      const share = quota[c.class];
      if (share !== undefined && (perClass.get(c.class) ?? 0) >= Math.ceil(share * cap)) continue;
      chosen.set(c.id, c);
      perClass.set(c.class, (perClass.get(c.class) ?? 0) + 1);
      n++;
    }
  }
  for (let pass = 0; pass < 2; pass++) {
    for (const [eco, pool] of pools) {
      const lonely = [...chosen.values()].filter((c) => c.eco === eco && !mustSet.has(c.id) && !ALONE_OK.has(c.class) && !(neighbours.get(c.id) ?? []).some((o) => chosen.has(o)));
      if (!lonely.length) continue;
      const waiting = pool.filter((c) => !chosen.has(c.id) && (neighbours.get(c.id) ?? []).some((o) => chosen.has(o)));
      for (const out of lonely) {
        const next = waiting.shift();
        if (!next) break;
        chosen.delete(out.id);
        chosen.set(next.id, next);
      }
    }
  }
  for (const c of candidates) if (!chosen.has(c.id)) why.set(c.id, "not-selected");

  // The collection's own gaps: records the graph names and nobody has written yet. The best-connected of them stand
  // in the Forgotten Abyss as empty plinths, so that what is missing is shown and not hidden.
  const gaps: Chosen[] = [];
  for (const [id, n] of graph.nodes) {
    if (!n.stub || !gapAllowed(id)) continue;
    const reach = (neighbours.get(id) ?? []).filter((o) => chosen.has(o)).length;
    if (reach === 0) continue;
    gaps.push({ id, class: n.class, eco: "abyss", score: reach * 10 + (n.stub.note ? 3 : 0), gap: true, archetype: "plinth", degree: degree.get(id) ?? 0 });
  }
  gaps.sort(byScore);
  for (const g of gaps.slice(0, profile.gapCap)) chosen.set(g.id, g);
  for (const g of gaps.slice(profile.gapCap)) why.set(g.id, "not-selected");
  return { chosen, why, degree, ctx };
}

// ---------------------------------------------------------------------------------------------------------------
// Clusters

export interface Group {
  key: string;
  eco: Eco;
  hub?: string;
  term?: string;
  /** where round the slope it belongs, 0..1 (west to east, early to late, or the fixed order of a vocabulary) */
  order: number;
  members: Chosen[];
}

/** Rough longitudes of the museum's regions, to lay cities out from west to east. */
const REGION_LON: Record<string, number> = { "americas-oceania": -80, "west-africa-sahel": -8, maghreb: -4, "andalus-europe": -3, africa: 18, "anatolia-balkans": 30, "egypt-nile": 31, "arab-world": 38, "levant-iraq": 40, "east-africa": 42, arabia: 45, "persia-central-asia": 60, "south-asia": 76, "china-east-asia": 105, "southeast-asia": 108, global: 40 };
const PERIODS: readonly [string, number][] = [["period/pre-islamic-arabia", 500], ["period/prophetic-era", 610], ["period/rashidun", 632], ["period/umayyad", 661], ["period/abbasid-early", 750], ["period/abbasid-fragmentation", 861], ["period/buyid-seljuk-fatimid-era", 945], ["period/crusades-ayyubid-mamluk", 1095], ["period/mongol-post-mongol", 1219], ["period/gunpowder-empires", 1500], ["period/colonial-era", 1798], ["period/modern-era", 1924], ["period/contemporary-era", 1979]];
const DOMAINS: readonly string[] = ["astronomy-instruments", "timekeeping", "mathematics", "optics-physics", "mechanics-automata", "water-agriculture", "navigation-geography", "medicine-surgery", "pharmacy-chemistry", "materials-industry", "architecture-building", "institutions-systems", "food-drink", "music-instruments", "everyday-life", "modern-science", "modern-technology", "modern-medicine"];
const ROLE_DOMAIN: Record<string, string> = { astronomer: "astronomy-instruments", mathematician: "mathematics", physician: "medicine-surgery", surgeon: "medicine-surgery", pharmacist: "pharmacy-chemistry", chemist: "pharmacy-chemistry", alchemist: "pharmacy-chemistry", engineer: "mechanics-automata", inventor: "mechanics-automata", botanist: "water-agriculture", clockmaker: "timekeeping" };
const THEME_DOMAIN: Record<string, string> = { "astronomy-and-timekeeping": "astronomy-instruments", mathematics: "mathematics", "optics-and-physics": "optics-physics", "chemistry-and-alchemy": "pharmacy-chemistry", "engineering-and-technology": "mechanics-automata", medicine: "medicine-surgery", "health-body-death": "medicine-surgery", "agriculture-and-botany": "water-agriculture", zoology: "water-agriculture", "animals-and-mercy": "water-agriculture" };
const REEF_ORDER: readonly string[] = ["languages", "peoples", "poets", "arts-of-the-book", "art-forms", "musicians", "customs", "object:ceramic", "object:glass", "object:metalwork", "object:tile", "object:textile", "object:carpet", "object:lamp", "object:coin", "object:other", "architects", "artists", "terms", "sports"];

/** The period of a record: the one it names, else the one its dates fall in. */
function periodOf(e: Entity): string {
  const named = list(e.periods)[0];
  if (named) return named;
  const y = yearOf(e.died) ?? yearOf(e.born) ?? yearOf(e.composed) ?? yearOf(e.built) ?? yearOf(e.made) ?? yearOf(e.founded) ?? yearOf(e.start) ?? yearOf((e.date as { start?: unknown } | undefined)?.start) ?? yearOf(e.floruit);
  if (y === undefined) return "undated";
  let p = PERIODS[0]![0];
  for (const [id, from] of PERIODS) if (y >= from) p = id;
  return p;
}
const periodOrder = (p: string): number => {
  const i = PERIODS.findIndex(([id]) => id === p);
  return i < 0 ? 1 : i / (PERIODS.length - 1);
};

export function cluster(sel: Selection, graph: CompiledGraph, profile: Profile): Group[] {
  const { chosen } = sel;
  const out = new Map<string, [Edge, boolean][]>();
  for (const e of graph.edges) {
    (out.get(e.from) ?? out.set(e.from, []).get(e.from)!).push([e, false]);
    (out.get(e.to) ?? out.set(e.to, []).get(e.to)!).push([e, true]);
  }
  /** the first chosen record of a class this record is tied to by one of the predicates, in the order given */
  const tied = (id: string, types: readonly string[], cls: string): string | undefined => {
    const es = out.get(id) ?? [];
    for (const t of types)
      for (const [e, inv] of es) {
        if (e.type !== t) continue;
        const other = inv ? e.from : e.to;
        if (other.startsWith(cls + "/") && chosen.has(other)) return other;
      }
    return undefined;
  };
  const lonOf = (placeId: string | undefined): number | undefined => {
    const c = placeId ? (graph.nodes.get(placeId)?.entity?.coordinates as number[] | undefined) : undefined;
    return Array.isArray(c) && typeof c[1] === "number" ? c[1] : undefined;
  };
  const regionOf = (e: Entity | undefined): string => list(e?.regions)[0] ?? "global";
  const lonOrder = (lon: number) => Math.min(1, Math.max(0, (lon + 20) / 140));

  const raw = new Map<string, Group>();
  const put = (c: Chosen, key: string, order: number, hub?: string, term?: string) => {
    const k = `${c.eco}:${key}`;
    const g = raw.get(k) ?? raw.set(k, { key: k, eco: c.eco, hub, term, order, members: [] }).get(k)!;
    g.members.push(c);
  };

  // Cities first need to know which places gather a district: a chosen place with at least two chosen records tied to it.
  const anchorOf = new Map<string, string>();
  const anchorCount = new Map<string, number>();
  for (const c of chosen.values()) {
    if (c.eco !== "city" || c.gap || !c.entity) continue;
    let a: string | undefined;
    switch (c.class) {
      case "place": a = c.id; break;
      case "building": a = tied(c.id, ["located_in"], "place"); break;
      case "polity": a = tied(c.id, ["capital_of", "located_in", "ruled_over"], "place"); break;
      case "event": a = tied(c.id, ["occurred_at", "located_in"], "place"); break;
      default: a = tied(c.id, ["lived_in", "ruler_of", "died_in", "born_in", "buried_in", "traveled_to"], "place");
    }
    if (a && chosen.get(a)?.eco === "city") {
      anchorOf.set(c.id, a);
      if (a !== c.id) anchorCount.set(a, (anchorCount.get(a) ?? 0) + 1);
    }
  }

  for (const c of [...chosen.values()].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const e = c.entity;
    if (c.gap) { put(c, "gaps", 0.5, undefined, "misc:gaps"); continue; }
    if (!e) continue;
    const roles = list(e.roles);
    switch (c.eco) {
      case "surface":
        put(c, "eras", 0.5, undefined, "misc:eras");
        break;
      case "city": {
        const a = anchorOf.get(c.id);
        const district = a && (anchorCount.get(a) ?? 0) >= 3 ? a : undefined;
        if (district) put(c, `place:${district}`, lonOrder(lonOf(district) ?? REGION_LON[regionOf(graph.nodes.get(district)?.entity)] ?? 40), district);
        else {
          const region = regionOf(a ? graph.nodes.get(a)?.entity : e) === "global" ? regionOf(e) : regionOf(a ? graph.nodes.get(a)?.entity : e);
          put(c, `region:${region}`, lonOrder(REGION_LON[region] ?? 40), undefined, `region:${region}`);
        }
        break;
      }
      case "lib": {
        // a book stands with its author when the author is in the libraries too
        const author = c.class === "work" ? tied(c.id, ["authored"], "person") : undefined;
        const host = author && chosen.get(author)?.eco === "lib" ? graph.nodes.get(author)?.entity : undefined;
        const period = periodOf(host ?? e);
        put(c, period, periodOrder(period), undefined, period);
        break;
      }
      case "inv": {
        let domain: string | undefined;
        if (c.class === "invention") domain = String(e.domain ?? "");
        else if (c.class === "person") {
          const inv = (out.get(c.id) ?? []).find(([ed, inv]) => !inv && (ed.type === "invented" || ed.type === "improved" || ed.type === "described" || ed.type === "transmitted"));
          domain = inv ? String(graph.nodes.get(inv[0].to)?.entity?.domain ?? "") : undefined;
          domain ||= roles.map((r) => ROLE_DOMAIN[r]).find(Boolean);
        } else if (c.class === "concept") {
          const parent = tied(c.id, ["part_of"], "concept");
          if (parent && chosen.get(parent)?.eco === "inv") { put(c, `concept:${parent}`, 0.5 + ((hash(parent) % 100) / 100) * 0.45, parent); break; }
          domain = list(e.themes).map((t) => THEME_DOMAIN[t]).find(Boolean);
        } else if (c.class === "object" || c.class === "building") domain = "astronomy-instruments";
        if (domain && DOMAINS.includes(domain)) put(c, `domain:${domain}`, (DOMAINS.indexOf(domain) / (DOMAINS.length - 1)) * 0.55, undefined, `domain:${domain}`);
        else put(c, `kind:${c.class === "concept" ? String(e.kind) : "science"}`, 0.8, undefined, `kind:${c.class === "concept" ? String(e.kind) : "science"}`);
        break;
      }
      case "reef": {
        let key = "terms";
        if (c.class === "language") key = "languages";
        else if (c.class === "group") key = "peoples";
        else if (c.class === "practice") key = "customs";
        else if (c.class === "sport") key = "sports";
        else if (c.class === "object") key = `object:${String(e.kind)}`;
        else if (c.class === "concept") key = String(e.kind) === "art_form" || String(e.kind) === "architectural_element" ? (list(e.themes).includes("arts-of-the-book") ? "arts-of-the-book" : "art-forms") : "terms";
        else if (c.class === "person") key = roles.includes("poet") ? "poets" : roles.includes("calligrapher") ? "arts-of-the-book" : roles.includes("musician") || roles.includes("singer") || roles.includes("composer") ? "musicians" : roles.includes("architect") ? "architects" : "artists";
        const i = REEF_ORDER.indexOf(key);
        put(c, key, (i < 0 ? REEF_ORDER.length : i) / REEF_ORDER.length, undefined, `reef:${key}`);
        break;
      }
      case "trade": {
        if (c.class === "journey") { put(c, `journey:${c.id}`, lonOrder(lonOf(list((e.legs as { from?: string }[] | undefined)?.map((l) => l?.from ?? ""))[0]) ?? REGION_LON[regionOf(e)] ?? 40), c.id); break; }
        if (c.class === "person") {
          // a traveller stands with the first chosen journey that names him or her
          const j = [...chosen.values()].find((x) => x.class === "journey" && list(x.entity?.travelers).includes(c.id));
          if (j) { put(c, `journey:${j.id}`, 0.5, j.id); break; }
          const p = periodOf(e);
          put(c, `travellers:${p}`, 0.1 + periodOrder(p) * 0.8, undefined, p);
          break;
        }
        if (c.class === "place") { put(c, "waters", 0.02, undefined, "trade:waters"); break; }
        put(c, c.class === "work" ? "books-of-roads" : "exchange", c.class === "work" ? 0.97 : 0.93, undefined, c.class === "work" ? "trade:books" : "trade:exchange");
        break;
      }
      case "abyss": {
        const theme = list(e.themes)[0] ?? "history-writing-and-social-thought";
        put(c, `theme:${theme}`, (hash(theme) % 1000) / 1000, undefined, `theme:${theme}`);
        break;
      }
    }
  }

  // A journey cluster's hub must be first; a group larger than the cap is split into parts that stay side by side.
  const groups: Group[] = [];
  for (const g of [...raw.values()].sort((a, b) => (a.key < b.key ? -1 : 1))) {
    g.members.sort((a, b) => (a.id === g.hub ? -1 : b.id === g.hub ? 1 : b.score - a.score || (a.id < b.id ? -1 : 1)));
    if (g.eco === "surface" || g.members.length <= profile.clusterCap) { groups.push(g); continue; }
    // In the libraries a book follows its author: keep each author's books beside him or her when splitting.
    const ordered = g.eco === "lib" ? authorOrder(g.members, (id) => (id.startsWith("work/") ? tied(id, ["authored"], "person") : undefined)) : g.members;
    const parts = Math.ceil(ordered.length / profile.clusterCap);
    const size = Math.ceil(ordered.length / parts);
    for (let p = 0; p < parts; p++) {
      const members = ordered.slice(p * size, (p + 1) * size);
      groups.push({ key: `${g.key}#${p + 1}`, eco: g.eco, hub: p === 0 ? g.hub : undefined, term: g.term ?? (g.hub ? `hub:${g.hub}` : undefined), order: g.order + (p / parts) * 0.035, members });
    }
  }
  return groups;
}

function authorOrder(members: Chosen[], authorOf: (id: string) => string | undefined): Chosen[] {
  const ids = new Set(members.map((m) => m.id));
  const books = new Map<string, Chosen[]>();
  const rest: Chosen[] = [];
  for (const m of members) {
    const a = authorOf(m.id);
    if (a && ids.has(a)) (books.get(a) ?? books.set(a, []).get(a)!).push(m);
    else rest.push(m);
  }
  const out: Chosen[] = [];
  for (const m of rest) {
    out.push(m);
    for (const b of books.get(m.id) ?? []) out.push(b);
  }
  return out;
}

/** A small stable hash for orders that only need to be fixed, not meaningful. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}
