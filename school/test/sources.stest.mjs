// What a pupil reads from a source, and what the pages say about rights (16 December 2026, after the
// ChatGPT and Gemini review and the rights audit):
//   - the English meaning is shown as the 1930 printed book has it, where the digital file slipped;
//   - every verse carries a number a reader can see;
//   - the snapshot says which commit of the museum's records it was copied from;
//   - a check question that says "read a source" shows that source;
//   - a page that carries Qur'an text does not put the whole page under the school's own licence;
//   - the fonts ship with their licence text, and no font with a reserved name ships at all.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildSite } from "../src/build.mjs";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { walk } from "../src/lib/util.mjs";
import { compareSnapshot } from "../src/lib/snapshot-check.mjs";
import { makeRoot, tempDir, editYaml, readYaml } from "./helpers.mjs";

const CORRECTIONS = "sources/translation-corrections.yaml";
const SNAPSHOT = "sources/quran.snapshot.json";
const UNIT = "content/courses/is-g06/units/u1.yaml";
const LESSON4 = "en/grades/6/islamic-studies/the-lost-afternoon/index.html";
const build = (root, out) => buildSite({ target: "preview", root, out, partial: true, quiet: true, commit: "0".repeat(40) });
const check = (root) => checkSite(loadSite({ root }), { partial: true });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("the English meaning is shown as the printed book has it, and the snapshot is left alone", () => {
  const root = makeRoot();
  const before = readFileSync(join(root, SNAPSHOT), "utf8");
  const site = loadSite({ root });
  assert.deepEqual(site.problems, []);
  const corrections = readYaml(root, CORRECTIONS).corrections;
<<<<<<< HEAD
<<<<<<< HEAD
  assert.equal(corrections.length, 38, "each correction was read on the page image of the 1930 printing");
=======
  assert.equal(corrections.length, 38, "each correction was read on the page image of the 1930 printing");
>>>>>>> origin/main
=======
  assert.equal(corrections.length, 38, "each correction was read on the page image of the 1930 printing");
>>>>>>> origin/main
  for (const c of corrections) {
    const v = site.quran.verses[c.ref];
    assert.ok(v.en.includes(c.print), `${c.ref} shows the printed words`);
    assert.ok(!v.en.includes(c.file), `${c.ref} no longer shows the file's slip`);
    assert.ok(v.en_file.includes(c.file), `${c.ref} keeps the file's own words beside it`);
    assert.ok(Number.isInteger(c.page) && Number.isInteger(c.leaf), `${c.ref} names the page of the book and the leaf of the scan`);
  }
  assert.equal(site.quran.verses["103:2"].en, "Lo! man is in a state of loss,");
  assert.equal(readFileSync(join(root, SNAPSHOT), "utf8"), before, "loading never rewrites the snapshot");
  // Only the English changes: the Arabic of a corrected verse is the snapshot's, byte for byte.
  const raw = JSON.parse(before).verses;
  for (const c of corrections) assert.equal(site.quran.verses[c.ref].text, raw[c.ref].text);
});

test("a correction that does not fit its verse stops the build", () => {
  for (const [name, change, pattern] of [
    ["words that are not in the verse", (c) => { c.corrections[0].file = "words that are not there"; }, /not found exactly once/],
    ["a verse that is not in the snapshot", (c) => { c.corrections[0].ref = "114:1"; }, /is not a verse of the snapshot/],
    ["no page of the printed book", (c) => { delete c.corrections[0].page; }, /names no page of the printed book/],
    ["a correction that changes nothing", (c) => { c.corrections[0].print = c.corrections[0].file; }, /different words of the printed book/],
  ]) {
    const root = makeRoot();
    editYaml(root, CORRECTIONS, change);
    const { errors } = check(root);
    assert.ok(errors.some((e) => pattern.test(e)), `${name}: expected ${pattern}, got:\n${errors.slice(0, 4).join("\n") || "(no errors)"}`);
  }
});

