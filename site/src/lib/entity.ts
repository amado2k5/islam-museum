import { readFileSync } from "node:fs";
import { repoPath } from "./paths";
import { parse } from "yaml";
import { byId, edgesFrom, href, labelOf, summaryOf, stripNeedsSource, SITE } from "./graph";
import type { Node } from "../../../scripts/build-graph";
import { fmt, type Lang, ui } from "./i18n";
import { a11yLd } from "./a11y";

const predicates: Record<string, any> = parse(readFileSync(repoPath("schema", "predicates.yaml"), "utf8"));
const idPatterns: Record<string, { url: string }> = parse(readFileSync(repoPath("schema", "external-id-patterns.yaml"), "utf8"));
const traditions: any[] = parse(readFileSync(repoPath("schema", "enums", "traditions.yaml"), "utf8"));
const regions: any[] = parse(readFileSync(repoPath("schema", "enums", "regions.yaml"), "utf8"));

export const traditionLabel = (id: string, lang: Lang) => (lang === "fr" || lang === "es" || lang === "tr" || lang === "id" ? (traditions.find((t) => t.id === id)?.label as Record<string, string> | undefined)?.[lang] ?? traditions.find((t) => t.id === id)?.label.en : traditions.find((t) => t.id === id)?.label[lang]) ?? id;
export const regionLabel = (id: string, lang: Lang) => { const l = regions.find((r) => r.id === id)?.label; return l?.[lang] ?? l?.en ?? l?.ar ?? id; };
export const externalUrl = (key: string, id: string) => idPatterns[key]?.url.replace("{id}", id);

/** Section role by heading (so the depth dial works in every language). */
const KIDS = ["For young visitors", "للزوار الصغار", "Pour les jeunes visiteurs", "Pour les Petits"];
const SCHOLARS = ["Notes for scholars", "ملاحظات للباحثين", "Notes pour les chercheurs", "Pour les Chercheurs"];
const BRIEF = ["Brief", "نبذة", "En bref", "Résumé"];
// Spanish section headings (spanish lane), added on their own lines so the French lane can extend the lists above.
KIDS.push("Para los visitantes jóvenes");
SCHOLARS.push("Notas para investigadores");
BRIEF.push("En breve");
export const sectionRole = (h: string): "brief" | "main" | "kids" | "scholars" =>
  BRIEF.includes(h) ? "brief" : KIDS.includes(h) ? "kids" : SCHOLARS.includes(h) ? "scholars" : "main";

// Leveled reading (edu/levels.yaml, docs/delegation/education-master-plan.md §5 E2): the fixed headings per language
// that mark a Sprouts, Explorers or Scholars section inside the prose file; the validator enforces the same file.
export interface Level { id: string; band: string; child: boolean; max_words: number; heading: Record<string, string> }
export const levels: Level[] = parse(readFileSync(repoPath("edu", "levels.yaml"), "utf8")).levels;
if (levels.length !== 3) throw new Error(`edu/levels.yaml: expected 3 levels, found ${levels.length}`);
export const levelOf = (heading: string, lang: string): Level | null => levels.find((l) => l.heading[lang] === heading) ?? null;
/**
 * True when the kids' reader page /{lang}/sighar/read/… exists for this record: it is flagged for kids and its prose in
 * that language carries the Explorers section under that language's own heading. The validator guarantees the section
 * in the published languages; a language whose translation or headings have not landed yet (French, Spanish) simply has
 * no reader page for the record, and nothing links to one.
 */
export const hasKidsRead = (n: { data: any; prose: Record<string, { sections: { heading: string }[] } | undefined> }, lang: string): boolean =>
  !!n.data?.education?.flagged_for_kids && !!n.prose[lang]?.sections.some((x) => levelOf(x.heading, lang)?.id === "explorers");
/** Child-level markdown for the kids' chrome: links become plain labels (bridge cards are the only doors out), citations go. */
export function plainChildMarkdown(md: string, lang: Lang): string {
  return stripNeedsSource(md
    .replace(/\[\[([a-z]+\/[a-z0-9-]+)\|([^\]]*)\]\]/g, "$2")
    .replace(/\[\[([a-z]+\/[a-z0-9-]+)\]\]/g, (_m, id: string) => { const n = byId.get(id); return n ? labelOf(n, lang) : id.split("/")[1]; })
    .replace(/\{cite:[^}]*\}/g, ""));
}

export interface Group { type: string; label: string; items: { node: Node; edge: any }[] }

/** Connections grouped by predicate, labelled from the registry (inverse label for computed edges). */
export function connectionsOf(id: string, lang: Lang): Group[] {
  const groups = new Map<string, Group>();
  for (const e of edgesFrom(id)) {
    const base = predicates[e.type] ?? Object.values(predicates).find((p: any) => p.inverse === e.type);
    const forward = predicates[e.type];
    const label = forward ? forward.label[lang] ?? forward.label.en : base?.inverse_label[lang] ?? base?.inverse_label.en ?? e.type;
    const n = byId.get(e.to);
    if (!n) continue;
    const g = groups.get(e.type) ?? { type: e.type, label, items: [] as Group["items"] };
    g.items.push({ node: n, edge: e });
    groups.set(e.type, g);
  }
  return [...groups.values()];
}

