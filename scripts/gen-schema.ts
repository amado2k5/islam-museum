// Generates schema/<class>.schema.json and schema/_base.schema.json from the YAML enums.
// Run: npm run schema   (the enums in schema/enums/*.yaml are the source of truth)
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

const root = new URL("../schema/", import.meta.url);
const enumFile = (n: string) => parse(readFileSync(new URL(`enums/${n}.yaml`, root), "utf8"));
const ids = (n: string): string[] => enumFile(n).map((x: any) => (typeof x === "string" ? x : x.id));

const kinds: Record<string, string[]> = enumFile("kinds");
const regions = ids("regions");
const wings = ids("wings");
const traditions = ids("traditions");
const claimStatus = ids("claim-status");
const sensitivity = ids("sensitivity");
const review = ids("review");
const licenses = ids("licenses");
const metres = ids("metres");
const listingCategories = ids("listing-categories");
const themes = ids("themes");
const storyRoles = ids("story-roles");
const faith = ids("faith");
const sermonType = ids("sermon-type");
const jobDomains = ids("job-domains");
const materials = ids("materials");
const inventionDomains = ids("invention-domains");
const disciplines = ids("disciplines");
const attributionStatuses = ids("attribution-status");
const inventionTaxonomy = parse(readFileSync(new URL("../docs/inventions/taxonomy.yaml", import.meta.url), "utf8")) as {
  eras: string[];
  status_today: string[];
  maker_roles: string[];
};
const inventionEras: string[] = inventionTaxonomy.eras;
const inventionStatusToday: string[] = inventionTaxonomy.status_today;
const inventionMakerRoles: string[] = inventionTaxonomy.maker_roles;
// Modern Islam Browser (docs/plan/26-modern-islam-browser.md section 3; docs/modern-islam/taxonomy.yaml is the source of its lists).
const modernTaxonomy = parse(readFileSync(new URL("../docs/modern-islam/taxonomy.yaml", import.meta.url), "utf8")) as {
  award_kinds: { id: string }[]; honour_results: string[]; certification_levels: string[]; horizon_stages: string[];
  reach_platforms: string[]; reach_metrics: string[]; press_kinds: string[]; music_genres: { id: string }[]; sports: string[];
};
const awardKinds = modernTaxonomy.award_kinds.map((k) => k.id);
const honourResults = modernTaxonomy.honour_results;
const certificationLevels = modernTaxonomy.certification_levels;
const horizonStages = modernTaxonomy.horizon_stages;
const reachPlatforms = modernTaxonomy.reach_platforms;
const reachMetrics = modernTaxonomy.reach_metrics;
const pressKinds = modernTaxonomy.press_kinds;
const modernSports = modernTaxonomy.sports;

if (JSON.stringify(kinds.award) !== JSON.stringify(awardKinds)) {
  throw new Error("schema/enums/kinds.yaml award kinds must equal docs/modern-islam/taxonomy.yaml award_kinds");
}

export const CLASSES = [
  "person", "group", "polity", "event", "period", "journey", "place", "building", "object",
  "media", "work", "passage", "quote", "concept", "language", "practice", "exhibit", "question", "source", "dataset", "listing", "screen", "job", "invention", "award", "course", "sport", "figure",
] as const;

const ref = (name: string) => ({ $ref: `_base.schema.json#/$defs/${name}` });
const entityRef = { type: "string", pattern: "^[a-z]+/[a-z0-9][a-z0-9-]*$" };
const entityRefs = { type: "array", items: entityRef };
const str = { type: "string" };
const strs = { type: "array", items: str };
const intStr = { type: "integer" };
const enm = (v: string[]) => ({ enum: v });
const localized3 = {
  type: "object", additionalProperties: false, required: ["ar", "en", "ur"],
  properties: { ar: str, en: str, ur: str, fr: str, es: str },
};
const madeBlock = {
  type: "object", additionalProperties: false, required: ["by_muslims", "basis"],
  properties: { by_muslims: { type: "boolean" }, basis: enm(["self-identified", "documented", "unverified"]), sources: strs },
};

