// The same Worker code against a real Neo4j that holds the museum's graph: the local mirror
// (docker/neo4j/docker-compose.yml) or an Aura instance. Skipped unless GRAPH_API_TEST_ENV_FILE names a file with
// NEO4J_URI, NEO4J_USERNAME and NEO4J_PASSWORD (docker/neo4j/local.env for the mirror).
//
//   GRAPH_API_TEST_ENV_FILE=docker/neo4j/local.env node --test workers/graph-api/test/live.test.mjs
//
// These are the checks named in the build's specification: the benchmark connections (al-Shafi'i and Ahmad ibn
// Hanbal, al-Farabi and Ibn Sina), valid JSON-LD, an MCP tool call, and that an answer never leaves the vocabulary.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { forgetState, handleRequest, heartbeat } from "../src/index.js";

const file = process.env.GRAPH_API_TEST_ENV_FILE;
const skip = file ? false : "set GRAPH_API_TEST_ENV_FILE to run against a database";
const env = { NEO4J_TIER: "free", ENVIRONMENT: "test", CACHE_SECONDS: "0" };
if (file) for (const line of readFileSync(file, "utf8").split(/\r?\n/)) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim()); if (m) env[m[1]] = m[2]; }

const get = async (path) => { const res = await handleRequest(new Request(`https://api.islam.museum/v1/graph/${path}`), env, {}); return { res, body: res.headers.get("content-type")?.startsWith("application/json") ? await res.json() : await res.text() }; };
const tool = async (name, args) => {
  const res = await handleRequest(new Request("https://api.islam.museum/v1/graph/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2026-07-28", "mcp-method": "tools/call", "mcp-name": name },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args, _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {} } } }),
  }), env, {});
  return (await res.json()).result;
};

test("health: the database holds the graph and reports its use of the tier", { skip }, async () => {
  const { res, body } = await get("health");
  assert.equal(res.status, 200);
  assert.ok(body.counts.nodes > 50_000 && body.counts.relationships > 50_000, JSON.stringify(body.counts));
  // The local mirror has no limit; an Aura tier has one, and the graph must be inside it.
  if (body.tier.limit_nodes) assert.ok(body.tier.nodes_used_percent > 0 && body.tier.nodes_used_percent < 100 && body.tier.relationships_used_percent < 100, JSON.stringify(body.tier));
  else assert.equal(body.tier.nodes_used_percent, null);
  assert.match(body.graph.commit, /^[0-9a-f]{40}$/);
});

test("benchmark: al-Shafi'i and Ahmad ibn Hanbal are one cited step apart", { skip }, async () => {
  const { body } = await get("path?from=person/al-shafii&to=person/ahmad-ibn-hanbal&lang=en");
  assert.equal(body.found, true);
  assert.equal(body.paths[0].hops, 1);
  const step = body.paths[0].steps[0];
  assert.deepEqual([step.from, step.relation, step.to, step.stored_as], ["person/al-shafii", "teacher_of", "person/ahmad-ibn-hanbal", "student_of"]);
  assert.ok(step.sources.length >= 1 && step.verified);
  for (const s of step.sources) assert.ok(body.citations[s], `the step's source ${s} is resolved under citations`);
});

test("benchmark: al-Farabi and Ibn Sina are joined by a chain of learning", { skip }, async () => {
  const { body } = await get("path?from=person/al-farabi&to=person/ibn-sina&mode=scholarly_chain&lang=ar");
  assert.equal(body.found, true);
  assert.ok(body.paths[0].hops <= 3);
  assert.equal(body.dir, "rtl");
  for (const p of body.paths) for (const s of p.steps) assert.ok(["student_of", "influenced", "authored", "commentary_on", "translation_of", "debated_with", "critic_of", "responded_to", "relies_on", "agrees_with", "revised_by", "codified_in", "corresponded_with"].includes(s.stored_as), s.stored_as);
});

test("a neighbourhood is bounded, repeatable, cited, and never leaves the vocabulary", { skip }, async () => {
  const a = (await get("neighborhood?slug=person/muhammad&depth=3&limit=120&lang=en")).body;
  forgetState();
  const b = (await get("neighborhood?slug=person/muhammad&depth=3&limit=120&lang=en")).body;
  assert.ok(a.nodes.length <= 121, `at most the limit and the centre: ${a.nodes.length}`);
  assert.deepEqual(a.nodes.map((n) => n.id), b.nodes.map((n) => n.id), "the same request returns the same records in the same order");
  assert.deepEqual(a.edges, b.edges);
  const ids = new Set(a.nodes.map((n) => n.id));
  for (const n of a.nodes) assert.match(n.id, /^[a-z]+\/[a-z0-9][a-z0-9-]*$/, "only records, never a perspective node");
  for (const e of a.edges) { assert.ok(ids.has(e.from) && ids.has(e.to)); assert.ok(!["has_perspective", "has_holder"].includes(e.type)); assert.ok(e.label); }
  assert.ok(a.edges.some((e) => e.sources?.length), "relations carry their sources");
  assert.ok(Object.keys(a.citations).length > 0);
});

