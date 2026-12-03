// Shaping rows into answers.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/shape.js";
import { VOCAB } from "./fake-neo4j.mjs";

test("a node carries its page and record addresses, and leaves nulls out", () => {
  const n = S.shapeNode({ id: "person/al-shafii", class: "person", label: "الشافعي", label_lang: "ar", label_ar: "الشافعي", label_en: null, death_year_ah: 204, century_ah: 3, ah_derived: true, lat: 30.0, lon: 31.2, sources: [] }, "ar");
  assert.equal(n.url, "https://islam.museum/ar/person/al-shafii/");
  assert.equal(n.record, "https://api.islam.museum/api/v1/person/al-shafii.json");
  assert.deepEqual(n.dates, { death_ah: 204, century_ah: 3, ah_derived: true });
  assert.deepEqual(n.coordinates, [30.0, 31.2]);
  assert.ok(!("label_en" in n) && !("sources" in n) && !("kind" in n));
  const stub = S.shapeNode({ id: "person/wanted", class: "person", stub: true, label: "wanted" }, "en");
  assert.ok(stub.stub && !("url" in stub) && !("record" in stub), "a wanted stub has no page to link");
});

test("a path reads from its first record to its last, naming a backwards step by the inverse", () => {
  const edges = [{ from: "person/b", to: "person/a", type: "student_of", verified: true, sources: ["source/x"] }, { from: "person/b", to: "work/w", type: "authored" }];
  const steps = S.steps(["person/a", "person/b", "work/w"], edges, VOCAB, "en");
  assert.deepEqual(steps.map((s) => [s.relation, s.direction, s.label]), [["teacher_of", "inverse", "Taught"], ["authored", "forward", "Authored"]]);
  assert.deepEqual(steps[0].sources, ["source/x"]);
  assert.equal(S.steps(["person/a", "person/b"], edges, VOCAB, "ar")[0].label, "درّس");
  assert.equal(S.predicateLabel(VOCAB, "authored", "ur"), "Authored", "a name the language lacks falls back to English");
});

test("citations gather the relations' sources first, then the records', and the markers inside summaries", () => {
  const ids = S.sourceIds([{ sources: ["source/b"], summary: "x {cite:c p. 28} y {cite:b 3}" }], [{ sources: ["source/a"] }]);
  assert.deepEqual(ids, ["source/a", "source/b", "source/c"]);
  const s = S.shapeSource({ id: "source/a", title: "Al-Risala", author: "al-Shafi'i", issued_year: 1938, publisher: "Halabi" });
  assert.equal(s.reference, "al-Shafi'i. (1938). Al-Risala. Halabi");
});

test("the century histogram counts dated records by Hijri century and undated ones apart", () => {
  const h = S.histogram([{ dates: { century_ah: 2 } }, { dates: { century_ah: 2 } }, { dates: { century_ah: 3 } }, {}]);
  assert.deepEqual(h, { buckets: [{ century_ah: 2, from_ah: 101, to_ah: 200, count: 2 }, { century_ah: 3, from_ah: 201, to_ah: 300, count: 1 }], undated: 1 });
});

test("a query hash is the query, and survives Arabic", () => {
  const q = { root: "إجماع", depth: 2, lang: "ar", limit: null };
  const token = S.queryHash("lexicon-bridge", q);
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(S.readQueryHash(token), { endpoint: "lexicon-bridge", query: { depth: 2, lang: "ar", root: "إجماع" } });
  assert.equal(S.readQueryHash("not-a-token"), null);
  assert.equal(S.queryHash("path", { b: 1, a: 2 }), S.queryHash("path", { a: 2, b: 1 }), "parameter order does not matter");
});

test("parallel paths do not repeat an edge", () => {
  const e = { from: "a/x", to: "b/y", type: "mentions" };
  assert.equal(S.uniqueEdges([e, { ...e }, { ...e, role: "r" }]).length, 2);
});
