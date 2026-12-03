// Every statement the graph API can run. There is no other Cypher in the Worker, and none of it is made from a
// visitor's text: values travel as parameters, and the only things written into a statement are a hop count (a whole
// number already checked against its range) and relationship types (names already found in the graph's vocabulary,
// and checked once more here against /^[A-Z][A-Z0-9_]*$/).

/** Classes that crowd a neighbourhood (verse and hadith passages, bibliographic sources, media): shown after everything else. */
export const CROWD = ["passage", "source", "media"];
/**
 * Relations that say one record speaks of another rather than tying the two together. Half of all edges are of
 * these types (a lecture series mentions hundreds of people), so a neighbour reached only through one of them is
 * listed after the teachers, students, works and places, and a path search tries the other relations first.
 */
export const WEAK = ["MENTIONS", "ABOUT", "RELATED_TO"];

function hops(n, max) {
  if (!Number.isInteger(n) || n < 1 || n > max) throw new Error(`cypher: hop count ${n} is outside 1..${max}`);
  return n;
}
function types(list) {
  if (!Array.isArray(list) || !list.length) throw new Error("cypher: a path needs at least one relationship type");
  for (const t of list) if (!/^[A-Z][A-Z0-9_]*$/.test(t)) throw new Error(`cypher: "${t}" is not a relationship type`);
  return list.join("|");
}

/**
 * A node as the API returns it: identifiers, the name and summary in the asked language (falling back to English,
 * then Arabic, and saying which language was used), the Arabic and English names always, dates, place and sources.
 * `$lang` is a parameter of every statement that uses this.
 */
export const node = (v) => `${v}{
  .id, .class, .slug, .kind, .stub, .review, .degree, .importance, .wikidata,
  label: coalesce(${v}['label_' + $lang], ${v}.label_en, ${v}.label_ar, ${v}.slug),
  label_lang: CASE WHEN ${v}['label_' + $lang] IS NOT NULL THEN $lang WHEN ${v}.label_en IS NOT NULL THEN 'en' WHEN ${v}.label_ar IS NOT NULL THEN 'ar' ELSE null END,
  .label_ar, .label_en,
  summary: coalesce(${v}['summary_' + $lang], ${v}.summary_en, ${v}.summary_ar),
  summary_lang: CASE WHEN ${v}['summary_' + $lang] IS NOT NULL THEN $lang WHEN ${v}.summary_en IS NOT NULL THEN 'en' WHEN ${v}.summary_ar IS NOT NULL THEN 'ar' ELSE null END,
  .start_year_ce, .end_year_ce, .start_year_ah, .end_year_ah, .birth_year_ce, .death_year_ce, .birth_year_ah, .death_year_ah, .century_ah, .ah_derived,
  .lat, .lon, .gender, .traditions, .madhhab, .occupations, .regions, .periods, .tags, .sources
}`;

/** A relationship as the API returns it; a, b are the variables of its start and end as stored (the forward direction). */
export const rel = (r) => `{from: startNode(${r}).id, to: endNode(${r}).id, type: toLower(type(${r})), sources: ${r}.sources, role: ${r}.role, note: ${r}.note, via: ${r}.via, confidence: ${r}.confidence, verified: ${r}.verified, derived: ${r}.derived, start_year_ce: ${r}.start_year_ce, end_year_ce: ${r}.end_year_ce}`;

/** Whether node `v` falls in the asked span of Hijri years. A record without dates passes only when `$undated` says so. */
const inSpan = (v) => `(($minAh IS NULL AND $maxAh IS NULL)
  OR (${v}.start_year_ah IS NULL AND ${v}.end_year_ah IS NULL AND $undated)
  OR ((${v}.start_year_ah IS NOT NULL OR ${v}.end_year_ah IS NOT NULL)
      AND ($minAh IS NULL OR coalesce(${v}.end_year_ah, ${v}.start_year_ah) >= $minAh)
      AND ($maxAh IS NULL OR coalesce(${v}.start_year_ah, ${v}.end_year_ah) <= $maxAh)))`;
