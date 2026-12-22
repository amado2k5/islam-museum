import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { answerless } from "../tools/answers.mjs";
import { FORMAT, keyOf, readMeaning } from "../tools/meaning.mjs";

test("a table of meaning gives the numbers of its words and passages, and nothing for what it does not hold", () => {
  const dir = mkdtempSync(join(tmpdir(), "meaning-")), file = join(dir, "meaning.bin"), c = { t: "The fast is broken by eating.", h: "Fasting" };
  const key = Buffer.alloc(8); key.writeBigUInt64BE(keyOf("practice/sawm", c));
  const body = Buffer.concat([Buffer.from(JSON.stringify({ format: FORMAT, lang: "en", dim: 2, words: 2, passages: 1, terms: ["fast", "eat"] }) + "\n"), Buffer.from(Int8Array.from([1, -2, 3, 4]).buffer), key, Buffer.from(Int8Array.from([-5, 6]).buffer)]);
  writeFileSync(file, body); const m = readMeaning(file);
  assert.deepEqual([...m.word("fast")], [1, -2]); assert.deepEqual([...m.word("eat")], [3, 4]); assert.equal(m.word("sleep"), null);
  assert.deepEqual([...m.passage(keyOf("practice/sawm", c))], [-5, 6]);
  assert.equal(m.passage(keyOf("practice/sawm", { ...c, t: "The fast is broken by drinking." })), null, "a changed text is a new passage");
  writeFileSync(file, body.subarray(0, -1)); assert.throws(() => readMeaning(file), /cut short/);
  assert.equal(readMeaning(join(dir, "none.bin")), null);
});

test("a fatwa card that holds only the question is told from one that says what was answered", () => {
  assert.ok(answerless("A question about whether equal inheritance shares for men and women, as the question says Canadian law provides, are acceptable in Islamic law, answered by Dar al-Ifta al-Misriyya and published in AboutIslam's Ask the Scholar section. The page is dated 20 March 2022 and its metadata 19 March 2022."));
  assert.ok(answerless("A question about fasting after the middle of Sha'ban, answered by a scholar and published on a site. The answer as printed also quotes other scholars."));
  assert.ok(!answerless("A questioner asked about men giving the salam to women. Egypt's Dar al-Ifta (Grand Mufti Dr. Nazir Muhammad Ayyad, fatwa no. 21643) answered that giving and returning the greeting is lawful."));
  assert.ok(!answerless("A question about foods that delay hunger. The sheikh permitted them, since the faster still feels hunger and thirst."));
});

test("a word as it is spoken is tried in the forms it is written in", async () => {
  const { PACKS } = await import("../src/engine/lang/index.js"), loose = (l, w) => PACKS[l].text.loose(w);
  assert.ok(loose("ar", "بيحاسبنا").includes("يحاسبنا")); assert.ok(loose("ar", "معملناش").includes("عملنا")); assert.ok(loose("ar", "كتير").includes("كثير"));
  assert.ok(loose("id", "ngobrol").includes("obrol")); assert.ok(loose("es", "rezarlo").includes("rezar"));
  for (const [l, w] of [["ar", "الصلاه"], ["es", "ayuno"], ["fr", "priere"], ["ur", "نماز"]]) assert.ok(!loose(l, w).includes(w));
});
