// The Neo4j projection of the museum's graph: what a compiled graph (scripts/build-graph.ts) looks like as labelled
// property-graph rows. Pure functions, no database and no network: scripts/graph/sync-to-neo4j.ts loads the rows,
// scripts/graph/projection.test.ts pins them.
//
// One graph, one definition. The projection starts from compile(), the same compiler the site and the static API
// use, so aliases, wanted stubs, derived edges and the held-back unverified dates are already settled when a row is
// made here; nothing is parsed a second time and nothing is added that the graph in git does not say.
//
//   record or stub          -> (:Entity:<Class>[:<Kind label>] {id, slug, class, kind, label_<lang>, summary_<lang>, …})
//   relation (forward only) -> (a)-[:<PREDICATE> {key, sources, role, note, start_year_ce, …}]->(b)
//   perspectives[] item     -> (record)-[:HAS_PERSPECTIVE]->(:Perspective {…})-[:HAS_HOLDER]->(person)
//
// Provenance travels with every row: a node keeps the ids of the sources its record cites (`sources`), an edge keeps
// the sources written on its relation, and each source is itself a node (:Entity:Source) with its bibliographic
// fields, so an answer can always print the citation beside the fact.
import { createHash } from "node:crypto";
import type { Compiled, Edge, Node } from "../build-graph.js";
import { civilToHijri } from "../hijri/convert.js";

/** The museum's seven languages, Arabic first (docs/language.md). */
export const GRAPH_LANGS = ["ar", "en", "ur", "tr", "id", "fr", "es"] as const;

/** Bumped when the shape of a row changes, so every node is rewritten on the next sync. */
export const PROJECTION_VERSION = 2;

/**
 * Relationship types that carry the perspectives block; not predicates, and never walked by a path search. Neither
 * name may be a predicate in capitals (`held_by` is one: an object held by a museum), or a path would walk through
 * a position as if it were a record; scripts/graph/projection.test.ts checks both against schema/predicates.yaml.
 */
export const STRUCTURAL_TYPES = ["HAS_PERSPECTIVE", "HAS_HOLDER"] as const;

/** Labels set from a record's kind, beside its class label. All of them are removed before a node's labels are set again. */
export const KIND_LABELS = ["Sect", "Madhhab", "Fatwa", "Lexicon", "DivineName", "Term", "Era", "Stub"] as const;

export type Prim = string | number | boolean;
export type Props = Record<string, Prim | string[] | number[]>;
export interface NeoNode { id: string; labels: string[]; props: Props; hash: string; outHash: string }
export interface NeoRel { from: string; to: string; type: string; props: Props }
export interface NeoPerspective { id: string; of: string; props: Props; holders: string[] }
export interface Projection {
  commit: string | null;
  generated: string;
  nodes: NeoNode[];
  rels: NeoRel[];
  perspectives: NeoPerspective[];
}

const sha = (v: unknown) => createHash("sha1").update(JSON.stringify(v)).digest("hex");
const isStr = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/** `person` -> `Person`, `divine-name` -> `DivineName`. Only letters and digits survive: a label is written into Cypher text. */
export const pascal = (s: string) => s.split(/[^a-z0-9]+/i).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join("");
/** `student_of` -> `STUDENT_OF`. Throws on anything that is not a plain predicate name. */
export function relType(predicate: string): string {
  if (!/^[a-z][a-z0-9_]*$/.test(predicate)) throw new Error(`projection: "${predicate}" is not a predicate name`);
  return predicate.toUpperCase();
}

/** One line of text out of whatever a data field holds (a string, a number, a list, a per-language block). */
export function flat(v: unknown): string | undefined {
  if (v == null) return undefined;
  if (typeof v === "string") return v.trim() || undefined;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) { const parts = v.map(flat).filter(isStr); return parts.length ? parts.join("; ") : undefined; }
  if (typeof v === "object") { const o = v as Record<string, unknown>; return flat(o.en ?? o.ar ?? Object.values(o)[0]); }
  return undefined;
}
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter(isStr) : []);