const wanted = (v, r) => `(${v}.class IN $classes) AND type(${r}) IN $types AND ${inSpan(v)}`;
const ranked = (v, r) => `WITH ${v}, min(CASE WHEN type(${r}) IN $weak THEN 1 ELSE 0 END) AS weak ORDER BY CASE WHEN ${v}.class IN $crowd THEN 1 ELSE 0 END, weak, ${v}.degree DESC, ${v}.id`;

/**
 * The neighbourhood of one record, ring by ring, out to `rings` hops. Each ring keeps its best-connected records up
 * to a cap, so a busy record (tens of thousands of edges) costs what a quiet one costs, and the same request always
 * returns the same records. Parameters: id, lang, types, classes, crowd, weak, minAh, maxAh, undated, depth, cap1..cap<rings>.
 */
export function neighbourhood(rings) {
  hops(rings, 4);
  const names = Array.from({ length: rings }, (_, i) => `l${i + 1}`);
  const calls = names.map((name, i) => {
    const before = names.slice(0, i);
    if (i === 0) return `
CALL (c) {
  MATCH (c)-[r]-(n:Entity)
  WHERE ${wanted("n", "r")}
  ${ranked("n", "r")} LIMIT $cap1
  RETURN collect(n) AS l1
}`;
    return `
CALL (c, ${before.join(", ")}) {
  UNWIND ${before[i - 1]} AS a
  MATCH (a)-[r]-(n:Entity)
  WHERE $depth >= ${i + 1} AND n <> c AND ${before.map((l) => `NOT n IN ${l}`).join(" AND ")} AND ${wanted("n", "r")}
  ${ranked("n", "r")} LIMIT $cap${i + 1}
  RETURN collect(n) AS ${name}
}`;
  }).join("");
  return `
MATCH (c:Entity {id: $id})${calls}
WITH c, ${names.join(", ")}, [c] + ${names.join(" + ")} AS ns
CALL (ns) {
  UNWIND ns AS a
  MATCH (a)-[r]->(b:Entity)
  WHERE b IN ns AND type(r) IN $types
  RETURN collect(${rel("r")}) AS edges
}
RETURN ${node("c")} AS centre, [${names.map((l) => `[n IN ${l} | ${node("n")}]`).join(", ")}] AS rings, edges`;
}

/** Whether a record exists, and its name: the first thing a path request checks, so a missing end is a clear 404. */
export const EXISTS = `UNWIND $ids AS id OPTIONAL MATCH (n:Entity {id: id}) RETURN id, n IS NOT NULL AS found`;

/**
 * Shortest path or paths between two records, at most `maxHops` long, along the given relationship types (walked in
 * either direction). `verifiedOnly` keeps only relations that carry their own source and passes through no wanted
 * stub; `chronological` drops a teacher-student link whose teacher was born after the student died.
 * Parameters: from, to, lang, verifiedOnly, chronological, limit.
 */
export function path({ relTypes, maxHops, all }) {
  const fn = all ? "allShortestPaths" : "shortestPath";
  return `
MATCH (a:Entity {id: $from}), (b:Entity {id: $to})
MATCH p = ${fn}((a)-[:${types(relTypes)}*..${hops(maxHops, 6)}]-(b))
WHERE (NOT $verifiedOnly OR (all(r IN relationships(p) WHERE r.verified = true) AND none(n IN nodes(p) WHERE n.stub = true)))
  AND (NOT $chronological OR all(r IN relationships(p) WHERE type(r) <> 'STUDENT_OF'
       OR startNode(r).death_year_ce IS NULL OR endNode(r).birth_year_ce IS NULL OR endNode(r).birth_year_ce < startNode(r).death_year_ce))
WITH p LIMIT $limit
RETURN [n IN nodes(p) | ${node("n")}] AS nodes, [r IN relationships(p) | ${rel("r")}] AS edges, length(p) AS hops`;
}

