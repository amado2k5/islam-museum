// Compiles data/ + content/ into a graphology graph and writes .cache/graph.json.
// Inverse edges are computed, dates normalised to numeric [earliest, latest] years, prose attached.
import { stripScaffold, stripScaffoldProse } from "./scaffold.js";
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MultiDirectedGraph } from "graphology";
import {
  Entity, LANGS, Localized, loadEnumIds, Prose, dateRange, listFiles, loadEntities, loadPredicates, loadProse, loadStubs, p, rel,
  resolvePredicate, Predicate, Range, ROOT,
} from "./lib.js";
import { gitDates } from "./git-dates.js";
import { deriveQuranicEdges } from "./harvest/quran/quranic-links.js";
import { writeBigJson } from "./lib/graph-file.mjs";

export interface Edge {
  from: string; to: string; type: string; inverse: boolean;
  start?: any; end?: any; via?: string; role?: string; note?: string; sources?: string[]; confidence?: string; perspective?: string;
  derived?: boolean;
}
/** `updated`: YYYY-MM-DD of the last commit that touched this prose file (scripts/git-dates.ts). */
export interface ProseDoc { sections: { heading: string; markdown: string }[]; frontmatter: Record<string, any>; updated: string }
export interface Node {
  id: string; class: string; slug: string; label: Localized; summary: Localized;
  stub: boolean; wings: string[]; regions: string[]; periods: string[]; tags: string[]; aliases: string[]; themes: string[];
  /** True when the record's summary was filed inside the pipeline's "Draft card for …" frame (scripts/scaffold.ts): the frame is taken off `summary` here. */
  scaffold?: boolean;
  span?: Range; display?: { start?: any; end?: any };
  coordinates?: [number, number];
  data: Record<string, any>;
  prose: Record<string, ProseDoc>;
  degree: number;
  contemporaries: string[];
  /** YYYY-MM-DD of the last commit that touched data/<class>/<slug>.yaml (a stub: its stubs file); see scripts/git-dates.ts. */
  updated: string;
}
/** `generated` and `commit` come from the HEAD commit, so the same commit compiles to the same graph (the clock only when there is no git). */
export interface Compiled { generated: string; commit: string | null; repo?: { commits: number; pulls: number } | null; nodes: Node[]; edges: Edge[]; coverage: Coverage }
export interface Coverage {
  entities: number; stubs: number;
  byClass: Record<string, number>; byWing: Record<string, number>; byPeriod: Record<string, number>; byRegion: Record<string, number>; byTheme: Record<string, number>; emptyThemes: string[];
  byReview: Record<string, number>; proseByLang: Record<string, number>;
  avgSourcesPerEntity: number; womenShare: number | null; wanted: string[];
}

/** A date the date-enrichment pass wrote and no source has confirmed since (a confirmed one carries `sources`). */
export const unverifiedDate = (d: any): boolean =>
  !!d && typeof d === "object" && /Date-enrichment pass/.test(String(d.note ?? "")) && !(Array.isArray(d.sources) && d.sources.length);
/** Whether a record's own summary states the year of a date (in CE, or the Hijri year it corresponds to, give or take
 *  one for the calendars' overlap): a date its own cited text repeats is tested, and is not held back. */
export function yearStatedIn(d: any, texts: string[]): boolean {
  const m = /^(-?)0*(\d+)/.exec(String(d?.edtf ?? ""));
  if (!m || m[1]) return false;
  const ce = Number(m[2]);
  const ah = Math.round((ce - 622) * 1.0307);
  const want = new Set([ce, ...(ah > 0 ? [ah - 1, ah, ah + 1] : [])]);
  const digits = (t: string) => t.replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) - 0x6f0));
  for (const t of texts) for (const x of digits(t).match(/\d{2,4}/g) ?? []) if (want.has(Number(x))) return true;
  return false;
}

