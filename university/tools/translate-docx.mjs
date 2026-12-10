#!/usr/bin/env node
// Lesson translation through Microsoft Word (docs/translation.md).
//   node tools/translate-docx.mjs export <COURSE> [--per 12] [--out <dir>]
//        writes <dir>/<COURSE>-b<n>.docx (English, one paragraph per stretch of text) and <COURSE>-b<n>.json (the map)
//   node tools/translate-docx.mjs import <map.json> <translated.docx> <lang> [--engine "..."]
//        checks every lesson in the translated file and writes curriculum/courses/<COURSE>/lessons/<id>.<lang>.md
//        for those that pass; the others are listed with the reason, and nothing is written for them
//   node tools/translate-docx.mjs check [COURSE] [lang]
//        checks every translation on disk against its English
// The Word step in between is done by hand (or by an agent driving Word): open the .docx, Review > Translate >
// Translate Document, choose the language, save the new document as <COURSE>-b<n>-<lang>.docx.
import fs from "node:fs";
import path from "node:path";
import { UNI, forbidden, typedQuran, checkExercise, lessonFiles } from "./lib/lesson.mjs";
import { writeDocx, readDocx } from "./lib/docx.mjs";
import { TARGETS, segmentsOf, transform, plain, sha256, cleanTranslated, translatedFrontmatter, checkTranslation, trimRuns } from "./lib/translation.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const pos = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--")));
const COURSES = path.join(UNI, "curriculum", "courses");
const rel = (f) => path.relative(UNI, f).replace(/\\/g, "/");
const MARK = (n) => `#### ${n} ####`;
const MARK_RE = /^#{3,5}\s*(\d+)\s*#{3,5}$/;