/** CSL names ({family, given} or {literal}) as "Given Family; …". */
export function cslNames(v: unknown): string | undefined {
  if (!Array.isArray(v)) return flat(v);
  const names = v.map((a) => (a && typeof a === "object" ? flat((a as any).literal) ?? [flat((a as any).given), flat((a as any).family)].filter(isStr).join(" ") : flat(a))).filter(isStr);
  return names.length ? names.join("; ") : undefined;
}
/** The year of a CSL date ({"date-parts": [[2026, 10, 19]]}). */
export function cslYear(v: unknown): number | undefined {
  const y = (v as any)?.["date-parts"]?.[0]?.[0];
  return Number.isInteger(y) ? y : typeof y === "string" && /^-?\d+$/.test(y) ? Number(y) : undefined;
}

export interface Years { ce?: number; ah?: number; ahDerived?: boolean; edtf?: string }
/**
 * The year a date field names. CE from its EDTF (the leading year, as the timeline reads it); AH from the record's own
 * Hijri string when it has one, otherwise converted from the CE year (mid-year, tabular or Umm al-Qura as
 * scripts/hijri/convert.ts decides) and marked derived. A year before the Hijra has no AH year here.
 */
export function yearsOf(d: any): Years {
  if (!d || typeof d !== "object") return {};
  const out: Years = {};
  const edtf = typeof d.edtf === "string" ? d.edtf : undefined;
  if (edtf) {
    out.edtf = edtf;
    const m = /^(-?)(\d{1,4})/.exec(edtf.replace(/^\.\.\/?/, ""));
    if (m) out.ce = (m[1] ? -1 : 1) * Number(m[2]);
  }
  const h = typeof d.hijri === "string" ? /^(\d{1,4})/.exec(d.hijri) : null;
  if (h && Number(h[1]) > 0) out.ah = Number(h[1]);
  else if (out.ce !== undefined && out.ce >= 622) {
    const cal = d.calendar === "gregorian" || (d.calendar !== "julian" && out.ce >= 1583) ? "gregorian" : "julian";
    const y = civilToHijri(cal, { y: out.ce, m: 7, d: 1 }).date.y;
    if (y > 0) { out.ah = y; out.ahDerived = true; }
  }
  return out;
}
/** 150 AH is in the 2nd century; 200 AH is too. */
export const centuryAh = (ah: number | undefined) => (ah && ah > 0 ? Math.ceil(ah / 100) : undefined);

/** Which of a record's date fields open and close its span, by class (the same choice as entitySpan in build-graph.ts). */
function spanFields(n: Node): [any, any] {
  const d = n.data;
  switch (n.class) {
    case "person": return [d.born ?? d.floruit, d.died];
    case "event": return [d.date?.start, d.date?.end ?? d.date?.start];
    case "period": case "polity": return [d.start, d.end];
    case "group": return [d.founded, d.dissolved];
    case "place": return [d.founded, undefined];
    case "building": return [d.built, undefined];
    case "object": return [d.made, undefined];
    case "work": return [d.composed, undefined];
    case "quote": return [d.delivery?.date, undefined];
    case "award": return [d.since, d.until];
    default: return [undefined, undefined];
  }
}

function kindLabels(n: Node): string[] {
  const kind = String(n.data.kind ?? "");
  const out: string[] = [];
  if (n.stub) out.push("Stub");
  if (n.class === "group" && (kind === "sect" || kind === "denomination")) out.push("Sect");
  if (n.class === "group" && kind === "madhhab") out.push("Madhhab");
  if (n.class === "work" && kind === "fatwa") out.push("Fatwa");
  if (n.class === "work" && (n.data.genre === "lexicon" || n.tags.includes("maajim-browser"))) out.push("Lexicon");
  if (n.class === "concept" && kind === "divine-name") out.push("DivineName");
  if (n.class === "concept" && kind === "term") out.push("Term");
  if (n.class === "period") out.push("Era");
  return out;
}

