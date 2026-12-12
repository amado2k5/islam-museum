#!/usr/bin/env node
// Checks course specifications (curriculum/courses/<CODE>/course.yaml) against the contract in
// docs/authoring/course-spec.md. Usage:
//   node tools/check-course.mjs            every course that has a file
//   node tools/check-course.mjs ARB101 ... only these
// Exit code 1 if any course has an error. Warnings do not fail.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { checkReview, checkCourseRelease } from "./lib/release.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CUR = path.join(ROOT, "curriculum");
const readYaml = (f) => parse(fs.readFileSync(f, "utf8"));

export const BLOOM = ["remember", "understand", "apply", "analyze", "evaluate", "create"];
export const LESSON_KINDS = ["lesson", "reading", "workshop", "lab", "seminar", "review", "project"];
const READING_KINDS = ["primary", "secondary", "reference"];
const ACCESS = ["onsite", "open", "public-domain", "library", "purchase"];
const ELECTIVE_SEMESTER = { 1: 8, 2: 9, 3: 9, 4: 10 };

const words = (s) => (typeof s === "string" ? s.trim().split(/\s+/).filter(Boolean).length : 0);
const isStr = (s) => typeof s === "string" && s.trim().length > 0;
const hasArabic = (s) => /[؀-ۿ]/.test(s);

/** Things no authored file may contain (repository rules). Returns a list of problems found in the raw text. */
export function forbidden(raw) {
  const out = [];
  if (/[ﷺﷻﷰ-ﷹ]/.test(raw)) out.push("contains a typed honorific ligature (never type honorifics; the renderer adds them)");
  if (/\((?:pbuh|saw|saws|swt|ra|as)\)|\bpbuh\b|peace be upon him|sallallahu|صلى الله عليه وسلم|رضي الله عن|عليه السلام/i.test(raw)) out.push("contains a typed honorific phrase (never type honorifics)");
  // The Tanzil Uthmani text uses alef wasla and the Qur'anic annotation signs; authored text never does.
  if (/[ٱۖ-ۭ]/.test(raw)) out.push("contains Qur'anic orthography (alef wasla or annotation signs): the Qur'an is never typed, cite it as quran:SURA:AYA");
  if (/—/.test(raw)) out.push("contains an em dash: use a comma, a colon or parentheses");
  { const m = /(?<![\u2066\]])\([^()\n]*[\u0600-\u06FF][^()\n]*\)(?!\u2069)/.exec(raw); if (m) out.push(`a parenthetical with Arabic script must be wrapped in U+2066 ... U+2069 so it does not draw the wrong way round: ${m[0].slice(0, 50)}`); }
  return out;
}

export function loadSpine() {
  const programme = readYaml(path.join(CUR, "programme.yaml"));
  const tracks = readYaml(path.join(CUR, "tracks.yaml"));
  const domains = readYaml(path.join(CUR, "domains.yaml")).domains.map((d) => d.id);
  const slots = new Map(programme.slots.map((s) => [s.code, s]));
  const semYear = new Map(programme.semesters.map((s) => [s.n, s.year]));
  const electives = new Map();
  for (const t of tracks.tracks) t.courses.forEach((c, i) => electives.set(c, { track: t.id, index: i + 1, prefix: t.prefix, foundation: t.foundation }));
  const bridge = new Map((programme.bridge || []).map((b) => [b.code, b]));
  const known = new Set([...slots.keys(), ...electives.keys(), ...bridge.keys()]);
  return { programme, tracks, domains, slots, semYear, electives, bridge, known };
}

