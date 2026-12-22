// A fact the record does not hold as data is often said in the page's own words: "Baghdad is a city on the Tigris,
// founded by al-Mansur in 762". For a question that asks one such thing of one named card, its page is read for the
// sentence that says it. The sentence is shown as it stands, with its source; nothing is put together from it.
import { plain } from "./text.js";

const NAME = String.raw`[A-Z][\w'’ʿʾ-]+`, TITLE = String.raw`(?:[Cc]aliph|[Ss]ultan|[Ee]mir|[Aa]mir|[Kk]ing|[Qq]ueen|[Vv]izier|[Ii]mam|[Ss]haykh|[Ee]mperor|[Gg]overnor|[Aa]rchitect|[Pp]rince|[Pp]rincess|[Pp]asha|[Bb]ey)`;
const SOMEONE = String.raw`(?:\[\[(?:person|group)/|${TITLE} (?:\[\[|al-|${NAME})|al-${NAME}|(?:Abu|Ibn|Umm) |${NAME} (?:(?:ibn|bin|bint|b\.|al-|I|II|III|IV|V)|${NAME}))`;
const SOMEWHERE = String.raw`(?:\[\[(?:place|building|polity)/|[A-Z][\w'’ʿʾ-]+)`;
const YEAR = String.raw`\b\d{3,4}\b`;
const re = (s) => new RegExp(s);
const by = (verbs) => [re(String.raw`\b(?:${verbs})\b[^.;]{0,70}\bby (?:the |his |her |order of |command of )*(?:(?:[a-z]+|Abbasid|Umayyad|Ottoman|Mamluk|Fatimid|Seljuk|Safavid|Mughal) ){0,4}${SOMEONE}`), re(String.raw`\[\[(?:person|group|polity)/[^\]]+\]\][^.;]{0,60}\b(?:${verbs})\b`), re(String.raw`\b(?:founder|builder|patron|architect|author|inventor)s?\b[^.;]{0,30}\b(?:was|is|were|being|,) ${SOMEONE}`)];
const at = (words, from = "") => [re(String.raw`\b(?:${words})\b(?:(?!\b(?:and|but|who|whose|while)\b)[^.;]){0,60}\b(?:in|at|near|outside)(?: the)?(?: (?:town|city|village|district|region|port|oasis|fortress|quarter|province)(?: of)?)? ${SOMEWHERE}`), ...(from ? [re(from)] : [])];
const MONTH = String.raw`(?:January|February|March|April|May|June|July|August|September|October|November|December|Muharram|Safar|Rabi|Jumada|Rajab|Sha['’ʿ]?ban|Ramadan|Shawwal|Dhu)`;

