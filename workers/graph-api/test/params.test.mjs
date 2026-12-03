// What a request may say, and what is refused. Run: node --test workers/graph-api/test/
import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../src/params.js";
import { VOCAB } from "./fake-neo4j.mjs";

test("a record id is class/slug, and nothing else gets through", () => {
  assert.equal(P.entityId("Person/Al-Shafii", "slug"), "person/al-shafii");
  assert.equal(P.entityId("ijma", "termSlug", "concept"), "concept/ijma");
  assert.equal(P.entityId(" person/x\n", "slug"), "person/x", "space around an id is dropped, never inside it");
  for (const bad of ["", "al-shafii", "person/", "person/al shafii", "person/x'}) DETACH DELETE n //", "person/../x", "p/x/y", "person/x\ny"]) {
    assert.throws(() => P.entityId(bad, "slug"), P.BadRequest, bad);
  }
});

test("language, numbers and booleans are checked against closed forms", () => {
  assert.equal(P.lang(undefined), "ar");
  assert.equal(P.lang("UR"), "ur");
  assert.throws(() => P.lang("de"), P.BadRequest);
  assert.equal(P.int(undefined, "depth", 1, 3, 2), 2);
  assert.equal(P.int("3", "depth", 1, 3, 2), 3);
  for (const bad of ["4", "0", "2.5", "1e1", "two", "1; MATCH (n)"]) assert.throws(() => P.int(bad, "depth", 1, 3, 2), P.BadRequest, bad);
  assert.equal(P.bool("true", "x"), true);
  assert.equal(P.bool(undefined, "x"), false);
  assert.throws(() => P.bool("maybe", "x"), P.BadRequest);
});

test("relations are named from the vocabulary: predicates, inverse names, groups and the specification's names", () => {
  assert.equal(P.relationTypes([], VOCAB), null);
  assert.deepEqual(P.relationTypes(["student_of"], VOCAB), ["STUDENT_OF"]);
  assert.deepEqual(P.relationTypes(["teacher_of"], VOCAB), ["STUDENT_OF"], "an inverse name means the same stored edge");
  assert.deepEqual(P.relationTypes(["STUDIED_UNDER", "taught"], VOCAB), ["STUDENT_OF"]);
  assert.deepEqual(P.relationTypes(["teacher-student", "cited_in"], VOCAB).sort(), ["ABOUT", "MENTIONS", "STUDENT_OF"]);
  assert.deepEqual(P.relationTypes(["influence"], VOCAB), ["INFLUENCED"], "a group keeps only the predicates the graph has");
  for (const bad of ["knows", "STUDENT_OF|AUTHORED", "student_of]-(x)", "has_holder", "has_perspective"]) assert.throws(() => P.relationTypes([bad], VOCAB), P.BadRequest, bad);
});

test("classes are named from the vocabulary, with the workbench's words for them", () => {
  assert.deepEqual(P.classes(["scholars", "texts"], VOCAB), ["person", "work"]);
  assert.throws(() => P.classes(["dragon"], VOCAB), P.BadRequest);
});

test("search text keeps letters of any script and drops everything the index reads as syntax", () => {
  assert.equal(P.searchText("الشافعي", "q"), "الشافعي");
  assert.equal(P.searchText('Ibn  Sina"~2 AND (x OR *:*) NOT y', "q"), "ibn sina 2 and x or not y", "operators become plain words");
  assert.throws(() => P.searchText("***", "q"), P.BadRequest);
  assert.ok(P.searchText("a".repeat(500), "q").length <= 80);
});
