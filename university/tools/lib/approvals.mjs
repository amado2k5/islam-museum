// The approval registry: the only thing that can put a course, a lesson or a lab into a release build.
//
// A unit's own file always says `review.status: draft` (the checkers insist on it), so nothing an author writes into
// a lesson can publish it. Approval needs three things, none of which an author can produce alone:
//
// 1. A trust root: the reviewers the founder has enrolled, each with an Ed25519 public key (one key per person), the
//    roles and units they may sign for and the dates their enrolment is valid, plus revoked signatures. For a release
//    it must live outside the repository and its SHA-256 must match a pin held where the authoring agents cannot
//    write (OIE_TRUST_SHA256 in the protected release environment); see docs/authoring/review.md.
// 2. A record per unit (approvals/<CODE>/course.yaml, approvals/<CODE>/<lesson>.yaml, approvals/labs/<id>.yaml)
//    binding the unit, kind, locale, revision, decision, rights finding, policy, notes and the SHA-256 of the exact
//    content and sources.
// 3. A signature on that record from an enrolled reviewer for each required role (subject, pedagogy, rights; two
//    distinct subject reviewers where the trust root names the unit or its course as sensitive), each by a
//    different person with a different key.
//
// Anything else leaves the unit out: fail closed. A signature proves that the holder of an enrolled key approved
// exactly these fields; it does not prove the content is right, which is the reviewers' responsibility.
//
// What "exact content" means: the SHA-256 of the file's text, decoded as UTF-8, with CRLF line endings turned into LF
// so that a Windows checkout and Linux CI agree. Any other change to the text changes the hash.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse } from "yaml";
import { UNI, REPO, parseQuranRef, quranFile } from "./lesson.mjs";

export const APPROVALS = path.join(UNI, "approvals");
export const REQUIRED_ROLES = ["subject", "pedagogy", "rights"];
export const PURPOSE = "open-islamic-education/approval/v2";
const DECISIONS = new Set(["approved", "rejected", "withdrawn", "pending"]);
const KINDS = new Set(["course", "lesson", "lab"]);
const RECORD_KEYS = new Set(["unit", "kind", "locale", "revision", "decision", "rights", "content_sha256", "sources_sha256", "policy", "signatures", "notes"]);
const SIGNATURE_KEYS = new Set(["reviewer", "role", "date", "signature"]);
const TRUST_KEYS = new Set(["policy", "two_subject_reviews", "reviewers", "revoked"]);
const REVIEWER_KEYS = new Set(["id", "name", "roles", "courses", "public_key", "valid_from", "valid_until"]);
const REVOKED_KEYS = new Set(["signature_sha256", "reason"]);
const UNIT_RE = /^(?:[A-Z]{3}\d{3}(?:\/\d\d-\d\d)?|lab\/[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const SCOPE_RE = /^(?:\*|[A-Z]{3}\d{3}|lab\/[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const HEX64 = /^[0-9a-f]{64}$/;

/** A real calendar day written YYYY-MM-DD (2026-02-30 is not one). */
export const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
/** YAML turns an unquoted 2026-06-01 into a Date; take it back to the day it names. */
const dayOf = (v) => (v instanceof Date && !Number.isNaN(v.getTime()) ? v.toISOString().slice(0, 10) : String(v));

/** SHA-256 of a text file with line endings normalised, so a Windows checkout and Linux CI agree. */
export function fileHash(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")).digest("hex");
}
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
export const bytesHash = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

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
/** A source must exist and be a regular file, reached without a link. */
export function sourceProblems(files) {
  const out = [];
  for (const f of files) {
    const rel = path.relative(REPO, f).replace(/\\/g, "/");
    let st; try { st = fs.lstatSync(f); } catch { out.push(`a source it rests on is missing: ${rel}`); continue; }
    if (st.isSymbolicLink()) out.push(`a source is a link: ${rel}`);
    else if (!st.isFile()) out.push(`a source is not a regular file: ${rel}`);
  }
  return out;
}

/** The exact fields a reviewer signs: a fixed purpose, then the record's fields and the signer's, keys sorted. */
export function envelope(rec, sig) {
  const o = { purpose: PURPOSE, policy: rec.policy, unit: rec.unit, kind: rec.kind, locale: rec.locale, revision: rec.revision, decision: rec.decision, rights: rec.rights, content_sha256: rec.content_sha256, sources_sha256: rec.sources_sha256, notes: rec.notes ?? null, reviewer: sig.reviewer, role: sig.role, date: dayOf(sig.date) };
  return JSON.stringify(Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k] ?? null])));
}
/** A signature must be canonical base64 of exactly 64 bytes, so it has one spelling only. */
export function signatureBytes(s) {
  if (typeof s !== "string" || !/^[A-Za-z0-9+/]{86}==$/.test(s)) return null;
  const b = Buffer.from(s, "base64");
  return b.length === 64 && b.toString("base64") === s ? b : null;
}
/** The identifier of a signature for revocation: SHA-256 of its 64 decoded bytes, never of its text. */
export const signatureDigest = (sig) => { const b = signatureBytes(sig?.signature); return b ? crypto.createHash("sha256").update(b).digest("hex") : null; };
const EMPTY_TRUST = () => ({ policy: null, reviewers: new Map(), sensitive: new Set(), revoked: new Set(), digest: null });

