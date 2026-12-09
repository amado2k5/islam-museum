// The museum's graph, compiled the way the museum compiles it. This file follows scripts/build-graph.ts and
// scripts/lib.ts (resolvePredicate) rule for rule, so that an edge exists here exactly when it exists in the
// museum's own compiled graph: a relation is resolved against schema/predicates.yaml by its name and the classes at
// both ends, a relation written with the inverse name is turned round, a former id (an alias) stands for the record
// that owns it, the first edge written for a pair wins its details, and the invention edges are derived from the
// structured fields exactly as the museum derives them. Pure functions over plain data: they run in Node and in tests.
//
// Two of the museum's derived families are left out on purpose and by policy, not by accident: quote edges (a quote
// is attributed text, and DIVE places no text of that kind in the ocean) and award edges (the Modern Islam Browser's).
import type { Edge, Entity, Predicate, RawRelation, Stub } from "./types";

export interface ResolvedPredicate {
  canonical: string;
  reversed: boolean;
  pred: Predicate;
}

/** scripts/lib.ts resolvePredicate, unchanged in behaviour. */
export function resolvePredicate(preds: Record<string, Predicate>, name: string, fromClass: string, toClass: string): ResolvedPredicate | undefined {
  const candidates: ResolvedPredicate[] = [];
  for (const [canonical, pred] of Object.entries(preds)) {
    if (canonical === name) candidates.push({ canonical, reversed: false, pred });
    else if (pred.inverse === name && pred.inverse !== canonical) candidates.push({ canonical, reversed: true, pred });
  }
  const includes = (classes: string[], cls: string) => classes.includes("*") || classes.includes(cls);
  const matches = (c: ResolvedPredicate) => (c.reversed ? includes(c.pred.range, fromClass) && includes(c.pred.domain, toClass) : includes(c.pred.domain, fromClass) && includes(c.pred.range, toClass));
  const matching = candidates.filter(matches);
  if (matching.length === 1) return matching[0];
  if (matching.length > 1 || candidates.length > 1) return undefined;
  return candidates[0];
}

const INVENTION_ROLE: Record<string, string> = { inventor: "invented", "co-inventor": "invented", improver: "improved", describer: "described", transmitter: "transmitted", translator: "transmitted", disputed: "invented" };

const edtfOf = (d: unknown): string | undefined => {
  if (typeof d === "string") return d;
  if (d && typeof d === "object") {
    const o = d as { edtf?: unknown; hijri?: unknown };
    if (typeof o.edtf === "string") return o.edtf;
    if (typeof o.hijri === "string") return `${o.hijri} AH`;
  }
  return undefined;
};
const list = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const strs = (v: unknown): string[] | undefined => {
  const out = list<unknown>(v).filter((x): x is string => typeof x === "string");
  return out.length ? out : undefined;
};

function meta(r: Omit<Partial<RawRelation>, "sources"> & { sources?: unknown }): Partial<Edge> {
  const m: Partial<Edge> = {};
  const s = strs(r.sources);
  if (s) m.sources = s;
  if (typeof r.note === "string" && r.note) m.note = r.note;
  if (typeof r.role === "string" && r.role) m.role = r.role;
  if (r.confidence === "high" || r.confidence === "medium" || r.confidence === "low") m.confidence = r.confidence;
  const start = edtfOf(r.start);
  if (start) m.start = start;
  const end = edtfOf(r.end);
  if (end) m.end = end;
  if (typeof r.via === "string" && r.via) m.via = r.via;
  return m;
}

export interface CompiledGraph {
  /** every record and every wanted stub, by id */
  nodes: Map<string, { entity?: Entity; stub?: Stub; class: string }>;
  /** forward edges, in the order the museum's build would add them */
  edges: Edge[];
  /** a former id → the record that owns it */
  aliasOwner: Map<string, string>;
  /** relations the museum's build also drops, counted by reason */
  dropped: Record<string, number>;
}

/**
 * Compile records and stubs into forward edges. `entities` must be in the museum's order (class by class in the
 * order of scripts/lib.ts CLASSES, files sorted by name) for "the first edge wins" to choose the same edge.
 */
