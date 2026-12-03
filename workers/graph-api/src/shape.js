// Shaping what the database returns into what the API answers: nodes with their page and record addresses, edges
// named in the reader's language, the citations every fact rests on, the century histogram, and the ordered steps of
// a path. Pure functions.

export const SITE = "https://islam.museum";
export const STATIC_API = "https://api.islam.museum/api/v1";

/** Licence of everything the graph API returns: facts and the summaries kept beside them in data/ are CC0. */
export const LICENSE = {
  data: "CC0-1.0",
  data_url: "https://creativecommons.org/publicdomain/zero/1.0/",
  prose: "CC-BY-SA-4.0",
  prose_url: "https://creativecommons.org/licenses/by-sa/4.0/",
  note: "Facts, relations and record summaries are CC0. The articles on the linked museum pages are CC BY-SA 4.0: attribute as “islam.museum contributors, <page URL>”.",
};

const drop = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && !v.length)));

/** A node as the API returns it. Nulls are left out; `url` is the record's page in the asked language. */
export function shapeNode(n, lang, extra = {}) {
  if (!n) return null;
  const dates = drop({
    start_ce: n.start_year_ce, end_ce: n.end_year_ce, start_ah: n.start_year_ah, end_ah: n.end_year_ah,
    birth_ce: n.birth_year_ce, death_ce: n.death_year_ce, birth_ah: n.birth_year_ah, death_ah: n.death_year_ah,
    century_ah: n.century_ah, ah_derived: n.ah_derived,
  });
  return drop({
    id: n.id, class: n.class, kind: n.kind,
    label: n.label, label_lang: n.label_lang, label_ar: n.label_ar, label_en: n.label_en,
    summary: n.summary, summary_lang: n.summary_lang,
    dates: Object.keys(dates).length ? dates : null,
    coordinates: typeof n.lat === "number" && typeof n.lon === "number" ? [n.lat, n.lon] : null,
    gender: n.gender, traditions: n.traditions, madhhab: n.madhhab, occupations: n.occupations,
    regions: n.regions, periods: n.periods,
    stub: n.stub ? true : null, review: n.review, importance: n.importance, wikidata: n.wikidata, degree: n.degree,
    sources: n.sources,
    url: n.stub ? null : `${SITE}/${lang}/${n.id}/`,
    record: n.stub ? null : `${STATIC_API}/${n.id}.json`,
    ...extra,
  });
}

/** The name of a predicate in a language, falling back to English, then Arabic, then the predicate's own name. */
export function predicateLabel(vocab, type, lang, inverse = false) {
  const p = vocab.predicates[type];
  const block = (inverse ? p?.inverse_label : p?.label) ?? {};
  return block[lang] ?? block.en ?? block.ar ?? (inverse ? p?.inverse ?? type : type);
}

export function shapeEdge(e, vocab, lang) {
  return drop({
    from: e.from, to: e.to, type: e.type,
    label: predicateLabel(vocab, e.type, lang), inverse: vocab.predicates[e.type]?.inverse, inverse_label: predicateLabel(vocab, e.type, lang, true),
    role: e.role, note: e.note, via: e.via, confidence: e.confidence,
    verified: e.verified === true, derived: e.derived ? true : null,
    start_ce: e.start_year_ce, end_ce: e.end_year_ce,
    sources: e.sources,
  });
}

/** One edge per (from, type, to, role, note): parallel paths in a result repeat edges. Sorted, so an answer is stable. */
export function uniqueEdges(edges) {
  const seen = new Map();
  for (const e of edges) { const k = `${e.from}|${e.type}|${e.to}|${e.role ?? ""}|${e.note ?? ""}|${e.start_year_ce ?? ""}`; if (!seen.has(k)) seen.set(k, e); }
  return [...seen.values()].sort((a, b) => a.from.localeCompare(b.from) || a.type.localeCompare(b.type) || a.to.localeCompare(b.to));
}

/** `{cite:slug p. 28}` markers the summaries carry (the site turns them into footnotes): the source ids they name. */
export function citedIn(text) {
  const out = [];
  for (const m of String(text ?? "").matchAll(/\{cite:([a-z0-9][a-z0-9-]*)/g)) out.push(`source/${m[1]}`);
  return out;
}

/** Every source id an answer rests on: the relations' own sources first (they are the specific ones), then the records'. */
export function sourceIds(nodes, edges, limit = 400) {
  const out = new Set();
  for (const e of edges) for (const s of e.sources ?? []) out.add(s);
  for (const n of nodes) { for (const s of n.sources ?? []) out.add(s); for (const s of citedIn(n.summary)) out.add(s); }
  return [...out].slice(0, limit);
}

/** A source as a citation, with a one-line reference a person can read. */
export function shapeSource(s) {
  const year = s.issued_year ?? null;
  const parts = [s.author, year ? `(${year})` : null, s.title ?? s.label, s.edition ? `${s.edition} ed.` : null, s.publisher].filter(Boolean);
  return drop({
    id: s.id, label: s.label, title: s.title, author: s.author, year, publisher: s.publisher, edition: s.edition, language: s.language,
    type: s.source_type, kind: s.kind, isbn: s.isbn, doi: s.doi, url: s.url, reliability_note: s.reliability_note,
    reference: parts.join(". ").replace(/\.\./g, "."),
    record: `${STATIC_API}/${s.id}.json`,
  });
}

/** How many of the records fall in each Hijri century, for the timeline brush. Records without a century are counted apart. */
export function histogram(nodes) {
  const by = new Map();
  let undated = 0;
  for (const n of nodes) { const c = n.dates?.century_ah; if (Number.isInteger(c)) by.set(c, (by.get(c) ?? 0) + 1); else undated += 1; }
  const buckets = [...by.entries()].sort(([a], [b]) => a - b).map(([century_ah, count]) => ({ century_ah, from_ah: (century_ah - 1) * 100 + 1, to_ah: century_ah * 100, count }));
  return { buckets, undated };
}

/**
 * A path as ordered steps, read from its first record to its last. An edge is stored once, in the direction it is
 * written in git; a step that walks it backwards is named by the predicate's inverse ("teacher of" for student_of).
 */
export function steps(nodeIds, edges, vocab, lang) {
  const out = [];
  for (let i = 0; i < nodeIds.length - 1; i += 1) {
    const a = nodeIds[i], b = nodeIds[i + 1];
    const e = edges.find((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a));
    if (!e) continue;
    const forward = e.from === a;
    const p = vocab.predicates[e.type];
    out.push(drop({
      step: i + 1, from: a, to: b,
      relation: forward ? e.type : p?.inverse ?? e.type, stored_as: e.type, direction: forward ? "forward" : "inverse",
      label: predicateLabel(vocab, e.type, lang, !forward),
      role: e.role, note: e.note, verified: e.verified === true, sources: e.sources,
    }));
  }
  return out;
}

/** A query's parameters as one opaque token, so an export can ask for "the graph that request returned". */
export function queryHash(endpoint, query) {
  const json = JSON.stringify({ e: endpoint, q: Object.fromEntries(Object.entries(query).filter(([, v]) => v !== null && v !== undefined).sort(([a], [b]) => a.localeCompare(b))) });
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function readQueryHash(token) {
  try {
    const b64 = String(token).replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(decodeURIComponent(escape(atob(b64))));
    if (parsed && typeof parsed.e === "string" && parsed.q && typeof parsed.q === "object") return { endpoint: parsed.e, query: parsed.q };
  } catch { /* not a token of ours */ }
  return null;
}
