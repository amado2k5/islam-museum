// How long marriages lasted, counted from recorded years. The people here are made up; the real records are asked in index.test.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import { marriage, marriageAsked } from "../src/engine/marriage.js";
const wed = (id, l, a, b) => [`person/${id}`, l, "", a, b];
const store = (list, died = "8 June 632 CE") => {
  const cards = { zayd: { id: "person/zayd", l: "Zayd", c: "person", dt: { died }, f: { spouse_of: [list.length, list] } }, amina: { id: "person/amina", l: "Amina", c: "person", f: { spouse_of: [1, [wed("zayd", "Zayd", list[0][3], list[0][4])]] } } };
  return { find: async (p) => (cards[p] ? [{ s: 9, card: cards[p] }] : []), byId: async (id) => cards[id.split("/")[1]] ?? { id, l: id, c: "person" } };
};
const A = wed("amina", "Amina", "about 595 CE", "about April 619 CE"), B = wed("layla", "Layla", "about 623 CE", "632 CE"), C = ["person/huda", "Huda"];
test("only a question about the time or order of a marriage is one", () => {
  for (const [q, k] of [["Which wife of Zayd was he married to the longest?", ["longest"]], ["Who was Zayd's first wife?", ["first"]], ["Who did Zayd marry first?", ["first"]], ["Who was Zayd's first wife and who was his last wife?", ["first", "last"]], ["How long was Zayd married to Amina?", ["length"]], ["How many years were Zayd and Amina married?", ["length"]],
    ["How long did the marriage between Zayd and Amina last?", ["length"]], ["How many years were there between the marriage of Zayd and his death?", null], ["Which of Zayd's wives lived the longest?", []], ["Who was the youngest wife of Zayd?", []], ["Who were the wives of Zayd?", null], ["What is the longest sura?", null], ["How long is the marriage contract valid after divorce?", null]]) assert.deepEqual(marriageAsked(q), k, q);
});
test("the longest marriage is counted from the years on record, and says how many were counted", async () => {
  const m = await marriage("which wife of zayd was he married to the longest?", store([A, B, C]));
  assert.match(m.facts[0].text, /^Of the 2 marriages of \[\[person\/zayd\|Zayd\]\] whose years the museum records \(3 are recorded in all\), the longest was to \[\[person\/amina\|Amina\]\]: about 24 years, from about 595 CE to about April 619 CE\.$/);
  assert.equal(m.facts[0].card.id, "person/amina"); assert.equal(m.steps.length, 2);
});
test("how long two people were married, and which came first", async () => {
  assert.match((await marriage("How long was Zayd married to Amina?", store([A, B]))).facts[0].text, /married for about 24 years/);
  assert.match((await marriage("Who was Zayd's first wife?", store([B, A]))).facts[0].text, /the earliest is to .*Amina.*about 595 CE/);
});
test("two parts: both are answered, or the missing one is said to be missing", async () => {
  const q = "Who was Zayd's first wife and who was his last wife?", both = await marriage(q, store([A, B]));
  assert.equal(both.missing, false); assert.match(both.facts[0].text, /earliest is to .*Amina/); assert.match(both.facts[1].text, /latest is to .*Layla/);
  const one = await marriage(q, store([A, B, wed("huda", "Huda", "about 623 CE", "632 CE")])); // two marriages in the last year on record
  assert.equal(one.missing, true); assert.equal(one.facts.length, 1);
  assert.equal(await marriage("Which of Zayd's wives lived the longest?", store([A, B])), null);
});
test("too few years, or a marriage that might be the longest, gives no answer", async () => {
  assert.equal(await marriage("Which wife of Zayd was he married to the longest?", store([A, C])), null);
  assert.equal(await marriage("Which wife of Zayd was he married to the longest?", store([A, B, wed("huda", "Huda", "600 CE", "")])), null);
  assert.ok(await marriage("Which wife of Zayd was he married to the longest?", store([A, B, wed("huda", "Huda", "619 CE", "")])), "it ended with his life at the latest: 13 years");
  assert.equal(await marriage("How long was Zayd married to Huda?", store([A, B, C])), null);
});
