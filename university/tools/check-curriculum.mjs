#!/usr/bin/env node
// Checks the programme as a whole: the sixty places, the order of prerequisites, the specializations,
// the labs that courses name, and every course specification and lesson on disk.
//   node tools/check-curriculum.mjs            report; missing specifications and lessons are listed, not errors
//   node tools/check-curriculum.mjs --strict   every unit must have a specification that passes
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { UNI } from "./lib/lesson.mjs";
import { loadCurriculum, coverage } from "./lib/curriculum.mjs";
import { checkCourse, loadSpine } from "./check-course.mjs";
import { checkNames, NAME_LANGS } from "./lib/names.mjs";

const strict = process.argv.includes("--strict");
const cur = loadCurriculum();
const errors = [], notes = [];
const err = (m) => errors.push(m);

// 1. The sixty places.
const slots = cur.slots;
if (slots.length !== 60) err(`programme.yaml has ${slots.length} places, not 60`);
for (let s = 1; s <= 10; s++) { const n = slots.filter((x) => x.semester === s).length; if (n !== 6) err(`semester ${s} has ${n} places, not 6`); }
const codes = new Set(slots.map((s) => s.code));
if (codes.size !== slots.length) err("a course code is used for two places");
const strands = new Set(cur.programme.strands.map((s) => s.id));
for (const s of slots) if (!strands.has(s.strand)) err(`${s.code}: unknown strand ${s.strand}`);
const electiveSlots = slots.filter((s) => s.kind === "elective");
if (electiveSlots.length !== 4) err(`there are ${electiveSlots.length} elective places, not 4`);

// 2. Prerequisites: they exist, they come earlier, and nothing runs in a circle.
const sem = new Map(slots.map((s) => [s.code, s.semester]));
for (const s of slots) {
  for (const r of s.requires || []) { if (!sem.has(r)) err(`${s.code} requires ${r}, which has no place`); else if (sem.get(r) >= s.semester) err(`${s.code} (semester ${s.semester}) requires ${r} (semester ${sem.get(r)}), which is not earlier`); }
  for (const r of s.concurrent || []) { if (!sem.has(r)) err(`${s.code} is taken with ${r}, which has no place`); else if (sem.get(r) > s.semester) err(`${s.code} is taken with ${r}, which comes later`); }
}
for (const c of cur.courses.values()) if (c.ancestors.includes(c.code)) err(`${c.code} is its own prerequisite`);

// 3. Specializations.
if (cur.tracks.length !== 10) err(`there are ${cur.tracks.length} specializations, not 10`);
const seenElective = new Set();
for (const t of cur.tracks) {
  if (t.courses.length !== 4) err(`track ${t.id} has ${t.courses.length} courses, not 4`);
  for (const c of t.courses) { if (seenElective.has(c) || codes.has(c)) err(`track ${t.id}: ${c} is used twice`); seenElective.add(c); }
  for (const c of [...(t.foundation || []), ...(t.alongside || []), ...(t.also_useful || [])]) if (!codes.has(c)) err(`track ${t.id} names ${c}, which has no place`);
  // A foundation is finished before the specialization's first course; a course taken alongside shares its semester.
  const first = Math.min(...t.courses.map((c) => cur.courses.get(c)?.semester || 99));
  for (const c of t.foundation || []) if (codes.has(c) && cur.courses.get(c).semester >= first) err(`track ${t.id}: foundation ${c} (semester ${cur.courses.get(c).semester}) is not finished before the first course (semester ${first}); list it under alongside`);
  for (const c of t.alongside || []) if (codes.has(c) && cur.courses.get(c).semester !== first) err(`track ${t.id}: ${c} is listed alongside but is in semester ${cur.courses.get(c).semester}, not ${first}`);
  for (const c of t.courses) { const k = cur.courses.get(c); for (const r of k?.requires || []) if (!cur.courses.has(r)) err(`${c} requires ${r}, which does not exist`); else if (t.courses.includes(r)) { const a = cur.courses.get(r); if (!(a.elective_index < k.elective_index)) err(`track ${t.id}: ${c} (place ${k.elective_index}) requires ${r} (place ${a.elective_index}), which does not come earlier in the specialization`); } else if ((cur.courses.get(r).semester || 0) >= k.semester) err(`${c} (semester ${k.semester}) requires ${r} (semester ${cur.courses.get(r).semester}), which is not earlier`); }
}

