// Reading and checking a lesson file (docs/authoring/lesson.md). Used by the checker and by the site build,
// so that what is checked is exactly what is published.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { checkReview } from "./release.mjs";

export const UNI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const REPO = path.join(UNI, "..");

export const SECTIONS = ["Why this matters", "Before you start", "Learn", "Read the source", "Worked example", "Your turn", "Common mistakes", "Summary", "Review cards", "Going further"];
const OPTIONAL = new Set(["Going further"]);
export const EXERCISE_TYPES = ["choice", "match", "order", "cloze", "numeric", "classify", "label", "respond"];
export const BLOCKS = ["exercise", "passage", "cards", "timeline", "chain", "compare"];
const SOURCE_KINDS = ["primary", "secondary", "reference"];

const words = (s) => (typeof s === "string" ? s.trim().split(/\s+/).filter(Boolean).length : 0);
const isStr = (s) => typeof s === "string" && s.trim().length > 0;

/** Repository rules that hold for every authored file. */
export function forbidden(raw) {
  const out = [];
  if (/[ﷺﷻﷰ-ﷹ]/.test(raw)) out.push("contains a typed honorific ligature (never type honorifics; the site adds them)");
  // "(as)" in lower case is ordinary English; the abbreviation is caught in capitals or with full stops.
  if (/\((?:AS|A\.S\.?|a\.s\.?)\)/.test(raw)) out.push("contains a typed honorific phrase (never type honorifics)");
  if (/\((?:pbuh|saws?|swt|r\.?a\.?)\)|\bpbuh\b|peace be upon him|sallallahu|صلى الله عليه وسلم|رضي الله عن|عليه السلام|عليه الصلاة/i.test(raw)) out.push("contains a typed honorific phrase (never type honorifics)");
  if (/[ٱۖ-ۭ]/.test(raw)) out.push("contains Qur'anic orthography (alef wasla or annotation signs): the Qur'an is never typed, cite it by reference");
  if (/—/.test(raw)) out.push("contains an em dash: use a comma, a colon or parentheses");
  { const m = /(?<![\u2066\]])\([^()\n]*[\u0600-\u06FF][^()\n]*\)(?!\u2069)/.exec(raw); if (m) out.push(`a parenthetical with Arabic script must be wrapped in U+2066 ... U+2069 so it does not draw the wrong way round: ${m[0].slice(0, 50)}`); }
  return out;
}

