// Shared test helpers. A test never builds into the project's own dist/ and never edits the
// project's records: it copies Unit 1 (the finished, proven unit) into a temporary root and
// works there. `buildSite({ root })` and `loadSite({ root })` accept such a root.
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import YAML from "yaml";
import { SCHOOL, sha256, walk } from "../src/lib/util.mjs";
import { loadSite, LOCALES } from "../src/lib/load.mjs";
import { buildSite as buildSchoolSite } from "../src/build.mjs";
import { reviewables, releaseDigest } from "../src/lib/release.mjs";

const COURSE = "content/courses/is-g06";
const temps = [];
process.on("exit", () => { for (const d of temps) rmSync(d, { recursive: true, force: true }); });

export function tempDir(prefix = "school-test-") {
  const d = mkdtempSync(join(tmpdir(), prefix));
  temps.push(d);
  return d;
}

/** Explicitly partial unit-test build: only this helper's temporary roots may omit unused menu dictionaries.
 * The actual CLI never calls this adapter and always checks the complete seven-language utility contract. */
export function buildFixtureSite(opts) {
  if (!opts?.root || !temps.includes(opts.root)) throw new Error("A fixture build requires an owned temporary root");
  const pageToolLocales = LOCALES.filter(loc => Object.keys(readYaml(opts.root, `i18n/${loc}.yaml`) ?? {}).length > 0);
  return buildSchoolSite({ ...opts, pageToolLocales });
}

/**
 * A complete small school: the real course record cut down to Unit 1, with the real sources,
 * picture, English dictionary and review policy. Other menu languages start empty unless asked for.
 */
export function makeRoot({ menus = false, extras = false } = {}) {
  const root = tempDir();
  const copy = (rel) => cpSync(join(SCHOOL, rel), join(root, rel), { recursive: true });
  for (const rel of ["content/catalog.yaml", "content/pages.yaml", `${COURSE}/units/u1.yaml`, "sources", "assets/register.yaml", "assets/art/u1-empty-table.svg", "i18n/en.yaml", "reviews/policy.yaml"]) copy(rel);
  for (const n of ["l01", "l02", "l03", "l04"]) copy(`${COURSE}/lessons/${n}.yaml`);
  // The real catalogue may list more courses than this one; the temporary school holds only the first.
  editYaml(root, "content/catalog.yaml", (c) => { c.courses = ["is-g06"]; });
  const course = YAML.parse(readFileSync(join(SCHOOL, COURSE, "course.yaml"), "utf8"));
  course.units = ["is-g06.u1"];
  // The temporary school starts with no recording, whatever the real course links today
  // (since 28 December 2026 every course links its published School Podcast episode).
  delete course.podcast_video;
  // The temporary school starts as a draft, whatever the real records say today (since 16 December
  // 2026 they say `released`, with their review log). Each test then takes the route it is about:
  // `aiRelease` or `approveEverything`. The real course's own release is tested in release.stest.mjs.
  const asDraft = (review) => ({ status: "draft", authored_by: review.authored_by, human_review: "none" });
  course.review = asDraft(course.review);
  for (const name of ["units/u1.yaml", ...["l01", "l02", "l03", "l04"].map((n) => `lessons/${n}.yaml`)]) {
    const file = join(root, COURSE, name), text = readFileSync(file, "utf8");
    const line = text.split("\n").find((l) => l.startsWith("review:"));
    writeFileSync(file, text.replace(line, `review: ${JSON.stringify(asDraft(YAML.parse(line).review))}`));
  }
  writeYaml(root, `${COURSE}/course.yaml`, course);
  // With `menus`, the real translated dictionaries come along (for right-to-left and language tests).
  for (const loc of ["ar", "ur", "fr", "es", "tr", "id"]) { if (menus) copy(`i18n/${loc}.yaml`); else writeFileSync(join(root, "i18n", `${loc}.yaml`), "{}\n"); }
  // With `extras`, the course-wide records that do not depend on other units come along too.
  if (extras) for (const name of ["podcast.yaml", "adults.yaml"]) if (existsSync(join(SCHOOL, COURSE, name))) copy(`${COURSE}/${name}`);
  if (extras && existsSync(join(root, COURSE, "podcast.yaml"))) editYaml(root, `${COURSE}/podcast.yaml`, (p) => { p.review = asDraft(p.review); });
  writeYaml(root, "reviews/approvals.yaml", { approvals: [] });
  return root;
}

/**
 * A school holding the whole of Islamic Studies 6 as committed, with its review log, and nothing else.
 * `cloneCourse` adds further full-size courses to it.
 */
export function makeSchoolRoot() {
  const root = tempDir();
  const copy = (rel) => cpSync(join(SCHOOL, rel), join(root, rel), { recursive: true });
  for (const rel of ["content/catalog.yaml", "content/pages.yaml", COURSE, "sources", "assets", "i18n", "reviews/policy.yaml", "reviews/approvals.yaml", "reviews/is-g06"]) copy(rel);
  editYaml(root, "content/catalog.yaml", (c) => { c.courses = ["is-g06"]; });
  return root;
}

