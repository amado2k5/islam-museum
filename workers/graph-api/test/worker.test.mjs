// The request handler against a stand-in database. Run: node --test workers/graph-api/test/
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker, { forgetState, handleRequest, heartbeat } from "../src/index.js";
import { ENV, STATE_ROW, fakeNeo4j, person } from "./fake-neo4j.mjs";

const ask = (db, path, init = {}, env = {}) => handleRequest(new Request(`https://api.islam.museum${path}`, init), { ...ENV, ...env }, { waitUntil() {} }, { fetch: db.fetch });
beforeEach(() => forgetState());

const RINGS = (centre, ring1, edges = []) => ({ "AS centre": [{ centre, rings: [ring1, [], []], edges }], "RETURN s{": [{ source: { id: "source/a", title: "Tabaqat", author: "Ibn Sa'd", issued_year: 1968, label: "Tabaqat" } }] });

test("the front door lists the endpoints and the MCP tools", async () => {
  const db = fakeNeo4j();
  const res = await ask(db, "/v1/graph/");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(Object.keys(body.endpoints), ["health", "search", "neighborhood", "path", "lineage", "backbone", "shape", "lexicon-bridge", "viewpoints", "export", "files", "mcp"]);
  assert.equal(body.mcp.tools.length, 6);
  assert.equal(db.calls.length, 0, "the front door does not touch the database");
  assert.equal((await ask(db, "/v1/graph")).status, 200);
});

test("a neighbourhood answer is cited, licensed, and its parameters reach the database only as parameters", async () => {
  const db = fakeNeo4j(RINGS(person("al-shafii", { century_ah: 3 }), [person("ahmad-ibn-hanbal", { century_ah: 3 })], [{ from: "person/ahmad-ibn-hanbal", to: "person/al-shafii", type: "student_of", verified: true, sources: ["source/a"] }]));
  const res = await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii&depth=2&relTypes=teacher_student&lang=en&utm_source=x");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(res.headers.get("cache-control"), "public, max-age=60");
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
  assert.match(res.headers.get("link"), /creativecommons\.org\/publicdomain\/zero/);
  const body = await res.json();
  assert.equal(body.endpoint, "neighborhood");
  assert.equal(body.dir, "ltr");
  assert.equal(body.graph.commit, "abc123");
  assert.deepEqual(body.nodes.map((n) => [n.id, n.hop]), [["person/al-shafii", 0], ["person/ahmad-ibn-hanbal", 1]]);
  assert.equal(body.edges[0].label, "Studied under");
  assert.equal(body.citations["source/a"].title, "Tabaqat");
  assert.deepEqual(body.histogram.buckets, [{ century_ah: 3, from_ah: 201, to_ah: 300, count: 2 }]);
  assert.equal(body.license.data, "CC0-1.0");
  assert.ok(!("utm_source" in body.query), "a parameter the endpoint does not read is ignored");
  const call = db.calls.find((c) => c.statement.includes("AS centre"));
  assert.equal(call.parameters.id, "person/al-shafii");
  assert.deepEqual(call.parameters.types, ["STUDENT_OF"]);
  assert.ok(!call.statement.includes("al-shafii"), "the id is not in the statement text");
  assert.equal(call.url, "https://example.databases.neo4j.io/db/neo4j/query/v2");
  assert.match(call.authorization, /^Basic /);
  assert.equal(call.maxExecutionTime, 10, "every statement carries a time limit");
});

