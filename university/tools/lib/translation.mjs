// Lesson translation through Word documents (docs/translation.md).
//
// One function, transform(), walks an English lesson and hands every translatable stretch of text to a callback as
// a list of runs { t, b, i, u }. On export the callback records the runs (they become Word paragraphs); on import it
// returns the translated runs in the same order. Because export and import walk the file with the same code, the
// importer needs no template: it re-reads the English file, checks it is the one that was exported, and fills it.
//
// What never travels to the translator: the frontmatter (course, sources and their citations, review), the "##"
// section headings the site keys on, source markers [id], inline Qur'an references [[quran:S:A]], code spans,
// block keys and every value that is not prose (ids, types, correct flags, numbers, Qur'an and museum passage
// references, citations of passages, Arabic text), callout labels, list and table markup, and any text in Arabic
// script. Emphasis travels as Word bold and italic; a cloze gap travels as underlined text inside its sentence.
import crypto from "node:crypto";
import { parse, stringify } from "yaml";
import { parseLesson, BLOCKS } from "./lesson.mjs";

export const TARGETS = ["ar", "ur", "fr", "es", "tr", "id"];
export const RTL = new Set(["ar", "ur"]);
export const sha256 = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LETTER = /\p{L}/u;
/** Text that is mostly Arabic script stays as it is. */
export const isArabicText = (s) => { const l = [...String(s)].filter((c) => LETTER.test(c)); return l.length > 0 && l.filter((c) => ARABIC.test(c)).length / l.length > 0.5; };
const hasLetters = (s) => LETTER.test(s);
const CALLOUT = /^\*\*(Key idea|Careful|Definition|Example|In Arabic|Note|Remember|Tip)[.:]?\*\*\s*/i;

// ---------- inline markdown <-> runs ----------
/** "*a* **b**" -> runs. Unbalanced asterisks stay as text. */
export function mdToRuns(s, b = false, i = false) {
  const out = [];
  const re = /(\*{1,3})(?=\S)([\s\S]*?\S)\1(?!\*)/;
  let rest = s;
  while (rest) {
    const m = re.exec(rest);
    if (!m) { out.push({ t: rest, b, i, u: false }); break; }
    if (m.index) out.push({ t: rest.slice(0, m.index), b, i, u: false });
    const n = m[1].length;
    out.push(...mdToRuns(m[2], b || n >= 2, i || n !== 2));
    rest = rest.slice(m.index + m[0].length);
  }
  return merge(out);
}
function merge(runs) {
  const out = [];
  for (const r of runs) {
    if (!r.t) continue;
    const last = out[out.length - 1];
    if (last && !!last.b === !!r.b && !!last.i === !!r.i && !!last.u === !!r.u) last.t += r.t; else out.push({ t: r.t, b: !!r.b, i: !!r.i, u: !!r.u });
  }
  return out;
}
/** Runs -> markdown. Formatting on whitespace or punctuation alone is dropped; spaces are moved outside the marks. */
export function runsToMd(runs) {
  const clean = merge(runs.map((r) => (hasLetters(r.t) || /\d/.test(r.t) ? r : { ...r, b: false, i: false })));
  return clean.map((r) => {
    const mark = r.b && r.i ? "***" : r.b ? "**" : r.i ? "*" : "";
    if (!mark) return r.t;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(r.t);
    return m[2] ? `${m[1]}${mark}${m[2]}${mark}${m[3]}` : r.t;
  }).join("");
}
export const plain = (runs) => runs.map((r) => r.t).join("");

// ---------- the walk ----------
/**
 * tr(runs, kind) -> runs. kind is "text" or "cloze". Returns { md, segments } where segments counts the calls.
 * sourceIds: the lesson's source ids (so that [id] is recognised as a marker).
 */
