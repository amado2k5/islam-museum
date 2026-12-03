// The export formats, from a fixed selection.
import { test } from "node:test";
import assert from "node:assert/strict";
import { bibtex, csv, graphml, jsonLd } from "../src/export.js";

const data = {
  lang: "en", from: { slugs: ["person/a", "person/b"] },
  nodes: [
    { id: "person/a", class: "person", label: "Al-Shafi'i", label_lang: "en", label_ar: "الشافعي", label_en: "Al-Shafi'i", summary: "Jurist <of> \"Quraysh\" & Gaza", summary_lang: "en", dates: { birth_ce: 767, death_ce: 820, century_ah: 3, start_ah: 150, end_ah: 204, ah_derived: true }, coordinates: [31.5, 34.46], wikidata: "Q9333", url: "https://islam.museum/en/person/a/", record: "https://api.islam.museum/api/v1/person/a.json", sources: ["source/s1"] },
    { id: "person/b", class: "person", label: "=SUM(A1)", label_lang: "en", label_en: "=SUM(A1)", stub: true },
  ],
  edges: [{ from: "person/b", to: "person/a", type: "student_of", label: "Studied under", role: "companion, \"close\"", verified: true, sources: ["source/s1"] }],
  citations: { "source/s1": { id: "source/s1", label: "Tabaqat", title: "Tabaqat al-Fuqaha {vol. 1}", author: "Abu Ishaq al-Shirazi; Ihsan Abbas", year: 1981, publisher: "Dar al-Ra'id & Co", isbn: "978-0", record: "https://api.islam.museum/api/v1/source/s1.json" } },
};
const ctx = { rev: { commit: "abc123", synced_at: "2026-12-03T12:00:00Z" } };

test("JSON-LD: one @graph with the records, each relation with its citation, and the sources", () => {
  const doc = JSON.parse(jsonLd(data, ctx));
  assert.equal(doc["@context"]["@vocab"], "https://schema.org/");
  assert.equal(doc.license, "https://creativecommons.org/publicdomain/zero/1.0/");
  assert.equal(doc.version, "abc123");
  const g = doc["@graph"];
  const a = g.find((x) => x.identifier === "person/a");
  assert.equal(a["@id"], "https://islam.museum/en/person/a/");
  assert.equal(a["@type"], "Person");
  assert.deepEqual(a.name, [{ "@value": "الشافعي", "@language": "ar" }, { "@value": "Al-Shafi'i", "@language": "en" }]);
  assert.equal(a.birthDate, "0767");
  assert.equal(a["im:hijriYearsDerived"], true);
  assert.equal(a.sameAs, "https://www.wikidata.org/entity/Q9333");
  assert.equal(g.find((x) => x.identifier === "person/b")["@id"], "urn:islam-museum:person/b", "a wanted stub has no page to be its IRI");
  const rel = g.find((x) => x["@type"] === "im:Relation");
  assert.deepEqual([rel["im:from"]["@id"], rel["im:predicate"], rel["im:to"]["@id"]], ["urn:islam-museum:person/b", "student_of", "https://islam.museum/en/person/a/"]);
  assert.deepEqual(rel.citation, [{ "@id": "https://api.islam.museum/api/v1/source/s1.json" }]);
  assert.ok(g.some((x) => x["@type"] === "CreativeWork" && x.isbn === "978-0"));
  // every @id an edge or a citation points at is defined in the same document
  const ids = new Set(g.map((x) => x["@id"]));
  for (const x of g) for (const c of [x["im:from"], x["im:to"], ...(x.citation ?? [])].filter(Boolean)) assert.ok(ids.has(c["@id"]), c["@id"]);
});

test("GraphML is well formed and escapes what XML reserves", () => {
  const xml = graphml(data, ctx);
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<graph id="islam-museum" edgedefault="directed">/);
  assert.equal((xml.match(/<node /g) ?? []).length, 2);
  assert.match(xml, /<edge id="e1" source="person\/b" target="person\/a">/);
  assert.ok(xml.includes("companion, &quot;close&quot;"));
  assert.ok(!/&(?!lt;|gt;|amp;|quot;|apos;)/.test(xml), "no bare ampersand");
  for (const m of xml.matchAll(/<data key="[a-z_]+">([\s\S]*?)<\/data>/g)) assert.ok(!/[<>"]/.test(m[1]), m[1]);
  assert.match(xml, /CC0-1\.0/);
  // tags balance
  const open = (xml.match(/<(node|edge|graph|graphml|data)\b/g) ?? []).length, close = (xml.match(/<\/(node|edge|graph|graphml|data)>/g) ?? []).length;
  assert.equal(open, close);
});

test("CSV quotes what needs quoting and never hands a spreadsheet a formula", () => {
  const edges = csv(data).split("\r\n");
  assert.equal(edges[0], "from,from_label,relation,relation_label,to,to_label,role,has_own_source,sources,license");
  assert.equal(edges[1], "person/b,'=SUM(A1),student_of,Studied under,person/a,Al-Shafi'i,\"companion, \"\"close\"\"\",true,source/s1,CC0-1.0");
  const nodes = csv(data, "nodes").split("\r\n");
  assert.equal(nodes.length, 4);
  assert.match(nodes[2], /^person\/b,person,,'=SUM\(A1\)/);
});

test("BibTeX lists each cited source once, with braces and specials made safe", () => {
  const bib = bibtex(data);
  assert.match(bib, /@book\{s1,/);
  assert.match(bib, /title = \{Tabaqat al-Fuqaha vol\. 1\},/);
  assert.match(bib, /author = \{Abu Ishaq al-Shirazi and Ihsan Abbas\},/);
  assert.match(bib, /publisher = \{Dar al-Ra'id \\& Co\},/);
  assert.match(bib, /note = \{islam\.museum source\/s1; /);
  assert.equal((bib.match(/^@/gm) ?? []).length, 1);
});
