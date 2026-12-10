#!/usr/bin/env node
// Translating the lessons and course texts through Microsoft Word for Mac (Review/Tools > Translate > Translate
// Document), the founder's instruction of 10 December 2026, on the pattern of docs/engineering/63 (the museum's
// prose lane). No model runs here: this script only builds Word files and puts Word's translation back together.
//
//   node tools/translate-word.mjs build  --lang ar [--n 1] [--chars 340000] [--only lessons|specs] [--codes ARB101,ARB102]
//        writes <work>/oie-<lang>-<nnn>-en.docx and its map <work>/oie-<lang>-<nnn>.json
//   node tools/translate-word.mjs import --lang ar --map <work>/oie-ar-001.json --docx <the translated .docx>
//        writes lessons/<id>.<lang>.md and courses/<CODE>/i18n/<lang>.yaml for every record that passes its checks;
//        a record that fails is not written and its reason is printed (it is rebuilt in a later file)
//   node tools/translate-word.mjs status
//
// The file: one Word paragraph per piece of text, nothing else. Each record (a lesson, or the long texts of one course)
// opens with a paragraph "#### n ####". Everything that must survive verbatim (citations [id], Qur'an references
// [[quran:2:187]], code, cloze blanks, list markers, table pipes, the fixed section headings, Arabic-only text) is
// never sent: each line is split around it, and the import puts the line back together by position. This is the
// "frag" scheme that docs/engineering/63 measured as the one Word keeps (paragraph boundaries are what Word preserves).
//
// The source is always the English (the lessons are written in English; the course files carry English). Every file
// written says in its front matter or header that it is a machine translation through Word, read by no human.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { parse, stringify } from "yaml";
import { UNI, REPO, BLOCKS, parseLesson, lessonFiles, forbidden, typedQuran } from "./lib/lesson.mjs";
import { loadCurriculum } from "./lib/curriculum.mjs";

export const TR_LANGS = ["ar", "ur", "fr", "es", "tr", "id"];
const WORK = process.env.OIE_WORD_DIR || path.join(os.homedir(), "Documents", "oie-word");
const ENGINE = "Microsoft Word for Mac, Translate Document (Microsoft Translator)";
const TODAY = new Date().toISOString().slice(0, 10);
const COURSES = path.join(UNI, "curriculum", "courses");