/** Read the trust root against a closed schema. Returns { trust, errors }; any error stops a release. */
export function loadTrust(file) {
  const errors = [];
  if (!file || !fs.existsSync(file)) return { trust: EMPTY_TRUST(), errors };
  if (fs.lstatSync(file).isSymbolicLink()) return { trust: EMPTY_TRUST(), errors: ["trust root is a link"] };
  let t; try { t = parse(fs.readFileSync(file, "utf8"), { uniqueKeys: true }); } catch { return { trust: EMPTY_TRUST(), errors: ["trust root does not parse (or repeats a key)"] }; }
  if (!t || typeof t !== "object" || Array.isArray(t)) return { trust: EMPTY_TRUST(), errors: ["trust root must be a mapping"] };
  for (const k of Object.keys(t)) if (!TRUST_KEYS.has(k)) errors.push(`trust root: unknown field ${k}`);
  if (!Number.isInteger(t.policy) || t.policy < 1) errors.push("trust root: policy must be a whole number from 1");
  if (!Array.isArray(t.reviewers)) errors.push("trust root: reviewers must be a list");
  const reviewers = new Map(), keys = new Map();
  for (const r of Array.isArray(t.reviewers) ? t.reviewers : []) {
    const at = `trust root reviewer ${r?.id ?? "?"}`;
    if (!r || typeof r !== "object" || Array.isArray(r)) { errors.push(`${at}: must be a mapping`); continue; }
    for (const k of Object.keys(r)) if (!REVIEWER_KEYS.has(k)) errors.push(`${at}: unknown field ${k}`);
    if (typeof r.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)) { errors.push(`${at}: needs an id of lower-case letters, digits and hyphens`); continue; }
    if (reviewers.has(r.id)) { errors.push(`${at}: enrolled twice`); continue; }
    let key = null;
    try { const der = Buffer.from(String(r.public_key), "base64"); key = crypto.createPublicKey({ key: der, format: "der", type: "spki" }); if (key.asymmetricKeyType !== "ed25519" || der.toString("base64") !== r.public_key) throw new Error(); } catch { errors.push(`${at}: public_key must be a canonical base64 Ed25519 SPKI key`); continue; }
    const fp = sha(key.export({ type: "spki", format: "der" }));
    if (keys.has(fp)) { errors.push(`${at}: uses the same key as ${keys.get(fp)}; each person needs their own key`); continue; }
    if (!Array.isArray(r.roles) || !r.roles.length || r.roles.some((x) => !REQUIRED_ROLES.includes(x)) || new Set(r.roles).size !== r.roles.length) { errors.push(`${at}: roles must be a list of ${REQUIRED_ROLES.join(", ")}`); continue; }
    if (!Array.isArray(r.courses) || !r.courses.length || r.courses.some((x) => typeof x !== "string" || !SCOPE_RE.test(x))) { errors.push(`${at}: courses must be a non-empty list of course codes, lab/<id>, or "*"`); continue; }
    const from = dayOf(r.valid_from), until = dayOf(r.valid_until);
    if (!isDay(from) || !isDay(until) || from > until) { errors.push(`${at}: valid_from and valid_until must be real days, in order`); continue; }
    keys.set(fp, r.id);
    reviewers.set(r.id, { id: r.id, name: r.name, roles: r.roles, key, fingerprint: fp, valid_from: from, valid_until: until, courses: r.courses });
  }
  const sensitive = new Set();
  if (t.two_subject_reviews !== undefined) {
    if (!Array.isArray(t.two_subject_reviews) || t.two_subject_reviews.some((x) => typeof x !== "string" || !SCOPE_RE.test(x) || x === "*")) errors.push("trust root: two_subject_reviews must be a list of course codes or lab/<id>");
    else for (const x of t.two_subject_reviews) sensitive.add(x);
  }
  const revoked = new Set();
  if (t.revoked !== undefined) {
    if (!Array.isArray(t.revoked)) errors.push("trust root: revoked must be a list");
    else for (const x of t.revoked) {
      if (!x || typeof x !== "object" || Object.keys(x).some((k) => !REVOKED_KEYS.has(k)) || !HEX64.test(String(x.signature_sha256))) errors.push("trust root: each revocation is { signature_sha256: <64 hex>, reason }");
      else revoked.add(x.signature_sha256);
    }
  }
  return { trust: { policy: t.policy ?? null, reviewers, sensitive, revoked, digest: bytesHash(file) }, errors };
}