export function compileGraph(entities: Entity[], stubs: Stub[], predicates: Record<string, Predicate>): CompiledGraph {
  const nodes: CompiledGraph["nodes"] = new Map();
  for (const e of entities) nodes.set(e.id, { entity: e, class: e.class });
  const aliasOwner = new Map<string, string>();
  for (const e of entities) for (const a of e.aliases ?? []) if (typeof a === "string" && !nodes.has(a)) aliasOwner.set(a, e.id);
  for (const s of stubs) if (s.id && !nodes.has(s.id) && !aliasOwner.has(s.id)) nodes.set(s.id, { stub: s, class: s.id.split("/")[0]! });
  const canon = (id: string) => aliasOwner.get(id) ?? id;

  const dropped: Record<string, number> = {};
  const drop = (why: string) => void (dropped[why] = (dropped[why] ?? 0) + 1);
  const edges = new Map<string, Edge>();
  const add = (e: Edge) => {
    const k = `${e.from}|${e.to}|${e.type}`;
    if (!edges.has(k)) edges.set(k, e);
  };

  for (const e of entities) {
    for (const r of list<RawRelation>(e.relations)) {
      if (!r || typeof r !== "object") continue;
      const target = canon(String(r.target ?? ""));
      const rp = resolvePredicate(predicates, String(r.type), e.class, target.split("/")[0] ?? "");
      if (!rp) { drop("unresolved-predicate"); continue; }
      if (!nodes.has(target)) { drop("unknown-target"); continue; }
      if (target === e.id) { drop("self"); continue; }
      if (rp.pred.derived) { drop("derived-written-by-hand"); continue; }
      const [from, to] = rp.reversed ? [target, e.id] : [e.id, target];
      add({ from, to, type: rp.canonical, ...meta(r) });
    }
  }

  // Invention edges, as scripts/build-graph.ts deriveInventionEdges makes them. Sources of a repeated edge are joined.
  const derived = new Map<string, Edge>();
  const addDerived = (from: string, to: string, type: string, m: Partial<Edge>) => {
    if (!predicates[type] || !nodes.has(from) || !nodes.has(to)) return;
    const k = `${from}|${to}|${type}`;
    const prev = derived.get(k);
    if (!prev) derived.set(k, { from, to, type, derived: true, ...m });
    else {
      const sources = [...new Set([...(prev.sources ?? []), ...(m.sources ?? [])])].sort();
      derived.set(k, sources.length ? { ...prev, sources } : prev);
    }
  };
  interface Tie { invention?: string; person?: string; place?: string; role?: string; relation?: string; note?: string; sources?: unknown; start?: unknown; end?: unknown; via?: string }
  for (const e of entities) {
    if (e.class === "invention") {
      for (const m of list<Tie>(e.makers)) {
        const type = INVENTION_ROLE[String(m.role)];
        if (type && m.person) addDerived(m.person, e.id, type, meta({ ...m, role: m.role }));
      }
      for (const it of list<Tie>(e.precursors)) if (it?.invention) addDerived(e.id, it.invention, "built_on", meta({ note: it.note, sources: it.sources as string[] }));
      for (const it of list<Tie>(e.dependents)) if (it?.invention) addDerived(it.invention, e.id, "built_on", meta({ note: it.note, sources: it.sources as string[] }));
      for (const it of list<Tie>(e.spread)) if (it?.place) addDerived(e.id, it.place, "spread_to", meta({ start: it.start, via: it.via, note: it.note, sources: it.sources as string[] }));
      for (const w of list<string>(e.described_in)) if (typeof w === "string") addDerived(w, e.id, "described", meta({ sources: e.sources }));
      for (const o of list<string>(e.examples)) if (typeof o === "string") addDerived(o, e.id, "example_of", meta({ sources: e.sources }));
    }
    for (const tie of list<Tie>(e.inventions)) {
      if (!tie?.invention) continue;
      if (e.class === "person") {
        const type = INVENTION_ROLE[String(tie.role)];
        if (type) addDerived(e.id, tie.invention, type, meta({ start: tie.start, end: tie.end, role: tie.role, note: tie.note, sources: tie.sources as string[] }));
      }
      if (e.class === "object" && tie.relation === "example-of") addDerived(e.id, tie.invention, "example_of", meta({ role: tie.relation, sources: tie.sources as string[] }));
      if (e.class === "work" && ["describes", "first-describes", "patent-of"].includes(String(tie.relation))) addDerived(e.id, tie.invention, "described", meta({ role: tie.relation, sources: tie.sources as string[] }));
      if (e.class === "place" && tie.relation === "spread-to") addDerived(tie.invention, e.id, "spread_to", meta({ start: tie.start, sources: tie.sources as string[] }));
    }
  }
  for (const e of derived.values()) add(e);
  return { nodes, edges: [...edges.values()], aliasOwner, dropped };
}

/** Both directions of every edge, by record: [edge, read from the other end?]. */
export function adjacency(edges: Edge[]): Map<string, [Edge, boolean][]> {
  const adj = new Map<string, [Edge, boolean][]>();
  const push = (id: string, e: Edge, inv: boolean) => {
    const a = adj.get(id);
    if (a) a.push([e, inv]);
    else adj.set(id, [[e, inv]]);
  };
  for (const e of edges) {
    push(e.from, e, false);
    // a symmetric edge between two records is one fact: it is listed once at each end
    push(e.to, e, true);
  }
  return adj;
}
