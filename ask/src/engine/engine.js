// The answer engine of ask.islam.museum. It runs in the visitor's browser, and unchanged inside the Worker that
// answers AI assistants (workers/ask/src/mcp.js). It calls no AI model: it finds the passages of the four sites that
// answer the question and shows them as they are written, with the card each comes from.
//
//   question -> what it asks (intent.js) -> whom or what it names (names/) -> passages by words (terms/) and by
//   meaning (near/) -> the best of them read in full (text/, cards/) and ranked -> a dated fact or a relation from the
//   card when the question asks for one, the passage that answers best, others that add to it -> or: no answer.
//
// One engine answers in one language, over that language's own index, with that language's pack (lang/): how its words are
// written and what its questions look like.
import { readCluster, readTerms } from "./codec.js";
import { chain, isChained, leftover, kin } from "./chain.js";
import en from "./lang/en.js";
import { marriage, marriageAsked } from "./marriage.js";
import { resolve } from "./resolve.js";
import { hash, plain } from "./text.js";

const SITE = { m: "https://islam.museum", u: "https://university.islam.museum", s: "https://school.islam.museum", t: "https://theory.islam.museum" };
const SITE_NAME = { m: "islam.museum", u: "university.islam.museum", s: "school.islam.museum", t: "theory.islam.museum" };
/** How many letters apart two spellings are. */
function near(a, b) { let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = n; } return r[b.length]; }

/** What a question may say beside a name and still ask only for its dates. */
const WHEN_WORDS = /^(?:when|what|which|year|years|date|dates|exact|exactly|century|period|era|age|time|happen(?:ed)?|take|took|taken|place|occur(?:red)?|fought|held|begin|began|begun|start(?:ed)?|founded|found|establish(?:ed)?|foundation|lay|laid|form(?:ed)?|create[ds]?|made|make|launch(?:ed)?|open(?:ed)?|exist(?:ed)?|last(?:ed)?|live[ds]?|living|alive|active|rule[ds]?|reign(?:ed)?|be|battle|war|siege|treaty|conquest|event|city|dynasty|empire|caliphate|sultanate|kingdom|state|mosque|madrasa|book|imam|sultan|caliph|king|emir|sheikh|shaykh|famous|great|roughly|approximately|about|around)$/;
/** The number of a ruler: Selim I, Murad II. */
const NUMERAL = /^(?:i{1,3}|iv|vi{0,3}|ix|xi{0,3}|xiv|xvi{0,3})$/;

