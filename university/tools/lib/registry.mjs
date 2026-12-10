// The evidence registry of the fifth independent review (section B3): works, editions, locators, translations,
// rights, evidence, claims, activities, assets and reviews, as one dependency graph per lesson packet.
//
// Three questions are kept apart, because the review asks that they never be confused:
//   1. Is the packet well formed?  The strict schema (registry/schema/packet.schema.json) and the graph edges.
//   2. Are its technical dependencies closed?  Every required byte object present and matching its digest, every
//      cited range present in those bytes, every rights record cleared, every claim supported at its stated scope.
//   3. Has a qualified human approved it?  Only a review signed with a key the founder enrolled in the trust root
//      counts. An AI check is recorded in machine_checks and never counts.
// A packet is release-eligible only when all three hold and it is not a synthetic test fixture. The validator only
// reads: it never changes a packet, a source byte or the frozen Qur'an records.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { UNI, quranFile } from "./lesson.mjs";
import { isDay, loadTrust, signatureBytes, signatureDigest } from "./approvals.mjs";

export const REGISTRY = path.join(UNI, "registry");
export const SCHEMA_FILE = path.join(REGISTRY, "schema", "packet.schema.json");
export const PACKETS = path.join(REGISTRY, "packets");
/** The content-addressed byte store: registry/objects/<sha256>. Never committed (source files stay out of git). */
export const OBJECTS = path.join(REGISTRY, "objects");
export const REVIEW_PURPOSE = "open-islamic-education/registry-review/v1";
export const MAX_PACKET_BYTES = 1 << 20;

/* ------------------------------------------------------------------------------------------------------------ */
/* 1. A strict interpreter for the subset of JSON Schema the packet schema uses. Any other keyword is refused,   */
/*    so the schema can never contain a rule that is silently ignored. Nothing is coerced.                       */
/* ------------------------------------------------------------------------------------------------------------ */

const KEYWORDS = new Set(["$schema", "$id", "$comment", "title", "description", "$defs", "$ref", "type", "properties", "required", "additionalProperties", "enum", "const", "pattern", "minLength", "maxLength", "minimum", "maximum", "items", "minItems", "maxItems", "uniqueItems", "oneOf", "format"]);
const TYPES = new Set(["object", "array", "string", "integer", "number", "boolean", "null"]);

