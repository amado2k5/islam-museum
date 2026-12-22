// Builds a language pack from plain lists of words (ar.js, ur.js, fr.js, es.js, tr.js, id.js). English keeps its own,
// older rules (en.js). A pack says how the language is written (text.js), which phrases ask for what, and how an answer
// taken from a card's recorded relations is worded. Nothing here knows any language.
import { textOf } from "../text.js";

/** What a word for a relation means in the museum's graph (schema/predicates.yaml), and which gender the other person has. */
export const ROLE = {
  teacher: ["student_of"], student: ["teacher_of"], spouse: ["spouse_of"], child: ["parent_of"], son: ["parent_of", "m"], daughter: ["parent_of", "f"],
  parent: ["child_of"], father: ["child_of", "m"], mother: ["child_of", "f"], sibling: ["sibling_of"], brother: ["sibling_of", "m"], sister: ["sibling_of", "f"],
  author: ["authored_by written_by composed_by"], works: ["authored composed"], builder: ["built_by commissioned_by founded_by made_by"], founder: ["founded_by built_by"], inventor: ["invented_by improved_by"],
  ruler: ["ruled_by under_rule_of"], successor: ["predecessor_of"], predecessor: ["successor_of"], participants: ["had_participant"], battles: ["participated_in"], tribe: ["member_of"], members: ["has_member"],
  capital: ["had_capital"], tomb: ["buried_in"], birthplace: ["born_in"], deathplace: ["died_in"], home: ["lived_in"], place: ["located_in occurred_at"],
};
export const preds = (role) => ROLE[role][0].split(" ");
const WHO = { wrote: "author", built: "builder", founded: "founder", invented: "inventor", taught: "teacher", ruled: "ruler", succeeded: "successor", preceded: "predecessor", fought: "participants", married: "spouse" };
const WHERE = { buried: "tomb", born: "birthplace", died: "deathplace", lived: "home" };
const WHEN = { born: "born", died: "died", ended: "end", built: "built", founded: "start", wrote: "composed", fought: "start", happened: "start", ruled: "start" };
const LIFE = ["born", "died", "ended", "buried", "lived"];

