// The one checker for school content. The command-line check and the build both call
// `checkSite`, so what is checked is what is published. Every problem names the record and
// the field. An unknown block type, an unknown field or a question without feedback is an
// error: nothing is skipped quietly.
import { join } from "node:path";
import { expandVerses, words } from "./util.mjs";
import { ADULT_NOTE_MAX, gradeNumberOf, limitsOf, longSentences } from "./grades.mjs";
import { GENERATED_KIND, PROMPT_ENDING, generatedPictureProblems, promptEndsWell, isRasterName, rasterFileProblems } from "./pictures.mjs";
import { TOKEN, arabicProblems, verseRunIn, vocabularyOf, wordCount } from "./words.mjs";
import { AI_REVIEWERS, releaseBasis, releasedBlockProblems, reviewLogProblems, reviewedRecords } from "./release.mjs";

export const BLOCK_TYPES = ["story", "text", "more", "source", "gloss", "figure", "example", "compare", "sequence", "safety", "verse", "words", "choice", "sort", "order", "case", "inspect", "listen", "teachback", "selfcheck"];
export const ACTIVITY_TYPES = ["choice", "sort", "order", "case", "inspect", "listen", "teachback", "selfcheck"];
export const EVIDENCE = ["predict", "guided", "independent"];
export const CHECK_KINDS = ["recall", "meaning", "source", "apply"];
const RESERVED_SLUGS = /^(unit-\d+|refreshers|exhibition|answers|print|podcast|sources|offline|explore|practice|parents-and-teachers)$/;
const ID = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Text an author must never type. Qur'an text comes from the snapshot; honorifics are rendered.
const ARABIC_SCRIPT = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const HONORIFIC = /\(\s*(?:saw|saws|pbuh|sas|as|ra|rah)\s*\)|peace (?:and blessings )?be upon h(?:im|er)|may (?:allah|god) be pleased|sall[a']?llahu|alayhi (?:al-)?salam/i;
const HTMLISH = /<\/?[a-zA-Z!]/;
const URLISH = /\bhttps?:\/\/|\bwww\./i;
const BARE_PROPHET = /\b[Tt]he Prophet(?!\s+(?:Muhammad|Ibrahim|Musa|Yusuf|Isma[‘'`]?il|Nuh|Isa|Adam|Dawud|Sulayman|Yunus|Ya[‘'`]?qub|Harun)\b)/;

export function checkSite(site, opts = {}) {
  const partial = opts.partial ?? process.env.SCHOOL_PARTIAL === "1";
  const errors = [...(site.problems ?? [])];
  const warnings = [];
  const E = (where, msg) => errors.push(`${where}: ${msg}`);
  const W = (where, msg) => warnings.push(`${where}: ${msg}`);
  const soft = (where, msg) => (partial ? W(where, `${msg} (allowed while the course is being written)`) : E(where, msg));
  const stats = { courses: 0, units: 0, lessons: 0, investigations: 0, checkItems: 0, recall: 0, bridges: 0, activities: 0 };
  const seenIds = new Map();
  const claimId = (id, where) => {
    if (typeof id !== "string" || !ID.test(id)) return E(where, `"${id}" is not a valid id (lower-case letters, digits, dots and hyphens)`);
    if (seenIds.has(id)) E(where, `id "${id}" is already used in ${seenIds.get(id)}`); else seenIds.set(id, where);
  };

  const assetIds = new Map((site.assets.assets ?? []).map((a) => [a.id, a]));
  const hadithIds = new Map((site.hadith.reports ?? []).map((r) => [r.id, r]));
  const workIds = new Map((site.register.works ?? []).map((w) => [w.id, w]));
  // The Sources page tells a reader which commit of the museum's records the verses were copied from.
  // A snapshot that cannot say so is not shown: run tools/snapshot-quran.mjs to write it again.
  if (Object.keys(site.quran.verses ?? {}).length && !/^[0-9a-f]{40}$/.test(String(site.quran.source?.commit ?? ""))) E("sources/quran.snapshot.json", "does not record the commit of the museum's records it was copied from (source.commit): run tools/snapshot-quran.mjs");

  // The vocabulary `{w:id}` may cite while one course's lessons, units, bridges, exhibition and episode are
  // read, and null everywhere else. `cited` collects the verses a lesson shows through it.
  let vocab = null, cited = null;
  const entryShown = (e) => { if (e?.quran && cited) cited.add(`q:${e.quran}`); };
  function tokens(value, where) {
    if (!value.includes("{w:")) return;
    if (!vocab) return E(where, "uses a vocabulary token {w:...}: only lessons, units, bridges, the exhibition and the podcast of a course with a vocabulary.yaml may");
    if ((value.match(TOKEN) ?? []).length !== value.split("{w:").length - 1) E(where, "holds a badly written vocabulary token (write {w:entry-id})");
    for (const m of value.matchAll(TOKEN)) { const e = vocab.get(m[1]); if (e) entryShown(e); else E(where, `"{w:${m[1]}}" is not an entry of this course's vocabulary.yaml`); }
    // Words set side by side read as one run, so they are checked as one.
    for (const chain of value.match(new RegExp(`(?:${TOKEN.source}(?:(?!\\{w:)[\\s\\p{P}])*){2,}`, "gu")) ?? []) arabicRun([...chain.matchAll(TOKEN)].map((m) => vocab.get(m[1])), where);
  }
  function arabicRun(entries, where) {
    const joined = entries.map((e) => (typeof e?.ar === "string" ? e.ar : "|")).join(" ");
    for (const piece of joined.split("|")) { const ref = piece.trim() && runOf(piece, where); if (ref) return E(where, `sets vocabulary words side by side that repeat three words in a row of Qur'an ${ref}. Show the verse from the snapshot instead`); }
  }
  // Without the full Tanzil text nothing can be compared, so a vocabulary then fails the check.
  function runOf(text_, where) {
    try { return verseRunIn(text_); } catch (e) { E(where, `cannot be compared with the Qur'an text (${e instanceof Error ? e.message : e})`); return null; }
  }

  // ---- reading rules by grade (src/lib/grades.mjs) ------------------------------------------
  // `young` is set while a course of Grades 1 to 5 is read: the longest sentence its children may be given.
  // `reading` is `young` while a text the child reads or hears is checked, and null for anything else.
  let young = null, reading = null;
  const asChild = (fn) => { const was = reading; reading = young; try { return fn(); } finally { reading = was; } };
  /** A field written for the adult beside the child, or for the record's own keeping: never held to a child's sentence length. */
  const forAdult = (rule) => ({ ...rule, check: (v, w) => { const was = reading; reading = null; try { rule.check(v, w); } finally { reading = was; } } });
  /** A field of a record that is otherwise for adults, which the child reads or hears. */
  const forChild = (rule) => ({ ...rule, check: (v, w) => asChild(() => rule.check(v, w)) });

  // ---- text rules -------------------------------------------------------------------------
  function text(value, where, { required = true, max = 1200 } = {}) {
    if (value === undefined || value === null || value === "") { if (required) E(where, "is missing"); return; }
    if (typeof value !== "string") return E(where, "must be text");
    if (!value.trim()) return E(where, "is empty");
    if (value.length > max) E(where, `is ${value.length} characters long (limit ${max}): split it or move detail behind "Read more"`);
    if (ARABIC_SCRIPT.test(value)) E(where, "contains typed Arabic script. Qur'an text comes only from the snapshot; write other Arabic words in Latin letters");
    if (HONORIFIC.test(value)) E(where, "contains a typed honorific. Honorifics are added by the renderer");
    if (HTMLISH.test(value)) E(where, "contains markup. Lesson text is plain text; use a block type instead");
    if (URLISH.test(value)) E(where, "contains a web address. Link a source record instead");
    if (/\\["'nt]/.test(value)) E(where, "contains a backslash escape that was not read as one. Put the whole value in double quotes");
    if (BARE_PROPHET.test(value)) E(where, "says \"the Prophet\" without a name. Write \"Prophet Muhammad\" (or the prophet meant) in full");
    if (reading) for (const s of longSentences(value, reading.max)) E(where, `has a sentence of ${s.words} words; in Grade ${reading.grade} a sentence the child reads or hears has ${reading.max} words at most. Split it: "${s.text}"`);
    tokens(value, where);
  }
  function shape(obj, where, fields) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) { E(where, "must be a record"); return false; }
    for (const key of Object.keys(obj)) if (!(key in fields)) E(where, `unknown field "${key}"`);
    for (const [key, rule] of Object.entries(fields)) {
      const req = !rule.optional;
      if (obj[key] === undefined) { if (req) E(`${where}.${key}`, "is missing"); continue; }
      rule.check?.(obj[key], `${where}.${key}`);
    }
    return true;
  }
  const T = (o = {}) => ({ check: (v, w) => text(v, w, o), ...o });
  const opt = (rule) => ({ ...rule, optional: true });
  const list = (itemCheck, { min = 1, max = 99 } = {}) => ({
    check: (v, w) => {
      if (!Array.isArray(v)) return E(w, "must be a list");
      if (v.length < min || v.length > max) E(w, `has ${v.length} entries (expected ${min === max ? min : `${min} to ${max}`})`);
      v.forEach((item, i) => itemCheck(item, `${w}[${i}]`));
    },
  });
  const oneOf = (values) => ({ check: (v, w) => { if (!values.includes(v)) E(w, `"${v}" is not one of ${values.join(", ")}`); } });
  const num = (min, max) => ({ check: (v, w) => { if (typeof v !== "number" || v < min || v > max) E(w, `must be a number from ${min} to ${max}`); } });

  // ---- source references ------------------------------------------------------------------
  function sourceRef(ref, where) {
    if (typeof ref !== "string") return E(where, "must be a source reference");
    if (ref.startsWith("q:")) {
      let verses = [];
      try { verses = expandVerses(ref.slice(2)); } catch (e) { return E(where, e.message); }
      for (const v of verses) if (!site.quran.verses?.[v]) E(where, `Qur'an ${v} is not in the snapshot: add it to sources/quran.refs.yaml and run tools/snapshot-quran.mjs`);
    } else if (ref.startsWith("h:")) {
      if (!hadithIds.has(ref.slice(2))) E(where, `"${ref}" is not in sources/hadith.yaml`);
    } else if (ref.startsWith("w:")) {
      if (!workIds.has(ref.slice(2))) E(where, `"${ref}" is not in sources/register.yaml`);
    } else E(where, `"${ref}" is not a source reference (q:sura:aya, h:id or w:id)`);
  }

  // ---- blocks -----------------------------------------------------------------------------
  // An option or an item may carry a registered picture beside its words. The words stay: they are its name.
  const picture = opt({ check: (v, w) => { const a = assetIds.get(v); if (!a) E(w, `"${v}" is not in assets/register.yaml`); else if (a.status !== "original" || !a.file) E(w, `"${v}" has no finished picture file (status "${a.status}")`); } });
  const optionRule = (o, w) => shape(o, w, { id: { check: (v, ww) => { if (!SLUG.test(String(v))) E(ww, "must be a short id"); } }, text: T({ max: 320 }), picture, correct: opt({ check: (v, ww) => { if (v !== true) E(ww, "is either true or left out"); } }), feedback: T({ max: 420 }) });
  function options(v, w, { min = 2, max = 5, multipleOk = false } = {}) {
    list(optionRule, { min, max }).check(v, w);
    if (!Array.isArray(v)) return;
    const ids = v.map((o) => o?.id);
    if (new Set(ids).size !== ids.length) E(w, "two options share an id");
    const right = v.filter((o) => o?.correct === true).length;
    if (right === 0) E(w, "no option is marked correct");
    if (right > 1 && !multipleOk) E(w, "more than one option is marked correct (set multiple_ok: true only when several responsible answers succeed)");
  }
  function choiceFields(block, { inner = false } = {}) {
    return {
      type: {}, id: { check: (v, w) => { if (!SLUG.test(String(v))) E(w, "must be a short id"); } },
      evidence: inner ? opt(oneOf(EVIDENCE)) : oneOf(EVIDENCE),
      prompt: T({ max: 320 }),
      multiple_ok: opt({ check: (v, w) => { if (v !== true) E(w, "is either true or left out"); } }),
      keep_order: opt({ check: (v, w) => { if (v !== true) E(w, "is either true or left out"); } }),
      options: { check: (v, w) => options(v, w, { multipleOk: block.multiple_ok === true }) },
      unsure: T({ max: 320 }), hint: T({ max: 240 }),
      reason: opt({ check: (v, w) => shape(v, w, { prompt: T({ max: 240 }), options: { check: (vv, ww) => options(vv, ww) } }) }),
      retry: opt({ check: (v, w) => shape(v, w, { prompt: T({ max: 420 }), options: { check: (vv, ww) => options(vv, ww) } }) }),
    };
  }
  function sortFields(inner) {
    return {
      type: {}, id: { check: (v, w) => { if (!SLUG.test(String(v))) E(w, "must be a short id"); } },
      evidence: inner ? opt(oneOf(EVIDENCE)) : oneOf(EVIDENCE), prompt: T({ max: 320 }),
      categories: list((c, w) => shape(c, w, { id: {}, label: T({ max: 60 }) }), { min: 2, max: 4 }),
      items: list((it, w) => shape(it, w, { id: {}, text: T({ max: 260 }), picture, category: {}, also: opt({}), feedback: T({ max: 320 }) }), { min: 3, max: 8 }),
      // A hint is required: the Help page promises one for every question.
      after: opt(T({ max: 320 })), hint: T({ max: 240 }), unsure: opt(T({ max: 320 })),
    };
  }
  function orderFields(inner) {
    return {
      type: {}, id: { check: (v, w) => { if (!SLUG.test(String(v))) E(w, "must be a short id"); } },
      evidence: inner ? opt(oneOf(EVIDENCE)) : oneOf(EVIDENCE), prompt: T({ max: 320 }),
      items: list((it, w) => shape(it, w, { id: {}, text: T({ max: 220 }), picture }), { min: 3, max: 7 }),
      orders: list((o, w) => { if (!Array.isArray(o)) E(w, "must be a list of item ids"); }, { min: 1, max: 6 }),
      why: T({ max: 420 }), hint: T({ max: 240 }), unsure: opt(T({ max: 320 })),
    };
  }
  function activityExtras(block, where) {
    if (block.type === "sort" && Array.isArray(block.items) && Array.isArray(block.categories)) {
      const cats = new Set(block.categories.map((c) => c?.id));
      for (const [i, it] of block.items.entries()) {
        if (!cats.has(it?.category)) E(`${where}.items[${i}].category`, `"${it?.category}" is not one of this activity's categories`);
        if (it?.also !== undefined && !(Array.isArray(it.also) && it.also.every((c) => cats.has(c)))) E(`${where}.items[${i}].also`, "must list other categories that are also acceptable");
      }
    }
    if (block.type === "order" && Array.isArray(block.items) && Array.isArray(block.orders)) {
      const ids = block.items.map((i) => i?.id).sort().join("|");
      block.orders.forEach((o, i) => { if (Array.isArray(o) && [...o].sort().join("|") !== ids) E(`${where}.orders[${i}]`, "must contain every item id exactly once"); });
    }
  }

  function block(b, where, ctx) {
    if (!b || typeof b !== "object") return E(where, "must be a block");
    if (!BLOCK_TYPES.includes(b.type)) return E(where, `unknown block type "${b.type}". Known types: ${BLOCK_TYPES.join(", ")}`);
    const w = `${where}(${b.type})`;
    switch (b.type) {
      case "story": case "text": shape(b, w, { type: {}, text: T({ max: 900 }) }); ctx.core += words(b.text); break;
      case "more": shape(b, w, { type: {}, title: T({ max: 80 }), text: T({ max: 1400 }), source: opt({ check: sourceRef }) }); break;
      case "source":
        shape(b, w, { type: {}, ref: { check: sourceRef }, teach_heading: opt(T({ max: 80 })), teach: T({ max: 600 }), applies: opt(T({ max: 600 })) });
        ctx.core += words(b.teach) + words(b.applies); ctx.usedSources.add(b.ref); break;
      case "gloss":
        shape(b, w, { type: {}, term: {} });
        if (!ctx.terms.has(b.term)) E(`${w}.term`, `"${b.term}" is not one of this lesson's terms`);
        break;
      case "figure": {
        shape(b, w, { type: {}, asset: {}, state: opt(oneOf(["before", "after"])), caption: opt(T({ max: 200 })) });
        const a = assetIds.get(b.asset);
        if (!a) E(`${w}.asset`, `"${b.asset}" is not in assets/register.yaml`);
        else if (b.state === "after" && !a.alt_after) E(`${w}.asset`, `"${b.asset}" has no alt_after text for the state shown after the task`);
        ctx.usedAssets.add(b.asset); break;
      }
      case "example":
        shape(b, w, { type: {}, title: T({ max: 80 }), setup: T({ max: 420 }), moves: list((m, ww) => shape(m, ww, { label: T({ max: 60 }), text: T({ max: 320 }) }), { min: 2, max: 5 }) });
        ctx.core += words(b.setup) + (b.moves ?? []).reduce((n, m) => n + words(m?.text), 0); ctx.hasExample = true; break;
      case "compare":
        shape(b, w, { type: {}, title: opt(T({ max: 100 })), columns: list((c, ww) => text(c, ww, { max: 60 }), { min: 2, max: 3 }), rows: list((r, ww) => { shape(r, ww, { label: T({ max: 80 }), cells: list((c, www) => text(c, www, { max: 260 }), { min: 2, max: 3 }) }); if (Array.isArray(r?.cells) && Array.isArray(b.columns) && r.cells.length !== b.columns.length) E(ww, "has a different number of cells from the columns"); }, { min: 2, max: 6 }) });
        break;
      case "sequence":
        shape(b, w, { type: {}, title: opt(T({ max: 100 })), note: opt(T({ max: 320 })), items: list((it, ww) => shape(it, ww, { label: opt(T({ max: 80 })), text: T({ max: 260 }) }), { min: 2, max: 8 }) });
        break;
      case "safety": shape(b, w, { type: {}, title: T({ max: 80 }), text: T({ max: 600 }) }); ctx.core += words(b.text); break;
      case "verse": verseBlock(b, w); ctx.core += words(b.teach); ctx.usedSources.add(b.ref); break;
      case "words":
        shape(b, w, { type: {}, title: opt(T({ max: 80 })), entries: list((id, ww) => { const e = vocab?.get(id); if (e) entryShown(e); else E(ww, `"${id}" is not an entry of this course's vocabulary.yaml`); }, { min: 1, max: 20 }) });
        if (vocab && Array.isArray(b.entries)) arabicRun(b.entries.map((id) => vocab.get(id)), `${w}.entries`);
        break;
      case "choice": shape(b, w, choiceFields(b, ctx)); break;
      case "sort": shape(b, w, sortFields(ctx.inner)); break;
      case "order": shape(b, w, orderFields(ctx.inner)); break;
      case "case":
        shape(b, w, {
          type: {}, id: {}, evidence: oneOf(EVIDENCE), prompt: T({ max: 320 }), note: opt(T({ max: 240 })),
          branches: list((br, ww) => {
            shape(br, ww, { id: {}, label: T({ max: 120 }), outcome: T({ max: 420 }), follow: opt({}) });
            if (br?.follow) {
              if (!["choice", "sort", "order"].includes(br.follow.type)) E(`${ww}.follow`, "must be a choice, sort or order block");
              else { block(br.follow, `${ww}.follow`, { ...ctx, inner: true, activities: [] }); }
            }
          }, { min: 2, max: 5 }),
        });
        break;
      case "inspect":
        shape(b, w, { type: {}, id: {}, prompt: T({ max: 240 }), clues: list((c, ww) => shape(c, ww, { id: {}, label: T({ max: 80 }), reveal: T({ max: 320 }) }), { min: 2, max: 6 }) });
        break;
      case "listen":
        shape(b, w, { type: {}, id: {}, ref: { check: sourceRef }, intro: T({ max: 420 }), phrases: list((p, ww) => shape(p, ww, { ref: { check: sourceRef }, gist: T({ max: 260 }) }), { min: 1, max: 8 }), note: opt(T({ max: 320 })) });
        if (typeof b.ref === "string" && !b.ref.startsWith("q:")) E(`${w}.ref`, "a listening passage is a Qur'an reference");
        ctx.usedSources.add(b.ref); break;
      case "teachback":
        shape(b, w, { type: {}, id: {}, prompt: T({ max: 320 }), model: T({ max: 600 }), criteria: list((c, ww) => text(c, ww, { max: 160 }), { min: 3, max: 3 }) });
        break;
      case "selfcheck":
        shape(b, w, { type: {}, id: {}, prompt: T({ max: 240 }), criteria: list((c, ww) => text(c, ww, { max: 200 }), { min: 2, max: 6 }) });
        break;
    }
    if (ACTIVITY_TYPES.includes(b.type)) {
      activityExtras(b, w);
      if (!ctx.inner) {
        ctx.activities.push(b);
        if (ctx.activityIds.has(b.id)) E(`${w}.id`, `"${b.id}" is used twice in this record`); else ctx.activityIds.add(b.id);
        stats.activities++;
      }
    }
  }
  // The whole verse with words pointed at by number: nothing of the verse is typed.
  function verseBlock(b, w) {
    let count = 0;
    shape(b, w, {
      type: {},
      ref: { check: (v, ww) => {
        sourceRef(v, ww);
        if (!/^q:\d{1,3}:\d{1,3}$/.test(String(v))) return E(ww, "is one Qur'an verse, q:sura:aya");
        const verse = site.quran.verses?.[String(v).slice(2)];
        if (verse) count = wordCount(verse, site.quran);
      } },
      numbered: opt({ check: (v, ww) => { if (v !== true) E(ww, "is either true or left out"); } }),
      marks: opt(list((m, ww) => shape(m, ww, {
        words: list((n, www) => { if (!Number.isInteger(n) || n < 1 || (count && n > count)) E(www, `word ${n} is not in this verse, which has words 1 to ${count}`); }, { min: 1, max: 40 }),
        label: T({ max: 160 }),
      }), { min: 1, max: 8 })),
      teach: opt(T({ max: 600 })),
    });
    for (const [i, m] of (Array.isArray(b.marks) ? b.marks : []).entries()) if (Array.isArray(m?.words) && new Set(m.words).size !== m.words.length) E(`${w}.marks[${i}].words`, "names a word twice");
    if (b.numbered === undefined && b.marks === undefined) E(w, "needs marks or numbered: true (to show a verse alone, use a source block)");
  }

  const newCtx = (terms = []) => ({ core: 0, terms: new Set(terms.map((t) => t?.id)), usedSources: new Set(), usedAssets: new Set(), activities: [], activityIds: new Set(), hasExample: false, inner: false });
  function steps(v, where, ctx, { min = 2, max = 7 } = {}) {
    list((s, w) => {
      shape(s, w, { id: { check: (vv, ww) => { if (!SLUG.test(String(vv))) E(ww, "must be a short id"); } }, title: T({ max: 80 }), minutes: opt(num(1, 30)), blocks: list((b, ww) => block(b, ww, ctx), { min: 1, max: 12 }) });
    }, { min, max }).check(v, where);
    if (Array.isArray(v)) { const ids = v.map((s) => s?.id); if (new Set(ids).size !== ids.length) E(where, "two steps share an id"); }
  }
  // "released" is the state of a course released on its AI review (decision D20). The four fields after the note
  // belong to it; the end of this function checks them against the course's review log.
  const review = forAdult({ check: (v, w) => shape(v, w, { status: oneOf(["draft", "in-review", "released", "approved", "withdrawn"]), authored_by: T({ max: 160 }), human_review: {}, note: opt(T({ max: 400 })),
    ai_review: opt({ check: (a, ww) => shape(a, ww, { by: {}, date: {} }) }), revised_by: opt(T({ max: 160 })), released: opt({}), log: opt(T({ max: 160 })) }) });

  // ---- lesson -----------------------------------------------------------------------------
  function lesson(l, course, unitIds) {
    const where = l.file ?? `lesson ${l.id}`;
    claimId(l.id, where);
    const ctx = newCtx(l.terms ?? []);
    const lim = limitsOf(site, course);
    cited = ctx.usedSources;
    asChild(() => shape(l, where, {
      id: {}, unit: { check: (v, w) => { if (!unitIds.has(v)) soft(w, `unit "${v}" does not exist in this course`); } },
      number: num(1, 400), slug: { check: (v, w) => { if (!SLUG.test(String(v)) || RESERVED_SLUGS.test(String(v))) E(w, "must be a lower-case slug that is not a reserved page name"); } },
      title: T({ max: 80 }), question: { check: (v, w) => { text(v, w, { max: 120 }); if (typeof v === "string" && !v.trim().endsWith("?")) E(w, "is the lesson's one question and must end with a question mark"); } },
      outcome: { check: (v, w) => { shape(v, w, { id: {}, can: T({ max: 200 }) }); if (v?.id) claimId(v.id, w); } },
      minutes: num(lim.minutes[0], lim.minutes[1]), updated: { check: (v, w) => { if (!DATE.test(String(v))) E(w, "must be a date, YYYY-MM-DD"); } }, review,
      terms: list((t, w) => shape(t, w, { id: {}, term: T({ max: 40 }), plain: T({ max: 160 }) }), { min: 0, max: lim.terms }),
      sources: list(sourceRef, { min: 1, max: 6 }),
      steps: { check: (v, w) => steps(v, w, ctx, { min: 3, max: 7 }) },
      recall: list((r, w) => { shape(r, w, { id: {}, q: T({ max: 240 }), a: T({ max: 420 }) }); if (r?.id) claimId(r.id, w); }, { min: 2, max: 2 }),
      explore: opt(list((x, w) => shape(x, w, { title: T({ max: 80 }), text: T({ max: 900 }), source: opt({ check: sourceRef }), answer: opt(T({ max: 600 })) }), { min: 1, max: 3 })),
      paper: { check: (v, w) => shape(v, w, { title: T({ max: 80 }), text: T({ max: 900 }) }) },
      band: opt(oneOf(["1-2", "3-5", "6-8", "9-12"])),
      // One short line for the adult beside the child. It is not the child's text, so no sentence rule.
      adult_note: opt(forAdult({ check: (v, w) => { text(v, w, { max: ADULT_NOTE_MAX }); if (!lim.band) E(w, "is for a lesson of Grades 1 to 5: older learners read their lessons themselves"); } })),
    }));
    if (typeof l.id === "string" && typeof l.unit === "string" && !l.id.startsWith(`${l.unit}.l`)) E(where, `id "${l.id}" must begin with its unit id "${l.unit}.l"`);
    (l.recall ?? []).forEach((r, i) => { if (r?.id !== `${l.id}.r${i + 1}`) E(`${where}.recall[${i}].id`, `must be "${l.id}.r${i + 1}"`); });
    for (const kind of EVIDENCE) if (!ctx.activities.some((a) => a.evidence === kind)) E(where, `has no "${kind}" activity. Every lesson needs one prediction, one guided try and one independent task`);
    for (const a of ctx.activities.filter((x) => x.evidence === "independent" && x.type === "choice")) if (!a.retry) E(`${where} activity "${a.id}"`, "is the independent task and needs a retry with a changed example");
    if (!ctx.hasExample) E(where, "has no worked example (an \"example\" block)");
    for (const s of l.sources ?? []) if (typeof s === "string" && !ctx.usedSources.has(s) && !(l.explore ?? []).some((x) => x?.source === s) && !JSON.stringify(l.steps ?? []).includes(JSON.stringify(s))) W(where, `lists source ${s} but never shows it`);
    for (const s of ctx.usedSources) if (!(l.sources ?? []).includes(s) && !(l.sources ?? []).some((x) => typeof x === "string" && x.startsWith("q:") && typeof s === "string" && s.startsWith("q:") && covers(x, s))) E(where, `shows ${s} but does not list it under sources`);
    const [low, high] = lim.core, [least, most] = lim.coreHard;
    if (ctx.core < least || ctx.core > most) E(where, `core reading is ${ctx.core} words (hard limits ${least} to ${most}; the target is ${low} to ${high})`);
    else if (ctx.core < low || ctx.core > high) W(where, `core reading is ${ctx.core} words (target ${low} to ${high})`);
    Object.defineProperty(l, "coreWords", { value: ctx.core, enumerable: false, configurable: true, writable: true });
    stats.lessons++; stats.recall += (l.recall ?? []).length;
    cited = null;
  }
  function covers(listed, shown) { try { const a = new Set(expandVerses(listed.slice(2))); return expandVerses(shown.slice(2)).every((v) => a.has(v)); } catch { return false; } }

  // ---- unit -------------------------------------------------------------------------------
  function unit(u, course, lessonsById) {
    const where = u.file ?? `unit ${u.id}`;
    claimId(u.id, where);
    const ctxInv = newCtx();
    const lim = limitsOf(site, course);
    const outcomeIds = (u.lessons ?? []).map((id) => lessonsById.get(id)?.outcome?.id).filter(Boolean);
    const checkForm = (form, w) => {
      shape(form, w, { id: {}, title: T({ max: 80 }), items: list(() => {}, { min: 5, max: 5 }) });
      if (form?.id) claimId(form.id, w);
      const kinds = [], goals = [];
      (form?.items ?? []).forEach((it, i) => {
        const ww = `${w}.items[${i}]`;
        if (!it || typeof it !== "object") return E(ww, "must be a check item");
        const { id, goal, kind, rationale, show, ...blk } = it;
        claimId(id, ww);
        // `show` puts a source in front of the question. A question that says it reads a source has to
        // show one: without it the pupil is recalling what a lesson said, which is a different skill.
        if (show !== undefined) { sourceRef(show, `${ww}.show`); if (typeof show === "string" && show.startsWith("w:")) E(`${ww}.show`, "shows a verse (q:) or a report (h:), not a work"); }
        else if (kind === "source") E(`${ww}.show`, "a \"source\" question must show its source (show: \"q:sura:aya\" or \"h:id\")");
        if (id !== `${form.id}.${i + 1}`) E(`${ww}.id`, `must be "${form.id}.${i + 1}"`);
        if (!CHECK_KINDS.includes(kind)) E(`${ww}.kind`, `"${kind}" is not one of ${CHECK_KINDS.join(", ")}`); else kinds.push(kind);
        if (goal !== "transfer" && !outcomeIds.includes(goal)) soft(`${ww}.goal`, `"${goal}" is not one of this unit's four lesson outcomes or "transfer"`); else goals.push(goal);
        // Why the item is there is shown with the answers, to the adult or the older learner, not in the question.
        forAdult({ check: (v, w3) => text(v, w3, { max: 420 }) }).check(rationale, `${ww}.rationale`);
        if (!["choice", "sort", "order"].includes(blk.type)) E(`${ww}.type`, "a check item is a choice, sort or order");
        else block({ ...blk, id: `i${i + 1}` }, ww, { ...newCtx(), inner: true });
        stats.checkItems++;
      });
      if (kinds.slice().sort().join(",") !== "apply,apply,meaning,recall,source") E(w, `needs one recall, one meaning, one source and two apply items (found ${kinds.join(", ")})`);
      if (!partial && [...new Set(goals)].length !== 5) E(w, "must cover each of the four lesson goals once and one transfer task");
    };
    asChild(() => shape(u, where, {
      id: {}, number: num(1, 40), slug: { check: (v, w) => { if (v !== `unit-${u.number}`) E(w, `must be "unit-${u.number}"`); } },
      title: T({ max: 80 }), question: T({ max: 120 }), intro: T({ max: 600 }),
      lessons: list((id, w) => { if (!lessonsById.has(id)) soft(w, `lesson "${id}" has not been written`); }, { min: 4, max: 4 }),
      likely_error: T({ max: 240 }), repair: T({ max: 320 }),
      summary_points: list((p, w) => text(p, w, { max: 240 }), { min: 3, max: 5 }),
      key_visual: { check: (v, w) => { if (!assetIds.has(v)) soft(w, `"${v}" is not in assets/register.yaml`); } },
      handout: { check: (v, w) => shape(v, w, { title: T({ max: 80 }), task: T({ max: 900 }), needs: opt(T({ max: 200 })) }) },
      investigation: { check: (v, w) => {
        shape(v, w, { id: {}, title: T({ max: 100 }), minutes: num(lim.investigation[0], lim.investigation[1]), brief: T({ max: 600 }), steps: { check: (vv, ww) => steps(vv, ww, ctxInv, { min: 2, max: 5 }) }, product: T({ max: 320 }), self_check: list((c, ww) => text(c, ww, { max: 200 }), { min: 3, max: 5 }), paper: T({ max: 600 }) });
        if (v?.id) claimId(v.id, w);
        stats.investigations++;
      } },
      checks: { check: (v, w) => { shape(v, w, { a: { check: checkForm }, b: { check: checkForm } }); } },
      updated: { check: (v, w) => { if (!DATE.test(String(v))) E(w, "must be a date, YYYY-MM-DD"); } }, review,
    }));
    stats.units++;
  }

  // ---- course -----------------------------------------------------------------------------
  const gradeIds = new Set((site.catalog.grades ?? []).map((g) => g.id));
  const courseAddresses = new Map();
  const subjectIds = new Set((site.catalog.subjects ?? []).map((s) => s.id));
  for (const c of site.courses) {
    const where = `${c.dir}/course.yaml`;
    claimId(c.id, where);
    const address = `${c.grade}/${c.slug}`;
    if (courseAddresses.has(address)) E(`${where}.slug`, `"${c.slug}" in ${c.grade} is already the address of ${courseAddresses.get(address)}`); else courseAddresses.set(address, c.id);
    const unitIds = new Set(c.unitRecords.map((u) => u.id));
    const lessonsById = new Map(c.lessonRecords.map((l) => [l.id, l]));
    const lim = limitsOf(site, c);
    young = lim.sentence ? { max: lim.sentence, grade: gradeNumberOf(site, c) } : null;
    shape(c, where, {
      id: {}, grade: { check: (v, w) => { if (!gradeIds.has(v)) E(w, `"${v}" is not a grade in content/catalog.yaml`); } },
      grades: opt({}), subject: { check: (v, w) => { if (!subjectIds.has(v)) E(w, `"${v}" is not a subject in content/catalog.yaml`); } },
      slug: { check: (v, w) => { if (!SLUG.test(String(v))) E(w, "must be a slug"); } }, former_slugs: opt({}),
      title: T({ max: 100 }), short: T({ max: 60 }), status: oneOf(["pilot", "published", "fixture", "withdrawn"]), language: oneOf(["en"]),
      edition: { check: (v, w) => { if (!/^\d{4}\.\d{2}(?:-[a-z0-9.]+)?$/.test(String(v))) E(w, "must look like 2026.12 or 2026.12-draft.1"); } },
      updated: { check: (v, w) => { if (!DATE.test(String(v))) E(w, "must be a date, YYYY-MM-DD"); } },
      headline: T({ max: 80 }), lede: T({ max: 320 }), about: T({ max: 1200 }), perspective: T({ max: 900 }),
      time: T({ max: 600 }), units: list((id, w) => { if (!unitIds.has(id)) soft(w, `unit "${id}" has not been written`); }, { min: 1, max: 12 }),
      connections: list((cn, w) => shape(cn, w, { kind: oneOf(["builds-on", "alongside", "leads-to"]), course: {}, lesson: {}, skill: T({ max: 160 }), reason: T({ max: 240 }), from: opt({}) }), { min: 0, max: 20 }),
      licence: T({ max: 320 }), review, band: opt(oneOf(["1-2", "3-5", "6-8", "9-12"])),
      book: opt({ check: (b, w) => shape(b, w, {
        title: forAdult(T({ max: 120 })),
        ebook: { check: (v, ww) => { if (!/^https:\/\/www\.lulu\.com\/shop\/[a-z0-9-]+\/[a-z0-9-]+\/ebook\/product-[a-z0-9]+\.html$/.test(String(v))) E(ww, "must be the Lulu ebook address of this course book"); } },
        paperback: { check: (v, ww) => { if (!/^https:\/\/www\.lulu\.com\/shop\/[a-z0-9-]+\/[a-z0-9-]+\/paperback\/product-[a-z0-9]+\.html$/.test(String(v))) E(ww, "must be the Lulu paperback address of this course book"); } },
      }) }),
      podcast_video: opt({ check: (v, w) => shape(v, w, {
        title: forAdult(T({ max: 140 })),
        youtube: { check: (y, ww) => { if (!/^https:\/\/youtu\.be\/[A-Za-z0-9_-]{11}$/.test(String(y))) E(ww, "must be the youtu.be address of this course podcast episode"); } },
      }) }),
      vocabulary: opt({}), dir: opt({}), fixture: opt({}), unitRecords: opt({}), lessonRecords: opt({}), bridges: opt({}), exhibition: opt({}), podcast: opt({}), adults: opt({}),
    });
    if (c.vocabulary !== undefined) vocabulary(c);
    vocab = c.vocabulary === undefined ? null : vocabularyOf(c);
    for (const u of c.unitRecords) unit(u, c, lessonsById);
    for (const l of c.lessonRecords) lesson(l, c, unitIds);
    vocab = null;
    // A connection may point only at a published course on this site, never at itself.
    for (const [i, cn] of (c.connections ?? []).entries()) {
      const target = site.courses.find((x) => x.id === cn?.course);
      if (cn?.course === c.id) E(`${where}.connections[${i}]`, "a course cannot depend on itself");
      else if (!target || !["pilot", "published"].includes(target.status) || target.fixture !== c.fixture) E(`${where}.connections[${i}]`, `"${cn?.course}" is not a published course on this site. Connections to unreleased courses are not shown, so do not write them yet`);
      else if (!target.lessonRecords.some((l) => l.id === cn.lesson)) E(`${where}.connections[${i}].lesson`, `"${cn.lesson}" is not a lesson of ${cn.course}`);
    }
    const slugs = new Map();
    for (const l of c.lessonRecords) { if (slugs.has(l.slug)) E(l.file, `slug "${l.slug}" is also used by ${slugs.get(l.slug)}`); slugs.set(l.slug, l.id); }
    const numbers = c.lessonRecords.map((l) => l.number).sort((a, b) => a - b);
    numbers.forEach((n, i) => { if (n !== i + 1) soft(where, `lesson numbers are not continuous: expected ${i + 1}, found ${n}`); });
    for (const u of c.unitRecords) for (const id of u.lessons ?? []) { const l = lessonsById.get(id); if (l && l.unit !== u.id) E(u.file, `lists ${id}, which says it belongs to ${l.unit}`); }

    if (!c.fixture) {
      vocab = c.vocabulary === undefined ? null : vocabularyOf(c);
      if (c.unitRecords.length !== 8) soft(where, `has ${c.unitRecords.length} units written (the course is eight)`);
      if (c.lessonRecords.length !== 32) soft(where, `has ${c.lessonRecords.length} lessons written (the course is thirty-two)`);
      if (!c.bridges) soft(where, "has no bridges.yaml (four refresher cards)"); else asChild(() => bridges(c.bridges));
      if (!c.exhibition) soft(where, "has no exhibition.yaml"); else asChild(() => exhibition(c.exhibition, lim));
      if (!c.podcast) soft(where, "has no podcast.yaml"); else podcast(c.podcast, c, lessonsById);
      vocab = null;
      if (!c.adults) soft(where, "has no adults.yaml (facilitator guide)"); else adults(c.adults);
    }
    young = null;
    stats.courses++;
  }

  // The one place typed Arabic script is allowed (decision D28).
  function vocabulary(c) {
    const v = c.vocabulary, where = v?.file ?? `${c.dir}/vocabulary.yaml`;
    const latin = (o) => ({ check: (s, w) => { text(s, w, o); if (typeof s === "string" && !/^[\p{Script=Latin}\p{M}\s'’‘ʿʾ.,?!:-]+$/u.test(s)) E(w, "is written in Latin letters, with no quotation marks or other signs"); } });
    const entry = (e, w) => {
      const ofVerse = e?.quran !== undefined || e?.word !== undefined;
      shape(e, w, {
        id: { check: (s, ww) => { if (!SLUG.test(String(s))) E(ww, "must be a short id"); } },
        ar: opt({ check: (s, ww) => {
          if (typeof s !== "string" || !s.trim()) return E(ww, "must be text");
          if (s.length > 160) E(ww, `is ${s.length} characters long (limit 160): entries are words and short sentences`);
          for (const problem of arabicProblems(s, { letter: e.letter === true })) E(ww, problem);
          const ref = runOf(s, ww);
          if (ref) E(ww, `repeats three words in a row of Qur'an ${ref}. Qur'an text is never typed: point at the words of the verse with quran and word`);
        } }),
        quran: opt({ check: (s, ww) => { if (!/^\d{1,3}:\d{1,3}$/.test(String(s))) return E(ww, 'is one verse, "sura:aya", in quotation marks'); sourceRef(`q:${s}`, ww); } }),
        word: opt({ check: (n, ww) => {
          const verse = site.quran.verses?.[e.quran];
          const count = verse ? wordCount(verse, site.quran) : 0;
          if (!Number.isInteger(n) || n < 1 || (count && n > count)) E(ww, `word ${n} is not in that verse, which has words 1 to ${count}`);
        } }),
        // One letter of the alphabet, shown alone or in a joined shape; `translit` then holds the letter's name.
        letter: opt({ check: (b, ww) => { if (b !== true) E(ww, "is either true or left out"); else if (ofVerse) E(ww, "a letter entry is typed (ar), never a word of a verse"); } }),
        translit: latin({ max: 160 }), meaning: T({ max: 200 }), note: opt(T({ max: 320 })), verified: T({ max: 420 }),
      });
      if (ofVerse ? e.ar !== undefined || e.quran === undefined || e.word === undefined : e?.ar === undefined) E(w, "has either ar (typed Arabic) or both quran and word (a word of a verse), never a mix");
    };
    shape(v, where, { id: {}, updated: { check: (s, w) => { if (!DATE.test(String(s))) E(w, "must be a date, YYYY-MM-DD"); } }, review, entries: list(entry, { min: 1, max: 600 }) });
    if (v?.id !== `${c.id}.vocabulary`) E(`${where}.id`, `must be "${c.id}.vocabulary"`);
    else claimId(v.id, where);
    const ids = (Array.isArray(v?.entries) ? v.entries : []).map((e) => e?.id);
    ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => E(where, `two entries share the id "${id}"`));
  }

  function bridges(b) {
    const where = b.file;
    shape(b, where, { intro: T({ max: 400 }), cards: list((cd, w) => {
      shape(cd, w, { id: {}, title: T({ max: 80 }), minutes: num(1, 5), idea: T({ max: 600 }), question: { check: (v, ww) => block({ ...v, type: "choice", evidence: "predict" }, ww, newCtx()) }, example: T({ max: 600 }), used_in: T({ max: 200 }) });
      if (cd?.id) claimId(cd.id, w);
      stats.bridges++;
    }, { min: 4, max: 4 }) });
  }
  function exhibition(x, lim) {
    const where = x.file;
    shape(x, where, {
      id: {}, title: T({ max: 100 }), minutes: num(lim.exhibition[0], lim.exhibition[1]), intro: T({ max: 900 }),
      steps: list((s, w) => shape(s, w, { title: T({ max: 80 }), text: T({ max: 600 }) }), { min: 3, max: 6 }),
      cards: { check: (v, w) => shape(v, w, { sources: list((cd, ww) => shape(cd, ww, { id: {}, label: T({ max: 100 }), ref: { check: sourceRef }, prompt: T({ max: 240 }) }), { min: 4, max: 12 }), places: list((cd, ww) => shape(cd, ww, { id: {}, label: T({ max: 100 }), prompt: T({ max: 240 }), caution: T({ max: 240 }) }), { min: 3, max: 10 }), cases: list((cd, ww) => shape(cd, ww, { id: {}, label: T({ max: 100 }), prompt: T({ max: 320 }) }), { min: 4, max: 12 }) }) },
      example: { check: (v, w) => shape(v, w, { theme: T({ max: 160 }), source: T({ max: 320 }), place: T({ max: 320 }), case: T({ max: 320 }), link: T({ max: 320 }) }) },
      models: list((m, w) => shape(m, w, { level: oneOf(["clear", "strong"]), label: T({ max: 600 }), comment: T({ max: 400 }) }), { min: 2, max: 2 }),
      rubric: list((r, w) => shape(r, w, { criterion: T({ max: 40 }), look: T({ max: 200 }), clear: T({ max: 200 }), strong: T({ max: 200 }) }), { min: 4, max: 4 }),
      paper: T({ max: 600 }), updated: { check: (v, w) => { if (!DATE.test(String(v))) E(w, "must be a date"); } }, review,
    });
    if (x?.id) claimId(x.id, where);
  }
  function podcast(p, c, lessonsById) {
    const where = p.file;
    const secs = (t) => { const m = /^(\d{1,2}):([0-5]\d)$/.exec(String(t)); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
    shape(p, where, {
      id: {}, episode: { check: (v, w) => { if (!/^[A-Z]{2}-G\d{2}-[A-Z]{2}-\d{2}$/.test(String(v))) E(w, 'must look like "IS-G06-EN-01"'); } },
      course_edition: { check: (v, w) => { if (v !== c.edition) E(w, `is "${v}" but the course edition is "${c.edition}": the episode must be checked again whenever the course changes`); } },
      title: forChild(T({ max: 120 })), language: oneOf(["en"]), target_minutes: num(3, 25), question: forChild(T({ max: 160 })), summary: T({ max: 600 }),
      key_ideas: forChild(list((x, w) => text(x, w, { max: 240 }), { min: 3, max: 3 })), pause_questions: forChild(list((x, w) => text(x, w, { max: 200 }), { min: 2, max: 2 })), rights: T({ max: 700 }),
      voices: list((v, w) => shape(v, w, { id: {}, role: T({ max: 120 }) }), { min: 2, max: 3 }),
      audio: { check: (v, w) => shape(v, w, { status: oneOf(["not-recorded", "recorded", "approved"]), file: opt({ check: (f, w2) => { if (!/^[a-z0-9][a-z0-9.-]*\.(mp3|m4a)$/.test(String(f))) E(w2, "must be a lower-case .mp3 or .m4a file name in school/media/"); } }), bytes: opt({}), seconds: opt({}), sha256: opt({}), published: opt({ check: (d, w2) => { if (!DATE.test(String(d))) E(w2, "must be a date"); } }), performers: opt(T({ max: 400 })) }) },
      chapters: list((ch, w) => shape(ch, w, { id: {}, start: { check: (v, w2) => { if (Number.isNaN(secs(v))) E(w2, 'must be a time such as "1:30"'); } }, title: forChild(T({ max: 100 })), action: T({ max: 200 }), lessons: opt(list((id, w2) => { if (!lessonsById.has(id)) soft(w2, `"${id}" is not a lesson of this course`); }, { min: 1, max: 4 })), lines: list((ln, ww) => { shape(ln, ww, { who: {}, text: opt(forChild(T({ max: 700 }))), quote: opt({ check: (v, w3) => { sourceRef(v, w3); if (!String(v).startsWith("q:")) E(w3, "only a Qur'an reference can be quoted exactly; paraphrase a report in the line's text"); } }) }); if (ln && !ln.text && !ln.quote) E(ww, "needs text or a quote"); if (ln && !(p.voices ?? []).some((v) => v.id === ln.who)) E(`${ww}.who`, `"${ln.who}" is not one of the episode's voices`); }, { min: 1, max: 30 }) }), { min: 3, max: 12 }),
      pronunciation: list((pr, w) => shape(pr, w, { term: T({ max: 60 }), say: T({ max: 80 }) }), { min: 0, max: 40 }),
      prohibited: list((x, w) => text(x, w, { max: 240 }), { min: 1, max: 12 }),
      sources: list(sourceRef, { min: 1, max: 16 }), disclosure: T({ max: 400 }),
      updated: { check: (v, w) => { if (!DATE.test(String(v))) E(w, "must be a date"); } }, review,
    });
    if (p?.id) claimId(p.id, where);
    if (p?.audio?.status !== "not-recorded") for (const f of ["file", "bytes", "seconds", "sha256", "published", "performers"]) if (!p.audio?.[f]) E(`${where}.audio.${f}`, "is required once a recording exists");
    const starts = (p?.chapters ?? []).map((ch) => secs(ch?.start));
    if (starts.length && starts[0] !== 0) E(`${where}.chapters[0].start`, 'the first chapter starts at "0:00"');
    for (let i = 1; i < starts.length; i++) if (!(starts[i] > starts[i - 1])) E(`${where}.chapters[${i}].start`, "chapters must be in time order");
    if (starts.length && starts[starts.length - 1] >= (p.target_minutes ?? 0) * 60) E(`${where}.chapters`, "the last chapter starts after the target length");
    for (const [i, ch] of (p?.chapters ?? []).entries()) { if (ch?.id) claimId(ch.id, `${where}.chapters[${i}]`); if (ch?.id && !String(ch.id).startsWith(`${p.id}.c`)) E(`${where}.chapters[${i}].id`, `must start with "${p.id}.c"`); }
    // Every source a line quotes must be in the episode's source list, so the reviewer sees it.
    for (const ch of p?.chapters ?? []) for (const ln of ch?.lines ?? []) if (ln?.quote && !(p.sources ?? []).some((s) => s === ln.quote || (s.startsWith("q:") && ln.quote.startsWith("q:") && covers(s, ln.quote)))) E(where, `quotes ${ln.quote} but does not list it in sources`);
    const spoken = (p?.chapters ?? []).flatMap((ch) => ch?.lines ?? []).reduce((n, ln) => n + words(ln?.text), 0);
    const perMinute = spoken / (p?.target_minutes || 1);
    if (perMinute > 175) E(where, `the script has ${spoken} words for ${p.target_minutes} minutes (${Math.round(perMinute)} a minute): too fast for a young listener`);
    else if (perMinute > 150 || perMinute < 90) W(where, `the script has ${spoken} words for ${p.target_minutes} minutes (${Math.round(perMinute)} a minute); 110 to 145 is a comfortable pace`);
    stats.podcastWords = spoken;
  }
  function adults(a) {
    shape(a, a.file, { title: T({ max: 100 }), sections: list((s, w) => shape(s, w, { id: {}, title: T({ max: 100 }), text: T({ max: 2400 }) }), { min: 3, max: 12 }) });
  }

  // ---- registers --------------------------------------------------------------------------
  // The picture register is kept in parts (register.yaml and register.d/): an id is given once in all of them,
  // because a page looks a picture up by its id alone and the first one found would be shown.
  const pictures = new Set();
  for (const a of site.assets.assets ?? []) {
    if (typeof a?.id !== "string" || !ID.test(a.id)) E("assets", `"${a?.id}" is not a valid picture id`);
    else if (pictures.has(a.id)) E("assets", `picture id "${a.id}" is registered twice`);
    else pictures.add(a.id);
  }
  for (const [i, a] of (site.assets.assets ?? []).entries()) {
    const w = `assets/register.yaml assets[${i}] (${a?.id})`;
    shape(a, w, {
      id: {}, kind: oneOf(["illustration", "diagram", "map", "emblem", "icon", "cover", "photo", "audio"]), file: opt({}), status: oneOf(["original", "pending-commission", "pending-rights", "pending-recording"]),
      title: T({ max: 100 }), concept: T({ max: 320 }), alt_before: opt(T({ max: 420 })), alt_after: opt(T({ max: 600 })), text_equivalent: opt(list((t, ww) => text(t, ww, { max: 320 }), { min: 1, max: 10 })),
      caption: opt(T({ max: 240 })), misconception: opt(T({ max: 240 })), rights: T({ max: 320 }), provenance: T({ max: 320 }), reviewer: T({ max: 160 }), needs_human: opt(T({ max: 320 })), used_in: opt({}), link: opt({}),
      note: opt({ check: (v, ww) => shape(v, ww, { heading: T({ max: 60 }), text: T({ max: 320 }), signed: T({ max: 120 }) }) }),
      // A picture made with an AI image tool: which tool, when, the exact prompt, and who looked at the result.
      generated: opt({ check: (v, ww) => shape(v, ww, { tool: T({ max: 80 }), date: { check: (d, w2) => { if (!DATE.test(String(d))) E(w2, "must be a date, YYYY-MM-DD"); } }, prompt: T({ max: 1500 }), checked_by: T({ max: 160 }) }) }),
    });
    if (a?.status === "original" && !a.file) E(w, "an original asset needs its file");
    const pictureKind = ["illustration", "diagram", "map", "photo"].includes(a?.kind) && a?.status === "original";
    if (pictureKind && (!a.alt_before || !a.text_equivalent)) E(w, "a picture needs alt_before and a text_equivalent that gives the same clues");
    // A picture file is an SVG drawing or a WebP file; a WebP file is a generated picture and says how it was made.
    const raster = a?.kind !== "audio" && isRasterName(a?.file);
    if (raster) {
      if (!/^[a-z0-9][a-z0-9.-]*\.webp$/.test(a.file)) E(`${w}.file`, `"${a.file}" is not a WebP file name: a picture is an SVG drawing or a WebP file (lower-case letters, digits, dots and hyphens, ending in .webp)`);
      else for (const problem of rasterFileProblems(join(site.root ?? "", "assets", "art", a.file), a.file)) E(w, problem);
      if (!a.generated) E(w, "a WebP picture needs its generated record (tool, date, prompt, checked_by): the only raster pictures the school shows are made with an AI image tool and say so");
    }
    if (a?.generated) {
      if (!raster) E(`${w}.generated`, "is for a WebP picture made with an AI image tool. A drawing the course made itself is an SVG file and says so under provenance");
      if (a.kind !== GENERATED_KIND) E(`${w}.kind`, `a generated picture is an "${GENERATED_KIND}": a diagram, a map or anything a child must read exactly is an SVG drawing`);
      if (a.status !== "original") E(`${w}.status`, "a generated picture is registered once its file is in assets/art/ (status: original)");
      if (!pictureKind && (!a.alt_before || !a.text_equivalent)) E(w, "a generated picture needs alt_before and a text_equivalent that gives the same clues");
      if (typeof a.generated.prompt === "string" && !promptEndsWell(a.generated.prompt)) E(`${w}.generated.prompt`, `must be the exact prompt and end either with "${PROMPT_ENDING}" or as the school's picture frame does: an "It must not contain:" list naming writing and "any person" (or "any real or recognisable person"), then "It is a drawing, not a photograph."`);
      for (const problem of generatedPictureProblems([a.title, a.concept, a.alt_before, a.alt_after, a.caption, ...(Array.isArray(a.text_equivalent) ? a.text_equivalent : [])])) E(w, problem);
    }
  }
  for (const [i, r] of (site.hadith.reports ?? []).entries()) {
    const w = `sources/hadith.yaml reports[${i}] (${r?.id})`;
    shape(r, w, { id: {}, collection: T({ max: 80 }), number: {}, in_book: opt(T({ max: 120 })), narrator: T({ max: 120 }), about: T({ max: 420 }), link: opt({}), verified: T({ max: 420 }), open_question: opt(T({ max: 600 })) });
  }

  // ---- released on AI review: the page will say so, so the claim must rest on a signed-off review ----
  const named = releaseBasis(site).reviewers;
  const aiReviewers = named.length ? named : AI_REVIEWERS;
  for (const c of site.courses.filter((x) => !x.fixture)) {
    const released = reviewedRecords(c).filter((rec) => rec.review?.status === "released");
    if (!released.length) continue;
    for (const p of reviewLogProblems(site, c, aiReviewers)) E("reviews", p);
    for (const rec of released) for (const p of releasedBlockProblems(rec, c, aiReviewers)) E("reviews", p);
  }

  // ---- interface dictionaries: same keys everywhere, same placeholders ---------------------
  const en = flatten(site.i18n.en ?? {});
  for (const [loc, dict] of Object.entries(site.i18n)) {
    if (loc === "en") continue;
    const flat = flatten(dict ?? {});
    const gaps = Object.keys(en).filter((key) => !(key in flat));
    if (gaps.length) soft(`i18n/${loc}.yaml`, `${gaps.length} of ${Object.keys(en).length} interface messages are missing, so English would be shown (first: "${gaps[0]}")`);
    for (const key of Object.keys(flat)) {
      if (!(key in en)) { E(`i18n/${loc}.yaml`, `key "${key}" does not exist in English`); continue; }
      const want = (JSON.stringify(en[key]).match(/\{[a-z]+\}/g) ?? []).sort().join(), got = (JSON.stringify(flat[key]).match(/\{[a-z]+\}/g) ?? []).sort().join();
      if (typeof en[key] === "string" && typeof flat[key] === "string" && want !== got) E(`i18n/${loc}.yaml`, `key "${key}" has different placeholders from English`);
      if (typeof en[key] === "object" && (typeof flat[key] !== "object" || !("other" in flat[key]))) E(`i18n/${loc}.yaml`, `key "${key}" is a plural and needs at least an "other" form`);
      // Repository rule: a parenthesis holding Arabic script is wrapped in U+2066 ... U+2069.
      for (const s of typeof flat[key] === "string" ? [flat[key]] : Object.values(flat[key])) if ((loc === "ar" || loc === "ur") && /(?<!⁦)\([^)]*[؀-ۿ][^)]*\)/.test(s)) E(`i18n/${loc}.yaml`, `key "${key}": wrap the Arabic-script parenthesis in U+2066 and U+2069`);
    }
  }

  return { errors, warnings, stats };
}

/** Flatten nested dictionaries to dotted keys. A record with an "other" key is one plural message. */
export function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj ?? {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !("other" in v)) flatten(v, key, out); else out[key] = v;
  }
  return out;
}