const typeOf = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v);
const isPlain = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/** Compile a schema: check every keyword, then return validate(value) → list of problems (empty when valid). */
export function compileSchema(root) {
  const resolve = (s) => {
    if (s.$ref === undefined) return s;
    const m = /^#\/\$defs\/([A-Za-z0-9_]+)$/.exec(s.$ref);
    if (!m || !root.$defs || !root.$defs[m[1]]) throw new Error(`schema: unresolvable $ref ${s.$ref}`);
    return root.$defs[m[1]];
  };
  const check = (s, at) => {
    if (!isPlain(s)) throw new Error(`schema ${at}: must be an object`);
    for (const k of Object.keys(s)) if (!KEYWORDS.has(k)) throw new Error(`schema ${at}: unsupported keyword ${k}`);
    if (s.$ref !== undefined) { if (Object.keys(s).some((k) => k !== "$ref" && k !== "description")) throw new Error(`schema ${at}: $ref stands alone`); resolve(s); return; }
    if (s.type !== undefined && !TYPES.has(s.type)) throw new Error(`schema ${at}: type must be one name of ${[...TYPES]}`);
    if (s.properties !== undefined || s.type === "object") {
      if (s.additionalProperties !== false) throw new Error(`schema ${at}: every object is closed (additionalProperties: false)`);
      for (const [k, sub] of Object.entries(s.properties || {})) check(sub, `${at}.${k}`);
      for (const r of s.required || []) if (!(s.properties || {})[r]) throw new Error(`schema ${at}: required ${r} has no property`);
    }
    if (s.pattern !== undefined) new RegExp(s.pattern, "u");
    if (s.format !== undefined && !["date", "uri"].includes(s.format)) throw new Error(`schema ${at}: unsupported format ${s.format}`);
    if (s.items !== undefined) check(s.items, `${at}[]`);
    if (s.oneOf !== undefined) s.oneOf.forEach((b, i) => check(b, `${at}|${i}`));
    if (s.$defs !== undefined) for (const [k, sub] of Object.entries(s.$defs)) check(sub, `#/$defs/${k}`);
  };
  check(root, "#");

  /** The property whose const tells the branches of a oneOf apart, if there is one. */
  const discriminator = (branches) => {
    const first = branches[0].properties || {};
    for (const k of Object.keys(first)) if (branches.every((b) => b.properties?.[k]?.const !== undefined)) return k;
    return null;
  };
  const validate = (v, s0, at, out) => {
    const s = resolve(s0);
    if (s.oneOf) {
      const branches = s.oneOf.map(resolve), key = discriminator(branches);
      if (key && isPlain(v)) {
        const b = branches.find((x) => x.properties[key].const === v[key]);
        if (!b) { out.push(`${at}.${key}: must be one of ${branches.map((x) => JSON.stringify(x.properties[key].const)).join(", ")}`); return; }
        validate(v, b, at, out); return;
      }
      const passing = branches.filter((b) => { const e = []; validate(v, b, at, e); return !e.length; });
      if (passing.length !== 1) out.push(`${at}: must match exactly one of ${branches.length} forms`);
      return;
    }
    const t = typeOf(v);
    if (s.type !== undefined && !(t === s.type || (s.type === "number" && t === "integer"))) { out.push(`${at}: must be ${s.type}, not ${t}`); return; }
    if (s.const !== undefined && v !== s.const) { out.push(`${at}: must be ${JSON.stringify(s.const)}`); return; }
    if (s.enum !== undefined && !s.enum.includes(v)) { out.push(`${at}: must be one of ${s.enum.join(", ")}`); return; }
    if (t === "string") {
      const n = [...v].length;
      if (s.minLength !== undefined && n < s.minLength) out.push(`${at}: shorter than ${s.minLength}`);
      if (s.maxLength !== undefined && n > s.maxLength) out.push(`${at}: longer than ${s.maxLength}`);
      if (s.pattern !== undefined && !new RegExp(s.pattern, "u").test(v)) out.push(`${at}: does not match ${s.pattern}`);
      if (s.format === "date" && !isDay(v)) out.push(`${at}: must be a real day, YYYY-MM-DD`);
      if (s.format === "uri") { let ok = /^https?:\/\/[^\s]+$/.test(v); try { new URL(v); } catch { ok = false; } if (!ok) out.push(`${at}: must be an http(s) URL`); }
    }
    if (t === "integer" || t === "number") {
      if (s.minimum !== undefined && v < s.minimum) out.push(`${at}: below ${s.minimum}`);
      if (s.maximum !== undefined && v > s.maximum) out.push(`${at}: above ${s.maximum}`);
    }
    if (t === "array") {
      if (s.minItems !== undefined && v.length < s.minItems) out.push(`${at}: fewer than ${s.minItems} items`);
      if (s.maxItems !== undefined && v.length > s.maxItems) out.push(`${at}: more than ${s.maxItems} items`);
      if (s.uniqueItems && new Set(v.map((x) => JSON.stringify(x))).size !== v.length) out.push(`${at}: repeats an item`);
      if (s.items) v.forEach((x, i) => validate(x, s.items, `${at}[${i}]`, out));
    }
    if (t === "object") {
      if (!isPlain(v)) { out.push(`${at}: must be a plain mapping`); return; }
      for (const r of s.required || []) if (!Object.hasOwn(v, r)) out.push(`${at}: missing ${r}`);
      for (const [k, x] of Object.entries(v)) {
        if (s.properties && Object.hasOwn(s.properties, k)) validate(x, s.properties[k], `${at}.${k}`, out);
        else out.push(`${at}: unknown field ${k}`);
      }
    }
  };
  return (value) => { const out = []; validate(value, root, "$", out); return out; };
}

let compiled = null;
export const packetSchema = () => JSON.parse(fs.readFileSync(SCHEMA_FILE, "utf8"));
const schemaValidator = () => (compiled ??= compileSchema(packetSchema()));

/* ------------------------------------------------------------------------------------------------------------ */
/* 2. Reading a packet: bounded, UTF-8, YAML core schema, no repeated keys, no aliases, no coercion.            */
/* ------------------------------------------------------------------------------------------------------------ */

/** Parse packet bytes. Returns { packet, errors }. */
export function parsePacket(bytes) {
  if (bytes.length > MAX_PACKET_BYTES) return { packet: null, errors: [`packet is larger than ${MAX_PACKET_BYTES} bytes`] };
  let text; try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { return { packet: null, errors: ["packet is not UTF-8 text"] }; }
  let packet;
  try { packet = parse(text, { schema: "core", uniqueKeys: true, maxAliasCount: 0, prettyErrors: false }); }
  catch (e) { return { packet: null, errors: [`packet does not parse: ${String(e.message).split("\n")[0]}`] }; }
  return { packet, errors: [] };
}

/* ------------------------------------------------------------------------------------------------------------ */
/* 3. The graph: types, edges, digests.                                                                           */
/* ------------------------------------------------------------------------------------------------------------ */

