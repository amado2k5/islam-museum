// "Who was the teacher of the author of X?", "Where did Y die?", in the languages whose questions are read from phrase
// lists (lang/make.js). The relation words of the question are followed from the name outwards, each step a relation or a
// date recorded on a card. If one word of the question stays unexplained, or a step has no single recorded answer, nothing
// is claimed: the passages found by the search are shown and not called the answer.
import { ROLE, preds } from "./lang/make.js";

/** @returns {Promise<{complete:boolean, facts:{text:string,card:any}[], steps:{text:string,card:any}[], cards:any[], nested:boolean}|null>} */
export async function resolve(question, L, tools) {
  const tidy = (r) => { for (const s of r ? [...r.facts, ...r.steps] : []) s.text = s.text.replace(/\.\.(?=\s|$)/g, "."); return r; }; // "595 d. C." ends its own sentence
  const r = tidy(await attempt(question, L, tools, false)); if (r?.complete) return r;
  // "The wives of the Prophet" is a card too. Read the question again with its relation words kept out of the names.
  const again = tidy(await attempt(question, L, tools, true)); return again?.complete ? again : r ?? again;
}
async function attempt(question, L, { link, cardAt, byId }, apart) {
  const q = L.readQuestion(question); if (["why", "how", "compare", "yesno"].includes(q.type) || q.crisis || !(q.relations.length || q.dates.length)) return null;
  const { text: { STOP } } = L; if (apart && !q.marks.some((m) => m?.kind === "noun")) return null;
  // a nought holds the place of a word set aside: link() drops empty words, and the places after them would move
  const { found } = await link(apart ? q.w.map((x, i) => (["noun", "sup"].includes(q.marks[i]?.kind) ? "0" : x)) : q.w), w = q.w;
  const marks = q.marks.slice(), at = (f) => Array.from({ length: f.n }, (_, i) => f.at + i), idle = (i) => marks[i] || STOP.has(w[i]);
  // the name: a word that asks for nothing. "The prophet" is one too when no other name stands in the question.
  const open = found.filter((f) => at(f).some((i) => !idle(i))), named = open.filter((f) => at(f).some((i) => !idle(i) && !L.describes.has(w[i]))), pool = named.length ? named : open;
  if (!pool.length) return null;
  const nested = new Set([...q.marks].filter((m) => m && (m.kind === "noun" || m.kind === "verb"))).size > 1;
  const f = [...pool].sort((a, b) => b.n - a.n || (a.fuzzy ? 1 : 0) - (b.fuzzy ? 1 : 0) || b.cards[0][1] - a.cards[0][1])[0], inside = new Set(at(f)); for (const i of inside) marks[i] = null;
  if (w.some((x, i) => !inside.has(i) && !marks[i] && !STOP.has(x) && !L.describes.has(x))) return nested ? { complete: false, facts: [], steps: [], cards: [], nested } : null;

  // ---- which relations, in which order: the one written nearest the name is asked of the name itself
  const left = [...new Set(marks.filter(Boolean))], far = (m) => (m.at < f.at ? f.at - m.at - m.n : m.at - f.at - f.n);
  const nouns = left.filter((m) => m.kind === "noun").sort((a, b) => far(a) - far(b)).map((m) => m.key), sup = left.find((m) => m.kind === "sup")?.key;
  let verbs = left.filter((m) => m.kind === "verb").sort((a, b) => far(a) - far(b)).map((m) => m.key).filter((v, i, l) => l.indexOf(v) === i), date = null, last = null;
  // "when and where did he die" asks for a date and a place of the same card; any other two questions in one are answered in part only
  const kinds = q.kinds ?? new Set([q.type]), both = kinds.has("when") && kinds.has("where"), whole = kinds.size < 2 || (both && kinds.size === 2), used = new Set();
  if (q.type === "when" || both) { const v = verbs.find((x) => L.LIFE.includes(x) && L.WHEN[x]) ?? verbs.find((x) => L.WHEN[x]); date = L.WHEN[v] ?? "start"; used.add(v).add("happened"); }
  if (q.type === "where" || both) { const v = verbs.find((x) => L.WHERE[x]); last = v ? L.WHERE[v] : "place"; used.add(v).add("happened"); if (!v && nouns.length && ["tomb", "birthplace", "deathplace", "home", "capital"].includes(nouns.at(-1))) last = null; }
  verbs = verbs.filter((x) => !used.has(x));
  if (nouns.length) verbs = verbs.filter((x) => x !== "happened"); // "fue" is "happened" beside a date and "was" beside a wife
  if (nouns.includes("works") || nouns.includes("author")) verbs = verbs.filter((x) => x !== "wrote");
  if (nouns.includes("spouse")) verbs = verbs.filter((x) => x !== "married");
  if (nouns.includes("battles")) verbs = verbs.filter((x) => x !== "fought");
  if (verbs.some((v) => !L.WHO[v])) return nested ? { complete: false, facts: [], steps: [], cards: [], nested } : null; // "who died at...": no relation says it
  const hops = [...nouns, ...verbs.map((v) => (v === "wrote" && !["who", "when", "where"].includes(q.type) ? "works" : L.WHO[v])), ...(last && !both ? [last] : [])];
  if (!hops.length && !date) return null;

  const cards = await Promise.all(f.cards.slice(0, 6).map(async ([d, s]) => ({ s, card: await cardAt(d) })));
  const wants = (c) => (hops.length ? preds(hops[0]).some((p) => c.f?.[p]) : field(c, date)) ? 6 : 0;
  let card = cards.sort((a, b) => b.s + wants(b.card) + L.fits(b.card, q) - a.s - wants(a.card) - L.fits(a.card, q))[0].card;
  const met = [card], steps = [], X = (c) => `[[${c.id}|${c.l}]]`, stop = () => (hops.length + (date ? 1 : 0) > 1 ? { complete: false, facts: [], steps, cards: met, nested: true } : null);

  // "How many years were they married?" is not answered by who the husbands were: no relation holds a number of years
  if (!sup && q.type === "count" && L.span.test(question)) return { complete: false, facts: [], steps: [], cards: met, nested: true };
  if (sup) { if (hops.length !== 1 || hops[0] !== "spouse" || date) return stop(); const m = await ranked(sup, card, L, byId); return m ? { complete: true, facts: [m.fact], steps: m.steps, cards: [card, m.fact.card], nested: false } : { complete: false, facts: [], steps: [], cards: met, nested: true }; }
  for (const [k, role] of hops.entries()) {
    const got = follow(card, role), end = k === hops.length - 1 && !date; if (!got) return stop();
    const [n, list] = got; if (!end && (n > 1 || !list[0][0])) { steps.push({ text: say(L, card, role, got), card }); return stop(); }
    steps.push({ text: say(L, card, role, got) + (end && q.type === "count" ? ` ${L.say.notAll}` : ""), card });
    if (!end) { card = await byId(list[0][0]); if (!card) return stop(); met.push(card); } else if (n === 1 && list[0][0]) { const c = await byId(list[0][0]); if (c) met.push(c); }
  }
  let halves = 0;
  if (date) {
    const at = field(card, date); if (!at && !both) return stop();
    if (at) {
      const v = at === "start" && card.dt.end && card.dt.end !== card.dt.start ? `${card.dt.start} – ${card.dt.end}` : card.dt[at];
      steps.push({ text: at === "born" && date !== "born" ? `${X(card)} — ${L.say.born}: ${v}${card.dt.died ? `${L.say.semi}${L.say.died}: ${card.dt.died}` : ""}.` : at === "start" ? `${X(card)}: ${v}.` : `${X(card)} — ${L.say[at]}: ${v}.`, card }); halves++;
    }
  }
  if (both) {
    const got = last && follow(card, last); if (got) { steps.push({ text: say(L, card, last, got), card }); halves++; if (got[0] === 1 && got[1][0][0]) { const c = await byId(got[1][0][0]); if (c) met.push(c); } }
    if (!halves) return { complete: false, facts: [], steps, cards: met, nested: true };
  }
  const n = both ? halves : 1;
  return { complete: whole && (!both || halves === 2), facts: steps.slice(-n), steps: steps.length > n ? steps : [], cards: met, nested };
}
const field = (c, d) => (c.dt?.[d] ? d : d === "start" ? ["built", "composed", "made", "born"].find((k) => c.dt?.[k]) : d === "built" && c.dt?.start ? "start" : undefined);
/** One relation of a card; for a father, a son or a sister, those whose own record says so. */
function follow(c, role) {
  const [, sex] = ROLE[role];
  for (const p of preds(role)) { const v = c.f?.[p]; if (!v) continue; if (!sex) return v; const l = v[1].filter((x) => x[2] === sex); if (l.length) return [l.length, l]; }
  return null;
}
const say = (L, c, role, v) => `[[${c.id}|${c.l}]] — ${L.labels[role]}${v[0] > 1 ? ` ${L.say.count(v[0])}` : ""}: ${L.list(v, 8)}.`;

