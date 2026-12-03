// The MCP endpoint, in both protocol eras, against a stand-in database.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { forgetState, handleRequest } from "../src/index.js";
import { INSTRUCTIONS, LEGACY, MODERN, TOOLS, decodeHeaderValue } from "../src/mcp.js";
import { ENV, fakeNeo4j, person } from "./fake-neo4j.mjs";

beforeEach(() => forgetState());
const SEARCH = { "db.index.fulltext.queryNodes": [{ node: person("al-shafii", { summary: "Jurist of Quraysh." }), score: 4.2 }] };
const META = { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" }, "io.modelcontextprotocol/clientCapabilities": {} };

function modern(db, method, params = {}, { headers = {}, meta = META } = {}) {
  const h = { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2026-07-28", "mcp-method": method, ...(method === "tools/call" ? { "mcp-name": params.name } : {}), ...headers };
  for (const k of Object.keys(h)) if (h[k] === null) delete h[k];
  return handleRequest(new Request("https://api.islam.museum/v1/graph/mcp", { method: "POST", headers: h, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: meta } }) }), ENV, {}, { fetch: db.fetch });
}
function legacy(db, method, params, headers = {}) {
  return handleRequest(new Request("https://api.islam.museum/v1/graph/mcp", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ jsonrpc: "2.0", ...(method.startsWith("notifications/") ? {} : { id: 7 }), method, ...(params ? { params } : {}) }) }), ENV, {}, { fetch: db.fetch });
}

test("server/discover names the versions, the tools capability and the guidance, without touching the database", async () => {
  const db = fakeNeo4j();
  const res = await modern(db, "server/discover");
  assert.equal(res.status, 200);
  const { result } = await res.json();
  assert.equal(result.resultType, "complete");
  assert.deepEqual(result.supportedVersions, [...MODERN, ...LEGACY]);
  assert.deepEqual(result.capabilities, { tools: { listChanged: false } });
  assert.equal(result.instructions, INSTRUCTIONS);
  assert.equal(result._meta["io.modelcontextprotocol/serverInfo"].name, "islam-museum-graph");
  assert.equal(result.cacheScope, "public");
  assert.equal(db.calls.length, 0);
});

test("tools/list returns the six read-only tools in a fixed order, each with a schema", async () => {
  const { result } = await (await modern(fakeNeo4j(), "tools/list")).json();
  assert.deepEqual(result.tools.map((t) => t.name), ["find_entity", "get_entity_neighborhood", "find_historical_connection", "trace_intellectual_lineage", "explore_arabic_root_history", "compare_scholarly_viewpoints"]);
  for (const t of result.tools) {
    assert.equal(t.inputSchema.type, "object");
    assert.equal(t.inputSchema.additionalProperties, false);
    assert.equal(t.annotations.readOnlyHint, true);
    assert.ok(t.description.length > 40 && !("run" in t));
    assert.match(t.name, /^[a-z_]+$/);
  }
  assert.equal(result.ttlMs, 3_600_000);
});

test("tools/call returns the answer as structured content and as text", async () => {
  const db = fakeNeo4j(SEARCH);
  const res = await modern(db, "tools/call", { name: "find_entity", arguments: { query: "الشافعي", lang: "en" } });
  assert.equal(res.status, 200);
  const { result } = await res.json();
  assert.equal(result.isError, false);
  assert.equal(result.structuredContent.results[0].id, "person/al-shafii");
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
  assert.equal(db.calls.find((c) => c.statement.includes("fulltext")).parameters.q, "(الشافعي^2 OR الشافعي*)");
});

test("a wrong argument or a missing record is a tool error the model can read; an unknown tool is a protocol error", async () => {
  const bad = await (await modern(fakeNeo4j(), "tools/call", { name: "get_entity_neighborhood", arguments: { slug: "al-shafii" } })).json();
  assert.equal(bad.result.isError, true);
  assert.match(bad.result.content[0].text, /class\/slug/);
  const down = await (await modern(fakeNeo4j({}, { status: 503 }), "tools/call", { name: "find_entity", arguments: { query: "x" } })).json();
  assert.equal(down.result.isError, true);
  const unknown = await modern(fakeNeo4j(), "tools/call", { name: "drop_database", arguments: {} });
  assert.equal(unknown.status, 400);
  assert.equal((await unknown.json()).error.code, -32602);
});