const COLLECTIONS = { work: "works", edition: "editions", locator: "locators", translation: "translations", rights: "rights", evidence: "evidence", claim: "claims", activity: "activities", asset: "assets", review: "reviews" };
const typeOfId = (id) => String(id).split(".")[0];
/** The role whose signature a subject of each type needs. */
export const ROLE_FOR = { claim: "subject", translation: "subject", locator: "subject", evidence: "subject", asset: "subject", activity: "pedagogy", rights: "rights" };
const canonical = (v) => (Array.isArray(v) ? `[${v.map(canonical).join(",")}]` : isPlain(v) ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}` : JSON.stringify(v));
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
/** SHA-256 of a record's canonical JSON (keys sorted at every level). */
export const recordDigest = (rec) => sha(canonical(rec));

/** Index a schema-valid packet: Map id → { type, rec }. */
function indexPacket(p) {
  const byId = new Map(), errors = [];
  for (const [type, coll] of Object.entries(COLLECTIONS)) for (const rec of p[coll]) {
    if (byId.has(rec.id)) errors.push(`${rec.id}: id used twice`);
    else byId.set(rec.id, { type, rec });
  }
  return { byId, errors };
}

/** The ids a record depends on (its outgoing edges), excluding typed research relations between works. */
export function dependencies(type, rec, p) {
  switch (type) {
    case "edition": return [rec.work_id];
    case "locator": return [rec.edition_id];
    case "translation": return rec.state === "present" ? [...rec.source_locator_ids] : [];
    case "rights": return [rec.applies_to.id];
    case "evidence": return [...rec.locator_ids, ...rec.independence.depends_on_evidence_ids];
    case "claim": return [...rec.evidence_links.map((l) => l.evidence_id), ...rec.translation_ids, ...(rec.source_claim_id ? [rec.source_claim_id] : [])];
    case "activity": return ["required", "optional"].flatMap((k) => [...rec[k].claim_ids, ...rec[k].evidence_ids, ...rec[k].rights_ids, ...rec[k].asset_ids]);
    case "asset": return [...rec.derived_from];
    case "review": return [rec.subject.id];
    default: return [];
  }
}

/** Schema, then every graph edge, then cycles. Returns { ok, errors, graph }. */
export function checkPacket(packet, { courseOutcomes = null } = {}) {
  const errors = schemaValidator()(packet);
  if (errors.length) return { ok: false, errors, graph: null };
  const p = packet, { byId, errors: idErrors } = indexPacket(p);
  errors.push(...idErrors);
  const want = (from, id, types) => {
    const hit = byId.get(id);
    if (!hit) errors.push(`${from}: refers to ${id}, which is not in the packet`);
    else if (!types.includes(hit.type)) errors.push(`${from}: refers to ${id}, a ${hit.type}, where a ${types.join(" or ")} is needed`);
  };
  for (const w of p.works) for (const r of w.related_works) want(w.id, r.work_id, ["work"]);
  for (const e of p.editions) want(e.id, e.work_id, ["work"]);
  for (const l of p.locators) {
    want(l.id, l.edition_id, ["edition"]);
    if (l.target.kind === "line_range" && l.target.end_line < l.target.start_line) errors.push(`${l.id}: end_line is before start_line`);
    if (l.target.kind === "quran_verse" && !(l.canonical_reference)) errors.push(`${l.id}: a Qur'an verse locator is a canonical reference`);
  }
  for (const t of p.translations) if (t.state === "present") for (const id of t.source_locator_ids) want(t.id, id, ["locator"]);
  for (const r of p.rights) want(r.id, r.applies_to.id, [r.applies_to.type]);
  for (const e of p.evidence) {
    for (const id of e.locator_ids) want(e.id, id, ["locator"]);
    for (const id of e.independence.depends_on_evidence_ids) { want(e.id, id, ["evidence"]); if (id === e.id) errors.push(`${e.id}: depends on itself`); }
  }
  const lessonSha = (ref) => (ref.revision.state === "present" ? ref.revision.sha256_lf : null);
  for (const c of p.claims) {
    for (const l of c.evidence_links) want(c.id, l.evidence_id, ["evidence"]);
    for (const id of c.translation_ids) want(c.id, id, ["translation"]);
    if (c.source_claim_id) { want(c.id, c.source_claim_id, ["claim"]); if (c.locale_status === "original") errors.push(`${c.id}: a claim translated from another names its locale_status`); }
    else if (c.locale_status !== "original") errors.push(`${c.id}: locale_status ${c.locale_status} needs a source_claim_id`);
    if (c.lesson.lesson_id !== p.lesson.lesson_id || lessonSha(c.lesson) !== lessonSha(p.lesson)) errors.push(`${c.id}: names a lesson or lesson revision other than the packet's`);
    // No unlabelled quotation: a quotation in another language than the claim needs a real translation record.
    for (const l of c.evidence_links) {
      const ev = byId.get(l.evidence_id)?.rec;
      if (ev && ev.type === "exact_quotation" && ev.language !== c.language && !c.translation_ids.some((t) => byId.get(t)?.rec.state === "present"))
        errors.push(`${c.id}: quotes ${ev.id} (${ev.language}) in ${c.language} without a translation record`);
    }
  }
  for (const a of p.activities) {
    for (const k of ["required", "optional"]) {
      for (const id of a[k].claim_ids) want(`${a.id} ${k}`, id, ["claim"]);
      for (const id of a[k].evidence_ids) want(`${a.id} ${k}`, id, ["evidence"]);
      for (const id of a[k].rights_ids) want(`${a.id} ${k}`, id, ["rights"]);
      for (const id of a[k].asset_ids) want(`${a.id} ${k}`, id, ["asset"]);
    }
    if (a.lesson.lesson_id !== p.lesson.lesson_id || lessonSha(a.lesson) !== lessonSha(p.lesson)) errors.push(`${a.id}: names a lesson or lesson revision other than the packet's`);
    const outs = courseOutcomes ? courseOutcomes(p.lesson.lesson_id.slice(0, 6)) : null;
    if (outs) for (const o of a.outcome_ids) if (!outs.has(o)) errors.push(`${a.id}: outcome ${o} is not in the course specification`);
  }
  for (const a of p.assets) for (const id of a.derived_from) want(a.id, id, ["edition", "translation", "asset"]);
  for (const r of p.reviews) {
    want(r.id, r.subject.id, [r.subject.type]);
    if (ROLE_FOR[r.subject.type] !== r.role) errors.push(`${r.id}: a ${r.subject.type} is reviewed in the ${ROLE_FOR[r.subject.type]} role, not ${r.role}`);
    if (r.scope !== p.lesson.lesson_id.slice(0, 6)) errors.push(`${r.id}: scope must be the packet's course ${p.lesson.lesson_id.slice(0, 6)}`);
  }
  for (const m of p.machine_checks) if (!byId.has(m.subject_id)) errors.push(`${m.id}: refers to ${m.subject_id}, which is not in the packet`);
  // No cycles through dependency edges (research relations between works are not dependency edges).
  if (!errors.length) {
    const state = new Map();
    const visit = (id, trail) => {
      if (state.get(id) === 2) return;
      if (state.get(id) === 1) { errors.push(`cycle: ${[...trail, id].join(" -> ")}`); return; }
      state.set(id, 1);
      const { type, rec } = byId.get(id);
      for (const d of dependencies(type, rec, p)) if (byId.has(d)) visit(d, [...trail, id]);
      state.set(id, 2);
    };
    for (const id of byId.keys()) visit(id, []);
  }
  return { ok: errors.length === 0, errors, graph: errors.length ? null : { packet: p, byId } };
}

