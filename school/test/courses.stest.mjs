// A school of more than one course. The courses are full-size copies of Islamic Studies 6 under other ids
// (test/helpers.mjs, cloneCourse): test data, not courses that exist. With one course the school-wide pages
// are that course's; with several they list the courses, and each course has its own explore, practice and
// adults' pages.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { buildSite } from "../src/build.mjs";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { SCHOOL, walk } from "../src/lib/util.mjs";
import { makeSchoolRoot, cloneCourse, tempDir, editYaml, htmlPages } from "./helpers.mjs";

const SUBJECTS = { "qr-g06": "quran", "ar-g06": "arabic", "ih-g06": "islamic-history", "hd-g06": "hadith" };
const SLUGS = ["islamic-studies", ...Object.values(SUBJECTS)];
const school = (...ids) => {
  const root = makeSchoolRoot();
  for (const id of ids) cloneCourse(root, { id, subject: SUBJECTS[id] });
  return root;
};
async function build(root, extra = {}) {
  const out = join(tempDir(), "site");
  const res = await buildSite({ root, out, target: "release", quiet: true, commit: "0".repeat(40), ...extra });
  assert.equal(res.ok, true, (res.errors ?? []).slice(0, 20).join("\n"));
  const read = (path) => readFileSync(join(out, path.endsWith("/") ? `${path}index.html` : path), "utf8");
  const json = (prefix) => JSON.parse(read(`assets/${walk(join(out, "assets")).find((f) => f.startsWith(prefix))}`));
  return { out, res, read, json };
}
const main = (html) => html.match(/<main\b[^>]*>([\s\S]*)<\/main>/)[1];
const hrefs = (html) => [...html.matchAll(/href="([^"#?]+)[^"]*"/g)].map((m) => m[1]);
const script = (out, prefix) => readFileSync(join(out, "assets", walk(join(out, "assets")).find((f) => f.startsWith(prefix) && f.endsWith(".js"))), "utf8");
const G = "/en/grades/6/";
const SCHOOL_WIDE = ["/en/", `${G}`, "/en/explore/", "/en/practice/", "/en/my-work/", "/en/parents-and-teachers/", "/en/sources/", "/404.html"];

let one, two, five, fiveRoot;
before(async () => {
  one = await build(school());
  two = await build(school("qr-g06"));
  fiveRoot = school("qr-g06", "ar-g06", "ih-g06", "hd-g06");
  five = await build(fiveRoot);
});

test("with one course nothing of the several-course school appears, in the pages or in the scripts", async () => {
  for (const path of ["explore/", "practice/", "parents-and-teachers/"]) assert.ok(!existsSync(join(one.out, `en/grades/6/islamic-studies/${path}index.html`)), path);
  for (const { file, html } of await htmlPages(one.out)) assert.ok(!/data-i18n="many\./.test(html), `${file}: a several-course message`);
  assert.ok(!script(one.out, "app.").includes("many."), "the script is sent no several-course message");
  assert.ok(!Object.keys(one.json("i18n.ar.")).some((k) => k.startsWith("many.")));
  assert.match(one.read("/en/"), /<a class="nav-a" href="\/en\/grades\/6\/islamic-studies\/">/);
  assert.ok(!/ways-h/.test(one.read(G)), "no ways to study");
});

test("the school-wide addresses stay, and every course keeps its own pages", async () => {
  for (const site of [one, two, five]) for (const path of SCHOOL_WIDE) assert.ok(existsSync(join(site.out, path.endsWith("/") ? `${path}index.html` : path)), path);
  for (const slug of SLUGS) for (const path of ["", "explore/", "practice/", "parents-and-teachers/", "answers/", "print/", "the-missing-box/"]) assert.ok(existsSync(join(five.out, `en/grades/6/${slug}/${path}index.html`)), `${slug}/${path}`);
});

test("the home page shows a card for every released course, and no course before the others", () => {
  const home = main(five.read("/en/"));
  for (const slug of SLUGS) assert.ok(hrefs(home).includes(`${G}${slug}/`), slug);
  assert.equal((home.match(/<a class="card /g) ?? []).length, 5);
  assert.ok(!/data-start/.test(home), "no single lesson to start");
  assert.match(home, /data-continue/);
  assert.match(home, /data-i18n="home\.howHead"/);
  assert.match(home, /data-i18n="course\.englishNote"/);
});

test("the menu and the footer lead to the list of courses, with a plural label", async () => {
  for (const { file, html } of await htmlPages(five.out)) {
    if (file === "index.html") continue;
    const chrome = html.replace(/<main\b[\s\S]*<\/main>/, "");
    assert.equal((chrome.match(/href="\/en\/grades\/6\/"[^>]*>(?:<svg[\s\S]*?<\/svg>)?<span data-i18n="many\.courses">Courses</g) ?? []).length, 3, `${file}: header, footer and tab bar`);
    assert.ok(!/data-i18n="nav\.course"/.test(html), `${file}: the singular label`);
    assert.match(chrome, /data-i18n="many\.english"/, `${file}: footer`);
  }
});

test("the ways to study are offered only when every course a way names is released", () => {
  const ways = (site) => [...(main(site.read(G)).match(/<section aria-labelledby="ways-h">[\s\S]*?<\/section>/)?.[0] ?? "").matchAll(/<h3><span data-i18n="many\.(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(ways(two), ["wayOne"]);
  assert.deepEqual(ways(five), ["wayOne", "wayRegular", "wayFull"]);
  const full = main(five.read(G)).match(/data-i18n="many\.wayFull"[\s\S]*?<\/li>/)[0];
  for (const slug of SLUGS) assert.ok(full.includes(`${G}${slug}/`), `full programme: ${slug}`);
  const regular = main(five.read(G)).match(/data-i18n="many\.wayRegular"[\s\S]*?<\/li>/)[0];
  assert.deepEqual(hrefs(regular), [`${G}islamic-studies/`, `${G}quran/`, `${G}arabic/`]);
});

test("nothing promises or counts a course that is not released", async () => {
  for (const { file, html } of await htmlPages(two.out)) {
    assert.ok(!/coming soon|under construction|more courses soon/i.test(html), file);
    assert.ok(!/grades\/6\/(arabic|hadith|islamic-history)\/|ar-g06|hd-g06|ih-g06/.test(html), `${file}: names a course that is not released`);
  }
});

test("explore, practice and the adults' page list the courses, and each course has its own", () => {
  for (const [hub, own] of [["/en/explore/", "explore/"], ["/en/practice/", "practice/"], ["/en/parents-and-teachers/", "parents-and-teachers/"]]) {
    for (const slug of SLUGS) assert.ok(hrefs(main(five.read(hub))).includes(`${G}${slug}/${own}`), `${hub} lists ${slug}`);
  }
  assert.match(five.read("/en/explore/"), /data-search/);
  assert.match(five.read("/en/practice/"), /data-continue/);
  const practice = main(five.read(`${G}quran/practice/`));
  assert.equal((practice.match(/class="rc"/g) ?? []).length, 64, "that course's review cards");
  assert.ok(practice.includes('data-recall="qr-g06.u1.l1.r1"') && !practice.includes("is-g06"), "and no other course's");
  const explore = main(five.read(`${G}quran/explore/`));
  assert.ok(!explore.includes("islamic-studies"), "one course's words, questions and sources only");
  assert.ok(hrefs(main(five.read(`${G}quran/the-missing-box/`))).includes(`${G}quran/practice/`), "a lesson leads to its own course's practice");
  assert.match(five.read(`${G}quran/`), new RegExp(`href="${G}quran/parents-and-teachers/"`));
});

test("my work shows the progress of every course, and the sources page covers every course", () => {
  const work = main(five.read("/en/my-work/"));
  assert.equal((work.match(/data-work-course=/g) ?? []).length, 5);
  assert.equal((work.match(/data-work-unit=/g) ?? []).length, 40);
  assert.equal((work.match(/data-work-lesson=/g) ?? []).length, 160);
  const sources = main(five.read("/en/sources/"));
  for (const slug of SLUGS) assert.ok(sources.includes(`${G}${slug}/`), `sources cite lessons of ${slug}`);
  assert.match(sources, /<span lang="en">Example quran<\/span>: <a /, "a lesson number names its course");
});

test("search, the outline, the offline pack, llms.txt and the build record know every course", () => {
  const outline = five.json("outline.");
  assert.deepEqual(outline.courses.map((c) => c.p), SLUGS.map((s) => `${G}${s}/practice/`));
  const { items } = five.json("search.");
  for (const slug of SLUGS) {
    assert.ok(items.some((i) => i.k === "page" && i.u === `${G}${slug}/`), `${slug} can be searched for`);
    assert.ok(items.some((i) => i.k === "word" && i.u.startsWith(`${G}${slug}/explore/#word-`)), `${slug}: a word leads to its course`);
  }
  for (const i of items.filter((x) => x.k === "word")) {
    const [path, anchor] = i.u.split("#");
    assert.ok(five.read(path).includes(`id="${anchor}"`), i.u);
  }
  const paths = JSON.parse(five.read("offline/manifest.json")).files.map((f) => f.path);
  for (const slug of SLUGS) assert.ok(paths.includes(`${G}${slug}/practice/`), slug);
  const llms = five.read("llms.txt");
  assert.match(llms, /5 courses: /);
  for (const slug of SLUGS) assert.ok(llms.includes(`${G}${slug}/the-missing-box/`), slug);
  assert.match(llms, /AI-REVIEWED, NOT REVIEWED BY A PERSON/);
  assert.deepEqual(JSON.parse(five.read("build.json")).ai_release.map((r) => r.course), ["is-g06", "qr-g06", "ar-g06", "ih-g06", "hd-g06"]);
});

test("the school-wide edition is the newest of its courses'; each course keeps its own", async () => {
  const root = school();
  cloneCourse(root, { id: "qr-g06", subject: "quran", edition: "2027.03" });
  const site = await build(root);
  assert.equal(JSON.parse(site.read("build.json")).edition, "2027.03");
  assert.match(site.read("/en/"), /data-i18n-args="\{&quot;edition&quot;:&quot;2027\.03&quot;\}"/);
  assert.ok(!site.read(`${G}islamic-studies/`).includes("2027.03"));
});

test("every page of a school of five courses is inside both budgets", () => {
  const run = spawnSync(process.execPath, [join(SCHOOL, "tools/measure.mjs"), "--dir", five.out], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test("a review copy's sources page covers its own course only, and no release is built that way", async () => {
  const root = school("hd-g06");
  // A report only the second course cites.
  editYaml(root, "sources/hadith.yaml", (h) => { h.reports.push({ ...h.reports[0], id: "test-only-report", number: "999999", collection: "Sahih al-Bukhari" }); });
  editYaml(root, "content/courses/hd-g06/lessons/l01.yaml", (l) => { l.sources.push("h:test-only-report"); });
  const out = join(tempDir(), "preview");
  const res = await buildSite({ root, out, target: "preview", quiet: true, partial: true, sourcesFor: "is-g06" });
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  const page = main(readFileSync(join(out, "en/sources/index.html"), "utf8"));
  assert.ok(!page.includes("999999") && !page.includes("/hadith/"), "nothing of the other course");
  assert.ok(page.includes(`${G}islamic-studies/`));
  for (const bad of [{ target: "release", sourcesFor: "is-g06" }, { target: "preview", sourcesFor: "nothing" }]) {
    assert.equal((await buildSite({ root, out: join(tempDir(), "x"), quiet: true, partial: true, ...bad })).ok, false, JSON.stringify(bad));
  }
});

test("the checker refuses two pictures with one id, two courses at one address and a lesson at a course page's address", () => {
  const errorsAfter = (change) => { const root = school("qr-g06"); change(root); return checkSite(loadSite({ root })).errors.join("\n"); };
  assert.equal(errorsAfter(() => {}), "");
  assert.match(errorsAfter((root) => editYaml(root, "assets/register.yaml", (r) => { r.assets.push({ ...r.assets[0] }); })), /picture id ".+" is registered twice/);
  assert.match(errorsAfter((root) => editYaml(root, "content/courses/qr-g06/course.yaml", (c) => { c.slug = "islamic-studies"; })), /is already the address of is-g06/);
  for (const slug of ["explore", "practice", "parents-and-teachers"]) assert.match(errorsAfter((root) => editYaml(root, "content/courses/qr-g06/lessons/l01.yaml", (l) => { l.slug = slug; })), /not a reserved page name/, slug);
});

test("a unit summary lists a word once, however many of its lessons introduce it", async () => {
  const root = makeSchoolRoot(1);
  for (const n of ["l01", "l02"]) editYaml(root, `content/courses/is-g06/lessons/${n}.yaml`, (l) => { l.terms[0] = { id: l.terms[0].id, term: "Repeated word", plain: "a word both lessons introduce" }; });
  const out = tempDir();
  const built = await buildSite({ root, out, target: "preview", partial: true, quiet: true });
  assert.equal(built.ok, true, JSON.stringify(built.errors));
  const html = readFileSync(join(out, "en/grades/6/islamic-studies/unit-1/summary/index.html"), "utf8");
  assert.equal(html.split("<dt>Repeated word</dt>").length - 1, 1);
});

test("a two-digit grade has its own address and is listed after the single-digit grades", async () => {
  const root = school();
  cloneCourse(root, { id: "is-g10", subject: "islamic-studies" });
  editYaml(root, "content/courses/is-g10/course.yaml", (c) => { c.grade = "g10"; });
  cloneCourse(root, { id: "is-g09", subject: "islamic-studies" });
  editYaml(root, "content/courses/is-g09/course.yaml", (c) => { c.grade = "g09"; });
  const site = await build(root);
  assert.ok(existsSync(join(site.out, "en/grades/10/index.html")));
  assert.ok(existsSync(join(site.out, "en/grades/10/islamic-studies/the-missing-box/index.html")));
  const cards = [...site.read("/en/").matchAll(/<a class="card[^"]*" href="\/en\/grades\/(\d+)\/islamic-studies\/">/g)].map((m) => m[1]);
  assert.deepEqual(cards, ["6", "9", "10"]);
});
