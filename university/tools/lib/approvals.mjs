// The approval registry: the only thing that can put a course, a lesson or a lab into a release build.
//
// A unit's own file always says `review.status: draft` (the checkers insist on it), so nothing an author writes into
// a lesson can publish it. Approval needs three things, none of which an author can produce alone:
//
// 1. A trust root (trust.yaml): the reviewers the founder has enrolled, each with an Ed25519 public key, the roles
//    and courses they may sign for, and the dates their enrolment is valid, plus revoked signatures. In production it
//    lives outside the author's reach (pass --trust or OIE_TRUST_ROOT); a copy in approvals/ must be guarded by
//    founder review of every change to it.
// 2. A record per unit (approvals/<CODE>/course.yaml, approvals/<CODE>/<lesson>.yaml, approvals/labs/<id>.yaml)
//    binding the unit, kind, locale, revision, decision, rights finding, policy and the SHA-256 of the exact content
//    and sources.
// 3. A signature on that record from an enrolled reviewer for each required role (subject, pedagogy, rights; two
//    distinct subject reviewers where the policy names the course as sensitive), each by a different person.
//
// Anything else leaves the unit out: fail closed. A signature proves that the holder of an enrolled key approved
// exactly these bytes; it does not prove the content is right, which is the reviewers' responsibility.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse } from "yaml";
import { UNI, REPO, parseQuranRef, quranFile } from "./lesson.mjs";

export const APPROVALS = path.join(UNI, "approvals");
export const REQUIRED_ROLES = ["subject", "pedagogy", "rights"];
export const PURPOSE = "open-islamic-education/approval/v1";
const DECISIONS = new Set(["approved", "rejected", "withdrawn"]);
const KINDS = new Set(["course", "lesson", "lab"]);
const RECORD_KEYS = new Set(["unit", "kind", "locale", "revision", "decision", "rights", "content_sha256", "sources_sha256", "policy", "signatures", "notes"]);
const SIGNATURE_KEYS = new Set(["reviewer", "role", "date", "signature"]);
const UNIT_RE = /^(?:[A-Z]{3}\d{3}(?:\/\d\d-\d\d)?|lab\/[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX64 = /^[0-9a-f]{64}$/;

/** SHA-256 of a text file with line endings normalised, so a Windows checkout and Linux CI agree. */
export function fileHash(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")).digest("hex");
}
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");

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
  return sha(files.map((f) => `${path.relative(REPO, f).replace(/\\/g, "/")} ${fs.existsSync(f) ? fileHash(f) : "MISSING"}`).join("\n"));
}
export const missingSources = (files) => files.filter((f) => !fs.existsSync(f)).map((f) => path.relative(REPO, f).replace(/\\/g, "/"));

/** The exact bytes a reviewer signs: a fixed purpose, then the record's fields and the signer's, keys sorted. */
export function envelope(rec, sig) {
  const o = { purpose: PURPOSE, policy: rec.policy, unit: rec.unit, kind: rec.kind, locale: rec.locale, revision: rec.revision, decision: rec.decision, rights: rec.rights, content_sha256: rec.content_sha256, sources_sha256: rec.sources_sha256, reviewer: sig.reviewer, role: sig.role, date: sig.date };
  return JSON.stringify(Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k] ?? null])));
}
export const signatureDigest = (sig) => sha(String(sig?.signature ?? ""));
const EMPTY_TRUST = () => ({ policy: null, reviewers: new Map(), sensitive: new Set(), revoked: new Set() });

/** Read the trust root. Returns { trust, errors }; a malformed trust root approves nothing. */
export function loadTrust(file) {
  const errors = [];
  if (!file || !fs.existsSync(file)) return { trust: EMPTY_TRUST(), errors };
  let t; try { t = parse(fs.readFileSync(file, "utf8"), { uniqueKeys: true }); } catch { return { trust: EMPTY_TRUST(), errors: ["trust root does not parse"] }; }
  const reviewers = new Map();
  for (const r of t?.reviewers || []) {
    const at = `trust root reviewer ${r?.id ?? "?"}`;
    if (!r || typeof r.id !== "string" || !/^[a-z0-9-]+$/.test(r.id)) { errors.push(`${at}: needs an id of lower-case letters, digits and hyphens`); continue; }
    if (reviewers.has(r.id)) { errors.push(`${at}: enrolled twice`); continue; }
    let key = null;
    try { key = crypto.createPublicKey({ key: Buffer.from(String(r.public_key), "base64"), format: "der", type: "spki" }); if (key.asymmetricKeyType !== "ed25519") throw new Error(); } catch { errors.push(`${at}: public_key must be a base64 Ed25519 SPKI key`); continue; }
    const roles = Array.isArray(r.roles) ? r.roles.filter((x) => REQUIRED_ROLES.includes(x)) : [];
    if (!roles.length) { errors.push(`${at}: roles must name at least one of ${REQUIRED_ROLES.join(", ")}`); continue; }
    if (!DATE_RE.test(String(r.valid_from)) || !DATE_RE.test(String(r.valid_until))) { errors.push(`${at}: valid_from and valid_until must be YYYY-MM-DD`); continue; }
    reviewers.set(r.id, { id: r.id, name: r.name, roles, key, valid_from: String(r.valid_from), valid_until: String(r.valid_until), courses: Array.isArray(r.courses) ? r.courses.map(String) : null });
  }
  const revoked = new Set((t?.revoked || []).map((x) => String(x?.signature_sha256 ?? x)));
  return { trust: { policy: t?.policy ?? null, reviewers, sensitive: new Set((t?.two_subject_reviews || []).map(String)), revoked }, errors };
}

