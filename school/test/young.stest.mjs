// Grades 1 to 5 (decision D44): limits by grade, pictures made with an AI image tool, picture options, the band
// of a page, the note for the adult and letter entries. The course used here is the fictional one of young.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { buildFixtureSite as buildSite } from "./helpers.mjs";
import { SCHOOL } from "../src/lib/util.mjs";
import { GRADE_LIMITS, limitsFor, longSentences } from "../src/lib/grades.mjs";
import { PICTURE_LIMITS, PROMPT_ENDING, generatedPictureProblems, promptEndsWell } from "../src/lib/pictures.mjs";
import { arabicProblems } from "../src/lib/words.mjs";
import { makeRoot, tempDir, htmlPages } from "./helpers.mjs";
import { addYoungCourse, addPicture, webpHeader, PICTURE_ENTRY } from "./young.mjs";

const COURSES = [1, 2, 3, 4, 5].map((n) => ({ id: `is-g0${n}`, grade: `g0${n}`, n, subject: "islamic-studies", slug: "islamic-studies", band: n < 3 ? "1-2" : "3-5" }));
const root = makeRoot();
for (const f of COURSES) addYoungCourse(root, f, { pictures: true, adultNote: true });
const fresh = () => loadSite({ root, fixtures: true });
const check = (site) => checkSite(site, { partial: true });
const course = (s, n) => s.courses.find((c) => c.id === `is-g0${n}`);
const lesson = (s, n) => course(s, n).lessonRecords.find((l) => l.number === 1);
const story = (s, n) => lesson(s, n).steps[0].blocks.find((b) => b.type === "story");
const errorsAfter = (mutate) => { const site = fresh(); mutate(site); return check(site).errors; };
const refused = (mutate, pattern) => { const errors = errorsAfter(mutate); assert.ok(errors.some((e) => pattern.test(e)), `expected ${pattern}, got:\n${errors.slice(0, 6).join("\n") || "(no errors)"}`); };

test("a young course of every grade from 1 to 5 passes the checker", () => assert.deepEqual(check(fresh()).errors, []));

test("the limits of docs/authoring.md are the limits of the code", () => {
  const rows = [...readFileSync(join(SCHOOL, "docs/authoring.md"), "utf8").matchAll(/^\| ([1-5]) \| (\d+) to (\d+) \| (\d+) to (\d+) \| (\d+) to (\d+) \| (\d+) words \| (\d+) \|$/gm)];
  assert.equal(rows.length, 5);
  for (const [, grade, ...rest] of rows) {
    const [a, b, c, d, e, f, sentence, terms] = rest.map(Number), lim = GRADE_LIMITS[grade];
    assert.deepEqual([[a, b], [c, d], [e, f], sentence, terms], [lim.minutes, lim.core, lim.coreHard, lim.sentence, lim.terms], `Grade ${grade}`);
  }
});

test("Grades 6 to 12 keep the limits they had", () => {
  for (let n = 6; n <= 12; n++) {
    const lim = limitsFor(n);
    assert.deepEqual([lim.core, lim.coreHard, lim.minutes, lim.terms, lim.sentence, lim.band], [[250, 400], [150, 520], [3, 30], 3, null, null]);
  }
});

test("a sentence is held to its grade; what is written for the adult is not", () => {
  const long = " One two three four five six seven eight nine ten eleven.";
  refused((s) => { story(s, 1).text += long; }, /sentence of 11 words; in Grade 1/);
  assert.equal(longSentences(long, limitsFor(2).sentence).length, 0);
  assert.deepEqual(errorsAfter((s) => { story(s, 2).text += long; lesson(s, 1).adult_note = long; course(s, 1).unitRecords[0].checks.a.items[0].rationale = long; }), []);
});

test("too many words, terms or minutes for the grade are refused", () => {
  refused((s) => { story(s, 1).text += " Look at it.".repeat(80); }, /hard limits 40 to 180/);
  refused((s) => { lesson(s, 1).terms = [1, 2, 3].map((n) => ({ id: `t${n}`, term: `word ${n}`, plain: "a word" })); }, /terms/);
  refused((s) => { lesson(s, 1).minutes = 12; }, /minutes/);
});

test("a note for the adult belongs to Grades 1 to 5 only", () => {
  refused((s) => { s.courses[0].lessonRecords[0].adult_note = "Read it aloud."; }, /is for a lesson of Grades 1 to 5/);
});

test("people may be in a generated picture; a prophet, a portrait and a named place may not", () => {
  for (const ok of ["A girl pours water into a cup held by a boy.", "A man and a woman carry a plate to a neighbour.", "Mina waves to her teacher with her hand."]) assert.deepEqual(generatedPictureProblems([ok]), [], ok);
  for (const bad of ["A prophet on a hill.", "An angel.", "A portrait of a boy.", "The Kaaba at night."]) assert.ok(generatedPictureProblems([bad]).length, bad);
});

