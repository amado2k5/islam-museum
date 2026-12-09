// The lesson studio's engine: the learner's record, its state transitions, scoring, and export and import.
// Pure functions with no page, so the tests can run them. The record lives only in the learner's browser.
//
// Two dimensions are kept apart (B2.2 of the fifth review): the learner's progress through a lesson, and the
// availability of the lesson's material. Neither is a ladder of achievement, and nothing here is a credential.

export const PROGRESS = ["not_started", "in_progress", "paused", "practice_complete", "assessment_submitted", "self_assessed", "human_scored", "needs_revision"] as const;
export type Progress = (typeof PROGRESS)[number];
export const AVAILABILITY = ["fixture_only", "draft", "source_checked", "rights_cleared", "review_pending", "eligible_for_private_pilot"] as const;
export type Availability = (typeof AVAILABILITY)[number];
export const STEPS = ["S0", "S1", "S2", "S3", "S4", "S5", "S6"] as const;
export type Step = (typeof STEPS)[number];
export const RELATIONS = ["exact_excerpt", "paraphrase", "independent_evidence", "inference", "disagrees", "insufficient"] as const;
export type Relation = (typeof RELATIONS)[number];
export const SCORED_BY = ["self", "human", "automatic"] as const;
export type ScoredBy = (typeof SCORED_BY)[number];
export const ATTEMPT_TYPES = ["entry", "practice", "assessment", "source"] as const;
export type AttemptType = (typeof ATTEMPT_TYPES)[number];

export const APP = "open-islamic-education";
export const KIND = "studio-record";
export const SCHEMA = 1;
/** Imports larger than this are refused before they are parsed. */
export const MAX_IMPORT_BYTES = 1_000_000;

// ---------------------------------------------------------------- items and keys
export interface Option { id: string; text: string }
export interface PublicItem { id: string; outcome: string; kind: "choice" | "written"; prompt: string; options?: Option[]; cards?: string[]; rubric?: string }
export interface KeyEntry { correct?: string; explain?: string; why?: Record<string, string>; model?: string }
export interface Rubric { version: string; max: number; dims: { id: string; label: string; levels: string[] }[] }

/** One committed answer. Field names follow B2.3 of the review. */
export interface Attempt {
  attempt_id: string;
  attempt_type: AttemptType;
  lesson_id: string;
  lesson_version: string;
  activity: string;
  activity_version: string;
  item_id: string;
  bank_version: string | null;
  form: string | null;
  outcome: string | null;
  selected_answer_id: string | null;
  response: string | null;
  score: number | null;
  max: number | null;
  rubric_version: string | null;
  rubric_levels: number[] | null;
  scored_by: ScoredBy | null;
  assistance: string[];
  duration_optional: number | null;
  committed_at: string;
  source_packet_hash: string | null;
}

export interface Note { id: string; claim: string; source_id: string; locator: string; relation: Relation; limitation: string; version: string; asked_what_not_proved: boolean; created_at: string }

export interface Draft { order: Record<string, string[]>; answers: Record<string, string | null>; written: Record<string, string>; started_at: string }

export interface LessonRecord {
  lesson_id: string;
  lesson_version: string;
  locale_ui: string;
  locale_content: string;
  progress: Progress;
  /** Progress before a pause, so that resuming returns to it. */
  resume_to: Progress | null;
  current_activity: Step;
  activity_version: string;
  visited: Step[];
  attempt_ids: string[];
  source_packet_version: string;
  offline_manifest_version: string | null;
  flags: { script_aid: boolean; text_mode: boolean; assistance: string[] };
  entry: { choice: string | null; reason: string };
  practice_done: string[];
  assessment: { form: string; status: "none" | "draft" | "submitted"; draft: Draft | null; submitted_at: string | null; self_rated: boolean };
  notes: Note[];
  completed_at: string | null;
  revisit: { day1: string; day7: string } | null;
  /** Versions this record was made under, when the lesson has since changed. Old attempts keep their version. */
  superseded: string[];
  updated_at: string;
}

export interface Store { v: typeof SCHEMA; records: Record<string, LessonRecord>; attempts: Attempt[] }

export const emptyStore = (): Store => ({ v: SCHEMA, records: {}, attempts: [] });