// ---- The Qur'an is never typed: find any run of five Arabic words that is a run of five words of the Qur'an. ----
const stripMarks = (s) => s.replace(/[ً-ٰٟۖ-ۭـ]/g, "").replace(/[آأإٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
let SHINGLES = null;
function shingles() {
  if (SHINGLES) return SHINGLES;
  SHINGLES = new Set();
  const f = path.join(REPO, "data", "work", "quran-source", "tanzil-simple-clean-v1.1.txt");
  if (!fs.existsSync(f)) return SHINGLES;
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = /^(\d+)\|(\d+)\|(.*)$/.exec(line);
    if (!m) continue;
    const w = stripMarks(m[3]).split(/\s+/).filter((x) => /[ء-ي]/.test(x));
    for (let i = 0; i + 5 <= w.length; i++) SHINGLES.add(w.slice(i, i + 5).join(" "));
  }
  return SHINGLES;
}
/** Returns the first typed run of five words that matches the Qur'an, or null. */
export function typedQuran(raw) {
  const S = shingles();
  if (!S.size) return null;
  for (const run of raw.match(/[ء-ْٰـ]+(?:[  ]+[ء-ْٰـ]+){4,}/g) || []) {
    const w = stripMarks(run).split(/\s+/).filter(Boolean);
    for (let i = 0; i + 5 <= w.length; i++) if (S.has(w.slice(i, i + 5).join(" "))) return run.slice(0, 70);
  }
  return null;
}

/** "2:255" or "96:1-5" -> { sura, from, to } or null. */
export function parseQuranRef(ref) {
  const m = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/.exec(String(ref).trim());
  if (!m) return null;
  const sura = +m[1], from = +m[2], to = m[3] ? +m[3] : +m[2];
  if (sura < 1 || sura > 114 || from < 1 || to < from || to - from > 39) return null;
  return { sura, from, to };
}
export const quranFile = (sura, aya) => path.join(REPO, "data", "passage", `quran-${sura}-${aya}.yaml`);

/** Split a lesson file into frontmatter, sections and blocks. Never throws: problems are returned in `errors`. */
export function parseLesson(raw) {
  const errors = [];
  const text = raw.replace(/\r\n/g, "\n").replace(/^﻿/, "");
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  let meta = {};
  if (!fm) errors.push("no frontmatter (the file must begin with --- and YAML)");
  else { try { meta = parse(fm[1]) || {}; } catch (e) { errors.push(`frontmatter does not parse: ${e.message.split("\n")[0]}`); } }
  const body = fm ? text.slice(fm[0].length) : text;

  const sections = [];
  const blocks = [];
  let cur = null;
  let fence = null;
  const prose = [];
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (fence) {
      if (/^```\s*$/.test(line)) {
        const b = { kind: fence.kind, raw: fence.buf.join("\n"), section: cur?.title || "", data: null };
        if (BLOCKS.includes(b.kind)) {
          try { b.data = parse(b.raw); } catch (e) { errors.push(`a ${b.kind} block near line ${fence.at} does not parse as YAML: ${e.message.split("\n")[0]}`); }
          blocks.push(b);
          if (cur) cur.parts.push({ block: b });
        } else if (cur) cur.parts.push({ md: "```" + fence.kind + "\n" + b.raw + "\n```" });
        fence = null;
      } else fence.buf.push(line);
      continue;
    }
    const open = /^```([A-Za-z0-9_-]*)\s*$/.exec(line);
    if (open) { fence = { kind: open[1], buf: [], at: i + 1 }; continue; }
    const h2 = /^##\s+(.+?)\s*$/.exec(line);
    if (h2) { cur = { title: h2[1], parts: [] }; sections.push(cur); continue; }
    if (cur) {
      const last = cur.parts[cur.parts.length - 1];
      if (last && last.md !== undefined && !last.md.startsWith("```")) last.md += "\n" + line; else cur.parts.push({ md: line });
      prose.push(line);
    } else if (line.trim()) errors.push(`text before the first section: "${line.slice(0, 50)}"`);
  }
  if (fence) errors.push(`a ${fence.kind || "code"} block opened near line ${fence.at} is never closed`);
  return { meta, sections, blocks, prose: prose.join("\n"), errors, raw: text };
}

export function checkExercise(x, at, E, W = () => {}) {
  if (!x || typeof x !== "object") return E(`${at}: empty exercise`);
  if (!EXERCISE_TYPES.includes(x.type)) return E(`${at}: type must be one of ${EXERCISE_TYPES.join(", ")}`);
  if (words(x.prompt) < 3) E(`${at}: prompt is missing`);
  if (x.type !== "respond" && words(x.explain) < 6) E(`${at}: explain must tell the learner why (at least 6 words)`);
  const list = (v, min, max, name) => { if (!Array.isArray(v) || v.length < min || v.length > max) { E(`${at}: ${name} needs ${min} to ${max} entries`); return []; } return v; };
  if (x.type === "choice") {
    const o = list(x.options, 3, 6, "options");
    const right = o.filter((p) => p && p.correct === true).length;
    if (right < 1) E(`${at}: no option is marked correct`);
    if (right > 1 && x.multiple !== true) E(`${at}: several options are correct, so add multiple: true`);
    if (right === o.length && o.length) E(`${at}: every option is correct`);
    o.forEach((p, i) => { if (!p || !isStr(p.text)) E(`${at}: option ${i + 1} has no text`); else if (!p.correct && words(p.why) < 3) E(`${at}: wrong option ${i + 1} needs a why`); });
  } else if (x.type === "match") {
    const p = list(x.pairs, 3, 8, "pairs");
    p.forEach((q, i) => { if (!q || !isStr(String(q.left ?? "")) || !isStr(String(q.right ?? ""))) E(`${at}: pair ${i + 1} needs left and right`); });
    if (new Set(p.map((q) => String(q?.right))).size !== p.length) E(`${at}: two pairs share the same right side`);
  } else if (x.type === "order") {
    const it = list(x.items, 3, 8, "items");
    if (new Set(it.map(String)).size !== it.length) E(`${at}: items repeat`);
  } else if (x.type === "cloze") {
    const gaps = (String(x.text || "").match(/\{\{[^}]+\}\}/g) || []).length;
    if (gaps < 1 || gaps > 8) E(`${at}: text needs 1 to 8 gaps written {{answer}}`);
    if (x.bank !== undefined) {
      if (!Array.isArray(x.bank) || x.bank.length < 2) E(`${at}: bank must be a list of words`);
      else for (const g of String(x.text || "").match(/\{\{[^}]+\}\}/g) || []) { const first = g.slice(2, -2).split("|")[0].trim(); if (!x.bank.map(String).includes(first)) E(`${at}: the bank does not contain the answer "${first}"`); }
    }
  } else if (x.type === "numeric") {
    const a = String(x.answer ?? "");
    if (!/^-?\d+(\.\d+)?$/.test(a) && !/^-?\d+\/\d+$/.test(a)) E(`${at}: answer must be a number or an exact fraction like "1/6"`);
    if (!Array.isArray(x.steps) || x.steps.length < 1) E(`${at}: steps (the worked solution) are required`);
  } else if (x.type === "classify") {
    const c = list(x.categories, 2, 5, "categories");
    const it = list(x.items, 3, 12, "items");
    it.forEach((p, i) => { if (!p || !isStr(String(p.text ?? ""))) E(`${at}: item ${i + 1} has no text`); else if (!c.includes(p.category)) E(`${at}: item ${i + 1} has a category that is not in categories`); });
    if (c.some((k) => !it.some((p) => p?.category === k)) && x.allow_empty !== true) E(`${at}: a category has no item (add allow_empty: true if that is meant)`);
  } else if (x.type === "label") {
    const l = list(x.labels, 2, 8, "labels");
    const s = list(x.segments, 2, 14, "segments");
    s.forEach((p, i) => { if (!p || !isStr(String(p.text ?? ""))) E(`${at}: segment ${i + 1} has no text`); else if (!l.includes(p.label)) E(`${at}: segment ${i + 1} has a label that is not in labels`); });
  } else if (x.type === "respond") {
    if (!(x.min_words >= 10 && x.min_words <= 1500)) E(`${at}: min_words must be 10 to 1500`);
    if (!Array.isArray(x.rubric) || x.rubric.length < 3 || x.rubric.length > 6) E(`${at}: rubric needs 3 to 6 points`);
    if (words(x.model) < 60) E(`${at}: model answer must be at least 60 words`);
    else if (words(x.model) > 200) W(`${at}: the model answer is ${words(x.model)} words; the contract asks for 60 to 200`);
  }
}