const base = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "_base.schema.json",
  title: "Museum entity base",
  type: "object",
  $defs: {
    localized: {
      type: "object",
      propertyNames: { pattern: "^[a-z]{2,3}(-[A-Za-z]{2,4})?$" },
      additionalProperties: { type: "string", minLength: 1 },
    },
    entityRef,
    date: {
      type: "object",
      additionalProperties: false,
      properties: {
        edtf: str, hijri: str,
        calendar: enm(["julian", "gregorian"]),
        precision: enm(["day", "month", "year", "decade", "century"]),
        status: enm(claimStatus),
        derived: { type: "boolean" },
        note: str,
        sources: strs,
      },
      anyOf: [{ required: ["edtf"] }, { required: ["hijri"] }],
    },
    dateRange: {
      type: "object",
      additionalProperties: false,
      properties: { start: ref("date"), end: ref("date") },
    },
    relation: {
      type: "object",
      additionalProperties: false,
      required: ["type", "target"],
      properties: {
        type: str, target: str, start: ref("date"), end: ref("date"), role: str, note: str,
        sources: strs, confidence: enm(["high", "medium", "low"]), perspective: enm(traditions),
      },
    },
    perspective: {
      type: "object",
      additionalProperties: false,
      required: ["tradition", "summary"],
      properties: {
        tradition: enm(traditions), summary: ref("localized"), sources: strs,
        // docs/plan/20-opinions.md: a named opinion within a disagreement
        id: { type: "string", pattern: "^[a-z0-9][a-z0-9-]*$" },
        stance: ref("localized"),
        // docs/scope.md addendum: the museum's main reference is Sunni Islam and its wasatiyya; other opinions are tagged secondary or other
        standing: enm(["main", "secondary", "other"]),
        holders: entityRefs,
        evidence: { type: "array", items: { type: "object", additionalProperties: false, required: ["ref"], properties: { ref: entityRef, note: ref("localized") } } },
      },
    },
    name: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "value"],
      properties: {
        kind: enm(["full", "given", "kunya", "nasab", "nisba", "laqab", "regnal", "pen", "latinized", "alternate"]),
        lang: str, value: str,
      },
    },
    coordinates: {
      type: "array", minItems: 2, maxItems: 2, items: { type: "number" },
    },
  },
  properties: {
    id: { type: "string", pattern: "^[a-z]+/[a-z0-9][a-z0-9-]*$" },
    class: enm([...CLASSES]),
    aliases: { type: "array", items: entityRef },
    label: ref("localized"),
    summary: ref("localized"),
    wings: { type: "array", items: enm(wings), uniqueItems: true },
    tags: strs,
    periods: entityRefs,
    regions: { type: "array", items: enm(regions), uniqueItems: true },
    external_ids: { type: "object", additionalProperties: { type: "string" } },
    relations: { type: "array", items: ref("relation") },
    issue: ref("localized"),
    perspectives: { type: "array", items: ref("perspective") },
    sources: entityRefs,
    media: {
      type: "object", additionalProperties: false,
      properties: { hero: entityRef, gallery: entityRefs, map: entityRef, image: entityRef, diagram: entityRef },
    },
    status: {
      type: "object", additionalProperties: false, required: ["review"],
      properties: {
        review: enm(review), completeness: { type: "integer", minimum: 0, maximum: 5 },
        last_reviewed: { type: "string", format: "date" }, reviewers: strs,
        generated_by: str,
        // AI-written passages on a record whose review state is `published`, which no human has read yet: what they are,
        // in a sentence. The site prints a notice on the page (founder decision of 13 November 2026); it changes no state.
        ai_unread: str,
      },
    },
    sensitivity: enm(sensitivity),
    themes: { type: "array", items: enm(themes), uniqueItems: true },
    // Leveled reading (docs/delegation/education-master-plan.md §5 E2): which levels the prose carries (the validator
    // checks they match the sections in content/) and whether the record is opted into the kids' routes.
    education: {
      type: "object", additionalProperties: false,
      properties: {
        levels: { type: "array", uniqueItems: true, items: { enum: ["sprouts", "explorers", "scholars"] } },
        flagged_for_kids: { type: "boolean" },
        did_you_know: { type: "object", additionalProperties: false,
          description: "One authored, sourced fact («هل تعلم؟») in the published languages; at most 40 words each, at least two cited sources (docs/delegation/education-master-plan.md §5 E3).",
          properties: { ar: str, en: str, ur: str, fr: str, es: str, sources: { type: "array", minItems: 2, items: str } },
          required: ["ar", "en", "ur", "sources"] },
        exclude: { type: "boolean" },
        provenance: { type: "object", additionalProperties: true, properties: { generated_by: str, model: str, run: str } },
      },
    },
    provenance: {
      type: "object", additionalProperties: true,
      properties: { layer: enm(kinds["provenance-layer"]), source: str, harvested: { type: "string" }, submitted_via: str, generated_by: str },
    },
    kids: { "$ref": "#/$defs/localized", description: "Optional kids text for ages 6-12 (Time Browser, DESIGN decision 13): localized, ar/en/ur, each with a citation like the adult text." } as any,
    // The canon (docs/canon.md): editorial priority only. 1 = cornerstone, 2 = major subject; absent on ordinary records.
    // Set by scripts/report/canon.py, never by hand.
    importance: { type: "integer", enum: [1, 2], description: "Editorial priority (docs/canon.md): 1 cornerstone, 2 major subject. Absent on ordinary records. Says nothing about a subject's standing." },
    // Modern Islam Browser (docs/plan/26 section 3.4): sourced honours, the subject's footprint elsewhere, dated platform
    // figures and the upcoming horizon. Optional on every class; the validator checks the references and the dates.
    honours: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["award", "result", "sources"], properties: {
        award: entityRef, category: str, year: { type: "integer", minimum: 1900, maximum: 2100 }, date: ref("date"),
        result: enm(modernTaxonomy.honour_results), level: enm(modernTaxonomy.certification_levels), territory: str,
        position: { type: "integer", minimum: 1 }, for: entityRef, note: str, sources: { type: "array", minItems: 1, items: str } } },
    },
    footprint: {
      type: "object", additionalProperties: false, properties: {
        wikipedia: { type: "object", additionalProperties: false, properties: {
          languages: { type: "array", items: { type: "string", pattern: "^[a-z]{2,3}(-[a-z]{2,8})?$" }, uniqueItems: true },
          checked: { type: "string", format: "date" }, sources: strs } },
        wikidata: { type: "string", pattern: "^Q[1-9][0-9]*$" },
        press: { type: "array", items: { type: "object", additionalProperties: false, required: ["source", "date"], properties: {
          source: entityRef, date: ref("date"), outlet: entityRef, lang: str, kind: enm(modernTaxonomy.press_kinds), title: ref("localized"), note: str } } },
        catalogues: { type: "object", additionalProperties: { anyOf: [str, strs] } },
      },
    },
    reach: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["platform", "metric", "date", "sources"], properties: {
        platform: enm(modernTaxonomy.reach_platforms), metric: enm(modernTaxonomy.reach_metrics), value: { type: ["number", "null"], minimum: 0 },
        date: { type: "string", format: "date" }, note: str, sources: { type: "array", minItems: 1, items: str } } },
    },
    horizon: {
      type: "object", additionalProperties: false, required: ["stage", "sources"], properties: {
        stage: enm(modernTaxonomy.horizon_stages), expected: ref("date"), announced: ref("date"), by: entityRef, note: ref("localized"),
        sources: { type: "array", minItems: 1, items: str } },
    },
  },
  required: ["id", "class", "label", "summary", "status"],
};


