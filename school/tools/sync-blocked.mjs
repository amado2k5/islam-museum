#!/usr/bin/env node
// Keeps the school's copy of the museum's blocked-names patterns in step with the museum's own file,
// scripts/lib/extremism.ts (the hard block of AGENTS.md; see src/lib/blocked.mjs).
//
//   node tools/sync-blocked.mjs            write src/lib/blocked-patterns.mjs from the museum's file
//   node tools/sync-blocked.mjs --verify   compare the copy with the museum's file; change nothing
//
// The museum's file is read from disk where the checkout has it, and from git objects at HEAD where it
// does not (a sparse checkout without `scripts/` works). This is an editorial tool: the build never
// runs it and never reads the museum's file; it reads only the copy.
import { join } from "node:path";
import { SCHOOL, exists, readText, writeFile } from "../src/lib/util.mjs";
import { MUSEUM_PATTERNS, SCHOOL_PATTERNS, portPatterns, readMuseumPatterns } from "../src/lib/blocked.mjs";

const verify = process.argv.includes("--verify");
const museum = readMuseumPatterns();
if (museum === null) {
  console.error(`The museum's ${MUSEUM_PATTERNS} cannot be read here: it is not on disk and git has no copy at HEAD. Nothing was ${verify ? "compared" : "written"}.`);
  process.exit(1);
}
const want = portPatterns(museum);
const file = join(SCHOOL, SCHOOL_PATTERNS);
const have = exists(file) ? readText(file) : "";
if (verify) {
  if (have !== want) {
    console.error(`school/${SCHOOL_PATTERNS} is not a copy of the museum's ${MUSEUM_PATTERNS}. Run \`node tools/sync-blocked.mjs\` in school/, run the checker, and commit the result.`);
    process.exit(1);
  }
  console.log(`school/${SCHOOL_PATTERNS} matches the museum's ${MUSEUM_PATTERNS}.`);
} else if (have === want) {
  console.log(`school/${SCHOOL_PATTERNS} is already current.`);
} else {
  writeFile(file, want);
  console.log(`Wrote school/${SCHOOL_PATTERNS} from the museum's ${MUSEUM_PATTERNS}.`);
}