/** Primary time extent of an entity for timelines. */
export function entitySpan(e: Entity): { span?: Range; display?: { start?: any; end?: any } } {
  const pick = (a?: any, b?: any) => {
    const ra = a && dateRange(a);
    const rb = b && dateRange(b);
    const lo = [ra, rb].filter(Boolean).map((r) => r!.earliest);
    const hi = [ra, rb].filter(Boolean).map((r) => r!.latest);
    return lo.length ? { span: { earliest: Math.min(...lo), latest: Math.max(...hi) }, display: { start: a, end: b } } : {};
  };
  switch (e.class) {
    case "person": return pick(e.born ?? e.floruit, e.died);
    case "event": return pick(e.date?.start, e.date?.end ?? e.date?.start);
    case "period": case "polity": return pick(e.start, e.end);
    case "group": return pick(e.founded, e.dissolved);
    case "place": return pick(e.founded);
    case "building": return pick(e.built);
    case "object": return pick(e.made);
    case "work": return pick(e.composed);
    case "quote": return pick(e.delivery?.date);
    case "award": return pick(e.since, e.until);
    default: return {};
  }
}

function splitSections(pr: Prose, updated: string): ProseDoc {
  const sections: { heading: string; markdown: string }[] = [];
  let cur: { heading: string; lines: string[] } | null = null;
  for (const line of pr.body.split("\n")) {
    const m = line.match(/^## (.+)$/);
    if (m) { if (cur) sections.push({ heading: cur.heading, markdown: cur.lines.join("\n").trim() }); cur = { heading: m[1].trim(), lines: [] }; }
    else if (cur) cur.lines.push(line);
  }
  if (cur) sections.push({ heading: cur.heading, markdown: cur.lines.join("\n").trim() });
  return { sections, frontmatter: pr.frontmatter, updated };
}

const inventionRolePredicate: Record<string, string> = {
  inventor: "invented",
  "co-inventor": "invented",
  improver: "improved",
  describer: "described",
  transmitter: "transmitted",
  translator: "transmitted",
  disputed: "invented",
};

export function deriveInventionEdges(
  entities: Entity[],
  predicates: Record<string, Predicate>,
  nodeIds: ReadonlySet<string>,
): Edge[] {
  const edges = new Map<string, Edge>();
  const add = (from: string, to: string, type: string, meta: Partial<Edge>) => {
    const predicate = predicates[type];
    if (!predicate || !nodeIds.has(from) || !nodeIds.has(to)) return;
    const forward: Edge = { from, to, type, inverse: false, derived: true, ...meta };
    const inverse: Edge = { from: to, to: from, type: predicate.inverse, inverse: true, derived: true, ...meta };
    for (const edge of [forward, inverse]) {
      const key = `${edge.from}|${edge.to}|${edge.type}`;
      const previous = edges.get(key);
      if (!previous) edges.set(key, edge);
      else {
        const sources = [...new Set([...(previous.sources ?? []), ...(edge.sources ?? [])])].sort();
        edges.set(key, { ...previous, sources });
      }
    }
  };
  const makerEdge = (person: string, invention: string, role: string, meta: Partial<Edge>) => {
    const type = inventionRolePredicate[role];
    if (type) add(person, invention, type, { ...meta, role });
  };
  const internalLink = (item: any, from: string, to: string) => {
    if (item?.invention) add(from, to, "built_on", { note: item.note, sources: item.sources });
  };

  for (const entity of entities) {
    if (entity.class === "invention") {
      for (const maker of entity.makers ?? []) makerEdge(maker.person, entity.id, maker.role, {
        start: maker.start, end: maker.end, role: maker.role, note: maker.note, sources: maker.sources,
      });
      for (const item of entity.precursors ?? []) internalLink(item, entity.id, item.invention);
      for (const item of entity.dependents ?? []) internalLink(item, item.invention, entity.id);
      for (const item of entity.spread ?? []) add(entity.id, item.place, "spread_to", {
        start: item.start, via: item.via, note: item.note, sources: item.sources,
      });
      for (const work of entity.described_in ?? []) add(work, entity.id, "described", { sources: entity.sources });
      for (const object of entity.examples ?? []) add(object, entity.id, "example_of", { sources: entity.sources });
    }

    for (const tie of entity.inventions ?? []) {
      if (entity.class === "person") makerEdge(entity.id, tie.invention, tie.role, {
        start: tie.start, end: tie.end, role: tie.role, note: tie.note, sources: tie.sources,
      });
      if (entity.class === "object" && tie.relation === "example-of") add(entity.id, tie.invention, "example_of", { role: tie.relation, sources: tie.sources });
      if (entity.class === "work" && ["describes", "first-describes", "patent-of"].includes(tie.relation)) {
        add(entity.id, tie.invention, "described", { role: tie.relation, sources: tie.sources });
      }
      if (entity.class === "place" && tie.relation === "spread-to") add(tie.invention, entity.id, "spread_to", {
        start: tie.start, sources: tie.sources,
      });
    }
  }
  return [...edges.values()];
}

/**
 * Modern Islam Browser (docs/plan/26 section 3.3): `awarded` / `awarded_to` edges derived from `honours[]` on the honoured
 * record, written once per award, record and year, with the result as the edge role and the honour's sources.
 */
export function deriveHonourEdges(
  entities: Entity[],
  predicates: Record<string, Predicate>,
  nodeIds: ReadonlySet<string>,
): Edge[] {
  const predicate = predicates.awarded;
  if (!predicate) return [];
  const edges = new Map<string, Edge>();
  for (const entity of entities) {
    for (const h of entity.honours ?? []) {
      if (!h?.award || !nodeIds.has(h.award) || !nodeIds.has(entity.id)) continue;
      const start = h.date ?? (typeof h.year === "number" ? { edtf: String(h.year), calendar: "gregorian", precision: "year" } : undefined);
      const meta: Partial<Edge> = { role: h.result, note: [h.category, h.level, h.position ? `#${h.position}` : undefined].filter(Boolean).join(" · ") || undefined, start, sources: h.sources };
      const forward: Edge = { from: h.award, to: entity.id, type: "awarded", inverse: false, derived: true, ...meta };
      const inverse: Edge = { from: entity.id, to: h.award, type: predicate.inverse, inverse: true, derived: true, ...meta };
      for (const edge of [forward, inverse]) {
        const key = `${edge.from}|${edge.to}|${edge.type}|${h.year ?? h.date?.edtf ?? ""}|${h.category ?? ""}`;
        if (!edges.has(key)) edges.set(key, edge);
      }
    }
  }
  return [...edges.values()];
}

/**
 * Quotes (docs/delegation/quotes-class-proposal.md): quote→person attribution edges and quote→audience edges are derived
 * from the structured fields, so a record writes the epistemic claim once. The attribution standing travels as the edge
 * role; it is part of the fact, not a hidden moderator decision.
 */
export function deriveQuoteEdges(
  entities: Entity[],
  predicates: Record<string, Predicate>,
  nodeIds: ReadonlySet<string>,
): Edge[] {
  const edges = new Map<string, Edge>();
  const add = (from: string, to: string, type: string, meta: Partial<Edge>) => {
    const predicate = predicates[type];
    if (!predicate || !nodeIds.has(from) || !nodeIds.has(to)) return;
    const forward: Edge = { from, to, type, inverse: false, derived: true, ...meta };
    const inverse: Edge = { from: to, to: from, type: predicate.inverse, inverse: true, derived: true, ...meta };
    for (const edge of [forward, inverse]) {
      const key = `${edge.from}|${edge.to}|${edge.type}`;
      const previous = edges.get(key);
      if (!previous) edges.set(key, edge);
      else {
        const sources = [...new Set([...(previous.sources ?? []), ...(edge.sources ?? [])])].sort();
        edges.set(key, { ...previous, sources });
      }
    }
  };

  for (const entity of entities) {
    if (entity.class !== "quote") continue;
    const start = entity.delivery?.date;
    for (const a of entity.attributions ?? []) {
      if (!a?.entity) continue;
      add(entity.id, a.entity, "quote_attributed_to", {
        role: a.standing, confidence: a.confidence, start, sources: a.sources,
      });
    }
    for (const a of entity.delivery?.audience ?? []) {
      if (!a?.entity) continue;
      add(entity.id, a.entity, "quote_addressed_to", {
        role: a.role, start, sources: a.sources,
      });
    }
  }
  return [...edges.values()];
}

/**
 * Journeys name who travelled in `travelers[]`; each becomes a `participated_in` edge, so a person's page, the API and the
 * graph service can answer who travelled with whom. A relation written by hand comes first and keeps its role.
 */
export function deriveTravelerEdges(
  entities: Entity[],
  predicates: Record<string, Predicate>,
  nodeIds: ReadonlySet<string>,
  canon: (id: string) => string,
): Edge[] {
  const predicate = predicates.participated_in;
  if (!predicate) return [];
  const edges: Edge[] = [];
  for (const entity of entities) {
    if (entity.class !== "journey") continue;
    for (const person of new Set<string>((entity.travelers ?? []).map(canon))) {
      if (!nodeIds.has(person)) continue;
      const meta = { derived: true, sources: entity.sources };
      edges.push({ from: person, to: entity.id, type: "participated_in", inverse: false, ...meta });
      edges.push({ from: entity.id, to: person, type: predicate.inverse, inverse: true, ...meta });
    }
  }
  return edges;
}

/**
 * The repository's own history, counted at build time (audit of 13 November 2026, S16: Backstage printed 17,314 commits
 * and 4,388 pull requests, typed into a string weeks before). `commits` is every commit reachable from HEAD. `pulls` is
 * the distinct pull-request numbers named by a merge commit ("Merge pull request #N") or a squash subject ("… (#N)").
 * A checkout without history (a shallow clone, an archive) gives null and the pages leave the sentence out.
 */
export function repoStats(): { commits: number; pulls: number } | null {
  try {
    const run = (args: string) => execSync(`git ${args}`, { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
    if (run("rev-parse --is-shallow-repository").trim() === "true") return null;
    const commits = Number(run("rev-list --count HEAD").trim());
    const pulls = new Set<string>();
    for (const line of run("log --format=%s").split("\n")) {
      const m = line.match(/^Merge pull request #(\d+)/) ?? line.match(/\(#(\d+)\)\s*$/);
      if (m) pulls.add(m[1]);
    }
    return Number.isFinite(commits) && commits > 0 ? { commits, pulls: pulls.size } : null;
  } catch { return null; }
}

/**
 * `prose: false` leaves the prose files unread (every node's `prose` stays empty, and `coverage.proseByLang` counts
 * nothing). For a reader that needs the records and their edges only: the Neo4j projection (scripts/graph/) is
 * compiled on every push, and seven languages of prose are most of the compiler's time and memory.
 */
export function compile(opts: { prose?: boolean } = {}): Compiled {
  const predicates = loadPredicates();
  const loaded = loadEntities();
  const entities = loaded.map((x) => x.entity);
  const stubs = loadStubs();
  const prose = opts.prose === false ? [] : loadProse();
  const g = new MultiDirectedGraph();
  const nodes = new Map<string, Node>();
  const dates = gitDates(ROOT, ["data", "content"]);
  // a stub has no file of its own: the newest of the stub files stands for all of them
  const stubFiles = [p("data", "_stubs.yaml"), ...listFiles(p("data", "_stubs.d"), ".yaml")].map((f) => dates.dateOf(rel(f)));
  const stubsUpdated = stubFiles.length ? stubFiles.sort().at(-1)! : dates.dateOf("data");

  for (const { entity: e0, file } of loaded) {
    // A birth or death year written by the date-enrichment pass of 9 November 2026 that no source confirms (founder
    // decision of 13 November 2026), and that the record's own summary does not state either: it stays in the data file
    // and is shown on the person's own page, marked, but it
    // places nobody on a timeline, in a sorted list, in JSON-LD or among contemporaries. So it leaves `born`/`died`
    // here and travels as `unverified_dates`; nothing else in the build has to know.
    let e = e0;
    if (e.class === "person") {
      const held: Record<string, any> = {};
      const own = Object.values((e.summary ?? {}) as Record<string, string>).map(String);
      for (const k of ["born", "died"] as const) if (unverifiedDate((e as any)[k]) && !yearStatedIn((e as any)[k], own)) held[k] = (e as any)[k];
      if (Object.keys(held).length) { e = { ...e, unverified_dates: held } as any; for (const k of Object.keys(held)) delete (e as any)[k]; }
    }
    const { span, display } = entitySpan(e);
    const { relations, label, summary, wings, regions, periods, tags, aliases, themes, id, class: cls, ...rest } = e;
    // the pipeline's frame around a summary ("Draft card for …; not yet checked on the page") never leaves the data file
    const clean: Record<string, string> = {};
    let scaffold = false;
    for (const [l, t] of Object.entries((summary ?? {}) as Record<string, string>)) { const r = stripScaffold(t, l); clean[l] = r.text; scaffold ||= r.scaffold; }
    const node: Node = {
      id, class: cls, slug: id.split("/")[1], label, summary: clean, stub: false, ...(scaffold ? { scaffold } : {}),
      wings: wings ?? [], regions: regions ?? [], periods: periods ?? [], tags: tags ?? [], aliases: aliases ?? [], themes: themes ?? [],
      span, display, coordinates: e.coordinates, data: rest, prose: {}, degree: 0, contemporaries: [], updated: dates.dateOf(rel(file)),
    };
    nodes.set(id, node);
  }
  // A former id (a rename, a merged duplicate) stands for the record that lists it under `aliases`. Until the audit of
  // 13 November 2026 nothing resolved it here: a relation whose target was a former id was dropped without a word
  // (validate.ts accepts such a target), and a stub page was built for the former id. Now a former id that is not itself
  // a record resolves to its owner, for every edge below, and gets no stub.
  const aliasOwner = new Map<string, string>();
  for (const e of entities) for (const a of e.aliases ?? []) if (!nodes.has(a)) aliasOwner.set(a, e.id);
  const canon = (id: string) => aliasOwner.get(id) ?? id;
  // Events that share a title are told apart by their year (audit of 13 November 2026, S17: four records titled
  // "Battle of Marash", of 694, 953, 1164 and 1920, stood side by side; 73 English and 33 Arabic event titles are shared).
  // Where two or more event records carry the same label in a language, each one that has a start year and does not
  // already show a year gets it in brackets, here in the compiled graph; the data files are not rewritten.
  {
    const yearOf = (n: Node): string | null => { const m = String(n.data.date?.start?.edtf ?? "").match(/^(\d{3,4})/); return m ? String(Number(m[1])) : null; };
    const hasYear = (t: string) => /[0-9\u0660-\u0669\u06f0-\u06f9]{3,4}/.test(t);
    for (const lang of LANGS) {
      const byLabel = new Map<string, Node[]>();
      for (const n of nodes.values()) { const t = n.class === "event" ? (n.label as any)?.[lang] : undefined; if (t) (byLabel.get(t) ?? byLabel.set(t, []).get(t)!).push(n); }
      for (const [t, group] of byLabel) {
        if (group.length < 2 || hasYear(t)) continue;
        for (const n of group) { const y = yearOf(n); if (y) n.label = { ...n.label, [lang]: lang === "en" ? `${t} (${y})` : `${t} \u2066(${y})\u2069` }; }
      }
    }
  }
  for (const s of stubs) {
    if (!s.id) continue;
    if (nodes.has(s.id) || aliasOwner.has(s.id)) continue;
    const [cls, slug] = s.id.split("/");
    nodes.set(s.id, {
      id: s.id, class: cls, slug, label: s.label ?? { en: slug }, summary: {}, stub: true, wings: [], regions: [], periods: [],
      tags: [], aliases: [], themes: [], data: { note: s.note }, prose: {}, degree: 0, contemporaries: [], updated: stubsUpdated,
    });
  }
  for (const pr of prose) {
    const n = nodes.get(pr.id);
    if (n) {
      const doc = splitSections(pr, dates.dateOf(rel(pr.file)));
      for (const sec of doc.sections) sec.markdown = stripScaffoldProse(sec.markdown, pr.lang);
      n.prose[pr.lang] = doc;
    }
  }
  for (const n of nodes.values()) g.addNode(n.id);

  // edges: canonical forward + computed inverse, de-duplicated
  const edges = new Map<string, Edge>();
  const add = (e: Edge) => { const k = `${e.from}|${e.to}|${e.type}`; if (!edges.has(k)) edges.set(k, e); };
  for (const e of entities) {
    for (const r of e.relations ?? []) {
      const target = canon(String(r.target ?? ""));
      const rp = resolvePredicate(predicates, r.type, e.class, target.split("/")[0]);
      if (!rp || !nodes.has(target) || target === e.id) continue; // validate.ts reports a target that does not exist
      if (rp.pred.derived) continue;
      const [src, dst] = rp.reversed ? [target, e.id] : [e.id, target];
      const { type: _t, target: _g, ...meta } = r;
      add({ from: src, to: dst, type: rp.canonical, inverse: false, ...meta });
      add({ from: dst, to: src, type: rp.pred.inverse, inverse: true, ...meta });
    }
  }
  const nodeIds = new Set(nodes.keys());
  for (const edge of deriveQuranicEdges(nodes, predicates)) add(edge);
  for (const edge of deriveInventionEdges(entities, predicates, nodeIds)) add(edge);
  for (const edge of deriveQuoteEdges(entities, predicates, nodeIds)) add(edge);
  for (const edge of deriveTravelerEdges(entities, predicates, nodeIds, canon)) add(edge);
  for (const edge of deriveHonourEdges(entities, predicates, nodeIds)) {
    const k = `${edge.from}|${edge.to}|${edge.type}|${edge.start?.edtf ?? ""}|${edge.note ?? ""}`;
    if (!edges.has(k)) edges.set(k, edge);
  }
  for (const e of edges.values()) { g.addEdge(e.from, e.to, { type: e.type }); }
  for (const n of nodes.values()) n.degree = g.degree(n.id);

  // contemporaries: same-class people whose lifetimes overlap, most-overlapping first
  const people = [...nodes.values()].filter((n) => n.class === "person" && n.span);
  for (const a of people) {
    a.contemporaries = people
      .filter((b) => b.id !== a.id)
      .map((b) => ({ id: b.id, overlap: Math.min(a.span!.latest, b.span!.latest) - Math.max(a.span!.earliest, b.span!.earliest) }))
      .filter((x) => x.overlap > 0)
      .sort((x, y) => y.overlap - x.overlap || x.id.localeCompare(y.id)) // ties by id, so file order never decides who is shown
      .slice(0, 12)
      .map((x) => x.id);
  }

  const list = [...nodes.values()].sort((a, b) => a.id.localeCompare(b.id));
  return { generated: dates.committed ?? new Date().toISOString(), commit: dates.commit, repo: repoStats(), nodes: list, edges: [...edges.values()], coverage: coverage(list, entities) };
}

function tally<T>(items: T[], key: (t: T) => string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const i of items) for (const k of key(i)) out[k] = (out[k] ?? 0) + 1;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

function coverage(list: Node[], entities: Entity[]): Coverage {
  const real = list.filter((n) => !n.stub);
  const people = entities.filter((e) => e.class === "person" && e.gender);
  return {
    entities: real.length,
    stubs: list.length - real.length,
    byClass: tally(real, (n) => [n.class]),
    byWing: tally(real, (n) => n.wings),
    byPeriod: tally(real, (n) => n.periods),
    byRegion: tally(real, (n) => n.regions),
    byTheme: tally(real, (n) => n.themes),
    emptyThemes: loadEnumIds("themes").filter((t) => !real.some((n) => n.themes.includes(t))),
    byReview: tally(entities, (e) => [e.status?.review ?? "unknown"]),
    proseByLang: Object.fromEntries(LANGS.map((l) => [l, real.filter((n) => n.prose[l]).length])),
    avgSourcesPerEntity: entities.length ? +(entities.reduce((s, e) => s + (e.sources?.length ?? 0), 0) / entities.length).toFixed(2) : 0,
    womenShare: people.length ? +(people.filter((e) => e.gender === "female").length / people.length).toFixed(3) : null,
    wanted: list.filter((n) => n.stub).map((n) => n.id),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const c = compile();
  mkdirSync(p(".cache"), { recursive: true });
  // In parts: the whole graph as one string is close to the longest string Node can make (scripts/lib/graph-file.mjs).
  writeBigJson(p(".cache", "graph.json"), c);
  console.log(`graph: ${c.nodes.length} nodes (${c.coverage.entities} entities, ${c.coverage.stubs} stubs), ${c.edges.length} edges -> .cache/graph.json`);
}