const dated = { type: "object", additionalProperties: false, properties: { start: ref("date"), end: ref("date") } };
const storyRole = {
  type: "object", additionalProperties: false, required: ["role"],
  properties: { role: enm(storyRoles), toward: entityRef, start: ref("date"), end: ref("date"), status: enm(claimStatus),
    perspective: enm(traditions), note: str, sources: strs },
};
const faithEntry = {
  type: "object", additionalProperties: false, required: ["value", "basis"],
  properties: { value: enm(faith), basis: enm(["self-identified", "documented", "tradition", "debated", "unknown"]),
    start: ref("date"), end: ref("date"), note: str, sources: strs },
};
const labelled = {
  type: "object", additionalProperties: false, required: ["label", "by"],
  properties: { label: ref("localized"), by: str, status: enm(claimStatus), sources: strs },
};
const actorExtras = { story_roles: { type: "array", items: storyRole }, faith: { type: "array", items: faithEntry }, labelled: { type: "array", items: labelled } };
const rangeNum = { type: "object", additionalProperties: false, properties: { value: { type: "number" }, range: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2 }, sources: strs, status: enm(claimStatus), note: str } };
const tension = {
  type: "object", additionalProperties: false, required: ["id", "kind", "statement", "responses"],
  properties: {
    id: str, kind: enm(kinds.tension), statement: ref("localized"), status: enm(claimStatus),
    raised_by: { type: "array", items: { type: "object", required: ["who"], properties: { who: str, sources: strs } } },
    passages: entityRefs,
    responses: { type: "array", items: { type: "object", additionalProperties: false, required: ["tradition", "summary"],
      properties: { tradition: enm(traditions), summary: str, sources: strs } } },
  },
};

const mapFeature = {
  type: "object", additionalProperties: false, required: ["type", "role"],
  properties: {
    type: enm(["point", "line", "polygon"]), role: enm(kinds["map-feature-role"]), subkind: str, side: { type: "integer", minimum: 0 },
    label: ref("localized"), at: ref("coordinates"), from: ref("coordinates"), to: ref("coordinates"),
    path: { type: "array", items: ref("coordinates"), minItems: 2 }, geometry: str,
    precision: enm(kinds["map-precision"]), source: str, note: str,
  },
};
const eventMap = {
  type: "object", additionalProperties: false, required: ["kind", "precision"],
  properties: {
    kind: enm(kinds["map-kind"]), precision: enm(kinds["map-precision"]), center: ref("coordinates"), extent_km: { type: "number", exclusiveMinimum: 0 },
    basemap: enm(["terrain", "plain", "sea"]), date_for_borders: str, features: { type: "array", items: mapFeature },
    legend: { type: "boolean" }, sources: strs, note: ref("localized"),
  },
};

const kind = (c: string) => ({ kind: enm(kinds[c]) });
const D = ref("date");
const L = ref("localized");

// Job Browser (docs/jobs/schema.md): a person's occupations, a thing's job ties, the job class and its craft block.
const jobRelations = ["made-by", "used-by", "built-by", "staffed-by", "reference-for", "body-of", "gathering-of", "produced-by", "workplace-of", "route-of"];
const sourcesReq = { type: "array", minItems: 1, items: str };
const occupation = { type: "object", additionalProperties: false, required: ["job", "kind", "sources"], properties: {
  job: entityRef, kind: enm(["primary", "secondary", "episodic", "honorary"]), start: D, end: D,
  place: entityRef, polity: entityRef, under: entityRef, trained_under: entityRefs, certification: str,
  family_business: { type: "boolean" }, status: enm(claimStatus), note: str, sources: sourcesReq } };
const jobTies = { type: "array", items: { type: "object", additionalProperties: false, required: ["job", "relation", "sources"], properties: {
  job: entityRef, relation: enm(jobRelations), status: enm(claimStatus), note: str, sources: sourcesReq } } };
const inventionChainItem = {
  oneOf: [
    { type: "object", additionalProperties: false, required: ["invention", "sources"],
      properties: { invention: entityRef, note: str, sources: sourcesReq } },
    { type: "object", additionalProperties: false, required: ["external", "note", "sources"],
      properties: {
        external: { type: "object", additionalProperties: false, required: ["ar", "en"], properties: { ar: str, en: str, ur: str } },
        note: str, sources: sourcesReq,
      } },
  ],
};
const inventionTie = (relations: string[], extraProperties: Record<string, unknown> = {}) => ({
  type: "array",
  items: { type: "object", additionalProperties: false, required: ["invention", "relation", "sources"],
    properties: { invention: entityRef, relation: enm(relations), ...extraProperties, sources: sourcesReq } },
});
const personInventionTies = {
  type: "array",
  items: { type: "object", additionalProperties: false, required: ["invention", "role", "sources"],
    properties: { invention: entityRef, role: enm(inventionMakerRoles), start: D, end: D, place: entityRef, note: str, sources: sourcesReq } },
};
const craftBlock = { type: "object", additionalProperties: false, properties: {
  materials: { type: "array", items: enm(materials) }, techniques: L,
  guild: { type: "object", additionalProperties: false, properties: { bodies: entityRefs, shaykh_title: L } },
  grades: strs, initiation: L, pir: entityRef, marks: L, practice: entityRef,
  heritage: { type: "object", additionalProperties: false, properties: { unesco_ich: str, sources: strs } },
  made_listings: entityRefs } };

// Structured classical names (docs/data/name-parts.md): generated here so `npm run schema` never drops the manually added block again.
const namePart = {
  type: "object", additionalProperties: false, required: ["value"],
  properties: {
    value: str, lang: str, translit: str, meaning: L,
    certainty: enm(["attested", "disputed", "uncertain"]),
    link: entityRef,
    link_kind: enm(["place", "tribe", "occupation", "dynasty", "school", "ancestor", "other"]),
    sources: { type: "array", items: entityRef },
    note: { oneOf: [str, L] },
  },
};
const namePartList = { type: "array", items: { $ref: "#/$defs/name_part" } };
const nameParts = {
  type: "object", additionalProperties: false,
  description: "Classical Arabic name as structured data (founder approved 21 Nov 2026, docs/data/name-parts.md): each element supports several values, each with its own sources, certainty and an optional link to a record that does not assert birth or descent.",
  properties: {
    ism: namePartList, kunya: namePartList, nasab: namePartList, laqab: namePartList, khitab: namePartList,
    nisba: namePartList, ancestral: namePartList, shuhra: { $ref: "#/$defs/name_part" },
    spellings: { type: "array", items: str }, variants: namePartList,
  },
};

