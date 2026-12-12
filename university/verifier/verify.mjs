#!/usr/bin/env node
// The release verifier of Open Islamic Education: a PROTOTYPE, run only on synthetic fixtures (fifth review, R4-11,
// R5-03, R5-06, task 3 of B1). Nothing in the repository runs it before a deploy yet; see README.md in this folder.
//
// What it decides: whether ONE packed candidate artifact may be activated in ONE environment, now. It authorises only
// what a separate, signed release intent names:
//   - the exact artifact digest (every file's path, size and SHA-256, computed here from the bytes on disk, never read
//     from a manifest the artifact carries), so recomputing the artifact's own hashes after a change does not help;
//   - the target (release or preview), the full commit, the environment and a time window;
//   - for a release, the SHA-256 of the build's release-manifest.json and the trust epoch and trust-root SHA-256 the
//     approvals were checked under.
// The intent must carry signatures from the release authority (a key set pinned by its SHA-256 outside the repository,
// never an author's key), and the authority and the trust root must not be older than the newest the verifier's own
// state has seen: a monotonic epoch, so a replayed older trust root or authority is refused (R4-03).
//
// Independence: this file imports only node:* and ./ed25519.mjs. It shares no code with the build (university/tools),
// the packer or the host (workers/university), so a change there cannot change what is verified here. The protected
// job loads this folder through pinned.mjs, which refuses to run it unless its digest equals a pin held outside the
// repository.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rawPublicKey, strictPointProblem, strictSignatureProblem } from "./ed25519.mjs";

export const VERIFIER = "oie-release-verifier/0.1-prototype";
export const INTENT_FORMAT = "oie.release-intent";
export const INTENT_PURPOSE = "open-islamic-education/release-intent/v1";
export const AUTHORITY_FORMAT = "oie.release-authority";
export const STATE_FORMAT = "oie.verifier-state";
export const ARTIFACT_DIGEST_V1 = "oie.artifact/v1";
export const DEPLOY_MANIFEST = "deploy-manifest.json";
export const RELEASE_MANIFEST = "release-manifest.json";
export const PREVIEW_MARK = "PREVIEW-NOT-FOR-RELEASE.txt";
export const PACK_FORMAT = "im.university.release";
export const ENVIRONMENTS = ["production", "uat"];
const TARGETS = ["release", "preview"];
const HEX64 = /^[0-9a-f]{64}$/, HEX40 = /^[0-9a-f]{40}$/, HEX32 = /^[0-9a-f]{32}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const MAX_FILES = 100_000, MAX_BYTES = 1024 * 1024 * 1024, MAX_WINDOW_MS = 7 * 24 * 3600 * 1000;

export const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
// R6-05: an epoch or a threshold is a safe integer with an operational ceiling, so it can always be raised by one and
// compared exactly (9007199254740992 is refused: JavaScript cannot tell it from the next number).
export const MAX_WHOLE = 2 ** 31 - 1;
const isWhole = (v, min = 1) => Number.isSafeInteger(v) && v >= min && v <= MAX_WHOLE;
const isTime = (s) => typeof s === "string" && ISO.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().replace(".000Z", "Z") === s;
/** JSON with every object's keys sorted: the one spelling that is signed. */
export const canonicalJson = (v) => JSON.stringify(sortKeys(v));
const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : isObj(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v);
const closed = (o, keys, at, problems) => { for (const k of Object.keys(o)) if (!keys.includes(k)) problems.push(`${at}: unknown field ${k}`); };
/** Strict JSON from bytes: UTF-8, parses, and no key repeated (JSON.parse keeps the last silently). */
export function strictJson(bytes, what) {
  let text;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { return { problem: `${what} is not UTF-8 text` }; }
  let value;
  try { value = JSON.parse(text); } catch { return { problem: `${what} is not JSON` }; }
  if (repeatsKey(text)) return { problem: `${what} repeats a key in an object` };
  return { value };
}
/** True if some object of a (valid) JSON text names a key twice, compared after decoding escapes. */
function repeatsKey(text) {
  const stack = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "{") stack.push(new Set());
    else if (c === "[") stack.push(null);
    else if (c === "}" || c === "]") stack.pop();
    else if (c === '"') {
      let j = i + 1;
      while (text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      const raw = text.slice(i, j + 1);
      i = j;
      let k = j + 1;
      while (/\s/.test(text[k] ?? "")) k++;
      const top = stack[stack.length - 1];
      if (text[k] === ":" && top) { const key = JSON.parse(raw); if (top.has(key)) return true; top.add(key); }
    }
  }
  return false;
}

