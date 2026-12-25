// The model's server is never needed: every way it can fail leaves the search as it was.
import test from "node:test";
import assert from "node:assert/strict";
import { remoteEmbed, waker } from "../src/engine/deep.js";

test("a good answer is scaled to length one and asked once", async () => {
  let calls = 0; const e = remoteEmbed(async () => { calls++; return [3, 4]; });
  assert.deepEqual([...(await e("q", 2))].map((x) => +x.toFixed(1)), [0.6, 0.8]); await e("q", 2); assert.equal(calls, 1);
});
test("an error, a wrong shape, nonsense or silence gives null", async () => {
  for (const call of [async () => { throw new Error("503"); }, async () => [1], async () => [NaN, 1], async () => [0, 0], async () => undefined, () => new Promise(() => {})])
    assert.equal(await remoteEmbed(call, { timeout: 20 })("q", 2), null);
});
test("after a failure the server is left alone for a minute, then tried again", async () => {
  let calls = 0, at = 0; const e = remoteEmbed(async () => { if (!calls++) throw new Error("asleep"); return [1, 0]; }, { now: () => at });
  assert.equal(await e("a", 2), null); assert.equal(await e("b", 2), null); assert.equal(calls, 1);
  at = 60_001; assert.ok(await e("a", 2)); assert.equal(calls, 2);
});
test("the model is woken at once, then only after a gap, and a failed wake is ignored", async () => {
  let calls = 0, at = 0; const rouse = waker(async () => { calls++; throw new Error("down"); }, { gap: 45_000, now: () => at });
  rouse(); rouse(); at = 44_999; rouse(); await new Promise(setImmediate); assert.equal(calls, 1);
  at = 45_000; rouse(); await new Promise(setImmediate); assert.equal(calls, 2);
});
