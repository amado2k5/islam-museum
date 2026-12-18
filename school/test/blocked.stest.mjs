// The hard block of AGENTS.md, in the school (16 December 2026): no file of the school names a blocked
// organisation or media wing.
//   - a mention stops the checker and the build, wherever the file is: a lesson, a draft course the
//     catalogue does not list, a picture, a saved review, a document;
//   - the school as it stands has no mention;
//   - the names are the museum's own: the school's copy is compared with the museum's file.
// This file writes no blocked name itself: the one it needs is taken from the patterns.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildFixtureSite as buildSite } from "./helpers.mjs";
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";
import { SCHOOL, readText } from "../src/lib/util.mjs";
import { MUSEUM_PATTERNS, SCHOOL_PATTERNS, SCANNED_FOLDERS, findBlocked, portPatterns, readMuseumPatterns, scanBlocked } from "../src/lib/blocked.mjs";
import { BLOCKED, NON_MATCHES } from "../src/lib/blocked-patterns.mjs";
import { makeRoot, tempDir, editYaml } from "./helpers.mjs";

// The first name of the first pattern, read from the pattern and never typed here.
const NAME = /\(\?:([A-Za-z]{3,})\|/.exec(BLOCKED[0].re.source)?.[1] ?? "";
const LESSON = "content/courses/is-g06/lessons/l01.yaml";
const check = (root) => checkSite(loadSite({ root }), { partial: true });
const blockedErrors = (root) => check(root).errors.filter((e) => e.includes("names a blocked organisation"));
const put = (root, rel, text) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };

test("the patterns are loaded, and a name taken from them is caught in a sentence", () => {
  assert.ok(BLOCKED.length >= 5 && NON_MATCHES.length >= 10, "the lists are not empty");
  assert.ok(NAME, "a name could be read from the first pattern");
  assert.equal(findBlocked(`A line that mentions ${NAME} in passing.`).length, 1);
  assert.deepEqual(findBlocked("A lesson about weighing a message before passing it on."), []);
});

test("a lesson that names a blocked organisation stops the checker and the build", async () => {
  const root = makeRoot();
  assert.deepEqual(blockedErrors(root), [], "the small school starts clean");
  editYaml(root, LESSON, (l) => { l.question = `Did ${NAME} send the message?`; });
  const errors = blockedErrors(root);
  assert.equal(errors.length, 1);
  assert.ok(errors[0].startsWith(`${LESSON}: names a blocked organisation`), errors[0]);
  assert.ok(errors[0].includes("an armed group"), "the message says what to write instead");
  const res = await buildSite({ target: "preview", root, out: join(tempDir(), "dist"), partial: true, quiet: true, commit: "0".repeat(40) });
  assert.equal(res.ok, false);
  assert.equal(res.stage, "check");
  assert.ok(res.errors.some((e) => e.includes("names a blocked organisation")));
});

test("a mention is caught wherever the school keeps written words, a draft course included", () => {
  const places = [
    "content/courses/zz-g09/lessons/l01.yaml",   // a course the catalogue does not list yet
    "content/courses/zz-g09/course.yaml",
    "sources/register.d/zz.yaml",
    "assets/art/zz-u1-map.svg",
    "assets/register.d/zz-u1.yaml",
    "i18n/en.extra.yaml",
    "fixtures/zz/course.yaml",
    "planning/notes.yaml",
    "reviews/zz-g09/chatgpt-review-2026-12-16.md",
    "reviews/zz-g09/review-log.json",
    "docs/syllabus/zz-g09.md",
    "README.md",
  ];
  for (const rel of places) {
    const root = tempDir();
    put(root, rel, rel.endsWith(".json") ? JSON.stringify({ note: `about ${NAME}` }) : `note: "about ${NAME}"\n`);
    const hits = scanBlocked(root);
    assert.equal(hits.length, 1, `${rel} is read`);
    assert.ok(hits[0].startsWith(`${rel}: names a blocked organisation`), hits[0]);
  }
  for (const top of SCANNED_FOLDERS) assert.ok(places.some((p) => p.startsWith(`${top}/`)), `${top}/ has a case above`);
});

test("code is not read: the patterns and their tests live there", () => {
  const root = tempDir();
  for (const rel of ["src/lib/blocked-patterns.mjs", "tools/x.mjs", "test/x.stest.mjs", "node_modules/pkg/readme.md", "dist/index.html"]) put(root, rel, `// ${NAME}\n`);
  assert.deepEqual(scanBlocked(root), []);
});

test("the school as it stands names no blocked organisation", () => {
  assert.deepEqual(scanBlocked(SCHOOL), []);
  assert.deepEqual(loadSite().problems.filter((p) => p.includes("blocked organisation")), []);
});

test("the school's copy of the names is the museum's list, word for word", (t) => {
  const museum = readMuseumPatterns();
  if (museum === null) return t.skip(`the museum's ${MUSEUM_PATTERNS} is not in this checkout and git has no copy of it (the build workflow's checkout has only the school's folders)`);
  assert.equal(readText(join(SCHOOL, SCHOOL_PATTERNS)), portPatterns(museum), `school/${SCHOOL_PATTERNS} differs from the museum's ${MUSEUM_PATTERNS}: run \`node tools/sync-blocked.mjs\` in school/`);
});

test("a museum file of another shape is refused, not copied blindly", () => {
  assert.throws(() => portPatterns("export const SOMETHING_ELSE = [];\n"), /no longer has the two lists/);
  const museum = readMuseumPatterns();
  if (museum !== null) assert.throws(() => portPatterns(museum.replace("export const NON_MATCHES: RegExp[] = [", "export const NON_MATCHES: readonly RegExp[] = [")), /no longer contains/);
});