// ---------------------------------------------------------------------------------------------------------------------
// The artifact: read once, from plain files only.

const canon = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
// R6-07: also a Windows device name (CON.txt), and an extension with capitals (draft.HTML), which one host serves as a
// page and a check by suffix would not see as one.
const DEVICE = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i;
const badName = (n) => /[\\:*?"<>|\u0000-\u001f]/.test(n) || n === "." || n === ".." || /[. ]$/.test(n) || n !== n.normalize("NFC") || DEVICE.test(n) || /\.[^.]*[A-Z][^.]*$/.test(n);

/**
 * Every file of an artifact folder, as bytes, by path. Refused before anything is read: a link or junction anywhere
 * (the folder itself, an ancestor, an entry), a hard link, a device, pipe or socket, a name Windows or the host could
 * read two ways, and two names that differ only by case. Each file is hashed from the one open handle it was checked
 * on (R5-16): the bytes returned are the bytes judged.
 */
export function readArtifact(dir) {
  const problems = [], files = new Map();
  const root = path.resolve(dir);
  let st;
  try { st = fs.lstatSync(root); } catch { return { files, problems: [`the artifact folder ${root} does not exist`] }; }
  if (st.isSymbolicLink() || !st.isDirectory()) return { files, problems: [`the artifact folder is not a plain folder`] };
  let real;
  try { real = fs.realpathSync.native(root); } catch { return { files, problems: ["the artifact folder cannot be resolved"] }; }
  if (canon(real) !== canon(root)) return { files, problems: [`the artifact folder is reached through a link or junction (${root} is really ${real})`] };
  const seen = new Set();
  let total = 0;
  const visit = (abs, rel) => {
    for (const e of fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (badName(e.name)) { problems.push(`${r}: a name with a reserved character, a trailing dot or space, or unnormalised text`); continue; }
      if (seen.has(r.toLowerCase())) { problems.push(`${r}: two names differ only by case`); continue; }
      seen.add(r.toLowerCase());
      const p = path.join(abs, e.name);
      const s = fs.lstatSync(p);
      if (s.isSymbolicLink()) { problems.push(`${r} is a link`); continue; }
      if (s.isDirectory()) { visit(p, r); continue; }
      if (!s.isFile()) { problems.push(`${r} is not a plain file`); continue; }
      if (s.nlink > 1) { problems.push(`${r} has more than one name (a hard link)`); continue; }
      let fd;
      try { fd = fs.openSync(p, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0)); } catch { problems.push(`${r} cannot be opened`); continue; }
      try {
        const f = fs.fstatSync(fd);
        if (!f.isFile() || f.ino !== s.ino || f.dev !== s.dev || f.nlink > 1) { problems.push(`${r} changed while it was being checked`); continue; }
        const bytes = fs.readFileSync(fd);
        total += bytes.length;
        if (files.size >= MAX_FILES || total > MAX_BYTES) { problems.push("the artifact is larger than the verifier accepts"); return; }
        files.set(r, bytes);
      } finally { fs.closeSync(fd); }
    }
  };
  visit(root, "");
  return { files, problems };
}

/** The artifact's identity: SHA-256 over every file's path, size and SHA-256, sorted by path. Nothing else counts. */
export function artifactDigest(files) {
  const lines = [...files.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).map((p) => `${p}\t${files.get(p).length}\t${sha256(files.get(p))}\n`);
  return sha256(`${ARTIFACT_DIGEST_V1}\n${lines.join("")}`);
}

// ---------------------------------------------------------------------------------------------------------------------
// The release authority, the verifier's state and the intent.

