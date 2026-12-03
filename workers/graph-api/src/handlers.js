// The questions the graph API answers, and its health report. Each handler takes plain input (the query
// string of a GET, or the arguments of an MCP tool call), checks it (params.js), runs fixed statements (cypher.js)
// and shapes the rows (shape.js). The HTTP side and the MCP side call the same functions, so a person, a program and
// an agent get the same facts with the same citations.
import * as P from "./params.js";
import * as Q from "./cypher.js";
import { LICENSE, histogram, predicateLabel, queryHash, readQueryHash, shapeEdge, shapeNode, shapeSource, sourceIds, steps, uniqueEdges } from "./shape.js";

/** Graph size limits by tier (https://neo4j.com/docs/aura/quotas-and-limits/). */
export const TIERS = { free: { nodes: 200_000, relationships: 400_000 }, professional: null, local: null };

/** @typedef {{db: {run: Function}, vocab: any, rev: {rev?: string, commit?: string, synced_at?: string}}} Ctx */

const allTypes = (vocab) => Object.keys(vocab.predicates).map((p) => p.toUpperCase());
const envelope = (endpoint, lang, query, ctx, body) => ({
  api: "islam.museum graph", version: 1, endpoint, lang, dir: P.RTL.includes(lang) ? "rtl" : "ltr",
  query, queryHash: queryHash(endpoint, query),
  graph: { commit: ctx.rev.commit ?? null, synced_at: ctx.rev.synced_at ?? null },
  ...body,
  license: LICENSE,
});

