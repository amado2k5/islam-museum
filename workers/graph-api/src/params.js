// Reading a request's parameters. Everything a visitor sends is checked here against a closed form (an id, a
// language code, a whole number in a range, a name from the vocabulary) before any of it reaches a statement, and it
// only ever reaches one as a parameter value. A parameter that fails its check is a 400 that says which and why.

export const LANGS = ["ar", "en", "ur", "tr", "id", "fr", "es"];
export const RTL = ["ar", "ur"];

export class BadRequest extends Error {
  constructor(message, param) { super(message); this.status = 400; this.param = param; }
}
export class NotFound extends Error {
  constructor(message) { super(message); this.status = 404; }
}

const ID = /^[a-z]+\/[a-z0-9][a-z0-9-]{0,199}$/;
const SLUG = /^[a-z0-9][a-z0-9-]{0,199}$/;

/** A record id, `class/slug`. `defaultClass` lets an endpoint take a bare slug (the lexicon bridge: a concept). */
export function entityId(value, param, defaultClass) {
  const v = String(value ?? "").trim().toLowerCase();
  if (!v) throw new BadRequest(`"${param}" is required: a record id such as person/al-shafii.`, param);
  if (ID.test(v)) return v;
  if (defaultClass && SLUG.test(v)) return `${defaultClass}/${v}`;
  throw new BadRequest(`"${param}" must be a record id of the form class/slug (for example person/al-shafii).`, param);
}

export function lang(value) {
  const v = String(value ?? "ar").trim().toLowerCase();
  if (!LANGS.includes(v)) throw new BadRequest(`"lang" must be one of ${LANGS.join(", ")}.`, "lang");
  return v;
}

/** A whole number within [min, max]; `fallback` when absent. */
export function int(value, param, min, max, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  const s = String(value).trim();
  if (!/^-?\d{1,6}$/.test(s)) throw new BadRequest(`"${param}" must be a whole number from ${min} to ${max}.`, param);
  const n = Number(s);
  if (n < min || n > max) throw new BadRequest(`"${param}" must be from ${min} to ${max}.`, param);
  return n;
}

export function bool(value, param, fallback = false) {
  if (value === undefined || value === null || value === "") return fallback;
  const v = String(value).trim().toLowerCase();
  if (["true", "1", "yes"].includes(v)) return true;
  if (["false", "0", "no"].includes(v)) return false;
  throw new BadRequest(`"${param}" must be true or false.`, param);
}

export function oneOf(value, param, allowed, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  const v = String(value).trim().toLowerCase();
  if (!allowed.includes(v)) throw new BadRequest(`"${param}" must be one of ${allowed.join(", ")}.`, param);
  return v;
}

/** A comma-separated list (or an array, from an MCP call) of short names. */
export function list(value, param, max = 60) {
  if (value === undefined || value === null || value === "") return [];
  const items = (Array.isArray(value) ? value : String(value).split(",")).map((s) => String(s).trim()).filter(Boolean);
  if (items.length > max) throw new BadRequest(`"${param}" takes at most ${max} values.`, param);
  return items;
}

/**
 * Relation filters a caller may name beside the predicates themselves: the five toggles of the workbench, and the
 * relationship names of the original specification, each standing for the registered predicates that carry it.
 * (The graph in git has one vocabulary, schema/predicates.yaml; these are doors into it, not a second one.)
 */
export const RELATION_GROUPS = {
  teacher_student: ["student_of"],
  authored_commented: ["authored", "commentary_on", "translation_of", "issued", "delivered", "composed"],
  refuted_debated: ["critic_of", "debated_with", "responded_to", "opposed", "condemned"],
  influence: ["influenced", "relies_on", "agrees_with"],
  cited_in: ["mentions", "about", "relies_on", "wrote_about", "basis_for", "rules_on"],
  located_in: ["born_in", "died_in", "buried_in", "lived_in", "traveled_to", "located_in", "occurred_at", "made_in"],
  family: ["child_of", "spouse_of", "sibling_of"],
  affiliation: ["member_of", "founder_of", "split_from", "merged_into"],
  studied_under: ["student_of"], taught: ["student_of"], commented_on: ["commentary_on"], refuted: ["critic_of", "responded_to", "debated_with"],
  affiliated_with: ["member_of"], defined_in: ["about", "mentions"], studied_in: ["traveled_to", "lived_in"],
};

/** The predicates a chain of learning runs along: who taught whom, who wrote, commented on, answered or relied on what. */
export const SCHOLARLY = [
  "student_of", "influenced", "authored", "commentary_on", "translation_of", "debated_with", "critic_of", "responded_to",
  "relies_on", "agrees_with", "revised_by", "codified_in", "corresponded_with",
];

/** The predicates the lexicon bridge follows from a term to the texts, schools and scholars that use or dispute it. */
export const LEXICON = [
  "mentions", "about", "rules_on", "regulates", "basis_for", "exemplifies", "part_of", "related_to", "critic_of", "wrote_about",
  "influenced", "authored", "commentary_on", "relies_on", "responded_to", "member_of", "debated_with",
];

/**
 * Relation names from a request, as relationship types the database knows. Each name is a predicate (forward or
 * inverse name), a group above, or the capitals form of either; anything else is refused by name.
 * @param {string[]} names
 * @param {{predicates: Record<string, {inverse?: string}>}} vocab
 * @returns {string[] | null} null when no filter was asked for
 */
export function relationTypes(names, vocab, param = "relTypes") {
  if (!names.length) return null;
  const byInverse = Object.fromEntries(Object.entries(vocab.predicates).map(([k, v]) => [v.inverse, k]));
  const out = new Set();
  for (const raw of names) {
    const name = raw.toLowerCase().replace(/-/g, "_");
    if (vocab.predicates[name]) out.add(name);
    else if (byInverse[name]) out.add(byInverse[name]);
    else if (RELATION_GROUPS[name]) for (const p of RELATION_GROUPS[name]) { if (vocab.predicates[p]) out.add(p); }
    else throw new BadRequest(`"${param}": "${raw}" is not a relation the graph has. Use a predicate of schema/predicates.yaml (student_of, authored, …) or a group (${Object.keys(RELATION_GROUPS).slice(0, 8).join(", ")}).`, param);
  }
  return [...out].map((p) => p.toUpperCase());
}

/** Class names from a request, checked against the classes the graph has. */
export function classes(names, vocab, param = "nodeTypes") {
  if (!names.length) return null;
  const alias = { scholar: "person", scholars: "person", text: "work", texts: "work", sect: "group", sects: "group", era: "period", fatwa: "work", places: "place" };
  const out = new Set();
  for (const raw of names) {
    const name = alias[raw.toLowerCase()] ?? raw.toLowerCase();
    if (!vocab.classes[name]) throw new BadRequest(`"${param}": "${raw}" is not a class of the graph (${Object.keys(vocab.classes).join(", ")}).`, param);
    out.add(name);
  }
  return [...out];
}

/**
 * Free text for the name index: letters, digits and spaces of any script, in lower case. Everything the index reads
 * as syntax is dropped, and a word that would be an operator in capitals (AND, OR, NOT) is only a word in lower case.
 */
export function searchText(value, param) {
  const v = String(value ?? "").normalize("NFC").replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80).toLowerCase();
  if (!v) throw new BadRequest(`"${param}" needs at least one letter.`, param);
  return v;
}