const classProps: Record<string, { properties: any; required?: string[]; defs?: any }> = {
  job: {
    properties: {
      names: { type: "array", items: ref("name") }, domain: enm(jobDomains), ...kind("job"), hirfa: { type: "boolean" },
      broader: entityRef,
      era: { type: "object", additionalProperties: false, properties: {
        origins: enm(["pre-islamic", "prophetic", "early-caliphate", "classical", "medieval", "early-modern", "modern"]),
        first_attested: D, status_today: enm(["living", "transformed", "replaced", "extinct"]), successor_jobs: entityRefs } },
      places: { type: "array", items: { type: "object", additionalProperties: false, required: ["place"], properties: {
        place: entityRef, start: D, end: D, note: str, sources: strs } } },
      regions: { type: "array", items: enm(regions) },
      organization: { type: "object", additionalProperties: false, properties: {
        organized: enm(["guild", "neqaba", "court-office", "association", "informal", "mixed", "none-known"]), bodies: entityRefs } },
      training: { type: "object", additionalProperties: false, properties: {
        mode: enm(["formal-schooling", "apprenticeship", "ijaza-chain", "state-licence", "mouth-to-mouth", "hereditary-family", "mixed"]),
        certification: str, duration: str } },
      tools: entityRefs, workplaces: entityRefs, outputs: entityRefs, image: entityRef, craft: craftBlock,
    },
    required: ["domain", "kind", "hirfa"],
  },
  invention: {
    properties: {
      names: { type: "array", items: ref("name") },
      domain: enm(inventionDomains),
      ...kind("invention"),
      disciplines: { type: "array", items: enm(disciplines) },
      era: { type: "object", additionalProperties: false, required: ["origins", "first_attested", "status_today"],
        properties: { origins: enm(inventionEras), first_attested: D, status_today: enm(inventionStatusToday) } },
      origin: { type: "object", additionalProperties: false, required: ["context"],
        properties: { place: entityRef, polity: entityRef, context: localized3 } },
      makers: { type: "array", minItems: 1, items: { type: "object", additionalProperties: false, required: ["person", "role", "sources"],
        properties: { person: entityRef, role: enm(inventionMakerRoles), start: D, end: D, place: entityRef, note: str, sources: sourcesReq } } },
      attribution: { type: "object", additionalProperties: false, required: ["status", "claim", "basis"],
        properties: { status: enm(attributionStatuses), claim: localized3, basis: localized3, perspectives: { type: "array", items: ref("perspective") } } },
      precursors: { type: "array", items: inventionChainItem },
      dependents: { type: "array", items: inventionChainItem },
      spread: { type: "array", items: { type: "object", additionalProperties: false, required: ["place", "start", "sources"],
        properties: { place: entityRef, start: D, via: entityRef, note: str, sources: sourcesReq } } },
      impact: { type: "object", additionalProperties: false, required: ["fields", "changed", "history"],
        properties: {
          fields: { type: "array", minItems: 1, uniqueItems: true, items: enm(inventionDomains) },
          changed: localized3, history: localized3, significance: { type: "integer", minimum: 1, maximum: 5 }, why: str,
        } },
      described_in: entityRefs,
      examples: entityRefs,
      sites: entityRefs,
      concepts: entityRefs,
      today: { type: "object", additionalProperties: false, required: ["form", "descendants"],
        properties: { form: localized3, descendants: localized3 } },
      media: { type: "object", additionalProperties: false, required: ["diagram"],
        properties: { hero: entityRef, gallery: entityRefs, map: entityRef, image: entityRef, diagram: entityRef } },
    },
    required: ["names", "domain", "kind", "disciplines", "era", "origin", "makers", "attribution", "precursors", "dependents",
      "spread", "impact", "described_in", "examples", "sites", "concepts", "today", "media", "sources", "provenance"],
  },
  person: {
    properties: {
      names: { type: "array", items: ref("name") }, gender: enm(["male", "female", "unknown"]),
      born: D, died: D, floruit: D, roles: strs, traditions: { type: "array", items: enm(traditions) },
      disciplines: entityRefs, languages: entityRefs, ...actorExtras,
      occupations: { type: "array", items: occupation },
      // A person-class record that is not a human being (founder decision of 13 November 2026): typed only where the
      // sources do not dispute what the being is. Iblis, Harut, Marut and Bidukh stay untyped: the sources differ.
      being: { type: "object", additionalProperties: false, required: ["kind", "sources"],
        properties: { kind: enm(["angel", "jinn"]), note: str, sources: sourcesReq } },
    },
  },
  group: {
    properties: { ...kind("group"), made: madeBlock, founded: D, dissolved: D, founder: entityRef, headquarters: entityRef,
      members_estimate: intStr, active_regions: { type: "array", items: enm(regions) }, story_roles: actorExtras.story_roles, labelled: actorExtras.labelled },
    required: ["kind"],
  },
  polity: {
    properties: { ...kind("polity"), start: D, end: D,
      capitals: { type: "array", items: { type: "object", required: ["place"], properties: { place: entityRef, start: D, end: D } } },
      extent: { type: "array", items: { type: "object", required: ["geojson", "precision"],
        properties: { at: D, geojson: str, precision: enm(["schematic", "approximate", "documented"]), source: str } } },
      predecessor: entityRef, successor: entityRef, official_languages: entityRefs, religious_policy: L, story_roles: actorExtras.story_roles, labelled: actorExtras.labelled },
    required: ["kind"],
  },
  event: {
    properties: { ...kind("event"), date: ref("dateRange"), places: entityRefs,
      participants: { type: "array", items: { type: "object", required: ["target"], properties: { target: entityRef, role: str } } },
      outcome: L, part_of: entityRef, casualties: { oneOf: [str, rangeNum] }, significance: L,
      sides: { type: "array", items: { type: "object", additionalProperties: false, required: ["label"], properties: { label: L, participants: entityRefs, commanders: entityRefs, strength: rangeNum, note: str } } },
      laws_of_war: entityRefs, map: eventMap, recurs: str, first_held: D,
      editions: { type: "array", items: { type: "object", properties: { year: { type: "integer" }, attendance: rangeNum, note: str } } } },
    required: ["kind"],
  },
  period: {
    properties: { ...kind("period"), start: D, end: D, parent_period: entityRef, defining_events: entityRefs },
    required: ["start"],
  },
  journey: {
    properties: { ...kind("journey"), travelers: entityRefs, distance_km: { type: "number" }, geometry: str,
      legs: { type: "array", items: { type: "object", required: ["from", "to"],
        properties: { from: entityRef, to: entityRef, start: D, end: D, mode: str, events: entityRefs, note: str } } },
      // day-by-day stations for the journey player (docs/plan/21 §C.4): ordered, each at a place, with a day number and a narrative
      waypoints: { type: "array", items: { type: "object", additionalProperties: false, required: ["place", "day", "title", "narrative"],
        properties: { place: entityRef, day: intStr, day_status: enm(claimStatus), day_note: str, date: D, title: ref("localized"), narrative: ref("localized"),
          events: entityRefs, sources: strs, coordinates_note: str } } } },
    required: ["kind"],
  },
  place: {
    properties: { ...kind("place"), coordinates: ref("coordinates"), coordinate_precision: enm(["site", "locality", "approx"]), coordinate_note: str, geometry: str,
      historical_names: { type: "array", items: { type: "object", required: ["name"],
        properties: { name: str, lang: str, from: D, until: D } } },
      modern_country: entityRef, part_of: entityRef, founded: D },
    required: ["kind"],
  },
  building: {
    properties: { ...kind("building"), style: str, built: D, patron: entityRef, architect: entityRef, location: entityRef,
      coordinates: ref("coordinates"),
      status_now: enm(["standing", "ruined", "destroyed", "rebuilt", "converted"]),
      unesco_id: str, archnet_id: str, materials: strs, dimensions: str },
    required: ["kind"],
  },
  object: {
    properties: { ...kind("object"), made: D, made_in: entityRef, maker: entityRef, materials: strs, dimensions: str,
      inscriptions: { type: "array", items: { type: "object", properties: { text: str, lang: str, translation: L } } },
      holding_institution: str, accession_number: str, iiif_manifest: { type: "string", format: "uri" },
      provenance: strs },
    required: ["kind"],
  },
  media: {
    properties: { ...kind("media"), url: { type: "string", format: "uri" }, iiif_image: { type: "string", format: "uri" },
      thumbnail: str, license: enm(licenses), attribution: str, creator: str, depicts: entityRefs, alt: L,
      generated: { type: "object", properties: { tool: str, version: str, inputs_hash: str, date: str, model: str, seed: intStr, prompt_hash: str } },
      precision: enm(kinds["map-precision"]), basemap_sources: strs, files: { type: "object", additionalProperties: str } },
    required: ["kind", "license", "alt"],
  },
  work: {
    properties: { ...kind("work"), made: madeBlock, genre: strs, disciplines: strs, authors: entityRefs, language: entityRef, composed: D,
      structure: str, editions: strs, translations: strs, openiti_uri: str, commentaries: entityRefs, manuscripts: entityRefs,
      text_source: { type: "object" }, url: { type: "string", format: "uri" }, launched: D, closed: D, languages: strs, publisher: entityRef, archive_url: { type: "string", format: "uri" },
      orientation: { type: "object", additionalProperties: false, properties: { value: str, basis: enm(["self-described", "documented"]) } },
      content_type: enm(["scripture", "hadith", "fatwa", "library", "education", "news", "community", "children", "academic", "apologetics", "criticism"]),
      // docs/plan/25 (khutab and durus): a sermon or lesson is delivered, not only written
      sermon_type: enm(sermonType),
      delivered: { type: "object", additionalProperties: false, required: ["by"], properties: {
        by: entityRef, co_speakers: entityRefs, moderator: entityRef } },
      host: entityRef,
      audience: L,
      occasion: entityRef,
      ruler_at_time: { type: "array", items: { type: "object", additionalProperties: false, required: ["who", "role"], properties: {
        who: entityRef, role: enm(["patron", "addressee", "named-in-dua", "subject", "opponent", "contemporary"]), sources: strs, note: str } } },
      book_studied: { type: "object", additionalProperties: false, required: ["work"], properties: { work: entityRef, range: str } },
      order: intStr,
      duration: { type: "number", exclusiveMinimum: 0, description: "minutes" },
      delivery_date_status: enm(["delivered", "uploaded", "broadcast"]),
      consequence: entityRefs,
      reception: { type: "array", items: { type: "object", required: ["kind"], properties: {
        kind: enm(["approval", "objection", "fatwa", "ban", "cut", "award", "protest", "release", "withdrawal", "other"]),
        by: str, where: strs, date: D, status: enm(claimStatus), note: str, sources: strs } } } },
    required: ["kind"],
  },
  passage: {
    properties: { work: entityRef, ref: str, unit: enm(["sura", "ayah", "hadith", "poem-line", "chapter", "other"]), sura: intStr, aya: intStr, text: str, text_search: str,
      // sura chronology (docs/plan/21 §C.6): the Cairo-edition order of revelation and its Meccan/Medinan classification
      revelation_order: intStr, revelation_place: enm(["meccan", "medinan"]),
      // poem-line passages (docs/delegation/poetry-passages-plan.md §3): classical metre and rhyme letter (rawiy)
      metre: enm(metres), rhyme: str,
      translations: { type: "object", additionalProperties: { type: "object", required: ["text"],
        properties: { text: str, translator: str, license: enm(licenses) } } },
      audio: entityRefs,
      // ordered isnad (commit 4d20f6f17): person refs only; the validator checks each one resolves
      chain: { type: "array", description: "ordered isnad as stated in the source: first narrator nearest the work; person/muhammad is the terminal when the report reaches him (marfu'), otherwise the last element is the Companion the report stops at",
        items: { type: "string", pattern: "^person/[a-z0-9][a-z0-9-]*$" }, minItems: 1 },
      // Sahih Muslim numbering (founder-delegated decision, 2 Dec 2026): `ref` is the hadithnumber of fawazahmed0/hadith-api; the standard
      // Abd al-Baqi number is the integer part of the API's arabicnumber (checked against HadeethEnc's citations, docs/delegation/gh-harvest-progress.md)
      context: L,
      // dictionary-page headwords (plan 72): root as printed and byte/character offset in the machine text
      headwords: { type: "array", description: "entries of a dictionary page (unit other): the headword root as printed and the character offset in `text` at which each entry starts; marked by a model reading the machine text, every offset checked against an exact snippet of that text",
        items: { type: "object", additionalProperties: false, required: ["root", "at"], properties: {
          root: { type: ["string", "null"] }, at: { type: "integer", minimum: 0 } } } },
      abd_al_baqi_number: intStr, arabicnumber: str, book_ref: str },
    required: ["work", "ref"],
  },
  quote: {
    properties: {
      // A museum-level saying or written quotation, not the transmitted passage itself (docs/delegation/quotes-class-proposal.md).
      // `text.original` is the short original wording; translations follow the passage pattern and their licence is explicit.
      text: { type: "object", additionalProperties: false, required: ["original"], properties: {
        original: { type: "object", additionalProperties: false, required: ["lang", "text"], properties: { lang: str, text: str } },
        translations: { type: "object", additionalProperties: { type: "object", additionalProperties: false, required: ["text", "license"],
          properties: { text: str, translator: str, license: enm(licenses) } } },
      } },
      // The epistemic heart of the record: who the words are attached to, how strongly, and in what order for that person.
      attributions: { type: "array", minItems: 1, items: { type: "object", additionalProperties: false, required: ["entity", "standing", "sources"], properties: {
        entity: { type: "string", pattern: "^person/[a-z0-9][a-z0-9-]*$" },
        standing: enm(["established", "traditional", "disputed", "misattributed", "unknown"]),
        confidence: enm(["high", "medium", "low"]),
        rank: { type: "integer", minimum: 1 },
        note: L,
        sources: sourcesReq,
      } } },
      delivery: { type: "object", additionalProperties: false, properties: {
        mode: enm(["spoken", "written", "sermon", "letter", "poem", "interview", "conversation", "testament", "other"]),
        date: D,
        place: { type: "string", pattern: "^(place|building)/[a-z0-9][a-z0-9-]*$" },
        event: { type: "string", pattern: "^event/[a-z0-9][a-z0-9-]*$" },
        audience: { type: "array", items: { type: "object", additionalProperties: false, properties: {
          entity: { type: "string", pattern: "^(person|group|polity)/[a-z0-9][a-z0-9-]*$" },
          role: enm(["questioner", "addressee", "audience", "recipient", "opponent", "other"]),
          label: L,
          sources: sourcesReq,
        }, anyOf: [{ required: ["entity"] }, { required: ["label"] }] } },
        occasion: L,
        background: L,
      } },
      // Evidence for the wording: bibliographic source first; work/passage links when the museum already holds the transmission.
      attestations: { type: "array", items: { type: "object", additionalProperties: false, required: ["source"], properties: {
        source: { type: "string", pattern: "^source/[a-z0-9][a-z0-9-]*$" },
        work: { type: "string", pattern: "^work/[a-z0-9][a-z0-9-]*$" },
        passage: { type: "string", pattern: "^passage/[a-z0-9][a-z0-9-]*$" },
        locator: str,
        form: enm(["verbatim", "translation", "paraphrase", "report"]),
        excerpt: str,
        note: L,
      } } },
      variants: { type: "array", items: { type: "object", additionalProperties: false, required: ["lang", "text"], properties: {
        lang: str, text: str, note: L, sources: sourcesReq,
      } } },
      significance: L,
    },
    required: ["text", "attributions"],
  },
  figure: {
    // Islam in Numbers Browser (docs/plan/98-numbers-browser.md): one sourced number per record. `value` or the
    // `value_min`/`value_max` pair states the count; `nature` says whether the text states it exactly, it is an
    // enumeration over a defined corpus, or a named source's estimate; a volatile figure carries `as_of`.
    properties: {
      value: { type: "number" },
      value_min: { type: "number" },
      value_max: { type: "number" },
      unit: L,
      nature: enm(["exact", "enumeration", "estimate"]),
      volatile: { type: "boolean" },
      as_of: str,
      counted: { type: "object", additionalProperties: false, required: ["label"], properties: {
        label: L,
        about: entityRefs,
      } },
      scope: { type: "object", additionalProperties: false, properties: {
        date: D,
        places: entityRefs,
      } },
      variants: { type: "array", items: { type: "object", additionalProperties: false, required: ["sources"], properties: {
        value: { type: "number" },
        value_min: { type: "number" },
        value_max: { type: "number" },
        unit: L,
        note: L,
        sources: sourcesReq,
      } } },
    },
    required: ["nature", "unit", "counted"],
  },
  concept: {
    properties: { ...kind("concept"), term: { type: "object", additionalProperties: str },
      definitions: { type: "array", items: { type: "object", required: ["text"], properties: { tradition: enm(traditions), text: L, sources: strs } } },
      parent_concept: entityRef, etymology: L, tensions: { type: "array", items: tension },
      // divine-name records (docs/plan/29-asma-browser.md): position in the enumeration and the name's lexical data
      order: intStr,
      name_meta: { type: "object", additionalProperties: false, properties: {
        transliteration: str, root: str,
        enumeration: { type: "array", items: enm(["tirmidhi", "ibn-majah", "other"]) } } },
      // calculator rows of the Hasanat and Sayyi'at Ledger (docs/plan/50-hisab-browser.md): what a text states for one deed
      reckoning: { type: "object", additionalProperties: false, required: ["effect", "unit", "basis"], properties: {
        effect: enm(["hasanat", "sayyiat", "erasure", "scale"]),
        hasanat: { type: "number" }, hasanat_max: { type: "number" }, sayyiat: { type: "number" }, erased: { type: "number" },
        degrees: { type: "number" }, unbounded: { type: "boolean" }, times: intStr,
        unit: L, result: L, basis: entityRefs } } },
    required: ["kind"],
  },
  language: {
    properties: { ...kind("language"), scripts: strs, speakers_estimate: intStr, literary_tradition_from: D, iso639: str,
      sample_media: entityRefs },
    required: ["kind"],
  },
  practice: {
    properties: { ...kind("practice"), when: L, who: L,
      where_variations: { type: "array", items: { type: "object", required: ["region", "description"], properties: { region: enm(regions), description: L } } },
      obligation: enm(["obligatory", "recommended", "cultural"]), scriptural_basis: entityRefs,
      basis: { type: "array", items: { type: "object", additionalProperties: false, required: ["value"], properties: { tradition: enm(traditions), value: enm(kinds["practice-basis"]), school: str, regions: { type: "array", items: enm(regions) }, sources: strs, note: str } } } },
    required: ["kind"],
  },
  exhibit: {
    properties: { ...kind("exhibit"), audience: strs, duration_minutes: intStr, curator: str, opened: { type: "string", format: "date" },
      prerequisites: entityRefs,
      goal: L, path_kind: enm(["era", "personalities", "events", "ideas", "places", "texts", "art", "culture", "hard-question", "starter"]),
      level: enm(["intro", "standard", "deep"]),
      outcomes: { type: "array", items: { type: "object", required: ["text"], properties: { text: L, steps: { type: "array", items: intStr } } } },
      next: entityRefs,
      rooms: { type: "array", items: { type: "object", required: ["title"], properties: { title: L, body: L, features: entityRefs, media: entityRefs,
        depth: enm(["brief", "standard", "deep"]), optional: { type: "boolean" }, why_next: L, branch_of: intStr } } },
      // Curriculum pathways (docs/delegation/education-master-plan.md §5 E2): the mapping a teacher reads, in the museum's own
      // words, never copied from the Ministry document; `course` is the Ministry code (CHW3M) or "G4-SS" where none exists.
      curriculum: { type: "object", additionalProperties: false, required: ["jurisdiction", "course", "grade", "strand", "expectation"],
        properties: { jurisdiction: enm(["on-ca"]), course: { type: "string", pattern: "^(G[1-8]-[A-Z]{2,4}|[A-Z]{3}[1-4][A-Z])$" }, course_title: L, grade: { type: "string", pattern: "^([1-9]|1[0-2])$" },
          strand: { type: "string", pattern: "^[A-F]$" }, strand_title: L, expectations: { type: "array", items: { type: "string", pattern: "^[A-F][1-4]$" }, minItems: 1 },
          expectation: L, document: str, verified: { type: "string", format: "date" } } },
      // Mastery check (plan §5 E2): five questions, four options each, the index of the right one, and the step that teaches it.
      quiz: { type: "array", minItems: 5, maxItems: 5, items: { type: "object", required: ["q", "options", "answer", "teaches"], additionalProperties: false,
        properties: { q: L, options: { type: "array", minItems: 4, maxItems: 4, items: L }, answer: { type: "integer", minimum: 0, maximum: 3 }, teaches: intStr } } },
      // The student worksheet of a lesson pathway (one prompt per line, printed with writing lines).
      worksheet: { type: "array", minItems: 1, items: { type: "object", required: ["prompt"], properties: { prompt: L, steps: { type: "array", items: intStr } } } } },
    required: ["kind"],
  },
  question: {
    properties: { question: L, short_answer: L, long_answer: L, related: entityRefs, audience: strs, tensions: { type: "array", items: tension } },
    required: ["question"],
  },
  source: {
    properties: { ...kind("source"), type: str, title: str, author: { type: "array", items: { type: "object" } }, issued: { type: "object" },
      edition: { type: ["string", "integer"] }, publisher: str, URL: { type: "string", format: "uri" }, DOI: str, ISBN: str,
      language: str, reliability_note: str, open_access: { type: "boolean" } },
    required: ["kind", "type", "title"],
  },
  listing: {
    properties: { ...kind("listing"), categories: { type: "array", items: enm(listingCategories), uniqueItems: true }, made: madeBlock,
      founded: D, status_business: enm(["active", "closed", "unknown"]),
      location: { type: "object", additionalProperties: false, properties: { place: entityRef, address: L, coordinates: ref("coordinates"),
        online_only: { type: "boolean" }, serves: { type: "array", items: { type: "string", pattern: "^([a-z]{2}|global)$" } } } },
      links: { type: "object", additionalProperties: true }, languages: strs,
      certifications: { type: "array", items: { type: "object", required: ["body"], properties: { body: str, ref: str, source: str, checked: { type: "string", format: "date" } } } },
      owner_contact_on_file: { type: "boolean" }, provenance: { type: "object" } },
    required: ["kind", "categories", "made"],
  },
  screen: {
    properties: {
      format: enm(kinds["screen-format"]), relevance: enm(kinds["screen-relevance"]),
      titles: { type: "array", items: { type: "object", required: ["lang", "value"], additionalProperties: false,
        properties: { lang: str, value: str, kind: enm(["original", "transliteration", "dubbed", "release", "broadcast", "working", "alternate"]), note: str } } },
      released: D, first_broadcast: D, ramadan_season: { type: "integer" },
      countries: { type: "array", items: { type: "string", pattern: "^[a-z]{2}$" } },
      languages: { type: "object", additionalProperties: false, properties: { original: strs, dubbed: strs, subtitled: strs } },
      seasons: intStr, episodes: intStr, runtime_min: { type: "number" }, broadcaster: entityRef, part_of: entityRef,
      versions: { type: "array", items: { type: "object", properties: { lang: str, runtime_min: { type: ["number", "null"] }, note: str } } },
      depiction: { type: "object", additionalProperties: false, properties: {
        prophet: enm(["not-shown", "voice", "point-of-view", "figure-without-face", "face", "not-applicable"]),
        companions: enm(["none", "some-shown", "shown", "not-applicable"]),
        imams: enm(["not-shown", "voice", "light", "shown", "not-applicable"]), note: str } },
      approach: enm(kinds["screen-approach"]),
      reception: { type: "array", items: { type: "object", required: ["kind"], properties: {
        kind: enm(["approval", "objection", "fatwa", "ban", "cut", "award", "protest", "release", "withdrawal", "other"]),
        by: str, where: strs, date: D, status: enm(claimStatus), note: str, sources: strs } } },
      watch: { type: "array", items: { type: "object", required: ["kind", "url"], properties: {
        kind: enm(["official-free", "official-paid", "archive"]), url: { type: "string", format: "uri" }, region: strs, checked: { type: "string", format: "date" } } } },
    },
    required: ["format", "relevance", "titles"],
  },
  dataset: {
    properties: { columns: strs, rows_file: str, source: entityRef, license: enm(licenses),
      coverage: { type: "object" }, method_note: str },
    required: ["rows_file", "license"],
  },
  course: {
    properties: {
      ...kind("course"), part_of: entityRef, order: { type: "integer" },
      country: { type: "string", pattern: "^[a-z]{2}$" }, region: str, board: str, language_of_instruction: strs,
      grade_number: { type: "integer" }, subject_name: L, curriculum_ref: str,
      expectations: { type: "array", items: { type: "object", required: ["code", "text"], additionalProperties: false,
        properties: { code: str, text: L } } },
      lessons: entityRefs,
      connections: { type: "array", items: { type: "object", required: ["kind", "title", "text"], additionalProperties: false,
        properties: {
          position: enm(["before", "within", "after"]),
          kind: enm(["reflection", "story", "scholar", "invention", "career", "quran", "hadith", "place", "object"]),
          entity: entityRef, ref: str, title: L, text: L, sources: strs } } },
    },
    required: ["kind"],
  },
};