function put(props: Props, key: string, v: unknown): void {
  if (v === undefined || v === null || v === "") return;
  if (Array.isArray(v)) { if (v.length) props[key] = v as string[]; return; }
  if (typeof v === "number" && !Number.isFinite(v)) return;
  props[key] = v as Prim;
}

function nodeProps(n: Node, degree: number, schools: string[]): Props {
  const p: Props = {};
  put(p, "id", n.id); put(p, "class", n.class); put(p, "slug", n.slug);
  put(p, "kind", flat(n.class === "screen" ? n.data.format ?? n.data.kind : n.data.kind));
  put(p, "stub", n.stub);
  for (const l of GRAPH_LANGS) { put(p, `label_${l}`, flat((n.label as any)?.[l])); put(p, `summary_${l}`, flat((n.summary as any)?.[l])); }
  put(p, "wings", strings(n.wings)); put(p, "regions", strings(n.regions)); put(p, "periods", strings(n.periods));
  put(p, "themes", strings(n.themes)); put(p, "tags", strings(n.tags));
  put(p, "sources", strings(n.data.sources));
  put(p, "review", flat(n.data.status?.review));
  put(p, "importance", flat(n.data.importance));
  put(p, "wikidata", flat(n.data.external_ids?.wikidata));
  put(p, "degree", degree);
  if (Array.isArray(n.coordinates) && n.coordinates.length === 2 && n.coordinates.every((x) => typeof x === "number")) { put(p, "lat", n.coordinates[0]); put(p, "lon", n.coordinates[1]); }

  const [a, b] = spanFields(n);
  const start = yearsOf(a), end = yearsOf(b);
  put(p, "start_year_ce", start.ce); put(p, "start_year_ah", start.ah); put(p, "start_edtf", start.edtf);
  put(p, "end_year_ce", end.ce); put(p, "end_year_ah", end.ah); put(p, "end_edtf", end.edtf);
  if (start.ahDerived || end.ahDerived) put(p, "ah_derived", true);
  // A person is placed in the century of the death (the tabaqat convention); everything else where it begins.
  put(p, "century_ah", centuryAh(n.class === "person" ? end.ah ?? start.ah : start.ah ?? end.ah));

  if (n.class === "person") {
    const born = yearsOf(n.data.born), died = yearsOf(n.data.died);
    put(p, "birth_year_ce", born.ce); put(p, "birth_year_ah", born.ah);
    put(p, "death_year_ce", died.ce); put(p, "death_year_ah", died.ah);
    put(p, "gender", flat(n.data.gender));
    put(p, "traditions", strings(n.data.traditions));
    put(p, "occupations", strings(n.data.occupations));
    put(p, "roles", strings(n.data.roles));
    put(p, "madhhab", schools);
  }
  if (n.class === "source") {
    put(p, "title", flat(n.data.title)); put(p, "author", cslNames(n.data.author)); put(p, "issued_year", cslYear(n.data.issued));
    put(p, "publisher", flat(n.data.publisher)); put(p, "url", flat(n.data.URL)); put(p, "source_type", flat(n.data.type));
    put(p, "language", flat(n.data.language)); put(p, "edition", flat(n.data.edition)); put(p, "isbn", flat(n.data.ISBN)); put(p, "doi", flat(n.data.DOI));
    put(p, "reliability_note", flat(n.data.reliability_note));
  }
  if (n.class === "work") { put(p, "genre", flat(n.data.genre)); put(p, "language", flat(n.data.language)); }
  return p;
}