function makeInline(tr, sourceIds, all = false) {
  const tokens = [String.raw`\[\[quran:[^\]]*\]\]`, "`[^`\n]+`"];
  if (sourceIds.size) tokens.push(String.raw`\[(?:${[...sourceIds].map((x) => x.replace(/[-]/g, "\\-")).join("|")})\](?!\()`);
  const splitter = new RegExp(`(${tokens.join("|")})`);
  // A stretch of prose: split around protected tokens; each piece with letters is one Word paragraph.
  return function inline(s) {
    s = String(s ?? "");
    let lead = "";
    const cm = CALLOUT.exec(s);
    if (cm) { lead = cm[0]; s = s.slice(cm[0].length); }
    return lead + s.split(splitter).map((piece, k) => {
      if (k % 2 === 1) return piece;
      if (!hasLetters(piece) || (!all && isArabicText(piece))) return piece;
      const m = /^([\s.,;:)\]]*)([\s\S]*?)(\s*)$/.exec(piece);
      return m[1] + runsToMd(tr(mdToRuns(m[2]), "text")) + m[3];
    }).join("");
  };
}

/**
 * One cloze exercise. The text goes twice: once whole, as one paragraph with each gap's answer underlined, and once
 * cut at the gaps (a fallback for when Word drops an underline). Bank entries go one each. All of it is always sent and
 * read back in the same order; the whole form is used when every underline came back, the cut form otherwise.
 */
function clozeWalk(x, tr, inline, all = false) {
  const isAr = (v) => !hasLetters(v) || (!all && isArabicText(v));
  const text = String(x.text || "");
  const bank = Array.isArray(x.bank) ? x.bank.map(String) : null;
  // The structural walk compares only the number of gaps and bank entries (the checker looks at the rest).
  if (all) return { text: `§ ${(text.match(/\{\{[^}]+\}\}/g) || []).length}`, bank: bank && bank.map(() => "§"), notes: [] };
  const parts = text.split(/(\{\{[^}]+\}\})/).filter((p) => p !== "");
  const altsOf = (p) => p.slice(2, -2).split("|").map((s) => s.trim());
  const sendGaps = [];
  const runs = [];
  for (const p of parts) {
    if (p.startsWith("{{")) {
      const alts = altsOf(p);
      if (isAr(alts[0])) runs.push({ t: p, b: false, i: false, u: false, keep: true });
      else { runs.push({ t: alts[0], b: false, i: false, u: true }); sendGaps.push(alts); }
    } else runs.push(...mdToRuns(p));
  }
  // 1. Whole sentences with underlined answers (protected gaps split them like any marker).
  let whole = "";
  let buf = [];
  const flush = () => {
    if (!buf.length) return;
    const t = plain(buf);
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
    if (!hasLetters(t)) whole += t;
    else whole += m[1] + runsToCloze(tr(trimRuns(buf), "cloze")) + m[3];
    buf = [];
  };
  for (const r of runs) { if (r.keep) { flush(); whole += r.t; } else buf.push(r); }
  flush();
  // 2. The cut form (not in the structural walk, where translated gaps may sit elsewhere in the sentence).
  let cut = null;
  const cutAns = [];
  if (!all) {
    cut = parts.map((p) => {
      if (!p.startsWith("{{")) return inline(p);
      const alts = altsOf(p);
      if (isAr(alts[0])) return p;
      const inBank = bank && bank.includes(alts[0]);
      const t = inBank ? null : plain(tr(mdToRuns(alts[0]), "text")).trim();
      cutAns.push(t);
      return null;
    });
  }
  // 3. The bank.
  const newBank = bank ? bank.map((b) => (isAr(b) ? b : plain(tr(mdToRuns(b), "text")).trim())) : null;
  const notes = [];
  const fix = (ans) => ans.replace(/[{}|]/g, "").replace(/[\s.,;:!?؟،]+$/, "").trim();
  const sent = [...whole.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]).filter((g) => !isAr(g));
  let k = 0;
  const gapText = (ans, alts) => {
    const keepAlts = alts.slice(1).filter((a) => isArabicText(a) || ans === alts[0]);
    return `{{${[ans, ...keepAlts.filter((a) => a !== ans)].join("|")}}}`;
  };
  let outText;
  if (sent.length === sendGaps.length || all) {
    outText = whole.replace(/\{\{([^}]+)\}\}/g, (m0, g) => {
      if (isAr(g)) return m0;
      const alts = sendGaps[k++] || [g];
      const ans = fix(g);
      if (newBank) { const j = bank.indexOf(alts[0]); if (j >= 0) newBank[j] = ans; }
      return gapText(ans, alts);
    });
  } else {
    // Fallback: the cut form, each answer from the translated bank (or translated on its own).
    let c = 0;
    outText = parts.map((p, n) => {
      if (cut[n] !== null) return cut[n];
      const alts = altsOf(p);
      const own = cutAns[c++];
      const ans = fix(own ?? newBank[bank.indexOf(alts[0])]);
      return gapText(ans, alts);
    }).join("");
    notes.push(`~cloze ${x.id}: ${sendGaps.length - sent.length} underline(s) lost, used the cut form`);
  }
  if (outText.match(/\{\{\s*\}\}/)) notes.push(`cloze ${x.id}: an empty gap`);
  return { text: outText, bank: newBank, notes };
}
export function trimRuns(runs) {
  const r = runs.map((x) => ({ ...x }));
  while (r.length && !r[0].t.trim()) r.shift();
  while (r.length && !r[r.length - 1].t.trim()) r.pop();
  if (r.length) { r[0].t = r[0].t.replace(/^\s+/, ""); r[r.length - 1].t = r[r.length - 1].t.replace(/\s+$/, ""); }
  return r;
}
/** Underlined runs become {{gaps}}; the rest is markdown. */
function runsToCloze(runs) {
  const out = [];
  let cur = [];
  const flush = () => { if (cur.length) { out.push(runsToMd(cur)); cur = []; } };
  for (const r of merge(runs)) {
    if (r.u && /[\p{L}\d]/u.test(r.t)) {
      flush();
      const m = /^(\s*)([\s\S]*?)([\s.,;:!?؟،]*)$/.exec(r.t);
      out.push(`${m[1]}{{${m[2].replace(/[{}|]/g, "")}}}${m[3]}`);
    } else cur.push({ ...r, u: false });
  }
  flush();
  return out.join("").replace(/\}\}\{\{/g, "}} {{");
}