// ------------------------------------------------------------------ splitting a string into what is sent and kept
const TOKEN = /(\b[A-Z]{3}\d{3}\b|\[\[[^\]]*\]\]|\[[a-z0-9_.-]+\](?!\()|`[^`]*`|\{\{[^}]*\}\}|https?:\/\/\S+|[⁦-⁩])/;
const LATIN = /[A-Za-z]/;
/** A string as a list of parts: { s } is sent to Word, { k } is kept as it is. */
function parts(str) {
  const out = [];
  for (const p of String(str).split(TOKEN)) {
    if (p === "") continue;
    if (TOKEN.test(p) && new RegExp(`^${TOKEN.source}$`).test(p)) { out.push({ k: p }); continue; }
    if (!LATIN.test(p)) { out.push({ k: p }); continue; }
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(p);
    if (m[1]) out.push({ k: m[1] });
    out.push({ s: m[2] });
    if (m[3]) out.push({ k: m[3] });
  }
  return out;
}

/**
 * The translator object: build mode collects the sent pieces; import mode hands back the translations in the same
 * order. Both walk the same English source with the same code, so the order is the same by construction.
 */
function collector(gl) { const sent = []; return { sent, tr: (s) => { for (const p of parts(s)) if (p.s !== undefined) sent.push(gl ? gl(p.s) : p.s); return s; } }; }

// ------------------------------------------------------------------ terms Word gets wrong, put in Arabic before it reads them
// Into Arabic, a transliterated term (sawm, fard, al-Risala) comes back as a garbled spelling («فارد», «الرسالا»). The
// course's own glossary (terms[].term -> terms[].ar) and the books every course names are therefore written in Arabic
// in the text sent to Word, which leaves Arabic as it is. Only for Arabic: the other languages keep the transliteration.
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
function glossary(code, lang) {
  if (lang !== "ar") return null;
  if (GLOSS.has(code)) return GLOSS.get(code);
  const pairs = Object.entries(BOOKS_AR);
  try {
    const spec = parse(fs.readFileSync(path.join(COURSES, code, "course.yaml"), "utf8"));
    for (const t of spec.terms || []) if (t && isStr(String(t.term)) && t.ar && String(t.term).length >= 3 && !STOP.has(String(t.term).toLowerCase()) && /^[A-Za-z' -]+$/.test(String(t.term)) && /[\u0600-\u06FF]/.test(String(t.ar))) pairs.push([String(t.term), String(t.ar).replace(/[()\u2066-\u2069]/g, "").trim()]);
  } catch { /* no course file */ }
  pairs.sort((a, b) => b[0].length - a[0].length);
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const res = pairs.map(([en, ar]) => [new RegExp(`(?<![A-Za-z'])\\*{0,2}${esc(en)}\\*{0,2}(?![A-Za-z])`, "gi"), ar]);
  const fn = (s) => { let t = s; for (const [re, ar] of res) t = t.replace(re, ar); return t; };
  GLOSS.set(code, fn); return fn;
}
/** Word's habits in Arabic that a fiqh text does not use: "school" as a teaching school instead of a madhhab. */
// "school" becomes «مذهب» only in the courses where a school is a madhhab (not in history, where a madrasa is a school);
// "course" becomes «مقرر» except where «الدورة» is a cycle (menstrual, of the moon, of blood).
const SCHOOL_AR = [[/المدارس الأربع(?!ة)/g, "المذاهب الأربعة"], [/المدارس/g, "المذاهب"], [/المدرسة/g, "المذهب"], [/مدرسته/g, "مذهبه"], [/مدرستين/g, "مذهبين"], [/مدارس/g, "مذاهب"], [/مدرسة/g, "مذهب"]];
const COURSE_AR = [[/هذه الدورة/g, "هذا المقرر"], [/هذه الدورات/g, "هذه المقررات"], [/الدورات(?! (?:الشهرية|القمرية|الدموية))/g, "المقررات"], [/الدورة(?! (?:الشهرية|القمرية|الدموية|الدموية|الكاملة للقمر))/g, "المقرر"]];
const postAr = (code) => [...(/^(FIQ|USL|THE|HAD|QUR|ISL|AQD)/.test(code || "") ? SCHOOL_AR : []), ...COURSE_AR];
const specRp = (q) => replayer(q);
function replayer(queue) {
  let i = 0;
  const tr = (s) => parts(s).map((p) => (p.s !== undefined ? (i < queue.length ? queue[i++] : (() => { throw new Error("fewer translated pieces than sent"); })()) : p.k)).join("");
  return { tr, left: () => queue.length - i };
}

// ------------------------------------------------------------------ a lesson
const SKIP_H2 = true; // "## Why this matters" and the other fixed headings stay as they are: the page names them in its own language
function transformProse(body, tr) {
  const lines = body.split("\n");
  const out = [];
  let fence = null, buf = [];
  const isStart = (l) => /^\s*$/.test(l) || /^#{1,6}\s/.test(l) || /^\s*\|/.test(l) || /^\s*([-*+]|\d+\.)\s+/.test(l) || /^\s*>/.test(l) || /^```/.test(l);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (fence) {
      if (/^```\s*$/.test(line)) { out.push(fence.open, ...transformBlock(fence.kind, buf.join("\n"), tr), "```"); fence = null; buf = []; }
      else buf.push(line);
      continue;
    }
    const open = /^```([A-Za-z0-9_-]*)\s*$/.exec(line);
    if (open) { fence = { kind: open[1], open: line }; continue; }
    if (/^\s*$/.test(line)) { out.push(line); continue; }
    let m;
    if ((m = /^##\s+(.*)$/.exec(line)) && SKIP_H2) { out.push(line); continue; }
    if ((m = /^(#{3,6}\s+)(.*)$/.exec(line))) { out.push(m[1] + tr(m[2])); continue; }
    if (/^\s*\|/.test(line)) {
      if (/^\s*\|[\s:|-]+\|\s*$/.test(line)) { out.push(line); continue; }
      out.push(line.split("|").map((c, j, a) => (j === 0 || j === a.length - 1 ? c : (() => { const mm = /^(\s*)([\s\S]*?)(\s*)$/.exec(c); return mm[1] + (mm[2] ? tr(mm[2]) : "") + mm[3]; })())).join("|"));
      continue;
    }
    // a paragraph, a list item or a quotation: gather its continuation lines into one line
    const pre = /^(\s*(?:[-*+]|\d+\.)\s+|\s*>\s?)?/.exec(line)[0] || "";
    let text = line.slice(pre.length);
    while (i + 1 < lines.length && !isStart(lines[i + 1])) { i++; text += " " + lines[i].trim(); }
    // an indented continuation of a list item
    if (pre && /^\s*([-*+]|\d+\.)\s+/.test(pre)) while (i + 1 < lines.length && /^\s{2,}\S/.test(lines[i + 1]) && !/^\s*([-*+]|\d+\.)\s+/.test(lines[i + 1])) { i++; text += " " + lines[i].trim(); }
    out.push(pre + tr(text));
  }
  return out.join("\n");
}

const isStr = (v) => typeof v === "string";
/** The text fields of each kind of block. Everything else (ids, answers, flags, numbers, Arabic, citations) is kept. */
function transformBlock(kind, raw, tr) {
  if (!BLOCKS.includes(kind)) return raw.split("\n");
  let d;
  try { d = parse(raw); } catch { return raw.split("\n"); }
  const t = (o, k) => { if (o && isStr(o[k])) o[k] = tr(o[k]); };
  const arr = (a) => (Array.isArray(a) ? a.map((x) => (isStr(x) ? tr(x) : x)) : a);
  if (kind === "exercise" && d) {
    t(d, "prompt"); t(d, "explain");
    if (d.type === "choice") for (const o of d.options || []) { t(o, "text"); t(o, "why"); }
    if (d.type === "match") for (const p of d.pairs || []) { t(p, "left"); t(p, "right"); }
    if (d.type === "order") d.items = arr(d.items);
    if (d.type === "numeric") { d.steps = arr(d.steps); t(d, "unit"); }
    if (d.type === "respond") { d.rubric = arr(d.rubric); t(d, "model"); }
    if (d.type === "classify") {
      const old = [...(d.categories || [])]; d.categories = arr(d.categories);
      for (const it of d.items || []) { t(it, "text"); t(it, "why"); const j = old.indexOf(it.category); if (j >= 0) it.category = d.categories[j]; }
    }
    if (d.type === "label") {
      const old = [...(d.labels || [])]; d.labels = arr(d.labels);
      for (const sg of d.segments || []) { t(sg, "text"); const j = old.indexOf(sg.label); if (j >= 0) sg.label = d.labels[j]; }
    }
    if (d.type === "cloze" && isStr(d.text)) {
      // The blanks are kept; when there is a bank, its words are translated and the answers follow them.
      const map = new Map();
      if (Array.isArray(d.bank)) d.bank = d.bank.map((w) => { const v = isStr(w) ? tr(w) : w; map.set(String(w), String(v)); return v; });
      d.text = tr(d.text).replace(/\{\{([^}]+)\}\}/g, (all, a) => (map.size ? `{{${a.split("|").map((x) => map.get(x.trim()) ?? x.trim()).join("|")}}}` : all)).replace(/(?<![⁦\]])\(([^()\n]*[؀-ۿ][^()\n]*)\)(?!⁩)/g, "⁦($1)⁩");
    }
  } else if (kind === "passage" && d) { t(d, "en"); t(d, "note"); }
  else if (kind === "cards" && Array.isArray(d)) for (const c of d) { t(c, "q"); t(c, "a"); }
  else if (kind === "timeline" && d) { t(d, "title"); for (const it of d.items || []) t(it, "label"); }
  else if (kind === "chain" && d) { t(d, "title"); d.links = arr(d.links); }
  else if (kind === "compare" && d) { t(d, "title"); d.columns = arr(d.columns); for (const r of d.rows || []) { t(r, "label"); r.cells = arr(r.cells); } }
  return stringify(d, { lineWidth: 0 }).replace(/\n$/, "").split("\n");
}

function transformLesson(raw, tr) {
  const text = raw.replace(/\r\n/g, "\n");
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  return fm[0] + transformProse(text.slice(fm[0].length), tr);
}

// ------------------------------------------------------------------ a course's long texts
/** Every English text of a course specification that the pages show, as [key, english]. Bibliographic cites are not texts. */
function specTexts(spec, lang) {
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

// ------------------------------------------------------------------ Word files
const xesc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function writeDocx(file, paragraphs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oie-docx-"));
  const w = (rel, s) => { fs.mkdirSync(path.join(dir, path.dirname(rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), s); };
  w("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
  w("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  const body = paragraphs.map((p) => `<w:p><w:r><w:rPr><w:lang w:val="en-US"/></w:rPr><w:t xml:space="preserve">${xesc(p)}</w:t></w:r></w:p>`).join("");
  w("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr/></w:body></w:document>`);
  fs.rmSync(file, { force: true });
  execFileSync("zip", ["-X", "-q", "-r", path.resolve(file), "[Content_Types].xml", "_rels", "word"], { cwd: dir });
  fs.rmSync(dir, { recursive: true, force: true });
}
const xun = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, "&");
function readDocx(file) {
  const xml = execFileSync("unzip", ["-p", file, "word/document.xml"], { maxBuffer: 1 << 30 }).toString("utf8");
  const body = xml.slice(xml.indexOf("<w:body"));
  const paras = [];
  for (const p of body.split(/<\/w:p>/)) {
    if (!/<w:p[ >]/.test(p)) continue;
    const seg = p.slice(p.search(/<w:p[ >]/));
    let t = "";
    for (const m of seg.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g)) t += m[1] !== undefined ? xun(m[1]) : m[0] === "<w:tab/>" ? "\t" : " ";
    paras.push(t);
  }
  return paras;
}