/**
 * A copy of Islamic Studies 6 under another id and subject, with every record id, the episode number and
 * the review log renamed, listed in the catalogue as a second released course. Test data only: the text
 * is the first course's, and no such course exists.
 */
export function cloneCourse(root, { id, subject, edition }) {
  const rename = (text) => text.replaceAll("is-g06", id).replaceAll("IS-G06", id.toUpperCase());
  for (const [from, to] of [[COURSE, `content/courses/${id}`], ["reviews/is-g06", `reviews/${id}`]]) {
    for (const file of walk(join(SCHOOL, from))) {
      mkdirSync(join(root, to, file, ".."), { recursive: true });
      writeFileSync(join(root, to, file), rename(readFileSync(join(SCHOOL, from, file), "utf8")));
    }
  }
  editYaml(root, `content/courses/${id}/course.yaml`, (c) => {
    Object.assign(c, { subject, slug: subject, status: "published", title: `Example ${subject} course`, short: `Example ${subject}`, headline: `An example ${subject} course` });
    if (edition) c.edition = edition;
  });
  if (edition) editYaml(root, `content/courses/${id}/podcast.yaml`, (p) => { p.course_edition = edition; });
  editYaml(root, "content/catalog.yaml", (c) => { c.courses.push(id); });
}

export const readYaml = (root, rel) => YAML.parse(readFileSync(join(root, rel), "utf8"));
export function writeYaml(root, rel, data) {
  mkdirSync(join(root, rel, ".."), { recursive: true });
  writeFileSync(join(root, rel), YAML.stringify(data, { lineWidth: 0 }));
}
export function editYaml(root, rel, fn) { const data = readYaml(root, rel); fn(data); writeYaml(root, rel, data); }

/**
 * Make a release wait for the named approvals (decision D10), whatever the school's own policy
 * says today. The temporary school starts with a copy of the real reviews/policy.yaml, which since
 * 16 December 2026 carries the founder's decision that a course is released on its AI review (D20).
 */
export function requireApprovals(root) { editYaml(root, "reviews/policy.yaml", (p) => { p.release = { approvals: "required" }; }); }

/**
 * Turn the temporary school into one that fictional reviewers have fully approved, under the
 * policy that requires approvals. This is how the tests reach a release by the approvals route:
 * by satisfying the gate with fixture approvals in a temporary root, never by switching it off.
 */
export function approveEverything(root) {
  requireApprovals(root);
  const lessons = ["l01", "l02", "l03", "l04"].map((n) => `${COURSE}/lessons/${n}.yaml`);
  for (const rel of [`${COURSE}/course.yaml`, `${COURSE}/units/u1.yaml`, ...lessons]) editYaml(root, rel, (r) => { r.review = { status: "approved", authored_by: r.review.authored_by, human_review: "Fixture reviewers (test only)" }; });
  if (existsSync(join(root, COURSE, "podcast.yaml"))) editYaml(root, `${COURSE}/podcast.yaml`, (p) => { p.review = { status: "approved", authored_by: p.review.authored_by, human_review: "Fixture reviewers (test only)" }; });
  // The real registers record open questions, which rightly block a real release.
  editYaml(root, "sources/hadith.yaml", (h) => { for (const r of h.reports) delete r.open_question; });
  editYaml(root, "sources/register.yaml", (w) => { for (const r of w.works) delete r.open_question; });
  const site = loadSite({ root });
  const records = reviewables(site);
  const digest = releaseDigest(records);
  const policy = readYaml(root, "reviews/policy.yaml");
  const approvals = [];
  const sign = (role, target, hash) => approvals.push({ role, target, hash, name: `Fixture ${role}`, date: "2027-01-15", statement: "Fixture approval used only by the automated tests." });
  for (const role of policy.roles) {
    if (role.scope === "release") sign(role.id, "release", digest);
    else for (const r of records.filter((x) => role.kinds.includes(x.kind))) sign(role.id, r.id, r.hash);
  }
  writeYaml(root, "reviews/approvals.yaml", { approvals });
  return { approvals, digest };
}

/**
 * Record a complete AI review of the temporary course and its sign-off (decision D20): a log with
 * stand-in findings, the two findings files, and every record marked as released. `change` may
 * spoil the log before it is written, to test what the gate refuses. Nothing here is a real review.
 */
