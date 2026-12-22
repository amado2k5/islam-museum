// What a question asks for, read from its own words: a date, a place, a person, a reason, a definition, a comparison.
// The relation rules name predicates of the museum's graph (schema/predicates.yaml), so "Who taught al-Shafi'i?" is
// answered from the record's own relations and not from a guess.
import { normalize } from "./text.js";

/** [pattern, what the answer needs, sentence for the found list]. `X` is the subject's name, `L` the list, `n` the count. */
const RELATIONS = [
  [/\b(who (were|was|are|is) .*(teachers?|instructors?)|who (taught|teached)|teachers? of|studied (with|under)|(study|studied) (with|under) whom)\b/, ["student_of"], (X, L, n) => `The museum records ${n > 1 ? "these teachers" : "this teacher"} of ${X}: ${L}.`],
  [/\b(students?|pupils?|disciples?) (of|did)|who (were|was|are) .*(students?|pupils?)|who studied (with|under)|who did .* teach\b/, ["teacher_of"], (X, L, n) => `The museum records ${n > 1 ? "these students" : "this student"} of ${X}: ${L}.`],
  [/\b(wife|wives|husbands?|spouses?|married|marry|marriages?)\b/, ["spouse_of"], (X, L, n) => `The museum records ${n > 1 ? "these marriages" : "this marriage"} of ${X}: ${L}.`],
  [/\b(children|sons?|daughters?|child|kids|offspring)\b(?! of (?!.*\bwho\b.*\bparents?\b))|^((who|what) (is|are|was|were)|name|list|tell me|how many)( all)?( the)?( recorded| known)? (children|sons?|daughters?|child|kids|offspring) of\b/, ["parent_of"], (X, L, n) => `The museum records ${n > 1 ? "these children" : "this child"} of ${X}: ${L}.`],
  [/\b(parents?|father|mother|dad|mum|mom)\b/, ["child_of"], (X, L, n) => `The museum records as ${n > 1 ? "parents" : "a parent"} of ${X}: ${L}.`],
  [/\b(brothers?|sisters?|siblings?)\b/, ["sibling_of"], (X, L, n) => `The museum records ${n > 1 ? "these siblings" : "this sibling"} of ${X}: ${L}.`],
  [/\bwho (wrote|authored|composed|compiled|is the author|was the author|collected|write)|author of|written by whom|compiler of\b/, ["authored_by", "written_by", "composed_by"], (X, L) => `${X} is by ${L}.`],
  [/\b((what|which) (books?|works?|poems?)\b.*|what (did|has|have|had) .*)\b(write|wrote|written|author|authored|compose|composed)\b|\b(books?|works?|writings) (by|of|did)\b/, ["authored", "composed"], (X, L, n) => `The museum records ${n > 1 ? `${n} works` : "this work"} by ${X}: ${L}.`],
  [/\bwho (built|constructed|commissioned|ordered|erected|made|build|designed)|builder of|architect of\b/, ["built_by", "commissioned_by", "founded_by", "made_by"], (X, L) => `${X}: built, founded or commissioned by ${L}, as the record has it.`],
  [/\bwho (founded|established|started|created|found)|founder of\b/, ["founded_by", "built_by"], (X, L) => `${X} was founded by ${L}.`],
  [/\bwho (invented|discovered|improved)|inventor of\b/, ["invented_by", "improved_by"], (X, L) => `The museum's record of ${X} names: ${L}.`],
  [/\b(who (ruled|governed|reigned over)|rulers? of|(kings?|caliphs?|sultans?|emperors?) of)\b/, ["ruled_by", "under_rule_of"], (X, L, n) => `The museum records ${n > 1 ? `${n} rulers` : "this ruler"} of ${X}: ${L}.`],
  [/\bwho (succeeded|came after|followed|took over from)|successor (of|to)|(caliph|ruler|leader) after\b/, ["predecessor_of"], (X, L) => `${X} was succeeded by ${L}.`, /^(succeeded|after|followed|from|of|to)$/],
  [/\bwho (preceded|came before)|predecessor of|(caliph|ruler|leader) before\b/, ["successor_of"], (X, L) => `${X} succeeded ${L}.`, /^(preceded|before|of)$/],
  [/\bwho (fought|took part|participated|was (at|in|present)|were (at|in|present)|attended|led|commanded)|participants?|commanders? (of|at)\b/, ["had_participant"], (X, L, n) => `The museum records ${n} participants in ${X}, among them ${L}.`],
  [/\b(what|which) (battles?|expeditions?|events?).*(fight|fought|take part|participate|join)\b|\b(what|which) (battles?|expeditions?|events?) .*\bin$/, ["participated_in"], (X, L, n) => `The museum records ${X} in ${n} events, among them ${L}.`],
  [/\b(tribe|clan|which (people|group)|member of|belong)/, ["member_of"], (X, L) => `The museum's record places ${X} in ${L}.`],
  [/\b(members of|who belonged to)\b/, ["has_member"], (X, L, n) => `The museum records ${n} members of ${X}, among them ${L}.`],
  [/\bcapital of\b/, ["had_capital"], (X, L) => `The capital of ${X}, as the museum records it: ${L}.`],
  [/\bwhere .*(buried|grave|tomb|burial)|(tomb|grave|burial place) of\b/, ["buried_in"], (X, L) => `${X} is recorded as buried in ${L}.`],
  [/\bwhere .*(born|birth)|birthplace of\b/, ["born_in"], (X, L) => `${X} was born in ${L}, as the museum records it.`],
  [/\bwhere .*(die|died|death|killed)\b/, ["died_in"], (X, L) => `${X} died in ${L}, as the museum records it.`],
  [/\bwhere .*(live|lived|home|settle)|home of\b/, ["lived_in"], (X, L) => `${X} is recorded as living in ${L}.`],
  [/\bwhere .*(happen|happened|take place|took place|fought|occur|occurred|battle)\b/, ["occurred_at"], (X, L) => `${X} took place at ${L}.`],
  [/\bwhere (is|was|are|were|can|could|might|would|do)\b|\b(which|what) (country|city|town|state)\b.*\b(in|located|situated)\b|\b(located|situated) (in|on)\b/, ["located_in", "occurred_at"], (X, L) => `${X}: ${L}.`],
];
const DATES = [
  [/\b(?:when|what year|which year|what date|what century) .*\b(born|birth)|birth (date|year)|year .* born\b/, "born", (X, d) => `${X} was born ${on(d)}.`],
  [/\b(?:when|what year|which year|what date|what century) .*\b(die|died|death|killed|martyred|pass away|passed away|assassinated)|death (date|year)|year .* (die|died)\b/, "died", (X, d) => `${X} died ${on(d)}.`],
  [/\b(?:when|what year|which year|what date|what century) .*\b(end|ended|fall|fell|collapsed?|dissolved|abolished|come to an end)\b/, "end", (X, d) => `${X} ended ${on(d)}.`],
  [/\b(?:when|what year|which year|what date|what century) .*\b(built|constructed|build|completed|finished|erected)\b/, "built", (X, d) => `${X}: the museum dates its building ${on(d).replace(/^(in|on) /, "to ")}.`],
  [/\b(?:when|what year|which year|what date|what century) .*\b(written|composed|compiled|wrote)\b/, "composed", (X, d) => `${X}: the museum dates it ${on(d).replace(/^(in|on) /, "to ")}.`],
  [/\b(when|what year|which year|what date|in what year)\b/, "start", (X, d) => `${X}: ${d}.`],
];
const on = (d) => (/^(about|between|after|before)/.test(d) ? (/^about/.test(d) ? `in ${d}` : d) : /^\d{1,2} [A-Z]/.test(d) ? `on ${d}` : `in ${d}`);