/** Records by name, through the full-text index over the seven languages' labels. Parameters: q, classes, lang, limit. */
export const SEARCH = `
CALL db.index.fulltext.queryNodes('entity_labels', $q) YIELD node, score
WHERE node.class IN $classes AND coalesce(node.stub, false) = false
WITH node, score ORDER BY score DESC, node.degree DESC, node.id LIMIT $limit
RETURN ${node("node")} AS node, score`;

/**
 * A contested matter and the positions recorded on it, in their written order, each with the people named as holding
 * it; and for each of those people the schools they belong to, where they were born, lived and died, and what they
 * wrote. Parameters: id, lang.
 */
export const VIEWPOINTS = `
MATCH (t:Entity {id: $id})
OPTIONAL MATCH (t)-[:HAS_PERSPECTIVE]->(x:Perspective)
WITH t, x ORDER BY x.position
RETURN ${node("t")} AS topic, collect(CASE WHEN x IS NULL THEN null ELSE x{
  .id, .pid, .position, .tradition, .standing, .sources,
  stance: coalesce(x['stance_' + $lang], x.stance_en, x.stance_ar),
  stance_lang: CASE WHEN x['stance_' + $lang] IS NOT NULL THEN $lang WHEN x.stance_en IS NOT NULL THEN 'en' WHEN x.stance_ar IS NOT NULL THEN 'ar' ELSE null END,
  summary: coalesce(x['summary_' + $lang], x.summary_en, x.summary_ar),
  summary_lang: CASE WHEN x['summary_' + $lang] IS NOT NULL THEN $lang WHEN x.summary_en IS NOT NULL THEN 'en' WHEN x.summary_ar IS NOT NULL THEN 'ar' ELSE null END,
  holders: [(x)-[:HAS_HOLDER]->(h:Entity) | {
    person: ${node("h")},
    schools: [(h)-[:MEMBER_OF]->(g:Entity) WHERE g.kind IN ['madhhab', 'sect', 'denomination', 'school', 'order', 'movement'] | ${node("g")}],
    places: [(h)-[r:BORN_IN|LIVED_IN|DIED_IN|TRAVELED_TO]->(pl:Entity) | {relation: toLower(type(r)), sources: r.sources, place: ${node("pl")}}][..8],
    works: [(h)-[:AUTHORED]->(w:Entity) | ${node("w")}][..8],
    teachers: [(h)-[:STUDENT_OF]->(m:Entity) | ${node("m")}][..8]
  }]
} END) AS perspectives`;

/** A bare slug that names a record with perspectives. Parameters: slug. */
export const TOPIC_BY_SLUG = `MATCH (t:Entity {slug: $slug})-[:HAS_PERSPECTIVE]->() RETURN DISTINCT t.id AS id ORDER BY id LIMIT 5`;

/** The records named, and the relations among them, for an export. Parameters: ids, lang. */
export const SUBGRAPH = `
MATCH (n:Entity) WHERE n.id IN $ids
WITH collect(n) AS ns
CALL (ns) {
  UNWIND ns AS a
  MATCH (a)-[r]->(b:Entity) WHERE b IN ns AND NOT type(r) IN ['HAS_PERSPECTIVE', 'HAS_HOLDER']
  RETURN collect(${rel("r")}) AS edges
}
RETURN [n IN ns | ${node("n")}] AS nodes, edges`;

/** The bibliographic record of each cited source. Parameters: ids, lang. */
export const SOURCES = `
MATCH (s:Entity) WHERE s.id IN $ids
RETURN s{.id, .title, .author, .issued_year, .publisher, .url, .source_type, .language, .edition, .isbn, .doi, .kind, .reliability_note,
  label: coalesce(s['label_' + $lang], s.label_en, s.label_ar, s.title, s.slug)} AS source`;

/**
 * The shape of the whole graph, in three counts: the records of each class, the relations of each type from one
 * class to another, and the dated records of each class in each Hijri century. Only relations between two records
 * are counted; the positions on contested matters and the bookkeeping nodes are not records. No parameters.
 */
