// Questions in several steps: "In which city did the author of Sahih al-Bukhari die?" The inner part is answered first
// from the museum's recorded relations and dates, its answer takes its place, and so on outwards. Every step is a fact
// on a card and is shown to the reader. When a step is not recorded, or has more than one answer where one is needed,
// the chain stops there: the steps found so far are shown and nothing is claimed.
import { STOP, normalize, words } from "./text.js";

const L = (c) => `[[${c.id}|${c.l}]]`;
/** A word for a relation -> [predicates, sentence]. `X` is the card asked about, `Y` the card or cards found. */
const HOP = [
  [/^(father|mother|parents?)$/, ["child_of"], (X, Y, r) => `The ${/^parent/.test(r) ? "recorded parents" : r} of ${X}: ${Y}.`],
  [/^(authors?|writers?|composer|compiler)$/, ["authored_by", "written_by", "composed_by"], (X, Y) => `${X} is by ${Y}.`],
  [/^(architect)$/, ["built_by"], (X, Y) => `${X} was built by ${Y}, as the record has it.`],
  [/^(founder|builder|patron)$/, ["founded_by", "built_by", "commissioned_by", "patronized_by"], (X, Y) => `${X} was founded or built by ${Y}.`],
  [/^(inventor)$/, ["invented_by"], (X, Y) => `${X}: the record names ${Y}.`],
  [/^(teachers?|instructor)$/, ["student_of"], (X, Y) => `Recorded teachers of ${X}: ${Y}.`],
  [/^(students?|pupils?|disciple)$/, ["teacher_of"], (X, Y) => `Recorded students of ${X}: ${Y}.`],
  [/^(wife|wives|husband|spouse)$/, ["spouse_of"], (X, Y) => `Recorded marriages of ${X}: ${Y}.`],
  [/^(sons?|daughters?|child|children)$/, ["parent_of"], (X, Y, r) => `Recorded ${/^child/.test(r) ? "children" : r.replace(/s?$/, "s")} of ${X}: ${Y}.`],
  [/^(brothers?|sisters?|siblings?)$/, ["sibling_of"], (X, Y, r) => `Recorded ${/^sibling/.test(r) ? "brothers and sisters" : r.replace(/s?$/, "s")} of ${X}: ${Y}.`],
  [/^(successor)$/, ["predecessor_of"], (X, Y) => `${X} was succeeded by ${Y}.`],
  [/^(predecessor)$/, ["successor_of"], (X, Y) => `${X} came after ${Y}.`],
  [/^(capital)$/, ["had_capital"], (X, Y) => `The capital of ${X}: ${Y}.`],
  [/^(birthplace)$/, ["born_in"], (X, Y) => `${X} was born in ${Y}.`],
  [/^(deathplace)$/, ["died_in"], (X, Y) => `${X} died in ${Y}.`],
  [/^(tomb|grave|mausoleum)$/, ["buried_in"], (X, Y) => `${X} is recorded as buried in ${Y}.`],
  [/^(rulers?)$/, ["ruled_by"], (X, Y) => `Recorded rulers of ${X}, from every period: ${Y}.`],
  [/^(books?|works?|writings)$/, ["authored", "composed"], (X, Y) => `Recorded works by ${X}: ${Y}.`],
  [/^(site)$/, ["occurred_at", "located_in"], (X, Y) => `${X} is at ${Y}.`],
  [/^(natives)$/, ["birthplace_of"], (X, Y) => `Recorded as born in ${X}: ${Y}.`],
];
const ROLES = "father|mother|parents?|authors?|writers?|composer|compiler|founder|builder|architect|patron|inventor|teachers?|instructor|students?|pupils?|disciple|wife|wives|husband|spouse|sons?|daughters?|child|children|brothers?|sisters?|siblings?|successor|predecessor|capital|birthplace|tomb|grave|mausoleum|rulers?|books?|works?|writings";
const VERB = { wrote: "author", authored: "author", composed: "author", compiled: "author", written: "author", founded: "founder", established: "founder", built: "founder", commissioned: "founder", ordered: "founder", invented: "inventor", taught: "teacher", married: "spouse", succeeded: "successor", preceded: "predecessor", ruled: "ruler", governed: "ruler", fathered: "father" };
const VERBS = Object.keys(VERB).join("|");
const PLACE = "(?:modern day |present day |modern )?(?:city|town|country|place|region)";
/** Words that describe a name and are not part of it. */
const DESCRIBES = new Set("famous great prophet caliph sultan emperor king shah imam scholar poet historian philosopher polymath traveller traveler physician astronomer mathematician jurist general commander conqueror ruler queen saint sufi mystic persian arab ottoman abbasid umayyad mughal andalusian school law jurisprudence book work epic poem collection hadith city town battle treaty siege fall famously later first complex palace mosque university dynasty empire caliphate madhhab person man woman".split(" "));
const DYNASTY = /^(dynasty|empire|caliphate|kingdom|sultanate)$/;
const COUNTRY = new Set("afghanistan albania algeria armenia azerbaijan bahrain bangladesh bosnia brunei bulgaria chad china cyprus egypt eritrea ethiopia france gambia georgia germany ghana greece guinea india indonesia iran iraq israel italy jordan kazakhstan kenya kosovo kuwait kyrgyzstan lebanon libya malaysia maldives mali malta mauritania morocco mozambique myanmar niger nigeria oman pakistan palestine philippines portugal qatar russia senegal singapore somalia spain sudan syria tajikistan tanzania thailand tunisia turkey turkiye turkmenistan uganda ukraine uzbekistan yemen".split(" ").concat(["saudi arabia", "north macedonia", "united arab emirates", "sri lanka"]));

