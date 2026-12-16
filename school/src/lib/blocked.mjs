// The hard block on content about terrorist organisations (AGENTS.md; docs/agents/content-safety.md),
// applied to the school. The museum's own check reads only the museum's data/ and content/ folders, so
// the school keeps the same rule here: `loadSite` runs `scanBlocked`, a hit is a problem, a problem is
// an error in the checker, and an error stops the checker and every build.
//
// The names are the museum's, not the school's. blocked-patterns.mjs is a copy of the museum's
// scripts/lib/extremism.ts, made by tools/sync-blocked.mjs; `--verify` (run by the build workflow and
// by a unit test) fails when the two differ. The school has no list of exceptions: a course that seems
// to need one of these names is rewritten without it.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { REPO, exists, readText, walk } from "./util.mjs";
import { findBlocked } from "./blocked-patterns.mjs";

export { findBlocked };

/** Where the museum keeps the patterns, from the repository root. */
export const MUSEUM_PATTERNS = "scripts/lib/extremism.ts";
/** Where the school keeps its copy, from the school folder. */
export const SCHOOL_PATTERNS = "src/lib/blocked-patterns.mjs";

/**
 * The school's folders of written words: courses and their drafts, sources, picture records and the
 * drawings themselves, interface messages, fixtures, planning, saved reviews and the school's documents.
 * Code is not read (src/, tools/, test/): the patterns and their tests live there.
 */
export const SCANNED_FOLDERS = ["content", "sources", "assets", "i18n", "fixtures", "planning", "reviews", "docs"];
const TEXT_FILE = /\.(?:ya?ml|json|md|svg|txt|html?)$/i;

/**
 * Every mention of a blocked organisation or media wing in the school's files under `root`, as one
 * problem per file and kind of name. A course is read whether or not the catalogue lists it, so a
 * draft is caught while it is being written.
 * @param {string} root the school folder (or a test's copy of it)
 * @returns {string[]}
 */
export function scanBlocked(root) {
  const problems = [];
  const files = [
    ...(exists(root) ? readdirSync(root, { withFileTypes: true }).filter((d) => d.isFile() && TEXT_FILE.test(d.name)).map((d) => d.name).sort() : []),
    ...SCANNED_FOLDERS.flatMap((top) => walk(join(root, top)).filter((f) => TEXT_FILE.test(f)).map((f) => `${top}/${f}`)),
  ];
  for (const file of files) {
    for (const hit of findBlocked(readText(join(root, file)))) {
      problems.push(`${file}: names a blocked organisation (${hit.label}: "${hit.text}"). The school never mentions one (AGENTS.md, hard block): remove the mention, or write "an armed group" where a fact cannot be told without it; in a saved review, put "[a blocked organisation]" in place of the name`);
    }
  }
  return problems;
}

/**
 * The museum's TypeScript file as the school's plain JavaScript: the two lists and the one function
 * that reads them, word for word, without the type annotations and without the two helpers that
 * belong to the museum's own exceptions list. Throws if the museum's file no longer has the shape
 * this copy was written for, so that a change there is looked at and not copied blindly.
 * @param {string} ts the text of scripts/lib/extremism.ts
 * @returns {string} the text of src/lib/blocked-patterns.mjs
 */
export function portPatterns(ts) {
  const start = ts.indexOf("/** Phrases that look like a blocked name");
  const end = ts.indexOf("/** Entity ids");
  if (start < 0 || end < start) throw new Error(`${MUSEUM_PATTERNS} no longer has the two lists followed by the exceptions helpers; read it and update portPatterns in school/src/lib/blocked.mjs`);
  let body = ts.slice(start, end).trimEnd();
  const swaps = [
    ["export const NON_MATCHES: RegExp[] = [", "export const NON_MATCHES = ["],
    ["export const BLOCKED: { label: string; re: RegExp }[] = [", "export const BLOCKED = ["],
    ["export interface Hit { label: string; text: string }\n\n", ""],
    ["/** Every blocked name found in `text` after the non-matches are removed. */\nexport function findBlocked(text: string): Hit[] {", "/**\n * Every blocked name found in `text` after the non-matches are removed.\n * @param {string} text\n * @returns {{ label: string, text: string }[]}\n */\nexport function findBlocked(text) {"],
    ["  const hits: Hit[] = [];", "  const hits = [];"],
  ];
  for (const [from, to] of swaps) {
    if (!body.includes(from)) throw new Error(`${MUSEUM_PATTERNS} no longer contains ${JSON.stringify(from.split("\n")[0])}; read it and update portPatterns in school/src/lib/blocked.mjs`);
    body = body.replace(from, () => to);
  }
  return `${HEADER}\n${body}\n`;
}

/**
 * The text of the museum's patterns file, or null where this copy of the school has no way to read it.
 * Read from disk where the checkout has the file, and from git objects at HEAD where it does not (a
 * sparse checkout without `scripts/` works). Only tools/sync-blocked.mjs and its test call this: the
 * checker and the build read the school's copy and nothing else.
 * @returns {string | null}
 */
export function readMuseumPatterns() {
  const onDisk = join(REPO, MUSEUM_PATTERNS);
  if (exists(onDisk)) return readText(onDisk);
  try {
    return execFileSync("git", ["-C", REPO, "cat-file", "blob", `HEAD:${MUSEUM_PATTERNS}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 8 * 1024 * 1024 });
  } catch {
    return null;
  }
}

const HEADER = `// GENERATED by tools/sync-blocked.mjs from the museum's ${MUSEUM_PATTERNS}. Do not edit by hand.
// These are the museum's own patterns for the hard block on content about terrorist organisations
// (AGENTS.md; docs/agents/content-safety.md), copied so that one list decides for the museum and for
// the school. To change a name, change the museum's file under its own rules, then run
// \`node tools/sync-blocked.mjs\` here. \`node tools/sync-blocked.mjs --verify\` says whether this copy is current.
`;