/** The release authority from its bytes: { authority, sha256, problems }. Closed schema. */
export function parseAuthority(bytes) {
  const problems = [];
  const digest = sha256(bytes);
  const j = strictJson(bytes, "the release authority");
  if (j.problem) return { authority: null, sha256: digest, problems: [j.problem] };
  const a = j.value;
  if (!isObj(a)) return { authority: null, sha256: digest, problems: ["the release authority must be an object"] };
  closed(a, ["format", "version", "epoch", "threshold", "signers", "withdrawn_artifacts", "note"], "authority", problems);
  if (a.format !== AUTHORITY_FORMAT || a.version !== 1) problems.push(`authority: format must be ${AUTHORITY_FORMAT} version 1`);
  if (!isWhole(a.epoch)) problems.push("authority: epoch must be a whole number from 1");
  if (!isWhole(a.threshold)) problems.push("authority: threshold must be a whole number from 1");
  if (a.note !== undefined && typeof a.note !== "string") problems.push("authority: note must be text");
  const signers = new Map(), raws = new Set();
  if (!Array.isArray(a.signers) || !a.signers.length) problems.push("authority: signers must be a non-empty list");
  for (const s of Array.isArray(a.signers) ? a.signers : []) {
    if (!isObj(s)) { problems.push("authority: a signer must be an object"); continue; }
    closed(s, ["id", "public_key"], `authority signer ${s.id ?? "?"}`, problems);
    if (typeof s.id !== "string" || !ID.test(s.id)) { problems.push("authority: a signer needs an id of lower-case letters, digits and hyphens"); continue; }
    if (signers.has(s.id)) { problems.push(`authority: signer ${s.id} is named twice`); continue; }
    const k = rawPublicKey(s.public_key);
    if (!k) { problems.push(`authority signer ${s.id}: public_key must be a canonical base64 Ed25519 SPKI key`); continue; }
    const bad = strictPointProblem(k.raw);
    if (bad) { problems.push(`authority signer ${s.id}: public_key is ${bad}`); continue; }
    if (raws.has(k.raw.toString("hex"))) { problems.push(`authority signer ${s.id}: the same key as another signer`); continue; }
    raws.add(k.raw.toString("hex"));
    signers.set(s.id, k.key);
  }
  if (isWhole(a.threshold) && a.threshold > signers.size) problems.push("authority: threshold is larger than the number of signers");
  const withdrawn = new Set();
  if (!Array.isArray(a.withdrawn_artifacts) || a.withdrawn_artifacts.some((x) => typeof x !== "string" || !HEX64.test(x))) problems.push("authority: withdrawn_artifacts must be a list (empty if none) of artifact digests");
  else for (const x of a.withdrawn_artifacts) withdrawn.add(x);
  return { authority: problems.length ? null : { epoch: a.epoch, threshold: a.threshold, signers, withdrawn }, sha256: digest, problems };
}

/** The state the protected job keeps between runs: the newest authority and trust root it has accepted. */
export const INITIAL_STATE = Object.freeze({ format: STATE_FORMAT, version: 1, authority_epoch: 0, authority_sha256: null, trust_epoch: 0, trust_sha256: null });
export function parseState(value) {
  const problems = [];
  if (!isObj(value)) return { state: null, problems: ["the verifier state must be an object (start from INITIAL_STATE)"] };
  closed(value, Object.keys(INITIAL_STATE), "state", problems);
  if (value.format !== STATE_FORMAT || value.version !== 1) problems.push(`state: format must be ${STATE_FORMAT} version 1`);
  for (const k of ["authority", "trust"]) {
    const e = value[`${k}_epoch`], h = value[`${k}_sha256`];
    if (!isWhole(e, 0)) problems.push(`state: ${k}_epoch must be a whole number from 0`);
    else if (e === 0 ? h !== null : typeof h !== "string" || !HEX64.test(h)) problems.push(`state: ${k}_sha256 must be null at epoch 0 and a digest after`);
  }
  return { state: problems.length ? null : { ...value }, problems };
}