test("the century filter keeps only records whose years overlap it", { skip }, async () => {
  const { body } = await get("neighborhood?slug=person/al-shafii&depth=2&relTypes=teacher_student&nodeTypes=person&minYearAH=150&maxYearAH=300&lang=ur");
  assert.ok(body.nodes.length > 3);
  for (const n of body.nodes.filter((x) => x.hop > 0)) {
    const lo = n.dates?.start_ah ?? n.dates?.end_ah, hi = n.dates?.end_ah ?? n.dates?.start_ah;
    assert.ok(lo !== undefined && hi >= 150 && lo <= 300, `${n.id} ${JSON.stringify(n.dates)}`);
    assert.equal(n.class, "person");
  }
  assert.deepEqual([...new Set(body.edges.map((e) => e.type))], ["student_of"]);
});

test("viewpoints: every position is labelled and cited, and no verdict is given", { skip }, async () => {
  const { body } = await get("viewpoints?topicSlug=concept/adalat-al-sahaba&lang=en");
  assert.ok(body.perspectives.length >= 2);
  for (const p of body.perspectives) { assert.ok(p.tradition, "labelled by tradition"); assert.ok(p.sources.length >= 1, "cited"); assert.ok(p.summary); }
  assert.deepEqual(body.perspectives.map((p) => p.position), body.perspectives.map((_, i) => i + 1), "in the record's own order");
  assert.ok(!("verdict" in body) && /no verdict/.test(body.note));
  assert.ok(body.perspectives.some((p) => p.holders.length), "holders are named where the record names them");
});

test("the lexicon bridge finds a term by name and walks to texts and scholars", { skip }, async () => {
  const { body } = await get(`lexicon-bridge?root=${encodeURIComponent("إجماع")}&depth=2&lang=ar`);
  assert.equal(body.term, "concept/ijma");
  assert.match(body.method, /name search, not a morphological analysis/);
  assert.ok(body.groups.scholars.length + body.groups.texts.length + body.groups.schools.length > 0);
});