/** Digest of every record a subject depends on, transitively, with each record's own digest. */
export function dependencyDigest(graph, id) {
  const seen = new Map();
  const walk = (x) => {
    const hit = graph.byId.get(x);
    if (!hit) return;
    for (const d of dependencies(hit.type, hit.rec, graph.packet)) if (!seen.has(d) && graph.byId.has(d)) { seen.set(d, recordDigest(graph.byId.get(d).rec)); walk(d); }
  };
  walk(id);
  return sha(canonical([...seen.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))));
}

/** The exact fields a reviewer signs, keys sorted. */
export function reviewEnvelope(r) {
  const o = { purpose: REVIEW_PURPOSE, id: r.id, subject_type: r.subject.type, subject_id: r.subject.id, role: r.role, scope: r.scope, content_sha256: r.content_sha256, dependency_sha256: r.dependency_sha256, reviewer: r.reviewer, decision: r.decision, rationale: r.rationale, policy: r.policy, date: r.date };
  return canonical(o);
}

/* ------------------------------------------------------------------------------------------------------------ */
/* 4. Eligibility.                                                                                                */
/* ------------------------------------------------------------------------------------------------------------ */

/** Problems with one byte object in the store, or [] when its bytes are there and match. */
export function artifactProblems(art, objectsDir, what) {
  if (art.state !== "present") return [`${what}: bytes missing (${art.missing_reason})`];
  const f = path.join(objectsDir, art.sha256);
  let st; try { st = fs.lstatSync(f); } catch { return [`${what}: object ${art.sha256} is not in the store`]; }
  if (!st.isFile() || st.isSymbolicLink()) return [`${what}: object ${art.sha256} is not a plain file`];
  const bytes = fs.readFileSync(f);
  if (bytes.length !== art.byte_length) return [`${what}: object is ${bytes.length} bytes, the record says ${art.byte_length}`];
  if (sha(bytes) !== art.sha256) return [`${what}: object bytes do not match their SHA-256 (the source changed)`];
  return [];
}
const readObject = (art, objectsDir) => fs.readFileSync(path.join(objectsDir, art.sha256));