export interface LessonMeta { lesson_id: string; lesson_version: string; source_packet_version: string; activity_version: string; form: string; locale_content: string }

export function newRecord(meta: LessonMeta, locale_ui: string, now: string): LessonRecord {
  return {
    lesson_id: meta.lesson_id, lesson_version: meta.lesson_version, locale_ui, locale_content: meta.locale_content,
    progress: "not_started", resume_to: null, current_activity: "S0", activity_version: meta.activity_version, visited: [],
    attempt_ids: [], source_packet_version: meta.source_packet_version, offline_manifest_version: null,
    flags: { script_aid: true, text_mode: false, assistance: [] }, entry: { choice: null, reason: "" }, practice_done: [],
    assessment: { form: meta.form, status: "none", draft: null, submitted_at: null, self_rated: false },
    notes: [], completed_at: null, revisit: null, superseded: [], updated_at: now,
  };
}

// ---------------------------------------------------------------- state transitions
export type Event =
  | { type: "start" }
  | { type: "goto"; step: Step }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "entry"; choice: string; reason: string }
  | { type: "practice_done"; activity: string; required: string[] }
  | { type: "assessment_draft"; draft: Draft }
  | { type: "assessment_submit" }
  | { type: "self_score" }
  | { type: "human_score"; scorer_ref: string }
  | { type: "note"; note: Note; days?: [number, number] }
  | { type: "flag"; key: "script_aid" | "text_mode"; value: boolean }
  | { type: "attempt"; attempt_id: string }
  | { type: "version"; meta: LessonMeta };

export class TransitionError extends Error {}

