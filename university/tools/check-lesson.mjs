#!/usr/bin/env node
// Checks lesson files against docs/authoring/lesson.md.
//   node tools/check-lesson.mjs                 every lesson of every course
//   node tools/check-lesson.mjs ISL101          every lesson of one course
//   node tools/check-lesson.mjs ISL101 03-02    one lesson
//   add --quiet to print failures only
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { UNI, parseLesson, checkLesson, lessonFiles } from "./lib/lesson.mjs";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const quiet = process.argv.includes("--quiet");
const dir = path.join(UNI, "curriculum", "courses");
const codes = args[0] ? [args[0]] : fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, "course.yaml"))).sort();
let total = 0, bad = 0;
for (const code of codes) {
  const specFile = path.join(dir, code, "course.yaml");
  if (!fs.existsSync(specFile)) { console.log(`FAIL ${code}: no course.yaml`); bad++; continue; }
  const spec = parse(fs.readFileSync(specFile, "utf8"));
  let files = lessonFiles(code);
  if (args[1]) files = files.filter((f) => f.name.startsWith(args[1]));
  if (args[1] && !files.length) { console.log(`FAIL ${code} ${args[1]}: no such lesson file`); bad++; }
  for (const f of files) {
    total++;
    const L = parseLesson(fs.readFileSync(f.file, "utf8"));
    const r = checkLesson(L, spec, f.name);
    if (r.errors.length) {
      bad++;
      console.log(`FAIL ${code} ${f.name}`);
      for (const e of r.errors) console.log(`   - ${e}`);
    } else if (!quiet) console.log(`ok   ${code} ${f.name}  ${r.stats.words} words, ${r.stats.exercises} exercises, ${r.stats.cards} cards, ${r.stats.passages} passages`);
    if (!quiet || r.errors.length) for (const w of r.warnings) console.log(`   ~ ${w}`);
  }
}
console.log(`${total - bad} of ${total} lessons pass.`);
process.exit(bad ? 1 : 0);
