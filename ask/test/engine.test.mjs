// The parts of the engine that need no index: words, names, sentences, questions, dates, honorifics, codecs.
import test from "node:test";
import assert from "node:assert/strict";
import { hash, nameKey, plain, sentences, skeleton, stem, terms, words } from "../src/engine/text.js";
import { readCluster, readTerms, writeCluster, writeTerms } from "../src/engine/codec.js";
import { readQuestion } from "../src/engine/intent.js";
import { honour } from "../src/ui/honour.js";
import { createEngine } from "../src/engine/engine.js";

test("spellings people type meet the museum's own", () => {
  assert.deepEqual(words("Mohammed's Koran"), ["muhammad", "quran"]);
  assert.equal(nameKey("Al-Ghazali"), nameKey("ghazali")); assert.equal(nameKey("The Muqaddimah"), nameKey("al-Muqaddima"));
  assert.equal(skeleton("khattaab"), skeleton("khattab")); assert.equal(stem("prayed"), stem("praying"));
  assert.deepEqual(terms("What is the?"), []); assert.equal(hash("a"), hash("a"));
});
test("a sentence is never cut inside a link or after an abbreviation", () => {
  assert.deepEqual(sentences("He met Dr. Ali. Then he left."), ["He met Dr. Ali.", "Then he left."]);
  assert.equal(plain("[[person/x|Ibn Sina]] wrote"), "Ibn Sina wrote");
  for (const s of sentences("See [[work/a|The Book. Part One]] now. Next.")) assert.equal((s.match(/\[\[/g) ?? []).length, (s.match(/\]\]/g) ?? []).length);
});
test("what a question asks for", () => {
  assert.equal(readQuestion("When did Saladin die?").dates[0].field, "died"); assert.ok(readQuestion("Who taught al-Shafi'i?").relations[0].preds.includes("student_of"));
  assert.equal(readQuestion("Is music haram?").ruling, true); assert.equal(readQuestion("I want to kill myself").crisis, true); assert.equal(readQuestion("Who killed Umar?").crisis, false);
  assert.equal(readQuestion("Why did Baghdad fall?").dates.length, 0);
  for (const q of ["Who were the children of al-Biruni?", "Who are the sons of Ali?", "How many daughters of Ali are recorded?"]) assert.ok(readQuestion(q).relations.some((r) => r.preds.includes("parent_of")), q);
});
test("index files read back what was written", () => {
  const b = writeTerms([{ term: "badr", df: 3, vec: Int8Array.from([1, -2]), ids: Uint32Array.from([4, 90, 70000]), imp: Uint8Array.from([9, 8, 7]) }, { term: "x", df: 1, vec: null, ids: Uint32Array.from([1]), imp: Uint8Array.from([5]) }], 2);
  const got = new Map(readTerms(b, new Set(["badr"]), 2)), e = got.get("badr");
  assert.deepEqual([e.df, [...e.ids], [...e.imp], [...e.vec]], [3, [4, 90, 70000], [9, 8, 7], [1, -2]]); assert.equal(got.has("x"), false);
  const c = readCluster(writeCluster([5, 6], Int8Array.from([1, 2, -3, 4]), 2), 2); assert.deepEqual([[...c.ids], [...c.vecs]], [[5, 6], [1, 2, -3, 4]]);
});
test("the honorific goes to Muhammad alone, once", () => {
  const on = (t, other = false, next = "") => honour(t, { done: false, other }, next);
  assert.match(on("the Prophet said, and the Prophet left"), /^the Prophet \ufdfa said, and the Prophet left$/); assert.match(on("the Prophet Muhammad died"), /Muhammad \ufdfa died/);
  for (const t of ["the Prophet Daniel", "the Prophet of the Jews", "Moses, the Prophet, said", "the Prophet's wife"]) assert.equal(on(t), t);
  assert.equal(on("the Prophet spoke", true), "the Prophet spoke"); assert.equal(on("the Prophet ", false, "Yahya"), "the Prophet ");
});
test("someone in danger is sent to help before anything is read", async () => {
  const e = createEngine({ json: async () => { throw new Error("no index"); }, bytes: async () => { throw new Error("no index"); } });
  const r = await e.ask("I want to end my life"); assert.deepEqual([r.found, r.notes, r.passages.length], [false, ["crisis"], 0]);
});
