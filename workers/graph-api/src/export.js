// A set of records and the relations among them, written out for a scholar's own tools: JSON-LD (linked data),
// GraphML (Gephi, yEd, Cytoscape), CSV (a spreadsheet) and BibTeX (the sources, for a bibliography). Every format
// carries the licence and the citations; none of them drops the source of a relation.
import { LICENSE, SITE, STATIC_API } from "./shape.js";

export const FORMATS = {
  "json-ld": { type: "application/ld+json; charset=utf-8", ext: "jsonld" },
  graphml: { type: "application/graphml+xml; charset=utf-8", ext: "graphml" },
  csv: { type: "text/csv; charset=utf-8", ext: "csv" },
  bibtex: { type: "application/x-bibtex; charset=utf-8", ext: "bib" },
};

/** schema.org type by class, the same choice the museum's pages make in their own JSON-LD (site/src/lib/entity.ts). */
export const SCHEMA_TYPE = {
  person: "Person", group: "Organization", polity: "Organization", event: "Event", period: "Event", journey: "Event",
  place: "Place", building: "Place", object: "VisualArtwork", media: "MediaObject", work: "CreativeWork", passage: "CreativeWork",
  concept: "DefinedTerm", language: "Language", practice: "DefinedTerm", exhibit: "CreativeWork", question: "Question",
  source: "CreativeWork", dataset: "Dataset", listing: "Organization",
};

/** The IRI of a record: its page in the asked language, which is the `@id` that page declares for itself; a wanted stub has no page. */
export const iri = (n, lang) => (n.stub ? `urn:islam-museum:${n.id}` : `${SITE}/${lang}/${n.id}/`);
const sourceIri = (id) => `${STATIC_API}/${id}.json`;
const langString = (value, language) => (value ? { "@value": value, "@language": language } : null);
const year = (y) => (Number.isInteger(y) ? String(y).padStart(4, "0") : undefined);

/** JSON-LD 1.1: one `@graph` holding the records, the relations (each a node of its own, so it keeps its sources) and the sources. */
export function jsonLd({ nodes, edges, citations, lang, from }, ctx) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const graph = [];
  for (const n of nodes) {
    const names = [langString(n.label_ar, "ar"), langString(n.label_en, "en"), n.label_lang && !["ar", "en"].includes(n.label_lang) ? langString(n.label, n.label_lang) : null].filter(Boolean);
    const out = {
      "@id": iri(n, lang), "@type": SCHEMA_TYPE[n.class] ?? "Thing",
      identifier: n.id, "im:class": n.class, ...(n.kind ? { "im:kind": n.kind } : {}),
      name: names, ...(n.summary ? { description: langString(n.summary, n.summary_lang ?? lang) } : {}),
      ...(n.class === "person" && n.dates?.birth_ce !== undefined ? { birthDate: year(n.dates.birth_ce) } : {}),
      ...(n.class === "person" && n.dates?.death_ce !== undefined ? { deathDate: year(n.dates.death_ce) } : {}),
      ...(n.dates?.century_ah ? { "im:centuryAH": n.dates.century_ah } : {}),
      ...(n.dates?.start_ah !== undefined ? { "im:startYearAH": n.dates.start_ah } : {}),
      ...(n.dates?.end_ah !== undefined ? { "im:endYearAH": n.dates.end_ah } : {}),
      ...(n.dates?.ah_derived ? { "im:hijriYearsDerived": true } : {}),
      ...(n.coordinates ? { geo: { "@type": "GeoCoordinates", latitude: n.coordinates[0], longitude: n.coordinates[1] } } : {}),
      ...(n.wikidata ? { sameAs: `https://www.wikidata.org/entity/${n.wikidata}` } : {}),
      ...(n.stub ? { "im:stub": true } : { url: iri(n, lang), "im:record": n.record }),
      ...(n.sources?.length ? { citation: n.sources.map((s) => ({ "@id": sourceIri(s) })) } : {}),
    };
    graph.push(out);
  }
  edges.forEach((e, i) => {
    const a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b) return;
    graph.push({
      "@id": `_:relation${i + 1}`, "@type": "im:Relation",
      "im:from": { "@id": iri(a, lang) }, "im:to": { "@id": iri(b, lang) }, "im:predicate": e.type,
      name: langString(e.label, lang),
      ...(e.role ? { "im:role": e.role } : {}), ...(e.note ? { "im:note": e.note } : {}),
      "im:hasOwnSource": e.verified === true,
      ...(e.sources?.length ? { citation: e.sources.map((s) => ({ "@id": sourceIri(s) })) } : {}),
    });
  });
  for (const s of Object.values(citations ?? {})) {
    graph.push({
      "@id": sourceIri(s.id), "@type": "CreativeWork", identifier: s.id, name: s.title ?? s.label,
      ...(s.author ? { author: s.author } : {}), ...(s.year ? { datePublished: String(s.year) } : {}), ...(s.publisher ? { publisher: s.publisher } : {}),
      ...(s.isbn ? { isbn: s.isbn } : {}), ...(s.url ? { url: s.url } : {}), ...(s.language ? { inLanguage: s.language } : {}),
    });
  }
  return JSON.stringify({
    "@context": {
      "@vocab": "https://schema.org/",
      im: `${SITE}/ns/graph#`,
      "im:from": { "@type": "@id" }, "im:to": { "@type": "@id" },
    },
    "@id": `${SITE}/ns/graph#export`,
    "@type": "Dataset",
    name: "islam.museum graph export",
    license: LICENSE.data_url,
    creator: { "@type": "Organization", name: "islam.museum", url: SITE },
    isBasedOn: "https://github.com/amado2k5/islam-museum",
    ...(ctx.rev.commit ? { version: ctx.rev.commit } : {}),
    ...(ctx.rev.synced_at ? { dateModified: ctx.rev.synced_at } : {}),
    "im:selection": from,
    usageInfo: LICENSE.note,
    "@graph": graph,
  }, null, 1);
}

