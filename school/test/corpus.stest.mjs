// The full-corpus browser loops are split across CI jobs; these tests hold the split and its proof together.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { LOOPS, digest, parseShard, sliceOf } from "./e2e/corpus.mjs";
import { coverageProblems } from "../tools/corpus-coverage.mjs";

const pages = Array.from({ length: 101 }, (_, i) => `/en/page-${i}/`);
const reports = (shards, change = (entries) => entries) =>
  Object.fromEntries(Array.from({ length: shards }, (_, i) => {
    const mine = sliceOf(pages, { shard: i + 1, of: shards });
    const entries = LOOPS.map((l) => ({ ...l, shard: i + 1, of: shards, list: digest(pages), count: mine.length, checked: digest(mine) }));
    return [`shard${i + 1}`, JSON.stringify(change(entries, i + 1))];
  }));

test("shards of any number cover every page once", () => {
  for (const of of [1, 2, 7, 8, 101, 130]) {
    const all = Array.from({ length: of }, (_, i) => sliceOf(pages, { shard: i + 1, of })).flat();
    assert.deepEqual([...all].sort(), [...pages].sort(), `${of} shards`);
  }
  assert.deepEqual(parseShard(undefined), { shard: 1, of: 1 });
  assert.deepEqual(parseShard("3/8"), { shard: 3, of: 8 });
  for (const bad of ["0/8", "9/8", "3", "3/0", "a/b"]) assert.throws(() => parseShard(bad), bad);
});

test("complete reports pass, and each kind of gap is refused", () => {
  assert.deepEqual(coverageProblems(pages, reports(8), 8), []);
  const refused = (outputs, message) => assert.match(coverageProblems(pages, outputs, 8).join("\n"), message);
  const without = reports(8); delete without.shard5;
  refused(without, /shard5: reported nothing/);
  refused({ ...reports(8), shard9: "[]" }, /should not exist/);
  refused(reports(8, (e, n) => (n === 2 ? e.slice(1) : e)), /shard2, a11y \(desktop\): missing/);
  refused(reports(8, (e, n) => (n === 2 ? [...e, e[0]] : e)), /reported twice/);
  refused(reports(8, (e, n) => (n === 3 ? e.map((x) => ({ ...x, count: x.count - 1, checked: digest(pages.slice(1, x.count)) })) : e)), /not exactly its/);
  refused(reports(8, (e, n) => (n === 4 ? e.map((x) => ({ ...x, list: digest(pages.slice(1)) })) : e)), /another page list/);
  refused(reports(8, (e, n) => (n === 6 ? e.map((x) => ({ ...x, shard: 1 })) : e)), /says it is shard 1\/8/);
  // A page visited twice in place of another keeps the count and still changes the digest.
  const mine = sliceOf(pages, { shard: 1, of: 8 });
  refused(reports(8, (e, n) => (n === 1 ? e.map((x) => ({ ...x, checked: digest([mine[0], ...mine.slice(0, -1)]) })) : e)), /shard1, .*not exactly its/);
});

test("the workflow's matrix, outputs and coverage check name the same shards", () => {
  const { jobs } = parse(readFileSync(new URL("../../.github/workflows/school-ci.yml", import.meta.url), "utf8"));
  const shards = jobs.corpus.strategy.matrix.shard;
  assert.deepEqual(shards, shards.map((_, i) => i + 1));
  assert.equal(jobs.corpus.strategy["fail-fast"], false);
  assert.deepEqual(Object.keys(jobs.corpus.outputs), shards.map((n) => `shard${n}`));
  assert.deepEqual(jobs.coverage.needs, ["check", "corpus"]);
  const verify = jobs.coverage.steps.find((s) => s.run?.includes("corpus-coverage.mjs verify"));
  assert.equal(Number(verify.env.SHARDS), shards.length);
  assert.equal(jobs.check.steps.find((s) => s.run?.includes("npm run e2e")).env.SCHOOL_E2E_CORPUS, "skip");
  assert.equal(jobs.corpus.steps.find((s) => s.run?.includes("npm run e2e")).env.SCHOOL_E2E_CORPUS, "only");
});