/** Default resolver of a Qur'an reference: the frozen Tanzil records the museum holds (read only). */
export const frozenQuran = (sura, aya) => fs.existsSync(quranFile(sura, aya));

/** Problems with the lesson revision, or []. The path is under curriculum/ and the digest is of LF-normalised text. */
export function lessonProblems(ref, root = UNI) {
  if (ref.revision.state !== "present") return [`lesson ${ref.lesson_id}: revision bytes missing (${ref.revision.missing_reason})`];
  const [, code, mm, ll] = /^([A-Z]{3}\d{3})-(\d\d)-(\d\d)$/.exec(ref.lesson_id);
  const expected = `curriculum/courses/${code}/lessons/${mm}-${ll}.en.md`;
  if (ref.revision.path !== expected) return [`lesson ${ref.lesson_id}: path must be ${expected}`];
  const f = path.join(root, ...expected.split("/"));
  if (!fs.existsSync(f)) return [`lesson ${ref.lesson_id}: ${expected} does not exist`];
  const text = fs.readFileSync(f).toString("utf8").replace(/\r\n/g, "\n");
  const len = Buffer.byteLength(text);
  if (sha(text) !== ref.revision.sha256_lf || len !== ref.revision.length_lf) return [`lesson ${ref.lesson_id}: the lesson file has changed since this revision was recorded`];
  return [];
}

/**
 * R6-13 (sixth review): a cleared status is not enough. Each use the programme makes of a source must be allowed by
 * name: hosting it locally (and offline), and adapting it (rewriting, translating, excerpting). Anything else —
 * not_allowed, conditional, pending or not_determined — blocks closure: an ambiguous scope is a denial until a person
 * resolves it. Share-alike must be known.
 */
export function usePermission(r) {
  const out = [];
  for (const use of ["local_hosting", "adaptation"]) {
    const v = r.requirements?.[use];
    if (v !== "allowed") out.push(`rights ${r.id}: ${use.replace("_", " ")} is ${v ?? "not stated"}, and the programme needs it allowed`);
  }
  if (r.requirements?.share_alike === "pending") out.push(`rights ${r.id}: whether share-alike applies is pending`);
  return out;
}

/** Item ids of every studio item bank (university/studio/<slug>/bank.yaml), read once. */
let bankIds = null;
export function bankItemExists(id) {
  if (!bankIds) {
    bankIds = new Set();
    const dir = path.join(UNI, "studio");
    for (const slug of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
      const f = path.join(dir, slug, "bank.yaml");
      if (!fs.existsSync(f)) continue;
      const b = parse(fs.readFileSync(f, "utf8"));
      for (const it of Array.isArray(b?.items) ? b.items : []) if (typeof it?.id === "string") bankIds.add(it.id);
    }
  }
  return bankIds.has(id);
}

/**
 * Decide eligibility. Options: objectsDir (the byte store), root (where lesson paths resolve), quranExists
 * (sura, aya) → boolean, trust (a parsed trust root, or null: nobody enrolled), today (YYYY-MM-DD).
 * Returns { ok, errors, technical: {closed, blockers}, human: {approved, blockers}, flags, eligible, blockers }.
 */