const INTENT_KEYS = ["format", "version", "intent_id", "environment", "target", "artifact_sha256", "release_manifest_sha256", "commit", "trust_epoch", "trust_sha256", "authority_epoch", "not_before", "not_after", "note", "signatures"];
/** The exact bytes one signer signs: the purpose, the intent without its signatures, and the signer's id. */
export function intentMessage(intent, signer) {
  const body = Object.fromEntries(Object.entries(intent).filter(([k]) => k !== "signatures"));
  return Buffer.from(canonicalJson({ purpose: INTENT_PURPOSE, intent: body, signer }));
}
/** The schema of an intent: { problems }. */
export function intentSchemaProblems(i) {
  const p = [];
  if (!isObj(i)) return ["the intent must be an object"];
  closed(i, INTENT_KEYS, "intent", p);
  if (i.format !== INTENT_FORMAT || i.version !== 1) p.push(`intent: format must be ${INTENT_FORMAT} version 1`);
  if (typeof i.intent_id !== "string" || !HEX32.test(i.intent_id)) p.push("intent: intent_id must be 32 hex characters");
  if (!ENVIRONMENTS.includes(i.environment)) p.push(`intent: environment must be one of ${ENVIRONMENTS.join(", ")}`);
  if (!TARGETS.includes(i.target)) p.push("intent: target must be release or preview");
  if (typeof i.artifact_sha256 !== "string" || !HEX64.test(i.artifact_sha256)) p.push("intent: artifact_sha256 must be a SHA-256");
  if (typeof i.commit !== "string" || !HEX40.test(i.commit)) p.push("intent: commit must be a full 40-character commit hash");
  if (!isWhole(i.authority_epoch)) p.push("intent: authority_epoch must be a whole number from 1");
  if (i.target === "release") {
    if (typeof i.release_manifest_sha256 !== "string" || !HEX64.test(i.release_manifest_sha256)) p.push("intent: a release names the SHA-256 of its release-manifest.json");
    if (!isWhole(i.trust_epoch)) p.push("intent: a release names the trust epoch its approvals were checked under");
    if (typeof i.trust_sha256 !== "string" || !HEX64.test(i.trust_sha256)) p.push("intent: a release names the SHA-256 of its trust root");
  } else if (i.target === "preview" && (i.release_manifest_sha256 !== null || i.trust_epoch !== null || i.trust_sha256 !== null)) {
    p.push("intent: a preview carries no approval: release_manifest_sha256, trust_epoch and trust_sha256 must be null");
  }
  if (!isTime(i.not_before) || !isTime(i.not_after)) p.push("intent: not_before and not_after must be UTC times, YYYY-MM-DDTHH:MM:SSZ");
  else if (!(Date.parse(i.not_after) > Date.parse(i.not_before)) || Date.parse(i.not_after) - Date.parse(i.not_before) > MAX_WINDOW_MS) p.push("intent: the window must be positive and at most seven days");
  if (i.note !== undefined && typeof i.note !== "string") p.push("intent: note must be text");
  if (!Array.isArray(i.signatures) || !i.signatures.length) p.push("intent: signatures must be a non-empty list");
  return p;
}

function signatureProblems(intent, authority) {
  const p = [], good = new Set();
  (Array.isArray(intent.signatures) ? intent.signatures : []).forEach((s, n) => {
    const at = `intent signature ${n + 1}`;
    if (!isObj(s)) { p.push(`${at}: malformed`); return; }
    for (const k of Object.keys(s)) if (k !== "signer" && k !== "signature") p.push(`${at}: unknown field ${k}`);
    const key = authority.signers.get(s.signer);
    if (!key) { p.push(`${at}: ${String(s.signer)} is not a signer of the release authority`); return; }
    if (typeof s.signature !== "string" || !/^[A-Za-z0-9+/]{86}==$/.test(s.signature)) { p.push(`${at}: the signature must be canonical base64 of 64 bytes`); return; }
    const bytes = Buffer.from(s.signature, "base64");
    if (bytes.length !== 64 || bytes.toString("base64") !== s.signature) { p.push(`${at}: the signature must be canonical base64 of 64 bytes`); return; }
    const enc = strictSignatureProblem(bytes);
    if (enc) { p.push(`${at}: the signature is not strictly encoded: ${enc}`); return; }
    let ok = false;
    try { ok = crypto.verify(null, intentMessage(intent, s.signer), key, bytes); } catch { ok = false; }
    if (!ok) { p.push(`${at}: the signature does not match this intent`); return; }
    if (good.has(s.signer)) { p.push(`${at}: ${s.signer} signed twice`); return; }
    good.add(s.signer);
  });
  if (good.size < authority.threshold) p.push(`the intent has ${good.size} valid signature(s) of the release authority; ${authority.threshold} are needed`);
  return p;
}

