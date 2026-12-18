// The private plan for future courses (planning/courses.yaml) and the fixture course that proves the school can
// grow: 12 grades by 5 core subjects, one visible pilot, and nothing unfinished on any page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import { SCHOOL } from "../src/lib/util.mjs";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { buildFixtureSite as buildSite } from "./helpers.mjs";
import { makeRoot, tempDir, readYaml, writeYaml, approveEverything, htmlPages } from "./helpers.mjs";
import { addYoungCourse } from "./young.mjs";

const plan = YAML.parse(readFileSync(join(SCHOOL, "planning/courses.yaml"), "utf8"));
const catalog = YAML.parse(readFileSync(join(SCHOOL, "content/catalog.yaml"), "utf8"));
const everyFile = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? everyFile(p) : [p]; });

test("the plan reserves 60 grade-course pairs with stable, unique ids, and the catalogue holds exactly those no longer planned", () => {
  const core = catalog.subjects.filter((s) => s.kind === "core").map((s) => s.id);
  assert.equal(core.length, 5);
  assert.equal(catalog.grades.length, 12);
  assert.equal(plan.courses.length, 60);
  assert.equal(new Set(plan.courses.map((c) => c.id)).size, 60, "ids are unique");
  for (const g of catalog.grades) for (const s of core) assert.equal(plan.courses.filter((c) => c.grade === g.id && c.subject === s).length, 1, `${g.id} ${s}`);
  for (const c of plan.courses) assert.match(c.id, new RegExp(`^[a-z]{2}-${c.grade}$`), c.id);
  assert.deepEqual(plan.status_values, ["planned", "pilot", "published"]);
  for (const c of plan.courses) assert.ok(plan.status_values.includes(c.status), `${c.id}: status "${c.status}"`);
  // What the site builds is exactly the courses that are no longer only planned.
  assert.equal(new Set(catalog.courses).size, catalog.courses.length, "the catalogue lists each course once");
  assert.deepEqual([...catalog.courses].sort(), plan.courses.filter((c) => c.status !== "planned").map((c) => c.id).sort());
  for (const e of plan.electives) assert.equal(catalog.subjects.find((s) => s.id === e.subject)?.kind, "elective", e.id);
});

