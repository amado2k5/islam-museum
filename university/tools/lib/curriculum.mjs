// Loads the whole curriculum (programme, tracks, domains, course specifications, lessons) into one model
// that the checker, the coverage report and the site build all read.
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { UNI, parseLesson, checkLesson, lessonFiles } from "./lesson.mjs";
import { loadNames, applyNames } from "./names.mjs";

const CUR = path.join(UNI, "curriculum");
const readYaml = (f) => parse(fs.readFileSync(f, "utf8"));
export const pad2 = (n) => String(n).padStart(2, "0");
const ELECTIVE_SEMESTER = { 1: 8, 2: 9, 3: 9, 4: 10 };

export function loadCurriculum({ withLessons = true } = {}) {
  const programme = readYaml(path.join(CUR, "programme.yaml"));
  const tracksDoc = readYaml(path.join(CUR, "tracks.yaml"));
  const domains = readYaml(path.join(CUR, "domains.yaml")).domains;
  const semYear = new Map(programme.semesters.map((s) => [s.n, s.year]));
  const strandOf = new Map(programme.slots.map((s) => [s.code, s.strand]));
  const tracks = tracksDoc.tracks;
  const electiveOf = new Map();
  for (const t of tracks) t.courses.forEach((c, i) => electiveOf.set(c, { track: t.id, index: i + 1 }));

  // Every unit the programme names: 56 core and capstone slots, 4 elective slots, 40 track courses, 6 bridge units.
  const units = [];
  for (const s of programme.slots) {
    if (s.kind === "elective") continue;
    units.push({ code: s.code, kind: s.kind, semester: s.semester, year: semYear.get(s.semester), strand: s.strand, requires: s.requires || [], concurrent: s.concurrent || [] });
  }
  for (const t of tracks) t.courses.forEach((c, i) => units.push({ code: c, kind: "elective", track: t.id, elective_index: i + 1, semester: ELECTIVE_SEMESTER[i + 1], year: semYear.get(ELECTIVE_SEMESTER[i + 1]), strand: "specialization", requires: [], concurrent: [] }));
  for (const b of programme.bridge || []) units.push({ code: b.code, kind: "bridge", semester: 0, year: 0, strand: "bridge", requires: [], concurrent: [], hours: b.hours, bridgeTitle: b.title });

  const courses = new Map();
  for (const u of units) {
    const file = path.join(CUR, "courses", u.code, "course.yaml");
    let spec = null;
    if (fs.existsSync(file)) { try { spec = readYaml(file); } catch { spec = null; } }
    const c = { ...u, spec, hasSpec: !!spec, hours: spec?.hours ?? u.hours ?? 80 };
    c.trLangs = spec ? applySpecTr(spec, u.code) : [];
    if (spec) {
      c.title = spec.title; c.short = spec.short; c.domain = spec.domain;
      if (u.kind === "elective") c.requires = spec.requires || [];
      c.lessons = [];
      for (const m of spec.modules || []) for (const l of m.lessons || []) c.lessons.push({ id: `${pad2(m.n)}-${pad2(l.n)}`, module: m.n, n: l.n, title: l.title, kind: l.kind, minutes: l.minutes, objectives: l.objectives || [], objectivesTr: l.objectives_tr || {}, written: false });
    } else {
      c.title = { en: u.bridgeTitle?.en || u.code, ar: u.bridgeTitle?.ar || u.code }; c.short = { en: "", ar: "" }; c.lessons = [];
    }
    courses.set(u.code, c);
  }

  if (withLessons) {
    for (const c of courses.values()) {
      if (!c.spec) continue;
      const byId = new Map(c.lessons.map((l) => [l.id, l]));
      for (const f of lessonFiles(c.code)) {
        const l = byId.get(f.name.slice(0, 5));
        if (!l) continue;
        const parsed = parseLesson(fs.readFileSync(f.file, "utf8"));
        const res = checkLesson(parsed, c.spec, f.name);
        l.file = f.file; l.parsed = parsed; l.problems = res.errors; l.stats = res.stats;
        l.written = res.errors.length === 0;
        // A translation of the lesson sits beside it as <id>.<lang>.md; the page in that language shows it instead of the English.
        l.tr = {};
        for (const tl of ["ar", "ur", "fr", "es", "tr", "id"]) { const tf = f.file.replace(/\.en\.md$/, `.${tl}.md`); if (fs.existsSync(tf)) l.tr[tl] = parseLesson(fs.readFileSync(tf, "utf8")); }
      }
    }
  }

  // The graph: who needs whom.
  const unlocks = new Map([...courses.keys()].map((k) => [k, []]));
  for (const c of courses.values()) for (const r of c.requires) if (unlocks.has(r)) unlocks.get(r).push(c.code);
  const closure = (start, next) => { const seen = new Set(); const todo = [...next(start)]; while (todo.length) { const k = todo.pop(); if (seen.has(k) || !courses.has(k)) continue; seen.add(k); todo.push(...next(k)); } return [...seen]; };
  for (const c of courses.values()) {
    c.unlocks = unlocks.get(c.code) || [];
    c.ancestors = closure(c.code, (k) => courses.get(k)?.requires || []);
    c.descendants = closure(c.code, (k) => unlocks.get(k) || []);
    c.foundationOf = tracks.filter((t) => [...(t.foundation || []), ...(t.alongside || [])].includes(c.code)).map((t) => t.id);
    c.usefulFor = tracks.filter((t) => (t.also_useful || []).includes(c.code)).map((t) => t.id);
  }
  const slots = programme.slots.map((s) => ({ ...s, year: semYear.get(s.semester) }));
  const labs = readYaml(path.join(CUR, "labs.yaml")).labs;
  const cur = { programme, tracks, trackSlots: tracksDoc.slots, fiqhStrands: tracksDoc.fiqh_strands, domains, labs, courses, slots, semYear, strandOf };
  // Names in the other interface languages are laid over the curriculum; a missing one falls back to English.
  const { names, broken } = loadNames(UNI);
  applyNames(cur, names);
  cur.names = names; cur.namesBroken = broken;
  return cur;
}