test("a lesson page shows the corrected meaning and a number beside every verse", async () => {
  const root = makeRoot();
  const out = join(tempDir(), "site");
  const res = await build(root, out);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  const html = readFileSync(join(out, LESSON4), "utf8");
  assert.match(html, /Lo! man is in a state of loss,/);
  assert.ok(!/man is a state of loss/.test(html));
  // Lesson 4 reads the surah one verse at a time, so each verse is headed by its own reference.
  for (const n of ["103:1", "103:2", "103:3"]) assert.ok(text(html).includes(`Qur’an ${n}`), `verse ${n} is named on the page`);
  // Lesson 2 shows two verses in one source box: each carries its number as real text, not as a list
  // marker, which a stylesheet can hide or clip.
  const two = readFileSync(join(out, "en/grades/6/islamic-studies/the-nickname/index.html"), "utf8");
  for (const n of ["49:11", "49:12"]) assert.ok(two.includes(`<p class="ayah-n">${n}</p>`), `verse number ${n} is real text on the page`);
  assert.equal((two.match(/<li class="ayah" value="\d+"><p class="ayah-n">/g) ?? []).length, (two.match(/<li class="ayah"/g) ?? []).length);
});

test("the Sources page names the commit the verses were copied from and what was corrected", async () => {
  const root = makeRoot();
  const commit = JSON.parse(readFileSync(join(root, SNAPSHOT), "utf8")).source.commit;
  assert.match(commit, /^[0-9a-f]{40}$/);
  const out = join(tempDir(), "site");
  assert.equal((await build(root, out)).ok, true);
  const page = text(readFileSync(join(out, "en/sources/index.html"), "utf8"));
  assert.ok(page.includes(`at commit ${commit.slice(0, 11)}.`), "the commit is printed, not left blank");
  assert.ok(!/at commit \./.test(page));
  assert.match(page, /compared every verse shown here, word by word, with a scan of the 1930 London printing/);
  assert.match(page, /No person has repeated this check/);
  assert.match(page, /To the extent that Islam Museum holds rights in it: CC BY-SA 4\.0/);
  assert.ok(!/docs\/|\.yaml|\.md\b/.test(page), "no file name of the repository is printed on a public page");
});

test("a snapshot that does not record its commit is refused", () => {
  const root = makeRoot();
  const snap = JSON.parse(readFileSync(join(root, SNAPSHOT), "utf8"));
  delete snap.source.commit;
  writeFileSync(join(root, SNAPSHOT), JSON.stringify(snap));
  const { errors } = check(root);
  assert.ok(errors.some((e) => /does not record the commit/.test(e)), errors.slice(0, 4).join("\n"));
});

test("a check question that reads a source shows that source", async () => {
  const root = makeRoot();
  const unit = readYaml(root, UNIT);
  const sourceItems = ["a", "b"].flatMap((f) => unit.checks[f].items.filter((it) => it.kind === "source"));
  assert.equal(sourceItems.length, 2);
  for (const it of sourceItems) assert.match(it.show, /^(q|h):/, `${it.id} names the source it shows`);

  const out = join(tempDir(), "site");
  assert.equal((await build(root, out)).ok, true);
  const pageB = readFileSync(join(out, "en/grades/6/islamic-studies/unit-1/check-b/index.html"), "utf8");
  const item = pageB.split('<li class="check-item"').find((part) => part.startsWith(' data-kind="source"'));
  assert.ok(item, "form B has a read-a-source question");
  assert.match(item, /<figure class="source source-quran"/);
  assert.match(item, /<p class="ayah-n">49:11<\/p>/);
  assert.ok(item.indexOf("<figure") < item.indexOf("<fieldset") || item.indexOf("<figure") < item.indexOf('class="ask"') || item.indexOf("<figure") < item.indexOf("<section"), "the source comes before the question");

  // Without `show`, the question is refused; a work (w:) is not something to show; an unknown verse is refused.
  for (const [change, pattern] of [
    [(it) => { delete it.show; }, /a "source" question must show its source/],
    [(it) => { it.show = "w:pickthall-1930"; }, /shows a verse \(q:\) or a report \(h:\), not a work/],
    [(it) => { it.show = "q:114:1"; }, /is not in the snapshot/],
  ]) {
    const r = makeRoot();
    editYaml(r, UNIT, (u) => { change(u.checks.b.items.find((it) => it.kind === "source")); });
    const { errors } = check(r);
    assert.ok(errors.some((e) => pattern.test(e)), `expected ${pattern}, got:\n${errors.slice(0, 4).join("\n") || "(no errors)"}`);
  }
});

test("a sort item with two right places names both in its model answer", async () => {
  const root = makeRoot();
  const out = join(tempDir(), "site");
  assert.equal((await build(root, out)).ok, true);
  const html = readFileSync(join(out, LESSON4), "utf8");
  // Lesson 4: the "ten more chairs" moment is patience first, and a good deed as well.
  const item = html.split('<fieldset class="sort-item"').find((part) => /data-answer="patience deeds"/.test(part.slice(0, 200)));
  assert.ok(item, "the two-answer item is on the page");
  const strong = /<p class="fb-t"><strong>(.*?)<\/strong>/.exec(item)[1];
  assert.equal(strong.split(" / ").length, 2, `both accepted places are named: ${strong}`);
});

