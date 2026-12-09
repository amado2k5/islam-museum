// The approval registry: the only thing that can put a course or a lesson into a release build.
//
// A unit's own file always says `review.status: draft` (the checkers insist on it), so nothing an author writes
// into a lesson can publish it. Approval lives apart, in approvals/<CODE>/<unit>.yaml, one record per unit:
//
//   unit: ISL101/01-01          # or ISL101 for the course specification itself
//   locale: en
//   decision: approved          # approved | rejected | withdrawn
//   content_sha256: <hash of the unit's file>
//   sources_sha256: <hash of everything it rests on: its course specification and each passage it shows>
//   rights: cleared             # the rights steward's finding for every source and translation it shows
//   reviewers:                  # human beings; an AI may triage but never sign
//     - { name: "...", role: subject, scope: "hadith", date: 2027-01-15 }
//     - { name: "...", role: pedagogy, scope: "adult learners", date: 2027-01-20 }
//     - { name: "...", role: rights, scope: "sources and translations", date: 2027-01-21 }
//   approved_on: 2027-01-21
//   notes: "issues resolved, dissent recorded, ..."
//
// A record counts only if every check below passes; anything else leaves the unit out (fail closed). The hashes
// tie the approval to the exact text the reviewers read: any later change to the lesson, its course
// specification or a passage it shows voids the approval until it is reviewed again.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse } from "yaml";
import { UNI, REPO, parseQuranRef, quranFile } from "./lesson.mjs";

export const APPROVALS = path.join(UNI, "approvals");
export const REQUIRED_ROLES = ["subject", "pedagogy", "rights"];
const DECISIONS = new Set(["approved", "rejected", "withdrawn"]);

/** SHA-256 of a text file with line endings normalised, so a Windows checkout and Linux CI agree. */
export function fileHash(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")).digest("hex");
}
const hashOf = (parts) => crypto.createHash("sha256").update(parts.join("\n")).digest("hex");

/** Every file a lesson's displayed text depends on, besides the lesson itself: sorted, de-duplicated. */
export function lessonSources(courseFile, parsed) {
  const files = new Set([courseFile]);
  for (const b of parsed?.blocks || []) {
    if (b.kind !== "passage" || !b.data) continue;
    const p = b.data;
    if (p.quran !== undefined) { const r = parseQuranRef(p.quran); if (r) for (let a = r.from; a <= r.to; a++) files.add(quranFile(r.sura, a)); }
    if (p.museum !== undefined) files.add(path.join(REPO, "data", "passage", String(p.museum).replace(/^passage\//, "") + ".yaml"));
  }
  for (const t of parsed?.raw?.match(/\[\[quran:(\d+):(\d+)(?:-(\d+))?/g) || []) {
    const m = /(\d+):(\d+)(?:-(\d+))?/.exec(t); const s = +m[1], from = +m[2], to = +(m[3] || m[2]);
    for (let a = from; a <= to; a++) files.add(quranFile(s, a));
  }
  return [...files].sort();
}

/** One hash over the sources: each file's path (relative to the repository) and content hash, in order. */
export function sourcesHash(files) {
  return hashOf(files.map((f) => `${path.relative(REPO, f).replace(/\\/g, "/")} ${fs.existsSync(f) ? fileHash(f) : "MISSING"}`));
}

/** Read the registry. Returns { records: Map<unit, record>, errors: [] }; a malformed record is an error, never a pass. */
export function loadApprovals(dir = APPROVALS) {
  const records = new Map(), errors = [];
  if (!fs.existsSync(dir)) return { records, errors };
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith(".yaml") && e.name !== "README.yaml") read(f); } };
  const read = (f) => {
    let r; try { r = parse(fs.readFileSync(f, "utf8")); } catch (e) { errors.push(`${path.relative(UNI, f)}: does not parse`); return; }
    const at = path.relative(UNI, f).replace(/\\/g, "/");
    if (!r || typeof r !== "object" || typeof r.unit !== "string") { errors.push(`${at}: needs unit`); return; }
    const want = `approvals/${r.unit.split("/")[0]}/${r.unit.includes("/") ? r.unit.split("/")[1] : "course"}.yaml`;
    if (at !== want) errors.push(`${at}: a record for ${r.unit} belongs in ${want}`);
    if (records.has(r.unit)) errors.push(`${at}: a second record for ${r.unit}`);
    records.set(r.unit, { ...r, file: at });
  };
  walk(dir);
  return { records, errors };
}

/** Why a record does not approve the unit as it stands now; an empty list means it does. */
export function approvalProblems(rec, { contentFile, sourceFiles, locale = "en" }) {
  const p = [];
  if (!rec) return ["no approval record"];
  if (!DECISIONS.has(rec.decision)) p.push(`decision must be one of ${[...DECISIONS].join(", ")}`);
  else if (rec.decision !== "approved") p.push(`decision is ${rec.decision}`);
  if (rec.locale !== locale) p.push(`locale is ${rec.locale ?? "missing"}, the unit is ${locale}`);
  if (rec.rights !== "cleared") p.push("rights are not recorded as cleared");
  const revs = Array.isArray(rec.reviewers) ? rec.reviewers : [];
  for (const role of REQUIRED_ROLES) if (!revs.some((v) => v && v.role === role && typeof v.name === "string" && v.name.trim() && v.date)) p.push(`no ${role} reviewer with a name and a date`);
  if (revs.some((v) => v && /\b(ai|claude|gpt|gemini|model|agent|bot)\b/i.test(String(v.name)))) p.push("a reviewer is a model or an agent; only people can approve");
  if (!rec.approved_on) p.push("approved_on is missing");
  if (rec.content_sha256 !== fileHash(contentFile)) p.push("the text has changed since it was approved");
  if (rec.sources_sha256 !== sourcesHash(sourceFiles)) p.push("a source it rests on has changed since it was approved");
  return p;
}

/**
 * Decide, for a whole curriculum, which units a release may carry. Marks each course and lesson with
 * `approved` and `approvalProblems`. A lesson is approved only if its course specification is approved too.
 */
export function applyApprovals(cur, registry = loadApprovals()) {
  const out = { courses: 0, lessons: 0, errors: [...registry.errors] };
  for (const c of cur.courses.values()) {
    if (!c.hasSpec) continue;
    const specFile = path.join(UNI, "curriculum", "courses", c.code, "course.yaml");
    c.approvalProblems = approvalProblems(registry.records.get(c.code), { contentFile: specFile, sourceFiles: [] });
    c.approved = c.approvalProblems.length === 0;
    if (c.approved) out.courses++;
    for (const l of c.lessons) {
      if (!l.file) { l.approved = false; continue; }
      l.approvalProblems = c.approved ? approvalProblems(registry.records.get(`${c.code}/${l.id}`), { contentFile: l.file, sourceFiles: lessonSources(specFile, l.parsed) }) : ["its course specification is not approved"];
      l.approved = l.written && l.approvalProblems.length === 0;
      if (l.approved) out.lessons++;
    }
  }
  for (const unit of registry.records.keys()) {
    const [code, id] = unit.split("/");
    const c = cur.courses.get(code);
    if (!c || (id && !c.lessons.some((l) => l.id === id))) out.errors.push(`approvals: ${unit} is not a unit of the curriculum`);
  }
  return out;
}