function relProps(e: Edge): Props {
  const p: Props = {};
  put(p, "sources", strings(e.sources));
  put(p, "role", flat(e.role)); put(p, "note", flat(e.note)); put(p, "via", flat(e.via));
  put(p, "confidence", flat(e.confidence)); put(p, "perspective", flat(e.perspective));
  if (e.derived) put(p, "derived", true);
  const s = yearsOf(e.start), t = yearsOf(e.end);
  put(p, "start_year_ce", s.ce); put(p, "start_edtf", s.edtf); put(p, "end_year_ce", t.ce); put(p, "end_edtf", t.edtf);
  // `verified`: the relation carries its own source. An edge without one rests on the record's sources as a whole.
  put(p, "verified", strings(e.sources).length > 0);
  return p;
}

/** The compiled graph as Neo4j rows, in a stable order (the same commit always gives the same rows and hashes). */
export function project(c: Pick<Compiled, "nodes" | "edges" | "commit" | "generated">): Projection {
  const byId = new Map(c.nodes.map((n) => [n.id, n]));
  const forward = c.edges.filter((e) => !e.inverse && byId.has(e.from) && byId.has(e.to));

  const schools = new Map<string, string[]>();
  for (const e of forward) {
    if (e.type === "member_of" && byId.get(e.to)?.data.kind === "madhhab") schools.set(e.from, [...(schools.get(e.from) ?? []), e.to]);
  }

  // Edges: one row per distinct (from, type, to, properties). `key` tells parallel edges apart (two honours of the
  // same award in different years) and is what the loader MERGEs on.
  const rels: NeoRel[] = [];
  const seen = new Set<string>();
  for (const e of forward) {
    const props = relProps(e);
    const type = relType(e.type);
    const key = `${e.to}|${sha(props).slice(0, 12)}`;
    const id = `${e.from}|${type}|${key}`;
    if (seen.has(id)) continue;
    seen.add(id);
    rels.push({ from: e.from, to: e.to, type, props: { ...props, key } });
  }
  rels.sort((a, b) => a.from.localeCompare(b.from) || a.type.localeCompare(b.type) || String(a.props.key).localeCompare(String(b.props.key)));
  // Degree: the relations written that touch a record, in either direction (each counted once).
  const degree = new Map<string, number>();
  for (const r of rels) { degree.set(r.from, (degree.get(r.from) ?? 0) + 1); degree.set(r.to, (degree.get(r.to) ?? 0) + 1); }

  // Perspectives: a record's positions on a contested matter, each a node of its own, with whoever is named as holding it.
  const perspectives: NeoPerspective[] = [];
  for (const n of c.nodes) {
    const list = Array.isArray(n.data.perspectives) ? n.data.perspectives : [];
    list.forEach((x: any, i: number) => {
      if (!x || typeof x !== "object") return;
      const pid = isStr(x.id) ? x.id : `p${i + 1}`;
      const props: Props = {};
      put(props, "id", `${n.id}#${pid}`); put(props, "of", n.id); put(props, "pid", pid); put(props, "position", i + 1);
      put(props, "tradition", flat(x.tradition)); put(props, "standing", flat(x.standing));
      for (const l of GRAPH_LANGS) { put(props, `stance_${l}`, flat(x.stance?.[l])); put(props, `summary_${l}`, flat(x.summary?.[l])); put(props, `label_${l}`, flat(x.label?.[l])); }
      put(props, "sources", strings(x.sources));
      perspectives.push({ id: `${n.id}#${pid}`, of: n.id, props, holders: [...new Set(strings(x.holders).filter((h) => byId.has(h)))].sort() });
    });
  }

  const relsFrom = new Map<string, NeoRel[]>();
  for (const r of rels) (relsFrom.get(r.from) ?? relsFrom.set(r.from, []).get(r.from)!).push(r);
  const perspOf = new Map<string, NeoPerspective[]>();
  for (const x of perspectives) (perspOf.get(x.of) ?? perspOf.set(x.of, []).get(x.of)!).push(x);

  const nodes: NeoNode[] = c.nodes.map((n) => {
    const labels = ["Entity", pascal(n.class), ...kindLabels(n)];
    const props = nodeProps(n, degree.get(n.id) ?? 0, [...new Set(schools.get(n.id) ?? [])].sort());
    const hash = sha([PROJECTION_VERSION, labels, Object.entries(props).sort(([a], [b]) => a.localeCompare(b))]);
    const outHash = sha([PROJECTION_VERSION, (relsFrom.get(n.id) ?? []).map((r) => [r.type, r.to, r.props]), (perspOf.get(n.id) ?? []).map((x) => [x.props, x.holders])]);
    return { id: n.id, labels, props, hash, outHash };
  }).sort((a, b) => a.id.localeCompare(b.id));

  return { commit: c.commit ?? null, generated: c.generated, nodes, rels, perspectives };
}