test("the headers must agree with the body, and the version must be one the server speaks", async () => {
  const db = fakeNeo4j();
  const cases = [
    [await modern(db, "tools/list", {}, { headers: { "mcp-method": "tools/call" } }), 400, -32020],
    [await modern(db, "tools/list", {}, { headers: { "mcp-method": null } }), 400, -32020],
    [await modern(db, "tools/list", {}, { headers: { "mcp-protocol-version": null } }), 400, -32020],
    [await modern(db, "tools/call", { name: "find_entity", arguments: { query: "x" } }, { headers: { "mcp-name": "other" } }), 400, -32020],
    [await modern(db, "tools/list", {}, { headers: { "mcp-protocol-version": "2030-01-01" }, meta: { ...META, "io.modelcontextprotocol/protocolVersion": "2030-01-01" } }), 400, -32022],
    [await modern(db, "resources/list"), 404, -32601],
  ];
  for (const [res, status, code] of cases) {
    assert.equal(res.status, status);
    const body = await res.json();
    assert.equal(body.error.code, code);
    if (code === -32022) assert.deepEqual(body.error.data, { supported: [...MODERN, ...LEGACY], requested: "2030-01-01" });
  }
  assert.equal(decodeHeaderValue("=?base64?SGVsbG8sIOS4lueVjA==?="), "Hello, 世界");
  assert.equal(decodeHeaderValue("find_entity"), "find_entity");
});

test("a client that opens with the old handshake is answered as that handshake expects", async () => {
  const db = fakeNeo4j(SEARCH);
  const init = await (await legacy(db, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "old", version: "1" } })).json();
  assert.equal(init.result.protocolVersion, "2025-06-18");
  assert.equal(init.result.serverInfo.name, "islam-museum-graph");
  assert.deepEqual(init.result.capabilities, { tools: { listChanged: false } });
  assert.equal((await (await legacy(db, "initialize", { protocolVersion: "2024-11-05" })).json()).result.protocolVersion, LEGACY[0], "an older version is answered with the newest handshake version");
  const note = await legacy(db, "notifications/initialized");
  assert.equal(note.status, 202);
  assert.equal(await note.text(), "");
  assert.deepEqual((await (await legacy(db, "ping", undefined, { "mcp-protocol-version": "2025-06-18" })).json()).result, {});
  const list = await (await legacy(db, "tools/list", undefined, { "mcp-protocol-version": "2025-06-18" })).json();
  assert.equal(list.result.tools.length, TOOLS.length);
  const call = await (await legacy(db, "tools/call", { name: "find_entity", arguments: { query: "shafii" } }, { "mcp-protocol-version": "2025-11-25" })).json();
  assert.equal(call.result.structuredContent.results[0].id, "person/al-shafii");
  const unknown = await legacy(db, "prompts/list");
  assert.equal(unknown.status, 200);
  assert.equal((await unknown.json()).error.code, -32601);
});

test("no session, no stream: GET and DELETE are refused, a foreign Origin form is refused, a body that is not one request is refused", async () => {
  const db = fakeNeo4j();
  const at = (init) => handleRequest(new Request("https://api.islam.museum/v1/graph/mcp", init), ENV, {}, { fetch: db.fetch });
  for (const method of ["GET", "DELETE"]) {
    const res = await at({ method });
    assert.equal(res.status, 405);
    assert.match(res.headers.get("allow"), /POST/);
  }
  assert.equal((await at({ method: "POST", headers: { origin: "null" }, body: "{}" })).status, 403);
  assert.equal((await at({ method: "POST", body: "not json" })).status, 400);
  assert.equal((await at({ method: "POST", body: "[]" })).status, 400);
  const ok = await at({ method: "POST", headers: { origin: "https://claude.ai", "mcp-protocol-version": "2026-07-28", "mcp-method": "server/discover" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "server/discover", params: { _meta: META } }) });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("mcp-session-id"), null);
  assert.equal(ok.headers.get("cache-control"), "no-store");
});

test("lineage reads student_of with the arrow for teachers and against it for students", async () => {
  const a = person("al-shafii"), teacher = person("malik-ibn-anas"), student = person("ahmad-ibn-hanbal");
  const db = fakeNeo4j({
    "AS centre": [{ centre: a, rings: [[teacher, student], [], []], edges: [{ from: a.id, to: teacher.id, type: "student_of", verified: true }, { from: student.id, to: a.id, type: "student_of", verified: true }] }],
  });
  const { result } = await (await modern(db, "tools/call", { name: "trace_intellectual_lineage", arguments: { scholar: "person/al-shafii", lang: "en" } })).json();
  assert.deepEqual(result.structuredContent.teachers, [["person/malik-ibn-anas"]]);
  assert.deepEqual(result.structuredContent.students, [["person/ahmad-ibn-hanbal"]]);
  forgetState();
  const only = await (await modern(db, "tools/call", { name: "trace_intellectual_lineage", arguments: { scholar: "person/al-shafii", direction: "teachers" } })).json();
  assert.deepEqual(only.result.structuredContent.students, []);
  assert.deepEqual(only.result.structuredContent.nodes.map((n) => n.id).sort(), ["person/al-shafii", "person/malik-ibn-anas"]);
});
