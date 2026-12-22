// Questions about how long a marriage lasted, or which came first: "Which wife of Muhammad was he married to the longest?"
// The records give many marriages the years they began and ended, so the answer is counted from those years and says so.
// A marriage without years is not counted, and the answer says how many were. One that is known to have begun, with no
// recorded end, stops the answer when it might have lasted longer.
import { yearOf } from "./chain.js";
import { normalize } from "./text.js";

const SPOUSE = /\b(wife|wives|husbands?|spouses?|married|marriages?|marry)\b/, ONE = "(wife|wives|husbands?|spouses?|marriages?)";
const FILL = new Set(("which what who whom whose was is were did do does had has have been be the a an of to with for by from in at and between s his her their he she him they it that this " +
  "wife wives husband husbands spouse spouses married marry marriage marriages longest shortest first last long how many years length duration time stay stayed remain remained lasted together as one all until").split(" "));
const KINDS = [
  ["longest", new RegExp(`\\blongest( and shortest)?( lasting)? marriages?\\b|\\b(married|marriages?)\\b.*\\blongest\\b`)],
  ["shortest", new RegExp(`\\bshortest( and longest)?( lasting)? marriages?\\b|\\b(married|marriages?)\\b.*\\bshortest\\b`)],
  ["first", new RegExp(`\\bfirst( and last)? ${ONE}\\b|\\bmarr(y|ied)( \\w+)? first\\b|\\bfirst marr(y|ied)\\b`)],
  ["last", new RegExp(`\\blast( and first)? ${ONE}\\b|\\bmarr(y|ied)( \\w+)? last\\b|\\blast marr(y|ied)\\b`)],
];

/** What is asked about a marriage: its length, the longest, the first... Null when the question is not of this kind; an
 *  empty list when it picks one spouse by something the marriage years do not say ("which wife lived the longest?"). */
export function marriageAsked(question) {
  const s = normalize(question); if (!SPOUSE.test(s)) return null;
  const lives = /\b(lived?|living|alive|outlived|died|age|old)\b/.test(s), kinds = KINDS.filter(([k, re]) => re.test(s) && !(lives && /est$/.test(k))).map(([k]) => k);
  const apart = /\b(after|before)\b/.test(s) || (/\bbetween\b/.test(s) && !/\bmarriage between\b/.test(s));
  if (!apart && !kinds.some((k) => /est$/.test(k)) && (/\bhow (long|many years)\b/.test(s) || /\b(length|duration) of\b/.test(s)) && /\b(married|marriage)\b/.test(s)) kinds.unshift("length");
  if (kinds.length) return kinds;
  return /\b(wife|wives|husbands?|spouses?)\b/.test(s) && /\b(longest|shortest|oldest|eldest|youngest)\b/.test(s) ? [] : null;
}

/** The names in the question: what is left between its ordinary words. */
function named(question) {
  const out = [[]]; for (const w of normalize(String(question).replace(/['’]s\b/gi, " s ")).split(" ")) if (FILL.has(w)) { if (out.at(-1).length) out.push([]); } else out.at(-1).push(w);
  return out.filter((x) => x.length).map((x) => x.join(" "));
}

/** @param {{find:(phrase:string)=>Promise<{card:any,s:number}[]>, byId:(id:string)=>Promise<any>}} t
 *  @returns {Promise<{facts:{text:string,card:any}[], steps:{text:string,card:any}[], cards:any[], missing:boolean}|null>} missing: a part of the question has no answer in the records */
export async function marriage(question, t) {
  const kinds = marriageAsked(question), names = named(question), length = kinds?.includes("length");
  if (!kinds?.length || (length && kinds.length > 1) || names.length !== (length ? 2 : 1)) return null;
  const people = async (p) => (await t.find(p)).filter((o) => o.card?.f?.spouse_of).sort((a, b) => b.s - a.s).map((o) => o.card);
  if (length) {
    const [xs, ys] = await Promise.all(names.map(people));
    for (const x of xs.slice(0, 4)) for (const y of ys.slice(0, 4)) {
      const e = x.f.spouse_of[1].find(([id]) => id === y.id), m = e && read(e); if (!m) continue;
      return m.a && m.b && m.b.y >= m.a.y ? { facts: [{ text: `${link(x)} and ${link(y)} were married for ${say(m)}, counted from the years the museum records.`, card: y }], steps: [], cards: [x, y], missing: false } : null;
    }
    return null;
  }
  const who = (await people(names[0]))[0]; if (!who) return null;
  const found = (await Promise.all(kinds.map((k) => ranked(k, who, t)))).filter(Boolean); if (!found.length) return null;
  return { facts: found.map((x) => x.fact), steps: found[0].steps, cards: [who, ...new Map(found.map((x) => [x.fact.card.id, x.fact.card])).values()].filter((c, i, l) => l.indexOf(c) === i), missing: found.length < kinds.length };
}

const link = (c) => `[[${c.id}|${c.l}]]`, years = (n) => `${n} ${n === 1 ? "year" : "years"}`;
/** One recorded marriage, with its years when the record has them. */
const read = ([id, l, , start, end]) => ({ id, name: id ? `[[${id}|${l}]]` : l, start, end, a: yearOf(start), b: yearOf(end) });
const say = (m) => `${m.a.rough || m.b.rough ? "about " : ""}${years(m.b.y - m.a.y)}, from ${m.start} to ${m.end}`;

/** The first, last, longest or shortest of a person's marriages, or null when the years do not decide it. */
async function ranked(kind, who, t) {
  const [n, list] = who.f.spouse_of, all = list.map(read), gone = yearOf(who.dt?.died);
  const order = kind === "first" || kind === "last", dated = all.filter((m) => m.a && (order || (m.b && m.b.y >= m.a.y))); if (dated.length < 2) return null;
  const size = (m) => (order ? m.a.y : m.b.y - m.a.y), up = kind === "longest" || kind === "last", rank = dated.sort((p, q) => (up ? size(q) - size(p) : size(p) - size(q))), best = rank[0];
  if (size(rank[1]) === size(best)) return null; // two alike: the records do not decide it
  // begun but with no recorded end: it ended with a life at the latest, and might still be the longest
  if (!order && all.some((m) => m.a && !m.b && (kind === "shortest" || !gone || gone.y - m.a.y >= size(best)))) return null;
  const card = best.id ? await t.byId(best.id) : who, of = `Of the ${dated.length} marriages of ${link(who)} whose years the museum records (${n} are recorded in all), the`;
  const text = order ? `${of} ${kind === "first" ? "earliest" : "latest"} is to ${best.name}: ${best.start}.` : `${of} ${kind} was to ${best.name}: ${say(best)}.`;
  const steps = rank.slice(0, 8).map((m) => ({ text: order ? `${m.name}: married ${m.start}.` : `${m.name}: ${say(m)}.`, card: who }));
  return { fact: { text, card }, steps };
}