test("a picture that is too large, too heavy, not WebP or unrecorded is refused", () => {
  const spoiled = (bytes, entry) => { const r = makeRoot(); addPicture(r, entry, bytes); return checkSite(loadSite({ root: r }), { partial: true }).errors.join("\n"); };
  assert.match(spoiled(webpHeader(PICTURE_LIMITS.side + 1, 600), PICTURE_ENTRY), /pixels/);
  assert.match(spoiled(webpHeader(900, 600, PICTURE_LIMITS.bytes), PICTURE_ENTRY), /KB \(limit 120 KB\)/);
  assert.match(spoiled(Buffer.from("not a picture at all, only some text"), PICTURE_ENTRY), /is not a WebP file/);
  const { generated, ...bare } = PICTURE_ENTRY;
  assert.match(spoiled(webpHeader(900, 600), bare), /needs its generated record/);
  assert.match(spoiled(webpHeader(900, 600), { ...PICTURE_ENTRY, generated: { ...generated, prompt: "A table." } }), /must be the exact prompt/);
});

const frame = (banned) => `Draw one picture for a young children's school lesson.
Subject: one white plate with three brown dates, in the middle.
Style: a flat, friendly children's-book illustration on a warm cream paper background. Landscape, 3:2.
It must not contain: ${banned}; any letters, numbers, words, Arabic or other
writing, or marks that look like writing; any logo, flag, map, border, frame or watermark; anything
frightening. Animals, if any, are drawn simply and naturally, not as cartoon characters. It is a drawing, not
a photograph.`;
const withPrompt = (prompt) => { const r = makeRoot(); addPicture(r, { ...PICTURE_ENTRY, generated: { ...PICTURE_ENTRY.generated, prompt } }); return checkSite(loadSite({ root: r }), { partial: true }).errors; };

test("a recorded prompt may end as the school's picture frame does, or with the fixed sentences", () => {
  for (const prompt of [frame("any person, face, hand or body part"), frame("any real or recognisable person"), `Three dates on a plate. ${PROMPT_ENDING}`]) assert.deepEqual(withPrompt(prompt), [], prompt);
});

test("a prompt with neither ending is refused", () => {
  assert.match(withPrompt("Three dates on a plate. It is a drawing, not a photograph.").join("\n"), /must be the exact prompt/);
  assert.equal(promptEndsWell(frame("anything frightening")), false, "the list names no person");
  assert.equal(promptEndsWell(frame("any person").replace(/writing/g, "text")), false, "the list does not name writing");
  assert.equal(promptEndsWell(`${frame("any person")} Add a label.`), false, "something follows the frame");
});

test("a letter entry holds one letter, and a word is not a letter", () => {
  for (const ok of ["ب", "بـ", "ـبـ", "بَ"]) assert.deepEqual(arabicProblems(ok, { letter: true }), [], ok);
  assert.ok(arabicProblems("باب", { letter: true }).length);
  assert.ok(arabicProblems("ب").length, "a single letter without a mark is still refused as a word");
});

test("pages of Grades 1 to 5 carry their band, stylesheets, pictures and note; Grade 6 pages carry none of it", async () => {
  const out = tempDir();
  const built = await buildSite({ root, out, target: "fixture", partial: true, quiet: true });
  assert.equal(built.ok, true, JSON.stringify(built.errors));
  const page = (p) => readFileSync(join(out, p, "index.html"), "utf8");
  const young = page("en/grades/1/islamic-studies/the-missing-box");
  assert.match(young, /data-band="1-2"/);
  assert.match(young, /\/assets\/young\.[A-Z0-9]+\.css/);
  assert.match(young, /\/assets\/pictures\.[A-Z0-9]+\.css/);
  assert.match(young, /class="adult-note"/);
  assert.match(young, /data-i18n="pic\.credit/);
  const src = young.match(/<img class="pic" src="(\/assets\/art\/[^"]+\.webp)"/)[1];
  assert.ok(existsSync(join(out, src)), src);
  assert.match(page("en/grades/4/islamic-studies/the-missing-box"), /data-band="3-5"/);
  assert.match(page("en/grades/1/islamic-studies/print"), /<img class="pic"/);
  assert.ok(JSON.parse(readFileSync(join(out, "offline/manifest.json"), "utf8")).files.some((f) => f.path === src), "the offline pack carries the picture");
  for (const { file, html } of await htmlPages(out)) {
    if (file.startsWith("en/grades/6/")) assert.doesNotMatch(html, /data-band=|young\.[A-Z0-9]+\.css|pictures\.[A-Z0-9]+\.css|adult-note/, file);
  }
});