// ------------------------------------------------------------------ cleaning and checking a translation
const BIDI = /[‎‏؜‪-‮]/g;
const DIGITS = (s) => s.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
/** Blessing formulas a translator adds by habit: the site adds them itself, so a typed one is removed. */
const HONORIFICS = [
  /\s*ﷺ/g, /\s*\(?صلى الله عليه و(?:آله و)?سلم\)?/g, /\s*\(?عليه (?:الصلاة و)?السلام\)?/g, /\s*\(?رضي الله (?:تعالى )?عن(?:ه|ها|هما|هم)\)?/g, /\s*\(?رحمه(?:ا|م)? الله(?: تعالى)?\)?/g,
  /\s*\(?صلی اللہ علیہ (?:و آلہ )?وسلم\)?/g, /\s*\(?علیہ السلام\)?/g, /\s*\(?رضی اللہ عن(?:ہ|ہا|ہم)\)?/g, /\s*\(?رحمہ اللہ\)?/g,
  /\s*\((?:pbuh|PBUH|saw|SAW|s\.a\.w\.?|SAV|sav|s\.a\.v\.?|a\.s\.?|r\.a\.?|RA|AS)\)/g, /\s*\(?(?:que )?la paix (?:et la bénédiction )?soi(?:en)?t sur lui\)?/gi, /\s*\(?la paz sea con él\)?/gi,
  /\s+(?:SAW|SAV|s\.a\.v\.)(?=[\s,.;:)]|$)/g,
];
function clean(s, lang, code) {
  let t = s.replace(BIDI, "");
  if (lang === "ar") for (const [re, v] of postAr(code)) t = t.replace(re, v);
  for (const re of HONORIFICS) t = t.replace(re, "");
  t = t.replace(/\s+—\s+/g, ", ").replace(/—/g, ", ");
  if (lang === "ar" || lang === "ur") t = t.replace(/(?<![⁦\]])\(([^()\n]*[؀-ۿ][^()\n]*)\)(?!⁩)/g, "⁦($1)⁩");
  else t = t.replace(/(?<![⁦\]])\(([^()\n]*[؀-ۿ][^()\n]*)\)(?!⁩)/g, "⁦($1)⁩");
  return t;
}
/** Emphasis that Word unbalanced is dropped from that piece rather than left to break the page. */
function balance(piece) {
  const dbl = (piece.match(/\*\*/g) || []).length, sgl = (piece.replace(/\*\*/g, "").match(/\*/g) || []).length;
  return dbl % 2 || sgl % 2 ? piece.replace(/\*+/g, "") : piece;
}
function scanBlocked(texts) {
  if (!Object.keys(texts).length) return {};
  const r = spawnSync(path.join(REPO, "node_modules", ".bin", "tsx"), [path.join(REPO, "scripts", "research", "blocked_scan.ts"), "--exceptions"], { input: JSON.stringify(texts), cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error("the blocked-organisation scan failed, nothing written: " + (r.stderr || "").slice(-300));
  return JSON.parse(r.stdout || "{}");
}

// ------------------------------------------------------------------ build
function pending(lang, only, codes) {
  const cur = loadCurriculum({ withLessons: true });
  const recs = [];
  // A lesson still being written (new or changed, not yet committed) is left for a later run, so no half-written draft is translated.
  const unsettled = new Set(execFileSync("git", ["ls-files", "-m", "-o", "--exclude-standard", "--full-name", "curriculum/courses"], { cwd: UNI }).toString().split("\n").filter((f) => f.endsWith(".en.md")).map((f) => f.replace(/^university\//, "")));
  for (const c of cur.courses.values()) {
    if (!c.spec || (codes && !codes.includes(c.code))) continue;
    if (only !== "lessons") {
      const f = path.join(COURSES, c.code, "i18n", `${lang}.yaml`);
      const have = fs.existsSync(f) ? parse(fs.readFileSync(f, "utf8")) || {} : {};
      const texts = specTexts(c.spec, lang).filter(([k]) => !have[k]);
      if (texts.length) recs.push({ kind: "spec", code: c.code, keys: texts.map(([k]) => k), english: texts.map(([, v]) => v) });
    }
    if (only !== "specs") for (const l of c.lessons) {
      if (!l.written) continue;
      if (unsettled.has(`curriculum/courses/${c.code}/lessons/${l.id}.en.md`)) continue;
      if (fs.existsSync(l.file.replace(/\.en\.md$/, `.${lang}.md`))) continue;
      recs.push({ kind: "lesson", code: c.code, id: l.id, file: path.relative(UNI, l.file) });
    }
  }
  return recs;
}
function sentOf(rec, lang) {
  const c = collector(glossary(rec.code, lang));
  if (rec.kind === "lesson") { const raw = fs.readFileSync(path.join(UNI, rec.file), "utf8"); rec.hash = crypto.createHash("sha1").update(raw).digest("hex"); transformLesson(raw, c.tr); }
  else for (const e of rec.english) c.tr(e);
  return c.sent;
}
function build(args) {
  const lang = args.lang; if (!TR_LANGS.includes(lang)) throw new Error("--lang must be one of " + TR_LANGS.join(", "));
  const n = Number(args.n || 1), max = Number(args.chars || 250000);
  const name = `oie-${lang}-${String(n).padStart(3, "0")}`;
  fs.mkdirSync(WORK, { recursive: true });
  const failed = new Set((fs.existsSync(path.join(WORK, `failed-${lang}.txt`)) ? fs.readFileSync(path.join(WORK, `failed-${lang}.txt`), "utf8") : "").split("\n").filter(Boolean).map((l) => l.split("\t")[0]));
  const taken = new Set(fs.readdirSync(WORK).filter((f) => new RegExp(`^oie-${lang}-\\d+\\.json$`).test(f)).flatMap((f) => JSON.parse(fs.readFileSync(path.join(WORK, f), "utf8")).records.map((r) => r.key)));
  const recs = pending(lang, args.only, args.codes ? String(args.codes).split(",") : null);
  const paras = [], map = { name, lang, engine: ENGINE, built: new Date().toISOString(), records: [] };
  let chars = 0;
  for (const rec of recs) {
    rec.key = rec.kind === "lesson" ? `${rec.code}/${rec.id}` : `${rec.code}/spec`;
    if (taken.has(rec.key) || (failed.has(rec.key) && !args.retry)) continue;
    const sent = sentOf(rec, lang);
    const size = sent.reduce((s, x) => s + x.length + 1, 0);
    if (size > max) { console.log(`${rec.key}: too long for one Word file (${size} characters), left out`); continue; }
    if (chars + size > max) break;
    const k = map.records.length + 1;
    paras.push(`#### ${k} ####`, ...sent); chars += size + 12;
    map.records.push({ k, key: rec.key, kind: rec.kind, code: rec.code, id: rec.id, file: rec.file, hash: rec.hash, keys: rec.keys, n: sent.length });
  }
  if (!map.records.length) { console.log(`nothing left to translate into ${lang}`); return; }
  writeDocx(path.join(WORK, `${name}-en.docx`), paras);
  fs.writeFileSync(path.join(WORK, `${name}.json`), JSON.stringify(map, null, 1));
  console.log(`${name}: ${map.records.length} records, ${paras.length} paragraphs, ${chars} characters -> ${path.join(WORK, name + "-en.docx")}`);
}

// ------------------------------------------------------------------ import
function importFile(args) {
  const map = JSON.parse(fs.readFileSync(args.map, "utf8")), lang = map.lang;
  const paras = readDocx(args.docx).map((p) => p.replace(BIDI, "").trim());
  // split into records by the marker paragraphs
  const byK = new Map(); let curK = null;
  for (const p of paras) {
    const m = /^#{2,}\s*(\d+)\s*#{2,}$/.exec(DIGITS(p).replace(/\s+/g, " "));
    if (m) { curK = Number(m[1]); byK.set(curK, []); continue; }
    if (curK !== null) byK.get(curK).push(p);
  }
  const ok = [], bad = [], notes = [];
  const specOut = new Map();
  const texts = {}, outFiles = [];
  for (const rec of map.records) {
    const got = byK.get(rec.k);
    const kept = [];
    try {
      if (!got) throw new Error("marker lost");
      if (got.length !== rec.n) throw new Error(`pieces ${got.length} of ${rec.n}`);
      // the English sent, to compare: a piece handed back unchanged was not translated
      const english = sentOf({ ...rec, english: rec.kind === "spec" ? specEnglish(rec) : undefined }, lang);
      if (english.length !== rec.n) throw new Error("the English source changed since the file was built");
      const longSame = english.filter((e, i) => e.split(/\s+/).length > 4 && e === got[i]).length, long = english.filter((e) => e.split(/\s+/).length > 4).length;
      if (long && longSame / long > 0.2) throw new Error(`left in English (${longSame} of ${long} long pieces unchanged)`);
      // A piece in which Word produced a run of Qur'anic words (the Qur'an is never typed, not even by a translator)
      // stays in English; so does a piece left with a typed blessing formula the cleaning could not remove.
      const pieces = got.map((g, i) => { if (!g.trim()) return english[i]; const c = balance(clean(g, lang, rec.code)); return typedQuran(c) || forbidden(c).length ? (kept.push(i), english[i]) : c; });
      if (kept.length) notes.push(`${rec.key}: ${kept.length} piece(s) kept in English (Qur'anic run or honorific)`);
      if (rec.kind === "lesson") {
        const src = path.join(UNI, rec.file);
        const raw = fs.readFileSync(src, "utf8");
        if (crypto.createHash("sha1").update(raw).digest("hex") !== rec.hash) throw new Error("the English lesson changed since the file was built");
        const rp = replayer(pieces);
        let out = transformLesson(raw, rp.tr);
        out = out.replace(/(?<![⁦\]])\(([^()\n]*[؀-ۿ][^()\n]*)\)(?!⁩)/g, "⁦($1)⁩");
        if (rp.left()) throw new Error("more translated pieces than sent");
        out = out.replace(/\n---\n/, `\ntranslation: { lang: ${lang}, from: en, engine: "${ENGINE}", date: "${TODAY}", read_by_human: false }\n---\n`);
        const L = parseLesson(out), E = parseLesson(raw);
        if (L.errors.length) throw new Error("does not parse: " + L.errors[0]);
        if (L.blocks.length !== E.blocks.length) throw new Error("blocks lost");
        for (let i = 0; i < E.blocks.length; i++) if (E.blocks[i].kind === "exercise" && (L.blocks[i].data?.id !== E.blocks[i].data?.id || JSON.stringify((L.blocks[i].data?.options || []).map((o) => !!o.correct)) !== JSON.stringify((E.blocks[i].data?.options || []).map((o) => !!o.correct)))) throw new Error("an exercise changed shape");
        const f = forbidden(out.replace(/^---[\s\S]*?\n---\n/, ""));
        if (f.length) throw new Error(f[0]);
        const q = typedQuran(out); if (q) throw new Error(`a run of Qur'anic words appeared in the translation: ${q}`);
        texts[rec.key] = out; outFiles.push([rec, src.replace(/\.en\.md$/, `.${lang}.md`), out]);
      } else {
        const vals = {};
        // A course text can be several pieces (a course code or a citation splits it), so it is rebuilt by the same walk.
        const rp = specRp(pieces), eng = specEnglish(rec);
        rec.keys.forEach((k, i) => { vals[k] = rp.tr(eng[i]).replace(/(?<![⁦\]])\(([^()\n]*[؀-ۿ][^()\n]*)\)(?!⁩)/g, "⁦($1)⁩"); });
        if (rp.left()) throw new Error("more translated pieces than the course texts need");
        for (const v of Object.values(vals)) { const f = forbidden(v); if (f.length) throw new Error(f[0]); if (typedQuran(v)) throw new Error("a run of Qur'anic words appeared in the translation"); }
        texts[rec.key] = Object.values(vals).join("\n"); specOut.set(rec, vals);
      }
    } catch (e) { bad.push([rec.key, e.message]); }
  }
  const hits = scanBlocked(texts);
  const failedFile = path.join(WORK, `failed-${lang}.txt`);
  for (const [rec, file, out] of outFiles) {
    if (hits[rec.key]) { bad.push([rec.key, "names a blocked organisation: " + hits[rec.key].join("; ")]); continue; }
    fs.writeFileSync(file, out); ok.push(rec.key);
  }
  for (const [rec, vals] of specOut) {
    if (hits[rec.key]) { bad.push([rec.key, "names a blocked organisation: " + hits[rec.key].join("; ")]); continue; }
    const f = path.join(COURSES, rec.code, "i18n", `${lang}.yaml`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const have = fs.existsSync(f) ? parse(fs.readFileSync(f, "utf8")) || {} : {};
    const head = `# ${rec.code}: the course's long texts in ${lang}, machine-translated from the English of course.yaml with ${ENGINE},\n# ${TODAY}. Not yet read by a human. Keys follow tools/translate-word.mjs specTexts().\n`;
    fs.writeFileSync(f, head + stringify({ ...have, ...vals }, { lineWidth: 0 }));
    ok.push(rec.key);
  }
  if (bad.length) fs.appendFileSync(failedFile, bad.map(([k, r]) => `${k}\t${r}`).join("\n") + "\n");
  console.log(`${map.name}: ok ${ok.length}, failed ${bad.length}`);
  for (const [k, r] of bad) console.log(`  failed ${k}: ${r}`);
  for (const n of notes) console.log(`  note ${n}`);
  return { ok, bad };
}
function specEnglish(rec) {
  const spec = parse(fs.readFileSync(path.join(COURSES, rec.code, "course.yaml"), "utf8"));
  const all = new Map(specTexts(spec));
  return rec.keys.map((k) => { if (!all.has(k)) throw new Error("the course text changed since the file was built"); return all.get(k); });
}

/** Apply the language's fixed corrections to every file already imported (after a correction is added to POST_AR). */
function polish(lang) {
  if (lang !== "ar") return;
  let n = 0;
  for (const code of fs.readdirSync(COURSES)) {
    const files = [path.join(COURSES, code, "i18n", "ar.yaml"), ...(fs.existsSync(path.join(COURSES, code, "lessons")) ? fs.readdirSync(path.join(COURSES, code, "lessons")).filter((f) => f.endsWith(".ar.md")).map((f) => path.join(COURSES, code, "lessons", f)) : [])];
    for (const f of files) {
      if (!fs.existsSync(f)) continue;
      const s = fs.readFileSync(f, "utf8"); let t = s;
      for (const [re, v] of postAr(code)) t = t.replace(re, v);
      if (t !== s) { fs.writeFileSync(f, t); n++; }
    }
  }
  console.log(`polished ${n} files`);
}

function status() {
  const cur = loadCurriculum({ withLessons: true });
  const written = [...cur.courses.values()].flatMap((c) => c.lessons.filter((l) => l.written));
  for (const lang of TR_LANGS) {
    const n = written.filter((l) => fs.existsSync(l.file.replace(/\.en\.md$/, `.${lang}.md`))).length;
    const specs = [...cur.courses.values()].filter((c) => fs.existsSync(path.join(COURSES, c.code, "i18n", `${lang}.yaml`))).length;
    console.log(`${lang}: ${n} of ${written.length} written lessons translated; ${specs} course files`);
  }
}

const argv = process.argv.slice(2), cmd = argv[0], args = {};
for (let i = 1; i < argv.length; i++) if (argv[i].startsWith("--")) { const k = argv[i].slice(2); args[k] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; }
if (cmd === "build") build(args);
else if (cmd === "import") importFile(args);
else if (cmd === "status") status();
else if (cmd === "polish") polish(args.lang || "ar");
else if (cmd) { console.error("usage: build | import | status"); process.exit(1); }
export { parts, transformLesson, specTexts };