export const SHAPE_CLASSES = `
MATCH (n:Entity)
RETURN n.class AS class, count(n) AS records, sum(CASE WHEN n.stub = true THEN 1 ELSE 0 END) AS stubs
ORDER BY records DESC, class`;
export const SHAPE_RELATIONS = `
MATCH (a:Entity)-[r]->(b:Entity)
RETURN a.class AS from, toLower(type(r)) AS type, b.class AS to, count(r) AS relations
ORDER BY relations DESC, from, type, to`;
export const SHAPE_CENTURIES = `
MATCH (n:Entity) WHERE n.century_ah IS NOT NULL AND coalesce(n.stub, false) = false
RETURN n.century_ah AS century_ah, n.class AS class, count(n) AS records
ORDER BY century_ah, class`;

/**
 * The records of the asked classes that have the most relations of the asked types to one another, and those
 * relations: the graph seen whole, at a size a browser can draw. A record is ranked by the ties this picture can
 * draw, not by everything on record about it (a book that quotes a thousand verses would otherwise crowd out the
 * people it is about, and stand alone on the map). One pass over the relations of the asked types.
 * Parameters: classes, types, limit, lang.
 */
export const BACKBONE = `
MATCH (n:Entity)-[r]-(m:Entity)
WHERE type(r) IN $types AND n.class IN $classes AND m.class IN $classes AND n <> m
  AND coalesce(n.stub, false) = false AND coalesce(m.stub, false) = false
WITH n, count(r) AS ties ORDER BY ties DESC, n.id LIMIT $limit
WITH collect({n: n, ties: ties}) AS rows
WITH rows, [x IN rows | x.n] AS ns
CALL (ns) {
  UNWIND ns AS a
  MATCH (a)-[r]->(b:Entity)
  WHERE type(r) IN $types AND b IN ns AND a <> b
  RETURN collect({from: a.id, to: b.id, type: toLower(type(r)), verified: r.verified}) AS edges
}
RETURN [x IN rows | {id: x.n.id, class: x.n.class, kind: x.n.kind, degree: x.n.degree, century_ah: x.n.century_ah, lat: x.n.lat, lon: x.n.lon,
  label_ar: x.n.label_ar, label_en: x.n.label_en, ties: x.ties,
  label: coalesce(x.n['label_' + $lang], x.n.label_en, x.n.label_ar, x.n.slug),
  label_lang: CASE WHEN x.n['label_' + $lang] IS NOT NULL THEN $lang WHEN x.n.label_en IS NOT NULL THEN 'en' WHEN x.n.label_ar IS NOT NULL THEN 'ar' ELSE null END}] AS nodes, edges`;

/** What the database stands for and how full it is. The counts come from Neo4j's count store, not from a scan. */
export const HEALTH = `
MATCH (n) WITH count(n) AS nodes
MATCH ()-[r]->() WITH nodes, count(r) AS relationships
OPTIONAL MATCH (m:Meta {id: 'sync'})
OPTIONAL MATCH (h:Heartbeat {id: 'keepalive'})
RETURN nodes, relationships, m.commit AS commit, toString(m.synced_at) AS synced_at, m.rev AS rev, m.mode AS mode, m.projection_version AS projection_version, m.environment AS environment, CASE WHEN h IS NULL THEN null ELSE toString(datetime({epochMillis: h.lastPing})) END AS heartbeat`;

/** The commit the database was last synced from; part of every cache key, so a sync retires every cached answer. */
export const REVISION = `OPTIONAL MATCH (m:Meta {id: 'sync'}) RETURN m.rev AS rev, m.commit AS commit, toString(m.synced_at) AS synced_at`;

/** Predicate and class names in the museum's languages, written by the sync from schema/predicates.yaml and i18n/. */
export const VOCABULARY = `MATCH (m:Meta {id: 'vocabulary'}) RETURN m.json AS json`;

/**
 * The keep-alive. AuraDB Free pauses an instance after 72 hours without a write and deletes it after 30 days
 * paused; reads do not count. This is the one write the Worker ever makes.
 */
export const HEARTBEAT = `MERGE (h:Heartbeat {id: 'keepalive'}) SET h.lastPing = timestamp() RETURN h.lastPing AS lastPing`;