export function checkCourse(code, spine = loadSpine()) {
  const errors = [];
  const warnings = [];
  const E = (m) => errors.push(m);
  const W = (m) => warnings.push(m);
  const file = path.join(CUR, "courses", code, "course.yaml");
  if (!fs.existsSync(file)) return { code, errors: [`no file ${path.relative(ROOT, file)}`], warnings, stats: null };
  const raw = fs.readFileSync(file, "utf8");
  let c;
  try { c = parse(raw); } catch (e) { return { code, errors: [`YAML does not parse: ${e.message.split("\n")[0]}`], warnings, stats: null }; }
  for (const p of forbidden(raw)) E(p);
  const walk = (v, key) => {
    if (typeof v === "string") { if (key === "ar" && /[()]/.test(v) && !/[⁦-⁩]/.test(v)) E(`an Arabic string uses plain parentheses, which draw the wrong way round (reword without them): ${v.slice(0, 60)}`); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(c, "");
  if (c.id !== code) E(`id is "${c.id}", the folder is "${code}"`);

  const slot = spine.slots.get(code);
  const elective = spine.electives.get(code);
  const bridge = spine.bridge.get(code);
  if (!slot && !elective && !bridge) E(`"${code}" is not a slot of programme.yaml, a course of tracks.yaml or a bridge unit`);
  if (slot && slot.kind === "elective") E(`${code} is an elective slot, filled by a track's course; it has no specification of its own`);

  const targetHours = bridge ? bridge.hours : 80;
  const bi = (o, name, { ar = true } = {}) => {
    if (!o || !isStr(o.en)) E(`${name}.en is missing`);
    if (ar && (!o || !isStr(o.ar))) E(`${name}.ar is missing`);
    else if (ar && o && !hasArabic(o.ar)) E(`${name}.ar is not Arabic`);
  };
  bi(c.title, "title");
  bi(c.short, "short");
  if (!spine.domains.includes(c.domain)) E(`domain "${c.domain}" is not one of the twenty domains`);
  for (const d of c.domains || []) if (!spine.domains.includes(d)) E(`domains: "${d}" is not a domain`);
  if (c.hours !== targetHours) E(`hours must be ${targetHours}`);

  if (slot) {
    if (c.kind !== slot.kind) E(`kind must be "${slot.kind}" (programme.yaml)`);
    if (c.semester !== slot.semester) E(`semester must be ${slot.semester} (programme.yaml)`);
    if (c.year !== spine.semYear.get(slot.semester)) E(`year must be ${spine.semYear.get(slot.semester)}`);
    const same = (a, b) => JSON.stringify([...(a || [])].sort()) === JSON.stringify([...(b || [])].sort());
    if (!same(c.requires, slot.requires)) E(`requires must be [${slot.requires.join(", ")}] (programme.yaml)`);
    if (!same(c.concurrent, slot.concurrent)) E(`concurrent must be [${slot.concurrent.join(", ")}] (programme.yaml)`);
  } else if (elective) {
    if (c.kind !== "elective") E(`kind must be "elective"`);
    if (c.track !== elective.track) E(`track must be "${elective.track}"`);
    if (c.elective_index !== elective.index) E(`elective_index must be ${elective.index}`);
    if (c.semester !== ELECTIVE_SEMESTER[elective.index]) E(`semester must be ${ELECTIVE_SEMESTER[elective.index]}`);
    if (c.year !== spine.semYear.get(ELECTIVE_SEMESTER[elective.index])) E(`year must be ${spine.semYear.get(ELECTIVE_SEMESTER[elective.index])}`);
    if (!Array.isArray(c.requires) || c.requires.length === 0) E("an elective must list its prerequisites in requires (core courses, and the earlier electives of its track where needed)");
    for (const r of c.requires || []) {
      if (!spine.known.has(r)) E(`requires: "${r}" is not a known course`);
      if (spine.slots.get(r)?.kind === "elective") E(`requires: name the track's own course, not the slot "${r}"`);
      const other = spine.electives.get(r);
      if (other && (other.track !== elective.track || other.index >= elective.index)) E(`requires: "${r}" is not an earlier course of the same track`);
    }
  } else if (bridge) {
    if (c.kind !== "bridge") E(`kind must be "bridge"`);
  }
  for (const r of c.concurrent || []) if (!spine.known.has(r)) E(`concurrent: "${r}" is not a known course`);

  if (words(c.description?.en) < 90 || words(c.description?.en) > 230) E(`description.en must be 90 to 230 words (has ${words(c.description?.en)})`);
  if (words(c.why?.en) < 25) E("why.en must say in at least 25 words what this course builds toward");
  if (words(c.scope_notes?.en) < 15) E("scope_notes.en must state the boundaries of the course (at least 15 words)");

  // Outcomes
  const outs = Array.isArray(c.outcomes) ? c.outcomes : [];
  const [minO, maxO] = bridge ? [3, 8] : [6, 10];
  if (outs.length < minO || outs.length > maxO) E(`outcomes: ${minO} to ${maxO} are required (has ${outs.length})`);
  const outIds = new Set();
  outs.forEach((o, i) => {
    if (o.id !== `${code}.O${i + 1}`) E(`outcomes[${i}].id must be ${code}.O${i + 1}`);
    outIds.add(o.id);
    if (!BLOOM.includes(o.level)) E(`${o.id}: level must be one of ${BLOOM.join(", ")}`);
    if (words(o.text?.en) < 8) E(`${o.id}: text.en must be a full measurable statement`);
  });
  if (!bridge) {
    if (new Set(outs.map((o) => o.level)).size < 3) E("outcomes must span at least three levels of demand");
    if (!outs.some((o) => ["analyze", "evaluate", "create"].includes(o.level))) E("at least one outcome must be at analyze, evaluate or create");
  }

  // Modules
  const mods = Array.isArray(c.modules) ? c.modules : [];
  const [minM, maxM] = bridge ? [3, 8] : [10, 14];
  if (mods.length < minM || mods.length > maxM) E(`modules: ${minM} to ${maxM} are required (has ${mods.length})`);
  let minutes = 0;
  let lessons = 0;
  const used = new Set();
  let primary = 0;
  mods.forEach((m, i) => {
    const at = `module ${i + 1}`;
    if (m.n !== i + 1) E(`${at}: n must be ${i + 1}`);
    bi(m.title, `${at} title`);
    const sw = words(m.summary?.en);
    if (sw < 30 || sw > 130) E(`${at}: summary.en must be 30 to 130 words (has ${sw})`);
    if (!Array.isArray(m.outcomes) || m.outcomes.length === 0) E(`${at}: outcomes must name at least one outcome id`);
    for (const o of m.outcomes || []) { if (!outIds.has(o)) E(`${at}: outcome "${o}" is not defined`); used.add(o); }
    if (words(m.practice?.en) < 15) E(`${at}: practice.en must describe the practice set (at least 15 words)`);
    if (!(m.practice_minutes >= 30 && m.practice_minutes <= 300)) E(`${at}: practice_minutes must be 30 to 300`);
    minutes += m.practice_minutes || 0;
    if (m.primary_source) { if (words(m.primary_source.en) < 12) E(`${at}: primary_source.en must name the text and what the learner does with it`); else primary++; }
    const ls = Array.isArray(m.lessons) ? m.lessons : [];
    if (ls.length < 3 || ls.length > 6) E(`${at}: 3 to 6 lessons are required (has ${ls.length})`);
    ls.forEach((l, j) => {
      const la = `${at} lesson ${j + 1}`;
      if (l.n !== j + 1) E(`${la}: n must be ${j + 1}`);
      bi(l.title, `${la} title`);
      if (!LESSON_KINDS.includes(l.kind)) E(`${la}: kind must be one of ${LESSON_KINDS.join(", ")}`);
      if (!(l.minutes >= 30 && l.minutes <= 180)) E(`${la}: minutes must be 30 to 180`);
      minutes += l.minutes || 0;
      const ob = Array.isArray(l.objectives) ? l.objectives : [];
      if (ob.length < 2 || ob.length > 4) E(`${la}: 2 to 4 objectives are required (has ${ob.length})`);
      ob.forEach((o, k) => { if (words(o) < 4) E(`${la}: objective ${k + 1} is too short to be measurable`); });
      lessons++;
    });
  });
  for (const o of outIds) if (!used.has(o)) E(`outcome ${o} is taught by no module`);
  if (!bridge && primary === 0 && !isStr(c.primary_source_not_applicable)) E("no module has a primary_source exercise (add one, or give primary_source_not_applicable with the reason)");

  // Readings
  const rs = Array.isArray(c.readings) ? c.readings : [];
  const [minR, maxR] = bridge ? [3, 12] : [8, 22];
  if (rs.length < minR || rs.length > maxR) E(`readings: ${minR} to ${maxR} are required (has ${rs.length})`);
  const rids = new Set();
  rs.forEach((r, i) => {
    const at = `readings[${i}]`;
    if (!isStr(r.id) || rids.has(r.id)) E(`${at}: id is missing or repeated`);
    rids.add(r.id);
    if (!READING_KINDS.includes(r.kind)) E(`${at}: kind must be one of ${READING_KINDS.join(", ")}`);
    if (!ACCESS.includes(r.access)) E(`${at}: access must be one of ${ACCESS.join(", ")}`);
    if (words(r.cite) < 4) E(`${at}: cite must be a full citation`);
    if (words(r.note?.en) < 6) E(`${at}: note.en must say what the reading is for`);
    if (r.url !== undefined && !/^https:\/\/[^\s]+$/.test(r.url)) E(`${at}: url must be an https address (leave it out unless you are certain of it)`);
  });
  if (!bridge && rs.filter((r) => r.kind === "primary").length < 2 && !isStr(c.primary_source_not_applicable)) E("at least two primary readings are required");

  // Terms
  const ts = Array.isArray(c.terms) ? c.terms : [];
  const [minT, maxT] = bridge ? [6, 40] : [15, 40];
  if (ts.length < minT || ts.length > maxT) E(`terms: ${minT} to ${maxT} are required (has ${ts.length})`);
  ts.forEach((t, i) => {
    if (!isStr(t.term)) E(`terms[${i}]: term is missing`);
    if (words(t.gloss?.en) < 4) E(`terms[${i}] (${t.term}): gloss.en is too short`);
    if (t.ar !== undefined && !hasArabic(String(t.ar))) E(`terms[${i}] (${t.term}): ar is not Arabic`);
  });

  // Assessment
  const a = c.assessment || {};
  if (words(a.formative?.en) < 20) E("assessment.formative.en is missing or too short");
  const au = a.authentic || {};
  if (!isStr(au.title?.en)) E("assessment.authentic.title.en is missing");
  if (words(au.brief?.en) < 60) E(`assessment.authentic.brief.en must be at least 60 words (has ${words(au.brief?.en)})`);
  if (!(au.minutes >= 60 && au.minutes <= 1200)) E("assessment.authentic.minutes must be 60 to 1200");
  const rub = Array.isArray(au.rubric) ? au.rubric : [];
  if (rub.length < 3) E("assessment.authentic.rubric needs at least three criteria");
  rub.forEach((r, i) => { if (!isStr(r.criterion) || !Array.isArray(r.levels) || r.levels.length !== 4) E(`rubric[${i}]: a criterion and exactly four level descriptors are required`); });
  const fin = a.final || {};
  if (words(fin.description?.en) < 20) E("assessment.final.description.en is missing or too short");
  if (!(fin.minutes >= 30 && fin.minutes <= 600)) E("assessment.final.minutes must be 30 to 600");
  const bp = Array.isArray(fin.blueprint) ? fin.blueprint : [];
  const covered = new Set(bp.map((b) => b.outcome));
  for (const o of outIds) if (!covered.has(o)) E(`assessment.final.blueprint does not cover ${o}`);
  for (const b of bp) { if (!outIds.has(b.outcome)) E(`blueprint: "${b.outcome}" is not an outcome`); if (!BLOOM.includes(b.demand)) E(`blueprint ${b.outcome}: demand must be a level of demand`); }
  const weight = bp.reduce((s, b) => s + (Number(b.weight) || 0), 0);
  if (bp.length && weight !== 100) E(`assessment.final.blueprint weights must sum to 100 (sum is ${weight})`);
  minutes += (au.minutes || 0) + (fin.minutes || 0);

  // Workload: the parts must add up to the notional hours exactly. A learner's plan and every total on the site
  // are summed from these figures, so a small slack here becomes a visible mismatch there.
  const target = targetHours * 60;
  if (minutes !== target) E(`workload does not add up: lessons + practice + assignment + final = ${minutes} minutes; the course is ${target} (${targetHours} h)`);

  // draft, or released after the AI review with no human review (tools/lib/release.mjs, docs/authoring/ai-review.md).
  checkReview(c.review, E, { code });
  for (const m of checkCourseRelease(code, c.review, path.join(CUR, "courses", code, "lessons"))) E(m);
  if (!Array.isArray(c.labs)) W("labs is missing (use [] when the course uses none)");

  return { code, errors, warnings, stats: { modules: mods.length, lessons, minutes, readings: rs.length, terms: ts.length } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const spine = loadSpine();
  const dir = path.join(CUR, "courses");
  const asked = process.argv.slice(2);
  const codes = asked.length ? asked : (fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, "course.yaml"))).sort() : []);
  let bad = 0;
  for (const code of codes) {
    const r = checkCourse(code, spine);
    if (r.errors.length) {
      bad++;
      console.log(`FAIL ${code}`);
      for (const e of r.errors) console.log(`   - ${e}`);
    } else {
      console.log(`ok   ${code}  ${r.stats.modules} modules, ${r.stats.lessons} lessons, ${(r.stats.minutes / 60).toFixed(1)} h, ${r.stats.readings} readings, ${r.stats.terms} terms`);
    }
    for (const w of r.warnings) console.log(`   ~ ${w}`);
  }
  console.log(`${codes.length - bad} of ${codes.length} course specifications pass.`);
  process.exit(bad ? 1 : 0);
}
