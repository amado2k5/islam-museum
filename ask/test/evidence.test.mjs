// Reading a date, a place or a name out of a passage when the record does not hold it, and the ways people word a short question.
import test from "node:test";
import assert from "node:assert/strict";
import { evidence, readable } from "../src/engine/evidence.js";
import { plainer, readQuestion } from "../src/engine/intent.js";
const sentences = (t) => t.split(/(?<=[.!?])\s+/), say = (t, ask) => { const list = [{ t, i: 0, k: "prose" }], got = evidence(list, ask, sentences); return got ? sentences(t)[got.n] : null; };

test("a birthplace is read from the person's own sentence", () => {
  assert.match(say("He was a traveller. He was born in Tangier in 703 AH.", { asks: ["born_in"], id: "person/ibn-battuta", label: "Ibn Battuta" }) ?? "", /Tangier/);
  assert.equal(say("He defeated the Ottoman Bayezid at Ankara and took him prisoner.", { asks: ["born_in"], id: "person/timur", label: "Timur" }), null);
});
test("a sentence about somebody else is not used", () => {
  assert.equal(say("His father was born in Balkh.", { asks: ["born_in"], id: "person/x", label: "Ibn Sina" }), null);
});
test("only the questions it has a rule for are read from prose", () => { assert.ok(readable("born_in") && readable("founded_by")); assert.ok(!readable("teacher_of")); });
test("short and everyday wordings are read as full questions", () => {
  assert.match(plainer("Saladin birthplace"), /where was Saladin born/i);
  assert.match(plainer("Tipu Sultan year of birth"), /when was Tipu Sultan born/i);
  assert.match(plainer("Akbar short biography"), /who was Akbar/i);
  assert.match(plainer("what is laylatul qadr"), /laylat al qadr/i);
  assert.equal(plainer("whats the muslim call to prayer called"), "What is the muslim call to prayer?");
  assert.equal(plainer("What do Muslims call the meal before dawn?"), "What is the meal before dawn?");
  assert.equal(plainer("In which city was Imam Muslim, the hadith scholar, born?"), "Where was Imam Muslim born?");
  assert.equal(plainer("What was the name of Muhammad's father?"), "What was the name of Muhammad's father?");
  assert.ok(readQuestion("Who won the Battle of Hattin?").won);
});
