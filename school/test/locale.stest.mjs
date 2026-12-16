// Menu-language choice (plan section 20, decision D6): explicit, then remembered, then the
// browser's FIRST language only, then English. Never geography, never a second-choice language.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickLocale, primarySubtag, SUPPORTED } from "../src/client/locale.js";

const pick = (input) => pickLocale(input).locale;
const from = (input) => pickLocale(input).from;

test("the seven menu languages, in the agreed order", () => {
  assert.deepEqual(SUPPORTED, ["en", "ar", "ur", "fr", "es", "tr", "id"]);
});

test("a valid explicit choice wins over everything", () => {
  assert.equal(pick({ explicit: "ar", remembered: "fr", languages: ["tr"] }), "ar");
  assert.equal(from({ explicit: "ar", remembered: "fr", languages: ["tr"] }), "explicit");
  assert.equal(pick({ explicit: "UR" }), "ur", "case does not matter");
});

test("an invalid explicit choice is ignored, never guessed at", () => {
  for (const bad of ["de", "", "arabic", "a", "ar-EG", "../ar", "<script>", "en;q=1", null, undefined, 7, {}]) {
    assert.equal(pick({ explicit: bad, remembered: "fr" }), "fr", `explicit ${JSON.stringify(bad)}`);
    assert.equal(pick({ explicit: bad }), "en", `explicit ${JSON.stringify(bad)} alone`);
  }
});

test("a remembered choice beats the browser", () => {
  assert.equal(pick({ remembered: "id", languages: ["ar-SA"] }), "id");
  assert.equal(from({ remembered: "id", languages: ["ar-SA"] }), "remembered");
  assert.equal(pick({ remembered: "xx", languages: ["ar-SA"] }), "ar", "an unknown remembered value is ignored");
});

test("only the browser's first language counts", () => {
  assert.equal(pick({ languages: ["fr-CA", "ar"] }), "fr");
  assert.equal(pick({ languages: ["de-DE", "ar", "ur"] }), "en", "a supported language further down is not searched for");
  assert.equal(pick({ languages: ["en-GB", "tr"] }), "en");
  assert.equal(from({ languages: ["de-DE", "ar"] }), "default");
  assert.equal(from({ languages: ["tr-TR"] }), "browser");
});

test("region, script and extension subtags reduce to the language", () => {
  const cases = { "ar-EG": "ar", "ar-Arab-SA": "ar", "ur-PK": "ur", "ur-IN": "ur", "fr-CA": "fr", "es-419": "es", "es-MX": "es", "tr-CY": "tr", "id-ID": "id", "en-US": "en", "AR-eg": "ar", "ar-u-nu-latn": "ar" };
  for (const [tag, want] of Object.entries(cases)) assert.equal(pick({ languages: [tag] }), want, tag);
});

test("the old code for Indonesian is understood", () => {
  assert.equal(primarySubtag("in"), "id");
  assert.equal(pick({ languages: ["in-ID"] }), "id");
});

test("languages the school has no menus for fall back to English", () => {
  for (const tag of ["de", "zh-Hant-TW", "fa-IR", "ms-MY", "bn", "ps", "hi-IN", "ku", "sw-KE"]) assert.equal(pick({ languages: [tag] }), "en", tag);
});

test("malformed or missing browser data never throws and gives English", () => {
  for (const languages of [undefined, null, [], [""], ["-"], ["not a tag"], ["123"], [null], [undefined], "", "x", ["ar_EG"], [{}]]) {
    assert.doesNotThrow(() => pickLocale({ languages }));
    assert.equal(pick({ languages }), "en", JSON.stringify(languages));
  }
  assert.equal(pick(), "en");
  assert.equal(pick({ languages: "ur-PK" }), "ur", "a single string is accepted as the first language");
});

test("a restricted list of offered languages is respected", () => {
  // A release may withhold a menu language that no native speaker has approved.
  assert.equal(pick({ explicit: "ar", supported: ["en", "fr"] }), "en");
  assert.equal(pick({ remembered: "ar", languages: ["fr"], supported: ["en", "fr"] }), "fr");
});
