// English. Its questions are read by older and fuller rules than the other languages (intent.js, chain.js, marriage.js);
// this file only puts them in the same shape.
import { ASKING, FOLLOW, GENERIC, LIGHT, SAME_MAP } from "./en-words.js";
import { CUES, plainer, readQuestion } from "../intent.js";
import { STOP, nameKey, normalize, sentences, skeleton, stem, terms, words } from "../text.js";

const core = (w) => w;
export default {
  lang: "en", english: true, text: { STOP, nameKey, normalize, sentences, skeleton, stem, terms, words, core, alts: () => [] },
  same: SAME_MAP, light: LIGHT, asking: ASKING, generic: GENERIC, drop: new Set(["happen"]), readQuestion, plainer, cues: CUES, follow: FOLLOW,
  two: /^(.+?),? and ((?:who|what|why|how|where|when)\b.+)$/i,
  fits(c, q) { const s = q.s; return (/\b(who|wife|wives|married|teachers?|students?|children|born|die|died|buried)\b/.test(s) && c.c === "person" ? 2.5 : 0) + (/\b(battle|siege|happen|happened|fought)\b/.test(s) && c.c === "event" ? 2.5 : 0) + (/\b(book|wrote|written|author)\b/.test(s) && c.c === "work" ? 2 : 0) + (/^where\b/.test(s) && ["place", "building"].includes(c.c) ? 1.5 : 0) + (/^what (is|are)\b/.test(s) && ["concept", "practice", "place", "work"].includes(c.c) ? 1.5 : 0) + (/^what\b/.test(s) && c.c === "person" && !q.relations.length && !q.dates.length ? -4 : 0) + (c.c === "question" ? -3 : 0); },
};
