import { test } from "node:test";
import assert from "node:assert/strict";
import { lessonLength, unitMinutes } from "../src/lib/times.mjs";

const course = (minutes) => ({
  lessonRecords: minutes.map((m) => ({ unit: "u1", minutes: m })),
});

test("a course's lesson length is the one most of its lessons have, and courses that differ give a range", () => {
  assert.equal(lessonLength([course([15, 15, 10])]), "15");
  assert.equal(lessonLength([course([20, 20]), course([15, 15])]), "15 to 20");
});

test("a unit's time is its lessons, its investigation and one ten-minute check", () => {
  assert.equal(unitMinutes(course([15, 15, 15, 15]), { id: "u1", investigation: { minutes: 20 } }), 90);
  assert.equal(unitMinutes(course([20, 20, 20, 20]), { id: "u1", investigation: { minutes: 30 } }), 120);
});
