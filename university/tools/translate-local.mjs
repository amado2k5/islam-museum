#!/usr/bin/env node
// Translating lessons into Arabic with a local model through Ollama (the founder's instruction of 12 December 2026:
// Gemma 4 26B, gemma4:26b, after a test of HAD101 lesson 2.3 that ChatGPT scored 7.6/10 against Word's 3/10).
//
// The lesson is walked exactly as for Word (lib/translation.mjs transform()): only the stretches of prose travel, so
// the frontmatter, section headings, citations, Qur'an references, ids, answers, passages' Arabic and translation
// labels never pass through the model. The stretches go to the model in batches as a JSON object of numbered strings,
// with the lesson's title and the course glossary; what comes back is put together, cleaned and checked by the same
// finishLesson() as the Word import. A lesson that fails a check keeps the translation it had.
//
//   node tools/translate-local.mjs [--codes HAD101,FIQ201] [--lessons HAD101/02-03,FIQ101/01-01] [--existing]
//                                  [--resume] [--model gemma4:26b] [--dry] [--workers 2] [--hosts http://127.0.0.1:11434,...]
//     --existing  only lessons that already have an Arabic translation (to replace it)
//     --resume    skip lessons already translated by this model from the current English
//     --dry       print what would be translated and stop
// Log: $OIE_LOCAL_DIR (default ~/Documents/oie-local)/local-ar.jsonl, one line per lesson; failures in failed-local-ar.txt.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { UNI } from "./lib/lesson.mjs";
import { loadCurriculum } from "./lib/curriculum.mjs";
import { transform, mdToRuns, runsToMd, sha256 } from "./lib/translation.mjs";
import { finishLesson, scanBlocked, glossaryPairs, translationOf } from "./translate-word.mjs";

const argv = process.argv.slice(2), args = {};
for (let i = 0; i < argv.length; i++) if (argv[i].startsWith("--")) { const k = argv[i].slice(2); args[k] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; }
const LANG = "ar";
const MODEL = args.model || "gemma4:26b";
const HOSTS = String(args.hosts || process.env.OLLAMA_HOST || "http://127.0.0.1:11434").split(",");
const WORKERS = Number(args.workers || HOSTS.length);
const ENGINE = `Gemma 4 26B (${MODEL}) through Ollama, on the founder's computer`;
const WORK = process.env.OIE_LOCAL_DIR || path.join(os.homedir(), "Documents", "oie-local");
const RUN = `local-${LANG}-${new Date().toISOString().slice(0, 10)}`;
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const rel = (f) => path.relative(UNI, f).replace(/\\/g, "/");

const SYSTEM = `You are an expert translator of Islamic studies course material from English into Modern Standard Arabic, for a free university-level programme.
You receive a JSON object whose values are numbered stretches of one lesson, in order. Return a JSON object with exactly the same keys, each value the Arabic translation of that stretch. Rules:
1. Translate every stretch completely and faithfully, sentence for sentence. Never shorten, summarise, merge, split, skip or explain; a long stretch (a model answer, a worked example) stays as long in Arabic. A stretch may begin or end mid-sentence (a citation or reference was cut out of it): translate just that piece so it reads on with its neighbours.
2. Keep the inline marks: text between ** ** stays bold and between * * italic, around the words that correspond. Text between {{ and }} is the answer of a fill-in-the-gap exercise: keep exactly the same number of {{ }} pairs, each around the Arabic of that answer. Never add {{ }} where the English has none.
3. When the English quotes a well-known hadith or saying whose classical Arabic wording you know for certain, give that wording; otherwise translate the meaning. Never write the Arabic text of a Qur'an verse: translate an English rendering of a verse as plain meaning.
4. Use the standard Arabic terms of the Islamic sciences and of the subject: hadith = حديث; chain = الإسناد; narrator = الراوي; Companion = الصحابي; school of law / madhhab = المذهب; jurisprudence = الفقه; legal theory = أصول الفقه; the law, Islamic law = الشريعة or الأحكام الشرعية (never الدين for "law"); the dimensions (levels) of the religion in the hadith of Jibril = مراتب الدين (not أركان الدين); the testimony of faith = الشهادتان; commentary = الشرح; course = المقرر; lesson = الدرس; module = الوحدة. Names in their standard Arabic form (al-Bukhari = البخاري, Abu Dawud = أبو داود, al-Shafi'i = الشافعي, Ibn Rajab = ابن رجب). Follow the glossary given with the lesson.
5. Write correct grammar: case after prepositions (عن أبي داود, لأبي هريرة, بالشهادتين), agreement, and the dual and plural forms.
6. Do not add honorifics (no ﷺ, صلى الله عليه وسلم, عليه السلام, رضي الله عنه, رحمه الله): write النبي, the name, plainly.
7. Write every transliterated Arabic term in Arabic script, never in Latin letters (*fidya* = *الفدية*, *mudd* = *مُدّ*, *sa'* = *صاع*, *qada'* = *القضاء*), and give the Arabic title of an Arabic book (*al-Risala* = *الرسالة*). Where the English adds an English gloss beside an Arabic term ("**Iman**, faith"), give the Arabic term alone.
8. Keep one rendering of each term through the whole lesson. A "report" (a transmitted narration) is حديث (or خبر), never تقرير; "make-up" of a missed fast is القضاء; "ransom" in fasting is الفدية, never الكفارة. Keep every measure, unit and number exactly as the English has it (a mudd stays a مُدّ, a square a مربع, a root a جذر).
9. Keep numbers, dates, Latin-script titles of English books and articles, and anything already in Arabic as they are. Do not add notes, quotation marks or brackets that the English does not have.
10. Output only the JSON object.`;