const xml = (v) => String(v ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

/** GraphML, with the attributes a network tool can colour, size and filter by. */
export function graphml({ nodes, edges, lang }, ctx) {
  const nodeKeys = [["label", "string"], ["label_ar", "string"], ["label_en", "string"], ["class", "string"], ["kind", "string"], ["century_ah", "int"], ["start_ce", "int"], ["end_ce", "int"], ["url", "string"], ["sources", "string"]];
  const edgeKeys = [["type", "string"], ["label", "string"], ["role", "string"], ["verified", "boolean"], ["sources", "string"]];
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<!-- islam.museum graph export. Licence: ${LICENSE.data} (${LICENSE.data_url}). Source: https://github.com/amado2k5/islam-museum${ctx.rev.commit ? ` at ${xml(ctx.rev.commit)}` : ""}. ${xml(LICENSE.note)} -->`,
    '<graphml xmlns="http://graphml.graphdrawing.org/xmlns" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://graphml.graphdrawing.org/xmlns http://graphml.graphdrawing.org/xmlns/1.0/graphml.xsd">',
    ...nodeKeys.map(([k, t]) => `  <key id="n_${k}" for="node" attr.name="${k}" attr.type="${t}"/>`),
    ...edgeKeys.map(([k, t]) => `  <key id="e_${k}" for="edge" attr.name="${k}" attr.type="${t}"/>`),
    '  <graph id="islam-museum" edgedefault="directed">',
  ];
  const data = (prefix, k, v) => (v === undefined || v === null || v === "" ? "" : `<data key="${prefix}_${k}">${xml(v)}</data>`);
  for (const n of nodes) {
    const v = { label: n.label, label_ar: n.label_ar, label_en: n.label_en, class: n.class, kind: n.kind, century_ah: n.dates?.century_ah, start_ce: n.dates?.start_ce, end_ce: n.dates?.end_ce, url: n.url, sources: (n.sources ?? []).join(" ") };
    lines.push(`    <node id="${xml(n.id)}">${nodeKeys.map(([k]) => data("n", k, v[k])).join("")}</node>`);
  }
  const ids = new Set(nodes.map((n) => n.id));
  edges.forEach((e, i) => {
    if (!ids.has(e.from) || !ids.has(e.to)) return;
    const v = { type: e.type, label: e.label, role: e.role, verified: e.verified === true, sources: (e.sources ?? []).join(" ") };
    lines.push(`    <edge id="e${i + 1}" source="${xml(e.from)}" target="${xml(e.to)}">${edgeKeys.map(([k]) => data("e", k, v[k])).join("")}</edge>`);
  });
  lines.push("  </graph>", "</graphml>", "");
  void lang;
  return lines.join("\n");
}

/** RFC 4180 field. A value that a spreadsheet would run as a formula is written as text. */
const cell = (v) => {
  let s = v === undefined || v === null ? "" : Array.isArray(v) ? v.join(" ") : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const rows = (table) => table.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";

/** CSV: the relations with the names of both ends (the default), or the records (`part=nodes`). */
export function csv({ nodes, edges }, part = "edges") {
  if (part === "nodes") {
    return rows([
      ["id", "class", "kind", "label", "label_ar", "label_en", "century_ah", "start_ce", "end_ce", "start_ah", "end_ah", "latitude", "longitude", "url", "sources", "license"],
      ...nodes.map((n) => [n.id, n.class, n.kind, n.label, n.label_ar, n.label_en, n.dates?.century_ah, n.dates?.start_ce, n.dates?.end_ce, n.dates?.start_ah, n.dates?.end_ah, n.coordinates?.[0], n.coordinates?.[1], n.url, n.sources, LICENSE.data]),
    ]);
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return rows([
    ["from", "from_label", "relation", "relation_label", "to", "to_label", "role", "has_own_source", "sources", "license"],
    ...edges.map((e) => [e.from, byId.get(e.from)?.label, e.type, e.label, e.to, byId.get(e.to)?.label, e.role, e.verified === true, e.sources, LICENSE.data]),
  ]);
}

const tex = (v) => String(v ?? "").replace(/[\\{}]/g, "").replace(/([&%$#_])/g, "\\$1");

/** BibTeX: one entry per source the selection cites. */
export function bibtex({ citations }) {
  const out = [`% islam.museum graph export: the sources cited by the selected records and relations.`, `% Each entry's note gives the museum's own record of the source.`, ""];
  for (const s of Object.values(citations ?? {})) {
    const key = s.id.replace(/^source\//, "").replace(/[^A-Za-z0-9-]/g, "");
    const kind = s.isbn || /book|monograph/i.test(String(s.type)) ? "book" : /article/i.test(String(s.type)) ? "article" : "misc";
    const fields = [
      ["title", s.title ?? s.label], ["author", s.author ? s.author.split("; ").join(" and ") : null], ["year", s.year], ["publisher", s.publisher],
      ["edition", s.edition], ["isbn", s.isbn], ["doi", s.doi], ["url", s.url], ["language", s.language], ["note", `islam.museum ${s.id}; ${s.record}`],
    ].filter(([, v]) => v !== null && v !== undefined && v !== "");
    out.push(`@${kind}{${key},`, ...fields.map(([k, v]) => `  ${k} = {${tex(v)}},`), "}", "");
  }
  return out.join("\n");
}

export function render(format, data, ctx, part) {
  if (format === "json-ld") return jsonLd(data, ctx);
  if (format === "graphml") return graphml(data, ctx);
  if (format === "csv") return csv(data, part);
  return bibtex(data);
}