/** Read the registry. Returns { records: Map<unit, record>, errors: [] }; a malformed record is an error, never a pass. */
export function loadApprovals(dir = APPROVALS) {
  const records = new Map(), errors = [];
  if (!fs.existsSync(dir)) return { records, errors };
  const rel = (f) => path.relative(dir, f).replace(/\\/g, "/");
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isSymbolicLink()) errors.push(`${rel(f)}: links are not allowed in the registry`); else if (e.isDirectory()) walk(f); else if (e.name.endsWith(".yaml") && !(d === dir && e.name === "trust.yaml")) read(f); } };
  const read = (f) => {
    const at = rel(f);
    let r; try { r = parse(fs.readFileSync(f, "utf8"), { uniqueKeys: true }); } catch { errors.push(`${at}: does not parse (or repeats a key)`); return; }
    if (!r || typeof r !== "object" || Array.isArray(r) || typeof r.unit !== "string" || !UNIT_RE.test(r.unit)) { errors.push(`${at}: unit must be CODE, CODE/NN-NN or lab/<id>`); return; }
    for (const k of Object.keys(r)) if (!RECORD_KEYS.has(k)) errors.push(`${at}: unknown field ${k}`);
    const want = r.unit.startsWith("lab/") ? `labs/${r.unit.slice(4)}.yaml` : r.unit.includes("/") ? `${r.unit}.yaml` : `${r.unit}/course.yaml`;
    if (at !== want) errors.push(`${at}: a record for ${r.unit} belongs in ${want}`);
    if (records.has(r.unit)) errors.push(`${at}: a second record for ${r.unit}`);
    records.set(r.unit, { ...r, file: at });
  };
  walk(dir);
  return { records, errors };
}

