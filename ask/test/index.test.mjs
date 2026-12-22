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
test("a date comes from the record, and every card shown has an address on one of the three sites", { skip }, async () => {
  const r = await e.ask("When did Saladin die?"); assert.match(plain(r.facts[0].text), /1193/);
  for (const c of [...r.facts, ...r.passages].map((x) => x.card)) assert.match(c.url, /^https:\/\/(university\.|school\.)?islam\.museum\/en\/.+\/$/);
});
test("no answer is said to be no answer", { skip }, async () => { for (const q of ["best pizza in Naples", "python list comprehension syntax", "Who is Taylor Swift?"]) assert.equal((await e.ask(q)).found, false, q); });
test("a card can be read in full", { skip }, async () => { const c = await e.read("person/al-shafii"); assert.ok(c.passages.length > 2 && c.relations.teacher_of.count > 1); assert.equal(await e.read("person/nobody-at-all"), null); });