/** Read the registry. Returns { records: Map<unit, record>, errors: [] }; a malformed record is an error, never a pass. */
export function loadApprovals(dir = APPROVALS) {
  const records = new Map(), errors = [];
  if (!fs.existsSync(dir)) return { records, errors };
  if (fs.lstatSync(dir).isSymbolicLink()) return { records, errors: ["the registry folder is a link"] };
  const walk = (d, parts) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const at = [...parts, e.name].join("/");
      if (/[\\:]/.test(e.name) || e.name !== e.name.normalize("NFC")) { errors.push(`${at}: a name with a backslash, colon or unnormalised characters is not allowed`); continue; }
      const f = path.join(d, e.name);
      if (e.isSymbolicLink()) errors.push(`${at}: links are not allowed in the registry`);
      else if (e.isDirectory()) walk(f, [...parts, e.name]);
      else if (!e.isFile()) errors.push(`${at}: not a regular file`);
      else if (!e.name.endsWith(".yaml")) errors.push(`${at}: only .yaml records belong in the registry`);
      else if (!(parts.length === 0 && e.name === "trust.yaml")) read(f, at);
    }
  };
  const read = (f, at) => {
    let r; try { r = parse(fs.readFileSync(f, "utf8"), { uniqueKeys: true }); } catch { errors.push(`${at}: does not parse (or repeats a key)`); return; }
    if (!r || typeof r !== "object" || Array.isArray(r) || typeof r.unit !== "string" || !UNIT_RE.test(r.unit)) { errors.push(`${at}: unit must be CODE, CODE/NN-NN or lab/<id>`); return; }
    for (const k of Object.keys(r)) if (!RECORD_KEYS.has(k)) errors.push(`${at}: unknown field ${k}`);
    const want = r.unit.startsWith("lab/") ? `labs/${r.unit.slice(4)}.yaml` : r.unit.includes("/") ? `${r.unit}.yaml` : `${r.unit}/course.yaml`;
    if (at !== want) errors.push(`${at}: a record for ${r.unit} belongs in ${want}`);
    if (records.has(r.unit)) errors.push(`${at}: a second record for ${r.unit}`);
    records.set(r.unit, { ...r, file: at });
  };
  walk(dir, []);
  return { records, errors };
}

