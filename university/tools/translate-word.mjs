#!/usr/bin/env node
// Translating the lessons and course texts through Microsoft Word's Translate Document (Microsoft Translator), on
// Windows or on the Mac: the founder's instruction of 10 December 2026, on the pattern of docs/engineering/63 (the
// museum's prose lane). No model runs here: this script only builds Word files and puts Word's translation back
// together, with checks. Method, measurements and the Word steps: docs/translation.md.
//
//   node tools/translate-word.mjs build  --lang ar [--n 1] [--chars 250000] [--only lessons|specs] [--codes HAD101,FIQ201]
//                                        [--retry] [--stale] [--known] [--released]
//        --stale also takes lessons whose English changed since their translation; --known, those in translation-baseline.tsv;
//        --released keeps only courses released after the AI review (course.yaml review.status released), so lessons
//        still in review, whose English will change, are not translated yet
//        writes <work>/oie-<lang>-<nnn>-en.docx and its map <work>/oie-<lang>-<nnn>.json
//   node tools/translate-word.mjs import --lang ar --map <work>/oie-ar-001.json --docx <the translated .docx> [--engine "..."]
//        writes lessons/<id>.<lang>.md and courses/<CODE>/i18n/<lang>.yaml for every record that passes its checks;
//        a record that fails is not written, its reason is printed and kept in <work>/failed-<lang>.txt
//   node tools/translate-word.mjs check [--codes HAD101] [--lang ur]
//        checks every translation on disk against its English; fails on any problem not in translation-baseline.tsv
//   node tools/translate-word.mjs status
//   node tools/translate-word.mjs polish [--lang ar]
//   node tools/translate-word.mjs refresh [--lang ur]
//        a translation whose English changed only in its review line (a course re-released after another AI review)
//        gets the new source_sha256 and nothing else; the text it was made from is found in git by its old hash
//        applies the fixed Arabic corrections (POST_AR) to every Arabic file already imported
// <work> is $OIE_WORD_DIR, or ~/Documents/oie-word. tools/word-auto.sh drives Word for Mac through build and import
// unattended; on Windows an agent drives Word by computer use (docs/translation.md).
//
// The file: one Word paragraph per stretch of text (a sentence or paragraph of prose, a table cell, a card face, an
// exercise prompt or option...), with bold and italic as Word formatting. Each record (a lesson, or the long texts of
// one course) opens with a paragraph "#### n ####". What must survive verbatim (citations [id], Qur'an references
// [[quran:2:187]], code, course codes, the fixed section headings and callout labels, Arabic-only text, ids, answers)
// is never sent: the import rebuilds each lesson from its English with the same walk that built the file
// (lib/translation.mjs), so a lesson comes back with the English structure whatever Word did.
//
// The source is always the English. Every file written records the English it came from (source_sha256), the engine
// and the date, and says that no human has read it.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parse, stringify } from "yaml";
import { UNI, REPO, parseLesson, forbidden, typedQuran, checkExercise } from "./lib/lesson.mjs";
import { loadCurriculum } from "./lib/curriculum.mjs";
import { writeDocx, readDocx } from "./lib/docx.mjs";
import { TARGETS, segmentsOf, transform, plain, sha256, cleanTranslated, cleanBody, translatedFrontmatter, checkTranslation, trimRuns } from "./lib/translation.mjs";

export const TR_LANGS = TARGETS;
const WORK = process.env.OIE_WORD_DIR || path.join(os.homedir(), "Documents", "oie-word");
const ENGINE = `Microsoft Word for ${process.platform === "darwin" ? "Mac" : "Windows"}, Translate Document (Microsoft Translator)`;
const TODAY = new Date().toISOString().slice(0, 10);
const COURSES = path.join(UNI, "curriculum", "courses");
const BASELINE = path.join(UNI, "tools", "translation-baseline.tsv");
const rel = (f) => path.relative(UNI, f).replace(/\\/g, "/");
const isStr = (v) => typeof v === "string";
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");