export function makePack(p) {
  const text = textOf(p), { words, nameKey, stem, terms, STOP } = text;
  const seq = (s) => words(s).filter((w) => nameKey(w) !== ""); // as link() in engine.js counts them
  /** "a b|c*|^d" as one test on the words of a question: whole words, `*` any ending, `..` a few words between, `^` at the start. */
  const phrases = (list) => {
    const one = (alt) => alt.trim().replace(/^\^/, "").split("..").map((part) => { const open = part.trim().endsWith("*"); return seq(part.replace("*", "")).join(" ") + (open ? "[^ ]*" : ""); }).join("(?: [^ ]+){0,7}? ");
    const alts = list.split("|").filter((x) => x.trim()).map((a) => [a.trim().startsWith("^"), one(a)]).filter(([, x]) => x).sort((a, b) => b[1].length - a[1].length);
    return alts.length ? new RegExp(alts.map(([start, x]) => `${start ? "(?<=^)" : "(?<![^ ])"}(?:${x})(?![^ ])`).join("|"), "g") : /(?!)/g;
  };
  const table = (o) => Object.entries(o).map(([k, v]) => [k, phrases(v)]);
  const TYPES = table(p.types), NOUNS = table(p.nouns), VERBS = table(p.verbs), SUPS = table(p.sups), FILL = phrases(p.fill), RULING = phrases(p.ruling), CRISIS = phrases(p.crisis), QURAN = phrases(p.quran);
  const describes = new Set(words(p.describes));
  const has = (re, s) => { re.lastIndex = 0; return re.test(s); };

  /** Same shape as intent.js, and `marks`: what each word of the question is there for, which resolve.js reads. */
  function readQuestion(question) {
    const w = seq(question), s = w.join(" "), marks = w.map(() => null);
    const at = []; { let k = 0; for (let i = 0; i < w.length; i++) { at[k] = i; k += w[i].length + 1; } }
    const mark = (kind, key, re, over) => { re.lastIndex = 0; for (let m; (m = re.exec(s)); ) { if (!m[0]) { re.lastIndex++; continue; } const a = at[m.index], n = m[0].split(" ").length; if (!over && marks.slice(a, a + n).some(Boolean)) continue; const it = { kind, key, at: a, n }; for (let i = a; i < a + n; i++) marks[i] = it; } };
    let type = (p.raw ?? []).find(([re]) => re.test(question))?.[1] ?? TYPES.find(([, re]) => has(re, s))?.[0] ?? "topic";
    // the longest phrase first: "ibu kota" is a capital, though "ibu" is a mother
    const hits = []; for (const [kind, list] of [["sup", SUPS], ["noun", NOUNS], ["verb", VERBS]]) for (const [key, re] of list) { re.lastIndex = 0; for (let m; (m = re.exec(s)); ) { if (!m[0]) { re.lastIndex++; continue; } hits.push({ kind, key, at: at[m.index], n: m[0].split(" ").length }); } }
    for (const h of hits.sort((a, b) => b.n - a.n)) if (!marks.slice(h.at, h.at + h.n).some(Boolean)) for (let i = h.at; i < h.at + h.n; i++) marks[i] = h;
    for (const [k, re] of TYPES) mark("ask", k, re);
    mark("fill", "", FILL);
    const all = [...new Set(marks.filter(Boolean))], nouns = all.filter((m) => m.kind === "noun").map((m) => m.key), verbs = all.filter((m) => m.kind === "verb").map((m) => m.key);
    // "quand et où": everything the question asks for, of the kinds a record can hold
    const kinds = new Set([type, ...(p.raw ?? []).filter(([re]) => re.test(question)).map((x) => x[1]), ...all.filter((m) => m.kind === "ask").map((m) => m.key)].filter((k) => ["when", "where", "who", "count"].includes(k)));
    const relations = [], dates = [], asks = !["why", "how", "compare", "yesno"].includes(type);
    if (asks) {
      for (const n of nouns) relations.push({ preds: preds(n) });
      if (type === "when") { const f = verbs.find((v) => LIFE.includes(v)) ?? verbs.find((v) => WHEN[v]); dates.push({ field: WHEN[f] ?? "start" }); }
      else if (type === "where") { const f = verbs.find((v) => WHERE[v]); relations.push({ preds: preds(f ? WHERE[f] : "place") }); }
      else for (const v of verbs) if (WHO[v]) relations.push({ preds: preds(v === "wrote" && type !== "who" ? "works" : WHO[v]) });
    }
    const define = !relations.length && !dates.length && !verbs.length && (type === "who" || type === "what" || (type === "topic" && w.length <= 5));
    return { s, w, type, kinds, define, relations, dates, marks, nouns, verbs, quran: has(QURAN, s), ruling: has(RULING, s), crisis: has(CRISIS, s) };
  }

  const fits = (c, q) => (c.c === "person" && (q.type === "who" || q.nouns.some((n) => /^(teacher|student|spouse|child|son|daughter|parent|father|mother|sibling|brother|sister|works)$/.test(n)) || q.verbs.some((v) => /^(born|died|buried|married|taught)$/.test(v))) ? 2.5 : 0)
    + (c.c === "event" && q.verbs.some((v) => v === "fought" || v === "happened") ? 2.5 : 0) + (c.c === "work" && q.verbs.includes("wrote") ? 2 : 0) + (q.type === "where" && ["place", "building"].includes(c.c) ? 1.5 : 0)
    + (q.type === "what" && ["concept", "practice", "place", "work"].includes(c.c) ? 1.5 : 0) + (q.type === "what" && c.c === "person" && q.define ? -4 : 0) + (c.c === "question" ? -3 : 0);

  // the same thing in other words, as in engine.js
  const same = new Map();
  for (const line of p.same.trim().split("\n")) { const g = line.split(",").map((x) => terms(x)).filter((x) => x.length === 1).map((x) => x[0]); for (const a of g) for (const b of g) if (a !== b) (same.get(a) ?? same.set(a, new Set()).get(a)).add(b); }
  // the first, the last, the longest: a question that asks for it is answered by a passage that says it
  const MOST = (p.most ?? []).map((x) => new Set(words(x))), says = (question, text) => { const q = words(question), t = new Set(words(text)); return MOST.every((g) => !q.some((w) => g.has(w)) || [...g].some((w) => t.has(w))); };
  const list = ([n, l], k) => { const x = l.slice(0, k).map(([id, name]) => (id ? `[[${id}|${name}]]` : name)); return (x.length > 1 ? `${x.slice(0, -1).join(p.comma ?? ", ")}${p.and}${x.at(-1)}` : x[0]) + (n > x.length ? ` ${p.rtl ? "\u2066" : ""}(${p.say.shown(x.length, n)})${p.rtl ? "\u2069" : ""}` : ""); };
  return {
    lang: p.lang, text, plainer: p.plain ? (question) => p.plain.reduce((s, [re, to]) => s.replace(re, to), String(question).trim()).trim() : undefined, same, light: new Set(terms(p.light)), asking: new Set(terms(p.asking)), generic: new Set(words(p.generic).map(stem)), drop: new Set(terms(`${p.verbs.happened.replace(/[|*^]|\.\./g, " ")} ${p.idle ?? ""} ${p.talk ?? ""}`)), describes,
    readQuestion, fits, says, cues: { when: /\d{3,4}|[٠-٩]{3,4}|[۰-۹]{3,4}/, count: /\d|[٠-٩]|[۰-۹]/, ...p.cues }, follow: p.follow, two: p.two, list, say: p.say, labels: p.labels, WHO, WHERE, WHEN, LIFE, span: p.span, pronoun: p.pronoun ?? /(?!)/,
  };
}

/** Everyday words for the written ones, whole words only: said(["فين|وين", "أين"]). */
export const said = (...list) => list.map(([x, to]) => [new RegExp(`(?<![\\p{L}\\p{N}])(?:${x})(?![\\p{L}\\p{N}])`, "giu"), to]);
/** What every language written in Latin letters shares: names keep their consonants when their vowels are spelt another way. */
export const consonants = (k) => { const s = String(k).replace(/\b(al|el|ibn|abu|bint)\b/g, "").replace(/ou/g, "u").replace(/ph/g, "f").replace(/ck|q/g, "k").replace(/kh/g, "h").replace(/gh/g, "g").replace(/dh/g, "d").replace(/th/g, "t").replace(/sh|ch/g, "s").replace(/[aeiouywh ]/g, "").replace(/(.)\1+/g, "$1"); return s.length >= 3 ? s : ""; };
/** Arabic script without its long vowels. */
export const bones = (k) => { const s = String(k).replace(/[اويیى ]/g, ""); return s.length >= 3 ? s : ""; };
/** Cuts the first ending of the list the word has, while enough of it is left. */
export const cut = (w, ends, min) => { for (const e of ends) { const [a, b = ""] = e.split(">"); if (w.length - a.length + b.length >= min && w.endsWith(a)) return w.slice(0, w.length - a.length) + b; } return w; };