test("pages say what the school's licence covers, and a page with Qur'an text does not claim it all", async () => {
  const root = makeRoot();
  const out = join(tempDir(), "site");
  assert.equal((await build(root, out)).ok, true);
  const ld = (file) => JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(readFileSync(join(out, file), "utf8"))[1]);
  const withQuran = ld(LESSON4);
  assert.equal(withQuran.license, undefined, "lesson 4 shows Qur'an 103, which keeps Tanzil's terms");
  assert.match(withQuran.usageInfo, /\/en\/sources\/$/);
  const course = ld("en/grades/6/islamic-studies/index.html");
  assert.equal(course.license, undefined);
  assert.match(course.usageInfo, /\/en\/sources\/$/);
  const home = readFileSync(join(out, "en/index.html"), "utf8");
  assert.match(text(home), /Course text and pictures: free to share with credit \(CC BY-SA 4\.0\)\. Qur’an text and its English meaning keep their own terms: see Sources\./);
  const robots = readFileSync(join(out, "llms.txt"), "utf8");
  assert.match(robots, /the Qur'an text is the Tanzil Project's and keeps its own terms/);
  // The print pack travels on paper: it names tanzil.net itself.
  const pack = readFileSync(join(out, "en/grades/6/islamic-studies/print/index.html"), "utf8");
  const main = pack.slice(pack.indexOf("<main"));
  assert.match(main.slice(0, main.indexOf("</header>")), /href="https:\/\/tanzil\.net"/);
});

test("the fonts ship with their licence, and no font with a reserved name ships", async () => {
  const root = makeRoot();
  const out = join(tempDir(), "site");
  assert.equal((await build(root, out)).ok, true);
  for (const family of ["atkinson-hyperlegible-next", "noto-naskh-arabic", "noto-nastaliq-urdu", "amiri-quran"]) {
    const file = join(out, "assets/fonts/licences", `${family}.txt`);
    assert.ok(existsSync(file), `${family}: licence text is published beside the fonts`);
    const licence = readFileSync(file, "utf8");
    assert.match(licence, /SIL OPEN FONT LICENSE Version 1\.1/i);
    assert.ok(!/with Reserved Font Name/i.test(licence.split("-----")[0]), `${family} reserves no font name`);
  }
  const files = walk(out);
  assert.ok(!files.some((f) => /source-serif/i.test(f)), "no Source Serif file is published");
  const css = readFileSync(join(out, files.find((f) => /^assets\/site\..*\.css$/.test(f))), "utf8");
  assert.ok(!/Source Serif/i.test(css), "the stylesheet no longer names Source Serif");
});