const addDays = (iso: string, n: number): string => { const d = new Date(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/**
 * Apply one event to a record and return the new record (the old one is not changed). Refused transitions throw
 * TransitionError, so the page never quietly records something that did not happen.
 */
export function reduce(rec: LessonRecord, ev: Event, now: string): LessonRecord {
  const r: LessonRecord = structuredClone(rec);
  r.updated_at = now;
  const active = (): void => { if (r.progress === "not_started") r.progress = "in_progress"; if (r.progress === "paused") { r.progress = r.resume_to || "in_progress"; r.resume_to = null; } };
  switch (ev.type) {
    case "start": active(); if (!r.visited.includes("S0")) r.visited.push("S0"); return r;
    case "goto":
      if (!STEPS.includes(ev.step)) throw new TransitionError("unknown step " + ev.step);
      // No step is locked and no timer gates a step: navigating back never forces S0 again.
      r.current_activity = ev.step; if (!r.visited.includes(ev.step)) r.visited.push(ev.step); active(); return r;
    case "pause":
      if (r.progress === "not_started" || r.progress === "paused") return r;
      r.resume_to = r.progress; r.progress = "paused"; return r;
    case "resume": active(); return r;
    case "entry": r.entry = { choice: ev.choice, reason: ev.reason.slice(0, 2000) }; active(); return r;
    case "practice_done":
      if (!r.practice_done.includes(ev.activity)) r.practice_done.push(ev.activity);
      active();
      if (ev.required.every((a) => r.practice_done.includes(a)) && r.progress === "in_progress") r.progress = "practice_complete";
      return r;
    case "assessment_draft":
      if (r.assessment.status === "submitted") throw new TransitionError("this form is already submitted; a new attempt needs a new form");
      r.assessment.draft = ev.draft; r.assessment.status = "draft"; active(); return r;
    case "assessment_submit":
      if (r.assessment.status !== "draft") throw new TransitionError("nothing to submit");
      r.assessment.status = "submitted"; r.assessment.submitted_at = now; if (r.progress === "paused") r.resume_to = null;
      if (r.progress !== "needs_revision") r.progress = "assessment_submitted"; return r;
    case "self_score":
      if (r.assessment.status !== "submitted") throw new TransitionError("self-scoring comes after the form is submitted and the model is shown");
      r.assessment.self_rated = true; if (r.progress !== "human_scored" && r.progress !== "needs_revision") r.progress = "self_assessed"; return r;
    case "human_score":
      // Only an actual human action may set this, through a scoring tool outside this page; the page never sends it.
      if (!ev.scorer_ref || !/^[a-z0-9-]{3,64}$/.test(ev.scorer_ref)) throw new TransitionError("a human score needs a scorer reference");
      if (r.assessment.status !== "submitted") throw new TransitionError("nothing submitted to score");
      r.progress = "human_scored"; return r;
    case "note": {
      r.notes.push(ev.note); active();
      if (!r.completed_at) { r.completed_at = now; const [a, b] = ev.days || [1, 7]; r.revisit = { day1: addDays(now, a), day7: addDays(now, b) }; }
      return r;
    }
    case "flag": r.flags[ev.key] = ev.value; return r;
    case "attempt": if (!r.attempt_ids.includes(ev.attempt_id)) r.attempt_ids.push(ev.attempt_id); return r;
    case "version": {
      // A new lesson version never rewrites what was recorded: old attempts keep their own version, the learner is
      // asked to update, and the record is marked as needing revision if anything was already submitted.
      if (ev.meta.lesson_version === r.lesson_version && ev.meta.source_packet_version === r.source_packet_version && ev.meta.activity_version === r.activity_version) return r;
      r.superseded.push(`${r.lesson_version}+${r.source_packet_version}`);
      const had = r.assessment.status === "submitted" || r.notes.length > 0;
      r.lesson_version = ev.meta.lesson_version; r.source_packet_version = ev.meta.source_packet_version; r.activity_version = ev.meta.activity_version;
      if (r.assessment.status !== "submitted") r.assessment = { form: ev.meta.form, status: "none", draft: null, submitted_at: null, self_rated: false };
      if (had) r.progress = "needs_revision";
      return r;
    }
  }
}

/** True when the stored record was made under a different lesson or source version than the page now carries. */
export const isStale = (rec: LessonRecord, meta: LessonMeta): boolean => rec.lesson_version !== meta.lesson_version || rec.source_packet_version !== meta.source_packet_version || rec.activity_version !== meta.activity_version;

// ---------------------------------------------------------------- display order and scoring
/** A small seeded generator, so that a reload shows the options in the same shuffled order. */
export function seededOrder(ids: string[], seed: string): string[] {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = (): number => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** One for the keyed answer, zero for any other answer or none. Compared by answer id, never by position. */
export function scoreObjective(key: KeyEntry | undefined, selected: string | null): 0 | 1 {
  if (!key?.correct || selected == null) return 0;
  return selected === key.correct ? 1 : 0;
}

/** Sum of rubric levels. Each level must be 0, 1 or 2 and every dimension must be rated. */
export function scoreWritten(rubric: Rubric, levels: number[]): number {
  if (levels.length !== rubric.dims.length) throw new RangeError(`expected ${rubric.dims.length} rubric levels, got ${levels.length}`);
  for (const l of levels) if (!Number.isInteger(l) || l < 0 || l > 2) throw new RangeError("a rubric level is 0, 1 or 2");
  return levels.reduce((a, b) => a + b, 0);
}

/** byOutcome counts the choice questions only: written scores are reported apart, never folded into a domain. */
export interface FormScore { objective: number; objectiveMax: number; written: number | null; writtenMax: number; writtenScoredBy: ScoredBy | null; unanswered: string[]; byOutcome: Record<string, { score: number; max: number }> }

/**
 * Score a form. Objective and written scores are kept apart, and so is each outcome: there is no single mastery
 * percentage. A written score is reported only when it has been rated, and it says who rated it.
 */
export function scoreForm(items: PublicItem[], keys: Record<string, KeyEntry>, answers: Record<string, string | null>, written: Record<string, number[] | undefined>, rubrics: Record<string, Rubric>, scoredBy: ScoredBy | null = null): FormScore {
  const out: FormScore = { objective: 0, objectiveMax: 0, written: null, writtenMax: 0, writtenScoredBy: null, unanswered: [], byOutcome: {} };
  for (const it of items) {
    if (it.kind === "choice") {
      const o = (out.byOutcome[it.outcome] ||= { score: 0, max: 0 });
      const s = scoreObjective(keys[it.id], answers[it.id] ?? null);
      out.objective += s; out.objectiveMax += 1; o.score += s; o.max += 1;
      if (answers[it.id] == null) out.unanswered.push(it.id);
    } else {
      const rb = rubrics[it.rubric || ""]; if (!rb) throw new Error(`item ${it.id} names no known rubric`);
      out.writtenMax += rb.max;
      const lv = written[it.id];
      if (lv) { const s = scoreWritten(rb, lv); out.written = (out.written || 0) + s; out.writtenScoredBy = scoredBy; }
    }
  }
  return out;
}

/**
 * Feedback for an item is released only once the attempt is committed. Until then the page has no key to show:
 * the key file is fetched after the commit, and this function returns null for anything not committed.
 */
export function feedbackFor(committed: boolean, key: KeyEntry | undefined, selected: string | null): { correct: boolean; explain: string; why: string | null; correctId: string | null } | null {
  if (!committed || !key) return null;
  const correct = selected != null && selected === key.correct;
  return { correct, explain: key.explain || "", why: !correct && selected ? key.why?.[selected] ?? null : null, correctId: key.correct ?? null };
}

/**
 * Pre/post protocol for forms A and B: whichever of the pair is submitted first is the diagnostic, and its feedback
 * is withheld until the other is submitted too. Other forms give feedback as soon as they are committed.
 */
export function feedbackAllowed(form: string, submitted: Set<string>, pair: [string, string] = ["A", "B"]): boolean {
  if (!submitted.has(form)) return false;
  if (!pair.includes(form)) return true;
  return pair.every((f) => submitted.has(f));
}

// ---------------------------------------------------------------- ids and attempts
export function localId(prefix: string, rnd: () => number = Math.random): string {
  let s = ""; for (let i = 0; i < 12; i++) s += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(rnd() * 36)];
  return `${prefix}-${s}`;
}

export function addAttempt(store: Store, a: Attempt, now: string): Store {
  const s = structuredClone(store);
  if (s.attempts.some((x) => x.attempt_id === a.attempt_id)) throw new TransitionError("attempt already committed: " + a.attempt_id);
  s.attempts.push(a);
  const rec = s.records[a.lesson_id];
  if (rec) s.records[a.lesson_id] = reduce(rec, { type: "attempt", attempt_id: a.attempt_id }, now);
  return s;
}

// ---------------------------------------------------------------- export, import, delete
export interface ExportFile { app: typeof APP; kind: typeof KIND; schema: typeof SCHEMA; exported_at: string; note: string; store: Store }

export function exportJson(store: Store, now: string): string {
  const f: ExportFile = { app: APP, kind: KIND, schema: SCHEMA, exported_at: now, note: "Your own study record from Open Islamic Education. It holds no name and was never sent anywhere. Self-rated scores are labelled as self-rated.", store };
  return JSON.stringify(f, null, 1);
}

/** A plain-text copy of the record that a person can read. */
export function exportText(store: Store, label: (k: string) => string = (k) => k): string {
  const out: string[] = ["Open Islamic Education: study record (local, no name)", ""];
  for (const r of Object.values(store.records)) {
    out.push(`${r.lesson_id} (lesson version ${r.lesson_version}, source packet ${r.source_packet_version})`);
    out.push(`  ${label("progress")}: ${r.progress}; ${label("step")}: ${r.current_activity}; ${label("practice")}: ${r.practice_done.join(", ") || "-"}`);
    if (r.revisit) out.push(`  ${label("revisit")}: ${r.revisit.day1}, ${r.revisit.day7}`);
    for (const n of r.notes) out.push(`  ${label("note")}: ${n.claim}`, `    ${n.source_id}, ${n.locator}; ${n.relation}; ${label("limit")}: ${n.limitation} (v ${n.version})`);
    const at = store.attempts.filter((a) => a.lesson_id === r.lesson_id && a.attempt_type === "assessment");
    for (const a of at) out.push(`  ${a.form}/${a.item_id} ${a.outcome}: ${a.score ?? "-"}/${a.max ?? "-"} (${a.scored_by ?? "not scored"})${a.response ? " " + JSON.stringify(a.response) : ""}`);
    out.push("");
  }
  return out.join("\n");
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown, max = 4000): x is string => typeof x === "string" && x.length <= max;
const strOrNull = (x: unknown, max = 4000): boolean => x === null || str(x, max);
const numOrNull = (x: unknown): boolean => x === null || (typeof x === "number" && Number.isFinite(x));
const ID = /^[A-Za-z0-9][A-Za-z0-9._+'-]{0,80}$/;
const DATE = /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z)?$/;
/** A date or UTC time that exists on the calendar (2026-02-31 is refused). */
const realDate = (x: string): boolean => DATE.test(x) && !Number.isNaN(Date.parse(x)) && new Date(x).toISOString().slice(0, 10) === x.slice(0, 10);
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function checkKeys(x: unknown, path: string, errs: string[]): void {
  if (Array.isArray(x)) { x.forEach((v, i) => checkKeys(v, `${path}[${i}]`, errs)); return; }
  if (!isObj(x)) return;
  for (const k of Object.keys(x)) { if (BAD_KEYS.has(k)) errs.push(`${path}: forbidden key ${k}`); checkKeys(x[k], `${path}.${k}`, errs); }
}

function checkAttempt(a: unknown, i: number, errs: string[]): void {
  const p = `attempts[${i}]`;
  if (!isObj(a)) { errs.push(`${p}: not an object`); return; }
  if (!str(a.attempt_id, 80) || !ID.test(a.attempt_id)) errs.push(`${p}.attempt_id: invalid`);
  if (!ATTEMPT_TYPES.includes(a.attempt_type as AttemptType)) errs.push(`${p}.attempt_type: invalid`);
  for (const k of ["lesson_id", "lesson_version", "activity", "activity_version", "item_id"]) if (!str(a[k], 80) || !ID.test(a[k] as string)) errs.push(`${p}.${k}: invalid`);
  for (const k of ["bank_version", "form", "outcome", "selected_answer_id", "rubric_version", "source_packet_hash"]) if (!strOrNull(a[k], 120)) errs.push(`${p}.${k}: invalid`);
  if (!strOrNull(a.response, 8000)) errs.push(`${p}.response: invalid`);
  for (const k of ["score", "max", "duration_optional"]) if (!numOrNull(a[k])) errs.push(`${p}.${k}: invalid`);
  // R6-26: a score is a whole number from 0 to its maximum, and both are given together or not at all.
  const sc = a.score as number | null, mx = a.max as number | null;
  if ((sc === null) !== (mx === null) || (sc !== null && (!Number.isInteger(sc) || !Number.isInteger(mx) || sc < 0 || (mx as number) < 1 || (mx as number) > 100 || sc > (mx as number)))) errs.push(`${p}.score: not a whole number from 0 to its maximum`);
  if (a.scored_by !== null && !SCORED_BY.includes(a.scored_by as ScoredBy)) errs.push(`${p}.scored_by: invalid`);
  if (a.rubric_levels !== null && !(Array.isArray(a.rubric_levels) && a.rubric_levels.every((l) => l === 0 || l === 1 || l === 2))) errs.push(`${p}.rubric_levels: invalid`);
  if (!Array.isArray(a.assistance) || !a.assistance.every((x) => str(x, 60))) errs.push(`${p}.assistance: invalid`);
  if (!str(a.committed_at, 40) || !realDate(a.committed_at)) errs.push(`${p}.committed_at: invalid`);
  if (a.scored_by === "human") errs.push(`${p}: a human score cannot be imported from a learner file`);
}

/**
 * R6-22: a draft names only items and answer ids of the form the page carries (`options`: item id → its answer ids,
 * from the public form), and each item's order is a permutation of exactly those ids. Without `options` only the
 * shape is checked.
 */
function checkDraft(d: unknown, p: string, errs: string[], options?: Record<string, string[]>): void {
  if (d === null || d === undefined) return;
  if (!isObj(d) || !isObj(d.order) || !isObj(d.answers) || !isObj(d.written) || !str(d.started_at, 40)) { errs.push(`${p}: invalid`); return; }
  for (const [item, sel] of Object.entries(d.answers)) {
    if (sel !== null && !str(sel, 80)) { errs.push(`${p}.answers.${item}: invalid`); continue; }
    if (options && !(item in options)) errs.push(`${p}.answers.${item}: not an item of this form`);
    else if (options && sel !== null && !options[item].includes(sel as string)) errs.push(`${p}.answers.${item}: ${String(sel).slice(0, 40)} is not one of its answers`);
  }
  for (const [item, ord] of Object.entries(d.order)) {
    if (!Array.isArray(ord) || !ord.every((x) => str(x, 80))) { errs.push(`${p}.order.${item}: invalid`); continue; }
    if (options) {
      const want = options[item];
      if (!want) errs.push(`${p}.order.${item}: not an item of this form`);
      else if (ord.length !== want.length || new Set(ord).size !== ord.length || !ord.every((x) => want.includes(x as string))) errs.push(`${p}.order.${item}: not an order of its answers`);
    }
  }
  for (const [item, w] of Object.entries(d.written)) if (!str(w, 8000)) errs.push(`${p}.written.${item}: invalid`);
}

function checkRecord(k: string, r: unknown, errs: string[], options?: Record<string, string[]>): void {
  const p = `records.${k}`;
  if (!isObj(r)) { errs.push(`${p}: not an object`); return; }
  if (r.lesson_id !== k) errs.push(`${p}.lesson_id: does not match its key`);
  for (const f of ["lesson_version", "locale_ui", "locale_content", "activity_version", "source_packet_version", "updated_at"]) if (!str(r[f], 80)) errs.push(`${p}.${f}: invalid`);
  if (!PROGRESS.includes(r.progress as Progress)) errs.push(`${p}.progress: invalid`);
  if (r.progress === "human_scored") errs.push(`${p}.progress: a human score cannot be imported from a learner file`);
  if (r.resume_to !== null && !PROGRESS.includes(r.resume_to as Progress)) errs.push(`${p}.resume_to: invalid`);
  // R6-21: no imported state may lead to a human score, directly or on resuming.
  if (r.resume_to === "human_scored") errs.push(`${p}.resume_to: a human score cannot be imported from a learner file`);
  if (!STEPS.includes(r.current_activity as Step)) errs.push(`${p}.current_activity: invalid`);
  if (!Array.isArray(r.visited) || !r.visited.every((s) => STEPS.includes(s))) errs.push(`${p}.visited: invalid`);
  for (const f of ["attempt_ids", "practice_done", "superseded"]) if (!Array.isArray(r[f]) || !(r[f] as unknown[]).every((x) => str(x, 120))) errs.push(`${p}.${f}: invalid`);
  if (!strOrNull(r.offline_manifest_version, 80) || !strOrNull(r.completed_at, 40)) errs.push(`${p}: invalid dates or versions`);
  const fl = r.flags; if (!isObj(fl) || typeof fl.script_aid !== "boolean" || typeof fl.text_mode !== "boolean" || !Array.isArray(fl.assistance)) errs.push(`${p}.flags: invalid`);
  const en = r.entry; if (!isObj(en) || !strOrNull(en.choice, 40) || !str(en.reason, 2000)) errs.push(`${p}.entry: invalid`);
  const as = r.assessment; if (!isObj(as) || !str(as.form, 4) || !["none", "draft", "submitted"].includes(as.status as string) || typeof as.self_rated !== "boolean" || !strOrNull(as.submitted_at, 40)) errs.push(`${p}.assessment: invalid`);
  else checkDraft(as.draft, `${p}.assessment.draft`, errs, options);
  if (!Array.isArray(r.notes)) errs.push(`${p}.notes: invalid`);
  else r.notes.forEach((n, i) => { if (!isObj(n) || !str(n.id, 80) || !str(n.claim, 2000) || !str(n.source_id, 80) || !str(n.locator, 400) || !RELATIONS.includes(n.relation as Relation) || !str(n.limitation, 2000) || !str(n.version, 80) || typeof n.asked_what_not_proved !== "boolean" || !str(n.created_at, 40)) errs.push(`${p}.notes[${i}]: invalid`); });
  if (r.revisit !== null && !(isObj(r.revisit) && str(r.revisit.day1, 10) && str(r.revisit.day7, 10))) errs.push(`${p}.revisit: invalid`);
}

/** Validate an exported file. Returns the store, or the list of reasons it was refused. Nothing is coerced. */
export function parseImport(text: string, knownLessons: string[], options?: Record<string, string[]>): { ok: true; store: Store } | { ok: false; errors: string[] } {
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, errors: [`the file is larger than ${MAX_IMPORT_BYTES} bytes`] };
  let d: unknown;
  try { d = JSON.parse(text); } catch { return { ok: false, errors: ["the file is not valid JSON"] }; }
  const errs: string[] = [];
  if (!isObj(d)) return { ok: false, errors: ["the file is not an Open Islamic Education record"] };
  if (d.app !== APP || d.kind !== KIND) return { ok: false, errors: ["the file is not an Open Islamic Education studio record"] };
  if (d.schema !== SCHEMA) return { ok: false, errors: [`the record's schema ${String(d.schema)} is not supported (expected ${SCHEMA})`] };
  checkKeys(d, "file", errs);
  const s = d.store;
  if (!isObj(s) || s.v !== SCHEMA || !isObj(s.records) || !Array.isArray(s.attempts)) return { ok: false, errors: [...errs, "the record has no store"] };
  for (const [k, r] of Object.entries(s.records)) { if (!knownLessons.includes(k)) errs.push(`records.${k}: not a lesson this site has`); else checkRecord(k, r, errs, options); }
  if (s.attempts.length > 5000) errs.push("too many attempts");
  s.attempts.forEach((a, i) => checkAttempt(a, i, errs));
  const ids = new Set<string>();
  for (const a of s.attempts as Attempt[]) { if (ids.has(a?.attempt_id)) errs.push(`attempt ${a.attempt_id} appears twice`); ids.add(a?.attempt_id); }
  return errs.length ? { ok: false, errors: errs } : { ok: true, store: s as unknown as Store };
}

/**
 * Merge an imported store into the current one. Committed attempts are never overwritten or dropped: the union is
 * kept by attempt id. For each lesson, the record changed most recently wins for navigation and notes are united.
 */
export function mergeStores(cur: Store, inc: Store): Store {
  const out = structuredClone(cur);
  const have = new Set(out.attempts.map((a) => a.attempt_id));
  for (const a of inc.attempts) if (!have.has(a.attempt_id)) { out.attempts.push(structuredClone(a)); have.add(a.attempt_id); }
  for (const [k, r] of Object.entries(inc.records)) {
    const mine = out.records[k];
    if (!mine) { out.records[k] = structuredClone(r); continue; }
    const newer = r.updated_at > mine.updated_at ? structuredClone(r) : mine;
    const notes = new Map([...mine.notes, ...r.notes].map((n) => [n.id, n]));
    newer.notes = [...notes.values()].sort((a, b) => a.created_at.localeCompare(b.created_at));
    newer.attempt_ids = [...new Set([...mine.attempt_ids, ...r.attempt_ids])];
    newer.practice_done = [...new Set([...mine.practice_done, ...r.practice_done])];
    newer.visited = [...new Set([...mine.visited, ...r.visited])];
    out.records[k] = newer;
  }
  return out;
}

// ---------------------------------------------------------------- storage
export interface KV { get(k: string): string | null; set(k: string, v: string): void; remove(k: string): void; persistent: boolean }

export const memoryKV = (): KV => { const m = new Map<string, string>(); return { get: (k) => m.get(k) ?? null, set: (k, v) => void m.set(k, v), remove: (k) => void m.delete(k), persistent: false }; };

/** localStorage when the browser lets the page keep data; otherwise memory, and the page says so. */
export function browserKV(): KV {
  try {
    const ls = globalThis.localStorage; const probe = "oie-studio-probe";
    ls.setItem(probe, "1"); ls.removeItem(probe);
    return { get: (k) => ls.getItem(k), set: (k, v) => ls.setItem(k, v), remove: (k) => ls.removeItem(k), persistent: true };
  } catch { return memoryKV(); }
}

export const STORE_KEY = "oie-studio-v1";

export function loadStore(kv: KV, knownLessons: string[]): { store: Store; problem: string | null } {
  const raw = kv.get(STORE_KEY);
  if (!raw) return { store: emptyStore(), problem: null };
  const res = parseImport(JSON.stringify({ app: APP, kind: KIND, schema: SCHEMA, exported_at: "", note: "", store: safeParse(raw) }), knownLessons);
  return res.ok ? { store: res.store, problem: null } : { store: emptyStore(), problem: res.errors.join("; ") };
}
const safeParse = (s: string): unknown => { try { return JSON.parse(s); } catch { return null; } };

export function saveStore(kv: KV, store: Store): boolean { try { kv.set(STORE_KEY, JSON.stringify(store)); return true; } catch { return false; } }
export function deleteStore(kv: KV): void { try { kv.remove(STORE_KEY); } catch { /* nothing kept */ } }

// ---------------------------------------------------------------- offline pack
export interface PackFile { path: string; sha256: string; bytes: number }
export interface PackManifest { pack: string; version: string; target: string; locale_ui: string; locale_content: string; lesson_id: string; source_packets: { id: string; availability: string }[]; licences: string[]; bytes: number; files: PackFile[] }

export async function sha256Hex(buf: ArrayBuffer | Uint8Array): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", buf as ArrayBuffer);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Check a manifest's shape before anything is fetched. */
export const MAX_PACK_FILE = 20 * 1024 * 1024, MAX_PACK_TOTAL = 200 * 1024 * 1024, MAX_PACK_FILES = 2000;
const PACK_KEYS = ["pack", "version", "target", "locale_ui", "locale_content", "lesson_id", "source_packets", "licences", "bytes", "files"];
/**
 * The offline manifest (R6-23): a closed record, a target that is preview or release, the lesson, interface locale and
 * target the page expects (when given), same-origin paths that each appear once (never protocol-relative), and sizes
 * within bounds, file by file and in total.
 */
export function checkManifest(m: unknown, expect: { target?: string; locale_ui?: string; lesson_id?: string } = {}): string[] {
  const e: string[] = [];
  if (!isObj(m)) return ["manifest is not an object"];
  for (const k of Object.keys(m)) if (!PACK_KEYS.includes(k)) e.push(`manifest: unknown field ${k}`);
  for (const k of ["pack", "version", "target", "locale_ui", "locale_content", "lesson_id"]) if (!str(m[k], 120)) e.push(`manifest.${k}: invalid`);
  if (m.target !== "preview" && m.target !== "release") e.push("manifest.target: must be preview or release");
  for (const k of ["target", "locale_ui", "lesson_id"] as const) if (expect[k] !== undefined && m[k] !== expect[k]) e.push(`manifest.${k}: ${String(m[k])}, the page expects ${expect[k]}`);
  if (!Array.isArray(m.files) || !m.files.length) { e.push("manifest.files: empty"); return e; }
  if (m.files.length > MAX_PACK_FILES) e.push("manifest.files: too many files");
  const seen = new Set<string>(); let total = 0;
  for (const f of m.files as unknown[]) {
    if (!isObj(f) || !str(f.path, 300) || !/^\/[A-Za-z0-9._~/-]*$/.test(f.path as string) || (f.path as string).startsWith("//") || (f.path as string).includes("..") || !/^[0-9a-f]{64}$/.test(f.sha256 as string) || !Number.isInteger(f.bytes) || (f.bytes as number) < 0 || (f.bytes as number) > MAX_PACK_FILE) { e.push(`manifest file invalid: ${JSON.stringify(f).slice(0, 80)}`); continue; }
    if (seen.has(f.path as string)) e.push(`manifest lists ${f.path} twice`);
    seen.add(f.path as string); total += f.bytes as number;
  }
  if (total > MAX_PACK_TOTAL) e.push("manifest: the pack is larger than the page accepts");
  return e;
}

export type PackState = { status: "none" } | { status: "partial"; version: string; done: number; total: number; error: string } | { status: "ready"; version: string; bytes: number } | { status: "stale"; version: string; current: string };

/** Where an offline copy stands against the manifest the page now carries. */
export function packState(saved: { version: string; done: number; total: number; error?: string; bytes?: number } | null, currentVersion: string): PackState {
  if (!saved) return { status: "none" };
  if (saved.version !== currentVersion) return { status: "stale", version: saved.version, current: currentVersion };
  if (saved.done < saved.total) return { status: "partial", version: saved.version, done: saved.done, total: saved.total, error: saved.error || "" };
  return { status: "ready", version: saved.version, bytes: saved.bytes || 0 };
}