/** The first, last, longest or shortest marriage, counted from the recorded years: see marriage.js for the rules. */
async function ranked(kind, who, L, byId) {
  const [n, list] = who.f?.spouse_of ?? [0, []], X = `[[${who.id}|${who.l}]]`, order = kind === "first" || kind === "last";
  const all = list.map(([id, l, , start, end, a, b]) => ({ id, name: id ? `[[${id}|${l}]]` : l, start, end, a: a || null, b: b || null })), dated = all.filter((m) => m.a && (order || (m.b && m.b[0] >= m.a[0]))); if (dated.length < 2) return null;
  const size = (m) => (order ? m.a[0] : m.b[0] - m.a[0]), up = kind === "longest" || kind === "last", rank = dated.sort((p, q) => (up ? size(q) - size(p) : size(p) - size(q))), best = rank[0]; if (size(rank[1]) === size(best)) return null;
  if (!order && all.some((m) => m.a && !m.b && (kind === "shortest" || !who.yd || who.yd[0] - m.a[0] >= size(best)))) return null;
  const row = (m) => (order ? `${m.name}: ${m.start}` : `${m.name}: ${m.a[1] || m.b[1] ? L.say.about : ""}${L.say.years(size(m))} (${m.start} – ${m.end})`);
  return { fact: { text: `${X} — ${L.say[kind]}: ${row(best)}. ${L.say.counted(dated.length, n)}`, card: (best.id && await byId(best.id)) || who }, steps: rank.slice(0, 8).map((m) => ({ text: `${row(m)}.`, card: who })) };
}