// ---------- segments <-> strings ----------
/** The stretches of a lesson, in the order transform() asks for them, each { runs, kind }. */
function stretches(raw) {
  const out = [];
  transform(raw, (runs, kind) => { out.push({ runs, kind }); return runs; }, { lang: LANG });
  return out;
}
const toStr = (runs) => runs.map((r) => (r.u ? `{{${r.t}}}` : runsToMd([{ ...r, u: false }]))).join("");
function toRuns(s) {
  const out = [];
  for (const p of String(s).split(/(\{\{[^{}]*\}\})/)) {
    if (!p) continue;
    if (/^\{\{[^{}]*\}\}$/.test(p)) out.push({ t: p.slice(2, -2), b: false, i: false, u: true });
    else out.push(...mdToRuns(p));
  }
  return out;
}
const gaps = (s) => (String(s).match(/\{\{[^{}]*\}\}/g) || []).length;
// Known slips of the model in Arabic, corrected in every stretch.
const FIX = [[/\bعن أبو /g, "عن أبي "], [/بالشهادتان/g, "بالشهادتين"]];
const fix = (s) => FIX.reduce((t, [re, v]) => t.replace(re, v), s).replace(/^```(?:json)?|```$/g, "").trim();

// ---------- the model ----------
async function chat(system, user, host, { plain = false, predict = 8192 } = {}) {
  const body = { model: MODEL, stream: false, think: false, ...(plain ? {} : { format: "json" }), options: { temperature: 0.2, num_ctx: 16384, num_predict: predict }, messages: [{ role: "system", content: system }, { role: "user", content: user }] };
  const r = await fetch(`${host}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(900000) });
  if (!r.ok) throw new Error(`ollama ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).message.content;
}
/** Translate items [{ s, kind }] (one batch); returns strings, or null for an item that did not come back right. */
async function translateBatch(items, head, host) {
  const obj = Object.fromEntries(items.map((x, i) => [String(i + 1), x.s]));
  let parsed = {};
  let reply = "";
  try { reply = await chat(SYSTEM, `${head}\n\nTranslate into Arabic:\n${JSON.stringify(obj, null, 1)}`, host); parsed = JSON.parse(reply); } catch { parsed = {}; }
  if (process.env.LOCAL_DEBUG && items.length === 1) console.error("DEBUG", JSON.stringify(items[0].s).slice(0, 60), "->", JSON.stringify(reply.slice(0, 400)));
  return items.map((x, i) => {
    let v = parsed[String(i + 1)];
    if (typeof v !== "string" || !v.trim()) return null;
    // The model sometimes puts a glossary term between {{ }}: in a stretch with no gap, braces are only that.
    if (!gaps(x.s)) v = v.replace(/\{\{([^{}]*)\}\}/g, "$1");
    if (gaps(v) !== gaps(x.s)) return null;
    return fix(v);
  });
}
async function translateAll(items, head, host) {
  const out = new Array(items.length).fill(null);
  // Batches of about 3,000 characters or 40 stretches, never cutting the stretches of one exercise apart needlessly.
  const batches = [];
  let cur = [], size = 0;
  items.forEach((x, i) => { if (cur.length && (size + x.s.length > 3000 || cur.length >= 40)) { batches.push(cur); cur = []; size = 0; } cur.push(i); size += x.s.length; });
  if (cur.length) batches.push(cur);
  for (const b of batches) {
    const res = await translateBatch(b.map((i) => items[i]), head, host);
    b.forEach((i, j) => { out[i] = res[j]; });
  }
  // What did not come back right goes again, alone: once in JSON, then up to twice as plain text.
  for (let i = 0; i < items.length; i++) if (out[i] === null) out[i] = (await translateBatch([items[i]], head, host))[0];
  for (let attempt = 0; attempt < 2; attempt++) {
    for (let i = 0; i < items.length; i++) if (out[i] === null) out[i] = await translatePlain(items[i], head, host);
  }
  return out;
}