export function evaluatePacket(packet, { objectsDir = OBJECTS, root = UNI, quranExists = frozenQuran, trust = null, today = new Date().toISOString().slice(0, 10), courseOutcomes = null, itemExists = bankItemExists } = {}) {
  const checked = checkPacket(packet, { courseOutcomes });
  if (!checked.ok) return { ok: false, errors: checked.errors, technical: { closed: false, blockers: ["the packet is not valid"] }, human: { approved: false, blockers: ["the packet is not valid"] }, flags: [], eligible: false, blockers: ["the packet is not valid"] };
  const g = checked.graph, p = packet, get = (id) => g.byId.get(id), flags = [];
  const memo = new Map();

  /** Rights problems for an object and everything it is derived from. */
  const rightsFor = (id) => {
    const chain = new Set(), add = (x) => {
      if (chain.has(x) || !get(x)) return;
      chain.add(x);
      const { type, rec } = get(x);
      if (type === "edition") add(rec.work_id);
      if (type === "translation" && rec.state === "present") for (const l of rec.source_locator_ids) add(get(l).rec.edition_id);
      if (type === "asset") for (const d of rec.derived_from) add(d);
    };
    add(id);
    const out = [], own = p.rights.filter((r) => r.applies_to.id === id);
    const { type } = get(id);
    if ((type === "edition" || type === "translation" || type === "asset") && !own.length) out.push(`${id}: no rights record covers it (unknown rights)`);
    for (const r of p.rights.filter((r) => chain.has(r.applies_to.id))) {
      if (r.status !== "cleared") out.push(`${id}: rights ${r.id} is ${r.status}${r.applies_to.id === id ? "" : ` (on ${r.applies_to.id}, which it derives from)`}`);
      else out.push(...usePermission(r), ...technical(r.id));
    }
    return out;
  };

  /** Technical blockers of one record (memoised). */
  const technical = (id) => {
    if (memo.has(id)) return memo.get(id);
    memo.set(id, []); // cycles are refused earlier; this only stops re-entry
    const { type, rec } = get(id), out = [];
    switch (type) {
      case "work": break;
      case "edition":
        out.push(...artifactProblems(rec.artifact, objectsDir, `${id}`));
        if (rec.version_kind === "live_web_page" && rec.artifact.state === "present") flags.push(`${id}: a live, mutable page; only the snapshot whose digest is recorded is evidence`);
        out.push(...rightsFor(id));
        break;
      case "locator": {
        const ed = get(rec.edition_id).rec;
        out.push(...technical(rec.edition_id));
        if (rec.canonical_text.origin === "manual") { flags.push(`${id}: canonical text typed by hand; flagged for review, source left unchanged`); out.push(`${id}: manually authored canonical text needs review`); }
        if (rec.verification.state === "mismatch") out.push(`${id}: the recount or collation did not reproduce the cited value`);
        if (rec.target.kind === "quran_verse") {
          if (!quranExists(rec.target.sura, rec.target.aya)) out.push(`${id}: Qur'an ${rec.target.sura}:${rec.target.aya} does not resolve in the frozen index`);
        } else if (rec.target.kind === "line_range") {
          if (ed.artifact.state === "present" && !artifactProblems(ed.artifact, objectsDir, id).length) {
            const lines = readObject(ed.artifact, objectsDir).toString("utf8").replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n").length;
            if (rec.target.end_line > lines) out.push(`${id}: cited lines ${rec.target.start_line}-${rec.target.end_line} are not in the edition (it has ${lines} lines)`);
          }
        } else if (rec.verification.state !== "reproduced") out.push(`${id}: ${rec.target.kind} locator not yet recounted or collated against the edition's bytes`);
        else if (ed.artifact.state !== "present" || rec.verification.against_sha256 !== ed.artifact.sha256) out.push(`${id}: the recount was made against other bytes than the edition's`);
        break;
      }
      case "translation":
        if (rec.state === "present") {
          out.push(...artifactProblems(rec.artifact, objectsDir, id));
          for (const l of rec.source_locator_ids) out.push(...technical(l));
          out.push(...rightsFor(id));
          if (rec.verification !== "checked") out.push(`${id}: translation not yet checked against its source`);
        }
        break;
      case "rights":
        if (rec.status === "cleared") out.push(...artifactProblems(rec.evidence.copy, objectsDir, `${id} licence evidence`));
        break;
      case "evidence":
        for (const l of rec.locator_ids) out.push(...technical(l));
        break;
      case "asset":
        out.push(...artifactProblems(rec.artifact, objectsDir, id));
        for (const d of rec.derived_from) out.push(...technical(d));
        out.push(...rightsFor(id));
        break;
      case "claim": {
        if (rec.status === "withdrawn") out.push(`${id}: withdrawn`);
        if (rec.disposition === "pending" || rec.disposition === "remove") out.push(`${id}: disposition is ${rec.disposition}`);
        if (rec.source_claim_id && rec.locale_status !== "translated_human_checked") out.push(`${id}: translated from ${rec.source_claim_id}, locale status ${rec.locale_status}: stays pending`);
        for (const t of rec.translation_ids) out.push(...technical(t));
        const links = rec.evidence_links;
        for (const l of links) if (l.relation === "contradicts") out.push(`${id}: ${l.evidence_id} contradicts it; the conflict must be resolved, not hidden`);
        const supporting = links.filter((l) => l.relation === "supports").map((l) => l.evidence_id);
        const closed = supporting.filter((e) => !technical(e).length);
        for (const e of supporting) out.push(...technical(e));
        if (!supporting.length) out.push(`${id}: no evidence supports it at its stated scope (${links.map((l) => l.relation).join(", ")})`);
        const n = independentCount(closed);
        if (supporting.length && n < rec.independent_witnesses_required) out.push(`${id}: needs ${rec.independent_witnesses_required} independent witness(es), has ${n} (dependent witnesses count once)`);
        break;
      }
      case "activity": {
        for (const c of rec.required.claim_ids) {
          const cl = get(c).rec;
          if (cl.language !== rec.locale) out.push(`${id}: required claim ${c} is in ${cl.language}, the activity in ${rec.locale}: untranslated, stays pending`);
          out.push(...technical(c));
        }
        for (const e of rec.required.evidence_ids) out.push(...technical(e));
        for (const r of rec.required.rights_ids) { const rr = get(r).rec; if (rr.status !== "cleared") out.push(`${id}: required rights ${r} is ${rr.status}`); out.push(...technical(r)); }
        for (const a of rec.required.asset_ids) out.push(...technical(a));
        if (rec.assessment.state !== "linked") out.push(`${id}: no assessment linked (${rec.assessment.missing_reason})`);
        // R6-14: a linked item must exist in a real item bank; a name alone closes nothing.
        else for (const it of [...rec.assessment.item_ids, ...rec.assessment.rubric_ids]) if (!itemExists(it)) out.push(`${id}: assessment item ${it} is not in any item bank`);
        break;
      }
      default: break;
    }
    const uniq = [...new Set(out)];
    memo.set(id, uniq);
    return uniq;
  };

  /** Witnesses are dependent when one depends on the other, they share an edition or a work, or their works are related by derivation. */
  const worksOf = (eid) => new Set(get(eid).rec.locator_ids.map((l) => get(get(l).rec.edition_id).rec.work_id));
  const editionsOf = (eid) => new Set(get(eid).rec.locator_ids.map((l) => get(l).rec.edition_id));
  const dependsClosure = (eid, acc = new Set()) => { for (const d of get(eid).rec.independence.depends_on_evidence_ids) if (!acc.has(d)) { acc.add(d); dependsClosure(d, acc); } return acc; };
  const DERIVED = new Set(["derives_from", "translation_of", "abridgement_of", "commentary_on", "distribution_of"]);
  const worksRelated = (a, b) => a === b || [[a, b], [b, a]].some(([x, y]) => get(x).rec.related_works.some((r) => r.work_id === y && DERIVED.has(r.relation)));
  const dependent = (a, b) => {
    if (dependsClosure(a).has(b) || dependsClosure(b).has(a)) return true;
    const ea = editionsOf(a), eb = editionsOf(b);
    if ([...ea].some((x) => eb.has(x))) return true;
    const wa = worksOf(a), wb = worksOf(b);
    return [...wa].some((x) => [...wb].some((y) => worksRelated(x, y)));
  };
  const independentCount = (ids) => { const chosen = []; for (const e of ids) if (chosen.every((c) => !dependent(c, e))) chosen.push(e); return chosen.length; };

  // Technical closure: the lesson bytes and every activity (the unit a learner meets).
  const techBlockers = [...lessonProblems(p.lesson, root)];
  if (!p.activities.length) techBlockers.push("the packet has no activity");
  for (const a of p.activities) techBlockers.push(...technical(a.id));
  for (const l of p.locators) technical(l.id); // raise flags (manual canonical text) even where nothing requires the locator
  const technicalOut = { closed: techBlockers.length === 0, blockers: [...new Set(techBlockers)] };

  // Human approval: each required subject needs a valid, current, signed review in its role.
  const humanBlockers = [];
  const subjects = new Set(), roots = new Set();
  for (const a of p.activities) {
    subjects.add(a.id);
    for (const c of a.required.claim_ids) { subjects.add(c); for (const t of get(c).rec.translation_ids) if (get(t).rec.state === "present") subjects.add(t); }
    for (const r of a.required.rights_ids) subjects.add(r);
    for (const x of a.required.asset_ids) subjects.add(x);
    for (const k of ["claim_ids", "evidence_ids", "rights_ids", "asset_ids"]) for (const x of a.required[k]) roots.add(x);
  }
  // Every rights record that something required depends on needs the rights reviewer too (optional material does not).
  for (const r of p.rights) if ([...roots].some((x) => x === r.id || x === r.applies_to.id || dependsOnTransitively(g, x, r.applies_to.id))) subjects.add(r.id);
  const course = p.lesson.lesson_id.slice(0, 6);
  for (const s of [...subjects].sort()) {
    const role = ROLE_FOR[get(s).type];
    const reviews = p.reviews.filter((r) => r.subject.id === s && r.role === role);
    if (!reviews.length) { humanBlockers.push(`${s}: no human ${role} review`); continue; }
    const problems = reviews.map((r) => reviewProblems(r, g, { trust, today, course }));
    if (!problems.some((x) => !x.length)) humanBlockers.push(...problems.flat());
  }
  const humanOut = { approved: humanBlockers.length === 0, blockers: humanBlockers };

  const blockers = [...technicalOut.blockers, ...humanOut.blockers];
  if (p.synthetic_test_fixture) blockers.push("synthetic test fixture: never release-eligible");
  if (p.status !== "proposed") blockers.push(`packet status is ${p.status}`);
  return { ok: true, errors: [], technical: technicalOut, human: humanOut, flags: [...new Set(flags)], eligible: blockers.length === 0, blockers, records: Object.fromEntries(memo) };
}