test("nothing reads the plan: no source file of the build, the checker or the Worker names it", () => {
  for (const dir of ["src", "tools"]) for (const f of everyFile(join(SCHOOL, dir))) assert.ok(!/planning\//.test(readFileSync(f, "utf8")), `${f} reads planning/`);
});

// Example courses, each made from the finished Unit 1 with every id renamed. All fictional, none published.
// Together they cover the brief's list: Grade 1, Grade 12, Arabic, Qur'an and an elective.
// The examples of Grades 1 and 4 are not copies of a Grade 6 unit: a lesson of those grades is shorter and its
// sentences are shorter (decision D44), so they are the small young-grade unit of test/young.mjs, which has the
// same shape, the same addresses and its own ids.
const FIXTURES = [
  { id: "qr-g04", grade: "g04", n: 4, subject: "quran", slug: "quran", band: "3-5" },
  { id: "is-g01", grade: "g01", n: 1, subject: "islamic-studies", slug: "islamic-studies", band: "1-2" },
  { id: "ar-g07", grade: "g07", n: 7, subject: "arabic", slug: "arabic", band: "6-8" },
  { id: "tp-g08", grade: "g08", n: 8, subject: "topics", slug: "islamic-geography", band: "6-8" },
  { id: "hd-g12", grade: "g12", n: 12, subject: "hadith", slug: "hadith", band: "9-12" },
];
function addFixtureCourse(root, f = FIXTURES[0]) {
  if (f.n <= 5) return addYoungCourse(root, f);
  const from = "content/courses/is-g06", to = `fixtures/${f.id}`;
  const rename = (rel) => YAML.parse(readFileSync(join(root, from, rel), "utf8").replaceAll("is-g06", f.id));
  const course = rename("course.yaml");
  Object.assign(course, { grade: f.grade, subject: f.subject, slug: f.slug, status: "fixture", band: f.band, title: "Fixture course (not a real course)", short: `Fixture ${f.id}`, headline: "A fictional second course", connections: [] });
  delete course.grades; delete course.former_slugs;
  writeYaml(root, `${to}/course.yaml`, course);
  writeYaml(root, `${to}/units/u1.yaml`, rename("units/u1.yaml"));
  for (const n of ["l01", "l02", "l03", "l04"]) writeYaml(root, `${to}/lessons/${n}.yaml`, rename(`lessons/${n}.yaml`));
}

test("a second course in another grade and subject builds as a fixture, at its own addresses", async () => {
  const root = makeRoot();
  addFixtureCourse(root);
  const site = loadSite({ root, fixtures: true });
  const report = checkSite(site, { partial: true });
  assert.deepEqual(report.errors, []);
  assert.deepEqual(site.courses.map((c) => [c.id, c.fixture]), [["is-g06", false], ["qr-g04", true]]);

  const out = tempDir();
  const built = await buildSite({ root, out, target: "fixture", partial: true, quiet: true });
  assert.equal(built.ok, true, JSON.stringify(built.errors));
  for (const f of ["en/grades/4/index.html", "en/grades/4/quran/index.html", "en/grades/4/quran/unit-1/index.html", "en/grades/4/quran/the-missing-box/index.html", "en/grades/6/islamic-studies/the-missing-box/index.html"]) assert.ok(existsSync(join(out, f)), `missing ${f}`);
  const lesson = readFileSync(join(out, "en/grades/4/quran/the-missing-box/index.html"), "utf8");
  assert.match(lesson, /<link rel="canonical" href="https:\/\/school\.islam\.museum\/en\/grades\/4\/quran\/the-missing-box\/"/);
  // The two courses keep their own identifiers: no anchor or record id of one appears on the other's page.
  assert.ok(lesson.includes("qr-g04-u1-l1") && !lesson.includes("is-g06-u1-l1"), "the fixture lesson uses its own ids");
  // Every page of a fixture build says what it is, and no search engine is invited.
  for (const { file, html } of await htmlPages(out)) {
    if (file === "index.html") continue;
    assert.match(html, /data-i18n="draft\.fixture"/, `${file}: fixture band`);
    assert.match(html, /<meta name="robots" content="noindex/, `${file}: noindex`);
  }
});

test("unpublished examples for Grade 1, Grade 12, Arabic, Qur'an and an elective build side by side, each at its own addresses", async () => {
  const root = makeRoot();
  for (const f of FIXTURES) addFixtureCourse(root, f);
  const site = loadSite({ root, fixtures: true });
  assert.deepEqual(checkSite(site, { partial: true }).errors, [], "no id of one course collides with another");
  assert.deepEqual(site.courses.filter((c) => c.fixture).map((c) => c.id).sort(), FIXTURES.map((f) => f.id).sort());
  const out = tempDir();
  const built = await buildSite({ root, out, target: "fixture", partial: true, quiet: true });
  assert.equal(built.ok, true, JSON.stringify(built.errors));
  for (const f of FIXTURES) {
    const base = `en/grades/${f.n}/${f.slug}`;
    for (const p of [`en/grades/${f.n}/index.html`, `${base}/index.html`, `${base}/unit-1/index.html`, `${base}/the-missing-box/index.html`]) assert.ok(existsSync(join(out, p)), p);
    const lesson = readFileSync(join(out, base, "the-missing-box/index.html"), "utf8");
    assert.ok(lesson.includes(`href="https://school.islam.museum/${base}/the-missing-box/"`), `${f.id}: its own canonical address`);
    const own = `${f.id}-u1-l1`;
    assert.ok(lesson.includes(own), `${f.id}: its own ids`);
    for (const other of [{ id: "is-g06" }, ...FIXTURES].filter((x) => x.id !== f.id)) assert.ok(!lesson.includes(`${other.id}-u1-l1`), `${f.id}: no id of ${other.id}`);
  }
  // The real pilot is untouched beside them.
  assert.ok(existsSync(join(out, "en/grades/6/islamic-studies/the-missing-box/index.html")));
  for (const { file, html } of await htmlPages(out)) {
    if (file === "index.html") continue;
    assert.match(html, /data-i18n="draft\.fixture"/, `${file}: fixture band`);
    assert.match(html, /<meta name="robots" content="noindex/, `${file}: noindex`);
  }
});

test("a fixture course never reaches a preview or a release, and never holds one up", async () => {
  const root = makeRoot();
  for (const f of FIXTURES) addFixtureCourse(root, f);
  for (const target of ["preview", "release"]) {
    if (target === "release") approveEverything(root); // approves the real records only; the fixture stays a draft
    const out = tempDir();
    const built = await buildSite({ root, out, target, partial: true, quiet: true });
    assert.equal(built.ok, true, `${target}: ${JSON.stringify(built.errors)}`);
    for (const f of FIXTURES) assert.ok(!existsSync(join(out, `en/grades/${f.n}`)), `${target}: no Grade ${f.n} page`);
    for (const f of everyFile(out)) {
      if (/\.(woff2|png|ico|jpg|mp3)$/.test(f)) continue;
      const text = readFileSync(f, "utf8");
      assert.ok(!/(qr-g04|is-g01|ar-g07|tp-g08|hd-g12)|grades\/(1|4|7|8|12)\/|Fixture course|islamic-geography/.test(text), `${target}: ${f.slice(out.length + 1)} mentions a fixture course`);
    }
  }
});

test("the school shows no empty card, false count or unfinished page for a planned course", async () => {
  const out = tempDir();
  const built = await buildSite({ root: makeRoot(), out, target: "preview", partial: true, quiet: true });
  assert.equal(built.ok, true);
  // Only Grade 6 and only Islamic Studies have pages.
  assert.deepEqual(readdirSync(join(out, "en/grades")).filter((n) => /^\d+$/.test(n)), ["6"]);
  assert.deepEqual(readdirSync(join(out, "en/grades/6")).filter((n) => statSync(join(out, "en/grades/6", n)).isDirectory()), ["islamic-studies"]);
  const planned = plan.courses.filter((c) => c.status === "planned");
  for (const { file, html } of await htmlPages(out)) {
    assert.ok(!/coming soon|under construction|more courses soon/i.test(html), `${file}: promises an unfinished course`);
    for (const c of planned) assert.ok(!html.includes(`"${c.id}"`) && !html.includes(`${c.id}.u`), `${file}: names planned course ${c.id}`);
  }
});
