// The content checker: each rule is shown to fire on a record that breaks it, starting from the
// finished Unit 1, which must itself be clean. Records are changed in memory, never on disk.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { makeRoot } from "./helpers.mjs";

const root = makeRoot();
const fresh = () => loadSite({ root });
const check = (site) => checkSite(site, { partial: true });
const lesson = (site, n = 1) => site.courses[0].lessonRecords.find((l) => l.number === n);
const unit = (site) => site.courses[0].unitRecords[0];
const find = (l, type, id) => l.steps.flatMap((s) => s.blocks).find((b) => b.type === type && (!id || b.id === id));

/** Break one thing and expect an error that mentions `pattern`. */
function breaks(name, mutate, pattern) {
  test(name, () => {
    const site = fresh();
    mutate(site);
    const { errors } = check(site);
    assert.ok(errors.some((e) => pattern.test(e)), `expected an error matching ${pattern}, got:\n${errors.slice(0, 6).join("\n") || "(no errors)"}`);
  });
}

test("the finished unit passes with no errors", () => {
  const { errors, stats } = check(fresh());
  assert.deepEqual(errors, []);
  assert.deepEqual({ units: stats.units, lessons: stats.lessons, investigations: stats.investigations, checkItems: stats.checkItems, recall: stats.recall }, { units: 1, lessons: 4, investigations: 1, checkItems: 10, recall: 8 });
});

test("a whole course is demanded when the build is not partial", () => {
  const { errors } = checkSite(fresh(), { partial: false });
  assert.ok(errors.some((e) => /has no exhibition\.yaml/.test(e)));
  assert.ok(errors.some((e) => /has no bridges\.yaml/.test(e)));
});

// ---- text an author must never type -------------------------------------------------------
breaks("typed Arabic script is refused", (s) => { find(lesson(s), "story").text += " بسم"; }, /typed Arabic script/);
breaks("a typed honorific is refused", (s) => { find(lesson(s), "story").text += " Prophet Muhammad (pbuh) said so."; }, /typed honorific/);
breaks("a spelled-out honorific is refused", (s) => { find(lesson(s), "story").text += " peace be upon him"; }, /typed honorific/);
breaks("\"the Prophet\" without a name is refused", (s) => { find(lesson(s), "story").text += " The Prophet taught this."; }, /without a name/);
breaks("markup in lesson text is refused", (s) => { find(lesson(s), "story").text += " <b>bold</b>"; }, /contains markup/);
breaks("a web address in lesson text is refused", (s) => { find(lesson(s), "story").text += " See https://example.org"; }, /web address/);
breaks("a mis-quoted YAML escape is caught", (s) => { find(lesson(s), "story").text = 'He said \\"hello\\" twice.'; }, /backslash escape/);
test("a named prophet is accepted", () => {
  const site = fresh();
  find(lesson(site), "story").text += " The Prophet Musa is named in the passage.";
  assert.deepEqual(check(site).errors, []);
});