/** Walk the translatable fields of one block's data. Returns { data, notes }. */
function blockWalk(kind, d, tr, inline, all = false, lang = null) {
  const notes = [];
  if (!d || typeof d !== "object") return { data: d, notes };
  const S = (v) => (typeof v === "string" ? inline(v) : v);
  const o = structuredClone(d);
  if (kind === "cards") return { data: (Array.isArray(o) ? o : []).map((c) => ({ ...c, q: S(c.q), a: S(c.a) })), notes };
  if (kind === "passage") {
    // In Arabic, a passage that shows its Arabic original (a museum record or ar:) keeps the English rendering:
    // a machine translation back into Arabic would read as a wording of the source itself. It is still sent and read
    // back, so that every language walks the same paragraphs.
    if (o.en !== undefined) { const t = S(o.en); o.en = lang === "ar" && (o.museum !== undefined || o.ar !== undefined) ? d.en : t; }
    if (o.note !== undefined) o.note = S(o.note);
    return { data: o, notes };
  }
  if (kind === "chain") { if (o.title) o.title = S(o.title); o.links = (o.links || []).map(S); return { data: o, notes }; }
  if (kind === "timeline") { if (o.title) o.title = S(o.title); o.items = (o.items || []).map((i) => ({ ...i, label: S(i.label) })); return { data: o, notes }; }
  if (kind === "compare") { if (o.title) o.title = S(o.title); o.columns = (o.columns || []).map(S); o.rows = (o.rows || []).map((r) => ({ ...r, ...(r.label !== undefined ? { label: S(r.label) } : {}), cells: (r.cells || []).map(S) })); return { data: o, notes }; }
  if (kind !== "exercise") return { data: o, notes };
  o.prompt = S(o.prompt);
  if (o.explain !== undefined) o.explain = S(o.explain);
  if (o.type === "choice") o.options = (o.options || []).map((p) => ({ ...p, text: S(p.text), ...(p.why !== undefined ? { why: S(p.why) } : {}) }));
  else if (o.type === "match") o.pairs = (o.pairs || []).map((p) => ({ ...p, left: S(p.left), right: S(p.right) }));
  else if (o.type === "order") o.items = (o.items || []).map(S);
  else if (o.type === "cloze") { const r = clozeWalk(o, tr, inline, all); o.text = r.text; if (r.bank) o.bank = r.bank; notes.push(...r.notes); }
  else if (o.type === "numeric") { o.steps = (o.steps || []).map(S); if (o.unit !== undefined) o.unit = S(o.unit); }
  else if (o.type === "classify" || o.type === "label") {
    const ck = o.type === "classify" ? "categories" : "labels", ik = o.type === "classify" ? "items" : "segments", lk = o.type === "classify" ? "category" : "label";
    const old = (o[ck] || []).map(String);
    o[ck] = old.map(S);
    if (new Set(o[ck]).size !== o[ck].length) notes.push(`${o.type} ${o.id}: two ${ck} came back the same`);
    o[ik] = (o[ik] || []).map((p) => ({ ...p, text: o.dir === "rtl" ? p.text : S(p.text), [lk]: o[ck][old.indexOf(String(p[lk]))] ?? p[lk], ...(p.why !== undefined ? { why: S(p.why) } : {}) }));
  } else if (o.type === "respond") { o.rubric = (o.rubric || []).map(S); o.model = S(o.model); }
  return { data: o, notes };
}