/** Places linked to an entity, in life order, for the chips and the mini map. */
export function placesOf(id: string) {
  const order = ["born_in", "lived_in", "traveled_to", "located_in", "occurred_at", "site_of", "died_in", "buried_in"];
  return edgesFrom(id)
    .filter((e) => order.includes(e.type) && byId.get(e.to)?.class === "place")
    .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
    .map((e) => byId.get(e.to)!)
    .filter((n, i, arr) => arr.findIndex((m) => m.id === n.id) === i);
}

const SCHEMA_TYPE: Record<string, string> = {
  person: "Person", group: "Organization", polity: "Organization", event: "Event", period: "Event", journey: "Event",
  place: "Place", building: "Place", object: "VisualArtwork", media: "MediaObject", work: "CreativeWork", passage: "CreativeWork",
  concept: "DefinedTerm", language: "Language", practice: "DefinedTerm", exhibit: "CreativeWork", question: "Question", source: "CreativeWork", dataset: "Dataset", listing: "Organization", screen: "CreativeWork",
};

const iso = (d: any): string | undefined => {
  const e: string | undefined = d?.edtf;
  return e && /^-?\d{4}(-\d{2}(-\d{2})?)?$/.test(e) ? e : undefined;
};

/**
 * Event dates, reduced from the record's full EDTF to the plain ISO form
 * schema.org accepts. Approximation and uncertainty marks (~ ? %) are
 * dropped, an interval contributes its start (or, with end=true, its end),
 * a season (EDTF months 21-24) reduces to its first (or last) month, and
 * short years and months are zero-padded. Unspecified digits (X) and
 * anything else unparseable yield undefined - no date is invented.
 */