/** Why a record does not approve `unit` as it stands now; an empty list means it does. */
export function approvalProblems(rec, { unit, contentFile, sourceFiles = [], locale = "en", kind, trust, today = new Date().toISOString().slice(0, 10) }) {
  const p = [];
  if (!rec) return ["no approval record"];
  if (!trust || !trust.reviewers.size) return ["no trust root: no reviewer is enrolled, so nothing can be approved"];
  if (unit !== undefined && rec.unit !== unit) p.push(`the record is for ${rec.unit}, not ${unit}`);
  if (!KINDS.has(rec.kind) || rec.kind !== kind) p.push(`kind must be ${kind}`);
  if (!DECISIONS.has(rec.decision)) p.push(`decision must be one of ${[...DECISIONS].join(", ")}`);
  else if (rec.decision !== "approved") p.push(`decision is ${rec.decision}`);
  if (rec.locale !== locale) p.push(`locale is ${rec.locale ?? "missing"}, the unit is ${locale}`);
  if (!Number.isInteger(rec.revision) || rec.revision < 1) p.push("revision must be a whole number from 1");
  if (rec.policy !== trust.policy) p.push(`policy is ${rec.policy ?? "missing"}, the trust root's is ${trust.policy}`);
  if (rec.rights !== "cleared") p.push("rights are not recorded as cleared");
  if (rec.notes !== undefined && rec.notes !== null && typeof rec.notes !== "string") p.push("notes must be text");
  const cp = sourceProblems([contentFile]);
  if (cp.length) p.push(...cp.map((x) => x.replace("a source it rests on is", "the unit's own file is")));
  else if (!HEX64.test(String(rec.content_sha256)) || rec.content_sha256 !== fileHash(contentFile)) p.push("the text has changed since it was approved");
  const sp = sourceProblems(sourceFiles);
  if (sp.length) p.push(...sp);
  else if (!HEX64.test(String(rec.sources_sha256)) || rec.sources_sha256 !== sourcesHash(sourceFiles)) p.push("a source it rests on has changed since it was approved");

  // Signatures: each valid, by an enrolled reviewer, in a role and scope they hold, on a real day inside their enrolment.
  const sigs = Array.isArray(rec.signatures) ? rec.signatures : [];
  const unitId = String(rec.unit), code = unitId.startsWith("lab/") ? unitId : unitId.split("/")[0];
  const good = [];
  sigs.forEach((s, i) => {
    const at = `signature ${i + 1}`;
    if (!s || typeof s !== "object") { p.push(`${at}: malformed`); return; }
    for (const k of Object.keys(s)) if (!SIGNATURE_KEYS.has(k)) p.push(`${at}: unknown field ${k}`);
    const r = trust.reviewers.get(s.reviewer);
    if (!r) { p.push(`${at}: ${s.reviewer} is not an enrolled reviewer`); return; }
    if (!REQUIRED_ROLES.includes(s.role) || !r.roles.includes(s.role)) { p.push(`${at}: ${s.reviewer} is not enrolled for the role ${s.role}`); return; }
    if (!r.courses.includes(code) && !r.courses.includes("*")) { p.push(`${at}: ${s.reviewer} is not enrolled for ${code}`); return; }
    const d = dayOf(s.date);
    if (!isDay(d)) { p.push(`${at}: date must be a real day, YYYY-MM-DD`); return; }
    if (d > today) { p.push(`${at}: dated in the future`); return; }
    if (d < r.valid_from || d > r.valid_until) { p.push(`${at}: dated outside ${s.reviewer}'s enrolment`); return; }
    const bytes = signatureBytes(s.signature);
    if (!bytes) { p.push(`${at}: the signature must be canonical base64 of 64 bytes`); return; }
    if (trust.revoked?.has(signatureDigest(s))) { p.push(`${at}: this signature has been revoked`); return; }
    let ok = false;
    try { ok = crypto.verify(null, Buffer.from(envelope(rec, s)), r.key, bytes); } catch { ok = false; }
    if (!ok) { p.push(`${at}: the signature does not match this record`); return; }
    good.push({ ...s, fingerprint: r.fingerprint });
  });
  const byRole = (role) => good.filter((s) => s.role === role);
  for (const role of REQUIRED_ROLES) if (!byRole(role).length) p.push(`no valid ${role} signature`);
  const need = trust.sensitive.has(code) || trust.sensitive.has(unitId) ? 2 : 1;
  if (need > 1 && new Set(byRole("subject").map((s) => s.fingerprint)).size < need) p.push(`this unit is sensitive: it needs ${need} independent subject reviewers`);
  const people = good.map((s) => s.fingerprint);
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
  const out = { courses: 0, lessons: 0, labs: 0, errors: [...registry.errors, ...trustErrors], trust, trustFile, registry };
  const opts = (extra) => ({ trust, today, locale: "en", ...extra });
  for (const c of cur.courses.values()) {
    if (!c.hasSpec) { c.approved = false; continue; }
    const specFile = path.join(UNI, "curriculum", "courses", c.code, "course.yaml");
    c.approvalProblems = approvalProblems(registry.records.get(c.code), opts({ unit: c.code, contentFile: specFile, kind: "course" }));
    c.approved = c.approvalProblems.length === 0;
    if (c.approved) out.courses++;
    for (const l of c.lessons) {
      if (!l.file) { l.approved = false; continue; }
      const unit = `${c.code}/${l.id}`;
      l.approvalProblems = c.approved ? approvalProblems(registry.records.get(unit), opts({ unit, contentFile: l.file, sourceFiles: lessonSources(specFile, l.parsed), kind: "lesson" })) : ["its course specification is not approved"];
      l.approved = !!l.written && l.approvalProblems.length === 0;
      if (l.approved) out.lessons++;
    }
  }
  for (const lab of cur.labs || []) {
    const file = path.join(UNI, "src", "client", "labs", lab.id + ".ts");
    const unit = `lab/${lab.id}`;
    lab.approvalProblems = fs.existsSync(file) ? approvalProblems(registry.records.get(unit), opts({ unit, contentFile: file, sourceFiles: [path.join(UNI, "curriculum", "labs.yaml")], kind: "lab" })) : ["not built"];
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