const LIST = /^(\s*)([-*+]|\d+[.)])(\s+)/;
/**
 * Walk a whole lesson. Returns { md, notes } where md is the rebuilt body (frontmatter unchanged).
 * Each logical paragraph is written on one line (the English is hard-wrapped; the meaning in Markdown is the same).
 */
export function transform(raw, tr, { all = false, lang = null } = {}) {
  const text = raw.replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
  const L = parseLesson(text);
  if (L.errors.length) throw new Error(`the English lesson does not parse: ${L.errors[0]}`);
  const fm = /^---\n[\s\S]*?\n---\n/.exec(text)[0];
  const sourceIds = new Set((L.meta.sources || []).map((s) => s?.id).filter(Boolean));
  const inline = makeInline(tr, sourceIds, all);
  const notes = [];
  const lines = text.slice(fm.length).split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const open = /^```([A-Za-z0-9_-]*)\s*$/.exec(line);
    if (open) {
      const buf = [];
      let j = i + 1;
      while (j < lines.length && !/^```\s*$/.test(lines[j])) buf.push(lines[j++]);
      if (BLOCKS.includes(open[1])) {
        const r = blockWalk(open[1], parse(buf.join("\n")), tr, inline, all, lang);
        notes.push(...r.notes);
        out.push("```" + open[1], stringify(r.data, { lineWidth: 0 }).replace(/\n$/, ""), "```");
      } else out.push(line, ...buf, lines[j] ?? "```");
      i = j;
      continue;
    }
    if (!line.trim() || /^##\s/.test(line) || /^\s*\|?\s*:?-{3,}/.test(line) || /^<!--/.test(line)) { out.push(line); continue; }
    if (/^###+\s/.test(line)) { const m = /^(###+\s+)(.*)$/.exec(line); out.push(m[1] + inline(m[2])); continue; }
    if (/^\s*\|/.test(line)) {
      const cells = line.trim().replace(/^\|/, "").replace(/\|\s*$/, "").split("|");
      out.push("| " + cells.map((c) => inline(c.trim())).join(" | ") + " |");
      continue;
    }
    // A paragraph, list item or quotation, with its continuation lines.
    let prefix = "", body = line;
    const lm = LIST.exec(line), qm = /^(>\s?)/.exec(line);
    if (lm) { prefix = lm[0]; body = line.slice(lm[0].length); }
    else if (qm) { prefix = qm[1]; body = line.slice(qm[1].length); }
    while (i + 1 < lines.length) {
      const nx = lines[i + 1];
      if (!nx.trim() || /^#{2,}\s/.test(nx) || /^```/.test(nx) || /^\s*\|/.test(nx) || LIST.test(nx)) break;
      if (qm) { if (!/^>/.test(nx)) break; body += " " + nx.replace(/^>\s?/, "").trim(); }
      else { if (/^>/.test(nx)) break; body += " " + nx.trim(); }
      i++;
    }
    out.push(prefix + inline(body));
  }
  return { md: fm + out.join("\n"), notes, meta: L.meta };
}

/** The segments of an English lesson, in order: each a list of runs. */
export function segmentsOf(raw) {
  const segs = [];
  transform(raw, (runs) => { segs.push(runs); return runs; });
  return segs;
}

// ---------- what the machine adds that the museum never types ----------
const HONORIFICS_RAW = [
  /\s*[(（]?\s*(?:ﷺ|صلى الله عليه وسلم|صلّى الله عليه وسلّم|صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ|صلی اللہ علیہ وسلم|صلی اللہ علیہ و آلہ وسلم|عليه الصلاة والسلام|عليه السلام|علیہ السلام|رضي الله عنهما|رضي الله عنها|رضي الله عنهم|رضي الله عنه|رضی اللہ عنہا|رضی اللہ عنہما|رضی اللہ عنہم|رضی اللہ عنہ|رحمه الله|رحمہ اللہ)\s*[)）]?/g,
  /\s*\((?:pbuh|PBUH|saw|SAW|s\.a\.w\.?|S\.A\.W\.?|saws|sav|s\.a\.v\.?|SAV|a\.s\.?|r\.a\.?|swt|SWT|as)\)/g,
  /,?\s*(?:que la paix soit sur lui|paix (?:et bénédictions )?soit sur lui|la paz sea con él|que la paz sea con él|sallallahu 'alaihi wasallam|shallallahu 'alaihi wa sallam|shallallahu alaihi wasallam|sallallahu aleyhi ve sellem|aleyhisselam|peace be upon him)\s*,?/gi,
];
// Any run of spaces (Word sometimes doubles one) matches a space in a formula.
const HONORIFICS = HONORIFICS_RAW.map((re) => new RegExp(re.source.replace(/ /g, "\\s+"), re.flags));
/** Clean one translated file body: honorifics out, em dashes out, Arabic parentheticals isolated. */
export function cleanTranslated(s) {
  // Direction marks first: Word puts them inside phrases, where they hide a formula from the patterns below.
  s = s.replace(/[⁦-⁩‎‏؜]/g, "");
  // Repeat until nothing changes: removing one formula can bring two halves of another together.
  for (let prev = null; prev !== s;) { prev = s; for (const re of HONORIFICS) s = s.replace(re, " "); }
  s = s.replace(/\s*—\s*/g, ", ").replace(/\(\s*\)/g, "");
  s = s.replace(/(\S) {2,}/g, "$1 ").replace(/ +([,.;:!?،؛؟])(?=\s|$)/g, "$1");
  // Arabic parentheticals are wrapped in U+2066 ... U+2069 (AGENTS.md).
  s = s.replace(/\([^()\n]*[؀-ۿ][^()\n]*\)/g, (m) => "⁦" + m + "⁩");
  return s;
}

/**
 * cleanTranslated over a lesson body, leaving alone what is never translated and must stay as the English has it
 * (12 December 2026): code in a fence that is not a lesson block (it collapsed the spacing of Python and turned
 * f.read() into f.read), and the `ar:` lines of a block (an Arabic word list or passage lost the space before «،»).
 */
export function cleanBody(body) {
  const out = [], buf = [];
  const flush = () => { if (buf.length) { out.push(cleanTranslated(buf.join("\n"))); buf.length = 0; } };
  const lines = body.split("\n");
  let inBlock = false; // inside a lesson block (```exercise and the like): its translated strings are cleaned
  for (let i = 0; i < lines.length; i++) {
    const open = /^```([A-Za-z0-9_-]*)\s*$/.exec(lines[i]);
    if (open && inBlock) { inBlock = false; buf.push(lines[i]); continue; }   // the block's closing fence
    if (open && BLOCKS.includes(open[1])) { inBlock = true; buf.push(lines[i]); continue; }
    if (open) {
      flush(); let j = i + 1; while (j < lines.length && !/^```\s*$/.test(lines[j])) j++;
      out.push(...lines.slice(i, Math.min(j + 1, lines.length))); i = j; continue;
    }
    if (/^\s*(?:- )?ar: /.test(lines[i])) { flush(); out.push(lines[i]); continue; }
    buf.push(lines[i]);
  }
  flush();
  return out.join("\n");
}