const isoEvent = (d: any, end = false): string | undefined => {
  const raw: string | undefined = d?.edtf;
  if (!raw) return undefined;
  let s = raw.trim();
  if (s.includes("/")) s = (end ? s.split("/").pop() : s.split("/")[0])!;
  s = s.replace(/[~?%]+$/, "");
  const season = s.match(/^(-?\d{4})-2([1-4])$/);
  if (season) {
    const first = ["03", "06", "09", "12"][Number(season[2]) - 1];
    const last = ["05", "08", "11", "02"][Number(season[2]) - 1];
    if (end && season[2] === "4") return `${Number(season[1]) + 1}-${last}`;
    return `${season[1]}-${end ? last : first}`;
  }
  const m = s.match(/^(-?)(\d{1,4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/);
  if (!m) return undefined;
  const month = m[3] ? Number(m[3]) : undefined;
  const day = m[4] ? Number(m[4]) : undefined;
  if (month !== undefined && (month < 1 || month > 12)) return undefined;
  if (day !== undefined && (day < 1 || day > 31)) return undefined;
  const out = [m[1] + m[2].padStart(4, "0")];
  if (m[3]) out.push(m[3].padStart(2, "0"));
  if (m[4]) out.push(m[4].padStart(2, "0"));
  return out.join("-");
};

/**
 * PostalAddress built only from what the place's own record attests: the
 * place itself as locality and its first registered region as region.
 * Historical places carry no street address and no modern country field,
 * so none is emitted — an invented address would be worse than a partial
 * one, but locality + region is real data and satisfies the Event
 * structured-data requirement for location.address.
 */
export function postalAddressOf(place: Node, lang: Lang) {
  const region = place.regions?.[0];
  const regionEntry = region ? regions.find((r: any) => r.id === region) : undefined;
  const regionName = regionEntry?.label?.[lang] ?? regionEntry?.label?.en ?? regionEntry?.label?.ar;
  return {
    "@type": "PostalAddress",
    addressLocality: labelOf(place, lang),
    ...(regionName ? { addressRegion: regionName } : {}),
  };
}

export function jsonLd(n: Node, lang: Lang, path: string) {
  const d = n.data;
  const sameAs = Object.entries<string>(d.external_ids ?? {}).map(([k, v]) => externalUrl(k, v)).filter(Boolean);
  const ld: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": SCHEMA_TYPE[n.class] ?? "Thing",
    "@id": `${SITE}${path}`,
    url: `${SITE}${path}`,
    name: labelOf(n, lang),
    alternateName: Object.entries(n.label).filter(([l]) => l !== lang).map(([, v]) => v),
    description: summaryOf(n, lang) || (n.stub ? fmt(ui(lang).entity.stub_desc, { label: labelOf(n, lang) }) : ""),
    inLanguage: lang,
    ...(sameAs.length ? { sameAs } : {}),
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
    isPartOf: { "@type": "WebSite", name: "islam.museum", url: SITE },
  };
  if (n.class === "person") {
    ld.birthDate = iso(d.born); ld.deathDate = iso(d.died);
    const b = edgesFrom(n.id).find((e) => e.type === "born_in" && !e.inverse);
    const dd = edgesFrom(n.id).find((e) => e.type === "died_in" && !e.inverse);
    if (b) ld.birthPlace = { "@type": "Place", name: labelOf(byId.get(b.to)!, lang) };
    if (dd) ld.deathPlace = { "@type": "Place", name: labelOf(byId.get(dd.to)!, lang) };
    if (d.gender && d.gender !== "unknown") ld.gender = d.gender;
  }
  if (n.class === "screen") {
    ld["@type"] = ["series", "miniseries", "documentary_series", "web_series"].includes(d.format) ? "TVSeries" : d.format === "episode" ? "TVEpisode" : "Movie";
    ld.dateCreated = iso(d.released);
    ld.countryOfOrigin = (d.countries ?? []).map((c: string) => c.toUpperCase());
    ld.name = labelOf(n, lang);
    ld.alternateName = (d.titles ?? []).map((t: any) => t.value);
  }
  if ((SCHEMA_TYPE[n.class] ?? "Thing") === "Event") {
    // Events, periods and journeys share the Event type. Emit every date the
    // record actually carries — events keep theirs under data.date, periods
    // use top-level start/end, journeys carry dates on their legs — and a
    // location whenever the graph ties the item to a place (a journey falls
    // back to its first waypoint/departure). Search engines flag a missing
    // startDate or location as a critical structured-data error; both are
    // often present in the data, just under class-specific shapes.
    ld.startDate = isoEvent(d.date?.start) ?? isoEvent(d.start) ?? isoEvent(d.first_held);
    ld.endDate = isoEvent(d.date?.end, true) ?? isoEvent(d.end, true);
    if (n.class === "journey") {
      const legs = Array.isArray(d.legs) ? d.legs : [];
      if (!ld.startDate) for (const l of legs) { const s = isoEvent(l?.start); if (s) { ld.startDate = s; break; } }
      if (!ld.endDate) for (let i = legs.length - 1; i >= 0; i--) { const e = isoEvent(legs[i]?.end, true); if (e) { ld.endDate = e; break; } }
    }
    let place = placesOf(n.id)[0];
    if (!place && Array.isArray(d.places)) {
      place = d.places.map((p: any) => byId.get(typeof p === "string" ? p : p?.id)).find((p: any) => p?.class === "place") ?? place;
    }
    if (!place && n.class === "journey") {
      const wp = (Array.isArray(d.waypoints) ? d.waypoints : []).map((w: any) => byId.get(w?.place)).find(Boolean);
      const lg = (Array.isArray(d.legs) ? d.legs : []).map((l: any) => byId.get(l?.from)).find(Boolean);
      place = (wp ?? lg) ?? place;
    }
    if (place) {
      ld.location = { "@type": "Place", name: labelOf(place, lang), address: postalAddressOf(place, lang), ...(place.coordinates ? { geo: { "@type": "GeoCoordinates", latitude: place.coordinates[0], longitude: place.coordinates[1] } } : {}) };
    }
  }
  if (n.class === "place") {
    ld.address = postalAddressOf(n, lang);
    if (n.coordinates) ld.geo = { "@type": "GeoCoordinates", latitude: n.coordinates[0], longitude: n.coordinates[1] };
  }
  ld.mainEntityOfPage = `${SITE}${path}`;
  // Accessibility is a property of the page (a CreativeWork), not of the subject (Person, Place…):
  // a second JSON-LD node describes the article and points back at the entity node.
  const page = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE}${path}`,
    url: `${SITE}${path}`,
    name: labelOf(n, lang),
    inLanguage: lang,
    isPartOf: { "@type": "WebSite", name: "islam.museum", url: SITE },
    about: { "@id": `${SITE}${path}` },
    ...a11yLd(lang),
  };
  return JSON.parse(JSON.stringify([ld, page]));
}

// ---- themes (docs/plan/14) ----
export interface Theme { id: string; family: string; label: { en: string; ar: string; ur?: string; fr?: string } }
export interface ThemeFamily { id: string; label: { en: string; ar: string; ur?: string; fr?: string } }
export const themes: Theme[] = parse(readFileSync(repoPath("schema", "enums", "themes.yaml"), "utf8"));
export const themeFamilies: ThemeFamily[] = parse(readFileSync(repoPath("schema", "enums", "theme-families.yaml"), "utf8"));
export const themeById = new Map(themes.map((t) => [t.id, t]));
export const themeLabel = (id: string, lang: Lang) => { const l = themeById.get(id)?.label; return (lang === "fr" || lang === "es" || lang === "tr" || lang === "id" ? (l as Record<string, string> | undefined)?.[lang] ?? l?.en : l?.[lang]) ?? id; };

/** Screen titles about / set in an entity (edges computed as subject_of / setting_of). */
export function onScreen(id: string): { node: Node; how: "about" | "set_in" }[] {
  return edgesFrom(id)
    .filter((e) => (e.type === "subject_of" || e.type === "setting_of") && byId.get(e.to)?.class === "screen")
    .map((e) => ({ node: byId.get(e.to)!, how: e.type === "subject_of" ? ("about" as const) : ("set_in" as const) }));
}