test("the stylesheet and the pictures load nothing from another website", async () => {
  // The guide for adults says a test fails if a page loads a script, a font or a picture from another
  // website. Scripts, links and images in the HTML are checked in build.stest.mjs; this is the rest:
  // what the stylesheet fetches (fonts) and what a drawing could fetch.
  const root = makeRoot();
  const out = join(tempDir(), "site");
  assert.equal((await build(root, out)).ok, true);
  const files = walk(out);
  const sheets = files.filter((f) => f.endsWith(".css"));
  assert.ok(sheets.length >= 1);
  for (const f of sheets) {
    const css = readFileSync(join(out, f), "utf8");
    assert.ok(!/@import/.test(css), `${f}: imports another stylesheet`);
    const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1]);
    assert.ok(urls.length > 0, "the stylesheet names its font files");
    // A relative address stays on the school's own host; anything with a scheme or "//" would leave it.
    for (const u of urls) assert.ok(u.startsWith("data:") || (!/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//")), `${f}: outside address ${u}`);
  }
  const drawings = files.filter((f) => f.endsWith(".svg"));
  assert.ok(drawings.length >= 1);
  for (const f of drawings) {
    const svg = readFileSync(join(out, f), "utf8");
    assert.ok(!/<(?:image|use|script|foreignObject)\b/i.test(svg), `${f}: embeds or runs something`);
    assert.ok(!/(?:href|src)\s*=\s*["'](?:https?:)?\/\//i.test(svg), `${f}: points at another website`);
    assert.ok(!/url\(\s*["']?(?:https?:)?\/\//i.test(svg), `${f}: fetches from another website`);
  }
});

test("a surah's first verse says that its Arabic begins with the surah's opening line", async () => {
  const root = makeRoot(), out = join(tempDir(), "site");
  const res = await build(root, out);
  assert.equal(res.ok, true, (res.errors ?? []).join("\n"));
  const verses = readYaml(root, SNAPSHOT).verses;
  const esc = (s) => s.replace(/&/g, "&amp;");
  // 103:1 is the first verse of its surah: Tanzil's Arabic carries the opening line, the English does not.
  assert.ok(verses["103:1"].text.startsWith(verses["1:1"].text), "the snapshot's 103:1 begins with the opening line");
  const lesson4 = readFileSync(join(out, LESSON4), "utf8");
  // The opening line stands on its own line (a break element); the Arabic itself is unchanged.
  const shown = (html, ref) => html.replaceAll('<br class="q-open">', "").split(`>${esc(verses[ref].text)}</p>`);
  const first = shown(lesson4, "103:1");
  assert.ok(first.length > 1, "lesson 4 shows 103:1");
  assert.match(lesson4, /<br class="q-open">/, "word 1 starts its own line, after the opening");
  for (const after of first.slice(1)) assert.ok(after.startsWith('<p class="note opening-note">'), "the note follows the Arabic of 103:1 each time");
  assert.match(text(lesson4), /The Arabic begins with the line that opens the surah/);
  // The verses after the first carry no note, and neither does a verse from the middle of a surah.
  for (const ref of ["103:2", "103:3"]) for (const after of shown(lesson4, ref).slice(1)) assert.ok(!after.startsWith('<p class="note opening-note">'), `${ref} carries no note`);
  assert.doesNotMatch(readFileSync(join(out, "en/grades/6/islamic-studies/the-nickname/index.html"), "utf8"), /opening-note/);
  // The note is a menu string in every language; the opening line is recognised from verse 1:1 and never typed.
  const school = new URL("..", import.meta.url).pathname;
  for (const lang of ["en", "ar", "ur", "fr", "es", "tr", "id"]) assert.equal(typeof readYaml(school, `i18n/${lang}.yaml`).source.opening, "string", `${lang} has the note`);
  assert.doesNotMatch(readFileSync(new URL("../src/lib/render/blocks.mjs", import.meta.url), "utf8"), /[\u0600-\u06FF]/);
});

test("the snapshot check holds on a shallow checkout, where the commit cannot be worked out", () => {
  // The first release build on GitHub after the snapshot began to record its commit failed here: a workflow
  // checks out one commit, `git log` then names that commit, and the rebuilt snapshot differed by one line.
  const stored = readFileSync(new URL("../sources/quran.snapshot.json", import.meta.url), "utf8");
  const recorded = JSON.parse(stored).source.commit;
  const rebuiltWith = (commit, change = (s) => s) => { const s = JSON.parse(stored); s.source.commit = commit; change(s); return JSON.stringify(s, null, 1) + "\n"; };
  const head = "f".repeat(40);
  assert.equal(rebuiltWith(recorded), stored, "the stored file is in the tool's own format");
  // Full history: byte for byte, the commit included.
  assert.deepEqual(compareSnapshot(stored, rebuiltWith(recorded), { shallow: false }), { ok: true, commitChecked: true });
  assert.equal(compareSnapshot(stored, rebuiltWith(head), { shallow: false }).ok, false, "with full history another commit is a difference");
  // Shallow: the commit is taken as recorded and said not to be checked; everything else still counts.
  assert.deepEqual(compareSnapshot(stored, rebuiltWith(head), { shallow: true }), { ok: true, commitChecked: false });
  const changed = (s) => { s.verses["103:2"].text += " "; };
  for (const shallow of [true, false]) assert.equal(compareSnapshot(stored, rebuiltWith(shallow ? head : recorded, changed), { shallow }).ok, false, `a changed verse is caught (shallow: ${shallow})`);
  const otherBlob = (s) => { s.verses["1:1"].record_blob = "0".repeat(40); };
  assert.equal(compareSnapshot(stored, rebuiltWith(head, otherBlob), { shallow: true }).ok, false, "a different record is caught on a shallow checkout");
  // A stored snapshot with no commit is refused either way.
  for (const shallow of [true, false]) assert.match(compareSnapshot(rebuiltWith(undefined), rebuiltWith(head), { shallow }).why, /does not record the commit/);
});
