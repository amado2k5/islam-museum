// Tests that ask real questions of a built index. They are skipped where none is built (npm run build makes one).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { DIST, localEngine } from "../tools/local.mjs";
import { plain } from "../src/engine/text.js";
import { EXAMPLES } from "../src/ui/examples.js";
const skip = !existsSync(join(DIST, "i", "index.json")) && "no index built";
const e = skip ? null : localEngine();
test("every example on the first screen has a good answer", { skip }, async () => {
  for (const q of EXAMPLES) { const r = await e.ask(q); assert.ok(["high", "good"].includes(r.confidence), `${q}: ${r.confidence}`); }
});
test("a date comes from the record, and every card shown has an address on one of the four sites", { skip }, async () => {
  const r = await e.ask("When did Saladin die?"); assert.match(plain(r.facts[0].text), /1193/);
  for (const c of [...r.facts, ...r.passages].map((x) => x.card)) assert.match(c.url, /^https:\/\/((university\.|school\.)?islam\.museum\/en|theory\.islam\.museum)\/.+\/$/);
});
test("no answer is said to be no answer", { skip }, async () => { for (const q of ["best pizza in Naples", "python list comprehension syntax", "Who is Taylor Swift?"]) assert.equal((await e.ask(q)).found, false, q); });
test("a passage that only shares the words of a who, when or where question is not called the answer", { skip }, async () => {
  for (const q of ["Who won the 2022 World Cup?", "Who scored the most goals in 2023?", "Who killed Umar ibn al-Khattab?"]) assert.ok(!["high", "good"].includes((await e.ask(q)).confidence), q);
  for (const q of ["Who founded Baghdad?", "Who conquered Constantinople?", "When did the hijra happen?"]) assert.ok(["high", "good"].includes((await e.ask(q)).confidence), q);
});
test("how long a marriage lasted is counted from the record", { skip }, async () => {
  for (const q of ["which wife of mohamed was he married to the longest?", "Which wife of the Prophet Muhammad was he married to the longest?"]) { const r = await e.ask(q); assert.equal(r.confidence, "high", q); assert.match(plain(r.facts[0].text), /the longest was to Khadija bint Khuwaylid: about 24 years/); assert.ok(!r.passages.some((p) => p.card.id === "person/asiya")); }
  for (const q of ["How long was Muhammad married to Khadija?", "How long did the marriage between Muhammad and Khadija last?"]) assert.match(plain((await e.ask(q)).facts[0].text), /about 24 years/, q);
  for (const q of ["Who did Muhammad marry first?", "Who was Muhammad's first wife?"]) { const r = await e.ask(q); assert.equal(r.confidence, "high", q); assert.match(plain(r.facts[0].text), /earliest is to Khadija/, q); }
  // the records have two marriages in the last dated year, and no lengths of life: neither may be called the whole answer
  for (const q of ["Who was Muhammad's first wife and who was his last wife?", "Which of Muhammad's wives lived the longest?"]) { const r = await e.ask(q); assert.ok(r.incomplete && !["high", "good"].includes(r.confidence), q); }
});
test("a card can be read in full", { skip }, async () => { const c = await e.read("person/al-shafii"); assert.ok(c.passages.length > 2 && c.relations.teacher_of.count > 1); assert.equal(await e.read("person/nobody-at-all"), null); });
test("a question in two steps is answered from the records, step by step", { skip }, async () => {
  const r = await e.ask("In which city did the author of Sahih al-Bukhari die?"); assert.equal(r.confidence, "high"); assert.match(plain(r.facts[0].text), /died in Khartank/); assert.match(plain(r.steps[0].text), /Sahih al-Bukhari is by/);
  const y = await e.ask("How many years separate the death of the Prophet Muhammad and the Battle of Karbala?"); assert.match(y.facts[0].text, /^48 years, from 632 to 680 CE/);
});
test("a step that is not on record is never called an answer", { skip }, async () => {
  for (const q of ["Who was the ruling caliph when the founder of the Abbasid capital of Baghdad was born?", "Which battle did the commander who later conquered Sindh fight in under the Umayyad caliph al-Walid I?"]) { const r = await e.ask(q); assert.ok(!["high", "good"].includes(r.confidence), q); assert.equal(r.facts.length, 0, q); }
});
test("the Theory of Islam is searched too", { skip }, async () => { const c = await e.read("theory/q38"); assert.equal(c.card.url, "https://theory.islam.museum/steps/q38/"); assert.ok(c.passages.length > 5); });