/** The record says "parent" or "child", not which: so a father is a parent, and a son a child, whose own record says he is a
 *  man. Returns the count, the list, and how many of the list have no recorded gender (`open`), or were not looked at. */
export function kin(word, [n, l]) {
  const g = /^(father|dad|sons?|brothers?)$/.test(word) ? "m" : /^(mother|mum|mom|daughters?|sisters?)$/.test(word) ? "f" : ""; if (!g) return [n, l, 0];
  const f = l.filter((x) => x[2] === g); return [f.length, f, l.filter((x) => !x[2]).length + n - l.length];
}
/** A year as readers write it. Inside, 1 BCE is 0, so that years can be subtracted across the two eras. */
export const era = (y) => (y > 0 ? `${y} CE` : `${1 - y} BCE`);
const range = (a, b) => (a > 0 ? `${a} to ${b} CE` : `${era(a)} to ${era(b)}`);

/** The year of a recorded date, and whether the record calls it rough. Null when the date is a span or has no year. */
export function yearOf(d) {
  if (!d || /^(between|after|before)/.test(d)) return null;
  const m = String(d).match(/(\d{1,4}) (B?CE)/); return m ? { y: m[2] === "BCE" ? 1 - Number(m[1]) : Number(m[1]), rough: /about|century/.test(String(d).slice(0, m.index)) } : null;
}