/** An epoch may stay or rise, never fall; at the same epoch the digest must be the one already accepted. */
function epochProblem(what, epoch, digest, seenEpoch, seenDigest) {
  if (epoch < seenEpoch) return `${what} epoch ${epoch} is older than epoch ${seenEpoch}, which this verifier has already accepted: a replay is refused`;
  if (epoch === seenEpoch && digest !== seenDigest) return `${what} epoch ${epoch} was already accepted with another digest: one epoch names one ${what}`;
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------
// The artifact's content, checked against the intent.

// R6-08: markup is read with comments removed, so a commented-out tag is not evidence; the robots tag must be in the
// head, and every robots tag there must say noindex (contradictory tags are refused).
const uncommented = (html) => html.replace(/<!--[\s\S]*?(?:-->|$)/g, "");
const htmlTarget = (html) => (uncommented(html).match(/<html\b[^>]*\bdata-target="([a-z]+)"/i) ?? [])[1] ?? null;
export function noindexProblem(html) {
  const head = (uncommented(html).match(/<head\b[^>]*>([\s\S]*?)<\/head>/i) ?? [])[1];
  if (head === undefined) return "has no head";
  const robots = head.match(/<meta\b[^>]*\bname\s*=\s*["']?robots["']?[^>]*>/gi) ?? [];
  if (!robots.length) return "has no robots tag in its head";
  if (robots.some((t) => !/\bcontent\s*=\s*["'][^"']*\bnoindex\b[^"']*["']/i.test(t))) return "has a robots tag that does not say noindex";
  return null;
}
const isHtml = (f) => /\.html?$/i.test(f);

function contentProblems(files, intent) {
  const p = [];
  const dm = files.get(DEPLOY_MANIFEST);
  if (!dm) return [`the artifact has no ${DEPLOY_MANIFEST}`];
  const j = strictJson(dm, DEPLOY_MANIFEST);
  if (j.problem) return [j.problem];
  const m = j.value;
  if (!isObj(m) || m.format !== PACK_FORMAT || m.version !== 1) return [`${DEPLOY_MANIFEST} is not ${PACK_FORMAT} version 1`];
  if (m.target !== intent.target) p.push(`the artifact is a ${m.target} build; the intent authorises a ${intent.target}`);
  if (m.commit !== intent.commit) p.push(`the artifact was packed from ${m.commit}; the intent names ${intent.commit}`);
  if (m.dirty !== false) p.push("the artifact was packed from a tree with uncommitted changes");
  if (typeof m.commitDate !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(m.commitDate) || Number.isNaN(Date.parse(m.commitDate))) p.push(`${DEPLOY_MANIFEST} has no commit date`);
  // The pack's own list must be exactly the folder: the verifier does not trust it, but a disagreement is a defect.
  const listed = new Map();
  for (const f of Array.isArray(m.files) ? m.files : []) {
    if (!isObj(f) || typeof f.path !== "string" || typeof f.sha256 !== "string" || !Number.isInteger(f.bytes)) { p.push(`${DEPLOY_MANIFEST}: a malformed file entry`); continue; }
    if (listed.has(f.path)) p.push(`${DEPLOY_MANIFEST} lists ${f.path} twice`);
    listed.set(f.path, f);
  }
  for (const [path_, bytes] of files) {
    if (path_ === DEPLOY_MANIFEST) continue;
    const f = listed.get(path_);
    if (!f) p.push(`${path_} is in the artifact and not in its ${DEPLOY_MANIFEST}`);
    else if (f.bytes !== bytes.length || f.sha256 !== sha256(bytes)) p.push(`${path_} does not match its ${DEPLOY_MANIFEST} entry`);
  }
  for (const path_ of listed.keys()) if (!files.has(path_)) p.push(`${path_} is in ${DEPLOY_MANIFEST} and not in the artifact`);
  for (const path_ of files.keys()) {
    if (/^_(headers|redirects)$/i.test(path_)) p.push(`${path_}: the host decides headers and redirects`);
    if (/\.map$/i.test(path_)) p.push(`${path_} is a source map`);
  }
  const html = [...files.keys()].filter(isHtml);
  if (!files.has("index.html") || !files.has("404.html")) p.push("the artifact has no index.html or no 404.html");

  if (intent.target === "preview") {
    if (!files.has(PREVIEW_MARK)) p.push(`a preview must carry ${PREVIEW_MARK}`);
    if (files.has(RELEASE_MANIFEST)) p.push(`a preview carries ${RELEASE_MANIFEST}`);
    for (const f of html) {
      const text = files.get(f).toString("utf8");
      if (htmlTarget(text) !== "preview") p.push(`${f} does not say it is a preview (data-target)`);
      const n = f !== "404.html" && noindexProblem(text);
      if (n) p.push(`${f} is a preview page that ${n}`);
    }
    return p;
  }

  // A release: the build's own manifest, bound byte for byte by the intent, and a closed list of what it shipped.
  if (files.has(PREVIEW_MARK)) p.push(`a release carries ${PREVIEW_MARK}`);
  const rmBytes = files.get(RELEASE_MANIFEST);
  if (!rmBytes) return [...p, `a release must carry the build's ${RELEASE_MANIFEST}`];
  if (sha256(rmBytes) !== intent.release_manifest_sha256) p.push(`${RELEASE_MANIFEST} is not the one the intent names`);
  const r = strictJson(rmBytes, RELEASE_MANIFEST);
  if (r.problem) return [...p, r.problem];
  const rm = r.value;
  if (!isObj(rm)) return [...p, `${RELEASE_MANIFEST} is not an object`];
  if (rm.trust_sha256 !== intent.trust_sha256) p.push(`${RELEASE_MANIFEST} was built under another trust root than the intent names`);
  if (rm.trust_epoch !== intent.trust_epoch) p.push(`${RELEASE_MANIFEST} was built under trust epoch ${rm.trust_epoch ?? "none"}; the intent names ${intent.trust_epoch}`);
  if (rm.commit !== intent.commit) p.push(`${RELEASE_MANIFEST} was built from ${rm.commit}; the intent names ${intent.commit}`);
  if (rm.working_tree_clean !== true) p.push(`${RELEASE_MANIFEST} says the build's working tree was not clean`);
  if (!Array.isArray(rm.units) || !rm.units.length || rm.units.some((u) => typeof u !== "string")) p.push(`${RELEASE_MANIFEST} lists no approved units`);
  const shipped = isObj(rm.files) ? rm.files : null;
  if (!shipped) return [...p, `${RELEASE_MANIFEST} lists no files`];
  for (const [path_, bytes] of files) {
    if (path_ === DEPLOY_MANIFEST || path_ === RELEASE_MANIFEST) continue;
    if (!(path_ in shipped)) p.push(`${path_} is not among the files the release build wrote`);
    else if (shipped[path_] !== sha256(bytes)) p.push(`${path_} is not the file the release build wrote`);
  }
  for (const path_ of Object.keys(shipped)) if (!files.has(path_) && path_ !== "_headers" && path_ !== "_redirects") p.push(`${path_} was written by the release build and is missing`);
  for (const f of html) if (htmlTarget(files.get(f).toString("utf8")) !== "release") p.push(`${f} does not say it is a release (data-target)`);
  return p;
}

/** The release id the host uses for a verified artifact: commit date, eleven characters of the commit, -p for a preview. */
export function releaseIdOf(commitDate, commit, target) {
  return `${String(commitDate).slice(0, 10).replaceAll("-", "")}-${String(commit).slice(0, 11)}${target === "preview" ? "-p" : ""}`;
}

/**
 * Verify one candidate. Inputs are bytes or objects the protected job read from places the authors cannot write:
 *   dir              the candidate artifact folder (a fresh copy of the downloaded artifact)
 *   intent           the signed release intent (bytes of a JSON file, or an object)
 *   authority        the release authority file (bytes) and authorityPin, its SHA-256 held outside the repository
 *   state            the verifier's state (the newest authority and trust epochs accepted so far)
 *   environment      where the candidate would go (production or uat)
 *   now              the time of the decision (a Date or ISO string)
 * Returns a machine-readable result: { ok, verifier, problems, artifact_sha256, ..., next_state }. The caller stores
 * next_state (with a compare-and-swap) only when ok is true and the activation really happens.
 */
export function verifyCandidate({ dir, intent, authority, authorityPin, state, environment, now = new Date() }) {
  const result = { verifier: VERIFIER, ok: false, environment, target: null, commit: null, release_id: null, artifact_sha256: null, intent_id: null, authority_epoch: null, trust_epoch: null, trust_sha256: null, problems: [], next_state: null };
  const problems = result.problems;
  const when = typeof now === "string" ? Date.parse(now) : now.getTime();
  if (!ENVIRONMENTS.includes(environment)) problems.push(`environment must be one of ${ENVIRONMENTS.join(", ")}`);

  // 1. The authority, pinned from outside.
  if (typeof authorityPin !== "string" || !HEX64.test(authorityPin)) { problems.push("no pin for the release authority: the protected environment must hold its SHA-256"); return result; }
  const auth = parseAuthority(Buffer.isBuffer(authority) ? authority : Buffer.from(String(authority ?? "")));
  if (auth.sha256 !== authorityPin) { problems.push("the release authority is not the one pinned by the protected environment"); return result; }
  if (auth.problems.length) { problems.push(...auth.problems); return result; }
  const st = parseState(state);
  if (st.problems.length) { problems.push(...st.problems); return result; }
  const aEpoch = epochProblem("release authority", auth.authority.epoch, auth.sha256, st.state.authority_epoch, st.state.authority_sha256);
  if (aEpoch) problems.push(aEpoch);

  // 2. The intent: schema, signatures, environment, window, and epochs.
  let i = intent;
  if (Buffer.isBuffer(intent) || typeof intent === "string") { const j = strictJson(Buffer.isBuffer(intent) ? intent : Buffer.from(intent), "the release intent"); if (j.problem) { problems.push(j.problem); return result; } i = j.value; }
  const schema = intentSchemaProblems(i);
  if (schema.length) { problems.push(...schema); return result; }
  Object.assign(result, { target: i.target, commit: i.commit, intent_id: i.intent_id, authority_epoch: i.authority_epoch, trust_epoch: i.trust_epoch, trust_sha256: i.trust_sha256 });
  problems.push(...signatureProblems(i, auth.authority));
  if (i.authority_epoch !== auth.authority.epoch) problems.push(`the intent was issued under authority epoch ${i.authority_epoch}; the authority is at epoch ${auth.authority.epoch}`);
  if (i.environment !== environment) problems.push(`the intent is for ${i.environment}, not ${environment}`);
  if (Number.isNaN(when)) problems.push("no valid time for the decision");
  else if (when < Date.parse(i.not_before)) problems.push("the intent is not valid yet");
  else if (when > Date.parse(i.not_after)) problems.push("the intent has expired");
  if (i.target === "release") { const t = epochProblem("trust root", i.trust_epoch, i.trust_sha256, st.state.trust_epoch, st.state.trust_sha256); if (t) problems.push(t); }
  if (auth.authority.withdrawn.has(i.artifact_sha256)) problems.push("the release authority has withdrawn this artifact");

  // 3. The artifact: its digest from the bytes on disk, then its content.
  const art = readArtifact(dir);
  if (art.problems.length) { problems.push(...art.problems); return result; }
  result.artifact_sha256 = artifactDigest(art.files);
  if (result.artifact_sha256 !== i.artifact_sha256) problems.push("the artifact is not the one the intent authorises (its digest differs)");
  problems.push(...contentProblems(art.files, i));
  try { const m = JSON.parse(art.files.get(DEPLOY_MANIFEST).toString("utf8")); result.release_id = releaseIdOf(m.commitDate, i.commit, i.target); } catch { /* reported above */ }

  result.ok = problems.length === 0;
  if (result.ok) result.next_state = { ...st.state, authority_epoch: auth.authority.epoch, authority_sha256: auth.sha256, ...(i.target === "release" ? { trust_epoch: i.trust_epoch, trust_sha256: i.trust_sha256 } : {}) };
  return result;
}

/**
 * Verify a pointer move (a release, a re-release or a rollback) against verified candidates. Both the release that
 * becomes current and the release the host may still answer from (previous: hashed chunks and fonts) must have been
 * verified now, under a current intent, and be of the same kind: a release never falls back to a preview's files
 * (H3, R5-05), and going back is a new authorisation, not storage maintenance (H2, R5-04).
 */
/**
 * R6-01: storage identity. A release id is made from the commit and its date, so two different artifacts packed from
 * one commit share it. The id may be stored once: `stored` is the artifact digest already held under the candidate's
 * id (null if none); the same digest again is idempotent, other bytes are refused. The protected publisher must apply
 * this with a create-only write (R6-10); this function is the rule, not the atomic store.
 */
export function identityProblem(stored, candidate) {
  if (stored === null || stored === undefined) return null;
  if (stored === candidate.artifact_sha256) return null;
  return `release ${candidate.release_id} already holds other bytes (${String(stored).slice(0, 12)}…): one id names one artifact`;
}

// R6-01, R6-02, R6-06 (sixth review): the pointer is a closed record. It names the full digest of each release it
// points at, so two different artifacts that share a release id (same commit, same date) cannot stand in for each
// other; it names the environment the caller expects, and a candidate verified for another environment is refused;
// it is never its own predecessor, and its time is a real UTC time. The host reads the same fields (format, version,
// current, previous, target, commit, updatedAt) and ignores the rest. Still missing: the pointer is not signed, and
// nothing stores a generation number with a compare-and-swap (R6-10, F21).
export const POINTER_FORMAT = "im.university.channel";
const POINTER_KEYS = ["format", "version", "environment", "current", "current_artifact_sha256", "previous", "previous_artifact_sha256", "target", "commit", "updatedAt"];
/** The pointer for a verified current release (and the verified release kept before it), set at `updatedAt`. */
export function pointerFor(current, previous, updatedAt) {
  return { format: POINTER_FORMAT, version: 1, environment: current.environment, current: current.release_id, current_artifact_sha256: current.artifact_sha256, previous: previous?.release_id ?? null, previous_artifact_sha256: previous?.artifact_sha256 ?? null, target: current.target, commit: current.commit, updatedAt };
}
export function verifyPointer(pointer, { current, previous = null, environment }) {
  const p = [];
  if (!isObj(pointer)) return ["the pointer must be an object"];
  if (!ENVIRONMENTS.includes(environment)) return [`the caller must name the environment (${ENVIRONMENTS.join(", ")}) the pointer is for`];
  if (!current?.ok) return ["the release the pointer names has not been verified"];
  closed(pointer, POINTER_KEYS, "pointer", p);
  for (const k of POINTER_KEYS) if (!(k in pointer)) p.push(`pointer: ${k} is missing`);
  if (pointer.format !== POINTER_FORMAT || pointer.version !== 1) p.push(`pointer: format must be ${POINTER_FORMAT} version 1`);
  if (pointer.environment !== environment) p.push(`the pointer is for ${pointer.environment}, not ${environment}`);
  if (current.environment !== environment) p.push(`the current release was verified for ${current.environment}, not ${environment}`);
  if (!isTime(pointer.updatedAt)) p.push("pointer: updatedAt must be a UTC time, YYYY-MM-DDTHH:MM:SSZ");
  if (pointer.current !== current.release_id) p.push(`the pointer names ${pointer.current}; the verified candidate is ${current.release_id}`);
  if (pointer.current_artifact_sha256 !== current.artifact_sha256) p.push("the pointer names other bytes than the verified candidate (its artifact digest differs)");
  if (pointer.target !== current.target) p.push(`the pointer says ${pointer.target}; the verified candidate is a ${current.target}`);
  if (pointer.commit !== current.commit) p.push("the pointer's commit is not the verified candidate's");
  if (pointer.previous !== null && pointer.previous !== undefined) {
    if (pointer.previous === pointer.current) p.push("a release cannot be its own predecessor");
    if (!previous?.ok) p.push(`the pointer keeps ${pointer.previous} as the release before, which has not been verified under a current intent`);
    else {
      if (previous.release_id !== pointer.previous) p.push(`the pointer keeps ${pointer.previous}; the verified release before is ${previous.release_id}`);
      if (pointer.previous_artifact_sha256 !== previous.artifact_sha256) p.push("the pointer names other bytes for the release before than the verified one");
      if (previous.artifact_sha256 === current.artifact_sha256) p.push("the release before is the same artifact as the current one");
      if (previous.target !== current.target) p.push(`a ${current.target} cannot keep a ${previous.target} as the release before: the host would answer from its files`);
      if (previous.environment !== environment) p.push("the release before was verified for another environment");
    }
  } else if (pointer.previous_artifact_sha256 !== null) p.push("pointer: previous_artifact_sha256 must be null when no release is kept before");
  return p;
}

// ---------------------------------------------------------------------------------------------------------------------
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const arg = (n) => { const k = process.argv.indexOf(`--${n}`); return k > 0 ? process.argv[k + 1] : undefined; };
  const need = ["artifact", "intent", "authority", "authority-sha256", "state", "environment"];
  if (need.some((n) => !arg(n))) {
    console.error("usage: node university/verifier/verify.mjs --artifact <dir> --intent <file> --authority <file> --authority-sha256 <hex> --state <file> --environment <production|uat> [--now <ISO time>] [--out <result.json>]");
    process.exit(2);
  }
  let state;
  try { state = JSON.parse(fs.readFileSync(arg("state"), "utf8")); } catch { state = null; }
  const result = verifyCandidate({ dir: arg("artifact"), intent: fs.readFileSync(arg("intent")), authority: fs.readFileSync(arg("authority")), authorityPin: arg("authority-sha256"), state, environment: arg("environment"), now: arg("now") ?? new Date() });
  const text = `${JSON.stringify(result, null, 1)}\n`;
  if (arg("out")) fs.writeFileSync(arg("out"), text, { flag: "wx" });
  else process.stdout.write(text);
  process.exit(result.ok ? 0 : 1);
}