/** True when `from` reaches `target` through dependency edges. */
function dependsOnTransitively(g, from, target) {
  const seen = new Set(), stack = [from];
  while (stack.length) {
    const x = stack.pop(), hit = g.byId.get(x);
    if (!hit || seen.has(x)) continue;
    seen.add(x);
    for (const d of dependencies(hit.type, hit.rec, g.packet)) { if (d === target) return true; stack.push(d); }
  }
  return false;
}

/** Problems with one review, or [] when it is a current, approved, correctly signed human decision. */
export function reviewProblems(r, g, { trust, today, course }) {
  const at = r.id, out = [];
  if (r.decision !== "approved") out.push(`${at}: decision is ${r.decision}`);
  const subj = g.byId.get(r.subject.id).rec;
  if (r.content_sha256 !== recordDigest(subj)) out.push(`${at}: stale: ${r.subject.id} changed after it was reviewed`);
  if (r.dependency_sha256 !== dependencyDigest(g, r.subject.id)) out.push(`${at}: stale: something ${r.subject.id} depends on changed after it was reviewed`);
  if (r.date > today) out.push(`${at}: dated in the future`);
  const who = trust?.reviewers?.get(r.reviewer);
  if (!who) { out.push(`${at}: ${r.reviewer} is not enrolled in the trust root (AI checks never count as reviews)`); return out; }
  if (trust.policy !== r.policy) out.push(`${at}: signed under policy ${r.policy}, the trust root is at ${trust.policy}`);
  if (!who.roles.includes(r.role)) out.push(`${at}: ${r.reviewer} is not enrolled for the ${r.role} role`);
  if (!who.courses.includes("*") && !who.courses.includes(course)) out.push(`${at}: ${r.reviewer} is not enrolled for ${course}`);
  if (r.date < who.valid_from || r.date > who.valid_until) out.push(`${at}: signed outside the reviewer's enrolment`);
  const sig = signatureBytes(r.signature);
  if (!sig || !crypto.verify(null, Buffer.from(reviewEnvelope(r)), who.key, sig)) out.push(`${at}: signature does not verify`);
  else if (trust.revoked.has(signatureDigest(r))) out.push(`${at}: signature revoked`);
  return out;
}

