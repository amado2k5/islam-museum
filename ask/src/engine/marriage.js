// Questions about how long a marriage lasted, or which came first: "Which wife of Muhammad was he married to the longest?"
// The records give many marriages the years they began and ended, so the answer is counted from those years and says so.
// A marriage without years is not counted, and the answer says how many were. One that is known to have begun, with no
// recorded end, stops the answer when it might have lasted longer.
import { yearOf } from "./chain.js";
import { normalize } from "./text.js";

const SPOUSE = /\b(wife|wives|husbands?|spouses?|married|marriages?|marry)\b/;
const FILL = new Set(("which what who whom whose was is were did do does had has have been be the a an of to with for by from in at and s his her their he she him they it that this " +
  "wife wives husband husbands spouse spouses married marry marriage marriages longest shortest first last long how many years time stay stayed remain remained last lasted live lived together as one all until").split(" "));

/** What about a marriage is asked: its length, the longest, the first... Null when the question is not of this kind. */
export function marriageAsked(question) {
  const s = normalize(question); if (!SPOUSE.test(s)) return null;
  if (/\b(longest|shortest)\b/.test(s)) return /longest/.test(s) ? "longest" : "shortest";
  if (/\b(first|last) (wife|husband|spouse|marriage)\b/.test(s)) return /\bfirst\b/.test(s) ? "first" : "last";
  return /^(for )?how (long|many years)\b/.test(s) && /\b(married|marriage)\b/.test(s) && !/\b(after|before|between)\b/.test(s) ? "length" : null;
}

/** The names in the question: what is left between its ordinary words. */
function named(question) {
  const out = [[]]; for (const w of normalize(String(question).replace(/['’]s\b/gi, " s ")).split(" ")) if (FILL.has(w)) { if (out.at(-1).length) out.push([]); } else out.at(-1).push(w);
  return out.filter((x) => x.length).map((x) => x.join(" "));
}

/** @param {{find:(phrase:string)=>Promise<{card:any,s:number}[]>, byId:(id:string)=>Promise<any>}} t
 *  @returns {Promise<{text:string, card:any, steps:{text:string,card:any}[], cards:any[]}|null>} */
export async function marriage(question, t) {
  const kind = marriageAsked(question), names = named(question); if (!kind || names.length !== (kind === "length" ? 2 : 1)) return null;
  const people = async (p) => (await t.find(p)).filter((o) => o.card?.f?.spouse_of).sort((a, b) => b.s - a.s).map((o) => o.card);
  const link = (c) => `[[${c.id}|${c.l}]]`, years = (n) => `${n} ${n === 1 ? "year" : "years"}`;
  /** One recorded marriage, with its years when the record has them. */
  const read = ([id, l, , start, end]) => ({ id, name: id ? `[[${id}|${l}]]` : l, start, end, a: yearOf(start), b: yearOf(end) });
  const say = (m) => `${m.a.rough || m.b.rough ? "about " : ""}${years(m.b.y - m.a.y)}, from ${m.start} to ${m.end}`;
  if (kind === "length") {
    const [xs, ys] = await Promise.all(names.map(people));
    for (const x of xs.slice(0, 4)) for (const y of ys.slice(0, 4)) {
      const e = x.f.spouse_of[1].find(([id]) => id === y.id), m = e && read(e); if (!m) continue;
      return m.a && m.b && m.b.y >= m.a.y ? { text: `${link(x)} and ${link(y)} were married for ${say(m)}, counted from the years the museum records.`, card: y, steps: [], cards: [x, y] } : null;
    }
    return null;
  }
  const who = (await people(names[0]))[0]; if (!who) return null;
  const [n, list] = who.f.spouse_of, all = list.map(read), gone = yearOf(who.dt?.died);
  const order = kind === "first" || kind === "last", dated = all.filter((m) => m.a && (order || (m.b && m.b.y >= m.a.y))); if (dated.length < 2) return null;
  const size = (m) => (order ? m.a.y : m.b.y - m.a.y), up = kind === "longest" || kind === "last", rank = dated.sort((p, q) => (up ? size(q) - size(p) : size(p) - size(q))), best = rank[0];
  if (size(rank[1]) === size(best)) return null; // two alike: the records do not decide it
  // begun but with no recorded end: it ended with a life at the latest, and might still be the longest
  if (!order && all.some((m) => m.a && !m.b && (kind === "shortest" || !gone || gone.y - m.a.y >= size(best)))) return null;
  const card = best.id ? await t.byId(best.id) : who, of = `Of the ${dated.length} marriages of ${link(who)} whose years the museum records (${n} are recorded in all), the`;
  const text = order ? `${of} ${kind === "first" ? "earliest" : "latest"} is to ${best.name}: ${best.start}.` : `${of} ${kind} was to ${best.name}: ${say(best)}.`;
  const steps = rank.slice(0, 8).map((m) => ({ text: order ? `${m.name}: married ${m.start}.` : `${m.name}: ${say(m)}.`, card: who }));
  return { text, card, steps, cards: [who, card] };
}