export function aiRelease(root, change = () => {}) {
  const dir = "reviews/is-g06";
  const said = "Fixture text used only by the automated tests.";
  const log = {
    format: "im.school.ai-review/1", course: "is-g06", scope: "en", human_review: "none",
    pdf: { built: "2027-01-10", tool: "tools/review-pdf.mjs", pages: 60, committed: false },
    reviews: ["ChatGPT", "Gemini"].map((by) => ({ by, model: "Fixture model (test only)", read_whole_pdf: true, review_file: `${dir}/${by.toLowerCase()}-review-2027-01-10.md` })),
    issues: [
      { id: "C-H01", by: "ChatGPT", severity: "high", location: "is-g06.u1.l1", summary: said, decision: "fixed", change: said },
      { id: "G-M01", by: "Gemini", severity: "medium", location: "is-g06.u1.l2", summary: said, decision: "rejected", reason: said },
      { id: "G-L01", by: "Gemini", severity: "low", location: "is-g06.u1.l3", summary: said, decision: "deferred-low" },
    ],
    sign_off: { date: "2027-01-15", signed_off_by: "Fixture model (AI)", status: "released", human_review: "none" },
  };
  mkdirSync(join(root, dir), { recursive: true });
  for (const r of log.reviews) writeFileSync(join(root, r.review_file), `${said}\n`);
  change(log);
  writeFileSync(join(root, dir, "review-log.json"), JSON.stringify(log, null, 1));
  const lessons = ["l01", "l02", "l03", "l04"].map((n) => `${COURSE}/lessons/${n}.yaml`);
  const records = [`${COURSE}/course.yaml`, `${COURSE}/units/u1.yaml`, ...lessons, ...(existsSync(join(root, COURSE, "podcast.yaml")) ? [`${COURSE}/podcast.yaml`] : [])];
  for (const rel of records) editYaml(root, rel, (r) => { r.review = { status: "released", authored_by: r.review.authored_by, ai_review: { by: ["ChatGPT", "Gemini"], date: "2027-01-10" }, revised_by: "Fixture model (AI)", released: "2027-01-15", human_review: "none", log: `${dir}/review-log.json` }; });
  return log;
}

/** Every file under `dir` with its SHA-256, as one comparable object. */
export async function treeHashes(dir) {
  return Object.fromEntries(walk(dir).map((f) => [f, sha256(readFileSync(join(dir, f)))]));
}

export const htmlPages = async (dir) => {
  return walk(dir).filter((f) => f.endsWith(".html")).map((f) => ({ file: f, html: readFileSync(join(dir, f), "utf8") }));
};

/**
 * Put stand-in bytes where a recording would be and describe them in the episode record. The
 * bytes are not audio: the build only verifies and copies the file, and these tests are about
 * that. Nothing here is, or is presented as, a real episode.
 */
export function standInRecording(root, status = "recorded", { file = "is-g06-en-01.mp3" } = {}) {
  const data = Buffer.concat([Buffer.from("ID3"), Buffer.alloc(8189, 7)]);
  mkdirSync(join(root, "media"), { recursive: true });
  writeFileSync(join(root, "media", file), data);
  editYaml(root, `${COURSE}/podcast.yaml`, (p) => { p.audio = { status, file, bytes: data.length, seconds: 720, sha256: sha256(data), published: "2027-01-20", performers: "Fixture voices (test only)." }; });
  return data;
}

/** Stand-in vocabulary for tests: ordinary course-written Arabic and two words of 1:2. No such course exists. */
export const TEST_WORDS = [
  { id: "kitab", ar: "كِتَابٌ", translit: "kitabun", meaning: "a book", verified: "Fixture entry used only by the automated tests." },
  { id: "jadid", ar: "هٰذَا كِتَابٌ جَدِيدٌ", translit: "hadha kitabun jadid", meaning: "this is a new book", note: "A fixture sentence.", verified: "Fixture entry used only by the automated tests." },
  { id: "rabb", quran: "1:2", word: 3, translit: "rabbi", meaning: "Lord", verified: "Fixture entry used only by the automated tests." },
];

/**
 * Give the temporary school's first course a vocabulary, and use both mechanisms in lesson 1 (and in the
 * episode, when it is there): tokens in a title, a story and an option, a `words` block and a `verse` block.
 */
export function addWords(root) {
  writeYaml(root, `${COURSE}/vocabulary.yaml`, { id: "is-g06.vocabulary", updated: "2026-12-16", review: { status: "draft", authored_by: "Test fixture", human_review: "none" }, entries: structuredClone(TEST_WORDS) });
  editYaml(root, `${COURSE}/lessons/l01.yaml`, (l) => {
    l.title = "The missing {w:kitab}";
    l.sources.push("q:1:2");
    const blocks = l.steps[0].blocks;
    blocks[0].text += " Your friend says {w:kitab} and points at {w:rabb} on a page.";
    blocks.find((b) => b.type === "choice").options[0].text += " ({w:kitab})";
    blocks.push({ type: "words", title: "Words for this lesson", entries: ["kitab", "jadid", "rabb"] });
    blocks.push({ type: "verse", ref: "q:1:2", numbered: true, marks: [{ words: [3, 4], label: "The two words about whom He is Lord of." }], teach: "Count the words from the right." });
  });
  if (existsSync(join(root, COURSE, "podcast.yaml"))) editYaml(root, `${COURSE}/podcast.yaml`, (p) => { p.chapters[0].lines[0].text += " Say {w:jadid} with me."; });
}