test("export: JSON-LD parses and is closed; GraphML, CSV and BibTeX carry the same selection", { skip }, async () => {
  const sel = "slugs=person/al-shafii,person/ahmad-ibn-hanbal,person/malik-ibn-anas";
  const ld = await get(`export?${sel}&format=json-ld&lang=en`);
  assert.equal(ld.res.headers.get("content-type"), "application/ld+json; charset=utf-8");
  const doc = JSON.parse(ld.body);
  const defined = new Set(doc["@graph"].map((x) => x["@id"]));
  for (const x of doc["@graph"]) for (const ref of [x["im:from"], x["im:to"], ...(x.citation ?? [])].filter(Boolean)) assert.ok(defined.has(ref["@id"]), `dangling ${ref["@id"]}`);
  assert.ok(doc["@graph"].some((x) => x["@type"] === "im:Relation" && x["im:predicate"] === "student_of" && x.citation?.length));
  assert.match((await get(`export?${sel}&format=graphml`)).body, /<node id="person\/al-shafii">/);
  assert.match((await get(`export?${sel}&format=csv`)).body, /^from,from_label,relation/);
  assert.match((await get(`export?${sel}&format=bibtex`)).body, /@(book|misc|article)\{/);
  const byHash = (await get("neighborhood?slug=person/al-shafii&depth=1&limit=10&lang=en")).body;
  const again = JSON.parse((await get(`export?queryHash=${byHash.queryHash}&format=json-ld`)).body);
  assert.equal(again["@graph"].filter((x) => x.identifier?.startsWith("person/") || x["im:class"]).length, byHash.nodes.length, "an export by queryHash holds the records that request returned");
});

test("MCP: an agent finds a record by its Arabic name and traces a connection in two calls", { skip }, async () => {
  const found = await tool("find_entity", { query: "الشافعي", classes: ["person"], lang: "ar" });
  assert.equal(found.isError, false);
  assert.ok(found.structuredContent.results.some((r) => r.id === "person/al-shafii"), found.structuredContent.results.map((r) => r.id).join(", "));
  const link = await tool("find_historical_connection", { from: "person/al-shafii", to: "person/ahmad-ibn-hanbal", lang: "en" });
  assert.equal(link.structuredContent.found, true);
  assert.ok(link.structuredContent.paths[0].steps[0].sources.length);
  const lineage = await tool("trace_intellectual_lineage", { scholar: "person/al-shafii", direction: "students", depth: 1, lang: "en" });
  assert.ok(lineage.structuredContent.students[0].includes("person/ahmad-ibn-hanbal"));
  const missing = await tool("get_entity_neighborhood", { slug: "person/no-such-record-here" });
  assert.equal(missing.isError, true);
});

test("the backbone is the best-connected records, joined only to each other, and never by a mere mention", { skip }, async () => {
  const started = Date.now();
  const { res, body } = await get("backbone?limit=1000&lang=en");
  assert.equal(res.status, 200);
  assert.equal(body.counts.nodes, 1000);
  assert.ok(body.counts.edges > 1500, `the best-connected thousand are joined by ${body.counts.edges} relations`);
  const ids = new Set(body.nodes.map((n) => n.id));
  assert.equal(ids.size, 1000);
  for (const e of body.edges) { assert.ok(ids.has(e.from) && ids.has(e.to), `${e.from} ${e.type} ${e.to}`); assert.ok(!["mentions", "about", "related_to"].includes(e.type), e.type); assert.ok(body.relations[e.type], e.type); }
  for (const n of body.nodes) { assert.ok(!["passage", "source", "media"].includes(n.class), n.id); assert.ok(n.label, n.id); assert.ok(!n.stub, n.id); }
  const ties = body.nodes.map((n) => n.ties);
  assert.deepEqual(ties, [...ties].sort((a, b) => b - a), "in order of the ties drawn");
  const joined = new Set(body.edges.flatMap((e) => [e.from, e.to]));
  assert.ok(joined.size > 700, `${joined.size} of the thousand are joined to another on the map (the rest have their ties to records outside it)`);
  const again = await get("backbone?limit=1000&lang=en");
  assert.deepEqual(again.body.edges, body.edges, "the same request returns the same picture");
  console.log(`  backbone: 1000 records, ${body.counts.edges} relations, ${JSON.stringify(body).length} bytes, ${Date.now() - started} ms for two requests`);
  const people = (await get("backbone?limit=300&nodeTypes=person&relTypes=teacher_student&lang=ar")).body;
  assert.ok(people.nodes.every((n) => n.class === "person"));
  assert.ok(people.edges.every((e) => e.type === "student_of"));
  const file = await handleRequest(new Request(`https://api.islam.museum/v1/graph/files/${people.queryHash}.graphml`), env, {});
  assert.equal(file.status, 200);
  assert.match(await file.text(), /<graphml[\s\S]*<edge /);
});

test("the shape of the graph adds up to what the database holds", { skip }, async () => {
  const started = Date.now();
  const { res, body } = await get("shape?lang=en");
  assert.equal(res.status, 200);
  const health = (await get("health")).body;
  assert.ok(body.counts.classes >= 20, `${body.counts.classes} classes`);
  assert.ok(body.counts.records + body.counts.stubs <= health.counts.nodes && body.counts.records + body.counts.stubs > health.counts.nodes - 5000, "records and stubs are the nodes, less the positions and the bookkeeping");
  assert.ok(body.counts.relations <= health.counts.relationships && body.counts.relations > health.counts.relationships - 10000, "relations between records are the relationships, less the structural links of the positions");
  assert.equal(body.relations.reduce((a, r) => a + r.count, 0), body.counts.relations);
  assert.equal(body.types.reduce((a, t) => a + t.count, 0), body.counts.relations);
  for (const c of body.classes) assert.ok(c.label && c.records >= 0, c.class);
  for (const r of body.relations) assert.ok(r.label && r.count > 0, r.type);
  assert.ok(body.centuries.every((c) => c.century_ah >= 1 && c.century_ah <= 16 && c.records > 0));
  console.log(`  shape: ${body.counts.classes} classes, ${body.counts.records} records, ${body.counts.stubs} stubs, ${body.counts.relation_types} relation types, ${body.counts.relations} relations, ${body.relations.length} class-to-class rows, ${Date.now() - started} ms`);
});

test("the keep-alive write reaches the database", { skip }, async () => {
  const r = await heartbeat(env);
  assert.equal(r.ok, true);
  assert.ok(Number(r.lastPing) > 1_700_000_000_000);
  forgetState();
  assert.ok((await get("health")).body.heartbeat.last_write);
});