if (cmd === "export") {
  const code = pos[0];
  const per = +opt("--per", 12);
  const out = path.resolve(opt("--out", path.join(UNI, "..", "local-mt-work", "university-word")));
  fs.mkdirSync(out, { recursive: true });
  const files = lessonFiles(code);
  if (!files.length) { console.error(`no lessons for ${code}`); process.exit(1); }
  for (let b = 0; b * per < files.length; b++) {
    const chunk = files.slice(b * per, (b + 1) * per);
    const paras = [], map = { course: code, batch: b + 1, lessons: [] };
    chunk.forEach((f, k) => {
      const raw = fs.readFileSync(f.file, "utf8").replace(/\r\n/g, "\n");
      const segs = segmentsOf(raw);
      paras.push([{ t: MARK(k + 1) }], ...segs);
      map.lessons.push({ n: k + 1, id: f.name.slice(0, 5), file: rel(f.file), sha256: sha256(raw), segments: segs.length });
    });
    paras.push([{ t: MARK(0) }]);
    const name = `${code}-b${b + 1}`;
    fs.writeFileSync(path.join(out, `${name}.docx`), writeDocx(paras));
    fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(map, null, 1));
    const chars = paras.reduce((s, p) => s + plain(p).length, 0);
    console.log(`${name}.docx: ${chunk.length} lessons, ${paras.length} paragraphs, ${chars.toLocaleString("en")} characters`);
  }
} else if (cmd === "import") {
  const [mapFile, docxFile, lang] = pos;
  if (!TARGETS.includes(lang)) { console.error(`lang must be one of ${TARGETS.join(", ")}`); process.exit(1); }
  const map = JSON.parse(fs.readFileSync(mapFile, "utf8"));
  const paras = readDocx(fs.readFileSync(docxFile)).filter((p) => plain(p).trim());
  // Split at the markers.
  const parts = new Map();
  let cur = null;
  for (const p of paras) {
    const m = MARK_RE.exec(plain(p).trim().replace(/[٠-٩۰-۹]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d) >= 0 ? "٠١٢٣٤٥٦٧٨٩".indexOf(d) : "۰۱۲۳۴۵۶۷۸۹".indexOf(d))));
    if (m) { cur = +m[1]; if (cur) parts.set(cur, []); continue; }
    if (cur) parts.get(cur).push(p);
  }
  const engine = opt("--engine", "Microsoft Word for Windows, Review > Translate > Translate Document");
  const run = `${path.basename(docxFile, ".docx")}`;
  const date = new Date().toISOString().slice(0, 10);
  let ok = 0;
  const failed = [];
  for (const L of map.lessons) {
    const file = path.join(UNI, L.file);
    const raw = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const why = (m) => failed.push(`${map.course} ${L.id}: ${m}`);
    if (sha256(raw) !== L.sha256) { why("the English changed after export; export again"); continue; }
    const got = parts.get(L.n);
    if (!got) { why("its marker is missing from the translated file"); continue; }
    if (got.length !== L.segments) { why(`${got.length} paragraphs came back, ${L.segments} were sent`); continue; }
    let k = 0;
    let built;
    try { built = transform(raw, () => trimRuns(got[k++] || []), { lang }); } catch (e) { why(e.message); continue; }
    const hard = built.notes.filter((x) => !x.startsWith("~"));
    if (hard.length) { why(hard.join("; ")); continue; }
    for (const x of built.notes.filter((x) => x.startsWith("~"))) console.log(`  note ${map.course} ${L.id}: ${x.slice(1)}`);
    const fmEnd = /^---\n[\s\S]*?\n---\n/.exec(built.md)[0].length;
    let md = built.md.slice(0, fmEnd) + cleanTranslated(built.md.slice(fmEnd));
    md = translatedFrontmatter(md, { lang, source: L.file, sha: L.sha256, generatedBy: engine, model: "Microsoft Translator (via Word)", run, date });
    if (!md.endsWith("\n")) md += "\n";
    const res = await checkTranslation(raw, md, lang, { forbidden, typedQuran, checkExercise });
    if (res.errors.length) { why(res.errors.join("; ")); fs.mkdirSync(path.join(path.dirname(docxFile), "failed"), { recursive: true }); fs.writeFileSync(path.join(path.dirname(docxFile), "failed", `${map.course}-${L.id}.${lang}.md`), md); continue; }
    fs.writeFileSync(file.replace(/\.en\.md$/, `.${lang}.md`), md);
    ok++;
  }
  console.log(`${map.course} batch ${map.batch} ${lang}: ${ok} of ${map.lessons.length} lessons written`);
  for (const f of failed) console.log(`  FAIL ${f}`);
  process.exit(failed.length ? 2 : 0);
} else if (cmd === "check") {
  const codes = pos[0] ? [pos[0]] : fs.readdirSync(COURSES).filter((d) => fs.existsSync(path.join(COURSES, d, "lessons"))).sort();
  const langs = pos[1] ? [pos[1]] : TARGETS;
  let n = 0, bad = 0;
  for (const code of codes) for (const f of lessonFiles(code)) for (const lang of langs) {
    const tf = f.file.replace(/\.en\.md$/, `.${lang}.md`);
    if (!fs.existsSync(tf)) continue;
    // Only the files this tool made (they record the English hash); tools/translate-word.mjs checks its own.
    if (!/^  source_sha256: /m.test(fs.readFileSync(tf, "utf8"))) continue;
    n++;
    const r = await checkTranslation(fs.readFileSync(f.file, "utf8"), fs.readFileSync(tf, "utf8"), lang, { forbidden, typedQuran, checkExercise });
    if (r.errors.length) { bad++; console.log(`FAIL ${code} ${path.basename(tf)}`); for (const e of r.errors) console.log(`   - ${e}`); }
    for (const w of r.warnings) console.log(`   ~ ${code} ${path.basename(tf)}: ${w}`);
  }
  console.log(`${n - bad} of ${n} translations pass.`);
  process.exit(bad ? 1 : 0);
} else {
  console.error("usage: translate-docx.mjs export <COURSE> | import <map.json> <translated.docx> <lang> | check [COURSE] [lang]");
  process.exit(1);
}