/**
 * Check a parsed lesson against its course specification. `spec` is the parsed course.yaml.
 * Returns { errors, warnings, stats }.
 */
export function checkLesson(L, spec, fileName) {
  const errors = [...L.errors];
  const warnings = [];
  const E = (m) => errors.push(m);
  const W = (m) => warnings.push(m);
  const m = L.meta || {};
  for (const p of forbidden(L.raw)) E(p);
  const tq = typedQuran(L.raw);
  if (tq) E(`this looks like typed Qur'an text ("${tq}..."): remove it and give the reference in a passage block or as [[quran:S:A]]`);
  if (/\]\(\s*https?:|(?<![\w"'(])https?:\/\/|\bwww\.[a-z]/i.test(L.prose)) E("the body links to another website: a lesson is complete on its own page (name the work in sources instead)");
  if (/<\s*(script|iframe|img|style|link|object|embed)\b/i.test(L.raw)) E("raw HTML of this kind is not allowed in a lesson");

  if (m.course !== spec.id) E(`course is "${m.course}", expected "${spec.id}"`);
  const mod = (spec.modules || []).find((x) => x.n === m.module);
  const les = mod && (mod.lessons || []).find((x) => x.n === m.lesson);
  if (!les) E(`module ${m.module} lesson ${m.lesson} is not in the course specification`);
  else {
    if (m.title !== les.title.en) E(`title must be exactly "${les.title.en}"`);
    if (m.minutes !== les.minutes) E(`minutes must be ${les.minutes}`);
  }
  if (fileName) {
    const want = `${String(m.module).padStart(2, "0")}-${String(m.lesson).padStart(2, "0")}.en.md`;
    if (fileName !== want) E(`the file should be named ${want}`);
  }
  const src = Array.isArray(m.sources) ? m.sources : [];
  if (src.length < 2) E("sources: at least two works are required");
  const sids = new Set();
  src.forEach((s, i) => {
    if (!s || !/^[a-z0-9][a-z0-9-]*$/.test(String(s.id || "")) || sids.has(s.id)) E(`sources[${i}]: id must be a short unique lower-case word`);
    sids.add(s?.id);
    if (!SOURCE_KINDS.includes(s?.kind)) E(`sources[${i}]: kind must be primary, secondary or reference`);
    if (words(s?.cite) < 4) E(`sources[${i}]: cite must be a full citation`);
  });
  for (const id of sids) if (id && !new RegExp(`\\[${id}\\]`).test(L.raw)) W(`source "${id}" is never cited in the text as [${id}]`);
  checkReview(m.review, E, { code: m.course });
  // A lesson is released only with its course, and a course only whole (tools/lib/release.mjs).
  if (m.review?.status === "released" && spec?.review?.status !== "released") E("review.status is released but the course is not");

  // Sections: the required ones, in order, and nothing else.
  const titles = L.sections.map((s) => s.title);
  let at = -1;
  for (const t of SECTIONS) {
    const i = titles.indexOf(t);
    if (i < 0) { if (!OPTIONAL.has(t)) E(`section "## ${t}" is missing`); continue; }
    if (i < at) E(`section "## ${t}" is out of order`);
    at = i;
  }
  for (const t of titles) if (!SECTIONS.includes(t)) E(`"## ${t}" is not one of the lesson's sections (use ### inside Learn)`);
  if (new Set(titles).size !== titles.length) E("a section heading is repeated");
  const sec = (t) => L.sections.find((s) => s.title === t);
  const md = (t) => (sec(t)?.parts || []).filter((p) => p.md !== undefined).map((p) => p.md).join("\n");
  if ((md("Learn").match(/^###\s+\S/gm) || []).length < 3) E("Learn needs at least three ### steps");
  const hook = words(md("Why this matters"));
  if (hook < 60 || hook > 260) E(`Why this matters should be 80 to 200 words (has ${hook})`);
  const bullets = (md("Summary").match(/^\s*[-*]\s+\S/gm) || []).length;
  if (bullets < 5 || bullets > 9) E(`Summary needs five to eight bullet points (has ${bullets})`);
  if (words(md("Worked example")) < 120) E("Worked example is too thin: show every step and the reason for it (at least 120 words)");
  if (words(md("Common mistakes")) < 60) E("Common mistakes is too thin: two to four mistakes, each with its correction");

  const proseWords = words(L.prose.replace(/^#+\s.*$/gm, "").replace(/[|*_>`#-]/g, " "));
  const need = Math.max(900, (les?.minutes || m.minutes || 60) * 20);
  if (proseWords < need) E(`the prose is ${proseWords} words; a ${les?.minutes || m.minutes} minute lesson needs at least ${need}`);
  if (proseWords > 5200) W(`the prose is ${proseWords} words: consider whether the lesson fits its minutes`);

  // Blocks
  const ex = L.blocks.filter((b) => b.kind === "exercise" && b.data);
  const ids = new Set();
  ex.forEach((b, i) => {
    const x = b.data;
    const where = `exercise ${x?.id || i + 1}`;
    if (!/^[a-z][a-z0-9-]*$/.test(String(x?.id || "")) || ids.has(x.id)) E(`${where}: id must be unique in the lesson, like q1`);
    ids.add(x?.id);
    checkExercise(x, where, E, W);
  });
  if (ex.length < 6) E(`a lesson needs at least six exercises (has ${ex.length})`);
  if (new Set(ex.map((b) => b.data.type)).size < 3) E("use at least three different exercise types");
  if (ex.filter((b) => b.section === "Before you start").length < 1) E("Before you start needs at least one exercise");
  if (ex.filter((b) => b.section === "Your turn").length < 4) E("Your turn needs at least four exercises");
  if (!ex.some((b) => b.data.type === "respond")) E("at least one exercise must be of type respond (the learner produces something)");

  const cards = L.blocks.filter((b) => b.kind === "cards" && b.data);
  if (cards.length !== 1) E("exactly one cards block is required, under Review cards");
  else {
    const c = Array.isArray(cards[0].data) ? cards[0].data : [];
    if (c.length < 6 || c.length > 12) E(`Review cards needs six to twelve cards (has ${c.length})`);
    c.forEach((k, i) => { if (!k || words(k.q) < 2 || words(String(k.a ?? "")) < 1) E(`card ${i + 1} needs q and a`); });
  }
  const passages = L.blocks.filter((b) => b.kind === "passage" && b.data);
  passages.forEach((b, i) => {
    const p = b.data;
    if (p.quran !== undefined) {
      const r = parseQuranRef(p.quran);
      if (!r) E(`passage ${i + 1}: quran must be "SURA:AYA" or "SURA:FROM-TO" (at most 40 verses)`);
      else for (let a = r.from; a <= r.to; a++) if (!fs.existsSync(quranFile(r.sura, a))) { E(`passage ${i + 1}: there is no verse ${r.sura}:${a}`); break; }
      if (p.ar !== undefined || p.en !== undefined) E(`passage ${i + 1}: a Qur'an passage gives only the reference; the site inserts the text`);
    } else {
      if (words(p.cite) < 3) E(`passage ${i + 1}: cite is required`);
      if (p.museum !== undefined) { if (!/^passage\/[a-z0-9-]+$/.test(String(p.museum)) || String(p.museum).startsWith("passage/quran-") || !fs.existsSync(path.join(REPO, "data", "passage", String(p.museum).slice(8) + ".yaml"))) E(`passage ${i + 1}: museum "${p.museum}" is not a passage record of the museum`); if (p.ar !== undefined) E(`passage ${i + 1}: with museum, leave ar out (the site inserts the record's text)`); }
      if (!isStr(p.en)) E(`passage ${i + 1}: en is required`);
      if (!isStr(p.translation) && p.paraphrase !== true) E(`passage ${i + 1}: say whose English it is (translation: "Course translation" or a public-domain translator) or mark paraphrase: true`);
    }
  });
  if (!passages.length) W("no passage block: Read the source should show a primary text, or a documented example where the course has none");
  for (const t of L.raw.match(/\[\[quran:[^\]]*\]\]/g) || []) {
    const mm = /^\[\[quran:(\d+:\d+(?:-\d+)?)(?:#(\d+)(?:-(\d+))?)?\]\]$/.exec(t);
    const r = mm && parseQuranRef(mm[1]);
    if (!r) E(`${t} is not a valid inline Qur'an reference`);
    else if (!fs.existsSync(quranFile(r.sura, r.from)) || !fs.existsSync(quranFile(r.sura, r.to))) E(`${t}: there is no such verse`);
  }
  for (const b of L.blocks) {
    if (!b.data) continue;
    if (b.kind === "timeline" && (!Array.isArray(b.data.items) || b.data.items.length < 2 || b.data.items.some((x) => !x || !isStr(x.label) || (x.year === undefined && x.ce === undefined)))) E("a timeline block needs items, each with a label and a year (Hijri) or ce");
    if (b.kind === "chain" && (!Array.isArray(b.data.links) || b.data.links.length < 2)) E("a chain block needs links (two or more names)");
    if (b.kind === "compare" && (!Array.isArray(b.data.columns) || !Array.isArray(b.data.rows) || b.data.rows.some((r) => !r || !Array.isArray(r.cells) || r.cells.length !== b.data.columns.length))) E("a compare block needs columns, and rows whose cells match the columns");
  }
  return { errors, warnings, stats: { words: proseWords, exercises: ex.length, cards: cards[0]?.data?.length || 0, passages: passages.length } };
}

export function lessonFiles(code) {
  const dir = path.join(UNI, "curriculum", "courses", code, "lessons");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^\d\d-\d\d\.en\.md$/.test(f)).sort().map((f) => ({ name: f, file: path.join(dir, f) }));
}