const RULES = {
  founded_by: by("founded|established|created|set up|laid out"),
  built_by: by("built|commissioned|ordered|erected|constructed|founded|endowed|raised|designed|completed|begun"),
  invented_by: by("invented|devised|discovered|described|developed|made|built"),
  authored_by: by("written|composed|compiled|authored|wrote|collected"),
  born_in: at("born|birth|birthplace", String.raw`\b[Nn]ative of ${SOMEWHERE}`),
  died_in: at("died|death|killed|passed away|martyred|slain|murdered|assassinated|executed"),
  buried_in: at("buried|tomb|grave|mausoleum|interred|shrine"),
  had_capital: [re(String.raw`\bcapital\b[^.;]{0,40}\b(?:was|is|at|to|in|from|,|became) (?:the city of )?${SOMEWHERE}`), re(String.raw`${SOMEWHERE}[^.;]{0,60}\b(?:as|was|became|made it|its|their|the) (?:its |their |the |his )?(?:first |new |second |last )?capital\b`)],
  located_in: [re(String.raw`\b(?:is|was|stands|stood|lies|lay|located|situated|built|mosque|city|town|palace|fortress|madrasa|village|mausoleum|citadel|monument)\b[^.;]{0,60}\b(?:in|at|on|near)(?: the)?(?: [a-z-]+){0,4} ${SOMEWHERE}`)],
  won: [re(String.raw`\b(?:victor(?:y|ious|s)|defeated|defeat of|won|routed|beat|beaten|crushed|triumph|overcame|destroyed|decisive)\b`)],
  occurred_at: at("fought|battle|took place|happened|siege|met|defeated|signed|held"),
};
const DATED = {
  start: [re(String.raw`\b(?:founded|established|began|begins|begun|arose|rose|proclaimed|fought|took place|broke out|started)\b[^.;]{0,70}${YEAR}`), re(String.raw`\b(?:from|since|between|in the year|\()\s*(?:about |c\. ?|around )?${YEAR}`)],
  born: [re(String.raw`\bborn\b[^.;]{0,70}${YEAR}`), re(String.raw`\((?:c\. ?|about )?\d{3,4}(?: AH)?(?:/\d{3,4})?(?: CE)? ?[-–] ?\d`)],
  died: [re(String.raw`\b(?:died|d\.|death|killed|martyred)\b[^.;]{0,70}${YEAR}`), re(String.raw`\d ?[-–] ?(?:c\. ?|about )?\d{3,4}(?: AH)?(?:/\d{3,4})?(?: CE)?\)`)],
  end: [re(String.raw`\b(?:ended|until|fell|abolished|overthrown|collapsed|to an end|dissolved|conquered|extinguished|last)\b[^.;]{0,80}${YEAR}`)],
  built: [re(String.raw`\b(?:built|completed|begun|founded|finished|erected|constructed|dates?|dated)\b[^.;]{0,80}${YEAR}`)],
  composed: [re(String.raw`\b(?:written|composed|compiled|completed|finished|dates?|dated)\b[^.;]{0,80}${YEAR}`)],
};
const KIN = /\b(?:his|her|whose|their) (?:son|daughter|father|mother|brother|sister|grandson|grandfather|teacher|pupil|student|uncle|nephew|wife|husband|successor|predecessor|family|companions?)\b/i;

/** Whether the page can be read for this. */
export const readable = (name) => name in RULES || name in DATED;

/** The sentence of a card's passages that says what is asked, or null. `passages` in page order, `asks` predicate names, `date` a date field. */
export function evidence(passages, { asks = [], date = null, id = "", label: full = "" }, sentences) {
  const label = full.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
  const rules = [...(date ? [[date, DATED[date] ?? []]] : asks.map((p) => [p, RULES[p] ?? []]))];
  let best = null;
  for (const [i, p] of passages.entries()) {
    if (["qa", "quran", "view"].includes(p.k)) continue;
    for (const [n, s] of sentences(p.t).entries()) for (const [r, [name, list]] of rules.entries()) for (const x of list) {
      const m = s.match(x); if (!m) continue;
      // built, founded or written: the thing said to be so is the card itself, and not another building, town or book named just before
      if (/_by$/.test(name) && [...(s.slice(Math.max(0, m.index - 70), m.index) + m[0].replace(/\bby\b.*$/, "")).matchAll(/\[\[((?:building|work|object|polity|invention)\/[^|]+)\|/g)].some((l) => l[1] !== id)) continue;
      if (/^(?:born|died)/.test(name)) { const before = s.slice(0, m.index); if (KIN.test(before.slice(-60)) || re(String.raw`(?:in|at|on|near) (?:the )?(?:month of )?${MONTH}\b(?![^.;]*\b(?:in|at|near) ${SOMEWHERE})`).test(m[0])) continue; }
      // born and died: of the card itself, and not of someone named just before
      if (/^(?:born|died)/.test(name)) { const near = s.slice(0, m.index).replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, l, t) => (l === id ? "" : t)).trim(), last = near.match(/([A-Z][\w'’ʿʾ-]+)(?:,[^,]{0,40},)? ?(?:was|is|had|and|who|,)*$/)?.[1]; if (/^As for /.test(s) || (last && !/^(?:He|She|It|His|Her|They|The|This)$/.test(last) && !label.includes(last.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")))) continue; }
      const score = 3 - 0.12 * i - 0.2 * r - (n > 3 ? 0.3 : 0) - (KIN.test(plain(s)) ? 0.4 : 0) + (p.k === "summary" ? 0.3 : 0);
      if (!best || score > best.score) best = { i, n, score };
    }
  }
  return best;
}
