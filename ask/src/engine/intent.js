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
  [/\bwho (built|constructed|commissioned|ordered|erected|made|build|designed)|builder of|architect of|who had .* (built|made)\b/, ["built_by", "commissioned_by", "founded_by", "made_by"], (X, L) => `${X}: built, founded or commissioned by ${L}, as the record has it.`],
  [/\bwho (founded|established|started|created|found)|founder of\b/, ["founded_by", "built_by"], (X, L) => `${X} was founded by ${L}.`],
  [/\bwho (invented|discovered|improved)|inventor of\b/, ["invented_by", "improved_by"], (X, L) => `The museum's record of ${X} names: ${L}.`],
  [/\b(who (ruled|governed|reigned over)|rulers? of|(kings?|caliphs?|sultans?|emperors?) of)\b/, ["ruled_by", "under_rule_of"], (X, L, n) => `The museum records ${n > 1 ? `${n} rulers` : "this ruler"} of ${X}: ${L}.`],
  [/\bwho (succeeded|came after|followed|took over from)|successor (of|to)|(caliph|ruler|leader) after\b/, ["predecessor_of"], (X, L) => `${X} was succeeded by ${L}.`, /^(succeeded|after|followed|from|of|to)$/],
  [/\bwho (preceded|came before)|predecessor of|(caliph|ruler|leader) before\b/, ["successor_of"], (X, L) => `${X} succeeded ${L}.`, /^(preceded|before|of)$/],
  [/\bwho (fought|took part|participated|was (at|in|present)|were (at|in|present)|attended|led|commanded)|participants?|commanders? (of|at)\b/, ["had_participant"], (X, L, n) => `The museum records ${n} participants in ${X}, among them ${L}.`],
  [/\b(what|which) (battles?|expeditions?|events?).*(fight|fought|take part|participate|join)\b|\b(what|which) (battles?|expeditions?|events?) .*\bin$/, ["participated_in"], (X, L, n) => `The museum records ${X} in ${n} events, among them ${L}.`],
  [/\b(tribe|clan|which (people|group)|member of|belong)/, ["member_of"], (X, L) => `The museum's record places ${X} in ${L}.`],
  [/\b(members of|who belonged to)\b/, ["has_member"], (X, L, n) => `The museum records ${n} members of ${X}, among them ${L}.`],
  [/\bcapital( city)? of\b|\b(its|their|his) capital\b|\bcapital( city)?$/, ["had_capital"], (X, L) => `The capital of ${X}, as the museum records it: ${L}.`],
  [/\bwhere .*(buried|grave|tomb|burial)|(tomb|grave|burial place) of\b/, ["buried_in"], (X, L) => `${X} is recorded as buried in ${L}.`],
  [/\bwhere .*(born|birth)|\b(birthplace|birth place|place of birth)\b/, ["born_in"], (X, L) => `${X} was born in ${L}, as the museum records it.`],
  [/\bwhere .*(die|died|death|killed|pass(ed)? away)\b|\b(death place|place of death)\b/, ["died_in"], (X, L) => `${X} died in ${L}, as the museum records it.`],
  [/\bwhere .*(live|lived|home|settle)|home of\b/, ["lived_in"], (X, L) => `${X} is recorded as living in ${L}.`],
  [/\bwhere .*(happen|happened|take place|took place|fought|occur|occurred|battle)\b/, ["occurred_at"], (X, L) => `${X} took place at ${L}.`],
  [/\bwhere (is|was|are|were|can|could|might|would|do)\b|\b(which|what) (country|city|town|state)\b.*\b(in|located|situated)\b|\b(located|situated) (in|on)\b|\blocation( of)?\b/, ["located_in", "occurred_at"], (X, L) => `${X}: ${L}.`],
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
const NUMBERS = { 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 12: "twelve" };
/** Said in short, as people type into a search box: "Muhammad Abduh birthplace". */
const SHORT = [
  // the thing is described and its name is asked for: "What do Muslims call the meal before dawn?"
  [/^(?:what|wat) (?:do|did|would) (?:the )?(?:muslims?|you|people|we|they|arabs?|sunnis?) call (.+)$/i, "What is $1?"],
  [/^what(?:['’]?s| is| are| was| were) (?:the )?(?:(?:usual|common|official|proper|correct|other|islamic|arabic|muslim|traditional|short) )*(?:names?|words?|terms?) (?:for|of) (?!god\b|allah\b|.*(?:prophet|muhammad|sons?|daughters?|wives|wife|father|mother|children)\b)(.+?)(?: in (?:islam|arabic|english))?$/i, "What is $1?"],
  [/^what(?:['’]?s| is| are| was| were) (.+?) (?:called|named|known as)(?: in (?:islam|arabic|english|the qur['’]?an|egypt|turkish))?$/i, "What is $1?"],
  [/^(?:in )?(?:what|which) (?:[a-z]+ )?(?:city|town|place|village) (?:was|is) (?:the (?:[a-z]+ )?)?(.+?)(?:,.*?,?)? born(?: in)?(?: according to .*)?$/i, "Where was $1 born?"],
  [/^what (?:was|is) the (birth|death) ?place of (.+?)(?:,.*)?$/i, (_, k, x) => (k.toLowerCase() === "birth" ? `Where was ${x} born?` : `Where did ${x} die?`)],
  [/^(?:when|what year|which year|in what year) did .+? (?:conquer|recapture|retake|capture|take back) (mecca|makkah|constantinople)(?: .*)?$/i, "When was the conquest of $1?"],
  [/^(?:when|what year|which year|in what year) did (?:saladin|salahuddin|salah al-din) (?:conquer|recapture|retake|capture|take back|take|liberate) jerusalem(?: .*)?$/i, "When was the recapture of Jerusalem?"],
  [/^(?:who|which (?:[a-z]+ )?(?:sultan|ruler|leader|commander)) (?:conquered|captured|took) constantinople(?: .*)?$/i, "Who led the conquest of Constantinople?"],
  [/^(?:which|what) (?:direction|way) (?:do|does|should|must) (?:a |the )?muslims? (?:face|pray|turn)(?: .*)?$/i, "What is the direction of prayer?"],
  [/^(?:who is )?(?:what is )?(?:a |the )?person who (?:gives|makes|recites|does) the call to prayer.*$/i, "What is the muezzin?"], [/^who (?:gives|makes|recites|does) the call to prayer.*$/i, "What is the muezzin?"],
  [/^(?:when|what year|which year|in what year) (?:was|did) the (?:ottoman )?caliphate (?:was )?(?:abolished|abolition|end|ended)$/i, "When was the abolition of the caliphate?"],
  [/^(?:when|what year) (?:was|is) (.+?) (founded|built) (?:by|in) .+$/i, "When was $1 $2?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did|the birth)(.+?)['’]?s? (?:birthplace|birth place|place of birth)$/i, "Where was $1 born?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did|the death)(.+?)['’]?s? (?:death ?place|place of death)$/i, "Where did $1 die?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did|the birth)(.+?)['’]?s? (?:birth ?date|date of birth|birth ?year|year of birth)$/i, "When was $1 born?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did|the death)(.+?)['’]?s? (?:death date|date of death|death year|year of death)$/i, "When did $1 die?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did|the)(.+?)['’]?s? capital(?: city)?$/i, "What was the capital of $1?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did)(.+?)['’]?s? location$/i, "Where is $1?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did)(.+?)['’]?s? founder$/i, "Who founded $1?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did)(.+?)['’]?s? (?:author|writer)$/i, "Who wrote $1?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did)(.+?)['’]?s? (?:meaning|definition)(?: in islam| in arabic| in english)?$/i, "What does $1 mean?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did)(.+?) (?:vs\.?|versus) (.+)$/i, "What is the difference between $1 and $2?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did)(.+?)['’]?s? (?:(?:short |brief )?biography|bio|life story)$/i, "Who was $1?"],
  [/^(?!who|what|when|where|which|how|why|is|was|did)((?:the )?(?:battle|siege|conquest|treaty|fall|sack|capture) of .+?) (?:date|year)$/i, "When was $1?"],
  [/^where did (.+?) pass(?:ed)? away$/i, "Where did $1 die?"], [/^when did (.+?) pass(?:ed)? away$/i, "When did $1 die?"],
  [/^(?:what|which) (?:city|town|place|village) (?:was|is) (.+?) born(?: in)?$/i, "Where was $1 born?"],
  [/^(?:in )?(?:what|which) (?:city|town|place) did (.+?) die(?: in)?$/i, "Where did $1 die?"],
  [/^(?:what|which) year (?:was|is) (.+?) born(?: in)?$/i, "When was $1 born?"], [/^(?:what|which) year did (.+?) die(?: in)?$/i, "When did $1 die?"],
  [/^what (?:was|is) (.+?) (?:best |most |mainly |chiefly )?(?:known|famous|remembered|noted|celebrated) for$/i, "Who was $1?"],
  [/^who (?:is|was) the (?:author|writer|composer) of (.+)$/i, "Who wrote $1?"], [/^who composed (.+)$/i, "Who wrote $1?"],
  [/^where can (?:i|you|we) (?:find|see|visit) (.+)$/i, "Where is $1?"],
  [/^how (?:do|does|did) (.+?) and (.+?) differ$/i, "What is the difference between $1 and $2?"],
  [/^how (?:is|are) (.+?) different (?:from|to|than) (.+)$/i, "What is the difference between $1 and $2?"],
  [/^can you explain (.+)$/i, "What is $1?"], [/^(?:when|what year|which year) (?:did|was) constantinople (?:fall|fell|conquered|taken|captured)(?: to| by)?.*$/i, "When was the conquest of Constantinople?"],
  [/^who had (.+) (?:built|made|constructed|erected)$/i, "Who built $1?"],
  [/^what (?:was|is) (.+?)['’]s (?:capital(?: city)?|capital)$/i, "What was the capital of $1?"],
  [/^(?:which|what) city (?:was|is|served as) the capital (?:city )?of (.+)$/i, "What was the capital of $1?"],
];
const short = (s) => { const t = s.trim().replace(/[?!.\s]+$/, ""); for (const [re, to] of SHORT) if (re.test(t)) { const u = t.replace(re, to); return u === `${t}?` ? s : u; } return s; };
export const plainer = (question) => short(String(question).replace(/\b([a-z]{3,}[aiu]t)ul\b/gi, "$1 al"))
  .replace(/(?<![\d:.,-] ?)\b([2-9]|10|12) (?=(?:[a-z]+ )?(?:pillars?|articles?|schools?|imams?|caliphs?|sources|takbirs?|types?|kinds?|main|major|daily|companions|months|wives|sons|daughters|books)\b)/gi, (_, n) => `${NUMBERS[n]} `)
  // "the Prophet's son Ibrahim" is Ibrahim ibn Muhammad
  .replace(/\b(the Prophet(?: Muhammad)?|(?:Prophet )?(?!Who|What|When|Where|Which|Was|Is|Did)[A-Z][\w-]+(?: (?:ibn|bin|al|[A-Z])[\w-]*)*)['’]s (son|daughter) ([A-Z][\w-]+)/g, (_, x, kin, name) => `${name} ${kin === "son" ? "ibn" : "bint"} ${/^(the )?prophet/i.test(x) ? "Muhammad" : x}`)
  .replace(/^when (?:did|was) the (?:ottoman )?caliphate (?:end|ended|fall|collapse|abolished|come to an end)\b/i, "When was the abolition of the caliphate")
  .replace(/\bthe the\b/gi, "the")
  .replace(/\bcapitol (?=of\b|city\b)/gi, "capital ")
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
  return { s, type, define, relations, dates, won: /^who (?:won|was the winner)\b/.test(s), quran: /\b(quran|verse|verses|aya|sura|surah)\b/.test(s), ruling: RULING.test(s), crisis: CRISIS.test(s) };
}
const W = "when|(?:in |on )?(?:what|which) (?:year|date)", P = "where|in (?:what|which) (?:city|town|country|place)";
const FRONT = new RegExp(`^\\s*(${W}|${P}),? and (${W}|${P})\\b(.+)$`, "i"), BACK = new RegExp(`^\\s*(${W}|${P})\\b(.+?),? and (${W}|${P})\\s*\\??\\s*$`, "i"), isWhen = new RegExp(`^(?:${W})$`, "i");
/** "When and where did he die?", "Where was she born, and when?": the two questions it is made of, or null. */
export function twoAsked(question) {
  const f = FRONT.exec(question), b = f ? null : BACK.exec(question), m = f ? [f[1], f[2], f[3]] : b ? [b[1], b[3], `${b[2]}?`] : null;
  return m && isWhen.test(m[0]) !== isWhen.test(m[1]) ? [m[0] + m[2], m[1] + m[2]] : null;
}
/** Cues that a passage gives the kind of answer asked for. */
export const CUES = {
  why: /\b(because|since|reason|therefore|in order to|so that|purpose|wisdom|for this|thus|due to|explains?)\b/i,
  when: /\b(\d{3,4}|\d+ (AH|CE|BCE)|century|year)\b/,
  count: /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|forty|seventy|hundred|thousand|once|twice)\b/i,
  how: /\b(by|first|then|begins?|steps?|through|method|way)\b/i,
  where: /\b(in|at|near|between|north|south|east|west|city|located)\b/,
};