for (const c of ["object", "building", "work", "group", "event", "place", "journey"]) classProps[c].properties.jobs = jobTies;
classProps.person.properties.inventions = personInventionTies;
classProps.object.properties.inventions = inventionTie(["example-of", "tool-for", "product-of"]);
classProps.work.properties.inventions = inventionTie(["describes", "first-describes", "patent-of", "disputes"]);
classProps.building.properties.inventions = inventionTie(["site-of", "spread-to", "made-in"], { start: D });
classProps.place.properties.inventions = inventionTie(["site-of", "spread-to", "made-in"], { start: D });
classProps.event.properties.inventions = inventionTie(["first-use", "demonstration", "publication", "patent-granted"]);
classProps.concept.properties.inventions = inventionTie(["theory-of", "applied-in"]);

// Modern Islam Browser (docs/plan/26 section 3): the award class, an athlete's sports, an album's tracks, a group's scope.
classProps.award = {
  properties: {
    names: { type: "array", items: ref("name") },
    ...kind("award"),
    awarded_by: entityRef,
    since: D, until: D,
    fields: strs,
    categories: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "label"], properties: {
      id: { type: "string", pattern: "^[a-z0-9][a-z0-9-]*$" }, label: L, since: D, until: D, note: str } } },
    country: { type: "string", pattern: "^[a-z]{2}$" },
    recurs: str,
    ceremony: entityRef,
    laureate: { type: "boolean", description: "Winners of a laureate award also appear in the browser's achievements section." },
    links: { type: "object", additionalProperties: true },
  },
  required: ["kind"],
};
// Sport Browser (docs/plan/66): the named sports and contests as first-class entities — the Prophetic
// trio (horsemanship, swimming, archery), wrestling and strength, races and wagered contests, games and
// field sports of the tradition, and the modern game.
classProps.sport = {
  properties: {
    names: { type: "array", items: ref("name") },
    ...kind("sport"),
    era: { type: "array", items: enm(["pre-islamic", "prophetic", "rashidun-umayyad", "abbasid", "mamluk-ayyubid", "ottoman", "colonial", "modern"]), uniqueItems: true },
    arabic_terms: { type: "array", items: str },
    furusiyya: { type: "boolean" },
    equipment: entityRefs,
    venues: entityRefs,
    notable: entityRefs,
    governing: entityRefs,
    status_today: enm(["living", "transformed", "extinct", "museum-tradition"]),
    image: entityRef,
  },
  required: ["kind"],
};
classProps.person.properties.sports = { type: "array", items: { type: "object", additionalProperties: false, required: ["sport", "sources"], properties: {
  sport: enm(modernSports), discipline: str, position: str, teams: entityRefs, national_team: { type: "string", pattern: "^[a-z]{2}$" },
  start: D, end: D, note: str, sources: sourcesReq } } };