// ---------- a projection on disk ----------

/**
 * A projection as NDJSON: a head line, then one row per line. Compiling the repository takes minutes; a file lets one
 * compile feed more than one instance (UAT, then production, from the same commit) and is never one giant string.
 */
export function* projectionLines(p: Projection): Generator<string> {
  yield JSON.stringify({ t: "head", version: PROJECTION_VERSION, commit: p.commit, generated: p.generated, nodes: p.nodes.length, rels: p.rels.length, perspectives: p.perspectives.length });
  for (const n of p.nodes) yield JSON.stringify({ t: "n", ...n });
  for (const r of p.rels) yield JSON.stringify({ t: "r", ...r });
  for (const x of p.perspectives) yield JSON.stringify({ t: "p", ...x });
}

/** Reads what projectionLines wrote. Refuses a file from another projection version or one that is cut short. */
export function projectionFromLines(lines: Iterable<string>): Projection {
  let head: any = null;
  const out: Projection = { commit: null, generated: "", nodes: [], rels: [], perspectives: [] };
  for (const line of lines) {
    if (!line) continue;
    const { t, ...row } = JSON.parse(line);
    if (t === "head") { head = row; out.commit = row.commit ?? null; out.generated = row.generated ?? ""; }
    else if (t === "n") out.nodes.push(row as NeoNode);
    else if (t === "r") out.rels.push(row as NeoRel);
    else if (t === "p") out.perspectives.push(row as NeoPerspective);
  }
  if (!head) throw new Error("projection file: no head line");
  if (head.version !== PROJECTION_VERSION) throw new Error(`projection file: written by projection version ${head.version}, this is version ${PROJECTION_VERSION}`);
  if (head.nodes !== out.nodes.length || head.rels !== out.rels.length || head.perspectives !== out.perspectives.length) throw new Error("projection file: fewer rows than its head line promises (the file is cut short)");
  return out;
}

// ---------- capacity ----------

/** Graph size limits by tier (https://neo4j.com/docs/aura/quotas-and-limits/, read 3 December 2026). */
export const TIERS: Record<string, { nodes: number; rels: number }> = {
  free: { nodes: 200_000, rels: 400_000 },
  professional: { nodes: Infinity, rels: Infinity },
  local: { nodes: Infinity, rels: Infinity },
};
/** The share of a limit at which the sync warns, and the ceiling a trimmed load stays under. */
export const WARN_AT = 0.9;
/** Bookkeeping nodes beside the graph: (:Meta {id:'sync'}), (:Meta {id:'vocabulary'}) and (:Heartbeat {id:'keepalive'}). */
export const BOOKKEEPING_NODES = 3;

export interface Capacity {
  tier: string;
  nodes: number; rels: number;
  limitNodes: number; limitRels: number;
  nodeShare: number; relShare: number;
  status: "ok" | "warn" | "over";
  byClass: Record<string, number>;
  byType: Record<string, number>;
  perspectives: number;
}