/** Honest numbers: what is specified, what is written, what is still missing. */
export function coverage(cur) {
  const rows = [];
  for (const c of cur.courses.values()) {
    const written = c.lessons.filter((l) => l.written).length;
    const failing = c.lessons.filter((l) => l.file && !l.written).length;
    const words = c.lessons.reduce((s, l) => s + (l.written ? l.stats.words : 0), 0);
    const minutes = c.lessons.reduce((s, l) => s + (l.written ? l.minutes : 0), 0);
    rows.push({ code: c.code, kind: c.kind, year: c.year, semester: c.semester, hasSpec: c.hasSpec, lessons: c.lessons.length, written, failing, words, minutes, totalMinutes: c.lessons.reduce((s, l) => s + l.minutes, 0) });
  }
  const sum = (f) => rows.reduce((s, r) => s + f(r), 0);
  return { rows, courses: rows.length, specified: sum((r) => (r.hasSpec ? 1 : 0)), lessons: sum((r) => r.lessons), written: sum((r) => r.written), failing: sum((r) => r.failing), words: sum((r) => r.words) };
}

/**
 * The long texts of a course in another language (curriculum/courses/<CODE>/i18n/<lang>.yaml, written by
 * tools/translate-word.mjs) laid over its specification. A language already in course.yaml is never overwritten.
 * Returns the languages that have a file.
 */
export function applySpecTr(spec, code) {
  const langs = [];
  const dir = path.join(CUR, "courses", code, "i18n");
  if (!fs.existsSync(dir)) return langs;
  for (const f of fs.readdirSync(dir)) {
    const m = /^([a-z]{2})\.yaml$/.exec(f); if (!m) continue;
    const lang = m[1];
    let map; try { map = readYaml(path.join(dir, f)) || {}; } catch { continue; }
    langs.push(lang);
    const put = (o, v) => { if (o && typeof o === "object" && typeof v === "string" && !o[lang]) o[lang] = v; };
    for (const [k, v] of Object.entries(map)) {
      const p = k.split(".");
      if (["description", "why", "scope_notes", "title", "short"].includes(k)) put(spec[k], v);
      else if (p[0] === "lesson" && p[2] === "title") {
        const [mn, ln] = p[1].split("-").map(Number);
        put((spec.modules || []).find((x) => x.n === mn)?.lessons?.find((x) => x.n === ln)?.title, v);
      }
      else if (p[0] === "outcome") put((spec.outcomes || []).find((x) => x.id === p.slice(1).join("."))?.text, v);
      else if (p[0] === "module") put((spec.modules || []).find((x) => String(x.n) === p[1])?.[p[2]], v);
      else if (p[0] === "lesson" && p[2] === "objective") {
        const [mn, ln] = p[1].split("-").map(Number);
        const l = (spec.modules || []).find((x) => x.n === mn)?.lessons?.find((x) => x.n === ln);
        if (l) { l.objectives_tr ??= {}; (l.objectives_tr[lang] ??= [...(l.objectives || [])])[Number(p[3])] = v; }
      } else if (p[0] === "reading") put((spec.readings || []).find((x) => x.id === p[1])?.note, v);
      else if (p[0] === "term") put((spec.terms || []).find((x) => String(x.term) === p.slice(1, -1).join("."))?.gloss, v);
      else if (k === "assessment.formative") put(spec.assessment?.formative, v);
      else if (k === "assessment.authentic.title") put(spec.assessment?.authentic?.title, v);
      else if (k === "assessment.authentic.brief") put(spec.assessment?.authentic?.brief, v);
      else if (k === "assessment.final.description") put(spec.assessment?.final?.description, v);
      else if (p[0] === "rubric") {
        const r = spec.assessment?.authentic?.rubric?.[Number(p[1])]; if (!r) continue;
        r.tr ??= {}; r.tr[lang] ??= { levels: [...(r.levels || [])] };
        if (p[2] === "criterion") r.tr[lang].criterion = v; else r.tr[lang].levels[Number(p[3])] = v;
      }
    }
  }
  return langs;
}