/** The bibliographic record of every source an answer cites, keyed by source id. */
async function citations(ctx, nodes, edges, lang, extra = []) {
  const ids = [...new Set([...extra, ...sourceIds(nodes, edges)])].slice(0, 400);
  if (!ids.length) return {};
  const rows = await ctx.db.run(Q.SOURCES, { ids, lang });
  const out = {};
  for (const r of rows) out[r.source.id] = shapeSource(r.source);
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * `detail=compact` leaves the summaries and the citation records out of an answer (the ids stay): a canvas of 300
 * records needs names and dates, and reads the rest when a record is opened. The default, `full`, is the whole
 * cited answer in one round trip.
 */
function detailOf(input) { return P.oneOf(input.detail, "detail", ["full", "compact"], "full"); }
const slim = (nodes) => nodes.map(({ summary, summary_lang, ...n }) => n);

/** How a limit is shared among the rings: the nearer ring first, with room kept for the farther ones. */
export function ringCaps(depth, limit) {
  const share = { 1: [1], 2: [0.4, 0.6], 3: [0.3, 0.35, 0.35], 4: [0.25, 0.25, 0.25, 0.25] }[depth];
  const caps = share.map((s) => Math.max(1, Math.round(limit * s)));
  caps[caps.length - 1] = Math.max(1, limit - caps.slice(0, -1).reduce((a, b) => a + b, 0));
  return caps;
}

async function rings(ctx, { id, lang, depth, maxRings, types, classes, minAh, maxAh, undated, limit }) {
  const caps = ringCaps(depth, limit);
  const params = { id, lang, depth, types, classes, crowd: Q.CROWD, weak: Q.WEAK, minAh, maxAh, undated };
  for (let i = 0; i < maxRings; i += 1) params[`cap${i + 1}`] = caps[i] ?? 1;
  const rows = await ctx.db.run(Q.neighbourhood(maxRings), params);
  if (!rows.length) throw new P.NotFound(`No record "${id}" in the graph.`);
  const row = rows[0];
  const nodes = [shapeNode(row.centre, lang, { hop: 0 })];
  row.rings.forEach((ring, i) => { for (const n of ring) nodes.push(shapeNode(n, lang, { hop: i + 1 })); });
  const edges = uniqueEdges(row.edges).map((e) => shapeEdge(e, ctx.vocab, lang));
  const truncated = row.rings.some((ring, i) => i < depth && ring.length >= caps[i]);
  return { nodes, edges, truncated };
}

/** GET /v1/graph/neighborhood */
export async function neighborhood(input, ctx) {
  const lang = P.lang(input.lang);
  const id = P.entityId(input.slug ?? input.id, "slug");
  const depth = P.int(input.depth, "depth", 1, 3, 2);
  const limit = P.int(input.limit, "limit", 10, 300, 120);
  const minAh = P.int(input.minYearAH, "minYearAH", 1, 1600, null);
  const maxAh = P.int(input.maxYearAH, "maxYearAH", 1, 1600, null);
  if (minAh !== null && maxAh !== null && minAh > maxAh) throw new P.BadRequest('"minYearAH" must not be after "maxYearAH".', "minYearAH");
  const undated = P.bool(input.includeUndated, "includeUndated", false);
  const relNames = P.list(input.relTypes, "relTypes"), classNames = P.list(input.nodeTypes, "nodeTypes");
  const types = P.relationTypes(relNames, ctx.vocab) ?? allTypes(ctx.vocab);
  const classes = P.classes(classNames, ctx.vocab) ?? Object.keys(ctx.vocab.classes);
  const detail = detailOf(input);
  const query = { slug: id, depth, limit, relTypes: relNames.length ? relNames.join(",") : null, nodeTypes: classNames.length ? classNames.join(",") : null, minYearAH: minAh, maxYearAH: maxAh, includeUndated: undated || null, detail: detail === "full" ? null : detail, lang };
  const g = await rings(ctx, { id, lang, depth, maxRings: 3, types, classes, minAh, maxAh, undated, limit });
  return envelope("neighborhood", lang, query, ctx, {
    centre: id, counts: { nodes: g.nodes.length, edges: g.edges.length }, truncated: g.truncated,
    nodes: detail === "compact" ? slim(g.nodes) : g.nodes, edges: g.edges, histogram: histogram(g.nodes),
    ...(detail === "compact" ? {} : { citations: await citations(ctx, g.nodes, g.edges, lang) }),
  });
}

/** GET /v1/graph/path */
export async function path(input, ctx) {
  const lang = P.lang(input.lang);
  const from = P.entityId(input.from, "from"), to = P.entityId(input.to, "to");
  if (from === to) throw new P.BadRequest('"from" and "to" are the same record.', "to");
  const maxHops = P.int(input.maxHops, "maxHops", 1, 6, 5);
  const mode = P.oneOf(input.mode, "mode", ["shortest", "all_shortest", "scholarly_chain"], "shortest");
  const verifiedOnly = P.bool(input.excludeUnverified, "excludeUnverified", false);
  const relNames = P.list(input.relTypes, "relTypes");
  const asked = P.relationTypes(relNames, ctx.vocab);
  const scholarly = P.SCHOLARLY.filter((p) => ctx.vocab.predicates[p]).map((p) => p.toUpperCase());
  let relTypes = mode === "scholarly_chain" ? (asked ? asked.filter((t) => scholarly.includes(t)) : scholarly) : asked ?? allTypes(ctx.vocab);
  if (!relTypes.length) throw new P.BadRequest('"relTypes" leaves no relation a scholarly chain can follow.', "relTypes");
  relTypes = [...relTypes].sort();
  const query = { from, to, maxHops, mode, excludeUnverified: verifiedOnly || null, relTypes: relNames.length ? relNames.join(",") : null, lang };

  const found = await ctx.db.run(Q.EXISTS, { ids: [from, to] });
  for (const r of found) if (!r.found) throw new P.NotFound(`No record "${r.id}" in the graph.`);

  // Two records are first joined through relations that tie them together (teacher, author, place, kin). Only when
  // there is no such road within the hop limit does the search fall back to "a work that speaks of both", and the
  // answer says which kind of connection it found.
  const params = { from, to, lang, verifiedOnly, chronological: mode === "scholarly_chain", limit: mode === "shortest" ? 1 : mode === "all_shortest" ? 10 : 5 };
  const strong = relTypes.filter((t) => !Q.WEAK.includes(t));
  const tiered = !asked && mode !== "scholarly_chain" && strong.length > 0 && strong.length < relTypes.length;
  let strength = tiered ? "direct" : null;
  let rows = await ctx.db.run(Q.path({ relTypes: tiered ? strong : relTypes, maxHops, all: mode !== "shortest" }), params);
  if (tiered && !rows.length) {
    strength = "mention";
    rows = await ctx.db.run(Q.path({ relTypes, maxHops, all: mode !== "shortest" }), params);
  }
  const byId = new Map();
  const rawEdges = [];
  const paths = rows.map((row) => {
    for (const n of row.nodes) if (!byId.has(n.id)) byId.set(n.id, shapeNode(n, lang));
    rawEdges.push(...row.edges);
    const ids = row.nodes.map((n) => n.id);
    return { hops: row.hops, nodes: ids, steps: steps(ids, row.edges, ctx.vocab, lang) };
  });
  const nodes = [...byId.values()];
  const edges = uniqueEdges(rawEdges).map((e) => shapeEdge(e, ctx.vocab, lang));
  return envelope("path", lang, query, ctx, {
    found: paths.length > 0,
    ...(paths.length && strength ? { strength, strength_note: strength === "direct" ? "Every step is a relation that ties two records together." : "No direct road within the hop limit: at least one step is a work or passage that mentions, or is about, both ends." } : {}),
    ...(paths.length ? {} : { note: `No connection of at most ${maxHops} hops under these conditions. Try more hops, mode=shortest, or without excludeUnverified.` }),
    paths, counts: { paths: paths.length, nodes: nodes.length, edges: edges.length },
    nodes, edges, citations: await citations(ctx, nodes, edges, lang),
  });
}

/** GET /v1/graph/lexicon-bridge */
export async function lexiconBridge(input, ctx) {
  const lang = P.lang(input.lang);
  const depth = P.int(input.depth, "depth", 1, 4, 2);
  const limit = P.int(input.limit, "limit", 10, 300, 120);
  if (!input.termSlug && !input.root) throw new P.BadRequest('Give "termSlug" (a concept record, for example concept/ijma) or "root" (letters to look for in record names).', "termSlug");
  let id, matches = [], method;
  if (input.termSlug) {
    id = P.entityId(input.termSlug, "termSlug", "concept");
    method = "termSlug names the record.";
  } else {
    const text = P.searchText(input.root, "root");
    const q = text.split(" ").map((t) => `(${t} OR ${t}*)`).join(" AND ");
    const rows = await ctx.db.run(Q.SEARCH, { q, classes: ["concept", "work"], lang, limit: 8 });
    if (!rows.length) throw new P.NotFound(`No concept or work is named with "${text}".`);
    matches = rows.map((r) => shapeNode(r.node, lang));
    id = matches[0].id;
    method = "root is matched against record names in the seven languages (whole words and words that begin with it). It is a name search, not a morphological analysis of the Arabic root; the museum has no per-root dictionary entries yet.";
  }
  const types = P.LEXICON.filter((p) => ctx.vocab.predicates[p]).map((p) => p.toUpperCase());
  const classes = ["work", "group", "person", "concept", "passage", "practice", "question"].filter((c) => ctx.vocab.classes[c]);
  const query = { termSlug: input.termSlug ? id : null, root: input.termSlug ? null : P.searchText(input.root, "root"), depth, limit, lang };
  const g = await rings(ctx, { id, lang, depth, maxRings: 4, types, classes, minAh: null, maxAh: null, undated: true, limit });
  const of = (cls) => g.nodes.filter((n) => n.class === cls && n.hop > 0).map((n) => n.id);
  return envelope("lexicon-bridge", lang, query, ctx, {
    term: id, method, matches: matches.map((m) => ({ id: m.id, label: m.label, class: m.class, kind: m.kind })),
    groups: { texts: of("work"), schools: of("group"), scholars: of("person"), concepts: of("concept"), passages: of("passage"), practices: of("practice"), questions: of("question") },
    counts: { nodes: g.nodes.length, edges: g.edges.length }, truncated: g.truncated,
    nodes: g.nodes, edges: g.edges, citations: await citations(ctx, g.nodes, g.edges, lang),
  });
}

/** GET /v1/graph/search — a record by its name, in any of the seven languages; how a caller finds the id the other endpoints take. */
export async function search(input, ctx) {
  const lang = P.lang(input.lang);
  const text = P.searchText(input.q ?? input.query, "q");
  const limit = P.int(input.limit, "limit", 1, 25, 10);
  const classNames = P.list(input.nodeTypes ?? input.classes, "nodeTypes");
  const classes = P.classes(classNames, ctx.vocab) ?? Object.keys(ctx.vocab.classes).filter((c) => !Q.CROWD.includes(c));
  const q = text.split(" ").map((t) => `(${t}^2 OR ${t}*)`).join(" AND ");
  const rows = await ctx.db.run(Q.SEARCH, { q, classes, lang, limit });
  const query = { q: text, limit, nodeTypes: classNames.length ? classNames.join(",") : null, lang };
  const results = rows.map((r) => {
    const { sources, summary, ...n } = shapeNode(r.node, lang);
    return { ...n, ...(summary ? { summary: summary.length > 240 ? summary.slice(0, 240).replace(/\s+\S*$/, "") + "…" : summary } : {}) };
  });
  return envelope("search", lang, query, ctx, { counts: { results: results.length }, results });
}

/**
 * A scholar's chain of teachers and students, level by level. `direction` says which way to read it: `teachers`
 * (those the scholar studied under, then theirs), `students` (those who studied under the scholar, then theirs) or
 * `both`. Built from the same student_of relations as the neighbourhood, each with its own sources.
 */
export async function lineage(input, ctx) {
  const lang = P.lang(input.lang);
  const id = P.entityId(input.scholar ?? input.slug, "scholar", "person");
  const depth = P.int(input.depth, "depth", 1, 3, 2);
  const limit = P.int(input.limit, "limit", 10, 300, 80);
  const direction = P.oneOf(input.direction, "direction", ["teachers", "students", "both"], "both");
  if (!ctx.vocab.predicates.student_of) throw new P.NotFound("The graph has no teacher-student relation.");
  const g = await rings(ctx, { id, lang, depth, maxRings: 3, types: ["STUDENT_OF"], classes: ["person"], minAh: null, maxAh: null, undated: true, limit });
  // student_of is stored (student)->(teacher): walking with the arrow climbs to teachers, against it descends to students.
  const walk = (up) => {
    const levels = []; let frontier = [id]; const seen = new Set([id]);
    for (let d = 0; d < depth && frontier.length; d += 1) {
      const next = [];
      for (const e of g.edges) {
        const [a, b] = up ? [e.from, e.to] : [e.to, e.from];
        if (frontier.includes(a) && !seen.has(b)) { seen.add(b); next.push(b); }
      }
      if (next.length) levels.push(next.sort());
      frontier = next;
    }
    return levels;
  };
  const teachers = direction === "students" ? [] : walk(true);
  const students = direction === "teachers" ? [] : walk(false);
  const keep = new Set([id, ...teachers.flat(), ...students.flat()]);
  const nodes = g.nodes.filter((n) => keep.has(n.id));
  const edges = g.edges.filter((e) => keep.has(e.from) && keep.has(e.to));
  const query = { scholar: id, depth, limit, direction, lang };
  return envelope("lineage", lang, query, ctx, {
    scholar: id, teachers, students, counts: { nodes: nodes.length, edges: edges.length }, truncated: g.truncated,
    note: "Each level lists record ids; `edges` holds the student_of relations between them with their sources. The graph records the teacher-student ties its sources state so far, so a chain here is a floor, not the whole of a scholar's teachers.",
    nodes, edges, citations: await citations(ctx, nodes, edges, lang),
  });
}

/** GET /v1/graph/viewpoints */
export async function viewpoints(input, ctx) {
  const lang = P.lang(input.lang);
  const raw = String(input.topicSlug ?? input.topic ?? "").trim().toLowerCase();
  if (!raw) throw new P.BadRequest('"topicSlug" is required: a record with a perspectives block, for example concept/adalat-al-sahaba.', "topicSlug");
  let id;
  if (raw.includes("/")) id = P.entityId(raw, "topicSlug");
  else {
    const slug = P.entityId(`x/${raw}`, "topicSlug").slice(2);
    const hits = (await ctx.db.run(Q.TOPIC_BY_SLUG, { slug })).map((r) => r.id);
    if (!hits.length) throw new P.NotFound(`No record with recorded perspectives has the slug "${slug}". Give the full id (class/slug).`);
    if (hits.length > 1) throw new P.BadRequest(`"topicSlug" is ambiguous: ${hits.join(", ")}. Give the full id.`, "topicSlug");
    id = hits[0];
  }
  const rows = await ctx.db.run(Q.VIEWPOINTS, { id, lang }, 15);
  if (!rows.length) throw new P.NotFound(`No record "${id}" in the graph.`);
  const topic = shapeNode(rows[0].topic, lang);
  const people = [];
  const cited = [];
  const perspectives = rows[0].perspectives.filter(Boolean).map((x) => {
    cited.push(...(x.sources ?? []));
    return {
      id: x.id, position: x.position, tradition: x.tradition ?? null, standing: x.standing ?? null,
      stance: x.stance ?? null, stance_lang: x.stance_lang ?? null, summary: x.summary ?? null, summary_lang: x.summary_lang ?? null,
      sources: x.sources ?? [],
      holders: (x.holders ?? []).map((h) => {
        const person = shapeNode(h.person, lang);
        people.push(person);
        return {
          person,
          schools: h.schools.map((g) => shapeNode(g, lang)),
          places: h.places.map((pl) => ({ relation: pl.relation, sources: pl.sources ?? [], place: shapeNode(pl.place, lang) })),
          works: h.works.map((w) => shapeNode(w, lang)),
          teachers: h.teachers.map((m) => shapeNode(m, lang)),
        };
      }).sort((a, b) => a.person.id.localeCompare(b.person.id)),
    };
  });
  const query = { topicSlug: id, lang };
  return envelope("viewpoints", lang, query, ctx, {
    topic,
    note: perspectives.length
      ? "Positions are listed in the order the record states them, each attributed and cited. The museum records them and gives no verdict."
      : "This record has no perspectives block.",
    counts: { perspectives: perspectives.length, holders: people.length },
    perspectives, citations: await citations(ctx, [topic, ...people], [], lang, cited),
  });
}

/** How many relations a backbone answer carries at most; past it the answer says it was cut. */
export const BACKBONE_EDGES = 20_000;

/**
 * GET /v1/graph/backbone — the records with the most relations to one another, and those relations: the graph at a
 * glance. Records come without summaries or sources (their pages and the other endpoints have those) and carry
 * `ties`, the number of relations that ranked them; relations are `from`, `to` and `type`, and `relations` names
 * each type once in the asked language. Relations that only say one record mentions another are left out unless
 * asked for: they are half the graph and would bury the rest.
 */
export async function backbone(input, ctx) {
  const lang = P.lang(input.lang);
  const limit = P.int(input.limit, "limit", 100, 3000, 1000);
  const mentions = P.bool(input.includeMentions, "includeMentions", false);
  const classNames = P.list(input.nodeTypes, "nodeTypes"), relNames = P.list(input.relTypes, "relTypes");
  const classes = (P.classes(classNames, ctx.vocab) ?? Object.keys(ctx.vocab.classes).filter((c) => !Q.CROWD.includes(c))).sort();
  const asked = P.relationTypes(relNames, ctx.vocab);
  const types = (asked ?? allTypes(ctx.vocab).filter((t) => mentions || !Q.WEAK.includes(t))).sort();
  if (!types.length) throw new P.BadRequest('"relTypes" leaves no relation to draw.', "relTypes");
  const query = { limit, nodeTypes: classNames.length ? classNames.join(",") : null, relTypes: relNames.length ? relNames.join(",") : null, includeMentions: mentions || null, lang };
  const [row] = await ctx.db.run(Q.BACKBONE, { classes, types, limit, lang }, 15);
  const nodes = (row?.nodes ?? []).map((n) => shapeNode(n, lang, { ties: Number(n.ties ?? 0) }));
  const kept = new Set(nodes.map((n) => n.id));
  const seen = new Set();
  const all = [];
  for (const e of row?.edges ?? []) {
    const k = `${e.from}|${e.type}|${e.to}`;
    if (e.from === e.to || !kept.has(e.to) || seen.has(k)) continue;
    seen.add(k);
    all.push({ from: e.from, to: e.to, type: e.type, ...(e.verified === true ? { verified: true } : {}) });
  }
  all.sort((a, b) => a.from.localeCompare(b.from) || a.type.localeCompare(b.type) || a.to.localeCompare(b.to));
  const edges = all.slice(0, BACKBONE_EDGES);
  const relations = {};
  for (const e of edges) relations[e.type] ??= predicateLabel(ctx.vocab, e.type, lang);
  return envelope("backbone", lang, query, ctx, {
    counts: { nodes: nodes.length, edges: edges.length }, truncated: all.length > edges.length,
    note: "The records of the asked classes with the most relations of the asked types to one another (`ties`), and those relations. It is a picture of what the museum has recorded most about, not a ranking of importance.",
    relations: Object.fromEntries(Object.entries(relations).sort(([a], [b]) => a.localeCompare(b))),
    nodes, edges, histogram: histogram(nodes),
  });
}

/**
 * GET /v1/graph/shape — what the graph is made of: the records of each class, the relations of each type from one
 * class to another, and the dated records by Hijri century. Three counts over the whole database, asked once per
 * sync and cached like every other answer.
 */
export async function shape(input, ctx) {
  const lang = P.lang(input.lang);
  const [classRows, relationRows, centuryRows] = await Promise.all([
    ctx.db.run(Q.SHAPE_CLASSES, {}, 15), ctx.db.run(Q.SHAPE_RELATIONS, {}, 15), ctx.db.run(Q.SHAPE_CENTURIES, {}, 15),
  ]);
  const className = (c) => ctx.vocab.classes[c]?.[lang] ?? ctx.vocab.classes[c]?.en ?? ctx.vocab.classes[c]?.ar ?? c;
  const classes = classRows.map((r) => ({ class: r.class, label: className(r.class), records: Number(r.records) - Number(r.stubs), stubs: Number(r.stubs) }));
  const relations = relationRows.map((r) => ({ from: r.from, type: r.type, label: predicateLabel(ctx.vocab, r.type, lang), to: r.to, count: Number(r.relations) }));
  const byType = new Map();
  for (const r of relations) byType.set(r.type, (byType.get(r.type) ?? 0) + r.count);
  const centuries = centuryRows.map((r) => ({ century_ah: Number(r.century_ah), class: r.class, records: Number(r.records) }));
  return envelope("shape", lang, { lang }, ctx, {
    counts: {
      classes: classes.length, records: classes.reduce((a, c) => a + c.records, 0), stubs: classes.reduce((a, c) => a + c.stubs, 0),
      relation_types: byType.size, relations: relations.reduce((a, r) => a + r.count, 0),
    },
    note: "Counts of what is on record on the day of the sync. `stubs` are wanted records: an id that other records point to and that has no page yet. Relations are counted in the direction they are written; each has an inverse the site also shows.",
    classes,
    types: [...byType.entries()].map(([type, count]) => ({ type, label: predicateLabel(ctx.vocab, type, lang), count })).sort((a, b) => b.count - a.count || a.type.localeCompare(b.type)),
    relations, centuries,
  });
}

/** The nodes, edges and citations an export is made from: the records named, or the graph an earlier request returned. */
export async function exportData(input, ctx) {
  const lang = P.lang(input.lang);
  if (input.queryHash) {
    const prior = readQueryHash(input.queryHash);
    const run = { neighborhood, path, "lexicon-bridge": lexiconBridge, lineage, backbone }[prior?.endpoint];
    if (!run) throw new P.BadRequest('"queryHash" is not a token returned by the neighborhood, path, lineage, lexicon-bridge or backbone endpoints.', "queryHash");
    const res = await run({ ...prior.query, lang: input.lang ?? prior.query.lang }, ctx);
    // A backbone answer carries bare relations; a file wants each one named, as every other export has them.
    const edges = prior.endpoint === "backbone" ? res.edges.map((e) => shapeEdge(e, ctx.vocab, res.lang)) : res.edges;
    return { lang, nodes: res.nodes, edges, citations: res.citations ?? {}, from: { endpoint: prior.endpoint, query: res.query } };
  }
  const ids = [...new Set(P.list(input.slugs, "slugs", 200).map((s) => P.entityId(s, "slugs")))].sort();
  if (!ids.length) throw new P.BadRequest('Give "slugs" (record ids, comma-separated) or "queryHash" (from an earlier answer).', "slugs");
  const rows = await ctx.db.run(Q.SUBGRAPH, { ids, lang });
  const nodes = (rows[0]?.nodes ?? []).map((n) => shapeNode(n, lang)).sort((a, b) => a.id.localeCompare(b.id));
  if (!nodes.length) throw new P.NotFound("None of the records named is in the graph.");
  const edges = uniqueEdges(rows[0]?.edges ?? []).map((e) => shapeEdge(e, ctx.vocab, lang));
  return { lang, nodes, edges, citations: await citations(ctx, nodes, edges, lang), from: { slugs: ids } };
}

/** GET /v1/graph/health */
export async function health(ctx, env) {
  const [row] = await ctx.db.run(Q.HEALTH, {});
  const tier = String(env.NEO4J_TIER || "free").toLowerCase();
  const limit = TIERS[tier] ?? null;
  const nodes = Number(row.nodes), relationships = Number(row.relationships);
  const share = (n, max) => (max ? Math.round((n / max) * 1000) / 10 : null);
  const environment = env.ENVIRONMENT ?? "production";
  // A Worker of one environment that finds itself reading the other's database says so, loudly, in the one place a
  // deploy is checked.
  const mismatch = Boolean(row.environment) && ["production", "uat"].includes(environment) && row.environment !== environment;
  return {
    api: "islam.museum graph", version: 1, endpoint: "health", status: mismatch ? "environment_mismatch" : "ok", environment,
    ...(mismatch ? { problem: `This ${environment} Worker is connected to the database of "${row.environment}". Its NEO4J_* secrets are the other environment's.` } : {}),
    counts: { nodes, relationships },
    tier: { name: tier, limit_nodes: limit?.nodes ?? null, limit_relationships: limit?.relationships ?? null, nodes_used_percent: share(nodes, limit?.nodes), relationships_used_percent: share(relationships, limit?.relationships) },
    graph: { commit: row.commit ?? null, synced_at: row.synced_at ?? null, mode: row.mode ?? null, projection_version: row.projection_version ?? null, environment: row.environment ?? null },
    heartbeat: { last_write: row.heartbeat ?? null, schedule: "daily" },
  };
}
