// What the school is willing to say about learning (plan section 9): visited, finished,
// practice, explain, apply and later are different claims and must not blur into "mastered".
import { test } from "node:test";
import assert from "node:assert/strict";
import { addAttempt, outcomeState, nextDue, dueNow, today, INTERVALS } from "../src/client/evidence.js";

const own = (rec, context, day, app = true) => addAttempt(rec, { context, own: true, app, day });
const helped = (rec, context, day) => addAttempt(rec, { context, own: false, day });

test("nothing tried is nothing claimed", () => {
  assert.equal(outcomeState(undefined), "none");
  assert.equal(outcomeState({}), "none");
  assert.equal(outcomeState({ c: [], h: 0 }), "none");
});

test("an answer reached with a hint or after seeing the answer is practice only", () => {
  let r = helped(undefined, "l1.transfer", 100);
  assert.equal(outcomeState(r), "practice");
  r = helped(r, "l1.transfer", 100);
  r = helped(r, "l1.transfer:retry", 101);
  assert.equal(outcomeState(r), "practice", "more help never adds up to an unaided answer");
});

test("one unaided answer lets the learner say they can explain it", () => {
  assert.equal(outcomeState(own(undefined, "l1.transfer", 100)), "explain");
});

test("the same situation twice is still one situation", () => {
  let r = own(undefined, "l1.transfer", 100);
  r = own(r, "l1.transfer", 100);
  r = own(r, "l1.transfer", 103);
  assert.equal(r.c.length, 1);
  assert.equal(outcomeState(r), "explain");
});

test("two unaided answers in different situations, one an application, is apply", () => {
  let r = own(undefined, "l1.transfer", 100);
  r = own(r, "l1.transfer:retry", 100);
  assert.equal(outcomeState(r), "apply");
});

test("two different situations with no application is not apply", () => {
  let r = own(undefined, "u1.cb.1", 100, false);
  r = own(r, "u1.ca.4", 100, false);
  assert.equal(outcomeState(r), "explain");
});

test("remembered later needs a further unaided answer at least seven days on", () => {
  let r = own(undefined, "l1.transfer", 100);
  r = own(r, "l1.transfer:retry", 106);
  assert.equal(outcomeState(r), "apply", "six days is not yet later");
  r = own(r, "u1.ca.4", 107);
  assert.equal(outcomeState(r), "later");
  // The same situation again after a week also counts as remembering it.
  let s = own(undefined, "l1.transfer", 100);
  s = own(s, "l1.transfer", 108);
  assert.equal(outcomeState(s), "later");
});

test("help after success does not take the success away, and success after help counts", () => {
  let r = own(undefined, "l1.transfer", 100);
  r = helped(r, "u1.ca.4", 101);
  assert.equal(outcomeState(r), "explain");
  let s = helped(undefined, "l1.transfer", 100);
  s = own(s, "l1.transfer:retry", 100);
  assert.equal(outcomeState(s), "explain");
});

test("the record stays small and holds no answers", () => {
  let r;
  for (let i = 0; i < 40; i++) r = own(r, `ctx${i}`, 100 + i);
  assert.ok(r.c.length <= 6, "at most six entries per outcome");
  assert.equal(r.c[0][0], "ctx0", "the first success is kept, so later can still be judged");
  for (let i = 0; i < 300; i++) r = helped(r, "x", 200);
  assert.ok(r.h <= 99);
  assert.ok(JSON.stringify(r).length < 200);
  for (const entry of r.c) assert.deepEqual(entry.map((x) => typeof x), ["string", "number", "number"]);
});

test("days are whole days: no time of day is ever kept", () => {
  assert.equal(today(0), 0);
  assert.equal(today(86399999), 0);
  assert.equal(today(86400000), 1);
  assert.ok(Number.isInteger(today()));
});

test("review comes back after 1, 3, 7, 14 and 30 days, then stops", () => {
  assert.deepEqual(INTERVALS, [1, 3, 7, 14, 30]);
  let entry = [101, 0]; // due the day after the lesson
  const seen = [];
  let day = 101;
  while (entry) { entry = nextDue(entry, "got", day); if (entry) { seen.push(entry[0] - day); day = entry[0]; } }
  assert.deepEqual(seen, [3, 7, 14, 30]);
});

test("needing help brings a question back tomorrow and one step earlier", () => {
  assert.deepEqual(nextDue([110, 3], "help", 110), [111, 2]);
  assert.deepEqual(nextDue([110, 0], "help", 110), [111, 0]);
  assert.deepEqual(nextDue([110, 2], "later", 110), [111, 2], "\"ask me later\" changes nothing but the day");
  assert.deepEqual(nextDue(undefined, "got", 50), [53, 1]);
});

test("at most three review questions are offered at once, oldest first", () => {
  const due = { a: [90, 0], b: [100, 1], c: [95, 0], d: [101, 0], e: [99, 2] };
  assert.deepEqual(dueNow(due, 100), ["a", "c", "e"]);
  assert.deepEqual(dueNow(due, 100, 99), ["a", "c", "e", "b"]);
  assert.deepEqual(dueNow({}, 100), []);
  assert.deepEqual(dueNow(undefined, 100), []);
  assert.deepEqual(dueNow({ bad: "x", ok: [1, 0] }, 100), ["ok"], "a damaged entry is skipped");
});