export function createEngine({ json, bytes, limits = {}, pack = en }) {
  const L = pack, { same, light: LIGHT, generic: GENERIC, cues: CUES, readQuestion, text: { STOP, nameKey, sentences, skeleton, stem, terms, words, core, alts } } = L;
  const lim = { near: 8, read: 48, ...limits };
  let ready;
  const open = () => (ready ??= Promise.all([json("index.json"), bytes("centres.bin")]).then(([ix, c]) => ({ ix, centres: new Int8Array(c.buffer, c.byteOffset, c.length) })).catch((e) => { ready = undefined; throw e; }));

  /** Cards the question names: the longest names first, no word used twice. */
  async function link(ws, ix) {
    const w = ws.filter((x) => nameKey(x) !== ""), keys = new Map();
    for (let n = Math.min(7, w.length); n >= 1; n--) for (let a = 0; a + n <= w.length; a++) {
      const span = w.slice(a, a + n), edge = (x) => STOP.has(x);
      const first = n > 1 && span[n - 1] === "i" && !edge(span[n - 2]); // "Selim I": here the I is a number, and no other Selim will do
      if (edge(span[0]) || (edge(span[n - 1]) && !first)) continue;
      if (n === 1 && (GENERIC.has(stem(span[0])) || span[0].length < 3)) continue;
      const k = span.map(core).join(" ");
      if (!keys.has(k)) keys.set(k, { a, n });
      if (n === 1) { const st = stem(span[0]); if (st !== span[0] && span[0].endsWith("s") && !keys.has(span[0].slice(0, -1))) keys.set(span[0].slice(0, -1), { a, n }); }
      for (const x of alts(span)) { const o = x.split(" ").map(core).join(" "); if (o.length > 2 && !keys.has(o) && !(n === 1 && GENERIC.has(stem(o)))) keys.set(o, { a, n, other: 1 }); } // the name under a case ending or a preposition
    }
    const get = async (list) => { const need = new Map(); for (const k of list) { const s = hash(k) % ix.names; need.set(s, [...(need.get(s) ?? []), k]); } const out = new Map(); await Promise.all([...need].map(async ([s, ks]) => { const j = await json(`names/${s}.json`); for (const k of ks) if (Object.hasOwn(j, k)) out.set(k, j[k]); })); return out; };
    const hits = await get(keys.keys()), used = new Set(), found = [];
    const take = (k, list, fuzzy) => { const { a, n } = keys.get(k); for (let i = a; i < a + n; i++) if (used.has(i)) return; for (let i = a; i < a + n; i++) used.add(i); found.push({ key: k, n, at: a, cards: list, fuzzy }); };
    const ordered = [...keys.keys()].sort((x, y) => keys.get(y).n - keys.get(x).n || (keys.get(x).other ?? 0) - (keys.get(y).other ?? 0) || keys.get(x).a - keys.get(y).a);
    const whole = ordered.filter((k) => hits.has(k)); for (const k of whole) if (keys.get(k).n > 1) take(k, hits.get(k), false);
    // "Mahmud of Ghazni" is Mahmud of Ghazna before he is any other Mahmud: a whole name but for a letter comes before one word of it
    const free = (k) => { const { a, n } = keys.get(k); for (let i = a; i < a + n; i++) if (used.has(i)) return false; return true; };
    const nearly = ordered.filter((k) => { const { a, n } = keys.get(k); return n > 1 && n < 5 && k.length > 8 && !NUMERAL.test(k.split(" ").at(-1)) && free(k) && whole.some((x) => { const y = keys.get(x); return y.n === 1 && y.a >= a && y.a < a + n; }) && skeleton(k); });
    if (nearly.length) { const f = await get(nearly.map((k) => `~${skeleton(k)}`)); for (const k of nearly) { const l = f.get(`~${skeleton(k)}`)?.filter((x) => { const at = keys.get(k), its = (x[2] ?? "").split(" "); return near(k, x[2] ?? "") <= Math.max(1, Math.floor(k.length / 9)) && whole.every((y) => { const z = keys.get(y); return z.n > 1 || z.other || z.a < at.a || z.a >= at.a + at.n || its.includes(y) || y.length > 5; }); }); if (l?.length) take(k, l, true); } }
    for (const k of whole) if (keys.get(k).n === 1) take(k, hits.get(k), false);
    // a name nobody's list foresaw: try its consonants, for words no exact name has claimed
    const loose = ordered.filter((k) => { const { a, n } = keys.get(k); if (n > 4) return false; for (let i = a; i < a + n; i++) if (used.has(i)) return false; return skeleton(k); });
    if (loose.length) { const f = await get(loose.map((k) => `~${skeleton(k)}`)); for (const k of loose) { const l = f.get(`~${skeleton(k)}`)?.filter((x) => near(k, x[2] ?? "") <= Math.max(1, Math.floor(k.length / 3.4))); if (l?.length) take(k, l, true); } }
    return { found: found.sort((x, y) => x.at - y.at), w };
  }

  const cardAt = async (ix, d) => (await json(`cards/${Math.floor(d / ix.perCard)}.json`))[d % ix.perCard];
  /** Cards whose name a phrase is, with nothing of the phrase left over. */
  async function find(phrase) {
    const { ix } = await open(), { found, w } = await link(words(phrase), ix), sure = found.filter((f) => !f.fuzzy);
    const f = sure.sort((a, b) => b.n - a.n || b.cards[0][1] - a.cards[0][1])[0];
    if (!f || leftover(w, [f]).length || /\b(he|she|him|her|his|it|they|them|their)\b/.test(phrase)) return [];
    return Promise.all(f.cards.slice(0, 6).map(async ([d, s]) => ({ s, card: await cardAt(ix, d) })));
  }
  async function byId(id) { const { ix } = await open(), key = `#${id}`, at = (await json(`names/${hash(key) % ix.names}.json`))[key]; return at === undefined ? null : cardAt(ix, at); }

  async function ask(question) {
    if (!L.english) return otherAsk(question);
    const nested = isChained(question), r = await plainAsk(question);
    const step = (s) => ({ text: s.text, card: face(s.card) });
    if (marriageAsked(question) && !r.notes.includes("crisis")) {
      const m = await marriage(question, { find, byId });
      // a list of marriages does not say how long they lasted, or which came first: without the years it is not the answer
      if (!m) return { ...r, incomplete: true, confidence: ["high", "good"].includes(r.confidence) ? "partial" : r.confidence };
      const on = new Set(m.cards.map((c) => c.id)), linked = m.facts.map((f) => `[[${f.card.id}|`);
      return { ...r, found: true, ...(m.missing ? { incomplete: true, confidence: "partial" } : { incomplete: false, confidence: "high" }), facts: m.facts.map(step), steps: m.steps.map(step), passages: r.passages.filter((p) => on.has(p.card.id) || p.sentences.some((x) => linked.some((l) => x.includes(l)))), cards: m.cards.map((c) => ({ ...face(c), picked: true })) };
    }
    if (!nested || r.notes.includes("crisis")) return r;
    const c = await chain(question, { find, byId });
    if (c?.answers.length && (c.steps.length > 1 || c.complete)) {
      const on = new Set(c.cards.map((x) => x.id)), passages = r.passages.filter((p) => on.has(p.card.id));
      return { ...r, found: true, ...(c.complete ? {} : { incomplete: true }), confidence: c.complete ? "high" : "partial", facts: c.answers.map(step), steps: c.steps.filter((s) => c.answers.length > 1 || s.text !== c.answers[0].text).map(step), passages: c.complete ? passages : r.passages, cards: r.cards };
    }
    // no chain of recorded facts leads to the answer: what was found is a step on the way, and is not called the answer
    const claimed = ["high", "good"].includes(r.confidence);
    return { ...r, incomplete: true, facts: [], steps: c?.steps.map(step) ?? [], found: r.found || !!c, confidence: claimed || (r.confidence === "none" && c) ? "partial" : r.confidence };
  }

  /** The same for a language whose questions are read from its pack: search first, then the recorded relations. */
  async function otherAsk(question) {
    const r = await plainAsk(question), step = (s) => ({ text: s.text, card: face(s.card) }); if (r.notes.includes("crisis")) return r;
    const { ix } = await open(), x = await resolve(question, L, { link: (w) => link(w, ix), cardAt: (d) => cardAt(ix, d), byId }); if (!x) return r;
    if (!x.complete) { const claimed = ["high", "good"].includes(r.confidence); return { ...r, incomplete: true, steps: x.steps.map(step), found: r.found || x.steps.length > 0, confidence: claimed || (r.confidence === "none" && x.steps.length) ? "partial" : r.confidence }; }
    const on = new Set(x.cards.map((c) => c.id)), sure = ["high", "good"].includes(r.confidence), faces = x.cards.map((c) => ({ ...face(c), picked: true }));
    return { ...r, found: true, confidence: "high", facts: x.facts.map(step), steps: x.steps.map(step), passages: sure ? r.passages : r.passages.filter((p) => on.has(p.card.id) || p.sentences.some((s) => [...on].some((id) => s.includes(`[[${id}|`)))), cards: [...faces, ...r.cards.filter((c) => !on.has(c.id))].slice(0, 6) };
  }

  /** A question and, when it asks two things at once ("What is zakat and who receives it?") and no page answers both, each half. */
  async function plainAsk(question) {
    const whole = await one(question), two = String(question).match(L.two);
    if (!two || ["high", "good"].includes(whole.confidence) || whole.notes.includes("crisis")) return whole;
    const a = await one(two[1]); if (!a.found || a.confidence === "parts") return whole;
    const it = plain(a.cards.find((c) => c.picked)?.label ?? ""), b = await one(it && !L.english ? `${two[2].replace(/[?؟]\s*$/, "").replace(L.pronoun, " ")} ${it}?` : it ? two[2].replace(/\b(it|them|they)\b/i, it).replace(/\b(its|their)\b/i, `${it}'s`) : two[2]);
    const seen = new Set(), passages = []; for (let i = 0; i < 3; i++) for (const p of [a.passages[i], b.found ? b.passages[i] : undefined]) if (p && !seen.has(p.sentences[0])) { seen.add(p.sentences[0]); passages.push(p); }
    return { ...a, question, confidence: "partial", facts: [...a.facts, ...b.facts].slice(0, 2), passages };
  }

  async function one(asked) {
    const question = L.plainer?.(asked) ?? asked;
    const q = readQuestion(question), empty = { question, found: false, confidence: "none", facts: [], passages: [], cards: [], followups: [], notes: [], unknown: [] };
    if (q.crisis) return { ...empty, notes: ["crisis"] }; // before anything is loaded: this answer must not wait for the index
    const { ix, centres } = await open(), D = ix.dim;
    const ws = words(question), every = [...new Set(terms(question))], own = every.length > 1 ? every.filter((t) => !L.drop.has(t)) : every;
    if (!own.length) return empty;

    // ---- the index entries of the question's words, and of their near-equals
    const weight = new Map(own.map((t) => [t, 1]));
    for (const t of own) for (const x of same.get(t) ?? []) if (!weight.has(x)) weight.set(x, 0.45);
    const shards = new Map(); for (const t of weight.keys()) { const s = hash(t) % ix.terms; (shards.get(s) ?? shards.set(s, new Set()).get(s)).add(t); }
    const T = new Map();
    // someone who writes capitals writes them on names: a small word beside them is not a person or a place
    const raw = String(question).split(/\s+/), low = raw.slice(1).some((x) => /^[^a-z]*[A-Z]/.test(x)) ? new Set(raw.filter((x) => /^[^A-Za-z]*[a-z]/.test(x)).flatMap(words)) : new Set();
    const [{ found, w }] = await Promise.all([link(ws, ix), ...[...shards].map(async ([s, want]) => { for (const [t, v] of readTerms(await bytes(`terms/${s}.bin`), want, D)) T.set(t, v); })]);
    const idf = (t) => { const e = T.get(t); return Math.log(1 + (ix.passages - (e?.df ?? 0) + 0.5) / ((e?.df ?? 0) + 0.5)) * (LIGHT.has(t) && own.length > 1 ? 0.5 : 1); };
    // "Taylor Swift" is not the museum's Frederick Taylor: a name with a rare word beside it that the card does not have
    const claimed = new Set(found.flatMap((f) => Array.from({ length: f.n }, (_, i) => f.at + i)));
    for (const f of found) f.beside = [f.at - 1, f.at + f.n].filter((i) => w[i] && !claimed.has(i) && !STOP.has(w[i])).map((i) => stem(w[i])).filter((t) => idf(t) > 6.5);
    // in the other languages "who won the World Cup" is not "who was Saladin": it asks what someone is only if nothing but a name is left
    if (!L.english && q.define) { const names = new Set(claimed), left = w.filter((x, i) => x && !names.has(i) && !STOP.has(x) && !L.describes.has(x) && !L.drop.has(x) && !q.marks[i]); if (left.length > 1 || (left.length && names.size)) q.define = false; }
    const linkedWords = new Set(found.flatMap((f) => terms(w.slice(f.at, f.at + f.n).join(" "))));
    const unknown = own.filter((t) => !T.has(t) && !linkedWords.has(t));

    // ---- by words, and by meaning
    const sparse = new Map(); let ideal = 0;
    for (const [t, wt] of weight) { const e = T.get(t); if (wt === 1) ideal += idf(t); if (!e) continue; const g = (wt * idf(t)) / 255; for (let i = 0; i < e.ids.length; i++) sparse.set(e.ids[i], (sparse.get(e.ids[i]) ?? 0) + g * e.imp[i]); }
    const v = new Float32Array(D); for (const [t, wt] of weight) { const e = T.get(t); if (e?.vec) for (let d = 0; d < D; d++) v[d] += wt * e.vec[d]; }
    const len = Math.hypot(...v), cos = new Map();
    if (len > 0) {
      for (let d = 0; d < D; d++) v[d] /= len;
      const near = []; for (let c = 0; c < ix.near; c++) { let s = 0; for (let d = 0; d < D; d++) s += v[d] * centres[c * D + d]; near.push([s, c]); }
      near.sort((a, b) => b[0] - a[0]);
      await Promise.all(near.slice(0, lim.near).map(async ([, c]) => { const { ids, vecs } = readCluster(await bytes(`near/${c}.bin`), D); for (let i = 0; i < ids.length; i++) { let s = 0; for (let d = 0; d < D; d++) s += v[d] * vecs[i * D + d]; cos.set(ids[i], s / 127); } }));
    }
    const first = new Map(); for (const [i, s] of sparse) first.set(i, s / ideal + 0.35 * (cos.get(i) ?? 0)); for (const [i, c] of cos) if (c > 0.45 && !first.has(i)) first.set(i, 0.35 * c);
    const order = [...first].sort((a, b) => b[1] - a[1] || a[0] - b[0]);

    // ---- read the best candidates, and the named cards' own opening passages
    const cardShard = new Map(), textShard = new Map();
    const card = async (d) => { const s = Math.floor(d / ix.perCard); if (!cardShard.has(s)) cardShard.set(s, json(`cards/${s}.json`)); return (await cardShard.get(s))[d % ix.perCard]; };
    const text = async (i) => { const s = Math.floor(i / ix.perText); if (!textShard.has(s)) textShard.set(s, json(`text/${s}.json`)); return (await textShard.get(s))[i % ix.perText]; };
    const subjects = [];
    await Promise.all(found.map(async (f, fi) => { const cs = await Promise.all(f.cards.slice(0, 6).map(async ([d, s]) => ({ d, s, card: await card(d) }))); f.options = cs; subjects[fi] = f; }));
    const NAMES = new Set(["person", "place", "work", "event", "polity", "job", "group", "exhibit", "building"]);
    for (const f of subjects) if (f.n === 1 && low.has(w[f.at])) f.options = f.options.filter((o) => o.s >= 38 || !(NAMES.has(o.card.c) || f.fuzzy));
    // "Selim I" with no such card is nobody the museum knows, and not another Selim
    for (const f of subjects) { const i = f.at + f.n, no = NUMERAL.test(w[i] ?? "") && !claimed.has(i) && (w[i] !== "i" || /\bI\b/.test(question)) ? w[i] : null; if (no) f.options = f.options.filter((o) => words(o.card.l).includes(no)); }
    // "What is X", "what does X mean": a word is asked about, and not someone who has it in their name
    if (L.english && q.define && q.type === "what") for (const f of subjects) if (f.n === 1) f.options = f.options.filter((o) => o.s >= 38 || !(o.card.c === "person" || (/\bmean\b/.test(q.s) && NAMES.has(o.card.c) && o.card.c !== "job")));
    for (const f of subjects) { f.options = f.options.filter((o) => o.s >= 38 || !f.beside.some((t) => !terms(o.card.l).includes(t))); f.best = pick(f, q); }
    const named = new Set(subjects.map((f) => f.best?.d).filter((x) => x !== undefined));
    const exact = new Set(subjects.filter((f) => f.best?.s >= 38).map((f) => f.best.d)); // a name readers use for just this card
    const want = new Set(order.slice(0, lim.read).map((x) => x[0]));
    for (const f of subjects) if (f.best && f.best.card.a >= 0) for (let i = f.best.card.a; i <= Math.min(f.best.card.b, f.best.card.a + 5); i++) want.add(i);
    const cand = await Promise.all([...want].map(async (i) => { const c = await text(i); return { i, ...c, card: await card(c.d) }; }));

    // ---- rank
    const relational = own.length < 7 && (q.relations.length > 0 || q.dates.length > 0), about = relational ? 1.9 : 1; // "who taught X", "when did X": the passage must be about X
    const total = own.reduce((s, t) => s + idf(t), 0) || 1;
    // a name that is a small part of a long question pulls less: "Which traveller crossed Egypt and India?" is not about Egypt
    const pull = new Map(); for (const f of subjects) if (f.best) { const ts = [...new Set(terms(w.slice(f.at, f.at + f.n).join(" ")))], share = ts.reduce((s, t) => s + idf(t), 0) / total; pull.set(f.best.d, Math.max(pull.get(f.best.d) ?? 0, relational ? 1 : q.define ? Math.min(1, 3 * share) * (f === subjects.find((x) => x.best) ? 1 : 0.6) : (f.best.card.c === "person" && !f.fuzzy && ts.some((t) => idf(t) > 7.5)) ? 1 : Math.min(1, 2.5 * share))); }
    for (const c of cand) {
      const bodyT = terms(plain(c.s ?? c.t)), titleT = new Set(terms(c.card.l)), qT = new Set(c.q ? terms(c.q) : c.card.c === "question" ? titleT : []);
      const all = new Set([...bodyT, ...titleT, ...qT, ...terms(c.h)]);
      // "the night journey" is what the card of the Isra and Mi'raj is about, whatever words its title uses
      const mine = new Set(subjects.filter((f) => !f.fuzzy && f.best?.d === c.d).flatMap((f) => terms(w.slice(f.at, f.at + f.n).join(" "))));
      const has = (set, t) => (set.has(t) ? 1 : [...(same.get(t) ?? [])].some((x) => set.has(x)) ? 0.7 : 0);
      const bodyS = new Set(bodyT);
      c.cover = own.reduce((s, t) => s + idf(t) * (mine.has(t) ? 1 : has(all, t)), 0) / total;
      const inBody = own.reduce((s, t) => s + idf(t) * has(bodyS, t), 0) / total;
      // the question another page already asks: how much of each is in the other
      const opens = c.i === c.card.a;
      if (qT.size) { const back = [...qT].reduce((s, t) => s + (own.includes(t) || own.some((o) => same.get(o)?.has(t)) ? 1 : 0), 0) / qT.size; const fwd = own.reduce((s, t) => s + idf(t) * has(qT, t), 0) / total; c.asked = fwd * (0.35 + 0.65 * back); } else c.asked = 0;
      // the question's words close together in one place
      const pos = []; bodyT.forEach((t, k) => { if (own.includes(t)) pos.push([k, t]); });
      let tight = 0; for (let k = 0; k < pos.length; k++) { const s = new Set(); for (let m = k; m < pos.length && pos[m][0] - pos[k][0] < 14; m++) s.add(pos[m][1]); tight = Math.max(tight, s.size); }
      // a card whose name is what the question is about, and the opening of a page before its later sections
      c.title = titleT.size ? [...titleT].reduce((s, t) => s + (own.includes(t) ? 1 : has(titleT, t) && [...(same.get(t) ?? [])].some((x) => own.includes(x)) ? 0.6 : 0), 0) / titleT.size : 0;
      c.early = c.i >= c.card.a && c.card.s === "m" ? 0.22 / (1 + (c.i - c.card.a) / 2) : 0;
      const isNamed = named.has(c.d), mentions = !isNamed && [...named].some((d) => { const id = subjects.find((f) => f.best?.d === d)?.best.card.id; return id && c.t.includes(`[[${id}|`); });
      c.tight = tight / own.length;
      c.score = 1.0 * c.cover + 0.45 * inBody + 0.55 * (cos.get(c.i) ?? 0.3) + 1.25 * c.asked ** 1.5 + 0.3 * c.tight + about * (isNamed ? pull.get(c.d) * (q.define ? 0.75 : 0.35) : mentions ? 0.15 : 0) + 0.4 * c.title
        + (opens && c.card.c === "question" ? 0.5 * c.asked : 0) + (relational && isNamed && opens ? 0.45 : 0) - (relational && !isNamed && !mentions && named.size ? 0.45 : 0)
        + (isNamed && q.define && opens && exact.has(c.d) ? 0.45 * pull.get(c.d) : 0)
        + (isNamed && q.define && (c.k === "summary" || c.i <= c.card.a + 1) ? 0.55 * pull.get(c.d) : 0)
        + (c.k === "quran" ? (q.quran ? 0.15 : -0.35) : 0) + (c.card.c === "passage" && c.k !== "quran" ? -0.15 : 0) + (c.card.s === "m" ? 0.08 : c.card.s === "s" ? -0.08 : c.card.s === "t" ? -0.04 : 0) + (c.card.r === "draft" ? -0.05 : 0)
        + c.early + (CUES[q.type]?.test(c.t) ? 0.12 : 0) + (c.k === "qa" && plain(c.t).length < 25 ? -0.15 : 0) + (c.k === "view" ? -0.2 : 0);
    }
    // a long description is rarely met in one passage: what the card's passages say of it together counts too
    const whole = new Map();
    if (own.length >= 7) {
      const say = new Map(); for (const c of cand) { const s = say.get(c.d) ?? say.set(c.d, new Set([...terms(c.card.l)])).get(c.d); for (const t of terms(plain(c.t))) s.add(t); }
      for (const [d, s] of say) whole.set(d, own.reduce((n, t) => n + (s.has(t) || [...(same.get(t) ?? [])].some((x) => s.has(x)) ? idf(t) : 0), 0) / total);
      for (const c of cand) c.score += 0.6 * whole.get(c.d);
    }
    cand.sort((a, b) => b.score - a.score || a.i - b.i);

    // ---- a fact the card holds as data: a date, a relation (in English; the other languages take it from resolve.js)
    const facts = []; let said = null; // the page that says all of it
    const main = subjects.filter((f) => f.best).sort((a, b) => (b.best.card.c !== "concept") - (a.best.card.c !== "concept") || b.n - a.n || b.best.s - a.best.s);
    if (L.english) for (const f of main) {
      if (f.n === 1 && main.length > 1 && q.relations.length && /^(fathers?|mothers?|parents?|sons?|daughters?|child|children|wife|wives|husbands?|brothers?|sisters?|teachers?|students?|founders?|authors?|rulers?|successors?|predecessors?)$/.test(w[f.at])) continue; // the relation asked for, not a name
      const c = f.best.card, X = `[[${c.id}|${c.l}]]`;
      if (facts.length) break;
      const names = ([n, list], k) => { const l = list.slice(0, k).map(([id, l]) => (id ? `[[${id}|${l}]]` : l)); return (l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l.at(-1)}` : l[0]) + (n > l.length ? ` (${l.length} of ${n} shown)` : ""); };
      // "sons" are the children whose own record says so; those with no recorded gender are counted apart
      const asked = [...new Set((q.s.match(/\b(father|mother|dad|mum|mom|sons?|daughters?|brothers?|sisters?)\b/g) ?? []).map((x) => x.replace(/s$/, "")))];
      const family = (p, got) => { const word = asked.filter((x) => ({ child_of: /^(father|mother|dad|mum|mom)$/, parent_of: /^(son|daughter)$/, sibling_of: /^(brother|sister)$/ })[p]?.test(x)); return word.length === 1 ? [word[0], kin(word[0], got)] : null; };
      const kinText = (word, v, p) => (p === "child_of" ? `The ${/^(father|dad)$/.test(word) ? "father" : "mother"} of ${X}: ${names(v, 8)}.` : `The museum records ${v[0]} ${word}${v[0] === 1 ? "" : "s"} of ${X}: ${names(v, 12)}.${v[2] ? ` For ${v[2]} more ${p === "parent_of" ? (v[2] === 1 ? "child" : "children") : v[2] === 1 ? "sibling" : "siblings"} it does not record which.` : ""}`);
      if (q.type === "count" && q.relations.length) { for (const r of q.relations) for (const p of r.preds) if (c.f?.[p] && !facts.length) { const k = family(p, c.f[p]); if (k && !k[1][0]) continue; facts.push({ text: `${k ? kinText(k[0], k[1], p) : r.say(X, names(c.f[p], 12), c.f[p][0])} These are the ones the museum has recorded so far, which may not be all.`, card: c }); } continue; }
      // "When did the Ottomans surrender?" asks for a date of its own: when it began and ended is no answer to that. And
      // someone's year of birth is no answer to when they died.
      const plainWhen = w.every((x, i) => (i >= f.at && i < f.at + f.n) || STOP.has(x) || /\d/.test(x) || WHEN_WORDS.test(x) || subjects.some((o) => o !== f && o.best?.card.c === "place" && c.c === "event" && i >= o.at && i < o.at + o.n));
      const dates = q.dates.filter((x) => x.field !== "start" || (q.dates.length === 1 && plainWhen));
      for (const dt of dates) { let field = dt.field; if (field === "start" && !c.dt?.start) field = ["built", "composed", "made", "born"].find((k) => c.dt?.[k]) ?? "start"; if (field === "built" && !c.dt?.built) field = "start"; if (c.dt?.[field] && !facts.length) { const end = field === "start" && c.dt.end && c.dt.end !== c.dt.start ? `${c.dt.start} to ${c.dt.end}` : c.dt[field]; facts.push({ text: field === "born" && dt.field !== "born" ? `${X}: born ${c.dt.born}${c.dt.died ? `, died ${c.dt.died}` : ""}.` : dt.say(X, end), card: c }); } }
      if (!q.dates.length) for (const r of q.relations) { if (r.after && f.at < w.findIndex((x) => r.after.test(x))) continue; for (const p of r.preds) { const v = c.f?.[p], k = v && family(p, v); if ((k ? k[1] : v)?.[0] && !facts.length) facts.push({ text: k ? kinText(k[0], k[1], p) : r.say(X, names(v, 8), v[0]), card: c }); } if (facts.length) break; }
    }

    // who founded, who conquered: the named card may not say it where another page that names it says all of it
    if (relational && cand[0] && cand[0].cover < 0.62 && (!L.english || (!facts.length && q.relations.some((r) => r.preds.some((p) => /^(had_capital|founded_by|built_by|invented_by|authored_by|ruled_by)$/.test(p)))))) {
      const names = [...linkedWords], ids = subjects.filter((f) => f.best).map((f) => `[[${f.best.card.id}|`);
      const b = cand.find((c) => c.cover > 0.95 && c.tight > 0.99 && c.score > 0.55 * cand[0].score && (names.some((t) => terms(c.card.l).includes(t)) || (L.english && ids.some((x) => c.t.includes(x)))));
      if (b) { b.score = cand[0].score + 0.01; cand.splice(cand.indexOf(b), 1); cand.unshift(b); if (L.english) said = b; }
    }

    // ---- is it an answer?
    const top = cand[0], weightiest = own.reduce((a, t) => (idf(t) > idf(a) ? t : a), own[0]), rare = own.filter((t) => (idf(t) > 7.5 || (t === weightiest && idf(t) > 5)) && !linkedWords.has(t) && ![...(same.get(t) ?? [])].some((x) => T.has(x))), missing = rare.filter((t) => top && !new Set([...terms(plain(top.t)), ...terms(top.card.l), ...terms(top.q ?? ""), ...terms(top.h)]).has(t));
    const strongNamed = top && named.has(top.d) && q.define;
    const c0 = (c) => c.tight > 0.99; // every word of the question within a few words of each other
    const lost = missing.reduce((s, t) => s + idf(t), 0) / total;
    let confidence = "none";
    if (facts.length || (top && (top.asked > 0.72 || (strongNamed && top.cover > 0.8)) && !unknown.length && !missing.length)) confidence = "high";
    else if (top && !unknown.length && !missing.length && top.cover > 0.8 && top.score > 1.75 && (c0(top) || named.has(top.d))) confidence = "good";
    else if (top && top.cover > (missing.length ? 0.6 : 0.55) && top.score > 1.3 && (!missing.length || (own.length >= 5 && lost < 0.3)) && unknown.length < own.length / 2) confidence = "partial";
    // who, when, where or how many asks for one thing. With no recorded fact, a passage that only shares the question's words
    // is something to read and not the answer ("Who won the 2022 World Cup?" finds a cricketer), unless it is on
    // the page of the thing asked about or on a question card
    if (confidence === "good" && !facts.length && !q.define && ["who", "when", "where", "count"].includes(q.type) && top.card.c !== "question" && !named.has(top.d) && top !== said) confidence = "partial";
    // a long question no page answers whole: the pages that together speak of the most of it, and only if that is most of it
    let line = cand;
    if (confidence === "none" && own.length >= 5 && top) {
      const left = new Set(own), chosen = [], sets = cand.slice(0, 40).map((c) => ({ c, set: new Set([...terms(plain(c.t)), ...terms(c.card.l)]) }));
      const speaks = (x, t) => x.set.has(t) || [...(same.get(t) ?? [])].some((y) => x.set.has(y)), add = (x) => { chosen.push(x.c); for (const t of [...left]) if (speaks(x, t)) left.delete(t); };
      if (named.has(top.d)) add(sets[0]); // the card the question names, when it is also the best found
      while (chosen.length < 5) {
        let b, g = 0; for (const x of sets) { if (chosen.some((y) => y.d === x.c.d)) continue; const v = [...left].reduce((s, t) => s + (speaks(x, t) ? idf(t) : 0), 0) / total * (0.6 + 0.4 * Math.min(1, x.c.score / top.score)); if (v > g) { g = v; b = x; } }
        if (!b || g < 0.07) break; add(b);
      }
      const covered = 1 - [...left].reduce((s, t) => s + idf(t), 0) / total;
      const known = [...new Map(subjects.filter((f) => f.best && !f.fuzzy).map((f) => [f.best.d, f.best.card])).values()]; // names of the museum in the question
      if (covered > 0.62 && chosen.length > 1 && (known.length > 1 || (known.length === 1 && !["place", "person"].includes(known[0].c)))) { confidence = "parts"; line = chosen; }
    }
    if (confidence === "none" && top && whole.get(top.d) > 0.58 && !unknown.length) confidence = "partial";
    const passages = [], perCard = new Map(), seen = [];
    for (const c of line) {
      if (passages.length >= 6) break;
      if (line === cand && passages.length && c.score < top.score * 0.6) break;
      if ((perCard.get(c.d) ?? 0) >= (passages.length ? 1 : 2)) continue;
      const set = new Set(terms(plain(c.t))); if (seen.some((s) => { let n = 0; for (const t of set) if (s.has(t)) n++; return n / Math.max(1, Math.min(set.size, s.size)) > 0.75; })) continue;
      seen.push(set); perCard.set(c.d, (perCard.get(c.d) ?? 0) + 1);
      passages.push(show(c, own, q));
    }
    const cards = []; for (const f of subjects) for (const o of f.options.slice(0, f === main[0] ? 4 : 2)) if (!cards.some((x) => x.id === o.card.id)) cards.push({ ...face(o.card), picked: o === f.best });
    const notes = []; if (q.ruling) notes.push("ruling");
    const other = main[0]?.options.filter((o) => o !== main[0].best && o.s > main[0].best.s - 2).length; if (other && main[0].best.card.c === "person") notes.push("others");
    const lead = main[0]?.best?.card, followups = [];
    if (lead?.f) for (const [p, say] of L.follow) if (lead.f[p] && !(lead.id === "person/muhammad" && ["authored", "teacher_of", "student_of"].includes(p)) && !q.relations.some((r) => r.preds.includes(p)) && followups.length < 4) followups.push(say(lead.l.replace(/\s*\([^)]*\)$/, "")));
    for (const c of cand.slice(0, 40)) if (c.q && /[?؟]$/.test(c.q) && c.asked < 0.9 && c.cover > 0.5 && c.card.s === "u" && followups.length < 5 && c.q.length < 90 && c.q.length > 24 && !/\b(it|this|these|those|they|its|lesson)\b/i.test(c.q) && !followups.includes(c.q)) followups.push(c.q);
    return { question: asked, found: confidence !== "none", confidence, type: q.type, facts: facts.map((f) => ({ text: f.text, card: face(f.card) })), passages, cards: cards.slice(0, 6), followups, notes, unknown };
  }

  /** Which of the cards that share a name the question means: the best known, unless the question's own words point to a kind. */
  function pick(f, q) {
    const fits = (c) => L.fits(c, q)
      + (q.relations.some((r) => r.preds.some((p) => c.f?.[p])) ? 2 : 0) + (q.dates.some((d) => c.dt?.[d.field]) ? 1.5 : 0);
    return [...f.options].sort((a, b) => b.s + fits(b.card) - a.s - fits(a.card))[0];
  }
  /** One card in full, by its id (person/al-biruni, university/THE201/05-02): its facts and all its passages in order. */
  async function read(id) {
    const { ix } = await open(), key = `#${id}`, at = (await json(`names/${hash(key) % ix.names}.json`))[key];
    if (at === undefined) return null;
    const card = (await json(`cards/${Math.floor(at / ix.perCard)}.json`))[at % ix.perCard], shard = new Map(), passages = [];
    for (let i = card.a; i >= 0 && i <= card.b && passages.length < 60; i++) { const s = Math.floor(i / ix.perText); if (!shard.has(s)) shard.set(s, await json(`text/${s}.json`)); const p = shard.get(s)[i % ix.perText]; passages.push({ kind: p.k, heading: p.h, ...(p.q ? { asks: p.q } : {}), text: p.t, cites: p.c.map(([title, at]) => ({ title, at })) }); }
    return { card: face(card), relations: Object.fromEntries(Object.entries(card.f ?? {}).map(([p, [n, list]]) => [p, { count: n, shown: list.map(([id, label]) => (id ? { id, label, url: urlOf(id, L.lang) } : { label })) }])), passages, more: card.a >= 0 && card.b - card.a + 1 > passages.length };
  }
  /** A passage as shown: its sentences, and which of them speak most directly to the question. */
  function show(c, own, q) {
    const list = sentences(c.t), o = new Set(own.flatMap((t) => [t, ...(same.get(t) ?? [])]));
    const mark = list.map((s) => { const t = new Set(terms(plain(s))); let n = 0; for (const x of t) if (o.has(x)) n++; return n + (s === list[0] ? 0.7 : 0) + (CUES[q.type]?.test(s) && n ? 0.6 : 0); });
    const best = Math.max(...mark), key = list.length > 1 && best > 0 ? mark.indexOf(best) : -1;
    return { card: face(c.card), kind: c.k, heading: c.h, ...(c.q ? { asks: c.q } : {}), sentences: list, key, cites: c.c.map(([title, at]) => ({ title, at })), score: Math.round(c.score * 100) / 100, cover: Math.round(c.cover * 100) / 100, asked: Math.round(c.asked * 100) / 100 };
  }
  return { ask, read, open, lang: L.lang };
}

export const face = (c) => ({ id: c.id, label: c.l, class: c.c, site: SITE_NAME[c.s], url: SITE[c.s] + c.p, draft: c.r === "draft", ...(c.ct ? { course: c.ct } : {}), ...(c.sm ? { summary: c.sm } : {}), ...(c.dt ? { dates: c.dt } : {}), ...(c.op ? { otherProphet: true } : {}), ...(c.en ? { english: c.en } : {}) });
export const urlOf = (id, lang = "en") => { const [c, s] = id.split("/"); if (c === "theory") return `${SITE.t}/${lang === "en" ? "" : `${lang}/`}${/^[a-z]\d\d$/.test(s) ? "steps/" : ""}${s}/`; return `${SITE.m}/${lang}/${{ question: "questions", exhibit: "exhibits" }[c] ?? c}/${s}/`; };