export function capacity(p: Projection, tier: string): Capacity {
  const limit = TIERS[tier];
  if (!limit) throw new Error(`capacity: unknown tier "${tier}" (known: ${Object.keys(TIERS).join(", ")})`);
  const byClass: Record<string, number> = {};
  for (const n of p.nodes) { const c = String(n.props.class); byClass[c] = (byClass[c] ?? 0) + 1; }
  const byType: Record<string, number> = {};
  for (const r of p.rels) byType[r.type] = (byType[r.type] ?? 0) + 1;
  const held = p.perspectives.reduce((s, x) => s + x.holders.length, 0);
  if (p.perspectives.length) byType.HAS_PERSPECTIVE = p.perspectives.length;
  if (held) byType.HAS_HOLDER = held;
  const nodes = p.nodes.length + p.perspectives.length + BOOKKEEPING_NODES;
  const rels = p.rels.length + p.perspectives.length + held;
  const nodeShare = nodes / limit.nodes, relShare = rels / limit.rels;
  const worst = Math.max(nodeShare, relShare);
  return {
    tier, nodes, rels, limitNodes: limit.nodes, limitRels: limit.rels, nodeShare, relShare,
    status: worst > 1 ? "over" : worst >= WARN_AT ? "warn" : "ok",
    byClass: Object.fromEntries(Object.entries(byClass).sort(([, a], [, b]) => b - a)),
    byType: Object.fromEntries(Object.entries(byType).sort(([, a], [, b]) => b - a)),
    perspectives: p.perspectives.length,
  };
}

/**
 * The order classes are kept in when a tier cannot hold the whole graph: the people, works, schools, ideas and
 * places a lineage or a connection runs through come first; verse and hadith passages and the bibliographic source
 * records, which are two thirds of the nodes and the ends of most `mentions` edges, come last.
 */
export const CLASS_PRIORITY = [
  "person", "work", "quote", "group", "concept", "period", "place", "polity", "event", "practice", "language", "journey", "invention",
  "building", "object", "question", "exhibit", "job", "award", "sport", "course", "figure", "screen", "listing", "dataset", "media", "source", "passage",
];
/** Relationship types given up first when the relationship limit is the one that binds. */
export const LOW_PRIORITY_TYPES = ["MENTIONS", "ABOUT", "RELATED_TO"];

/**
 * The priority subgraph that fits under `ceiling` of a tier's limits. Nodes are kept by class priority, then by how
 * connected they are; relationships whose two ends are both kept stay, the low-priority types going first if the
 * relationship limit still binds. A graph that already fits comes back unchanged (`dropped` all zero).
 */
export function trimToTier(p: Projection, tier: string, ceiling = WARN_AT): { projection: Projection; dropped: { nodes: number; rels: number; perspectives: number } } {
  const limit = TIERS[tier];
  if (!limit) throw new Error(`trimToTier: unknown tier "${tier}"`);
  const maxNodes = Math.floor(limit.nodes * ceiling), maxRels = Math.floor(limit.rels * ceiling);
  const before = capacity(p, tier);
  if (before.nodes <= maxNodes && before.rels <= maxRels) return { projection: p, dropped: { nodes: 0, rels: 0, perspectives: 0 } };

  const rank = (cls: string) => { const i = CLASS_PRIORITY.indexOf(cls); return i < 0 ? CLASS_PRIORITY.length : i; };
  const ordered = [...p.nodes].sort((a, b) => rank(String(a.props.class)) - rank(String(b.props.class)) || Number(b.props.degree ?? 0) - Number(a.props.degree ?? 0) || a.id.localeCompare(b.id));
  let perspectives = p.perspectives;
  let room = maxNodes - BOOKKEEPING_NODES - perspectives.length;
  if (room < 0) { perspectives = []; room = maxNodes - BOOKKEEPING_NODES; }
  const kept = new Set(ordered.slice(0, Math.max(0, room)).map((n) => n.id));
  perspectives = perspectives.filter((x) => kept.has(x.of)).map((x) => ({ ...x, holders: x.holders.filter((h) => kept.has(h)) }));

  let rels = p.rels.filter((r) => kept.has(r.from) && kept.has(r.to));
  const structural = perspectives.length + perspectives.reduce((s, x) => s + x.holders.length, 0);
  for (const type of LOW_PRIORITY_TYPES) {
    if (rels.length + structural <= maxRels) break;
    rels = rels.filter((r) => r.type !== type);
  }
  if (rels.length + structural > maxRels) rels = rels.slice(0, Math.max(0, maxRels - structural));

  // A kept node's edges changed if any of them was dropped, so its outgoing hash is made again from what is loaded.
  const relsFrom = new Map<string, NeoRel[]>();
  for (const r of rels) (relsFrom.get(r.from) ?? relsFrom.set(r.from, []).get(r.from)!).push(r);
  const perspOf = new Map<string, NeoPerspective[]>();
  for (const x of perspectives) (perspOf.get(x.of) ?? perspOf.set(x.of, []).get(x.of)!).push(x);
  const nodes = p.nodes.filter((n) => kept.has(n.id)).map((n) => ({
    ...n,
    outHash: sha([PROJECTION_VERSION, (relsFrom.get(n.id) ?? []).map((r) => [r.type, r.to, r.props]), (perspOf.get(n.id) ?? []).map((x) => [x.props, x.holders])]),
  }));
  return {
    projection: { ...p, nodes, rels, perspectives },
    dropped: { nodes: p.nodes.length - nodes.length, rels: p.rels.length - rels.length, perspectives: p.perspectives.length - perspectives.length },
  };
}