test("Arabic and Urdu answers say they read right to left", async () => {
  const db = fakeNeo4j(RINGS(person("al-shafii"), []));
  assert.equal((await (await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii&lang=ur")).json()).dir, "rtl");
  forgetState();
  assert.equal((await (await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii")).json()).lang, "ar", "Arabic is the default");
});

test("a bad parameter is a 400 that names it; an unknown record is a 404; neither reaches the database with the text", async () => {
  const db = fakeNeo4j({ "AS centre": [] });
  for (const [path, param] of [["/v1/graph/neighborhood?slug=nope", "slug"], ["/v1/graph/neighborhood?slug=person/x&depth=9", "depth"], ["/v1/graph/neighborhood?slug=person/x&lang=de", "lang"], ["/v1/graph/neighborhood?slug=person/x&relTypes=knows", "relTypes"], ["/v1/graph/path?from=person/x&to=person/x", "to"], ["/v1/graph/path?from=person/x&to=person/y&mode=fastest", "mode"], ["/v1/graph/export?slugs=person/x&format=pdf", "format"], ["/v1/graph/lexicon-bridge", "termSlug"], ["/v1/graph/viewpoints", "topicSlug"]]) {
    forgetState();
    const res = await ask(db, path);
    assert.equal(res.status, 400, path);
    assert.equal((await res.json()).error.param, param, path);
    assert.equal(res.headers.get("cache-control"), "no-store");
  }
  forgetState();
  const missing = await ask(db, "/v1/graph/neighborhood?slug=person/nobody");
  assert.equal(missing.status, 404);
  assert.equal((await ask(db, "/v1/graph/nothing")).status, 404);
  assert.equal((await ask(db, "/elsewhere")).status, 404);
});

test("a path names each step and says when nothing was found", async () => {
  const a = person("al-shafii"), b = person("ahmad-ibn-hanbal");
  const db = fakeNeo4j({
    "OPTIONAL MATCH (n:Entity {id: id})": (p) => p.ids.map((id) => ({ id, found: true })),
    "shortestPath": [{ nodes: [a, b], edges: [{ from: b.id, to: a.id, type: "student_of", verified: true, sources: ["source/a"] }], hops: 1 }],
    "RETURN s{": [{ source: { id: "source/a", title: "Tabaqat" } }],
  });
  const body = await (await ask(db, "/v1/graph/path?from=person/al-shafii&to=person/ahmad-ibn-hanbal&lang=en")).json();
  assert.equal(body.found, true);
  assert.equal(body.strength, "direct");
  assert.deepEqual(body.paths[0].steps.map((s) => [s.from, s.relation, s.to, s.label]), [["person/al-shafii", "teacher_of", "person/ahmad-ibn-hanbal", "Taught"]]);
  const call = db.calls.find((c) => c.statement.includes("shortestPath"));
  assert.ok(!/MENTIONS|ABOUT/.test(call.statement), "the first search leaves out relations that only mention");
  assert.match(call.statement, /\*\.\.5\]/);

  forgetState();
  const none = fakeNeo4j({ "OPTIONAL MATCH (n:Entity {id: id})": (p) => p.ids.map((id) => ({ id, found: true })), shortestPath: [] });
  const empty = await (await ask(none, "/v1/graph/path?from=person/a&to=person/b&maxHops=2&lang=en")).json();
  assert.equal(empty.found, false);
  assert.match(empty.note, /at most 2 hops/);
  assert.equal(none.calls.filter((c) => c.statement.includes("shortestPath")).length, 2, "then one that lets mentions in");

  forgetState();
  const gone = fakeNeo4j({ "OPTIONAL MATCH (n:Entity {id: id})": (p) => p.ids.map((id) => ({ id, found: id !== "person/b" })) });
  assert.equal((await ask(gone, "/v1/graph/path?from=person/a&to=person/b")).status, 404);
});

test("a scholarly chain follows only the relations of learning and checks the dates", async () => {
  const db = fakeNeo4j({ "OPTIONAL MATCH (n:Entity {id: id})": (p) => p.ids.map((id) => ({ id, found: true })), allShortestPaths: [] });
  await ask(db, "/v1/graph/path?from=person/a&to=person/b&mode=scholarly_chain&excludeUnverified=true");
  const call = db.calls.find((c) => c.statement.includes("allShortestPaths"));
  assert.match(call.statement, /\[:INFLUENCED\|STUDENT_OF\*\.\.5\]|\[:AUTHORED\|INFLUENCED\|STUDENT_OF\*\.\.5\]/);
  assert.equal(call.parameters.chronological, true);
  assert.equal(call.parameters.verifiedOnly, true);
});

test("a database that is down or paused is a 503 that points at the static API, never a stack trace", async () => {
  for (const db of [fakeNeo4j({}, { status: 503 }), fakeNeo4j({}, { error: { code: "Neo.DatabaseError.General.UnknownError", message: "boom at com.neo4j.Secret" } })]) {
    forgetState();
    const res = await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii");
    assert.equal(res.status, 503);
    assert.equal(res.headers.get("retry-after"), "120");
    const body = await res.json();
    assert.match(body.error.fallback, /api\.islam\.museum\/api\/v1\/graph/);
    assert.ok(!JSON.stringify(body).includes("Secret"), "the database's own message is not passed on");
  }
  forgetState();
  const unconfigured = await handleRequest(new Request("https://api.islam.museum/v1/graph/health"), { ENVIRONMENT: "test" }, {}, { fetch: fakeNeo4j().fetch });
  assert.equal(unconfigured.status, 503);
});

test("health reports counts against the tier", async () => {
  const db = fakeNeo4j({ "h.lastPing": [{ nodes: 93516, relationships: 130565, commit: "abc123", synced_at: "2026-12-03T12:00:00Z", rev: "r", mode: "incremental", projection_version: 1, heartbeat: "2026-12-03T03:17:00Z" }] });
  const body = await (await ask(db, "/v1/graph/health")).json();
  assert.deepEqual(body.counts, { nodes: 93516, relationships: 130565 });
  assert.deepEqual(body.tier, { name: "free", limit_nodes: 200000, limit_relationships: 400000, nodes_used_percent: 46.8, relationships_used_percent: 32.6 });
  assert.equal(body.heartbeat.last_write, "2026-12-03T03:17:00Z");
});

test("a Worker reading the other environment's database says so in its health", async () => {
  const row = { nodes: 10, relationships: 5, commit: "abc123", environment: "production" };
  const wrong = await (await ask(fakeNeo4j({ "h.lastPing": [row] }), "/v1/graph/health", {}, { ENVIRONMENT: "uat" })).json();
  assert.equal(wrong.status, "environment_mismatch");
  assert.match(wrong.problem, /uat Worker is connected to the database of "production"/);
  const right = await (await ask(fakeNeo4j({ "h.lastPing": [row] }), "/v1/graph/health", {}, { ENVIRONMENT: "production" })).json();
  assert.equal(right.status, "ok");
  assert.equal(right.graph.environment, "production");
});

test("only GET, HEAD and OPTIONS on the REST endpoints; UAT is never indexed", async () => {
  const db = fakeNeo4j(RINGS(person("al-shafii"), []));
  assert.equal((await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii", { method: "POST" })).status, 405);
  const pre = await ask(db, "/v1/graph/mcp", { method: "OPTIONS" });
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get("access-control-allow-headers"), /mcp-protocol-version/);
  const head = await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii", { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  assert.equal((await ask(db, "/v1/graph/", {}, { ROBOTS: "disallow" })).headers.get("x-robots-tag"), "noindex");
  assert.equal((await ask(db, "/v1/graph/")).headers.get("x-robots-tag"), null);
});

test("the rate limiter, when bound, stops an uncached request with a 429", async () => {
  const db = fakeNeo4j(RINGS(person("al-shafii"), []));
  const res = await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii", { headers: { "cf-connecting-ip": "203.0.113.9" } }, { RATE_LIMITER: { limit: async ({ key }) => ({ success: key !== "203.0.113.9" }) } });
  assert.equal(res.status, 429);
  assert.equal(res.headers.get("retry-after"), "60");
  assert.ok(!db.calls.some((c) => c.statement.includes("AS centre")), "the query was not run");
});

test("the state (revision and vocabulary) is read once a minute, not once a request", async () => {
  const db = fakeNeo4j(RINGS(person("al-shafii"), []));
  let now = 1_000_000;
  const go = () => handleRequest(new Request("https://api.islam.museum/v1/graph/neighborhood?slug=person/al-shafii"), ENV, {}, { fetch: db.fetch, now: () => now });
  await go(); await go();
  assert.equal(db.calls.filter((c) => c.statement.includes("v.json AS vocabulary")).length, 1);
  now += 61_000;
  await go();
  assert.equal(db.calls.filter((c) => c.statement.includes("v.json AS vocabulary")).length, 2);
});

test("an empty database says it has not been synced", async () => {
  const db = fakeNeo4j({ "v.json AS vocabulary": [{ ...STATE_ROW, vocabulary: null }] });
  const res = await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii");
  assert.equal(res.status, 503);
  assert.match((await res.json()).error.message, /not been synced/);
});

test("the keep-alive is one write, and reports whether the instance was reached", async () => {
  const db = fakeNeo4j({ "h:Heartbeat": [{ lastPing: 1796300000000 }] });
  assert.deepEqual(await heartbeat(ENV, { fetch: db.fetch }), { ok: true, lastPing: 1796300000000 });
  assert.match(db.calls[0].statement, /^MERGE \(h:Heartbeat \{id: 'keepalive'\}\) SET h\.lastPing = timestamp\(\)/);
  const down = await heartbeat(ENV, { fetch: fakeNeo4j({}, { status: 503 }).fetch });
  assert.equal(down.ok, false);
});

test("the scheduled run makes the keep-alive write, waits for it, and logs what happened", async () => {
  const db = fakeNeo4j({ "h:Heartbeat": [{ lastPing: 1796300000000 }] });
  const realFetch = globalThis.fetch, realLog = console.log;
  const logged = [], waited = [];
  globalThis.fetch = db.fetch;
  console.log = (line) => logged.push(line);
  try {
    await worker.scheduled({ cron: "17 3 * * *" }, ENV, { waitUntil: (p) => waited.push(p) });
  } finally {
    globalThis.fetch = realFetch;
    console.log = realLog;
  }
  assert.equal(db.calls.length, 1);
  assert.match(db.calls[0].statement, /MERGE \(h:Heartbeat/);
  assert.equal(waited.length, 1);
  assert.deepEqual(JSON.parse(logged[0]), { event: "neo4j-heartbeat", environment: "test", cron: "17 3 * * *", ok: true, lastPing: 1796300000000 });
});

// ---------- the views' endpoints: the backbone, the shape of the graph, and exports addressed as files ----------

const BACKBONE = (nodes, edges) => ({ "AS ties": [{ nodes, edges }] });
const dot = (slug, cls, ties, extra = {}) => ({ id: `${cls}/${slug}`, class: cls, degree: ties * 3, ties, label: slug, label_lang: "en", label_en: slug, ...extra });

test("the backbone is the best-connected records and the relations among them, without mentions unless asked", async () => {
  const db = fakeNeo4j(BACKBONE(
    [dot("al-shafii", "person", 40, { century_ah: 3 }), dot("malik-ibn-anas", "person", 30, { century_ah: 2 }), dot("al-umm", "work", 12)],
    [
      { from: "person/al-shafii", to: "person/malik-ibn-anas", type: "student_of", verified: true },
      { from: "person/al-shafii", to: "person/malik-ibn-anas", type: "student_of", verified: true },
      { from: "person/al-shafii", to: "work/al-umm", type: "authored", verified: null },
      { from: "person/al-shafii", to: "person/someone-tied-at-the-floor", type: "influenced", verified: null },
      { from: "work/al-umm", to: "work/al-umm", type: "influenced", verified: null },
    ],
  ));
  const res = await ask(db, "/v1/graph/backbone?limit=500&lang=en");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.endpoint, "backbone");
  assert.deepEqual(body.counts, { nodes: 3, edges: 2 }, "a repeated relation, a self-loop and a relation to a record outside the list are dropped");
  assert.deepEqual(body.edges, [
    { from: "person/al-shafii", to: "work/al-umm", type: "authored" },
    { from: "person/al-shafii", to: "person/malik-ibn-anas", type: "student_of", verified: true },
  ]);
  assert.deepEqual(body.relations, { authored: "Authored", student_of: "Studied under" });
  assert.equal(body.nodes[0].url, "https://islam.museum/en/person/al-shafii/");
  assert.deepEqual(body.nodes.map((n) => n.ties), [40, 30, 12], "each record says how many ties ranked it");
  assert.equal(body.truncated, false);
  assert.deepEqual(body.histogram.buckets.map((b) => [b.century_ah, b.count]), [[2, 1], [3, 1]]);
  const call = db.calls.find((c) => c.statement.includes("AS ties"));
  assert.equal(call.parameters.limit, 500);
  assert.ok(!call.parameters.types.includes("MENTIONS") && !call.parameters.types.includes("ABOUT"), "relations that only mention are left out by default");
  assert.ok(call.parameters.types.includes("STUDENT_OF"));
  assert.ok(!call.parameters.classes.includes("passage") && !call.parameters.classes.includes("source"), "verses, sources and media are not part of the default picture");
  assert.equal(call.maxExecutionTime, 15);

  forgetState();
  const withMentions = fakeNeo4j(BACKBONE([dot("al-shafii", "person", 40)], []));
  await ask(withMentions, "/v1/graph/backbone?includeMentions=true&nodeTypes=person");
  const c2 = withMentions.calls.find((c) => c.statement.includes("AS ties"));
  assert.ok(c2.parameters.types.includes("MENTIONS"));
  assert.deepEqual(c2.parameters.classes, ["person"]);
  assert.equal(c2.parameters.limit, 1000, "the default size");
});

test("the backbone checks its size and its filters", async () => {
  const db = fakeNeo4j(BACKBONE([], []));
  for (const [q, param] of [["limit=50", "limit"], ["limit=3001", "limit"], ["nodeTypes=dragon", "nodeTypes"], ["relTypes=not_a_relation", "relTypes"], ["includeMentions=maybe", "includeMentions"]]) {
    const res = await ask(db, `/v1/graph/backbone?${q}`);
    assert.equal(res.status, 400, q);
    assert.equal((await res.json()).error.param, param, q);
  }
  assert.ok(!db.calls.some((c) => c.statement.includes("AS ties")), "a refused request never reaches the database");
  const empty = await (await ask(db, "/v1/graph/backbone")).json();
  assert.deepEqual(empty.counts, { nodes: 0, edges: 0 });
});

test("the shape of the graph is three counts, named in the reader's language", async () => {
  const db = fakeNeo4j({
    "AS stubs": [{ class: "person", records: 120, stubs: 20 }, { class: "work", records: 40, stubs: 0 }],
    "AS relations": [{ from: "person", type: "student_of", to: "person", relations: 30 }, { from: "person", type: "authored", to: "work", relations: 25 }, { from: "work", type: "mentions", to: "person", relations: 60 }],
    "n.century_ah AS century_ah": [{ century_ah: 2, class: "person", records: 7 }, { century_ah: 3, class: "person", records: 9 }],
  });
  const res = await ask(db, "/v1/graph/shape?lang=ar");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.endpoint, "shape");
  assert.equal(body.dir, "rtl");
  assert.deepEqual(body.counts, { classes: 2, records: 140, stubs: 20, relation_types: 3, relations: 115 });
  assert.deepEqual(body.classes[0], { class: "person", label: "شخص", records: 100, stubs: 20 }, "wanted stubs are counted apart from records");
  assert.deepEqual(body.types.map((t) => [t.type, t.count]), [["mentions", 60], ["student_of", 30], ["authored", 25]]);
  assert.equal(body.relations[0].label, "تتلمذ على");
  assert.deepEqual(body.centuries, [{ century_ah: 2, class: "person", records: 7 }, { century_ah: 3, class: "person", records: 9 }]);
  assert.equal(db.calls.filter((c) => !c.statement.includes("vocabulary")).every((c) => Object.keys(c.parameters).length === 0), true, "the three counts take no parameters at all");
});

test("an export has an address that ends in its format, for programs that read the format from the address", async () => {
  const rows = RINGS(person("al-shafii"), [person("ahmad-ibn-hanbal")], [{ from: "person/ahmad-ibn-hanbal", to: "person/al-shafii", type: "student_of", verified: true, sources: ["source/a"] }]);
  const db = fakeNeo4j(rows);
  const first = await (await ask(db, "/v1/graph/neighborhood?slug=person/al-shafii&depth=1&lang=en")).json();
  const res = await ask(db, `/v1/graph/files/${first.queryHash}.graphml`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /graphml/);
  assert.equal(res.headers.get("access-control-allow-origin"), "*", "another site's page may load the file");
  const xml = await res.text();
  assert.match(xml, /<graphml/);
  assert.match(xml, /person\/ahmad-ibn-hanbal/);
  assert.match((await ask(db, `/v1/graph/files/${first.queryHash}.csv`)).headers.get("content-type"), /text\/csv/);
  assert.match((await ask(db, `/v1/graph/files/${first.queryHash}.jsonld`)).headers.get("content-type"), /ld\+json/);
  assert.match((await ask(db, `/v1/graph/files/${first.queryHash}.bib`)).headers.get("content-type"), /bibtex/);
  assert.equal((await ask(db, `/v1/graph/files/${first.queryHash}.exe`)).status, 404, "only the four formats");
  assert.equal((await ask(db, "/v1/graph/files/bm90LWEtdG9rZW4.graphml")).status, 400, "a token this service did not issue");
});

test("a lineage and a backbone can be exported by their token", async () => {
  const db = fakeNeo4j({ ...RINGS(person("al-shafii"), [person("malik-ibn-anas")], [{ from: "person/al-shafii", to: "person/malik-ibn-anas", type: "student_of", verified: true, sources: ["source/a"] }]),
    ...BACKBONE([dot("al-shafii", "person", 40), dot("malik-ibn-anas", "person", 30)], [{ from: "person/al-shafii", to: "person/malik-ibn-anas", type: "student_of", verified: true }]) });
  const lineage = await (await ask(db, "/v1/graph/lineage?scholar=person/al-shafii&lang=en")).json();
  const a = await ask(db, `/v1/graph/files/${lineage.queryHash}.graphml`);
  assert.equal(a.status, 200);
  assert.match(await a.text(), /person\/malik-ibn-anas/);
  const backbone = await (await ask(db, "/v1/graph/backbone?lang=en")).json();
  const b = await ask(db, `/v1/graph/export?queryHash=${backbone.queryHash}&format=csv`);
  assert.equal(b.status, 200);
  assert.match(await b.text(), /Studied under/, "a backbone's bare relations are named in the file");
});
