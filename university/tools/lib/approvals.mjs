// The approval registry: the only thing that can put a course, a lesson or a lab into a release build.
//
// A unit's own file always says `review.status: draft` (the checkers insist on it), so nothing an author writes into
// a lesson can publish it. Approval needs three things, none of which an author can produce alone:
//
// 1. A trust root: the reviewers the founder has enrolled, each with an Ed25519 public key, the private person
//    reference the founder or registrar assigned to the human behind it (several keys, for rotation or for separate
//    roles, may share one person), the roles and units they may sign for and the dates their enrolment is valid, plus
//    revoked signatures and the units that need two subject reviews (both lists required, empty allowed). For a release
//    it must live outside the repository and its SHA-256 must match a pin held where the authoring agents cannot
//    write (OIE_TRUST_SHA256 in the protected release environment); see docs/authoring/review.md.
// 2. A record per unit (approvals/<CODE>/course.yaml, approvals/<CODE>/<lesson>.yaml, approvals/labs/<id>.yaml)
//    binding the unit, kind, locale, revision, decision, rights finding, policy, notes and the SHA-256 of the exact
//    content and sources.
// 3. A signature on that record from an enrolled reviewer for each required role (subject, pedagogy, rights; two
//    distinct subject reviewers where the trust root names the unit or its course as sensitive), each by a
//    different person (counted by the enrolled `person` reference, never by key or id).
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
import { strictPointProblem } from "../../verifier/ed25519.mjs";

