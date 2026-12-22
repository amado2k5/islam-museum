// Questions in several steps, on a small made-up set of cards.
import test from "node:test";
import assert from "node:assert/strict";
import { chain, era, isChained, kin, leftover, yearOf } from "../src/engine/chain.js";

const one = (id, l) => [1, [[id, l]]];
const CARDS = [
  { id: "work/book", l: "Book", c: "work", f: { authored_by: one("person/writer", "Writer") } },
  { id: "person/writer", l: "Writer", c: "person", dt: { born: "810 CE", died: "870 CE" }, f: { died_in: one("place/town", "Town"), student_of: one("person/master", "Master"), child_of: [2, [["person/dad", "Dad", "m"], ["person/mum", "Mum", "f"]]], teacher_of: [2, [["person/a", "A"], ["person/b", "B"]]] } },
  { id: "person/master", l: "Master", c: "person", dt: { born: "about 780 CE", died: "840 CE" }, f: { died_in: one("place/town", "Town") } },
  { id: "person/dad", l: "Dad", c: "person", dt: { died: "between 820 CE and 830 CE" }, f: {} },
  { id: "place/town", l: "Town", c: "place", f: { ruled_by: one("person/king", "King"), part_of: one("place/land", "Egypt") } },
  { id: "place/land", l: "Egypt", c: "place", f: {} }, { id: "person/king", l: "King", c: "person", f: {} },
  { id: "person/scholar", l: "Scholar", c: "person", f: { child_of: [1, [["person/chief", "Chief", "m"]]], parent_of: [3, [["person/son", "Son", "m"], ["person/girl", "Girl", "f"], ["person/other", "Other", ""]]], died_in: one("place/town", "Town") } },
  { id: "person/chief", l: "Chief", c: "person", f: { died_in: one("place/hill", "Hill") } }, { id: "place/hill", l: "Hill", c: "place", f: {} },
  { id: "event/old", l: "Old War", c: "event", dt: { start: "31 BCE" }, f: {} }, { id: "event/older", l: "Older War", c: "event", dt: { start: "480 BCE" }, f: {} },
  { id: "event/fight", l: "Fight", c: "event", dt: { start: "900 CE" }, f: {} },
];
const tools = { byId: async (id) => CARDS.find((c) => c.id === id) ?? null, find: async (p) => { const w = p.replace(/^(the|a) /, "").trim(); const c = CARDS.find((x) => x.l.toLowerCase() === w); return c ? [{ s: 40, card: c }] : []; } };
const said = async (q) => { const r = await chain(q, tools); return r?.answers.map((a) => a.text.replace(/\[\[[^|]*\|([^\]]*)\]\]/g, "$1")).join(" / ") || null; };

test("each step takes the place of the last", async () => {
  assert.equal(await said("In which city did the author of Book die?"), "Writer died in Town.");
  assert.equal(await said("Where did the teacher of the man who wrote Book die?"), "Master died in Town.");
  assert.equal(await said("Who was the father of the author of Book?"), "The father of Writer: Dad.");
  assert.equal(await said("Who was the mother of the author of Book?"), "The mother of Writer: Mum.");
  assert.equal(await said("Who ruled the city where Writer died?"), "Recorded rulers of Town, from every period: King.");
  assert.equal(await said("In which modern-day country did the author of Book die?"), "Writer: the place is in today's Egypt.");
});
test("years are counted only between exact enough dates", async () => {
  assert.match(await said("How many years separate the death of Writer and Fight?"), /^30 years, from 870 to 900 CE/);
  assert.match(await said("How many years passed between the birth of Master and Fight?"), /^About 120 years/);
  assert.equal(await said("How many years separate the death of Dad and Fight?"), null);
  assert.equal(await said("How many years after Fight did Writer die?"), null); // it was before
  assert.deepEqual(yearOf("4 March 1193 CE (about 589 AH)"), { y: 1193, rough: false }); assert.equal(yearOf("between 820 CE and 830 CE"), null);
  assert.match(await said("Who died first, Writer or Master?") ?? await said("Who died first Writer or Master?"), /Master came first: 840 CE, against 870 CE/i);
});
test("two lives are compared by their dates, and no meeting is claimed", async () => {
  assert.equal(await said("Did Writer and Master live at the same time?"), "Their recorded lives overlap, from 810 to 840 CE. That does not show that they met.");
  assert.equal(await said("Was Writer a contemporary of Dad?"), null); // a date that is a span
});
test("the chain stops where one answer is needed and several are recorded, or none", async () => {
  assert.equal(await said("Where did the student of Writer die?"), null);
  assert.equal((await chain("Where did the son of the author of Book die?", tools)).answers.length, 0);
  assert.equal(await said("Where did the author of Nothing die?"), null);
});
test("what counts as a question in steps", () => {
  for (const q of ["In which city did the author of Sahih al-Bukhari die?", "Who succeeded the sultan who recaptured Jerusalem?", "How many years between Badr and Uhud?", "Who ruled Egypt when al-Azhar was built?", "Who founded the Ottoman Empire's capital?", "Did Ibn Sina and al-Biruni live at the same time?", "Who taught the founder of the Hanbali school?"]) assert.ok(isChained(q), q);
  for (const q of ["When did Saladin die?", "Who wrote the Muqaddimah?", "Who was the father of Ali?", "Who was Ali's father?", "What is the night journey?"]) assert.ok(!isChained(q), q);
  assert.deepEqual(leftover(["famous", "battle", "badr", "green"], [{ at: 2, n: 1 }]), ["green"]);
});
test("he, in the second part, is the one the first part found", async () => {
  assert.equal(await said("Who was the father of Scholar and where did he die?"), "The father of Scholar: Chief. / Chief died in Hill.");
  const two = await chain("Who were the parents of Writer and where did he die?", tools); assert.equal(two.complete, false); assert.equal(two.answers.length, 1); // two parents: "he" is nobody in particular
  assert.equal(await said("When did Writer die and where did he die?"), "Writer died: 870 CE. / Writer died in Town.");
});
test("years before the common era keep their era", async () => {
  assert.deepEqual([era(1), era(0), era(-30)], ["1 CE", "1 BCE", "31 BCE"]);
  assert.match(await said("How many years separate Old War and Fight?"), /^930 years, from 31 BCE to 900 CE,/);
  assert.match(await said("How many years separate Old War and Older War?"), /^449 years, from 480 BCE to 31 BCE,/);
  assert.match(await said("Which came first Old War or Older War?"), /Older War came first: 480 BCE, against 31 BCE/);
  assert.match(await said("What century did Older War happen?") ?? await said("which century was Older War fought"), /the 5th century BCE \(480 BCE\)/);
});
test("sons are not daughters", async () => {
  assert.deepEqual(kin("sons", CARDS.find((c) => c.l === "Scholar").f.parent_of), [1, [["person/son", "Son", "m"]], 1]);
  assert.equal(await said("Who were the sons of Scholar?"), "Recorded sons of Scholar: Son.");
  assert.equal(await said("Where did the son of Scholar die?"), null); // one more child whose gender is not recorded
});