const pct = (x: number) => (Number.isFinite(x) ? `${(x * 100).toFixed(1)}%` : "n/a");
const num = (x: number) => (Number.isFinite(x) ? x.toLocaleString("en-US") : "no limit");

/** The capacity report as Markdown: what the sync prints, and what it writes to the workflow summary. */
export function capacityReport(c: Capacity, dropped?: { nodes: number; rels: number; perspectives: number }): string {
  const lines: string[] = [];
  if (c.status !== "ok") {
    lines.push(
      "> [!CAUTION]",
      `> **Neo4j capacity alert (${c.tier} tier): ${c.status === "over" ? "the graph no longer fits" : "the graph has passed 90% of a limit"}.**`,
      `> Nodes ${num(c.nodes)} of ${num(c.limitNodes)} (${pct(c.nodeShare)}); relationships ${num(c.rels)} of ${num(c.limitRels)} (${pct(c.relShare)}).`,
      "> To carry the whole graph, upgrade the instance to AuraDB Professional (1 GB or 2 GB, $0.09 per GB-hour, about $66 a month for 1 GB):",
      "> Aura console, the instance's menu (…), Upgrade; then set this environment's `NEO4J_TIER` variable to `professional` and run a `full_reconcile` sync.",
      "",
    );
  }
  lines.push(
    `| Neo4j projection | Count | ${c.tier} limit | Used |`, "|---|---|---|---|",
    `| Nodes | ${num(c.nodes)} | ${num(c.limitNodes)} | ${pct(c.nodeShare)} |`,
    `| Relationships | ${num(c.rels)} | ${num(c.limitRels)} | ${pct(c.relShare)} |`, "",
  );
  if (dropped && (dropped.nodes || dropped.rels || dropped.perspectives)) {
    lines.push(`**Loaded a priority subgraph:** ${num(dropped.nodes)} nodes, ${num(dropped.rels)} relationships and ${num(dropped.perspectives)} perspectives were left out to stay under ${pct(WARN_AT)} of the tier.`, "");
  }
  lines.push(`Nodes by class: ${Object.entries(c.byClass).map(([k, v]) => `${k} ${num(v)}`).join(", ")}${c.perspectives ? `, perspective ${num(c.perspectives)}` : ""}.`, "");
  const types = Object.entries(c.byType);
  lines.push(`Relationships by type (${types.length}): ${types.slice(0, 20).map(([k, v]) => `${k} ${num(v)}`).join(", ")}${types.length > 20 ? `, and ${types.length - 20} more` : ""}.`);
  return lines.join("\n");
}