/** One stretch as plain text, for what JSON mode cannot carry: a quotation mark in the Arabic sends the model into a
 * run of blank space. Returns the string, or null. */
async function translatePlain(x, head, host) {
  const n = gaps(x.s);
  const system = SYSTEM.replace(/You receive a JSON object[\s\S]*?Rules:/, "You receive one stretch of a lesson. Rules:").replace("10. Output only the JSON object.", "10. Output only the Arabic translation of the stretch, on one line: no JSON, no preface.");
  const note = n ? `\nThe stretch has exactly ${n} {{ }} pairs: the Arabic must have exactly ${n}.` : "";
  let v = "";
  try { v = await chat(system, `${head}${note}\n\nTranslate into Arabic:\n${x.s}`, host, { plain: true, predict: Math.min(8192, 512 + x.s.length * 2) }); } catch { return null; }
  v = v.trim().replace(/^```\w*\s*|\s*```$/g, "").replace(/\s*\n\s*/g, " ");
  if (!v) return null;
  if (!n) v = v.replace(/\{\{([^{}]*)\}\}/g, "$1");
  return gaps(v) === n ? fix(v) : null;
}

// ---------- one lesson ----------
async function lesson(code, l, spec, host) {
  const raw = read(l.file);
  const segs = stretches(raw);
  const items = segs.map((x) => ({ s: toStr(x.runs), kind: x.kind }));
  const english = items.map((x) => x.s).join(" ").toLowerCase();
  // A whole-word match: a substring match sent "mal = المال" for "normalise" and "small" (SCI301 3.2, 12 December 2026),
  // and the model then wrote «كعب» and «مال» for square and root.
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const glossary = glossaryPairs(code).filter(([en]) => new RegExp(`(?<![a-z'])${esc(en.toLowerCase())}(?![a-z])`).test(english)).map(([en, ar]) => `${en} = ${ar}`);
  const title = /^title: "?(.*?)"?$/m.exec(raw)?.[1] || l.id;
  const head = `Course ${code}: ${spec?.title?.en || ""}. Lesson: ${title}.${glossary.length ? `\nGlossary: ${glossary.join("; ")}` : ""}`;
  const tr = await translateAll(items, head, host);
  const missing = tr.filter((x) => x === null).length;
  if (missing) throw new Error(`${missing} of ${items.length} stretches did not come back right: ${items.filter((_, i) => tr[i] === null).map((x) => JSON.stringify(x.s.slice(0, 80))).join(" | ")}`);
  const finish = () => finishLesson(raw, tr.map(toRuns), { lang: LANG, code, file: rel(l.file), sha: sha256(raw), engine: ENGINE, run: RUN });
  let result;
  for (let attempt = 0; !result; attempt++) {
    try { result = finish(); } catch (e) {
      // An exercise whose answers or choices no longer agree: translate that exercise's stretches again, together.
      const ids = [...new Set([...e.message.matchAll(/(?:exercise|cloze|classify|label) (q\d+)/g)].map((m) => m[1]))];
      if (attempt >= 2 || !ids.length) throw e;
      const bare = (s) => s.replace(/[{}*]/g, "");
      for (const id of ids) {
        const block = [...raw.matchAll(/```exercise\n([\s\S]*?)```/g)].map((m) => m[1]).find((b) => new RegExp(`^id: ${id}$`, "m").test(b));
        if (!block) throw e;
        const idx = items.map((x, i) => i).filter((i) => bare(block).includes(bare(items[i].s)));
        const note = `${head}\nThese stretches belong to one exercise. A first translation failed this check: ${e.message.slice(0, 200)}. Every answer in a sentence between {{ }} must be worded exactly as its choice in the list of choices, the same answer must be worded the same each time, and different English choices must get different Arabic wording.`;
        const res = await translateBatch(idx.map((i) => items[i]), note, host);
        idx.forEach((i, j) => { if (res[j] !== null) tr[i] = res[j]; });
      }
    }
  }
  const { md, notes } = result;
  const hits = scanBlocked({ [`${code}/${l.id}`]: md });
  if (hits[`${code}/${l.id}`]) throw new Error("names a blocked organisation: " + hits[`${code}/${l.id}`].join("; "));
  fs.writeFileSync(translationOf(l.file, LANG), md);
  return { notes, n: items.length };
}