// ---------- frontmatter of a translation ----------
/** Adds the translation block to the English frontmatter (everything else in it is kept byte for byte). */
export function translatedFrontmatter(md, info) {
  const block = [
    "translation:",
    `  lang: ${info.lang}`,
    "  from: en",
    `  source: ${JSON.stringify(info.source)}`,
    `  source_sha256: ${info.sha}`,
    `  engine: ${JSON.stringify(info.engine)}`,
    ...(info.run ? [`  run: ${JSON.stringify(info.run)}`] : []),
    `  date: "${info.date}"`,
    "  read_by_human: false",
  ].join("\n");
  // The English review (released, with its AI sign-off and scope: en) speaks for the English only: a translation is
  // a draft of its own, so it keeps the authorship and nothing else (12 December 2026).
  const draft = (y) => y.replace(/^review: \{.*\}$/m, (line) => { const a = /authored_by: ("(?:[^"\\]|\\.)*")/.exec(line); return `review: { status: draft${a ? `, authored_by: ${a[1]}` : ""} }`; });
  return md.replace(/^---\n([\s\S]*?)\n---\n/, (all, y) => `---\n${draft(y)}\n${block}\n---\n`);
}

// ---------- the checker ----------
const SKEL = (runs, kind) => (kind === "cloze" ? [{ t: "§", u: false }, ...runs.filter((r) => r.u && hasLetters(r.t)).map(() => ({ t: "§", u: true }))] : [{ t: "§" }]);
/** The lesson with every translatable stretch replaced by §: English and translation must give the same skeleton. */
export function skeleton(raw) { return transform(raw, SKEL, { all: true }).md.replace(/^---\n[\s\S]*?\n---\n/, ""); }
function textsOf(raw) { const out = []; transform(raw, (runs) => { out.push(plain(runs)); return runs; }, { all: true }); return out; }

/**
 * Compare a translated lesson with its English. Returns { errors, warnings }.
 * enRaw: the English file now; trRaw: the translation; lang: its language.
 */
export function checkTranslation(enRaw, trRaw, lang, { forbidden, typedQuran, checkExercise }) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);
  const en = parseLesson(enRaw.replace(/\r\n/g, "\n")), t = parseLesson(trRaw.replace(/\r\n/g, "\n"));
  for (const e of t.errors) E(e);
  if (errors.length) return { errors, warnings };
  for (const p of forbidden(t.raw)) E(p);
  const tq = typedQuran(t.raw);
  if (tq) E(`looks like typed Qur'an text ("${tq}..."): the translator rendered a quotation as the Qur'an's own words`);
  // Frontmatter: the English one plus the translation block.
  const tm = t.meta.translation || {};
  if (tm.lang !== lang) E(`translation.lang is ${tm.lang}, the file is .${lang}.md`);
  if (tm.from !== "en") E("translation.from must be en: every translation is made from the English");
  if (tm.read_by_human !== false) E("translation must say read_by_human: false (a machine translation no person has read)");
  for (const k of ["source", "source_sha256", "engine", "date"]) if (!tm[k]) E(`translation.${k} is missing`);
  if (tm.source_sha256 && tm.source_sha256 !== sha256(enRaw.replace(/\r\n/g, "\n"))) W("the English lesson has changed since this translation was made: retranslate it");
  // Same frontmatter as the English, except the translation block and the review: a translation is a draft of its own
  // even when the English is released (the English review says scope: en), keeping only the English authorship.
  const { translation, review, ...rest } = t.meta, { review: enReview, ...enRest } = en.meta;
  if (JSON.stringify(rest) !== JSON.stringify(enRest)) E("the frontmatter differs from the English (only the translation block and a draft review may differ)");
  if (review?.status !== "draft") E('review.status must be "draft": a machine translation is a draft whatever the English review says');
  if (review?.authored_by !== enReview?.authored_by) E("review.authored_by must be the English one");
  const extra = Object.keys(review || {}).filter((k) => k !== "status" && k !== "authored_by");
  if (extra.length) E(`a translation's review holds only status and authored_by, not ${extra.join(", ")}`);
  // Structure.
  if (JSON.stringify(t.sections.map((s) => s.title)) !== JSON.stringify(en.sections.map((s) => s.title))) E("the ## sections differ from the English");
  let ske, skt;
  try { ske = skeleton(enRaw); skt = skeleton(trRaw); } catch (e) { E(`cannot walk the file: ${e.message}`); return { errors, warnings }; }
  if (ske !== skt) {
    const a = ske.split("\n"), b = skt.split("\n");
    let k = 0; while (k < a.length && a[k] === b[k]) k++;
    E(`the structure differs from the English at line ${k + 1} of the body: "${(a[k] || "").slice(0, 70)}" / "${(b[k] || "").slice(0, 70)}"`);
  }
  // Blocks, one by one.
  if (t.blocks.length !== en.blocks.length) E(`${t.blocks.length} blocks, the English has ${en.blocks.length}`);
  else en.blocks.forEach((be, k) => {
    const bt = t.blocks[k], x = be.data, y = bt.data;
    if (be.kind !== bt.kind) return E(`block ${k + 1} is ${bt.kind}, the English is ${be.kind}`);
    if (be.kind === "passage") for (const f of ["quran", "museum", "cite", "ar", "translation", "paraphrase"]) if (JSON.stringify(x?.[f]) !== JSON.stringify(y?.[f])) E(`passage ${k + 1}: ${f} must be the English one, unchanged`);
    if (be.kind === "timeline") (x.items || []).forEach((it, j) => { if (it.year !== y.items?.[j]?.year || it.ce !== y.items?.[j]?.ce) E(`timeline ${k + 1}: a date changed`); });
    if (be.kind !== "exercise") return;
    const at = `exercise ${x.id}`;
    for (const f of ["id", "type", "multiple", "min_words", "answer", "tolerance", "allow_empty", "dir"]) if (JSON.stringify(x[f]) !== JSON.stringify(y[f])) E(`${at}: ${f} must not change`);
    // The exercise rules, less the minimum word counts, which are measured in English words.
    checkExercise(y, at, (m) => { if (!/needs a why|explain must tell|model answer must be at least|prompt is missing/.test(m)) E(m); }, () => {});
    if (x.type === "choice") (x.options || []).forEach((o, j) => { if (!!o.correct !== !!y.options?.[j]?.correct) E(`${at}: option ${j + 1} changed its correct mark`); });
    if (x.type === "classify" || x.type === "label") {
      const [ck, ik, lk] = x.type === "classify" ? ["categories", "items", "category"] : ["labels", "segments", "label"];
      (x[ik] || []).forEach((it, j) => { if (x[ck].indexOf(it[lk]) !== (y[ck] || []).indexOf(y[ik]?.[j]?.[lk])) E(`${at}: item ${j + 1} now belongs to a different ${lk}`); });
    }
    if (x.type === "cloze") {
      const g = (s) => (String(s).match(/\{\{[^}]+\}\}/g) || []).length;
      if (g(x.text) !== g(y.text)) E(`${at}: ${g(y.text)} gaps, the English has ${g(x.text)}`);
      if (Array.isArray(x.bank) && x.bank.length !== (y.bank || []).length) E(`${at}: the bank lost entries`);
      if (Array.isArray(y.bank) && new Set(y.bank.map(String)).size !== y.bank.length) E(`${at}: two bank entries came back the same`);
    }
    if (x.type === "match" && new Set((y.pairs || []).map((p) => String(p.left))).size !== (y.pairs || []).length) E(`${at}: two left sides came back the same`);
  });
  // Translated at all, and not much longer or shorter.
  const a = textsOf(enRaw), b = textsOf(trRaw);
  if (a.length === b.length) {
    const long = a.map((s, k) => [s, b[k]]).filter(([s]) => (s.match(/[A-Za-z]{3,}/g) || []).length >= 4 && !isArabicText(s));
    const same = long.filter(([s, u]) => s.trim() === u.trim()).length;
    if (long.length && same / long.length > 0.15) E(`${same} of ${long.length} sentences are still the English`);
    if (RTL.has(lang)) {
      const all = b.join(" "), lat = (all.match(/[A-Za-z]/g) || []).length, ara = (all.match(/[؀-ۿ]/g) || []).length;
      if (lat > ara * 0.35) E(`too much Latin script for ${lang}: ${lat} Latin letters to ${ara} Arabic`);
    }
    const la = a.join(" ").length, lb = b.join(" ").length;
    if (lb < la * 0.5 || lb > la * 2.2) E(`the translation is ${(lb / la).toFixed(2)} times the length of the English`);
  }
  return { errors, warnings };
}