// ------------------------------------------------------------------ course texts: splitting a string into what is sent and kept
const TOKEN = /(\b[A-Z]{3}\d{3}\b|\[\[[^\]]*\]\]|\[[a-z0-9_.-]+\](?!\()|`[^`]*`|\{\{[^}]*\}\}|https?:\/\/\S+|[⁦-⁩])/;
const LATIN = /[A-Za-z]/;
/** A string as a list of parts: { s } is sent to Word, { k } is kept as it is. */
function parts(str) {
  const out = [];
  for (const p of String(str).split(TOKEN)) {
    if (p === "") continue;
    if (new RegExp(`^${TOKEN.source}$`).test(p)) { out.push({ k: p }); continue; }
    if (!LATIN.test(p)) { out.push({ k: p }); continue; }
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(p);
    if (m[1]) out.push({ k: m[1] });
    out.push({ s: m[2] });
    if (m[3]) out.push({ k: m[3] });
  }
  return out;
}
function replayer(queue) {
  let i = 0;
  const tr = (s) => parts(s).map((p) => (p.s !== undefined ? (i < queue.length ? queue[i++] : (() => { throw new Error("fewer translated pieces than sent"); })()) : p.k)).join("");
  return { tr, left: () => queue.length - i };
}

/** Every English text of a course specification that the pages show, as [key, english]. Bibliographic cites are not texts. */
export function specTexts(spec, lang) {
  const out = [];
  const o = (key, v) => { if (v && typeof v === "object" && isStr(v.en) && v.en.trim()) out.push([key, v.en]); };
  // Titles are short and many outlines already carry them in some languages: only the missing ones are sent.
  const ot = (key, v) => { if (!lang || !(v && typeof v === "object" && isStr(v[lang]) && v[lang].trim())) o(key, v); };
  ot("title", spec.title); ot("short", spec.short);
  for (const m of spec.modules || []) { ot(`module.${m.n}.title`, m.title); for (const l of m.lessons || []) ot(`lesson.${String(m.n).padStart(2, "0")}-${String(l.n).padStart(2, "0")}.title`, l.title); }
  o("description", spec.description); o("why", spec.why); o("scope_notes", spec.scope_notes);
  for (const x of spec.outcomes || []) o(`outcome.${x.id}`, x.text);
  for (const m of spec.modules || []) {
    for (const f of ["summary", "practice", "primary_source"]) o(`module.${m.n}.${f}`, m[f]);
    for (const l of m.lessons || []) (l.objectives || []).forEach((s, i) => { if (isStr(s)) out.push([`lesson.${String(m.n).padStart(2, "0")}-${String(l.n).padStart(2, "0")}.objective.${i}`, s]); });
  }
  for (const r of spec.readings || []) o(`reading.${r.id}.note`, r.note);
  for (const t of spec.terms || []) o(`term.${t.term}.gloss`, t.gloss);
  const a = spec.assessment || {};
  o("assessment.formative", a.formative); o("assessment.authentic.title", a.authentic?.title); o("assessment.authentic.brief", a.authentic?.brief);
  (a.authentic?.rubric || []).forEach((r, i) => { if (isStr(r.criterion)) out.push([`rubric.${i}.criterion`, r.criterion]); (r.levels || []).forEach((lv, j) => { if (isStr(lv)) out.push([`rubric.${i}.level.${j}`, lv]); }); });
  o("assessment.final.description", a.final?.description);
  return out;
}
function specEnglish(rec) {
  const all = new Map(specTexts(parse(read(path.join(COURSES, rec.code, "course.yaml")))));
  return rec.keys.map((k) => { if (!all.has(k)) throw new Error("the course text changed since the file was built"); return all.get(k); });
}

// ------------------------------------------------------------------ Arabic: terms Word gets wrong, put in Arabic before it reads them
// Into Arabic, a transliterated term (sawm, fard, al-Risala) comes back as a garbled spelling («فارد», «الرسالا»). The
// course's own glossary (terms[].term -> terms[].ar) and the books the courses name are therefore written in Arabic in
// the text sent to Word, which leaves Arabic as it is. Only for Arabic: the other languages keep the transliteration.
const BOOKS_AR = {
  "Mukhtasar al-Quduri": "مختصر القدوري", "al-Mukhtasar": "المختصر", "al-Risala": "الرسالة", "Risala": "الرسالة", "Matn Abi Shuja'": "متن أبي شجاع",
  "Matn al-ghaya wa-l-taqrib": "متن الغاية والتقريب", "'Umdat al-fiqh": "عمدة الفقه", "Bidayat al-mujtahid": "بداية المجتهد", "al-Mughni": "المغني",
  "al-Muwatta'": "الموطأ", "Muwatta'": "الموطأ", "al-Ajurrumiyya": "الآجرومية", "Ajurrumiyya": "الآجرومية", "Kalila wa-Dimna": "كليلة ودمنة",
  "al-Fiqh al-islami wa-adillatuhu": "الفقه الإسلامي وأدلته", "al-Fiqh 'ala al-madhahib al-arba'a": "الفقه على المذاهب الأربعة", "al-Mawsu'a al-fiqhiyya": "الموسوعة الفقهية",
  "Tafsir al-Jalalayn": "تفسير الجلالين", "al-Jalalayn": "الجلالين", "Riyad al-salihin": "رياض الصالحين", "al-Arba'un": "الأربعون",
  "fard": "فرض", "wajib": "واجب", "mandub": "مندوب", "mustahabb": "مستحب", "mubah": "مباح", "makruh": "مكروه", "haram": "حرام", "madhhab": "مذهب", "madhahib": "مذاهب", "primers": "المتون", "primer": "المتن",
};
const STOP = new Set(["man", "in", "an", "am", "as", "is", "it", "he", "be", "we", "me", "no", "so", "do", "go", "on", "or", "to", "up", "us", "at", "by", "if", "of", "la", "ma", "hal", "bal", "lan", "lam", "kam", "min", "fi", "ism", "law", "ana", "inna", "huwa", "hiya", "qad", "bab"]);
const GLOSS = new Map();
const NOGLOSS = (s) => s;
function glossary(code, lang) {
  if (lang !== "ar") return NOGLOSS;
  if (GLOSS.has(code)) return GLOSS.get(code);
  const pairs = Object.entries(BOOKS_AR);
  try {
    const spec = parse(read(path.join(COURSES, code, "course.yaml")));
    for (const t of spec.terms || []) if (t && isStr(String(t.term)) && t.ar && String(t.term).length >= 3 && !STOP.has(String(t.term).toLowerCase()) && /^[A-Za-z' -]+$/.test(String(t.term)) && /[؀-ۿ]/.test(String(t.ar))) pairs.push([String(t.term), String(t.ar).replace(/[()⁦-⁩]/g, "").trim()]);
  } catch { /* no course file */ }
  pairs.sort((a, b) => b[0].length - a[0].length);
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const res = pairs.map(([en, ar]) => [new RegExp(`(?<![A-Za-z'])\\*{0,2}${esc(en)}\\*{0,2}(?![A-Za-z])`, "gi"), ar]);
  const fn = (s) => { let t = s; for (const [re, ar] of res) t = t.replace(re, ar); return t; };
  GLOSS.set(code, fn); return fn;
}
/** Word's habits in Arabic that these courses do not use: "school" as a teaching school instead of a madhhab, "course" as a cycle. */
// "school" becomes «مذهب» only in the courses where a school is a madhhab (not in history, where a madrasa is a school);
// "course" becomes «مقرر» except where «الدورة» is a cycle (menstrual, of the moon, of blood).
const SCHOOL_AR = [[/المدارس الأربع(?!ة)/g, "المذاهب الأربعة"], [/المدارس/g, "المذاهب"], [/المدرسة/g, "المذهب"], [/مدرسته/g, "مذهبه"], [/مدرستين/g, "مذهبين"], [/مدارس/g, "مذاهب"], [/مدرسة/g, "مذهب"]];
// Word writes «وضس» (and «الوضس», «وضسا») for ablution, «وضوء»: a fixed slip of the service (12 December 2026).
const COURSE_AR = [[/وضس/g, "وضوء"], [/هذه الدورة/g, "هذا المقرر"], [/هذه الدورات/g, "هذه المقررات"], [/الدورات(?! (?:\u2066\()?(?:الشهرية|القمرية|الدموية))/g, "المقررات"], [/الدورة(?! (?:\u2066\()?(?:الشهرية|القمرية|الدموية|الكاملة للقمر))/g, "المقرر"]];
const postAr = (code) => [...(/^(FIQ|USL|THE|HAD|QUR|ISL|AQD)/.test(code || "") ? SCHOOL_AR : []), ...COURSE_AR];
const post = (s, lang, code) => { if (lang !== "ar") return s; let t = s; for (const [re, v] of postAr(code)) t = t.replace(re, v); return t; };

// ------------------------------------------------------------------ the blocked-organisation scan of the museum (AGENTS.md)
function scanBlocked(texts) {
  if (!Object.keys(texts).length) return {};
  const r = spawnSync(process.execPath, [path.join(REPO, "node_modules", "tsx", "dist", "cli.mjs"), path.join(REPO, "scripts", "research", "blocked_scan.ts"), "--exceptions"], { input: JSON.stringify(texts), cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error("the blocked-organisation scan failed, nothing written: " + (r.stderr || "").slice(-300));
  return JSON.parse(r.stdout || "{}");
}

// ------------------------------------------------------------------ what a record sends
const glossRuns = (segs, gl) => (gl === NOGLOSS ? segs : segs.map((runs) => runs.map((r) => ({ ...r, t: gl(r.t) }))));
function sentOf(rec, lang) {
  const gl = glossary(rec.code, lang);
  if (rec.kind === "lesson") return glossRuns(segmentsOf(read(path.join(UNI, rec.file))), gl);
  const out = [];
  for (const e of rec.english || specEnglish(rec)) for (const p of parts(e)) if (p.s !== undefined) out.push([{ t: gl(p.s) }]);
  return out;
}
const translationOf = (enFile, lang) => enFile.replace(/\.en\.md$/, `.${lang}.md`);
const staleOf = (enFile, lang) => { const t = translationOf(enFile, lang); if (!fs.existsSync(t)) return false; const m = /^ {2}source_sha256: (\w+)/m.exec(read(t)); return !m || m[1] !== sha256(read(enFile)); };

// ------------------------------------------------------------------ build
function pending(lang, { only, codes, stale, known, released }) {
  const listed = known ? knownUnits() : new Set();
  const cur = loadCurriculum({ withLessons: true });
  const recs = [];
  // A lesson still being written (new or changed, not yet committed) is left for a later run, so no half-written draft is translated.
  const unsettled = new Set(execFileSync("git", ["ls-files", "-m", "-o", "--exclude-standard", "--full-name", "curriculum/courses"], { cwd: UNI }).toString().split("\n").filter((f) => f.endsWith(".en.md")).map((f) => f.replace(/^university\//, "")));
  for (const c of cur.courses.values()) {
    if (!c.spec || (codes && !codes.includes(c.code))) continue;
    // A course is released only whole, with every English lesson (tools/lib/release.mjs), so its own review status decides.
    if (released && c.spec.review?.status !== "released") continue;
    if (only !== "lessons") {
      const f = path.join(COURSES, c.code, "i18n", `${lang}.yaml`);
      const have = fs.existsSync(f) ? parse(read(f)) || {} : {};
      const texts = specTexts(c.spec, lang).filter(([k]) => !have[k]);
      if (texts.length) recs.push({ kind: "spec", code: c.code, keys: texts.map(([k]) => k), english: texts.map(([, v]) => v) });
    }
    if (only !== "specs") for (const l of c.lessons) {
      if (!l.written) continue;
      if (unsettled.has(`curriculum/courses/${c.code}/lessons/${l.id}.en.md`)) continue;
      if (fs.existsSync(translationOf(l.file, lang)) && !(stale && staleOf(l.file, lang)) && !listed.has(`${c.code}/${l.id}.${lang}`)) continue;
      recs.push({ kind: "lesson", code: c.code, id: l.id, file: rel(l.file) });
    }
  }
  return recs;
}
function build(args) {
  const lang = args.lang; if (!TR_LANGS.includes(lang)) throw new Error("--lang must be one of " + TR_LANGS.join(", "));
  const n = Number(args.n || 1), max = Number(args.chars || 250000);
  const name = `oie-${lang}-${String(n).padStart(3, "0")}`;
  fs.mkdirSync(WORK, { recursive: true });
  const failedFile = path.join(WORK, `failed-${lang}.txt`);
  const failed = new Set((fs.existsSync(failedFile) ? read(failedFile) : "").split("\n").filter(Boolean).map((l) => l.split("\t")[0]));
  const taken = new Set(fs.readdirSync(WORK).filter((f) => new RegExp(`^oie-${lang}-\\d+\\.json$`).test(f)).flatMap((f) => JSON.parse(read(path.join(WORK, f))).records.map((r) => r.key)));
  const recs = pending(lang, { only: args.only, codes: args.codes ? String(args.codes).split(",") : null, stale: !!args.stale, known: !!args.known, released: !!args.released });
  const paras = [], map = { name, lang, engine: ENGINE, built: new Date().toISOString(), records: [] };
  let chars = 0;
  for (const rec of recs) {
    rec.key = rec.kind === "lesson" ? `${rec.code}/${rec.id}` : `${rec.code}/spec`;
    if (taken.has(rec.key) || (failed.has(rec.key) && !args.retry)) continue;
    const sent = sentOf(rec, lang);
    const size = sent.reduce((s, x) => s + plain(x).length + 1, 0);
    if (size > max) { console.log(`${rec.key}: too long for one Word file (${size} characters), left out`); continue; }
    if (chars + size > max) break;
    const k = map.records.length + 1;
    paras.push([{ t: `#### ${k} ####` }], ...sent); chars += size + 12;
    map.records.push({ k, key: rec.key, kind: rec.kind, code: rec.code, id: rec.id, file: rec.file, sha256: rec.kind === "lesson" ? sha256(read(path.join(UNI, rec.file))) : undefined, keys: rec.keys, n: sent.length });
  }
  if (!map.records.length) { console.log(`nothing left to translate into ${lang}`); return; }
  paras.push([{ t: "#### 0 ####" }]);
  fs.writeFileSync(path.join(WORK, `${name}-en.docx`), writeDocx(paras));
  fs.writeFileSync(path.join(WORK, `${name}.json`), JSON.stringify(map, null, 1));
  console.log(`${name}: ${map.records.length} records, ${paras.length} paragraphs, ${chars} characters -> ${path.join(WORK, name + "-en.docx")}`);
}

// ------------------------------------------------------------------ import
const DIGITS = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
/** A translated stretch that brings in a run of Qur'anic words or a forbidden term stays in English (the Qur'an is never typed, not even by a translator). */
const unsafe = (s) => !!typedQuran(s) || forbidden(s).length > 0;
function importFile(args) {
  const map = JSON.parse(read(args.map)), lang = map.lang || args.lang;
  if (args.lang && args.lang !== lang) throw new Error(`the map is for ${lang}, not ${args.lang}`);
  const engine = isStr(args.engine) ? args.engine : ENGINE;
  const run = path.basename(args.map, ".json");
  const byK = new Map(); let curK = null;
  for (const p of readDocx(fs.readFileSync(args.docx))) {
    if (!plain(p).trim()) continue;
    const m = /^#{2,}\s*(\d+)\s*#{2,}$/.exec(DIGITS(plain(p).replace(/[‎‏؜‪-‮⁦-⁩]/g, "")).trim().replace(/\s+/g, " "));
    if (m) { curK = Number(m[1]); if (curK) byK.set(curK, []); continue; }
    if (curK) byK.get(curK).push(p);
  }
  const ok = [], bad = [], notes = [];
  const lessonsOut = [], specOut = new Map(), texts = {};
  for (const rec of map.records) {
    try {
      const got = byK.get(rec.k);
      if (!got) throw new Error("its marker is missing from the translated file");
      if (got.length !== rec.n) throw new Error(`${got.length} paragraphs came back, ${rec.n} were sent`);
      if (rec.kind === "lesson") {
        const src = path.join(UNI, rec.file), raw = read(src);
        if (sha256(raw) !== rec.sha256) throw new Error("the English lesson changed since the file was built");
        let k = 0, keptEn = 0;
        const built = transform(raw, (en) => {
          const tr = trimRuns(got[k++] || []).map((r) => ({ ...r, t: post(r.t, lang, rec.code) }));
          if (unsafe(cleanTranslated(plain(tr)))) { keptEn++; return en; }
          return tr;
        }, { lang });
        const hard = built.notes.filter((x) => !x.startsWith("~"));
        if (hard.length) throw new Error(hard.join("; "));
        for (const x of built.notes.filter((x) => x.startsWith("~"))) notes.push(`${rec.key}: ${x.slice(1)}`);
        if (keptEn) notes.push(`${rec.key}: ${keptEn} stretch(es) kept in English (a run of Qur'anic words or a forbidden term)`);
        const fmEnd = /^---\n[\s\S]*?\n---\n/.exec(built.md)[0].length;
        let md = built.md.slice(0, fmEnd) + cleanBody(built.md.slice(fmEnd));
        md = translatedFrontmatter(md, { lang, source: rec.file, sha: rec.sha256, engine, run, date: TODAY });
        if (!md.endsWith("\n")) md += "\n";
        const res = checkTranslation(raw, md, lang, { forbidden, typedQuran, checkExercise });
        if (res.errors.length) throw new Error(res.errors.join("; "));
        texts[rec.key] = md; lessonsOut.push([rec, translationOf(src, lang), md]);
      } else {
        const eng = specEnglish(rec);
        const englishPieces = eng.flatMap((e) => parts(e).filter((p) => p.s !== undefined).map((p) => p.s));
        const pieces = got.map((g, i) => { const c = cleanTranslated(post(plain(trimRuns(g)), lang, rec.code)).trim(); return !c || unsafe(c) ? englishPieces[i] : c; });
        const rp = replayer(pieces), vals = {};
        rec.keys.forEach((key, i) => { vals[key] = rp.tr(eng[i]).replace(/(?<![⁦\]])\(([^()\n]*[؀-ۿ][^()\n]*)\)(?!⁩)/g, "⁦($1)⁩"); });
        if (rp.left()) throw new Error("more translated pieces than the course texts need");
        texts[rec.key] = Object.values(vals).join("\n"); specOut.set(rec, vals);
      }
    } catch (e) { bad.push([rec.key, e.message]); }
  }
  const hits = scanBlocked(texts);
  for (const [rec, file, md] of lessonsOut) {
    if (hits[rec.key]) { bad.push([rec.key, "names a blocked organisation: " + hits[rec.key].join("; ")]); continue; }
    fs.writeFileSync(file, md); ok.push(rec.key);
  }
  for (const [rec, vals] of specOut) {
    if (hits[rec.key]) { bad.push([rec.key, "names a blocked organisation: " + hits[rec.key].join("; ")]); continue; }
    const f = path.join(COURSES, rec.code, "i18n", `${lang}.yaml`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const have = fs.existsSync(f) ? parse(read(f)) || {} : {};
    const head = `# ${rec.code}: the course's long texts in ${lang}, machine-translated from the English of course.yaml with ${engine},\n# ${TODAY}. Not yet read by a human. Keys follow tools/translate-word.mjs specTexts().\n`;
    fs.writeFileSync(f, head + stringify({ ...have, ...vals }, { lineWidth: 0 }));
    ok.push(rec.key);
  }
  if (bad.length) { fs.mkdirSync(WORK, { recursive: true }); fs.appendFileSync(path.join(WORK, `failed-${lang}.txt`), bad.map(([k, r]) => `${k}\t${r}`).join("\n") + "\n"); }
  console.log(`${map.name || run}: ok ${ok.length}, failed ${bad.length}`);
  for (const [k, r] of bad) console.log(`  failed ${k}: ${r}`);
  for (const x of notes) console.log(`  note ${x}`);
  return { ok, bad };
}

// ------------------------------------------------------------------ check, status, polish
const knownUnits = () => new Set(fs.existsSync(BASELINE) ? read(BASELINE).split("\n").filter((l) => l && !l.startsWith("#")).map((l) => l.split("\t")[0]) : []);
/**
 * Every translation on disk against its English. A translation made before these checks existed and failing them is
 * listed in translation-baseline.tsv (golden-set rule: it stays, it is not invalidated); the list only ever shrinks, as
 * those lessons are translated again. A problem not on the list fails. A stale translation (its English has changed
 * since) is reported, not failed, so that a writer editing an English lesson is never blocked by the translations.
 */
export function checkAll({ codes = null, langs = TR_LANGS } = {}) {
  const known = knownUnits();
  const res = { n: 0, pass: 0, stale: [], legacy: [], fail: [] };
  for (const code of fs.readdirSync(COURSES).sort()) {
    if (codes && !codes.includes(code)) continue;
    const dir = path.join(COURSES, code, "lessons");
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".en.md")).sort()) for (const lang of langs) {
      const en = path.join(dir, f), tf = translationOf(en, lang);
      if (!fs.existsSync(tf)) continue;
      res.n++;
      const unit = `${code}/${f.slice(0, 5)}.${lang}`;
      if (staleOf(en, lang)) { res.stale.push(unit); continue; }
      const r = checkTranslation(read(en), read(tf), lang, { forbidden, typedQuran, checkExercise });
      if (!r.errors.length) res.pass++;
      else if (known.has(unit)) res.legacy.push([unit, r.errors]);
      else res.fail.push([unit, r.errors]);
    }
    for (const lang of langs) {
      const f = path.join(COURSES, code, "i18n", `${lang}.yaml`);
      if (!fs.existsSync(f)) continue;
      const s = read(f), unit = `${code}/i18n.${lang}`;
      const errs = [...forbidden(s), ...(typedQuran(s) ? ["typed Qur'an text"] : [])];
      try { parse(s); } catch (e) { errs.push("does not parse: " + e.message.split("\n")[0]); }
      if (errs.length) res.fail.push([unit, errs]);
    }
  }
  return res;
}
function check(args) {
  const r = checkAll({ codes: args.codes ? String(args.codes).split(",") : null, langs: args.lang ? [args.lang] : TR_LANGS });
  for (const [u, e] of r.fail) { console.log(`FAIL ${u}`); for (const x of e) console.log(`   - ${x}`); }
  if (args.verbose) for (const [u, e] of r.legacy) console.log(`known ${u}: ${e[0]}`);
  console.log(`${r.n} lesson translations: ${r.pass} pass, ${r.legacy.length} known problems (translation-baseline.tsv), ${r.stale.length} stale (English changed since; translate again with build --stale), ${r.fail.length} new problems`);
  process.exit(r.fail.length ? 1 : 0);
}
function status() {
  const cur = loadCurriculum({ withLessons: true });
  const written = [...cur.courses.values()].flatMap((c) => c.lessons.filter((l) => l.written));
  for (const lang of TR_LANGS) {
    const have = written.filter((l) => fs.existsSync(translationOf(l.file, lang)));
    const stale = have.filter((l) => staleOf(l.file, lang)).length;
    const specs = [...cur.courses.values()].filter((c) => fs.existsSync(path.join(COURSES, c.code, "i18n", `${lang}.yaml`))).length;
    console.log(`${lang}: ${have.length} of ${written.length} written lessons translated (${stale} stale); ${specs} course files`);
  }
}
/** Apply the language's fixed corrections to every file already imported (after a correction is added to postAr). */
function polish(lang) {
  if (lang !== "ar") return;
  let n = 0;
  for (const code of fs.readdirSync(COURSES)) {
    const dir = path.join(COURSES, code, "lessons");
    const files = [path.join(COURSES, code, "i18n", "ar.yaml"), ...(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".ar.md")).map((f) => path.join(dir, f)) : [])];
    for (const f of files) {
      if (!fs.existsSync(f)) continue;
      // A lesson is corrected run by run, as the import does, so the parts that are never translated (the Arabic of
      // a source passage, the frontmatter, ids) stay as the English has them (12 December 2026: a whole-file replace
      // turned «المدرسة» into «المذهب» inside a quoted waqf deed).
      const s = fs.readFileSync(f, "utf8");
      // The walk also evens out spacing (an empty table cell), so a lesson is rewritten only when a correction applied.
      const walk = (fx) => transform(s, (runs) => runs.map((r) => ({ ...r, t: fx(r.t) })), { lang: "ar" }).md;
      const t = !f.endsWith(".md") ? post(s, "ar", code) : ((w) => (w === walk((x) => x) ? s : w))(walk((x) => post(x, "ar", code)));
      if (t !== s) { fs.writeFileSync(f, t); n++; }
    }
  }
  console.log(`polished ${n} files`);
}

/**
 * A translation records the sha256 of the English it was made from. When a course is released again after another AI
 * review, only the English review line changes, yet every translation turns stale. The translation's own review is a
 * draft of its own (lib/translation.mjs translatedFrontmatter), so such a change does not touch it: find the English it
 * was made from in git (by that hash), and if it differs from the English now only in the review line, record the new
 * hash. Anything else stays stale and is translated again (12 December 2026).
 */
function refresh(langs) {
  const noReview = (s) => s.replace(/^review: .*$/m, "");
  const git = (...a) => execFileSync("git", a, { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });
  let fixed = 0, kept = 0, unknown = 0;
  for (const code of fs.readdirSync(COURSES)) {
    const dir = path.join(COURSES, code, "lessons");
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".en.md"))) for (const lang of langs) {
      const en = path.join(dir, f), tf = translationOf(en, lang);
      if (!fs.existsSync(tf) || !staleOf(en, lang)) continue;
      const tr = read(tf), want = /^ {2}source_sha256: (\w+)/m.exec(tr)?.[1], now = read(en);
      const rel = path.relative(REPO, en);
      let old = null;
      for (const c of git("log", "--format=%H", "--", rel).split("\n").filter(Boolean)) {
        let s; try { s = git("show", `${c}:${rel}`); } catch { continue; }
        if (sha256(s) === want) { old = s; break; }
      }
      if (old === null) { unknown++; continue; }
      if (noReview(old) !== noReview(now)) { kept++; continue; }
      fs.writeFileSync(tf, tr.replace(/^ {2}source_sha256: \w+$/m, `  source_sha256: ${sha256(now)}`));
      fixed++;
    }
  }
  console.log(`refresh: ${fixed} translation(s) brought up to date (the English changed only in its review line); ${kept} stale because the text changed; ${unknown} whose English source is not found in git`);
}

const isMain = !!process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const argv = process.argv.slice(2), cmd = argv[0], args = {};
  for (let i = 1; i < argv.length; i++) if (argv[i].startsWith("--")) { const k = argv[i].slice(2); args[k] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; }
  try {
    if (cmd === "build") build(args);
    else if (cmd === "import") { const r = importFile(args); process.exitCode = r.bad.length ? 2 : 0; }
    else if (cmd === "check") check(args);
    else if (cmd === "status") status();
    else if (cmd === "polish") polish(args.lang || "ar");
    else if (cmd === "refresh") refresh(args.lang ? [args.lang] : TR_LANGS);
    else { console.error("usage: translate-word.mjs build | import | check | status | polish (see the head of the file)"); process.exit(1); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
export { parts };
