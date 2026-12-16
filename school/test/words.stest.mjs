// Arabic vocabulary and words of a verse (decision D28): what the checker refuses, what the pages
// show, and that the Qur'an text on a page is the snapshot's, to the letter.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { checkRelease } from "../src/lib/release.mjs";
import { buildSite } from "../src/build.mjs";
import { REPO, walk } from "../src/lib/util.mjs";
import { verseParts, verseSpans, wordCount, verseRunIn, qualifyTokens, translitText } from "../src/lib/words.mjs";
import { makeRoot, addWords, aiRelease, editYaml, tempDir } from "./helpers.mjs";

const root = makeRoot({ menus: true, extras: true });
addWords(root);
const fresh = () => loadSite({ root });
const check = (site) => checkSite(site, { partial: true });
const course = (s) => s.courses[0];
const lesson = (s) => course(s).lessonRecords.find((l) => l.number === 1);
const block = (s, type) => lesson(s).steps.flatMap((st) => st.blocks).find((b) => b.type === type);
const entry = (s, id) => course(s).vocabulary.entries.find((e) => e.id === id);
const snapshot = JSON.parse(readFileSync(join(root, "sources", "quran.snapshot.json"), "utf8"));

function breaks(name, mutate, pattern) {
  test(name, () => {
    const site = fresh();
    mutate(site);
    const { errors } = check(site);
    assert.ok(errors.some((e) => pattern.test(e)), `expected an error matching ${pattern}, got:\n${errors.slice(0, 6).join("\n") || "(no errors)"}`);
  });
}

test("a course with a vocabulary and marked verses passes the checker", () => assert.deepEqual(check(fresh()).errors, []));