export const APPROVALS = path.join(UNI, "approvals");
export const REQUIRED_ROLES = ["subject", "pedagogy", "rights"];
export const PURPOSE = "open-islamic-education/approval/v2";
const DECISIONS = new Set(["approved", "rejected", "withdrawn", "pending"]);
const KINDS = new Set(["course", "lesson", "lab"]);
const RECORD_KEYS = new Set(["unit", "kind", "locale", "revision", "decision", "rights", "content_sha256", "sources_sha256", "policy", "signatures", "notes"]);
const SIGNATURE_KEYS = new Set(["reviewer", "role", "date", "signature"]);
// Schema 3 (9 December 2026) adds the required `epoch`: a whole number the founder raises with every new trust root, so
// that the release verifier can refuse a replayed older one (R4-03). Schema 2 roots had none and are refused.
export const TRUST_SCHEMA = 3;
const TRUST_KEYS = new Set(["schema", "epoch", "policy", "two_subject_reviews", "reviewers", "revoked"]);
const REVIEWER_KEYS = new Set(["id", "person", "name", "roles", "courses", "public_key", "valid_from", "valid_until"]);
const PERSON_RE = /^p-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REVOKED_KEYS = new Set(["signature_sha256", "reason"]);
const UNIT_RE = /^(?:[A-Z]{3}\d{3}(?:\/\d\d-\d\d)?|lab\/[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const SCOPE_RE = /^(?:\*|[A-Z]{3}\d{3}|lab\/[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const HEX64 = /^[0-9a-f]{64}$/;

/** A real calendar day written YYYY-MM-DD (2026-02-30 is not one). */
export const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
/** YAML turns an unquoted 2026-06-01 into a Date; take it back to the day it names. */
const dayOf = (v) => (v instanceof Date && !Number.isNaN(v.getTime()) ? v.toISOString().slice(0, 10) : String(v));

const textHash = (buf) => crypto.createHash("sha256").update(buf.toString("utf8").replace(/\r\n/g, "\n")).digest("hex");
/** SHA-256 of a text file with line endings normalised, so a Windows checkout and Linux CI agree. */
export function fileHash(file) {
  return textHash(fs.readFileSync(file));
}
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
export const bytesHash = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

const canon = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
/**
 * Null if `p` is reached by its own name, or a reason if some folder on the way to it is a symbolic link or a
 * junction (or a drive or case alias): the real path must be the lexical one. lstat alone sees only the last name.
 */
export function aliasProblem(p) {
  let real; try { real = fs.realpathSync.native(p); } catch { return null; } // a missing path is reported by the caller
  const lexical = path.resolve(p);
  return canon(real) === canon(lexical) ? null : `${lexical} is really ${real}`;
}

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

const relOf = (f) => path.relative(REPO, f).replace(/\\/g, "/");
const sourcesLine = (snaps) => sha(snaps.map((s) => `${s.rel} ${s.hash ?? "MISSING"}`).join("\n"));
/**
 * One source, checked and read in one go: it must exist, be a regular file with a single name (no hard link), and be
 * reached without a link at its last name or any folder above it. The hash is taken from the same open file the
 * checks were made on, so the checks and the hash cannot see two different files.
 */
function snapshot(f) {
  const rel = relOf(f);
  let st; try { st = fs.lstatSync(f); } catch { return { rel, problem: `a source it rests on is missing: ${rel}` }; }
  if (st.isSymbolicLink()) return { rel, problem: `a source is a link: ${rel}` };
  if (!st.isFile()) return { rel, problem: `a source is not a regular file: ${rel}` };
  if (aliasProblem(f)) return { rel, problem: `a source is reached through a link or junction: ${rel}` };
  let fd; try { fd = fs.openSync(f, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0)); } catch { return { rel, problem: `a source cannot be opened: ${rel}` }; }
  try {
    const fst = fs.fstatSync(fd);
    if (!fst.isFile() || fst.ino !== st.ino || fst.dev !== st.dev) return { rel, problem: `a source changed while it was being checked: ${rel}` };
    if (fst.nlink > 1) return { rel, problem: `a source has more than one name (a hard link): ${rel}` };
    return { rel, hash: textHash(fs.readFileSync(fd)) };
  } finally { fs.closeSync(fd); }
}
/** One hash over the sources: each file's path (relative to the repository) and content hash, in order. */
export function sourcesHash(files) {
  return sha(files.map((f) => `${relOf(f)} ${fs.existsSync(f) ? fileHash(f) : "MISSING"}`).join("\n"));
}
/** A source must exist and be a regular file with one name, reached without a link or junction anywhere on its path. */
export function sourceProblems(files) {
  return files.map(snapshot).filter((s) => s.problem).map((s) => s.problem);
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
// Strict Ed25519 encodings (RFC 8032, https://www.rfc-editor.org/rfc/rfc8032.html: section 5.1.3 decoding, section
// 5.1.7 verification, section 8.4 on malleability). The verifier underneath (OpenSSL through node:crypto) is not relied
// on to refuse degenerate inputs: a reviewer of this gate saw Node 22.16 accept a signature by the identity point. So
// we refuse, without any curve arithmetic, by comparing bytes with published constants:
//   - a public key or signature R whose y-coordinate is not reduced (y >= p), a non-canonical encoding;
//   - a public key or signature R that is one of the eight points of small order (orders 1, 2, 4 and 8, the identity
//     among them), in either sign; their y-coordinates are 1, p-1, 0 and the two below (the list libsodium refuses);
//   - a signature whose S, little-endian, is not below the group order L (RFC 8032 section 5.1.7 step 1).
const ED_P = 2n ** 255n - 19n;
const ED_L = 2n ** 252n + 27742317777372353535851937790883648493n;
const le = (b) => { let n = 0n; for (let i = b.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(b[i]); return n; };
const SMALL_ORDER_Y = new Set([0n, 1n, ED_P - 1n,
  le(Buffer.from("c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a", "hex")),
  le(Buffer.from("26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc05", "hex"))]);
// R5-02: an encoding can be canonical and still name no point at all. RFC 8032 section 5.1.3 decodes y by solving
// x^2 = (y^2 - 1) / (d y^2 + 1) mod p; when the right side is not a square there is no x, and the 32 bytes are not
// a point on the curve. We test exactly that (Euler's criterion), and the rule that x = 0 cannot carry a sign bit of 1.
// This only refuses encodings; it does not replace the verifier, which stays node:crypto. A point on the curve outside
// the prime-order subgroup (a "mixed-order" point, which OpenSSL accepts as a key) is refused by strictPointProblem of
// the release verifier (verifier/ed25519.mjs, [L]P must be the identity), called last below.
const ED_D = (-121665n * modPow(121666n, ED_P - 2n, ED_P)) % ED_P + ED_P;
function modPow(b, e, m) { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; }
/** True when the 32-byte encoding (y, sign of x) decodes to a point of the curve, by RFC 8032 section 5.1.3. */
export function onCurve(enc) {
  const sign = enc[31] >> 7;
  const b = Buffer.from(enc); b[31] &= 0x7f;
  const y = le(b);
  if (y >= ED_P) return false;
  const y2 = (y * y) % ED_P;
  const u = (y2 - 1n + ED_P) % ED_P;
  const v = (((ED_D % ED_P) * y2) % ED_P + 1n) % ED_P;
  const x2 = (u * modPow(v, ED_P - 2n, ED_P)) % ED_P;
  if (x2 === 0n) return sign === 0;
  return modPow(x2, (ED_P - 1n) / 2n, ED_P) === 1n;
}
/** Null for an acceptable 32-byte point encoding, else why it is refused. */
export function pointProblem(enc) {
  if (!enc || enc.length !== 32) return "not 32 bytes";
  const b = Buffer.from(enc); b[31] &= 0x7f; // drop the sign bit of x, keep y
  const y = le(b);
  if (y >= ED_P) return "a non-canonical encoding (y is not below p)";
  if (SMALL_ORDER_Y.has(y)) return "a point of small order (such as the identity)";
  if (!onCurve(enc)) return "not a point of the curve (no x exists for its y)";
  return strictPointProblem(enc);
}
/** Null for a signature whose R and S are strictly encoded, else why it is refused. */
export function signatureEncodingProblem(bytes) {
  const r = pointProblem(bytes.subarray(0, 32));
  if (r) return `its R is ${r}`;
  if (le(bytes.subarray(32, 64)) >= ED_L) return "its S is not below the group order L";
  return null;
}
/** The identifier of a signature for revocation: SHA-256 of its 64 decoded bytes, never of its text. */
export const signatureDigest = (sig) => { const b = signatureBytes(sig?.signature); return b ? crypto.createHash("sha256").update(b).digest("hex") : null; };
const EMPTY_TRUST = () => ({ schema: null, epoch: null, policy: null, reviewers: new Map(), sensitive: new Set(), revoked: new Set(), digest: null });

/**
 * Read the trust root against a closed schema. Returns { trust, errors }; any error stops a release. The file is read
 * once: the bytes that are parsed are the bytes whose SHA-256 is compared with the pin.
 */
export function loadTrust(file) {
  if (!file || !fs.existsSync(file)) return { trust: EMPTY_TRUST(), errors: [] };
  if (fs.lstatSync(file).isSymbolicLink()) return { trust: EMPTY_TRUST(), errors: ["trust root is a link"] };
  return parseTrust(fs.readFileSync(file));
}

/** The trust root from its bytes: pure, so the digest is always of exactly what was parsed. */
export function parseTrust(bytes) {
  const errors = [];
  const digest = crypto.createHash("sha256").update(bytes).digest("hex");
  const fail = (e) => ({ trust: { ...EMPTY_TRUST(), digest }, errors: [e] });
  let text; try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { return fail("trust root is not UTF-8 text"); }
  let t; try { t = parse(text, { uniqueKeys: true }); } catch { return fail("trust root does not parse (or repeats a key)"); }
  if (!t || typeof t !== "object" || Array.isArray(t)) return fail("trust root must be a mapping");
  for (const k of Object.keys(t)) if (!TRUST_KEYS.has(k)) errors.push(`trust root: unknown field ${k}`);
  if (t.schema !== TRUST_SCHEMA) errors.push(`trust root: schema must be ${TRUST_SCHEMA}${t.schema === 2 ? " (schema 2 had no epoch)" : ""}`);
  if (!Number.isInteger(t.epoch) || t.epoch < 1) errors.push("trust root: epoch is required: a whole number from 1, raised with every new trust root (R4-03)");
  if (!Number.isInteger(t.policy) || t.policy < 1) errors.push("trust root: policy must be a whole number from 1");
  if (!Array.isArray(t.reviewers)) errors.push("trust root: reviewers must be a list");
  const reviewers = new Map(), keys = new Map();
  for (const r of Array.isArray(t.reviewers) ? t.reviewers : []) {
    const at = `trust root reviewer ${r?.id ?? "?"}`;
    if (!r || typeof r !== "object" || Array.isArray(r)) { errors.push(`${at}: must be a mapping`); continue; }
    for (const k of Object.keys(r)) if (!REVIEWER_KEYS.has(k)) errors.push(`${at}: unknown field ${k}`);
    if (typeof r.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)) { errors.push(`${at}: needs an id of lower-case letters, digits and hyphens`); continue; }
    if (reviewers.has(r.id)) { errors.push(`${at}: enrolled twice`); continue; }
    if (typeof r.person !== "string" || !PERSON_RE.test(r.person)) { errors.push(`${at}: needs a person reference assigned by the founder, p- then lower-case letters, digits and hyphens`); continue; }
    if (typeof r.name !== "string" || !r.name.trim()) { errors.push(`${at}: name must be non-empty text (it may be a private reference)`); continue; }
    let key = null, raw = null;
    try {
      if (typeof r.public_key !== "string") throw new Error();
      const der = Buffer.from(r.public_key, "base64");
      key = crypto.createPublicKey({ key: der, format: "der", type: "spki" });
      if (key.asymmetricKeyType !== "ed25519" || der.toString("base64") !== r.public_key || !der.equals(key.export({ type: "spki", format: "der" }))) throw new Error();
      raw = Buffer.from(key.export({ format: "jwk" }).x, "base64url");
    } catch { errors.push(`${at}: public_key must be a canonical base64 Ed25519 SPKI key`); continue; }
    const bad = pointProblem(raw);
    if (bad) { errors.push(`${at}: public_key is ${bad}; no real key is, so it is refused`); continue; }
    const fp = sha(key.export({ type: "spki", format: "der" }));
    if (keys.has(fp)) { errors.push(`${at}: uses the same key as ${keys.get(fp)}; each enrolment needs its own key`); continue; }
    if (!Array.isArray(r.roles) || !r.roles.length || r.roles.some((x) => !REQUIRED_ROLES.includes(x)) || new Set(r.roles).size !== r.roles.length) { errors.push(`${at}: roles must be a list of ${REQUIRED_ROLES.join(", ")}`); continue; }
    if (!Array.isArray(r.courses) || !r.courses.length || r.courses.some((x) => typeof x !== "string" || !SCOPE_RE.test(x))) { errors.push(`${at}: courses must be a non-empty list of course codes, lab/<id>, or "*"`); continue; }
    const from = dayOf(r.valid_from), until = dayOf(r.valid_until);
    if (!isDay(from) || !isDay(until) || from > until) { errors.push(`${at}: valid_from and valid_until must be real days, in order`); continue; }
    keys.set(fp, r.id);
    reviewers.set(r.id, { id: r.id, person: r.person, name: r.name, roles: r.roles, key, fingerprint: fp, valid_from: from, valid_until: until, courses: r.courses });
  }
  // Both lists are required, so that leaving one out is an error and never silently means "none".
  const sensitive = new Set();
  if (!Array.isArray(t.two_subject_reviews) || t.two_subject_reviews.some((x) => typeof x !== "string" || !SCOPE_RE.test(x) || x === "*")) errors.push("trust root: two_subject_reviews is required: a list (empty if none) of course codes or lab/<id>");
  else for (const x of t.two_subject_reviews) sensitive.add(x);
  if (sensitive.size !== (Array.isArray(t.two_subject_reviews) ? t.two_subject_reviews.length : 0) && Array.isArray(t.two_subject_reviews) && errors.every((e) => !e.includes("two_subject_reviews"))) errors.push("trust root: two_subject_reviews names a unit twice");
  const revoked = new Set();
  if (!Array.isArray(t.revoked)) errors.push("trust root: revoked is required: a list, empty if nothing is revoked");
  else for (const x of t.revoked) {
    // R5-01: the digest must BE a string of 64 hex characters, not something that turns into one (a list of one
    // string, for example, would pass a String() test and then never match a signature).
    if (!x || typeof x !== "object" || Array.isArray(x) || Object.keys(x).some((k) => !REVOKED_KEYS.has(k)) || typeof x.signature_sha256 !== "string" || !HEX64.test(x.signature_sha256) || typeof x.reason !== "string" || !x.reason.trim()) errors.push("trust root: each revocation is { signature_sha256: <64 hex>, reason: <non-empty text> }");
    else if (revoked.has(x.signature_sha256)) errors.push("trust root: a signature is revoked twice");
    else revoked.add(x.signature_sha256);
  }
  return { trust: { schema: t.schema ?? null, epoch: Number.isInteger(t.epoch) ? t.epoch : null, policy: t.policy ?? null, reviewers, sensitive, revoked, digest }, errors };
}

/** Read the registry. Returns { records: Map<unit, record>, errors: [] }; a malformed record is an error, never a pass. */
export function loadApprovals(dir = APPROVALS) {
  const records = new Map(), errors = [];
  if (!fs.existsSync(dir)) return { records, errors };
  if (fs.lstatSync(dir).isSymbolicLink()) return { records, errors: ["the registry folder is a link"] };
  const alias = aliasProblem(dir);
  if (alias) return { records, errors: [`the registry folder is reached through a link or junction: ${alias}`] };
  const walk = (d, parts) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const at = [...parts, e.name].join("/");
      if (/[\\:]/.test(e.name) || e.name !== e.name.normalize("NFC")) { errors.push(`${at}: a name with a backslash, colon or unnormalised characters is not allowed`); continue; }
      const f = path.join(d, e.name);
      if (e.isSymbolicLink()) errors.push(`${at}: links are not allowed in the registry`);
      else if (e.isDirectory()) walk(f, [...parts, e.name]);
      else if (!e.isFile()) errors.push(`${at}: not a regular file`);
      else if (!e.name.endsWith(".yaml")) errors.push(`${at}: only .yaml records belong in the registry`);
      else if (fs.lstatSync(f).nlink > 1) errors.push(`${at}: a record may not have more than one name (a hard link)`);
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
  if (typeof unit !== "string" || !UNIT_RE.test(unit)) return ["no unit given: the caller must say which unit the record is to approve"];
  if (!rec) return ["no approval record"];
  if (!trust || !trust.reviewers.size) return ["no trust root: no reviewer is enrolled, so nothing can be approved"];
  if (rec.unit !== unit) p.push(`the record is for ${rec.unit}, not ${unit}`);
  if (!KINDS.has(rec.kind) || rec.kind !== kind) p.push(`kind must be ${kind}`);
  if (!DECISIONS.has(rec.decision)) p.push(`decision must be one of ${[...DECISIONS].join(", ")}`);
  else if (rec.decision !== "approved") p.push(`decision is ${rec.decision}`);
  if (rec.locale !== locale) p.push(`locale is ${rec.locale ?? "missing"}, the unit is ${locale}`);
  if (!Number.isInteger(rec.revision) || rec.revision < 1) p.push("revision must be a whole number from 1");
  if (rec.policy !== trust.policy) p.push(`policy is ${rec.policy ?? "missing"}, the trust root's is ${trust.policy}`);
  if (rec.rights !== "cleared") p.push("rights are not recorded as cleared");
  if (rec.notes !== undefined && rec.notes !== null && typeof rec.notes !== "string") p.push("notes must be text");
  // Each file is checked and hashed from one read (snapshot), never checked once and read again.
  const cs = snapshot(contentFile);
  if (cs.problem) p.push(cs.problem.replace("a source it rests on is", "the unit's own file is"));
  else if (!HEX64.test(String(rec.content_sha256)) || rec.content_sha256 !== cs.hash) p.push("the text has changed since it was approved");
  const ss = sourceFiles.map(snapshot), sp = ss.filter((s) => s.problem).map((s) => s.problem);
  if (sp.length) p.push(...sp);
  else if (!HEX64.test(String(rec.sources_sha256)) || rec.sources_sha256 !== sourcesLine(ss)) p.push("a source it rests on has changed since it was approved");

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
    const enc = signatureEncodingProblem(bytes);
    if (enc) { p.push(`${at}: the signature is not strictly encoded: ${enc}`); return; }
    if (trust.revoked?.has(signatureDigest(s))) { p.push(`${at}: this signature has been revoked`); return; }
    let ok = false;
    try { ok = crypto.verify(null, Buffer.from(envelope(rec, s)), r.key, bytes); } catch { ok = false; }
    if (!ok) { p.push(`${at}: the signature does not match this record`); return; }
    good.push({ ...s, fingerprint: r.fingerprint, person: r.person });
  });
  // Independence is counted by person, never by key or id: one person enrolled under several keys or ids (a rotation,
  // or one key per role) fills one slot only.
  const byRole = (role) => good.filter((s) => s.role === role);
  for (const role of REQUIRED_ROLES) if (!byRole(role).length) p.push(`no valid ${role} signature`);
  const need = trust.sensitive.has(code) || trust.sensitive.has(unitId) ? 2 : 1;
  if (need > 1 && new Set(byRole("subject").map((s) => s.person)).size < need) p.push(`this unit is sensitive: it needs ${need} independent subject reviewers`);
  const people = good.map((s) => s.person);
  if (new Set(people).size !== people.length) p.push("one person signed more than once; each role needs a different person");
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