/** Why a record does not approve the unit as it stands now; an empty list means it does. */
export function approvalProblems(rec, { contentFile, sourceFiles = [], locale = "en", kind, trust, today = new Date().toISOString().slice(0, 10) }) {
  const p = [];
  if (!rec) return ["no approval record"];
  if (!trust || !trust.reviewers.size) return ["no trust root: no reviewer is enrolled, so nothing can be approved"];
  if (!KINDS.has(rec.kind) || rec.kind !== kind) p.push(`kind must be ${kind}`);
  if (!DECISIONS.has(rec.decision)) p.push(`decision must be one of ${[...DECISIONS].join(", ")}`);
  else if (rec.decision !== "approved") p.push(`decision is ${rec.decision}`);
  if (rec.locale !== locale) p.push(`locale is ${rec.locale ?? "missing"}, the unit is ${locale}`);
  if (!Number.isInteger(rec.revision) || rec.revision < 1) p.push("revision must be a whole number from 1");
  if (rec.policy !== trust.policy) p.push(`policy is ${rec.policy ?? "missing"}, the trust root's is ${trust.policy}`);
  if (rec.rights !== "cleared") p.push("rights are not recorded as cleared");
  if (!HEX64.test(String(rec.content_sha256)) || rec.content_sha256 !== fileHash(contentFile)) p.push("the text has changed since it was approved");
  const missing = missingSources(sourceFiles);
  if (missing.length) p.push(`a source it rests on is missing: ${missing.join(", ")}`);
  else if (!HEX64.test(String(rec.sources_sha256)) || rec.sources_sha256 !== sourcesHash(sourceFiles)) p.push("a source it rests on has changed since it was approved");

  // Signatures: each valid, by an enrolled reviewer, in a role they hold, on a real date inside their enrolment.
  const sigs = Array.isArray(rec.signatures) ? rec.signatures : [];
  const good = [];
  sigs.forEach((s, i) => {
    const at = `signature ${i + 1}`;
    if (!s || typeof s !== "object") { p.push(`${at}: malformed`); return; }
    for (const k of Object.keys(s)) if (!SIGNATURE_KEYS.has(k)) p.push(`${at}: unknown field ${k}`);
    const r = trust.reviewers.get(s.reviewer);
    if (!r) { p.push(`${at}: ${s.reviewer} is not an enrolled reviewer`); return; }
    if (!REQUIRED_ROLES.includes(s.role) || !r.roles.includes(s.role)) { p.push(`${at}: ${s.reviewer} is not enrolled for the role ${s.role}`); return; }
    const code = String(rec.unit).startsWith("lab/") ? String(rec.unit) : String(rec.unit).split("/")[0];
    if (r.courses && !r.courses.includes(code) && !r.courses.includes("*")) { p.push(`${at}: ${s.reviewer} is not enrolled for ${code}`); return; }
    const d = String(s.date);
    if (!DATE_RE.test(d) || Number.isNaN(Date.parse(d + "T00:00:00Z"))) { p.push(`${at}: date must be YYYY-MM-DD`); return; }
    if (d > today) { p.push(`${at}: dated in the future`); return; }
    if (d < r.valid_from || d > r.valid_until) { p.push(`${at}: dated outside ${s.reviewer}'s enrolment`); return; }
    if (trust.revoked?.has(signatureDigest(s))) { p.push(`${at}: this signature has been revoked`); return; }
    let ok = false;
    try { ok = crypto.verify(null, Buffer.from(envelope(rec, s)), r.key, Buffer.from(String(s.signature), "base64")); } catch { ok = false; }
    if (!ok) { p.push(`${at}: the signature does not match this record`); return; }
    good.push(s);
  });
  const byRole = (role) => good.filter((s) => s.role === role);
  for (const role of REQUIRED_ROLES) if (!byRole(role).length) p.push(`no valid ${role} signature`);
  const need = trust.sensitive.has(String(rec.unit).split("/")[0]) ? 2 : 1;
  if (need > 1 && new Set(byRole("subject").map((s) => s.reviewer)).size < need) p.push(`this course is sensitive: it needs ${need} independent subject reviewers`);
  const people = good.map((s) => s.reviewer);
  if (new Set(people).size !== people.length) p.push("one reviewer signed more than once; each role needs a different person");
  return p;
}

/**
 * Decide, for a whole curriculum, which units a release may carry. Marks each course, lesson and lab with
 * `approved` and `approvalProblems`. A lesson is approved only if its course specification is approved too.
 */
export function applyApprovals(cur, { dir = APPROVALS, trustFile = process.env.OIE_TRUST_ROOT || path.join(dir, "trust.yaml"), today } = {}) {
  const registry = loadApprovals(dir);
  const { trust, errors: trustErrors } = loadTrust(trustFile);
  const out = { courses: 0, lessons: 0, labs: 0, errors: [...registry.errors, ...trustErrors] };
  const opts = (extra) => ({ trust, today, locale: "en", ...extra });
  for (const c of cur.courses.values()) {
    if (!c.hasSpec) { c.approved = false; continue; }
    const specFile = path.join(UNI, "curriculum", "courses", c.code, "course.yaml");
    c.approvalProblems = approvalProblems(registry.records.get(c.code), opts({ contentFile: specFile, kind: "course" }));
    c.approved = c.approvalProblems.length === 0;
    if (c.approved) out.courses++;
    for (const l of c.lessons) {
      if (!l.file) { l.approved = false; continue; }
      l.approvalProblems = c.approved ? approvalProblems(registry.records.get(`${c.code}/${l.id}`), opts({ contentFile: l.file, sourceFiles: lessonSources(specFile, l.parsed), kind: "lesson" })) : ["its course specification is not approved"];
      l.approved = !!l.written && l.approvalProblems.length === 0;
      if (l.approved) out.lessons++;
    }
  }
  for (const lab of cur.labs || []) {
    const file = path.join(UNI, "src", "client", "labs", lab.id + ".ts");
    lab.approvalProblems = fs.existsSync(file) ? approvalProblems(registry.records.get(`lab/${lab.id}`), opts({ contentFile: file, sourceFiles: [path.join(UNI, "curriculum", "labs.yaml")], kind: "lab" })) : ["not built"];
    lab.approved = lab.approvalProblems.length === 0;
    if (lab.approved) out.labs++;
  }
  for (const unit of registry.records.keys()) {
    if (unit.startsWith("lab/")) { if (!(cur.labs || []).some((l) => `lab/${l.id}` === unit)) out.errors.push(`approvals: ${unit} is not a lab of the curriculum`); continue; }
    const [code, id] = unit.split("/");
    const c = cur.courses.get(code);
    if (!c || (id && !c.lessons.some((l) => l.id === id))) out.errors.push(`approvals: ${unit} is not a unit of the curriculum`);
  }
  return out;
}