// 3b. Each specialization's effective route: the shared places plus its four courses. Everything any course of the route
// requires or is taken with must itself be on the route, so no learner meets a prerequisite their route never offers;
// and the route's hours are summed from the specifications, not assumed.
const shared = slots.filter((s) => s.kind !== "elective").map((s) => s.code);
for (const t of cur.tracks) {
  const route = new Set([...shared, ...t.courses]);
  if (route.size !== 60) err(`track ${t.id}: its route has ${route.size} courses, not 60`);
  for (const c of route) {
    const k = cur.courses.get(c), slot = slots.find((s) => s.code === c);
    for (const r of [...(k?.requires || []), ...(slot?.requires || []), ...(slot?.concurrent || [])]) if (!route.has(r)) err(`track ${t.id}: ${c} needs ${r}, which is not on this route`);
  }
  const routeHours = [...route].reduce((a, c) => a + (cur.courses.get(c)?.hours ?? NaN), 0);
  if (routeHours !== 4800) err(`track ${t.id}: its route's specifications add up to ${Number.isNaN(routeHours) ? "an unknown number of" : routeHours} hours, not 4,800`);
}

// 4. Labs that courses name must exist.
const labs = new Set(parse(fs.readFileSync(path.join(UNI, "curriculum", "labs.yaml"), "utf8")).labs.map((l) => l.id));
const openLabs = new Set([...labs].filter((l) => fs.existsSync(path.join(UNI, "src", "client", "labs", l + ".ts"))));
const wanted = new Map();
for (const c of cur.courses.values()) for (const l of c.spec?.labs || []) { if (!labs.has(l)) err(`${c.code} names the lab ${l}, which is not in labs.yaml`); else wanted.set(l, (wanted.get(l) || 0) + 1); }

// 5. Every specification and every lesson.
const spine = loadSpine();
let specOk = 0, specBad = 0; const missing = [];
for (const c of cur.courses.values()) {
  if (!c.hasSpec) { missing.push(c.code); continue; }
  const r = checkCourse(c.code, spine);
  if (r.errors.length) { specBad++; for (const e of r.errors.slice(0, 6)) err(`${c.code}: ${e}`); } else specOk++;
}
let lessonBad = 0;
for (const c of cur.courses.values()) for (const l of c.lessons) if (l.file && !l.written) { lessonBad++; for (const e of l.problems.slice(0, 4)) err(`${c.code}/${l.id}: ${e}`); }
if (strict && missing.length) err(`${missing.length} units have no specification: ${missing.join(" ")}`);

// 6. Names in the other interface languages: only known keys, nothing forbidden, and a count of what is there.
const named = checkNames(cur, cur.names);
for (const b of cur.namesBroken) err(`names: ${b}`);
for (const e of named.errors.slice(0, 40)) err(e);

const cov = coverage(cur);
const hours = slots.reduce((a, s) => a + (s.kind === "elective" ? 80 : cur.courses.get(s.code)?.hours || 80), 0);
if (hours !== 4800) err(`the sixty places add up to ${hours} hours, not 4,800`);
console.log(`places: ${slots.length} in 10 semesters, ${hours} hours; specializations: ${cur.tracks.length}`);
console.log(`units: ${cov.courses}; specified: ${cov.specified} (${specOk} pass, ${specBad} fail); missing: ${missing.length ? missing.join(" ") : "none"}`);
console.log(`names in other languages (${named.total} each): ${NAME_LANGS.map((l) => `${l} ${named.counts[l].have}`).join(", ")}`);
console.log(`lessons: ${cov.lessons} planned in the specifications on disk; ${cov.written} written and passing; ${lessonBad} failing; ${cov.words.toLocaleString("en")} words`);
console.log(`labs: ${labs.size} named; open: ${[...openLabs].join(", ") || "none"}; most wanted and not yet open: ${[...wanted].filter(([l]) => !openLabs.has(l)).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([l, n]) => `${l} (${n})`).join(", ") || "none"}`);
for (const n of notes) console.log("note: " + n);
if (errors.length) { console.log(`\n${errors.length} problem${errors.length === 1 ? "" : "s"}:`); for (const e of errors.slice(0, 80)) console.log("  " + e); process.exit(1); }
console.log("The curriculum is consistent.");