// ---- the shape of a lesson -----------------------------------------------------------------
breaks("an unknown block type is refused", (s) => { lesson(s).steps[0].blocks.push({ type: "video", src: "x" }); }, /unknown block type "video"/);
breaks("an unknown field is refused", (s) => { find(lesson(s), "story").colour = "red"; }, /unknown field "colour"/);
breaks("a question must end with a question mark", (s) => { lesson(s).question = "Messages can mislead"; }, /must end with a question mark/);
breaks("a lesson needs a prediction", (s) => { find(lesson(s), "choice", "predict").evidence = "guided"; }, /has no "predict" activity/);
breaks("a lesson needs an independent task", (s) => { find(lesson(s), "choice", "transfer").evidence = "guided"; }, /has no "independent" activity/);
breaks("the independent task needs a changed retry", (s) => { delete find(lesson(s), "choice", "transfer").retry; }, /needs a retry/);
breaks("a lesson needs a worked example", (s) => { for (const st of lesson(s).steps) st.blocks = st.blocks.filter((b) => b.type !== "example"); }, /no worked example/);
breaks("more than three new terms is refused", (s) => { lesson(s).terms.push({ id: "extra", term: "extra", plain: "one too many" }); }, /terms: has 4 entries/);
breaks("a gloss must be one of the lesson's terms", (s) => { find(lesson(s), "gloss").term = "missing"; }, /not one of this lesson's terms/);
breaks("exactly two recall prompts", (s) => { lesson(s).recall.pop(); }, /recall: has 1 entries/);
breaks("recall ids follow the lesson id", (s) => { lesson(s).recall[0].id = "is-g06.u1.l1.first"; }, /must be "is-g06\.u1\.l1\.r1"/);
breaks("a lesson that is far too long is refused", (s) => { find(lesson(s), "story").text = Array(700).fill("word").join(" "); }, /characters long|core reading is/);
breaks("a lesson with almost no reading is refused", (s) => { for (const st of lesson(s).steps) st.blocks = st.blocks.filter((b) => !["story", "text", "safety"].includes(b.type)); }, /core reading is \d+ words/);
breaks("a reserved page name cannot be a lesson address", (s) => { lesson(s).slug = "answers"; }, /reserved page name/);
breaks("two lessons cannot share an address", (s) => { lesson(s, 2).slug = lesson(s, 1).slug; }, /slug "the-missing-box" is also used/);
breaks("ids are unique across the course", (s) => { lesson(s, 2).outcome.id = lesson(s, 1).outcome.id; }, /already used/);

// ---- questions --------------------------------------------------------------------------------
breaks("every option needs feedback", (s) => { delete find(lesson(s), "choice", "predict").options[1].feedback; }, /feedback: is missing/);
breaks("a question needs a correct option", (s) => { for (const o of find(lesson(s), "choice", "predict").options) delete o.correct; }, /no option is marked correct/);
breaks("two correct options need an explicit flag", (s) => { for (const o of find(lesson(s), "choice", "predict").options) o.correct = true; }, /more than one option is marked correct/);
breaks("a question needs an \"unsure\" reply", (s) => { delete find(lesson(s), "choice", "predict").unsure; }, /unsure: is missing/);
breaks("a question needs a hint", (s) => { delete find(lesson(s), "choice", "predict").hint; }, /hint: is missing/);
breaks("a sorting item must name one of its categories", (s) => { find(lesson(s, 3), "sort").items[0].category = "nowhere"; }, /not one of this activity's categories/);
breaks("an ordering answer must use every item once", (s) => { unit(s).investigation.steps[0].blocks.find((b) => b.type === "order").orders[0].pop(); }, /every item id exactly once/);

// ---- sources ----------------------------------------------------------------------------------
breaks("a verse outside the snapshot is refused", (s) => { find(lesson(s), "source").ref = "q:2:255"; }, /not in the snapshot/);
breaks("a malformed verse reference is refused", (s) => { find(lesson(s), "source").ref = "q:49.6"; }, /Not a Qur'an reference/);
breaks("an unregistered report is refused", (s) => { lesson(s).sources.push("h:tirmidhi-1"); }, /not in sources\/hadith\.yaml/);
breaks("a shown source must be listed", (s) => { lesson(s).sources = ["h:bukhari-6018"]; }, /shows q:49:6 but does not list it/);
breaks("a picture must be registered", (s) => { find(lesson(s), "figure").asset = "no-such-picture"; }, /not in assets\/register\.yaml/);
breaks("an original picture needs a text equivalent", (s) => { delete s.assets.assets[0].text_equivalent; }, /needs alt_before and a text_equivalent/);

// ---- the unit record ----------------------------------------------------------------------------
breaks("a check form has five items", (s) => { unit(s).checks.a.items.pop(); }, /items: has 4 entries/);
breaks("a check form needs the agreed mix of kinds", (s) => { unit(s).checks.a.items[0].kind = "apply"; }, /one recall, one meaning, one source and two apply/);
breaks("a check item needs a rationale", (s) => { delete unit(s).checks.b.items[2].rationale; }, /rationale: is missing/);
breaks("check item ids follow the form id", (s) => { unit(s).checks.a.items[1].id = "is-g06.u1.ca.9"; }, /must be "is-g06\.u1\.ca\.2"/);
breaks("a unit has exactly four lessons", (s) => { unit(s).lessons.pop(); }, /lessons: has 3 entries/);
breaks("a unit address is fixed by its number", (s) => { unit(s).slug = "first-unit"; }, /must be "unit-1"/);
test("each check form must cover the four lesson goals and one transfer task", () => {
  const site = fresh();
  unit(site).checks.a.items[0].goal = "transfer";
  const { errors } = checkSite(site, { partial: false });
  assert.ok(errors.some((e) => /cover each of the four lesson goals once/.test(e)));
});

// ---- interface dictionaries -----------------------------------------------------------------------
breaks("a translation cannot invent a key", (s) => { s.i18n.fr = { nav: { nonsense: "x" } }; }, /does not exist in English/);
breaks("a translation keeps the placeholders", (s) => { s.i18n.fr = { foot: { edition: "Édition" } }; }, /different placeholders/);
breaks("a translated plural needs an \"other\" form", (s) => { s.i18n.fr = { time: { minutes: "min" } }; }, /is a plural/);
breaks("Arabic inside parentheses needs the isolate marks", (s) => { s.i18n.ar = { nav: { home: "الرئيسية (البداية)" } }; }, /U\+2066/);
test("a complete-looking but partial translation is reported, not hidden", () => {
  const site = fresh();
  site.i18n.fr = { nav: { home: "Accueil" } };
  const { errors } = checkSite(site, { partial: false });
  assert.ok(errors.some((e) => /i18n\/fr\.yaml: \d+ of \d+ interface messages are missing/.test(e)));
});
