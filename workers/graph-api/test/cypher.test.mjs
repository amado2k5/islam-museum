// The statements: fixed text, and the two things ever written into one are checked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as Q from "../src/cypher.js";

test("a path statement takes only whole hop counts in range and plain relationship types", () => {
  const s = Q.path({ relTypes: ["STUDENT_OF", "AUTHORED"], maxHops: 4, all: false });
  assert.match(s, /shortestPath\(\(a\)-\[:STUDENT_OF\|AUTHORED\*\.\.4\]-\(b\)\)/);
  assert.match(Q.path({ relTypes: ["STUDENT_OF"], maxHops: 6, all: true }), /allShortestPaths/);
  for (const maxHops of [0, 7, 2.5, "3", NaN]) assert.throws(() => Q.path({ relTypes: ["STUDENT_OF"], maxHops, all: false }));
  for (const t of ["student_of", "A|B", "A]-(x)", "", "A B"]) assert.throws(() => Q.path({ relTypes: [t], maxHops: 2, all: false }), t);
  assert.throws(() => Q.path({ relTypes: [], maxHops: 2, all: false }));
});

test("the neighbourhood statement is built for 1 to 4 rings and nothing else", () => {
  for (const rings of [1, 2, 3, 4]) {
    const s = Q.neighbourhood(rings);
    assert.equal((s.match(/LIMIT \$cap\d/g) ?? []).length, rings);
    assert.ok(!s.includes("undefined"));
  }
  assert.throws(() => Q.neighbourhood(5));
  assert.throws(() => Q.neighbourhood(0));
});

test("the Worker writes nothing but the keep-alive", () => {
  // Every statement the Worker can send is in cypher.js, plus the one state read in index.js.
  const text = readFileSync(new URL("../src/cypher.js", import.meta.url), "utf8") + readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
  const statements = [...text.matchAll(/`([^`]*\b(?:MATCH|MERGE|CALL|UNWIND|RETURN)\b[^`]*)`/g)].map((m) => m[1]);
  assert.ok(statements.length >= 8, "the statements were found");
  const writes = statements.filter((s) => /\b(CREATE|MERGE|DELETE|REMOVE|DROP|LOAD CSV)\b|\bSET\s+[a-z]/i.test(s));
  assert.equal(writes.length, 1, `only the heartbeat writes: ${writes.map((w) => w.slice(0, 60)).join(" || ")}`);
  assert.match(writes[0], /MERGE \(h:Heartbeat \{id: 'keepalive'\}\) SET h\.lastPing = timestamp\(\)/);
  for (const dir of ["handlers.js", "mcp.js", "export.js", "shape.js", "params.js", "neo4j.js"]) {
    const src = readFileSync(new URL(`../src/${dir}`, import.meta.url), "utf8");
    assert.ok(!/\b(MERGE|DETACH DELETE|CREATE \()/.test(src), `${dir} holds no Cypher that writes`);
  }
});

test("the structural links are never walked by name", () => {
  assert.ok(Q.WEAK.every((t) => /^[A-Z_]+$/.test(t)));
  assert.match(Q.SUBGRAPH, /NOT type\(r\) IN \['HAS_PERSPECTIVE', 'HAS_HOLDER'\]/);
});
