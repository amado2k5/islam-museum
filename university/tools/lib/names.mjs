// The names a visitor reads on the navigation pages (years, strands, specializations, domains, labs, course
// titles and their one-line descriptions) in the interface languages other than English.
//
// The curriculum files carry English, and Arabic for most titles. Everything else lives in
// curriculum/names/<lang>.yaml as one flat map, key -> text, so a translator sees one file and a reviewer can
// read it top to bottom. The loader lays these texts over the curriculum; a key that is missing falls back to
// English on the page, and a language already present in a curriculum file is never overwritten.
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { forbidden, typedQuran } from "./lesson.mjs";

export const NAME_LANGS = ["ar", "ur", "fr", "es", "tr", "id"];
const RTL = new Set(["ar", "ur"]);
const dirOf = (uni) => path.join(uni, "curriculum", "names");

/** Every translatable name as [key, the object holding its languages]. The order is the order of the files. */
export function nameEntries({ programme, tracks, fiqhStrands, domains, labs, courses }) {
  const out = [];
  const add = (key, o) => { if (o && typeof o === "object" && typeof o.en === "string" && o.en.trim()) out.push([key, o]); };
  add("programme.title", programme.title);
  add("programme.disclaimer", programme.disclaimer);
  for (const s of programme.strands) add(`strand.${s.id}.title`, s.title);
  for (const y of programme.years) for (const f of ["title", "milestone", "can_do"]) add(`year.${y.n}.${f}`, y[f]);
  for (const s of programme.semesters) add(`semester.${s.n}.title`, s.title);
  for (const b of programme.bridge || []) add(`bridge.${b.code}.title`, b.title);
  for (const t of tracks) for (const f of ["title", "becomes", "culminating", "boundary"]) add(`track.${t.id}.${f}`, t[f]);
  for (const f of fiqhStrands || []) add(`fiqh_strand.${f.id}.title`, f.title);
  for (const d of domains) for (const f of ["title", "scope"]) add(`domain.${d.id}.${f}`, d[f]);
  for (const l of labs || []) for (const f of ["title", "summary", "limits"]) add(`lab.${l.id}.${f}`, l[f]);
  for (const c of courses.values()) { if (!c.hasSpec) continue; add(`course.${c.code}.title`, c.title); add(`course.${c.code}.short`, c.short); }
  return out;
}

/** The names files that exist, as { lang: { key: text } }. A file that does not parse is reported, not hidden. */
export function loadNames(uni) {
  const out = {}, broken = [];
  for (const lang of NAME_LANGS) {
    const f = path.join(dirOf(uni), `${lang}.yaml`);
    if (!fs.existsSync(f)) continue;
    try { out[lang] = parse(fs.readFileSync(f, "utf8")) || {}; } catch (e) { broken.push(`${lang}.yaml does not parse: ${String(e.message).split("\n")[0]}`); }
  }
  return { names: out, broken };
}

/** Lay the names over the curriculum. Returns the entries so a caller can report on them. */
export function applyNames(cur, names) {
  const entries = nameEntries(cur);
  for (const [lang, map] of Object.entries(names)) for (const [key, o] of entries) {
    const v = map[key];
    if (typeof v === "string" && v.trim() && !o[lang]) o[lang] = v.trim();
  }
  return entries;
}

/** A parenthesis around Arabic script must be isolated (U+2066 before it, U+2069 after it) or it is mirrored. */
function bareArabicParen(s) {
  for (const m of s.matchAll(/\(([^()]*)\)/g)) {
    if (!/[؀-ۿݐ-ݿ]/.test(m[1])) continue;
    if (s[m.index - 1] !== "⁦" || s[m.index + m[0].length] !== "⁩") return true;
  }
  return false;
}

/** What is wrong with the names files, and how much of each language is there. Run after applyNames. */
export function checkNames(cur, names) {
  const entries = nameEntries(cur), keys = new Set(entries.map(([k]) => k));
  const errors = [], counts = {};
  for (const lang of NAME_LANGS) {
    const map = names[lang] || {};
    for (const [k, v] of Object.entries(map)) {
      const at = `names/${lang}.yaml ${k}`;
      if (!keys.has(k)) { errors.push(`${at}: no such name in the curriculum`); continue; }
      if (typeof v !== "string" || !v.trim()) { errors.push(`${at}: must be a line of text`); continue; }
      for (const p of forbidden(v)) errors.push(`${at}: ${p}`);
      if (typedQuran(v)) errors.push(`${at}: contains Qur'an text; names never quote it`);
      if (/[—–]/.test(v)) errors.push(`${at}: no em or en dashes`);
      if (/https?:\/\//.test(v)) errors.push(`${at}: no links in names`);
      if (RTL.has(lang) && bareArabicParen(v)) errors.push(`${at}: a parenthesis around Arabic script must be wrapped in U+2066 and U+2069, or avoided`);
      // The programme is never called a university; the word may appear only where the English text has it.
      if (/universit|جامع[ةه]|یونیورسٹی|üniversite/i.test(v) && !/universit/i.test(entries.find(([key]) => key === k)[1].en)) errors.push(`${at}: the English text does not say "university"; do not add the word`);
    }
    counts[lang] = { have: entries.filter(([, o]) => typeof o[lang] === "string" && o[lang].trim()).length, of: entries.length };
  }
  return { errors, counts, total: entries.length };
}
