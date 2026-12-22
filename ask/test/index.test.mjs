// Tests that ask real questions of a built index. They are skipped where none is built (npm run build makes one).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DIST, localEngine } from "../tools/local.mjs";
import { plain } from "../src/engine/text.js";
import { TEXT } from "../src/ui/text/index.js";
import { LANGS, languageOf } from "../src/engine/lang/list.js";
import { QUESTIONS } from "./questions.mjs";
const skip = !existsSync(join(DIST, "i", "index.json")) && "no index built";
const e = skip ? null : localEngine();
test("every example on the first screen has a good answer", { skip }, async () => {
  for (const q of TEXT.en.examples) { const r = await e.ask(q); assert.ok(["high", "good"].includes(r.confidence), `${q}: ${r.confidence}`); }
});
test("a date comes from the record, and every card shown has an address on one of the four sites", { skip }, async () => {
  const r = await e.ask("When did Saladin die?"); assert.match(plain(r.facts[0].text), /1193/);
  for (const c of [...r.facts, ...r.passages].map((x) => x.card)) assert.match(c.url, /^https:\/\/((university\.|school\.)?islam\.museum\/en|theory\.islam\.museum)\/.+\/$/);
});
test("no answer is said to be no answer", { skip }, async () => { for (const q of ["best pizza in Naples", "python list comprehension syntax", "javascript array sort function", "how to fix a flat tire", "Who is Taylor Swift?"]) assert.equal((await e.ask(q)).found, false, q); });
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
test("birth and death places, founders and builders are found however they are asked", { skip }, async () => {
  for (const [q, want] of [["Saladin birthplace", /Tikrit/], ["where did Ibn Rushd pass away", /Marrakesh/], ["Where was Mahmud of Ghazni born?", /Ghazn/], ["When did Emir Abdelkader die?", /1883/], ["Who wrote al-Ahkam al-Sultaniyya?", /Mawardi/], ["When was the Battle of Manzikert?", /1071/]]) { const r = await e.ask(q); assert.equal(r.confidence, "high", q); assert.match(plain(r.facts[0].text), want, q); }
  for (const [q, want] of [["Ibn Battuta birthplace", /Tangier/], ["Where was Taha Hussein born?", /Minya/]]) { const r = await e.ask(q); assert.equal(r.confidence, "good", q); assert.match(r.passages[0].sentences[r.passages[0].key], want, q); }
});
test("a page near the question is offered as near, not as the answer", { skip }, async () => {
  for (const q of ["What is the month before Ramadan called?", "Why is the Alhambra covered in Arabic writing?", "What was Khadija's occupation?", "What is the speed of light?"]) assert.equal((await e.ask(q)).confidence, "partial", q);
});
test("a thing is found by what it is, when its name is what is asked for", { skip }, async () => {
  for (const [q, id] of [["What do Muslims call the declaration of faith?", /shahada/], ["What is the meal before dawn in Ramadan called?", /suhur/], ["what year did saladin recapture jerusalem", /jerusalem-583/]]) assert.match((await e.ask(q)).passages[0].card.id, id, q);
  const bee = await e.ask("what surah is named after the bee"); assert.ok(!["high", "good"].includes(bee.confidence) || /sura/i.test(bee.passages[0].sentences.join(" ")));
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

// ---- the other six languages: the same questions in each (questions.mjs), and the page's own examples
for (const l of LANGS.filter((x) => x !== "en")) {
  const none = !existsSync(join(DIST, "i", l, "index.json")) && `no ${l} index built`, them = none ? null : localEngine(l), sure = (r) => ["high", "good"].includes(r.confidence);
  test(`questions in ${l} are answered in ${l}`, { skip: none }, async () => {
    const missed = [];
    for (const q of QUESTIONS.filter((x) => x[l])) {
      const text = q[l], r = await them.ask(text), ids = [...r.facts, ...r.passages].map((x) => x.card.id).slice(0, 3); assert.equal(languageOf(text), l, text);
      if (q.no) assert.ok(!sure(r), `${text} has no answer here`); else if (!(q.fact ? r.facts.length && q.fact.test(r.facts[0].text) : r.found && q.card.some((c) => ids.includes(c)))) missed.push(text);
      for (const c of [...r.facts, ...r.passages].map((x) => x.card)) assert.match(c.url, new RegExp(`^https://((university\\.)?islam\\.museum/${l}|theory\\.islam\\.museum/${l})/`), text);
    }
    assert.ok(missed.length <= 1, missed.join(" | "));
  });
  test(`every example on the ${l} page has a good answer`, { skip: none }, async () => { for (const q of TEXT[l].examples) { const r = await them.ask(q); assert.ok(sure(r), `${q}: ${r.confidence}`); } });
}
test("a question about belief or rules is not answered by a page that only shares its words", { skip }, async () => {
  for (const q of ["are women equal to men in islam?", "can women give fatwas?", "Did prophets know the future?"]) assert.ok(!["high", "good"].includes((await e.ask(q)).confidence), q);
  const r = await e.ask("What happens if someone falsely accuses another person of adultery?"); assert.notEqual(r.passages[0].card.c, "screen", "a film is not a rule");
  assert.notEqual((await e.ask("are women equal to men in islam?")).passages[0].card.c, "figure", "a count of words is no answer to it");
  for (const [q, id] of [["Does the Quran actually say to pray five times?", /five-daily-prayers/], ["What are angels made of in Islam?", /angels/]]) { const r = await e.ask(q); assert.ok(["high", "good"].includes(r.confidence), q); assert.match(r.passages[0].card.id, id, q); }
});
test("spoken language reaches the page of its subject", { skip: skip || !existsSync(new URL("../dist/i/ar/index.json", import.meta.url)) }, async () => {
  for (const [l, q, id] of [["ur", "نماز میں جمائی آ جائے تو کیا کرنا چاہیے؟", /yawn/], ["fr", "On peut faire ses ablutions avec de l'eau de mer ?", /seawater|sea-water/]]) { const r = await localEngine(l).ask(q); assert.ok(r.found, q); assert.match(r.passages[0].card.id, id, q); }
});
test("a question left half answered is not headed Answer", { skip }, async () => {
  const r = await e.ask("Where was the architect of the Suleymaniye Mosque born?"); assert.ok(r.incomplete && !["high", "good"].includes(r.confidence), "who built it is not where he was born");
});
test("how many years a marriage lasted is not answered by a list of husbands", { skip: skip || !existsSync(new URL("../dist/i/ur/index.json", import.meta.url)) }, async () => {
  const r = await localEngine("ur").ask("نبی اور حضرت خدیجہ کی شادی کتنے سال رہی؟"); assert.ok(!["high", "good"].includes(r.confidence)); assert.equal(r.facts.length, 0);
});
test("each index counts the cards it searches, and the page says that number", { skip }, async () => {
  const { figuresOf } = await import("../tools/site.mjs");
  for (const l of LANGS) {
    const at = join(DIST, "i", ...(l === "en" ? [] : [l])); if (!existsSync(join(at, "index.json"))) continue;
    const ix = JSON.parse(readFileSync(join(at, "index.json"), "utf8")), held = {};
    for (const f of readdirSync(join(at, "cards"))) for (const d of JSON.parse(readFileSync(join(at, "cards", f), "utf8"))) if (d.a >= 0) held[d.s] = (held[d.s] ?? 0) + 1;
    assert.deepEqual(ix.texts, held, l); const digits = figuresOf(ix, l).replace(/\D/g, ""); assert.ok(digits.includes(String(held.m)) && digits.includes(String(held.u)), l);
  }
  assert.throws(() => figuresOf({ passages: 5, texts: {} }, "en"), /does not say how much/);
});
