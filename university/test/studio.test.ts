// The lesson studio (B2 of the fifth independent review): the item bank and its split, scoring by stable answer id,
// the learner's state transitions, export and import, and the rule that no answer reaches the page before a commit.
// Synthetic fixtures only: no learner data exists or is collected.
import { describe, expect, it } from "vitest";
import * as E from "../src/client/studio/engine";
// @ts-expect-error: a plain module of the build tools, without types
import { loadStudio, checkStudio, checkBank, publicForm, formKey, pageData, studioPage, sourcesPage, canonical, listStudios, loadPilot, checkPilot } from "../tools/lib/studio.mjs";

const st = loadStudio("isl101-01-01");
const NOW = "2026-12-09T10:00:00.000Z";
const meta = { ...st.meta } as E.LessonMeta & { bank_version: string; source_packet_hash: string };
const clone = <X>(x: X): X => structuredClone(x);
type Item = { id: string; kind?: string; options?: { id: string; correct?: boolean; why?: string }[]; explain?: string; model?: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

describe("the studio packet and its item bank", () => {
  it("passes every check", () => expect(checkStudio(st)).toEqual([]));
  it("holds forms A, B, C and D with the reviewer's item counts", () => {
    expect(Object.keys(st.bank.forms).sort()).toEqual(["A", "B", "C", "D"]);
    expect(st.bank.forms.A.items).toHaveLength(14); expect(st.bank.forms.B.items).toHaveLength(14);
    expect(st.bank.forms.C.items).toEqual(["C1", "C2", "C3", "C4", "CW1"]); expect(st.bank.forms.D.items).toHaveLength(7);
  });
  it("marks the bank as not validated", () => expect(st.bank.validated).toBe(false));
  it("refuses an item with two keyed answers, a missing item, or a shared item", () => {
    const b = clone(st.bank); b.items.find((i: Item) => i.id === "A1").options[1].correct = true;
    expect(checkBank(b).join()).toMatch(/A1: needs exactly one keyed option/);
    const b2 = clone(st.bank); b2.forms.C.items.push("A1");
    expect(checkBank(b2).join()).toMatch(/belongs to another form|is in forms/);
    const b3 = clone(st.bank); b3.validated = true;
    expect(checkBank(b3).join()).toMatch(/validated must stay false/);
  });
  it("refuses a cited source that is not in the packet, instead of building an empty citation", () => {
    const s = clone(st); s.lesson.sources = s.lesson.sources.filter((x: { id: string }) => x.id !== "lane");
    expect(checkStudio(s).join()).toMatch(/source lane is cited but not in the packet/);
  });
  it("refuses a source activity on material that is neither cleared nor a labelled fixture", () => {
    const s = clone(st); s.lesson.sources[0].availability = "draft";
    expect(checkStudio(s).join()).toMatch(/neither cleared nor a labelled fixture/);
  });
  it("refuses typed Qur'an orthography and honorifics in the packet", () => {
    const s = clone(st); s.raw.lesson += "\n# ﷺ";
    expect(checkStudio(s).join()).toMatch(/honorific/);
  });
  it("practice never repeats an assessment prompt", () => {
    const s = clone(st); s.lesson.practice[1].prompt = s.bank.items.find((i: Item) => i.id === "C3").prompt;
    expect(checkStudio(s).join()).toMatch(/repeats an assessment prompt/);
  });
});

describe("no answer reaches the page before a commit", () => {
  const F = publicForm(st.bank, "C");
  const K = formKey(st.bank, "C");
  it("the public form has prompts and option ids, and no key, explanation or model", () => {
    const text = JSON.stringify(F);
    expect(text).not.toMatch(/"correct"|"why"|"explain"|"model"/);
    for (const it of F.items) if (it.kind === "choice") expect(it.options.every((o: object) => Object.keys(o).sort().join() === "id,text")).toBe(true);
  });
  it("the key holds what the public form leaves out", () => {
    expect(K.key.C1.correct).toBe("fataha-fath");
    expect(K.key.CW1.model).toMatch(/Lamp Register v2 item 12/);
  });
  const secrets: string[] = [];
  for (const id of st.bank.forms.C.items) { const it = st.bank.items.find((i: Item) => i.id === id) as Item; if (it.explain) secrets.push(it.explain); if (it.model) secrets.push(it.model); for (const o of it.options || []) if (o.why) secrets.push(o.why); }
  const otherForms = ["A", "B", "D"].flatMap((f) => st.bank.forms[f].items.map((id: string) => st.bank.items.find((i: Item) => i.id === id).prompt as string));
  const site = { target: "preview", T: () => (k: string, v?: Record<string, unknown>) => k + (v ? JSON.stringify(v) : ""), dict: { en: {}, ar: {}, ur: {}, fr: {}, es: {}, tr: {}, id: {} }, stamp: "t" };
  for (const lang of ["en", "ar", "ur", "fr", "es", "tr", "id"]) {
    it(`the ${lang} page carries no explanation or model answer of the check, and no item of forms A, B or D`, () => {
      const html = studioPage(site, lang, st) + sourcesPage(site, lang, st);
      for (const s of secrets) expect(html.includes(s), s).toBe(false);
      for (const p of otherForms) expect(html.includes(p), p).toBe(false);
      expect(html).toContain('lang="en" dir="ltr"'); // content keeps its own language whatever the interface
    });
  }
  it("feedback is null until the attempt is committed", () => {
    expect(E.feedbackFor(false, K.key.C1, "fataha-fath")).toBeNull();
    expect(E.feedbackFor(true, K.key.C1, "fataha-fath")).toMatchObject({ correct: true });
    expect(E.feedbackFor(true, K.key.C1, "fath-jalasa")).toMatchObject({ correct: false, why: expect.stringMatching(/f-t-h/) });
  });
  it("forms A and B withhold feedback on the first until the second is submitted", () => {
    expect(E.feedbackAllowed("A", new Set())).toBe(false);
    expect(E.feedbackAllowed("A", new Set(["A"]))).toBe(false);
    expect(E.feedbackAllowed("A", new Set(["A", "B"]))).toBe(true);
    expect(E.feedbackAllowed("C", new Set(["C"]))).toBe(true);
    expect(E.feedbackAllowed("D", new Set())).toBe(false);
  });
});

describe("scoring by stable answer id", () => {
  const F = publicForm(st.bank, "C"); const K = formKey(st.bank, "C").key;
  it("is the same whatever order the options are shown in", () => {
    for (let s = 0; s < 50; s++) { const order = E.seededOrder(F.items[0].options.map((o: E.Option) => o.id), "seed" + s); expect(E.scoreObjective(K.C1, order[order.indexOf("fataha-fath")])).toBe(1); }
  });
  it("gives zero for a wrong or missing answer, with no penalty", () => {
    expect(E.scoreObjective(K.C1, "all-three")).toBe(0); expect(E.scoreObjective(K.C1, null)).toBe(0); expect(E.scoreObjective(undefined, "x")).toBe(0);
  });
  it("shuffles deterministically and as a permutation", () => {
    const ids = ["a", "b", "c", "d", "e"]; const o = E.seededOrder(ids, "x");
    expect([...o].sort()).toEqual(ids); expect(E.seededOrder(ids, "x")).toEqual(o);
    const seen = new Set(Array.from({ length: 40 }, (_, i) => E.seededOrder(ids, "s" + i)[0])); expect(seen.size).toBeGreaterThan(2);
  });
  it("rates a written answer 0 to 2 on each of four dimensions and refuses anything else", () => {
    const rb = F.rubrics["r8-source"] as E.Rubric;
    expect(E.scoreWritten(rb, [2, 2, 1, 0])).toBe(5);
    expect(() => E.scoreWritten(rb, [2, 2, 1])).toThrow(); expect(() => E.scoreWritten(rb, [3, 0, 0, 0])).toThrow(); expect(() => E.scoreWritten(rb, [0.5, 0, 0, 0])).toThrow();
  });
  it("keeps objective and written scores apart, and outcomes apart, with no single percentage", () => {
    const answers = { C1: "fataha-fath", C2: "identical", C3: "register-records", C4: null };
    const r = E.scoreForm(F.items, K, answers, { CW1: [2, 2, 2, 1] }, F.rubrics, "self");
    expect(r).toMatchObject({ objective: 2, objectiveMax: 4, written: 7, writtenMax: 8, writtenScoredBy: "self", unanswered: ["C4"] });
    expect(r.byOutcome).toEqual({ O1: { score: 1, max: 1 }, O2: { score: 0, max: 1 }, O3: { score: 1, max: 1 }, O4: { score: 0, max: 1 } });
    expect(E.scoreForm(F.items, K, answers, {}, F.rubrics).written).toBeNull();
  });
  it("every keyed answer of every form scores one, and every distractor zero", () => {
    for (const f of ["A", "B", "C", "D"]) { const k = formKey(st.bank, f).key; for (const it of publicForm(st.bank, f).items) if (it.kind === "choice") for (const o of it.options) expect(E.scoreObjective(k[it.id], o.id)).toBe(o.id === k[it.id].correct ? 1 : 0); }
  });
});

describe("state transitions", () => {
  const fresh = (): E.LessonRecord => E.newRecord(meta, "en", NOW);
  const run = (r: E.LessonRecord, ...evs: E.Event[]): E.LessonRecord => evs.reduce((x, e) => E.reduce(x, e, NOW), r);
  const draft: E.Draft = { order: {}, answers: { C1: "fataha-fath" }, written: {}, started_at: NOW };
  it("starts not started and moves to in progress on the learner's action", () => {
    expect(fresh().progress).toBe("not_started");
    expect(run(fresh(), { type: "start" }).progress).toBe("in_progress");
  });
  it("never forces S0 again when navigating back, and locks no step", () => {
    const r = run(fresh(), { type: "start" }, { type: "goto", step: "S5" }, { type: "goto", step: "S2" });
    expect(r.current_activity).toBe("S2"); expect(r.visited).toEqual(["S0", "S5", "S2"]); expect(r.progress).toBe("in_progress");
    expect(() => run(fresh(), { type: "goto", step: "S9" as E.Step })).toThrow(E.TransitionError);
  });
  it("pauses and resumes to where it was", () => {
    const r = run(fresh(), { type: "start" }, { type: "practice_done", activity: "P1", required: ["P1"] }, { type: "pause" });
    expect(r.progress).toBe("paused"); expect(run(r, { type: "resume" }).progress).toBe("practice_complete");
    expect(run(fresh(), { type: "pause" }).progress).toBe("not_started");
  });
  it("reaches practice complete only when every required activity is done", () => {
    const r = run(fresh(), { type: "start" }, { type: "practice_done", activity: "P1", required: ["P1", "P2", "P3"] });
    expect(r.progress).toBe("in_progress");
    expect(run(r, { type: "practice_done", activity: "P2", required: ["P1", "P2", "P3"] }, { type: "practice_done", activity: "P3", required: ["P1", "P2", "P3"] }).progress).toBe("practice_complete");
  });
  it("submits only a drafted form, once, and self-rates only after submission", () => {
    expect(() => run(fresh(), { type: "assessment_submit" })).toThrow(E.TransitionError);
    expect(() => run(fresh(), { type: "self_score" })).toThrow(E.TransitionError);
    const r = run(fresh(), { type: "start" }, { type: "assessment_draft", draft }, { type: "assessment_submit" });
    expect(r.progress).toBe("assessment_submitted"); expect(r.assessment.submitted_at).toBe(NOW);
    expect(() => run(r, { type: "assessment_draft", draft })).toThrow(/already submitted/);
    expect(run(r, { type: "self_score" }).progress).toBe("self_assessed");
  });
  it("self-rating can never produce a human score; a human score needs a scorer reference", () => {
    const r = run(fresh(), { type: "start" }, { type: "assessment_draft", draft }, { type: "assessment_submit" }, { type: "self_score" });
    expect(r.progress).not.toBe("human_scored");
    expect(() => run(r, { type: "human_score", scorer_ref: "" })).toThrow();
    expect(run(r, { type: "human_score", scorer_ref: "rater-01" }).progress).toBe("human_scored");
  });
  it("a note completes the lesson and schedules revisits a day and a week later", () => {
    const note: E.Note = { id: "note-1", claim: "c", source_id: "fixture-wlc", locator: "l", relation: "paraphrase", limitation: "x", version: "v", asked_what_not_proved: true, created_at: NOW };
    const r = run(fresh(), { type: "note", note });
    expect(r.revisit).toEqual({ day1: "2026-12-10", day7: "2026-12-16" }); expect(r.completed_at).toBe(NOW);
  });
  it("a new lesson version keeps old answers, asks for revision and never rewrites a submitted form", () => {
    const r = run(fresh(), { type: "start" }, { type: "assessment_draft", draft }, { type: "assessment_submit" });
    expect(E.isStale(r, { ...meta, lesson_version: "0.2.0" })).toBe(true);
    const v = run(r, { type: "version", meta: { ...meta, lesson_version: "0.2.0" } });
    expect(v.progress).toBe("needs_revision"); expect(v.superseded).toEqual([`${meta.lesson_version}+${meta.source_packet_version}`]); expect(v.assessment.status).toBe("submitted");
    const d = run(fresh(), { type: "start" }, { type: "version", meta: { ...meta, source_packet_version: "changed" } });
    expect(d.progress).toBe("in_progress"); expect(d.source_packet_version).toBe("changed");
  });
  it("does not change the record it was given", () => { const r = fresh(); const before = JSON.stringify(r); E.reduce(r, { type: "start" }, NOW); expect(JSON.stringify(r)).toBe(before); });
});

describe("export, import and delete", () => {
  const attempt = (id: string, extra: Partial<E.Attempt> = {}): E.Attempt => ({ attempt_id: id, attempt_type: "assessment", lesson_id: meta.lesson_id, lesson_version: meta.lesson_version, activity: "S5", activity_version: meta.activity_version, item_id: "C1", bank_version: meta.bank_version, form: "C", outcome: "O1", selected_answer_id: "fataha-fath", response: null, score: 1, max: 1, rubric_version: null, rubric_levels: null, scored_by: "automatic", assistance: ["script_aid"], duration_optional: null, committed_at: NOW, source_packet_hash: meta.source_packet_hash, ...extra });
  const sample = (): E.Store => {
    let s = E.emptyStore();
    s.records[meta.lesson_id] = E.reduce(E.newRecord(meta, "ar", NOW), { type: "start" }, NOW);
    s = E.addAttempt(s, attempt("at-1"), NOW);
    s = E.addAttempt(s, attempt("at-2", { item_id: "CW1", outcome: "O3", selected_answer_id: null, response: "Lamp Register v2 item 12 records one lamp.", score: 6, max: 8, rubric_version: "r8-source-0.1.0", rubric_levels: [2, 2, 1, 1], scored_by: "self" }), NOW);
    return s;
  };
  it("round-trips exactly", () => {
    const s = sample(); const r = E.parseImport(E.exportJson(s, NOW), [meta.lesson_id]);
    expect(r.ok).toBe(true); if (r.ok) expect(r.store).toEqual(s);
  });
  it("keeps the fields the review asks for on every attempt, and no name", () => {
    const a = sample().attempts[1];
    for (const k of ["item_id", "bank_version", "form", "outcome", "selected_answer_id", "response", "score", "rubric_version", "scored_by", "assistance", "duration_optional", "committed_at", "source_packet_hash"]) expect(a).toHaveProperty(k);
    expect(JSON.stringify(sample())).not.toMatch(/"name"|"email"/);
  });
  it("the readable copy says who scored what", () => { const t = E.exportText(sample()); expect(t).toMatch(/C\/CW1 O3: 6\/8 \(self\)/); expect(t).toMatch(/C\/C1 O1: 1\/1 \(automatic\)/); });
  const bad: [string, (f: Record<string, any>) => void, RegExp][] = [
    ["not JSON", () => { throw "raw"; }, /not valid JSON/],
    ["another app", (f) => { f.app = "x"; }, /not an Open Islamic Education/],
    ["a newer schema", (f) => { f.schema = 2; }, /schema 2 is not supported/],
    ["an unknown lesson", (f) => { f.store.records.XYZ999 = f.store.records[meta.lesson_id]; }, /not a lesson this site has/],
    ["an unknown state", (f) => { f.store.records[meta.lesson_id].progress = "mastered"; }, /progress: invalid/],
    ["a human score claimed by the learner's file", (f) => { f.store.attempts[0].scored_by = "human"; }, /human score cannot be imported/],
    ["a human-scored record", (f) => { f.store.records[meta.lesson_id].progress = "human_scored"; }, /human score cannot be imported/],
    ["a repeated attempt", (f) => { f.store.attempts.push(f.store.attempts[0]); }, /appears twice/],
    ["a rubric level out of range", (f) => { f.store.attempts[1].rubric_levels = [3, 0, 0, 0]; }, /rubric_levels: invalid/],
    ["a prototype key", (f) => { f.store.records[meta.lesson_id].flags = JSON.parse('{"__proto__":{"x":1},"script_aid":true,"text_mode":false,"assistance":[]}'); }, /forbidden key __proto__/],
    ["a bad relation in a note", (f) => { f.store.records[meta.lesson_id].notes = [{ id: "n", claim: "c", source_id: "s", locator: "l", relation: "proves", limitation: "x", version: "v", asked_what_not_proved: false, created_at: NOW }]; }, /notes\[0\]: invalid/],
  ];
  for (const [what, spoil, why] of bad) it(`refuses ${what}`, () => {
    let text: string;
    try { const f = JSON.parse(E.exportJson(sample(), NOW)); spoil(f); text = JSON.stringify(f); } catch { text = "{not json"; }
    const r = E.parseImport(text, [meta.lesson_id]); expect(r.ok).toBe(false); if (!r.ok) expect(r.errors.join("; ")).toMatch(why);
  });
  it("refuses a file that is too large before parsing it", () => { const r = E.parseImport("x".repeat(E.MAX_IMPORT_BYTES + 1), [meta.lesson_id]); expect(r.ok).toBe(false); });
  it("merging never drops or overwrites a committed attempt", () => {
    const a = sample(); const b = sample(); b.attempts = [attempt("at-1", { score: 0 }), attempt("at-3")];
    const m = E.mergeStores(a, b);
    expect(m.attempts.map((x) => x.attempt_id).sort()).toEqual(["at-1", "at-2", "at-3"]);
    expect(m.attempts.find((x) => x.attempt_id === "at-1")!.score).toBe(1);
  });
  it("refuses to commit the same attempt twice", () => { const s = sample(); expect(() => E.addAttempt(s, attempt("at-1"), NOW)).toThrow(E.TransitionError); });
  it("saves, loads and deletes through storage, and survives a damaged copy", () => {
    const kv = E.memoryKV(); const s = sample();
    expect(E.saveStore(kv, s)).toBe(true);
    expect(E.loadStore(kv, [meta.lesson_id])).toEqual({ store: s, problem: null });
    E.deleteStore(kv); expect(E.loadStore(kv, [meta.lesson_id]).store).toEqual(E.emptyStore());
    kv.set(E.STORE_KEY, "{broken"); const l = E.loadStore(kv, [meta.lesson_id]);
    expect(l.store).toEqual(E.emptyStore()); expect(l.problem).toBeTruthy();
    expect(kv.get(E.STORE_KEY)).toBe("{broken"); // the damaged copy is left for the learner, not overwritten on load
  });
  it("reports storage that cannot be kept", () => { expect(E.memoryKV().persistent).toBe(false); expect(E.browserKV().persistent).toBe(false); });
});

describe("sixth review: an imported record cannot claim more than happened (R6-21, R6-22, R6-24, R6-26)", () => {
  const base = (): Record<string, any> => { const st0 = E.emptyStore(); st0.records[meta.lesson_id] = E.reduce(E.newRecord(meta, "en", NOW), { type: "start" }, NOW); return JSON.parse(E.exportJson(st0, NOW)); };
  const tryImport = (f: Record<string, any>, opts?: Record<string, string[]>) => E.parseImport(JSON.stringify(f), [meta.lesson_id], opts);
  it("R6-21: a paused record that would resume to human_scored is refused", () => {
    const f = base(); Object.assign(f.store.records[meta.lesson_id], { progress: "paused", resume_to: "human_scored" });
    const r = tryImport(f); expect(r.ok).toBe(false); if (!r.ok) expect(r.errors.join("; ")).toMatch(/human score cannot be imported/);
  });
  it("R6-22: a draft that names an answer or an order the form does not have is refused", () => {
    const opts = { C1: ["fataha-fath", "x", "y"] };
    const f = base(); f.store.records[meta.lesson_id].assessment = { form: "C", status: "draft", draft: { order: { C1: ["fataha-fath", "x", "y"] }, answers: { C1: "bogus" }, written: {}, started_at: NOW }, submitted_at: null, self_rated: false };
    const r = tryImport(f, opts); expect(r.ok).toBe(false); if (!r.ok) expect(r.errors.join("; ")).toMatch(/not one of its answers/);
    f.store.records[meta.lesson_id].assessment.draft.answers = { C1: "x" }; f.store.records[meta.lesson_id].assessment.draft.order = { C1: ["x", "x", "bogus"] };
    const r2 = tryImport(f, opts); expect(r2.ok).toBe(false); if (!r2.ok) expect(r2.errors.join("; ")).toMatch(/not an order of its answers/);
    f.store.records[meta.lesson_id].assessment.draft.order = { C1: ["y", "x", "fataha-fath"] };
    expect(tryImport(f, opts).ok).toBe(true);
  });
  it("R6-26: an impossible score or a date that does not exist is refused", () => {
    const att = { attempt_id: "at-9", attempt_type: "assessment", lesson_id: meta.lesson_id, lesson_version: meta.lesson_version, activity: "S5", activity_version: meta.activity_version, item_id: "C1", bank_version: meta.bank_version, form: "C", outcome: "O1", selected_answer_id: "fataha-fath", response: null, score: 1, max: 1, rubric_version: null, rubric_levels: null, scored_by: "automatic", assistance: [], duration_optional: null, committed_at: NOW, source_packet_hash: meta.source_packet_hash };
    for (const bad of [{ score: 7, max: 1 }, { score: -1 }, { score: 0.5 }, { score: 1, max: null }, { committed_at: "2026-02-31" }]) {
      const f = base(); f.store.attempts = [{ ...att, ...bad }];
      expect(tryImport(f).ok).toBe(false);
    }
    const ok = base(); ok.store.attempts = [att]; expect(tryImport(ok).ok).toBe(true);
  });
  it("R6-24: a new activity version alone marks the record stale", () => {
    const r = E.newRecord(meta, "en", NOW);
    expect(E.isStale(r, { ...meta, activity_version: meta.activity_version + "-next" })).toBe(true);
    expect(E.reduce(r, { type: "version", meta: { ...meta, activity_version: meta.activity_version + "-next" } }, NOW).superseded).toHaveLength(1);
  });
});

describe("offline pack", () => {
  it("checks a manifest's shape and refuses paths that climb out", () => {
    const f = { path: "/en/studio/isl101-01-01/", sha256: "a".repeat(64), bytes: 1 };
    const m = { pack: "p", version: "v", target: "preview", locale_ui: "en", locale_content: "en", lesson_id: "ISL101-01-01", files: [f] };
    expect(E.checkManifest(m)).toEqual([]);
    expect(E.checkManifest({ ...m, files: [{ ...f, path: "/assets/../../x" }] })).not.toEqual([]);
    expect(E.checkManifest({ ...m, files: [{ ...f, path: "https://elsewhere/x" }] })).not.toEqual([]);
    expect(E.checkManifest({ ...m, files: [{ ...f, sha256: "ABC" }] })).not.toEqual([]);
  });
  it("R6-23: refuses a foreign target, a wrong lesson or locale, a repeated path, a negative size and a protocol-relative path", () => {
    const f = { path: "/en/studio/isl101-01-01/", sha256: "a".repeat(64), bytes: 1 };
    const m = { pack: "p", version: "v", target: "preview", locale_ui: "en", locale_content: "en", lesson_id: "ISL101-01-01", files: [f] };
    const want = { target: "preview", locale_ui: "en", lesson_id: "ISL101-01-01" };
    expect(E.checkManifest(m, want)).toEqual([]);
    expect(E.checkManifest({ ...m, target: "alien" }).join("; ")).toMatch(/preview or release/);
    expect(E.checkManifest({ ...m, lesson_id: "ISL999-01-01" }, want).join("; ")).toMatch(/the page expects/);
    expect(E.checkManifest({ ...m, locale_ui: "fr" }, want).join("; ")).toMatch(/the page expects/);
    expect(E.checkManifest({ ...m, files: [f, f] }).join("; ")).toMatch(/twice/);
    expect(E.checkManifest({ ...m, files: [{ ...f, bytes: -1 }] })).not.toEqual([]);
    expect(E.checkManifest({ ...m, files: [{ ...f, path: "//elsewhere.example/x" }] })).not.toEqual([]);
    expect(E.checkManifest({ ...m, extra: 1 }).join("; ")).toMatch(/unknown field/);
  });
  it("tells a partial, stale and complete download apart", () => {
    expect(E.packState(null, "v2")).toEqual({ status: "none" });
    expect(E.packState({ version: "v2", done: 3, total: 31, error: "x" }, "v2").status).toBe("partial");
    expect(E.packState({ version: "v1", done: 31, total: 31 }, "v2").status).toBe("stale");
    expect(E.packState({ version: "v2", done: 31, total: 31, bytes: 9 }, "v2").status).toBe("ready");
  });
  it("hashes bytes with SHA-256", async () => expect(await E.sha256Hex(new TextEncoder().encode("abc"))).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"));
});

describe("page data", () => {
  it("carries the versions a record is bound to, and a source packet hash over the sources", () => {
    const d = pageData(st, { lang: "ur", target: "preview" });
    expect(d.meta.source_packet_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(d.meta.source_packet_hash.slice(0, 12)).toBe(d.meta.source_packet_version);
    expect(d.lang).toBe("ur"); expect(d.meta.locale_content).toBe("en");
    expect(canonical({ b: 1, a: [2, { d: 1, c: 2 }] })).toBe('{"a":[2,{"c":2,"d":1}],"b":1}');
  });
});

describe("the studio beyond lesson 1.1 (sixth review B2)", () => {
  const explore = (order: unknown) => { const x = clone(st); const s1 = x.lesson.steps.find((s: Any) => s.id === "S1"); Object.assign(s1, { kind: "explore", terms: [{ term: "T", text: "A term (test fixture)." }], order }); return x; };
  const good = { prompt: "Put these in order.", items: [{ id: "b", text: "second" }, { id: "a", text: "first" }, { id: "c", text: "third" }], answer: ["a", "b", "c"], explain: "First, second, third." };
  it("accepts an explorer step with a well-formed ordering activity", () => { expect(checkStudio(explore(good))).toEqual([]); });
  it("refuses an ordering activity that is already solved, misses an item or repeats one", () => {
    expect(checkStudio(explore({ ...good, answer: ["b", "a", "c"] })).join("; ")).toMatch(/already solved/);
    expect(checkStudio(explore({ ...good, answer: ["a", "b"] })).join("; ")).toMatch(/order of exactly its items/);
    expect(checkStudio(explore({ ...good, answer: ["a", "a", "c"] })).join("; ")).toMatch(/order of exactly its items/);
  });
  it("lets a bank declare its own outcomes", () => {
    const b = clone(st.bank); b.outcomes = ["X1"];
    expect(checkBank(b).join("; ")).toMatch(/outcome/);
    b.items.forEach((i: Any) => { i.outcome = "X1"; });
    expect(checkBank(b).filter((e: string) => /outcome/.test(e))).toEqual([]);
  });
  it("the pilot route names only lessons that exist, puts prerequisites first and adds up to its minutes", () => {
    const pilot = loadPilot();
    expect(pilot?.minutes).toBe(280);
    const studios = listStudios().map((slug: string) => loadStudio(slug));
    if (studios.length === pilot.lessons.length) expect(checkPilot(pilot, studios)).toEqual([]);
    const bad = { ...pilot, lessons: [{ slug: "isl101-05-04", goal: "g", after: ["isl101-01-01"] }, ...pilot.lessons.filter((l: Any) => l.slug !== "isl101-05-04")] };
    if (studios.length === pilot.lessons.length) expect(checkPilot(bad, studios).join("; ")).toMatch(/does not come before it/);
    expect(checkPilot({ minutes: 70, lessons: [{ slug: "nope", goal: "g", after: [] }] }, studios).join("; ")).toMatch(/no studio packet/);
  });
});