classProps.person.properties.name_parts = nameParts;
classProps.person.defs = { name_part: namePart };
classProps.work.properties.tracks = { type: "array", items: { type: "object", additionalProperties: false, required: ["n", "title"], properties: {
  n: { type: "integer", minimum: 1 }, title: L, work: entityRef, duration_s: { type: "number", minimum: 0 }, lang: str, performers: entityRefs, note: str, sources: strs } } };
classProps.group.properties.scope = enm(["local", "national", "regional", "international", "virtual"]);
classProps.group.properties.countries = { type: "array", items: { type: "string", pattern: "^[a-z]{2}$" }, uniqueItems: true };

writeFileSync(new URL("_base.schema.json", root), JSON.stringify(base, null, 2) + "\n");

for (const c of CLASSES) {
  const spec = classProps[c];
  const schema = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: `${c}.schema.json`,
    title: `Museum entity: ${c}`,
    allOf: [{ $ref: "_base.schema.json" }],
    type: "object",
    properties: { class: { const: c }, ...spec.properties },
    ...(spec.required ? { required: spec.required } : {}),
    // base properties are allowed through the allOf; class-specific typos are caught here:
    unevaluatedProperties: false,
    ...(spec.defs ? { $defs: spec.defs } : {}),
  };
  writeFileSync(new URL(`${c}.schema.json`, root), JSON.stringify(schema, null, 2) + "\n");
}
console.log(`wrote _base + ${CLASSES.length} class schemas`);