/** Does the question lean on another question? Then one recorded fact about a name in it is a step, not the answer. */
export function isChained(question) {
  const s = normalize(question).replace(/^(in|on|at|to|under|from|by) /, ""), rest = s.split(" ").slice(2).join(" ");
  if (!/^(who|what) (is|was|were|are)\b/.test(s) && new RegExp(`['’]s (?:\\w+ )?(?:${ROLES})\\b`, "i").test(question)) return true; // "Who founded X's capital"
  // "Who taught the founder of X": a person named only by what they are to someone else
  if (/\b(father|mother|author|founder|builder|architect|teacher|student|successor|predecessor|son|daughter|wife|husband) (of|to)\b/.test(s.replace(/^(who|what) (is|was|are|were) (the )?(\w+ )?\w+ (of|to) /, ""))) return true;
  if (/\b(at the same time|contemporar(y|ies)|ever meet)\b/.test(s)) return true;
  return /\b(who|whose|where|when)\b/.test(rest) || new RegExp(`\\b(?:${ROLES}) of (?:the )?(?:\\w+ ){0,3}(?:${ROLES}) of\\b`).test(s) || new RegExp(`\\b(did|was|is|were) the (?:\\w+ ){0,2}(?:${ROLES}) of\\b`).test(s) && !/^(who|what) (is|was|were)/.test(s) || /\bhow many years\b.*\b(between|after|before|separate|separated|passed)\b/.test(s) || /\b(came|happened|was born|died|lived) (first|earlier|later|last)\b/.test(s) || /\b(who|which|where|what|when)\b.*\band (in |under |on )?(who|which|where|what|when)\b/.test(s);
}

