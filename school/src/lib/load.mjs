// Reads the school's records from disk into one model. No rendering and no checking here:
// `schema.mjs` checks the model and `render/` turns it into pages.
import { join } from "node:path";
import { SCHOOL, readYaml, readText, walk, exists, sha256, stableJson } from "./util.mjs";
import { scanBlocked } from "./blocked.mjs";

export const LOCALES = ["en", "ar", "ur", "fr", "es", "tr", "id"];
export const RTL = new Set(["ar", "ur"]);

/**
 * @param {{ root?: string, fixtures?: boolean }} [opts]
 *   root: the folder holding content/, sources/, assets/ and i18n/ (default: the school project).
 *   fixtures: also load the unpublished expansion fixtures (tests only; never packaged).
 */
export function loadSite(opts = {}) {
  const root = opts.root ?? SCHOOL;
  const problems = [];
  const read = (file) => {
    try { return readYaml(file); } catch (e) { problems.push(`${rel(root, file)}: ${e.message.split("\n")[0]}`); return null; }
  };

  const catalog = read(join(root, "content", "catalog.yaml")) ?? { grades: [], subjects: [], courses: [] };
  const courseDirs = [...(catalog.courses ?? []).map((id) => ["content/courses", id])];
  if (opts.fixtures) for (const f of walk(join(root, "fixtures")).filter((p) => p.endsWith("/course.yaml"))) courseDirs.push(["fixtures", f.split("/")[0]]);

  const courses = [];
  for (const [base, id] of courseDirs) {
    const dir = join(root, base, id);
    const course = read(join(dir, "course.yaml"));
    if (!course) continue;
    course.dir = `${base}/${id}`;
    course.fixture = base === "fixtures";
    const lessonFiles = walk(join(dir, "lessons")).filter((f) => f.endsWith(".yaml"));
    const lessons = lessonFiles.map((f) => withFile(read(join(dir, "lessons", f)), `${course.dir}/lessons/${f}`)).filter(Boolean);
    const unitFiles = walk(join(dir, "units")).filter((f) => f.endsWith(".yaml"));
    const units = unitFiles.map((f) => withFile(read(join(dir, "units", f)), `${course.dir}/units/${f}`)).filter(Boolean);
    course.unitRecords = units;
    course.lessonRecords = lessons;
    for (const extra of ["bridges", "exhibition", "podcast", "adults"]) {
      const file = join(dir, `${extra}.yaml`);
      course[extra] = exists(file) ? withFile(read(file), `${course.dir}/${extra}.yaml`) : null;
    }
    // Set only where the file exists: an empty key would change the hash of a course that has none.
    const vocabulary = join(dir, "vocabulary.yaml");
    if (exists(vocabulary)) course.vocabulary = withFile(read(vocabulary), `${course.dir}/vocabulary.yaml`);
    courses.push(course);
  }

  const quran = exists(join(root, "sources", "quran.snapshot.json")) ? JSON.parse(readText(join(root, "sources", "quran.snapshot.json"))) : { verses: {}, source: {}, translation: {} };
  // The English meaning as the printed book has it, where the digital file differs in a word
  // (sources/translation-corrections.yaml). The snapshot itself is never changed: each verse keeps
  // the file's words as `en_file`, and a correction that does not fit its verse is a problem.
  const printCheck = exists(join(root, "sources", "translation-corrections.yaml")) ? read(join(root, "sources", "translation-corrections.yaml")) : null;
  for (const c of printCheck?.corrections ?? []) {
    const v = quran.verses?.[c?.ref];
    const where = `sources/translation-corrections.yaml: ${c?.ref}`;
    if (!v) { problems.push(`${where} is not a verse of the snapshot`); continue; }
    if (typeof c.file !== "string" || typeof c.print !== "string" || !c.file || !c.print || c.file === c.print) { problems.push(`${where} needs the words of the file and the different words of the printed book`); continue; }
    if (!Number.isInteger(c.page)) { problems.push(`${where} names no page of the printed book`); continue; }
    if (String(v.en_file ?? v.en).split(c.file).length !== 2) { problems.push(`${where}: the words "${c.file}" are not found exactly once in the snapshot's English`); continue; }
    v.en_file = v.en_file ?? v.en;
    v.en = v.en.replace(c.file, () => c.print);
  }
  quran.print_check = printCheck;
  const hadith = read(join(root, "sources", "hadith.yaml")) ?? { reports: [] };
  const register = read(join(root, "sources", "register.yaml")) ?? { works: [] };
  // One register, kept in parts: register.yaml plus one file per unit under register.d/.
  const assets = read(join(root, "assets", "register.yaml")) ?? { assets: [] };
  assets.assets = [...(assets.assets ?? [])];
  for (const f of walk(join(root, "assets", "register.d")).filter((p) => p.endsWith(".yaml")).sort()) assets.assets.push(...(read(join(root, "assets", "register.d", f))?.assets ?? []));
  const i18n = Object.fromEntries(LOCALES.map((l) => [l, read(join(root, "i18n", `${l}.yaml`)) ?? {}]));
  const policy = exists(join(root, "reviews", "policy.yaml")) ? read(join(root, "reviews", "policy.yaml")) : { roles: [] };
  const approvals = exists(join(root, "reviews", "approvals.yaml")) ? read(join(root, "reviews", "approvals.yaml")) : { approvals: [] };
  const pages = exists(join(root, "content", "pages.yaml")) ? read(join(root, "content", "pages.yaml")) : {};

  // The AI review of each course, where one is recorded (decision D20): reviews/<course id>/review-log.json.
  const reviews = {};
  for (const c of courses) {
    const file = join(root, "reviews", String(c.id), "review-log.json");
    if (!exists(file)) continue;
    try { reviews[c.id] = JSON.parse(readText(file)); } catch (e) { reviews[c.id] = { unreadable: e instanceof Error ? e.message : String(e) }; }
  }

  // The hard block of AGENTS.md: no file of the school names a blocked organisation. Every written file is
  // read, a course the catalogue does not list yet included, so a draft is stopped while it is written.
  problems.push(...scanBlocked(root));

  return { root, catalog, courses, quran, hadith, register, assets, i18n, policy, approvals, reviews, pages, problems };
}

const rel = (root, file) => file.startsWith(root) ? file.slice(root.length + 1) : file;
function withFile(rec, file) { if (rec && typeof rec === "object") Object.defineProperty(rec, "file", { value: file, enumerable: false }); return rec; }

/** The hash an approval binds to: the record exactly as written, key order ignored. */
export const contentHash = (record) => sha256(stableJson(record));