// ---- typed Arabic stays in its one place --------------------------------------------------------
breaks("Arabic script is still refused in lesson text", (s) => { block(s, "story").text += " كِتَابٌ"; }, /typed Arabic script/);
breaks("Arabic script is refused in a vocabulary meaning", (s) => { entry(s, "kitab").meaning = "كِتَابٌ"; }, /typed Arabic script/);
breaks("three words in a row of a verse are refused (modern spelling)", (s) => { entry(s, "kitab").ar = "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ"; }, /three words in a row of Qur'an 1:/);
breaks("three words in a row of a verse are refused (other alef, no hamza)", (s) => { entry(s, "kitab").ar = "اِنَّا اَعْطَيْنَاكَ الْكَوْثَرَ"; }, /three words in a row of Qur'an 108:1/);
breaks("single words set side by side are checked as one run", (s) => {
  course(s).vocabulary.entries.push(...[["a", "قُلْ"], ["b", "هُوَ"], ["c", "اللَّهُ"]].map(([id, ar]) => ({ id, ar, translit: id, meaning: id, verified: "Test fixture entry." })));
  block(s, "story").text += " {w:a} {w:b}, {w:c}";
}, /side by side that repeat three words/);
breaks("the rows of a words block are checked as one run", (s) => {
  course(s).vocabulary.entries.push(...[["a", "قُلْ"], ["b", "هُوَ"], ["c", "اللَّهُ"]].map(([id, ar]) => ({ id, ar, translit: id, meaning: id, verified: "Test fixture entry." })));
  block(s, "words").entries = ["a", "b", "c"];
}, /side by side that repeat three words/);
test("two words shared with a verse are allowed", () => {
  assert.equal(verseRunIn("رَبِّ الْعَالَمِينَ"), null);
  assert.match(verseRunIn("الْحَمْدُ لِلَّهِ رَبِّ"), /^\d+:\d+$/);
});
for (const [what, ar] of [["sign", "مُحَمَّدٌ ﷺ"], ["phrase", "مُوسَىٰ عَلَيْهِ السَّلَامُ"], ["phrase for a Companion", "عُمَرُ رَضِيَ اللَّهُ عَنْهُ"]]) breaks(`a typed honorific ${what} is refused`, (s) => { entry(s, "kitab").ar = ar; }, /typed honorific/);
test("the mercy of God is not taken for an honorific", () => {
  const site = fresh();
  entry(site, "kitab").ar = "رَحْمَةُ اللَّهِ";
  assert.deepEqual(check(site).errors, []);
});
breaks("a Qur'an bracket is refused", (s) => { entry(s, "kitab").ar = "﴿كِتَابٌ﴾"; }, /Qur'an bracket/);
breaks("an Arabic parenthesis needs the isolate marks", (s) => { entry(s, "kitab").ar = "كِتَابٌ (جَدِيدٌ)"; }, /U\+2066/);
test("a wrapped Arabic parenthesis passes", () => {
  const site = fresh();
  entry(site, "kitab").ar = "كِتَابٌ ⁦(جَدِيدٌ)⁩";
  assert.deepEqual(check(site).errors, []);
});
breaks("a word without vowel marks is refused", (s) => { entry(s, "kitab").ar = "كتاب"; }, /no vowel marks/);
breaks("Latin letters only in the transliteration", (s) => { entry(s, "kitab").translit = "\"kitab\""; }, /written in Latin letters/);
breaks("an entry says how it was checked", (s) => { delete entry(s, "kitab").verified; }, /verified: is missing/);
breaks("an entry is typed or of a verse, not both", (s) => { entry(s, "rabb").ar = "رَبِّ"; }, /never a mix/);
breaks("an unknown id is refused", (s) => { block(s, "story").text += " {w:nothing}"; }, /is not an entry of this course/);
breaks("an unknown id in a words block is refused", (s) => { block(s, "words").entries.push("nothing"); }, /is not an entry of this course/);
breaks("a badly written token is refused", (s) => { block(s, "story").text += " {w:Kitab}"; }, /badly written/);
breaks("a token outside the allowed records is refused", (s) => { course(s).lede += " {w:kitab}"; }, /only lessons, units/);
breaks("a token needs a vocabulary", (s) => { delete course(s).vocabulary; }, /only lessons, units/);
breaks("a word number past the end of the verse is refused", (s) => { entry(s, "rabb").word = 5; }, /words 1 to 4/);
breaks("a marked word past the end of the verse is refused", (s) => { block(s, "verse").marks[0].words = [9]; }, /words 1 to 4/);
breaks("a verse block takes one verse", (s) => { block(s, "verse").ref = "q:1:1-3"; }, /is one Qur'an verse/);
breaks("a verse block marks or numbers something", (s) => { delete block(s, "verse").marks; delete block(s, "verse").numbered; }, /needs marks or numbered/);
breaks("a lesson lists the verse its vocabulary word shows", (s) => { lesson(s).sources = lesson(s).sources.filter((x) => x !== "q:1:2"); }, /shows q:1:2 but does not list it/);

// ---- words of a verse ------------------------------------------------------------------------------
test("cutting a verse into words changes nothing, for every verse of the Qur'an", () => {
  const lines = readFileSync(join(REPO, "data", "work", "quran-source", "tanzil-uthmani-v1.1.txt"), "utf8").split("\n").filter((l) => /^\d+\|/.test(l));
  const quran = { verses: Object.fromEntries(lines.map((l) => { const [sura, aya, text] = l.split("|"); return [`${sura}:${aya}`, { sura: +sura, aya: +aya, text }]; })) };
  assert.equal(lines.length, 6236);
  for (const v of Object.values(quran.verses)) {
    const parts = verseParts(v, quran);
    assert.equal(parts.map((p) => p.t).join(""), v.text);
    assert.ok(parts.every((p) => p.n === null || /\p{Lo}/u.test(p.t)));
  }
  // Pause marks are not words; the line that opens a surah is not numbered, however Tanzil spells it.
  assert.equal(wordCount(quran.verses["1:1"], quran), 4);
  assert.equal(wordCount(quran.verses["2:2"], quran), 7);
  for (const key of ["2:1", "95:1", "97:1"]) {
    const v = quran.verses[key], first = verseParts(v, quran).find((p) => p.n === 1);
    assert.equal(first.t, v.text.split(" ")[4], `${key}: word 1 follows the opening line`);
  }
});

test("two courses may use one id, each its own", () => {
  const rec = (text) => ({ lessonRecords: [{ text }], unitRecords: [] });
  const vocabulary = (translit) => ({ entries: [{ id: "x", translit }] });
  const site = { courses: [{ id: "a", vocabulary: vocabulary("one"), ...rec("{w:x}") }, { id: "b", vocabulary: vocabulary("two"), ...rec("{w:x}") }] };
  const words = qualifyTokens(site);
  assert.equal(translitText(site.courses.map((c) => c.lessonRecords[0].text).join(" "), words), "one two");
});

test("an AI release waits for the vocabulary's own review block", () => {
  const released = makeRoot({ extras: true });
  addWords(released);
  aiRelease(released);
  assert.ok(checkRelease(loadSite({ root: released })).missing.some((m) => /is-g06\.vocabulary: review\.status is "draft"/.test(m)));
});

// ---- the pages --------------------------------------------------------------------------------------
const out = join(tempDir(), "site");
let html, lessonDir;
before(async () => {
  const res = await buildSite({ root, out, target: "preview", quiet: true, partial: true, commit: "test" });
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  lessonDir = "en/grades/6/islamic-studies/the-missing-box";
  html = readFileSync(join(out, lessonDir, "index.html"), "utf8");
});
const read = (rel) => readFileSync(join(out, rel), "utf8");
const textOf = (s) => s.replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

test("no page or data file is left holding a token", () => {
  for (const f of walk(out).filter((x) => /\.(html|json|txt|xml)$/.test(x))) assert.ok(!read(f).includes("{w:"), f);
});

test("a typed word is isolated right-to-left Arabic followed by its Latin letters", () => {
  assert.match(html, /<bdi class="w-ar" lang="ar" dir="rtl">كِتَابٌ<\/bdi> <span class="w-t">\(<i class="w-tl">kitabun<\/i>\)<\/span>/);
  const option = [...html.matchAll(/<span class="opt-t">([\s\S]*?)<\/label>/g)].find((m) => m[1].includes("w-ar"));
  assert.ok(option, "the word is inside an answer option");
});

test("titles, descriptions, attributes, JSON-LD, llms.txt and search take the Latin letters", () => {
  assert.match(html, /<title>The missing kitabun/);
  assert.match(html, /data-title="The missing kitabun"/);
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld.name, "The missing kitabun");
  assert.match(read("llms.txt"), /kitabun/);
  const index = JSON.parse(read(walk(join(out, "assets")).map((f) => `assets/${f}`).find((f) => f.startsWith("assets/search."))));
  const item = index.items.find((i) => i.k === "lesson" && i.n === 1);
  assert.equal(item.t, "The missing kitabun");
  assert.ok(item.w.includes("rabbi lord") && item.w.includes("a book"));
  assert.ok(!/[؀-ۿ]/.test(JSON.stringify(index)), "no Arabic in the index");
});

test("the Arabic of a verse on the page is the snapshot's, to the letter", () => {
  const verse = snapshot.verses["1:2"].text;
  const shown = [...html.matchAll(/<(p class="ar quran"|bdi class="quran")[^>]*>([\s\S]*?)<\/(?:p|bdi)>/g)].map((m) => textOf(m[2]));
  assert.ok(shown.filter((t) => t === verse).length >= 3, "the block, the words table and the inline word");
  // Nothing on the page in the Qur'an face is anything but a verse of the snapshot.
  const verses = new Set(Object.values(snapshot.verses).map((v) => v.text));
  assert.ok(shown.every((t) => verses.has(t)), shown.join("\n"));
});

test("a marked word is whole, lettered and listed, and an inline verse word keeps its verse and source", () => {
  const block = html.match(/<figure class="source source-quran verse-words q-numbered"[\s\S]*?<\/figure>/)[0];
  const words = verseParts(snapshot.verses["1:2"], snapshot).filter((p) => p.n !== null);
  assert.ok(block.includes(`<mark class="qw qw-on" data-w="3" data-tag="A">${words[2].t}</mark>`));
  assert.ok(block.includes(`<span class="qw" data-w="1">${words[0].t}</span>`));
  assert.match(block, /class="mark-list"><li><strong><span data-i18n="vocab.mark"[^>]*>Mark A<\/span><\/strong>, <span data-i18n="vocab.wordsList"[^>]*>words 3, 4<\/span>: The two words/);
  assert.ok(block.includes(snapshot.verses["1:2"].en.replace(/&/g, "&amp;")), "the English meaning");
  assert.match(html, /word 3 of Qur’an 1:2, marked/);
  assert.match(html, /class="credit q-credit"/);
  assert.equal(verseSpans(snapshot.verses["1:2"], snapshot).replace(/<[^>]*>/g, ""), snapshot.verses["1:2"].text);
});

test("a words block is a table with headed columns and rows", () => {
  const table = html.match(/<table class="compare vocab">[\s\S]*?<\/table>/)[0];
  assert.equal((table.match(/<th scope="col">/g) ?? []).length, 3);
  assert.equal((table.match(/<th scope="row">/g) ?? []).length, 3);
});

test("the print pack shows the words and the verse, and the podcast script only Latin letters", () => {
  const print = read("en/grades/6/islamic-studies/print/index.html");
  for (const want of ['class="w-ar"', 'class="compare vocab"', "verse-words"]) assert.ok(print.includes(want), want);
  const podcast = read("en/grades/6/islamic-studies/podcast/index.html");
  assert.match(podcast, /Say hadha kitabun jadid with me/);
  assert.ok(!podcast.includes('class="w-ar"'));
});

test("the words' styles and messages go only where they are used, and need no script", async () => {
  assert.match(html, /<link rel="stylesheet" href="\/assets\/words\.[^"]+\.css">/);
  assert.ok(!read("en/about/index.html").includes("assets/words."));
  assert.ok(Object.keys(JSON.parse(read(walk(join(out, "assets")).map((f) => `assets/${f}`).find((f) => f.startsWith("assets/i18n.ar."))))).includes("vocab.mark"));
  const offline = JSON.parse(read("offline/manifest.json"));
  assert.ok(offline.files.filter((f) => /noto-naskh/.test(f.path)).every((f) => f.group === "core"), "the Arabic face is saved with the course");
  const plainRoot = makeRoot({ menus: true });
  const plainOut = join(tempDir(), "plain");
  await buildSite({ root: plainRoot, out: plainOut, target: "preview", quiet: true, partial: true, commit: "test" });
  assert.ok(!walk(plainOut).some((f) => /words\./.test(f)));
  for (const f of walk(join(plainOut, "assets")).filter((x) => /\.(js|json)$/.test(x))) assert.ok(!readFileSync(join(plainOut, "assets", f), "utf8").includes("vocab."), f);
  rmSync(plainOut, { recursive: true, force: true });
});