/** @param {{find:(phrase:string)=>Promise<{card:any,s:number}[]>, byId:(id:string)=>Promise<any>}} t */
export async function chain(question, t) {
  const text = normalize(String(question).replace(/['’]s\b/gi, " zs ")).replace(/\b(who|which|that) (later|famously|first|originally) /g, "$1 ");
  const held = [], heads = new Map(), cards = new Map();
  let steps = [];
  const keep = (c) => (cards.set(c.id, c), c);
  const list = (n, l) => { const s = l.slice(0, 8).map(([id, x]) => (id ? `[[${id}|${x}]]` : x)); return (s.length > 1 ? `${s.slice(0, -1).join(", ")} and ${s.at(-1)}` : s[0]) + (n > s.length ? ` (${s.length} of ${n} shown)` : ""); };

  /** One relation of a card. `one`: the next step needs a single answer. */
  async function hop(c, role, one, kind) {
    const h = HOP.find((x) => x[0].test(role)); if (!c || !h) return null;
    for (const p of h[1]) {
      let got = c.f?.[p]; if (!got) continue;
      let [n, l] = got;
      if (/^(child_of|parent_of|sibling_of)$/.test(p)) { let open; [n, l, open] = kin(role, got); if (!n) return null; if (one && open && p !== "child_of") return null; } // another son may be among those whose gender is not recorded
      if (kind) { l = l.filter(([id]) => (DYNASTY.test(kind) ? /^(polity|group)\// : /^(person|group|polity)\//).test(id)); if (!l.length) continue; if (l.length < Math.min(n, 24)) n = l.length; }
      if (one && (n > 1 || !l[0][0])) return null;
      keep(c); steps.push({ text: h[2](L(c), list(n, l), role), card: c });
      const next = l[0][0] ? await t.byId(l[0][0]) : null; if (next) keep(next);
      return { card: n === 1 ? next : null, n, list: l, from: c };
    }
    return null;
  }
  /** A name as written, and nothing in it left unexplained. */
  async function name(p, preds = []) {
    const h = p.match(/^(?:the |that |this )?zzent(\d+)$/); if (h) return held[h[1]];
    const got = (await t.find(p)).filter((o) => o.card); if (!got.length) return null;
    const has = (o) => (preds.some((x) => o.card.f?.[x] || o.card.dt?.[x]) ? 6 : 0);
    return got.sort((a, b) => b.s + has(b) - a.s - has(a))[0].card;
  }
  /** Who or what a phrase stands for. */
  async function noun(p, preds) {
    p = p.trim().replace(/ zs$/, ""); let m;
    if ((m = p.match(new RegExp(`^(.+) zs (?:\\w+ )?(${ROLES})$`)))) return (await hop(await noun(m[1], predsOf(m[2])), m[2], true))?.card ?? null;
    if ((m = p.match(new RegExp(`^(?:the |a |an )?(?:\\w+ ){0,2}?(${ROLES}) (?:of|to) (.+)$`)))) { const e = await noun(m[2], predsOf(m[1])); return (await hop(e, m[1], true))?.card ?? null; }
    if ((m = p.match(new RegExp(`^(?:the |a |an )?(?:\\w+ ){0,3}?(\\w+) (?:who|that|which) (${VERBS}) (.+)$`)))) { const r = VERB[m[2]], e = await noun(m[3], predsOf(r)), x = (await hop(e, r, true, m[1]))?.card ?? null; if (x) heads.set(m[1], x); return x; }
    if ((m = p.match(new RegExp(`^(?:the )?${PLACE} (?:where|in which) (.+?) (?:was |is |were )?(died|born|buried|stands|stand|located|took place|happened|fought)$`)))) { const r = { died: "deathplace", born: "birthplace", buried: "tomb" }[m[2]] ?? "site"; return (await hop(await noun(m[1], predsOf(r)), r, true))?.card ?? null; }
    if (/\b(who|whose|which|that|where|when)\b/.test(p)) return null;
    return name(p, preds);
  }
  const predsOf = (r) => HOP.find((x) => x[0].test(r))?.[1] ?? [];

  /** A moment: a birth, a death, a founding, or an event's own date. */
  async function moment(p) {
    let m, field = "start", c, say; p = p.trim().replace(/^(the|when) /, "");
    if ((m = p.match(/^(death|birth) (?:date )?of (.+)$/))) { field = m[1] === "death" ? "died" : "born"; c = await noun(m[2], [field]); }
    else if ((m = p.match(/^(.+?) (?:was )?(died|die|born|death|birth)$/))) { field = /^d/.test(m[2]) ? "died" : "born"; c = await noun(m[1].replace(/ zs$/, "").replace(/^did /, ""), [field]); }
    else { m = p.match(/^(?:founding|foundation|construction|building|completion|establishment|start|beginning) of (.+)$/); c = await noun(m ? m[1] : p, ["start"]); if (c && !m && !["event", "polity"].includes(c.c)) return null; if (c && !c.dt?.start) field = c.dt?.built ? "built" : "start"; }
    const y = yearOf(c?.dt?.[field]); if (!y) return null;
    say = { died: `${L(c)} died: ${c.dt.died}.`, born: `${L(c)} was born: ${c.dt.born}.`, built: `${L(c)} was built: ${c.dt.built}.`, start: `${L(c)}: ${c.dt.start}.` }[field];
    keep(c); steps.push({ text: say, card: c }); return { ...y, card: c, what: { died: `the death of ${L(c)}`, born: `the birth of ${L(c)}`, built: `the building of ${L(c)}`, start: L(c) }[field] };
  }
  async function pairOf(p, sep) {
    const parts = p.split(sep); for (let i = 1; i < parts.length; i++) { const before = steps.length, a = await moment(parts.slice(0, i).join(sep)), b = a && await moment(parts.slice(i).join(sep)); if (a && b) return [a, b]; steps.length = before; } return null;
  }
  const years = (n) => `${n} ${n === 1 ? "year" : "years"}`;
  async function country(c) {
    let at = c; for (let i = 0; at && i < 5; i++) { if (COUNTRY.has(normalize(at.l))) return at; const up = [...(at.f?.located_in?.[1] ?? []), ...(at.f?.part_of?.[1] ?? [])].filter(([id]) => /^place\//.test(id)); if (up.length !== 1) return null; const n = await t.byId(up[0][0]); if (!n) return null; keep(n); steps.push({ text: `${L(at)} is in ${L(n)}.`, card: at }); at = n; } return null;
  }

  /** One question. Returns the final sentence and its card, or null. */
  async function solve(q) {
    let m;
    const last = (r) => ({ text: steps.at(-1).text, card: steps.at(-1).card, ...(/^person\//.test(r?.list[0]?.[0] ?? "") ? { to: r.card } : {}) }); // `to`: the one person the answer names; null when it names several
    const end = async (e, role, land) => { const r = await hop(e, role, false); if (!r) return null; if (!land) return last(r); const x = r.card && await country(r.card); return x ? { text: `${L(e)}: the place is in today's ${L(x)}.`, card: x } : null; };
    q = q.replace(/^(and|then) /, "").trim();
    // how many years between two moments
    if ((m = q.match(/^how many years (?:separate|separated|are there between|passed between|elapsed between|are between|were there between|between)(?: the)? (.+)$/))) { const p = await pairOf(m[1], " and "); return p && gap(p); }
    if ((m = q.match(/^how many years (after|before) (.+?) (?:did|was|were) (.+)$/))) { const at = steps.length, a = await moment(m[2]), b = a && await moment(m[3]); if (!b) return null; if ((m[1] === "after") !== (b.y >= a.y)) { steps.length = at; return null; } return gap([a, b]); }
    // which came first
    if ((m = q.match(/^(?:which|what|who)(?: \w+)? (?:came|happened|was|died|lived)(?: born)? (first|earlier|later|last) (.+)$/))) { const f = /\bborn\b/.test(q) ? " born" : /^who|\bdied\b/.test(q) ? " died" : "", late = /later|last/.test(m[1]), at = steps.length, two = m[2].split(" or "); if (two.length !== 2) return null; const a = await moment(two[0] + f), b = a && await moment(two[1] + f); if (!b || a.y === b.y) { steps.length = at; return null; } const w = (a.y < b.y) !== late ? a : b; return { text: `${w.what[0].toUpperCase()}${w.what.slice(1)} came ${late ? "later" : "first"}: ${era(w.y)}, against ${era((w === a ? b : a).y)}.`, card: w.card }; }
    // did two people live at the same time
    if ((m = q.match(/^(?:did|were|could|was) (.+?) (?:and|a contemporary of) (.+?)(?: (?:live|alive|living) at the same time| at the same time| (?:ever )?meet| contemporaries|(?<=contemporary of .*))$/))) { const a = await noun(m[1], ["born"]), b = await noun(m[2], ["born"]); const [ab, ad, bb, bd] = [a?.dt?.born, a?.dt?.died, b?.dt?.born, b?.dt?.died].map(yearOf); if (!ab || !ad || !bb || !bd || a.id === b.id) return null; for (const c of [a, b]) { keep(c); steps.push({ text: `${L(c)}: born ${c.dt.born}, died ${c.dt.died}.`, card: c }); } const from = Math.max(ab.y, bb.y), to = Math.min(ad.y, bd.y); return { text: to >= from ? `Their recorded lives overlap, from ${range(from, to)}. That does not show that they met.` : `Their recorded lives do not overlap: ${from - to} years lie between them.`, card: a, to: null }; }
    if ((m = q.match(new RegExp(`^in (?:which|what) (${PLACE}) (?:did|was|is|were) (.+?) (die|died|born|buried)\\b(?: .*)?$`))) || (m = q.match(/^(where) (?:did|was|is|were) (.+?) (die|died|born|buried)$/))) { const r = /^die/.test(m[3]) ? "deathplace" : m[3] === "born" ? "birthplace" : "tomb"; return end(await noun(m[2], predsOf(r)), r, /country/.test(m[1])); }
    if ((m = q.match(new RegExp(`^in (?:which|what) (${PLACE}) (?:is|was) (?:the )?(birthplace|tomb|grave) of (.+)$`)))) return end(await noun(m[3], predsOf(m[2])), m[2], /country/.test(m[1]));
    if ((m = q.match(/^(?:in )?(?:which|what) (?:modern day |present day |modern )?country (?:is|was|can you find|do you find) (.+?)(?: (?:located|situated|found))?(?: in)?$/))) { const e = await noun(m[1], ["part_of", "located_in"]), x = e && await country(e); return x ? { text: `${L(e)} is in today's ${L(x)}.`, card: x } : null; }
    if ((m = q.match(/^(?:in )?(when|what year|which year|which century|what century) (?:did|was|were) (.+?) (die|died|born|founded|built|happen|fought)$/))) { const f = /^die/.test(m[3]) ? "death of " : m[3] === "born" ? "birth of " : "", a = await moment(f + m[2]); if (!a) return null; if (!/century/.test(m[1])) return last(); const c = Math.ceil((a.y > 0 ? a.y : 1 - a.y) / 100), e = c % 100 > 10 && c % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][c % 10] ?? "th"; return { text: `${a.what[0].toUpperCase()}${a.what.slice(1)}: the ${c}${e} century${a.y > 0 ? "" : " BCE"} (${era(a.y)}).`, card: a.card }; }
    if ((m = q.match(/^(?:who|which \w+)(?: else)? (?:was |were )?born in the same (?:city|town|place) as (.+)$/))) { const e = await hop(await noun(m[1], ["born_in"]), "birthplace", true); return e?.card ? end(e.card, "natives") : null; }
    if ((m = q.match(new RegExp(`^(?:who|what|which) (?:is|was|are|were) (.+) zs (?:\\w+ )?(${ROLES})$`)))) return end(await noun(m[1], predsOf(m[2])), m[2]);
    if ((m = q.match(new RegExp(`^(?:who|what|which)(?: \\w+)? (?:is|was|are|were) (?:the )?(?:\\w+ )?(${ROLES}) (?:of|to) (.+)$`)))) return end(await noun(m[2], predsOf(m[1])), m[1]);
    if ((m = q.match(new RegExp(`^(?:who|(?:which|what) (?:\\w+ ){1,2}?)\\s?(${VERBS}) (.+)$`)))) return end(await noun(m[2], predsOf(VERB[m[1]])), VERB[m[1]]);
    if ((m = q.match(/^(?:what|which)(?: books?| works?)?(?: did| has| have) (.+?) (?:write|written|compose)$/))) return end(await noun(m[1], ["authored"]), "works");
    return null;
  }
  const gap = ([a, b]) => { const n = Math.abs(a.y - b.y), r = a.rough || b.rough; return { text: `${r ? "About " : ""}${years(n)}, from ${range(Math.min(a.y, b.y), Math.max(a.y, b.y))}, counted from the years the museum records.`, card: b.card }; };

  // two questions in one: the second may speak of someone the first has found
  const parts = text.split(/ and (?=(?:in |under |on )?(?:who|which|where|what|when|how)\b)/).slice(0, 3), answers = [];
  let who = null, solved = 0;
  for (let p of parts) {
    const before = steps.length;
    if (answers.length || who) { p = p.replace(/\bthat (\w+)\b/, (x, h) => (heads.has(h) ? `zzent${held.push(heads.get(h)) - 1}` : x)); if (who) p = p.replace(/\b(he|she|him|her)\b/, () => `zzent${held.push(who) - 1}`); }
    const a = await solve(p); if (a) { solved++; if (!answers.some((x) => x.text === a.text)) answers.push(a); }
    // "he" in the next part is the person this answer names, else the person it is about; never someone met on the way
    if (a) who = a.to !== undefined ? a.to : a.card?.c === "person" ? a.card : who;
    if (!a && steps.length === before && !solved && parts.length === 1) return null;
  }
  const uniq = []; for (const s of steps) if (!uniq.some((x) => x.text === s.text)) uniq.push(s);
  if (!uniq.length) return null;
  return { complete: solved === parts.length, answers, steps: uniq, parts: parts.length, cards: [...cards.values()] };
}
/** The words of a phrase that no name and no description accounts for. */
export const leftover = (ws, spans) => ws.filter((x, i) => !spans.some((f) => i >= f.at && i < f.at + f.n) && !STOP.has(x) && !DESCRIBES.has(x));
export { words };