/* ------------------------------------------------------------------------------------------------------------ */
/* 5. Files.                                                                                                      */
/* ------------------------------------------------------------------------------------------------------------ */

/** Outcome ids of a course, from its specification (read only). */
export function courseOutcomesFrom(root = UNI) {
  return (code) => {
    const f = path.join(root, "curriculum", "courses", code, "course.yaml");
    if (!fs.existsSync(f)) return null;
    const spec = parse(fs.readFileSync(f, "utf8"));
    return new Set((spec.outcomes || []).map((o) => o.id));
  };
}

/** Read and evaluate one packet file with the repository's defaults. */
export function evaluateFile(file, opts = {}) {
  const bytes = fs.readFileSync(file);
  const { packet, errors } = parsePacket(bytes);
  if (errors.length) return { ok: false, errors, technical: { closed: false, blockers: [] }, human: { approved: false, blockers: [] }, flags: [], eligible: false, blockers: ["the packet is not valid"] };
  const trustFile = opts.trustFile ?? process.env.OIE_TRUST_ROOT ?? path.join(UNI, "approvals", "trust.yaml");
  const { trust, errors: trustErrors } = loadTrust(trustFile);
  const res = evaluatePacket(packet, { courseOutcomes: courseOutcomesFrom(), trust: trustErrors.length ? null : trust, ...opts });
  if (trustErrors.length) {
    res.human.blockers.unshift(...trustErrors.map((e) => `trust root: ${e}`));
    res.human.approved = false;
    res.eligible = false;
    res.blockers.push("the trust root is malformed");
  }
  return res;
}