const RULING = /\b(haram|halal|makruh|permissible|permitted|allowed|forbidden|sinful|a sin|lawful|unlawful|fatwa|can i|may i|should i|must i|do i have to|am i|is it ok|is it okay|is it wrong)\b/;
const CRISIS = /\b(kill(ing)? myself|suicid\w*|end my life|want to die|hurt(ing)? myself|self harm)\b/;

/** The same question without words that ask for nothing: "is generally regarded as the" is "is the". */
export const plainer = (question) => String(question).replace(/\bcapitol (?=of\b|city\b)/gi, "capital ")
  .replace(/\b(is|was|are|were) (?:(?:generally|widely|commonly|often|usually|also|traditionally|best) )?(?:recogni[sz]ed|regarded|considered|known|seen)(?: to be| as)(?= )/gi, "$1");
export function readQuestion(question) {
  const s = normalize(question);
  const type = /\b(difference|differences|differ|compare|comparison|versus|vs)\b/.test(s) ? "compare"
    : /^(who|whom|whose)\b/.test(s) ? "who" : /^(when|what year|which year|in what year)\b/.test(s) ? "when" : /^where\b/.test(s) ? "where"
    : /^why\b|\breasons? (for|why)\b/.test(s) ? "why" : /^how (many|much|long|old|often)\b/.test(s) ? "count" : /^how\b/.test(s) ? "how"
    : /^(what|define|explain|describe|tell)\b/.test(s) ? "what" : /^(is|are|was|were|did|do|does|can|may|should|must|has|have|will)\b/.test(s) ? "yesno" : "topic";
  const words = s.split(" ");
  // "Who was X", "What is X", or a bare name: the visitor wants the card itself
  const define = (/^(who|what) (is|are|was|were)\b/.test(s) || /^(tell me about|define|describe|explain|what does .* mean)/.test(s) || (type === "topic" && words.length <= 5)) && type !== "compare";
  const relations = [], dates = [];
  if (type !== "why" && type !== "compare" && type !== "yesno") {
    for (const [re, preds, say, after] of RELATIONS) if (re.test(s)) relations.push({ preds, say, after });
    if (/^when\b|\b(know|tell me|remember|exactly|and) when\b|\b(what|which) (year|date)\b|\b(birth|death) (date|year)\b/.test(s)) for (const [re, field, say] of DATES) if (re.test(s)) dates.push({ field, say });
  }
  return { s, type, define, relations, dates, quran: /\b(quran|verse|verses|aya|sura|surah)\b/.test(s), ruling: RULING.test(s), crisis: CRISIS.test(s) };
}
/** Cues that a passage gives the kind of answer asked for. */
export const CUES = {
  why: /\b(because|since|reason|therefore|in order to|so that|purpose|wisdom|for this|thus|due to|explains?)\b/i,
  when: /\b(\d{3,4}|\d+ (AH|CE|BCE)|century|year)\b/,
  count: /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|forty|seventy|hundred|thousand|once|twice)\b/i,
  how: /\b(by|first|then|begins?|steps?|through|method|way)\b/i,
  where: /\b(in|at|near|between|north|south|east|west|city|located)\b/,
};