// ---------- main ----------
const cur = loadCurriculum({ withLessons: true });
const codes = args.codes ? String(args.codes).split(",") : null;
const only = args.lessons ? new Set(String(args.lessons).split(",")) : null;
const todo = [];
for (const c of cur.courses.values()) {
  if (codes && !codes.includes(c.code)) continue;
  for (const l of c.lessons) {
    if (!l.written) continue;
    if (only && !only.has(`${c.code}/${l.id}`)) continue;
    const t = translationOf(l.file, LANG);
    if (args.existing && !fs.existsSync(t)) continue;
    if (args.resume && fs.existsSync(t)) {
      const s = read(t);
      if (s.includes(`engine: "${ENGINE}"`) && s.includes(`source_sha256: ${sha256(read(l.file))}`)) continue;
    }
    todo.push([c, l]);
  }
}
console.log(`${todo.length} lessons to translate with ${MODEL}`);
if (args.dry) { for (const [c, l] of todo) console.log(`${c.code}/${l.id}`); process.exit(0); }
fs.mkdirSync(WORK, { recursive: true });
const log = path.join(WORK, `local-${LANG}.jsonl`), failed = path.join(WORK, `failed-local-${LANG}.txt`);
let ok = 0, bad = 0, next = 0;
const t0 = Date.now();
// --workers n: n lessons at once, the workers spread over --hosts (one Ollama server, or one per port).
async function worker(w) {
  const host = HOSTS[w % HOSTS.length];
  while (next < todo.length) {
    const k = next++, [c, l] = todo[k];
    const key = `${c.code}/${l.id}`, t = Date.now();
    try {
      const r = await lesson(c.code, l, c.spec, host);
      ok++;
      fs.appendFileSync(log, JSON.stringify({ key, ok: true, s: Math.round((Date.now() - t) / 1000), stretches: r.n, host, notes: r.notes, at: new Date().toISOString() }) + "\n");
      console.log(`[${k + 1}/${todo.length}] ${key} ok (${Math.round((Date.now() - t) / 1000)}s)${r.notes.length ? " " + r.notes.join("; ") : ""}`);
    } catch (e) {
      bad++;
      fs.appendFileSync(log, JSON.stringify({ key, ok: false, s: Math.round((Date.now() - t) / 1000), host, error: e.message, at: new Date().toISOString() }) + "\n");
      fs.appendFileSync(failed, `${key}\t${e.message}\n`);
      console.log(`[${k + 1}/${todo.length}] ${key} FAILED: ${e.message.slice(0, 400)}`);
    }
  }
}
await Promise.all(Array.from({ length: WORKERS }, (_, w) => worker(w)));
console.log(`done: ${ok} ok, ${bad} failed, ${Math.round((Date.now() - t0) / 60000)} min`);
