// Writes the static JSON API (docs/plan/09 §6) to site/public/api/v1/ from the compiled graph.
//   /api/v1/<class>/<slug>.json   full entity     /api/v1/<class>/index.json   compact index
//   /api/v1/graph/nodes.ndjson, edges.ndjson      /api/v1/meta/coverage.json, meta/index.json
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Compiled, Node } from "./build-graph.js";
import { CLASSES, p } from "./lib.js";
import { buildRelated } from "./derive.js";
import { wingCounts } from "./wings.js";
import { festivityApiData } from "./festivities.js";
import { primaryYear, recordOfNode, SECTION_IDS, sectionsOf, taxonomy as modernTaxonomy, yearsOf, WINDOW_START_YEAR } from "./modern/sections.js";
import { reachFormula, reachIndex, REACH_LISTS } from "./modern/reach.js";
import { companionIndex, decadeKey } from "./companions.js";
import { DREAM_TAG, dreamCorpusOf, dreamTagSection, isDreamPassage } from "./dreams.js";
import { ARABIYYA_TAG, arabiyyaCorpusOf, arabiyyaTagSection, isArabiyyaPassage } from "./arabiyya.js";
import { madhahibMembers } from "./madhahib.js";
import { umamMembers, umamMentionCounts } from "./umam.js";
import { ULAMA_TAG, isUlamaPerson, isUlamaPassage, ulamaCategoriesOf, ulamaPersonSection, ulamaCorpusOf, ulamaTagSection, ulamaTagTopics, ulamaNameMatches } from "./ulama.js";
import { BAYT_TAG, baytCorpusOf, baytTagSection, isBaytPassage } from "./bayt.js";
import { MAGIC_TAG, magicCorpusOf, magicTagSection, magicTagTopics, isMagicPassage, magicTopicsOf } from "./magic.js";
import { QIRAAT_TAG, qiraatCorpusOf, qiraatTagSection, qiraatTagTopics, isQiraatPassage, qiraatTopicsOf } from "./qiraat.js";
import { TAJWID_TAG, tajwidCorpusOf, tajwidTagSection, tajwidTagTopics, isTajwidPassage, tajwidTopicsOf } from "./tajwid.js";
import { WASAYA_TAG, wasayaCorpusOf, wasayaTagSection, wasayaTagTopics, isWasayaPassage, wasayaTopicsOf } from "./wasaya.js";
import { COSMOS_TAG, cosmosCorpusOf, cosmosTagSection, cosmosTagTopics, isCosmosPassage, cosmosTopicsOf } from "./cosmos.js";
import { ESCH_TAG, eschCorpusOf, eschTagSection, eschTagTopics, isEschatologyPassage, eschatologyTopicsOf, signStepOf } from "./eschatology.js";
import { MESSENGERS_TAG, MESSENGER_SECTIONS, MESSENGER_SUBJECTS, MESSENGER_SUBJECT_SET, messengerTopicsOf, messengerCorpusOf, messengerTagSection, type MessengerTopic } from "./messengers.js";
import { ANSAB_TAG, ANSAB_SECTIONS, ANSAB_SUBJECTS, ANSAB_SUBJECT_SET, ansabTopicsOf, ansabCorpusOf, ansabSectionOf, type AnsabTopic } from "./ansab.js";
import { QURUN_TAG, QURUN_SECTIONS, QURUN_SUBJECTS, QURUN_SUBJECT_SET, QURUN_TOPIC_KIND, QURUN_TOPIC_SUBJECTS, qurunTopicsOf, qurunCorpusOf, qurunTagSection, type QurunTopic } from "./qurun.js";
import { MIRACLES_TAG, MIRACLE_SECTIONS, MIRACLE_SUBJECTS, MIRACLE_SUBJECT_SET, MIRACLE_TOPIC_KIND, MIRACLE_TOPIC_SUBJECTS, miracleTopicsOf, miracleCorpusOf, miracleTagSection, type MiracleTopic } from "./miracles.js";
import { DUA_TAG, duaCorpusOf, duaKindOf, duaOccasionOf, duaSignalsOf, duaTagSection, isDuaPassage, type DuaKind } from "./dua.js";
import { AKHLAQ_TAG, akhlaqCorpusOf, akhlaqKindOf, akhlaqKindsOf, akhlaqSignalsOf, akhlaqTagSection, akhlaqTagTopics, akhlaqTopicsOf, akhlaqTracksOf, isAkhlaqPassage, type AkhlaqKind } from "./akhlaq.js";
import { IBADAT_TAG, ibadatCorpusOf, ibadatKindOf, ibadatSignalsOf, ibadatTagSection, ibadatTagTopics, ibadatTopicsOf, isIbadatPassage, type IbadatKind } from "./ibadat.js";
import { NUBUWAT_TAG, nubuwatCorpusOf, nubuwatTagSection, nubuwatTagTopics, isNubuwatPassage, nubuwatTopicsOf } from "./nubuwat.js";
import { SAYYIAT_TAG, sayyiatCorpusOf, sayyiatKindOf, sayyiatSignalsOf, sayyiatTagSection, isSayyiatPassage, type SayyiatKind } from "./sayyiat.js";
import { HALAL_TAG, halalCorpusOf, halalKindOf, halalSignalsOf, halalSubjectsOf, halalTagSection, isHalalPassage } from "./halal.js";
import { ARKAN_TAG, arkanCorpusOf, arkanSignalsOf, arkanTopicsOf, isArkanPassage } from "./arkan.js";
import { AHKAM_TAG, ahkamCorpusOf, ahkamSignalsOf, ahkamTopicsOf, isAhkamPassage } from "./ahkam.js";
import { HUDUD_TAG, hududCorpusOf, hududKindOf, hududSignalsOf, hududTagSection, isHududPassage } from "./hudud.js";
import { HISAB_TAG, hisabCorpusOf, hisabKindsOf, hisabSignalsOf, isHisabPassage, reckoningOf } from "./hisab.js";
import { NUMBERS_TAG, figureSectionOf } from "./figures.js";
import { MUQATTAAT_COMBINATIONS, muqattaatInterpretationsFor } from "./muqattaat.js";
import { HASANAT_TAG, hasanatCorpusOf, hasanatKindOf, hasanatSignalsOf, hasanatTagSection, isHasanatPassage, type HasanatKind } from "./hasanat.js";
import { JANNA_TAG, jannaCorpusOf, jannaKindOf, jannaSignalsOf, jannaTagSection, isJannaPassage, type JannaKind } from "./janna.js";
import { MUKATABAT_TAG, mukatabatCorpusOf, mukatabatKindOf, mukatabatSenderOf, mukatabatSignalsOf, mukatabatTagSection, mukatabatTagSender, isMukatabatPassage } from "./mukatabat.js";
import { NUZUL_TAG, nuzulCorpusOf, nuzulKindOf, nuzulNarratorOf, nuzulSignalsOf, nuzulTagSection, nuzulTagNarrator, isNuzulPassage } from "./nuzul.js";
import { RITHA_TAG, rithaCorpusOf, rithaKindOf, rithaSignalsOf, rithaTagKind, rithaTagSection, isRithaPassage } from "./ritha.js";
import { JUHA_TAG, isJuhaPassage, juhaCorpusOf, juhaKindOf, juhaSignalsOf, juhaTagKind, juhaTagSection } from "./juha.js";
import { MUNAZARAT_TAG, munazaratCorpusOf, munazaratKindOf, munazaratOpponentOf, munazaratSignalsOf, munazaratTagSection, munazaratTagOpponent, isMunazaratPassage } from "./munazarat.js";
import { NAR_TAG, narKindOf, narSectionOf, narSignalsOf, narTagSection, isNarPassage } from "./nar.js";
import { QIYAMA_TAG, qiyamaCorpusOf, qiyamaKindOf, qiyamaSignalsOf, qiyamaTagSection, isQiyamaPassage, type QiyamaKind } from "./qiyama.js";
import { TIBB_TAG, tibbCorpusOf, tibbSignalsOf, tibbTagSection, tibbTagTopics, tibbTopicsOfSignals } from "./tibb.js";
import { USRA_TAG, usraCorpusOf, usraSignalsOf, usraTagSection, usraTopicsOf, isUsraPassage } from "./usra.js";
import { UBUWWA_TAG, ubuwwaCorpusOf, ubuwwaSignalsOf, ubuwwaTagSection, ubuwwaTopicsOf, isUbuwwaPassage } from "./ubuwwa.js";
import { UKHUWWA_TAG, ukhuwwaCorpusOf, ukhuwwaSignalsOf, ukhuwwaTagSection, ukhuwwaTopicsOf, isUkhuwwaPassage } from "./ukhuwwa.js";
import { UMUMA_TAG, umumaCorpusOf, umumaSignalsOf, umumaTagSection, umumaTopicsOf, isUmumaPassage } from "./umuma.js";
import { SPORT_TAG, sportCorpusOf, sportSignalsOf, sportTagSection, sportTopicsOf, isSportPassage } from "./sport.js";
import { SHELVES } from "./shelves.js";
import { BUNUWWA_TAG, bunuwwaCorpusOf, bunuwwaSignalsOf, bunuwwaTagSection, bunuwwaTopicsOf, isBunuwwaPassage } from "./bunuwwa.js";
import { IE_TAG, ieCorpusOf, ieSignalsOf, ieTagSection, ieTagTopics, ieTopicsOf, isIslamicEconomyPassage } from "./islamic-economy.js";
import { TRADE_TAG, isTradePassage, tradeCorpusOf, tradeSignalsOf, tradeTagSection, tradeTagTopics, tradeTopicsOf } from "./trade.js";
import { isGhazwaNode, MUHAMMAD } from "./ghazwa.js";
import { PLACES_TAG, PLACE_CORPORA, placeCorpusOf, placeSectionOf, type PlaceCorpus } from "./places.js";
import { existsSync, readdirSync } from "node:fs";
import { canonSearchIndex } from "./search-canon.js";
import { buildSynonyms } from "./derive.js";
import { shardFile } from "./api-shards.js";

const OUT = p("site", "public", "api", "v1");
/** Every file written, relative to /api/v1/: the API's own index (index.json) is this list, so it cannot name a file that does not exist. */
const written: string[] = [];
// Transcript-mining markers ("(needs_source: …)", isolate-wrapped or not) are notes for editors. They stay in the data
// files and never ship: not on a page (site/src/lib/graph.ts stripNeedsSource) and, since the audit of 13 November 2026
// (S17), not in any API file. A marker sits inside a JSON string, so taking the parenthetical out keeps the JSON valid.
const NEEDS_SOURCE_JSON = /\s*\u2066?\(\s*needs_source(?:[^()"\\]|\\.|\([^()"\\]*\))*\)\u2069?|[;,]?\s*\bneeds_source\b:?[^"\\]*/g;
const write = (rel: string, body: string) => {
  const f = `${OUT}/${rel}`;
  mkdirSync(dirname(f), { recursive: true });
  const clean = body.includes("needs_source") ? body.replace(NEEDS_SOURCE_JSON, "") : body;
  if (clean.includes("needs_source")) throw new Error(`api/v1/${rel} would ship a needs_source marker`);
  writeFileSync(f, clean);
  written.push(rel);
};

/**
 * Succession chains from the graph's own `successor_of` edges (audit S19): every such edge, and the maximal runs in
 * which each link has one predecessor and one successor, earliest first. A record that several succeed, or that
 * succeeds several, ends a run; those branch points are all in `edges`. Nothing is inferred: no edge, no link.
 */
export function successionChains(c: Compiled) {
  const real = new Set(c.nodes.filter((n) => !n.stub).map((n) => n.id));
  const edges = c.edges.filter((e) => !e.inverse && e.type === "successor_of" && real.has(e.from) && real.has(e.to))
    .map((e) => ({ successor: e.from, predecessor: e.to, sources: (e as any).sources ?? [] }))
    .sort((a, b) => a.predecessor.localeCompare(b.predecessor) || a.successor.localeCompare(b.successor));
  const next = new Map<string, string[]>(), prev = new Map<string, string[]>();
  for (const e of edges) { (next.get(e.predecessor) ?? next.set(e.predecessor, []).get(e.predecessor)!).push(e.successor); (prev.get(e.successor) ?? prev.set(e.successor, []).get(e.successor)!).push(e.predecessor); }
  const linear = (id: string) => (next.get(id)?.length ?? 0) === 1 && (prev.get(next.get(id)![0])?.length ?? 0) === 1;
  const chains: string[][] = [];
  const starts = [...new Set(edges.map((e) => e.predecessor))].filter((id) => !((prev.get(id)?.length ?? 0) === 1 && linear(prev.get(id)![0]))).sort();
  for (const s of starts) for (const first of next.get(s) ?? []) {
    const run = [s, first];
    const seen = new Set(run);
    while (linear(run[run.length - 1]) && (prev.get(run[run.length - 1])?.length ?? 0) === 1) { const n = next.get(run[run.length - 1])![0]; if (seen.has(n)) break; run.push(n); seen.add(n); }
    chains.push(run);
  }
  return { generated: c.generated, feature: "succession-chains", predicate: "successor_of", edge_count: edges.length, chain_count: chains.length, chains, edges,
    see_also: { caliphates: "/api/v1/khulafa/chains.json", inventions: "/api/v1/inventions/chains.json" } };
}

const compact = (n: Node) => ({
  id: n.id, class: n.class, label: n.label, summary: n.summary, wings: n.wings, regions: n.regions,
  born: n.data.born, died: n.data.died, date: n.data.date, start: n.data.start, end: n.data.end,
  coordinates: n.coordinates, wikidata: n.data.external_ids?.wikidata, status: n.data.status?.review,
});

import { readFileSync as rf } from "node:fs";
import { parse as yparse } from "yaml";
import { readBigJson } from "./lib/graph-file.mjs";
function themeIndex(c: Compiled) {
  const themes: any[] = yparse(rf(p("schema", "enums", "themes.yaml"), "utf8"));
  return themes.map((t) => ({ ...t, entries: c.nodes.filter((n) => !n.stub && n.themes.includes(t.id)).map((n) => n.id) }));
}

export function inventionApiData(c: Compiled) {
  const byId = new Map(c.nodes.map((node) => [node.id, node]));
  const inventions = c.nodes.filter((node) => !node.stub && node.class === "invention").sort((a, b) => a.id.localeCompare(b.id));
  const taxonomy = yparse(rf(p("docs", "inventions", "taxonomy.yaml"), "utf8"));
  const items = inventions.map((node) => {
    const data = node.data;
    const place = data.origin?.place ? byId.get(data.origin.place) : undefined;
    return {
      id: node.id, slug: node.slug, label: node.label, summary: node.summary, domain: data.domain, kind: data.kind,
      disciplines: data.disciplines, era: data.era, makers: data.makers, attribution: data.attribution,
      origin: { ...data.origin, coordinates: place?.coordinates }, spread: data.spread, precursors: data.precursors,
      dependents: data.dependents, described_in: data.described_in, examples: data.examples, sites: data.sites,
      concepts: data.concepts, today: data.today, media: data.media, significance: data.impact?.significance,
      status: data.status?.review,
    };
  });

  const chainNodes = new Map<string, Record<string, unknown>>();
  const chainEdges = new Map<string, Record<string, unknown>>();
  const addInventionNode = (id: string) => {
    const node = byId.get(id);
    if (!node || node.class !== "invention") return;
    chainNodes.set(id, {
      id, class: "invention", label: node.label, domain: node.data.domain, era: node.data.era?.origins,
      external: false, stub: node.stub || undefined,
    });
  };
  const addExternalNode = (label: Record<string, string>) => {
    const name = (label.en ?? label.ar).normalize("NFKC").trim().toLowerCase();
    const id = `external:${encodeURIComponent(name)}`;
    if (!chainNodes.has(id)) chainNodes.set(id, { id, class: "external", label, external: true });
    return id;
  };
  const addChainEdge = (from: string, to: string, item: Record<string, any>) => {
    const key = `${from}|${to}|built_on`;
    const previous = chainEdges.get(key) as { sources?: string[]; notes?: string[] } | undefined;
    const sources = [...new Set([...(previous?.sources ?? []), ...(item.sources ?? [])])].sort();
    const notes = [...new Set([...(previous?.notes ?? []), ...(item.note ? [item.note] : [])])].sort();
    chainEdges.set(key, { from, to, type: "built_on", derived: true, sources, ...(notes.length ? { notes } : {}) });
  };

  for (const node of inventions) {
    addInventionNode(node.id);
    for (const item of node.data.precursors ?? []) {
      const target = item.invention;
      if (target) {
        addInventionNode(target);
        addChainEdge(node.id, target, item);
      } else if (item.external) addChainEdge(node.id, addExternalNode(item.external), item);
    }
    for (const item of node.data.dependents ?? []) {
      const source = item.invention;
      if (source) {
        addInventionNode(source);
        addChainEdge(source, node.id, item);
      } else if (item.external) addChainEdge(addExternalNode(item.external), node.id, item);
    }
  }
  return {
    inventions: {
      generated: c.generated,
      filters: { domains: taxonomy.domains, eras: taxonomy.eras },
      items,
    },
    chains: {
      generated: c.generated,
      nodes: [...chainNodes.values()].sort((a, b) => String(a.id).localeCompare(String(b.id))),
      edges: [...chainEdges.values()].sort((a, b) => String(a.from).localeCompare(String(b.from)) || String(a.to).localeCompare(String(b.to))),
    },
  };
}

/**
 * Modern Islam Browser (docs/plan/26 section 4.1): one file per derived section, one per year, the reach indices and a
 * sections index. Built from the compiled graph; empty-capable until records exist. No runtime computation.
 */
export function modernApiData(c: Compiled) {
  const real = c.nodes.filter((n) => !n.stub);
  const records = real.map(recordOfNode);
  const awardsById = new Map(records.filter((r) => r.class === "award").map((r) => [r.id as string, r]));
  const byId = new Map(real.map((n) => [n.id, n]));
  const item = (id: string, sections: string[]) => {
    const n = byId.get(id)!;
    const d = n.data;
    return {
      ...compact(n), sections, kind: n.class === "screen" ? d.format : d.kind, year: primaryYear(recordOfNode(n)),
      countries: d.countries ?? (d.country ? [d.country] : undefined), languages: d.languages,
      honours: (d.honours ?? []).length || undefined, press: (d.footprint?.press ?? []).length || undefined,
      wikipedia_languages: d.footprint?.wikipedia?.languages?.length || undefined,
      horizon: d.horizon ? { stage: d.horizon.stage, expected: d.horizon.expected } : undefined,
      updated: n.updated,
    };
  };
  const sections: Record<string, ReturnType<typeof item>[]> = Object.fromEntries(SECTION_IDS.map((s) => [s, []]));
  const years = new Map<number, ReturnType<typeof item>[]>();
  const current = new Date(c.generated).getUTCFullYear();
  for (const r of records) {
    const s = sectionsOf(r, awardsById);
    if (!s.length) continue;
    const row = item(r.id as string, s);
    for (const section of s) sections[section].push(row);
    for (const y of yearsOf(r)) if (y >= WINDOW_START_YEAR && y <= current + 20) { if (!years.has(y)) years.set(y, []); years.get(y)!.push(row); }
  }
  const sortRows = (rows: ReturnType<typeof item>[]) => rows.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.id.localeCompare(b.id));
  for (const rows of Object.values(sections)) sortRows(rows);
  for (const rows of years.values()) sortRows(rows);
  const top = Object.fromEntries(Object.keys(REACH_LISTS).map((list) => [list, reachIndex(list, records, awardsById)]));
  return {
    index: {
      generated: c.generated, window: { start: WINDOW_START_YEAR, end: current },
      sections: modernTaxonomy.sections.map((s) => ({ id: s.id, label: s.label, count: sections[s.id].length, facets: s.facets })),
      years: [...years.keys()].sort((a, b) => a - b).map((y) => ({ year: y, count: years.get(y)!.length })),
      lists: Object.fromEntries(Object.entries(top).map(([k, v]) => [k, v.length])),
    },
    sections, years, top,
  };
}

/**
 * One export per browser or explorer (AGENTS.md, "every feature is graph, API and search"; register docs/site/browsers.md):
 * the records the feature's pages show, with their compact row, the listed data fields and every edge from the record.
 * Static, built with the site; empty-capable.
 */
/**
 * Khulafa Browser (docs/plan/30): the caliphate chains. A caliph is a person whose story_roles carry a
 * reign (role: ruler or rival-claimant) toward one of the caliphate polities; each chain is ordered by reign start.
 */
export function khulafaChains(c: Compiled) {
  const CALIPHATES = ["polity/rashidun-caliphate", "polity/umayyad-caliphate", "polity/umayyads-of-cordoba",
    "polity/abbasid-caliphate", "polity/abbasid-caliphate-cairo", "polity/fatimid-caliphate", "polity/almohad-caliphate",
    "polity/ottoman-empire", "polity/sokoto-caliphate", "polity/zubayrid-caliphate", "polity/hammudid-caliphate", "polity/sharifian-caliphate"];
  const set = new Set(CALIPHATES);
  const chains: Record<string, { order: number; person: string; start?: string; end?: string; role: string }[]> = {};
  for (const n of c.nodes.filter((n) => !n.stub && n.class === "person")) {
    const r = ((n.data.story_roles ?? []) as any[]).find((x) => ["ruler", "rival-claimant"].includes(x.role) && set.has(x.toward));
    if (!r) continue;
    (chains[r.toward] ??= []).push({ order: 0, person: n.id, start: r.start?.edtf, end: r.end?.edtf, role: r.role });
  }
  for (const list of Object.values(chains)) {
    list.sort((a, b) => String(a.start ?? "").localeCompare(String(b.start ?? "")));
    list.forEach((x, i) => { x.order = i + 1; });
  }
  return { generated: c.generated, feature: "khulafa-browser", chains };
}

const FEATURE_EXPORTS: { file: string; feature: string; pick: (n: Node) => boolean; fields: string[]; extra?: (n: Node, edgesFrom: Map<string, { type: string; to: string }[]>, byId?: Map<string, Node>) => Record<string, unknown> }[] = [
  { file: "jobs.json", feature: "job-browser", pick: (n) => n.class === "job",
    fields: ["kind", "domain", "hirfa", "era", "broader", "regions", "organization", "training"] },
  { file: "qudsi.json", feature: "hadith-qudsi-browser", pick: (n) => n.class === "passage" && n.tags.includes("hadith-qudsi"),
    fields: ["work", "ref", "unit", "text"] },
  { file: "fatwa.json", feature: "fatwa-explorer", pick: (n) => n.class === "work" && ["fatwa", "fatwa-collection"].includes(n.data.kind),
    fields: ["kind", "publisher", "url", "languages", "language", "composed", "content_type", "ruler_at_time", "collection_type", "fiqh_area", "asker_role", "form"] },
  { file: "khutab.json", feature: "khutab-durus-explorer", pick: (n) => n.class === "work" && ["sermon", "lecture", "lecture-series"].includes(n.data.kind),
    fields: ["kind", "delivered", "host", "occasion", "audience", "order", "composed", "delivery_date_status", "book_studied", "sermon_type", "language", "genre", "duration"] },
  { file: "tafsir.json", feature: "tafsir-browser", pick: (n) => n.class === "work" && (n.data.kind === "tafsir-volume" || n.data.kind === "tafsir" || n.id === "work/jami-al-bayan"),
    fields: ["kind"],
    // a volume is one printed part of one commentary, never a commentary of its own: say so in the row, so a list of
    // sixteen volumes is not read as sixteen works (`role`), and name the commentary it belongs to (`volume_of`)
    extra: (n, ef) => ({
      role: n.data.kind === "tafsir-volume" ? "volume" : "commentary",
      volume_of: n.data.kind === "tafsir-volume" ? ((ef.get(n.id) ?? []).find((e) => e.type === "part_of")?.to ?? null) : null,
      verses_covered: (ef.get(n.id) ?? []).filter((e) => e.type === "about" && /^passage\/quran-\d+-\d+$/.test(e.to)).length,
    }) },
  { file: "poetry.json", feature: "poetry", pick: (n) => n.class === "work" && ["poem", "diwan"].includes(n.data.kind),
    fields: ["kind", "authors", "language", "languages", "genre", "metre", "composed"] },
  { file: "asma.json", feature: "asma-browser", pick: (n) => n.class === "concept" && n.data.kind === "divine-name",
    fields: ["kind", "order", "name_meta"] },
  { file: "battles.json", feature: "battles-browser", pick: (n) => n.class === "event" && ["battle", "siege", "conquest", "war", "campaign", "raid", "revolt", "civil-war", "skirmish", "naval-battle", "mutiny"].includes(n.data.kind),
    fields: ["kind", "sides", "outcome", "casualties", "significance", "map", "part_of"],
    extra: (n, ef) => ({ periods: n.periods, themes: n.themes,
      ghazwa: isGhazwaNode(n, (ef.get(n.id) ?? []).some((e) => e.type === "had_participant" && e.to === MUHAMMAD)) }) },
  { file: "khulafa.json", feature: "khulafa-browser", pick: (n) => n.class === "person" && (n.data.roles ?? []).includes("caliph"),
    fields: ["roles", "story_roles"] },
  { file: "ghayb.json", feature: "ghayb-browser", pick: (n) => n.tags.includes("ghayb-browser"),
    fields: ["kind", "wings", "themes", "tags"] },
  { file: "maajim.json", feature: "maajim-browser", pick: (n) => n.tags.includes("maajim-browser"),
    fields: ["kind", "genre", "authors", "wings", "themes", "tags"] },
  { file: "maajim-sihah.json", feature: "maajim-sihah-bulaq", pick: (n) => n.tags.includes("maajim-sihah-bulaq"),
    fields: ["unit", "work", "ref", "headwords", "tags"] },
  { file: "nature.json", feature: "nature-browser", pick: (n) => n.tags.includes("nature-browser"),
    fields: ["kind", "wings", "themes", "tags"] },
  { file: "angels.json", feature: "angels-browser", pick: (n) => n.tags.includes("angels-browser"),
    fields: ["kind", "wings", "themes", "tags"] },
  { file: "arabiyya.json", feature: "arabiyya-browser",
    pick: (n) => n.tags.includes(ARABIYYA_TAG) || isArabiyyaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "genre", "authors", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? arabiyyaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : arabiyyaTagSection(n),
    }) },
  { file: "dreams.json", feature: "dream-browser",
    pick: (n) => n.tags.includes(DREAM_TAG) || isDreamPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? dreamCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : dreamTagSection(n),
    }) },
  { file: "duas.json", feature: "dua-browser",
    pick: (n) => n.tags.includes(DUA_TAG) || isDuaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? duaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : duaTagSection(n),
      dua_kind: n.class === "passage" ? duaKindOf(n) : null,
      occasion: duaOccasionOf(n),
      signals: n.class === "passage" ? duaSignalsOf(n) : [],
    }) },
  { file: "akhlaq.json", feature: "akhlaq-browser",
    pick: (n) => n.tags.includes(AKHLAQ_TAG) || isAkhlaqPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? akhlaqCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : akhlaqTagSection(n),
      akhlaq_kind: n.class === "passage" ? akhlaqKindOf(n) : null,
      kinds: n.class === "passage" ? akhlaqKindsOf(n) : [],
      tracks: n.class === "passage" ? akhlaqTracksOf(n) : [],
      topics: n.class === "passage" ? akhlaqTopicsOf(n) : akhlaqTagTopics(n),
      signals: n.class === "passage" ? akhlaqSignalsOf(n) : [],
    }) },
  { file: "ibadat.json", feature: "ibadat-browser",
    pick: (n) => n.tags.includes(IBADAT_TAG) || isIbadatPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? ibadatCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : ibadatTagSection(n),
      ibadat_kind: n.class === "passage" ? ibadatKindOf(n) : null,
      topics: n.class === "passage" ? ibadatTopicsOf(n) : ibadatTagTopics(n),
      signals: n.class === "passage" ? ibadatSignalsOf(n) : [],
    }) },
  { file: "nar.json", feature: "nar-browser",
    pick: (n) => n.tags.includes(NAR_TAG) || isNarPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? narSectionOf(n, byId?.get(n.data.work as string)?.data.genre as string[] | undefined)
        : narTagSection(n),
      nar_kind: n.class === "passage" ? narKindOf(n) : null,
      signals: n.class === "passage" ? narSignalsOf(n) : [],
    }) },
  { file: "nubuwat.json", feature: "nubuwat-browser",
    pick: (n) => n.tags.includes(NUBUWAT_TAG) || isNubuwatPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? nubuwatCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : nubuwatTagSection(n),
      topics: n.class === "passage" ? nubuwatTopicsOf(n) : nubuwatTagTopics(n),
    }) },
  { file: "islamic-economy.json", feature: "islamic-economy-browser",
    pick: (n) => n.tags.includes(IE_TAG) || isIslamicEconomyPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? ieCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : ieTagSection(n),
      topics: n.class === "passage" ? ieTopicsOf(n) : ieTagTopics(n),
      signals: n.class === "passage" ? ieSignalsOf(n) : [],
    }) },
  { file: "trade.json", feature: "trade-browser",
    pick: (n) => n.tags.includes(TRADE_TAG) || isTradePassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? tradeCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : tradeTagSection(n),
      topics: n.class === "passage" ? tradeTopicsOf(n) : tradeTagTopics(n),
      signals: n.class === "passage" ? tradeSignalsOf(n) : [],
    }) },
  { file: "hasanats.json", feature: "hasanat-browser",
    pick: (n) => n.tags.includes(HASANAT_TAG) || isHasanatPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? hasanatCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : hasanatTagSection(n),
      hasanat_kind: n.class === "passage" ? hasanatKindOf(n) : null,
      signals: n.class === "passage" ? hasanatSignalsOf(n) : [],
    }) },
  { file: "jannas.json", feature: "janna-browser",
    pick: (n) => n.tags.includes(JANNA_TAG) || isJannaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? jannaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : jannaTagSection(n),
      janna_kind: n.class === "passage" ? jannaKindOf(n) : null,
      signals: n.class === "passage" ? jannaSignalsOf(n) : [],
    }) },
  { file: "qiyama.json", feature: "qiyama-browser",
    pick: (n) => n.tags.includes(QIYAMA_TAG) || isQiyamaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? qiyamaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : qiyamaTagSection(n),
      qiyama_kind: n.class === "passage" ? qiyamaKindOf(n) : null,
      signals: n.class === "passage" ? qiyamaSignalsOf(n) : [],
    }) },
  { file: "tibb.json", feature: "tibb-browser",
    pick: (n) => n.tags.includes(TIBB_TAG) || tibbSignalsOf(n).length > 0,
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => {
      const signals = n.class === "passage" ? tibbSignalsOf(n) : [];
      return {
        section: n.class === "passage"
          ? tibbCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
          : tibbTagSection(n),
        topics: n.class === "passage" ? [...new Set([...tibbTopicsOfSignals(signals), ...tibbTagTopics(n)])] : tibbTagTopics(n),
        signals,
      };
    } },
  { file: "usra.json", feature: "usra-browser",
    pick: (n) => n.tags.includes(USRA_TAG) || isUsraPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? usraCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : usraTagSection(n),
      topics: n.class === "passage" ? usraTopicsOf(n) : [],
      signals: n.class === "passage" ? usraSignalsOf(n) : [],
    }) },
  { file: "ubuwwa.json", feature: "ubuwwa-browser",
    pick: (n) => n.tags.includes(UBUWWA_TAG) || isUbuwwaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? ubuwwaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : ubuwwaTagSection(n),
      topics: n.class === "passage" ? ubuwwaTopicsOf(n) : [],
      signals: n.class === "passage" ? ubuwwaSignalsOf(n) : [],
    }) },
  { file: "ukhuwwa.json", feature: "ukhuwwa-browser",
    pick: (n) => n.tags.includes(UKHUWWA_TAG) || isUkhuwwaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? ukhuwwaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : ukhuwwaTagSection(n),
      topics: n.class === "passage" ? ukhuwwaTopicsOf(n) : [],
      signals: n.class === "passage" ? ukhuwwaSignalsOf(n) : [],
    }) },
  { file: "umuma.json", feature: "umuma-browser",
    pick: (n) => n.tags.includes(UMUMA_TAG) || isUmumaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? umumaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : umumaTagSection(n),
      topics: n.class === "passage" ? umumaTopicsOf(n) : [],
      signals: n.class === "passage" ? umumaSignalsOf(n) : [],
    }) },
  { file: "sport.json", feature: "sport-browser",
    pick: (n) => n.class === "sport" || n.tags.includes(SPORT_TAG) || isSportPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags", "era"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? sportCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : sportTagSection(n),
      topics: n.class === "passage" ? sportTopicsOf(n) : [],
      signals: n.class === "passage" ? sportSignalsOf(n) : [],
    }) },
  // The shelves wave (scripts/shelves.ts): ten class-driven browsers. Membership and the section
  // come from the spec; the tag admits curated records outside the class rule.
  { file: "imara.json", feature: "imara-browser",
    pick: SHELVES.imara.pick,
    fields: ["kind", "wings", "themes", "tags", "regions", "periods", "country", "coordinates", "external_ids"],
    extra: (n) => ({ section: SHELVES.imara.sectionOf(n) }) },
  { file: "collection.json", feature: "collection-browser",
    pick: SHELVES.collection.pick,
    fields: ["kind", "wings", "themes", "tags", "periods", "material", "culture", "external_ids"],
    extra: (n) => ({ section: SHELVES.collection.sectionOf(n) }) },
  { file: "tasawwuf.json", feature: "tasawwuf-browser",
    pick: SHELVES.tasawwuf.pick,
    fields: ["kind", "roles", "born", "died", "gender", "occupations", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.tasawwuf.sectionOf(n) }) },
  { file: "kalam.json", feature: "kalam-browser",
    pick: SHELVES.kalam.pick,
    fields: ["kind", "roles", "born", "died", "gender", "occupations", "traditions", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.kalam.sectionOf(n) }) },
  { file: "nisa.json", feature: "nisa-browser",
    pick: SHELVES.nisa.pick,
    fields: ["kind", "roles", "born", "died", "gender", "occupations", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.nisa.sectionOf(n) }) },
  { file: "uhud.json", feature: "uhud-browser",
    pick: SHELVES.uhud.pick,
    fields: ["kind", "sides", "outcome", "part_of", "roles", "born", "died", "occupations", "genre", "authors", "wings", "themes", "tags"],
    extra: (n) => ({ section: SHELVES.uhud.sectionOf(n) }) },
  { file: "maahid.json", feature: "maahid-browser",
    pick: SHELVES.maahid.pick,
    fields: ["kind", "wings", "themes", "tags", "regions", "periods", "country", "coordinates", "external_ids"],
    extra: (n) => ({ section: SHELVES.maahid.sectionOf(n) }) },
  { file: "mawt.json", feature: "mawt-browser",
    pick: SHELVES.mawt.pick,
    fields: ["kind", "wings", "themes", "tags", "regions", "periods", "country", "coordinates", "external_ids"],
    extra: (n) => ({ section: SHELVES.mawt.sectionOf(n) }) },
  { file: "ulum.json", feature: "ulum-browser",
    pick: SHELVES.ulum.pick,
    fields: ["kind", "roles", "born", "died", "gender", "occupations", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.ulum.sectionOf(n) }) },
  { file: "funun.json", feature: "funun-browser",
    pick: SHELVES.funun.pick,
    fields: ["kind", "roles", "born", "died", "gender", "occupations", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.funun.sectionOf(n) }) },
  { file: "aayad.json", feature: "aayad-browser",
    pick: SHELVES.aayad.pick,
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags", "regions", "external_ids"],
    extra: (n) => ({ section: SHELVES.aayad.sectionOf(n) }) },
  { file: "himam.json", feature: "himam-browser",
    pick: SHELVES.himam.pick,
    fields: ["kind", "roles", "born", "died", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.himam.sectionOf(n) }) },
  { file: "zakat.json", feature: "zakat-browser",
    pick: SHELVES.zakat.pick,
    fields: ["kind", "work", "ref", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.zakat.sectionOf(n) }) },
  { file: "itq.json", feature: "itq-browser",
    pick: SHELVES.itq.pick,
    fields: ["kind", "roles", "born", "died", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.itq.sectionOf(n) }) },
  { file: "hukm.json", feature: "hukm-browser",
    pick: SHELVES.hukm.pick,
    fields: ["kind", "work", "ref", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.hukm.sectionOf(n) }) },
  { file: "atfal.json", feature: "atfal-browser",
    pick: SHELVES.atfal.pick,
    fields: ["kind", "roles", "born", "died", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.atfal.sectionOf(n) }) },
  { file: "masakin.json", feature: "masakin-browser",
    pick: SHELVES.masakin.pick,
    fields: ["kind", "roles", "born", "died", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.masakin.sectionOf(n) }) },
  { file: "muamalat.json", feature: "muamalat-browser",
    pick: SHELVES.muamalat.pick,
    fields: ["kind", "work", "ref", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.muamalat.sectionOf(n) }) },
  { file: "dukhul.json", feature: "dukhul-browser",
    pick: SHELVES.dukhul.pick,
    fields: ["kind", "born", "died", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.dukhul.sectionOf(n) }) },
  { file: "maadin.json", feature: "maadin-browser",
    pick: SHELVES.maadin.pick,
    fields: ["kind", "born", "died", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.maadin.sectionOf(n) }) },
  { file: "tanmiya.json", feature: "tanmiya-browser",
    pick: SHELVES.tanmiya.pick,
    fields: ["kind", "roles", "born", "died", "wings", "themes", "tags", "external_ids"],
    extra: (n) => ({ section: SHELVES.tanmiya.sectionOf(n) }) },
  { file: "bunuwwa.json", feature: "bunuwwa-browser",
    pick: (n) => n.tags.includes(BUNUWWA_TAG) || isBunuwwaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? bunuwwaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : bunuwwaTagSection(n),
      topics: n.class === "passage" ? bunuwwaTopicsOf(n) : [],
      signals: n.class === "passage" ? bunuwwaSignalsOf(n) : [],
    }) },
  { file: "muqattaat.json", feature: "muqattaat-browser",
    pick: (n) => n.class === "concept" && n.tags.includes("muqattaat-browser"),
    fields: ["kind", "term", "parent_concept", "wings", "themes", "tags", "external_ids"],
    extra: (n) => { const combination = MUQATTAAT_COMBINATIONS.find((c) => c.concept === n.id) ?? null; return { combination, interpretations: combination ? muqattaatInterpretationsFor(combination.slug) : [] }; } },
  { file: "numbers.json", feature: "numbers-browser",
    // Islam in Numbers (docs/plan/98-numbers-browser.md): every figure record — one sourced number each — with its
    // section, its nature (exact/enumeration/estimate), its variants and its as-of date where the figure is volatile.
    pick: (n) => n.class === "figure" && n.tags.includes(NUMBERS_TAG),
    fields: ["value", "value_min", "value_max", "unit", "nature", "volatile", "as_of", "counted", "scope", "variants", "wings", "themes", "tags"],
    extra: (n) => ({ section: figureSectionOf(n) }) },
  { file: "hisab.json", feature: "hisab-browser",
    pick: (n) => n.tags.includes(HISAB_TAG) || isHisabPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? hisabCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : "curated",
      hisab_kinds: n.class === "passage" ? hisabKindsOf(n) : reckoningOf(n) ? [reckoningOf(n)!.effect] : [],
      signals: n.class === "passage" ? hisabSignalsOf(n) : [],
      reckoning: reckoningOf(n),
    }) },
  { file: "magic.json", feature: "magic-browser",
    pick: (n) => n.tags.includes(MAGIC_TAG) || isMagicPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? magicCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : magicTagSection(n),
      topics: n.class === "passage" ? magicTopicsOf(n) : magicTagTopics(n),
    }) },
  { file: "cosmos.json", feature: "cosmos-browser",
    pick: (n) => n.tags.includes(COSMOS_TAG) || isCosmosPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? cosmosCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : cosmosTagSection(n),
      topics: n.class === "passage" ? [...new Set([...cosmosTopicsOf(n), ...cosmosTagTopics(n)])] : cosmosTagTopics(n),
    }) },
  { file: "qiraat.json", feature: "qiraat-browser",
    // the readings, the codices, the rasm, the dotting and the scripts (docs/plan/60-qiraat-browser.md): the same records the page shows
    pick: (n) => n.tags.includes(QIRAAT_TAG) || isQiraatPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? qiraatCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : qiraatTagSection(n),
      topics: n.class === "passage" ? [...new Set([...qiraatTopicsOf(n), ...qiraatTagTopics(n)])] : qiraatTagTopics(n),
    }) },
  { file: "tajwid.json", feature: "tajwid-browser",
    // tajwid and tilawah: the makharij and sifat, the recitation's measure and etiquette, the melodies and the teachers (docs/plan/76-tajwid-tilawah-browser.md): the same records the page shows
    pick: (n) => n.tags.includes(TAJWID_TAG) || isTajwidPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? tajwidCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : tajwidTagSection(n),
      topics: n.class === "passage" ? [...new Set([...tajwidTopicsOf(n), ...tajwidTagTopics(n)])] : tajwidTagTopics(n),
    }) },
  { file: "wasaya.json", feature: "wasaya-browser",
    // testaments, last hours, estates, relics and graves (docs/plan/62-wasaya-browser.md): the same records the page shows
    pick: (n) => n.tags.includes(WASAYA_TAG) || isWasayaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "date", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? wasayaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : wasayaTagSection(n),
      topics: n.class === "passage" ? [...new Set([...wasayaTopicsOf(n), ...wasayaTagTopics(n)])] : wasayaTagTopics(n),
    }) },
  { file: "jinn-devils.json", feature: "jinn-devils-browser",
    // the same records the page shows (site/src/lib/jinn-devils.ts), each saying which accounts it belongs to (`sections`)
    // and what it is by its own class and kind (`group`: a Companion in a report about devils is a figure, not a devil)
    pick: (n) => n.tags.includes("jinn-devils-browser") || n.tags.includes("angels-browser") || n.tags.includes("dream-browser"),
    fields: ["kind", "wings", "themes", "tags"],
    extra: (n) => ({
      sections: [...new Set([...n.tags.filter((t) => t.startsWith("jd-")).map((t) => t.slice(3)),
        ...(n.tags.includes("angels-browser") ? ["angels"] : []), ...(n.tags.includes("dream-browser") ? ["dreams"] : [])])],
      group: n.class === "concept" ? (["angel", "jinn", "devil"].includes(String(n.data.kind)) ? "beings" : "teachings")
        : n.class === "person" ? "figures" : n.class === "question" ? "questions"
        : n.class === "work" || n.class === "source" ? "works" : n.class === "event" || n.class === "journey" ? "events" : "teachings",
    }) },
  { file: "eschatology.json", feature: "eschatology-browser",
    pick: (n) => n.tags.includes(ESCH_TAG) || isEschatologyPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? eschCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : eschTagSection(n),
      topics: n.class === "passage" ? eschatologyTopicsOf(n) : eschTagTopics(n),
      // the step of the Signs Browser this record stands at, or null when it is about the hereafter and not the signs
      sign_step: signStepOf(n.class === "passage" ? eschatologyTopicsOf(n) : eschTagTopics(n)),
    }) },
  { file: "bayt.json", feature: "bayt-browser",
    pick: (n) => n.tags.includes(BAYT_TAG) || isBaytPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? baytCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : baytTagSection(n),
    }) },
  { file: "sayyiat.json", feature: "sayyiat-browser",
    pick: (n) => n.tags.includes(SAYYIAT_TAG) || isSayyiatPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? sayyiatCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : sayyiatTagSection(n),
      sayyiat_kind: n.class === "passage" ? sayyiatKindOf(n) : null,
      signals: n.class === "passage" ? sayyiatSignalsOf(n) : [],
    }) },
  { file: "halal.json", feature: "halal-haram-browser",
    pick: (n) => n.tags.includes(HALAL_TAG) || isHalalPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? halalCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : halalTagSection(n),
      // `halal` when the passage names only the lawful, `haram` only the unlawful, `both` the two
      halal_kind: n.class === "passage" ? halalKindOf(n) : null,
      // what the lawful or unlawful is about: food, drink, earnings, marriage-family … `other` when no subject word matched
      subjects: halalSubjectsOf(n),
      signals: n.class === "passage" ? halalSignalsOf(n) : [],
    }) },
  { file: "ahkam.json", feature: "ahkam-browser",
    pick: (n) => n.tags.includes(AHKAM_TAG) || isAhkamPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? ahkamCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : "curated",
      // the themes the record belongs to: fard, fard-ayn, fard-kifaya, taat, wajib, mustahabb, haram, makruh, saghair, mubah
      topics: ahkamTopicsOf(n),
      signals: n.class === "passage" ? ahkamSignalsOf(n) : [],
    }) },
  { file: "arkan.json", feature: "arkan-browser",
    pick: (n) => n.tags.includes(ARKAN_TAG) || isArkanPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? arkanCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : "curated",
      // the themes the record belongs to: islam (pillars of Islam), iman (pillars of faith), shuab (branches of faith), khisal (traits of the believer)
      topics: arkanTopicsOf(n),
      signals: n.class === "passage" ? arkanSignalsOf(n) : [],
    }) },
  { file: "hudud.json", feature: "hudud-browser",
    pick: (n) => n.tags.includes(HUDUD_TAG) || isHududPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? hududCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : hududTagSection(n),
      hudud_kind: n.class === "passage" ? hududKindOf(n) : null,
      signals: n.class === "passage" ? hududSignalsOf(n) : [],
    }) },
  { file: "mukatabat.json", feature: "mukatabat-browser",
    pick: (n) => n.tags.includes(MUKATABAT_TAG) || isMukatabatPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? mukatabatCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : mukatabatTagSection(n),
      mukatabat_kind: n.class === "passage" ? mukatabatKindOf(n) : null,
      sender: n.class === "passage" ? mukatabatSenderOf(n) : mukatabatTagSender(n),
      signals: n.class === "passage" ? mukatabatSignalsOf(n) : [],
    }) },
  { file: "nuzul.json", feature: "nuzul-browser",
    pick: (n) => n.tags.includes(NUZUL_TAG) || isNuzulPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? nuzulCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : nuzulTagSection(n),
      nuzul_kind: n.class === "passage" ? nuzulKindOf(n) : null,
      narrator: n.class === "passage" ? nuzulNarratorOf(n) : nuzulTagNarrator(n),
      signals: n.class === "passage" ? nuzulSignalsOf(n) : [],
    }) },
  { file: "juha.json", feature: "juha-browser",
    pick: (n) => n.tags.includes(JUHA_TAG) || isJuhaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? juhaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : juhaTagSection(n),
      juha_kind: n.class === "passage" ? juhaKindOf(n) : juhaTagKind(n),
      signals: n.class === "passage" ? juhaSignalsOf(n) : [],
    }) },
  { file: "munazarat.json", feature: "munazarat-browser",
    pick: (n) => n.tags.includes(MUNAZARAT_TAG) || isMunazaratPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? munazaratCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : munazaratTagSection(n),
      munazarat_kind: n.class === "passage" ? munazaratKindOf(n) : null,
      opponent: n.class === "passage" ? munazaratOpponentOf(n) : munazaratTagOpponent(n),
      signals: n.class === "passage" ? munazaratSignalsOf(n) : [],
    }) },
  { file: "ritha.json", feature: "ritha-browser",
    pick: (n) => n.tags.includes(RITHA_TAG) || isRithaPassage(n),
    fields: ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"],
    extra: (n, ef, byId) => ({
      section: n.class === "passage"
        ? rithaCorpusOf(n.data.work as string | undefined, byId?.get(n.data.work as string)?.data.genre as string[] | undefined, n.data.unit as string | undefined)
        : rithaTagSection(n),
      ritha_kind: n.class === "passage" ? rithaKindOf(n) : rithaTagKind(n),
      signals: n.class === "passage" ? rithaSignalsOf(n) : [],
    }) },
  { file: "screens.json", feature: "screening-room", pick: (n) => n.class === "screen",
    fields: ["format", "relevance", "titles", "released", "first_broadcast", "ramadan_season", "countries", "languages", "seasons", "episodes", "runtime_min", "broadcaster", "approach", "depiction", "external_ids", "made", "honours"] },
];

export function featureApiData(c: Compiled): Record<string, { generated: string; feature: string; items: Record<string, unknown>[]; [key: string]: unknown }> {
  const real = c.nodes.filter((n) => !n.stub);
  const byId = new Map(c.nodes.map((n) => [n.id, n]));
  const edgesFrom = new Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>();
  for (const e of c.edges) {
    const list = edgesFrom.get(e.from) ?? [];
    list.push({ type: e.type, to: e.to, inverse: e.inverse, ...(e.role ? { role: e.role } : {}) });
    edgesFrom.set(e.from, list);
  }
  const holders = new Map<string, string[]>();
  for (const person of real) {
    if (person.class !== "person") continue;
    for (const job of new Set<string>((person.data.occupations ?? []).map((o: any) => o.job))) {
      const list = holders.get(job) ?? [];
      list.push(person.id);
      holders.set(job, list);
    }
  }
  const out: Record<string, { generated: string; feature: string; items: Record<string, unknown>[]; [key: string]: unknown }> = {};
  for (const spec of FEATURE_EXPORTS) {
    // A record linked to nothing in the graph, in either direction, is not passed off as an ordinary entry of a feed
    // (audit of 13 November 2026, S17: concept/al-sahara and concept/al-tatayyur in jinn-devils.json): its row says
    // `unconnected: true` and the feed lists such ids under `unconnected`. It stays in `items`, because a feed is the
    // record of what its browser shows. A passage is an entry by its own text and is never marked.
    const picked_ = real.filter(spec.pick).sort((a, b) => a.id.localeCompare(b.id));
    const unconnected = picked_.filter((n) => n.class !== "passage" && n.degree === 0).map((n) => n.id);
    const items = picked_.map((n) => {
      const picked = Object.fromEntries(spec.fields.filter((f) => n.data[f] !== undefined).map((f) => [f, n.data[f]]));
      const row: Record<string, unknown> = { ...compact(n), ...picked, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) };
      if (n.class !== "passage" && n.degree === 0) row.unconnected = true;
      if (spec.extra) Object.assign(row, spec.extra(n, edgesFrom as any, byId));
      if (n.class === "job") row.holders = (holders.get(n.id) ?? []).sort();
      if (spec.file === "qudsi.json") Object.assign(row, { hadith: n.tags.find((t) => t.startsWith("qudsi-"))?.slice(6) ?? null, tags: n.tags, themes: n.themes });
      return row;
    });
    out[spec.file] = { generated: c.generated, feature: spec.feature, items, ...(unconnected.length ? { unconnected } : {}) };
  }
  out["companions.json"] = { generated: c.generated, feature: "companions-browser", items: companionRows(c, edgesFrom) };
  // Heroes of Islam explorer (docs/plan/71): the six virtue trails with their roster, read from the
  // exhibit records' rooms — the same source of truth as the /[lang]/heroes/ page.
  const heroTrails = real
    .filter((n) => n.class === "exhibit" && /^exhibit\/hero-[a-z-]+$/.test(n.id))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((n) => ({
      id: n.id,
      label: n.label,
      summary: n.summary,
      virtue: n.id.slice("exhibit/hero-".length),
      heroes: ((n.data?.rooms as any[]) ?? []).map((r) => ({ title: r.title, body: r.body, features: r.features ?? [] })),
      sources: n.data?.sources ?? [],
      review: n.data?.status?.review ?? null,
    }));
  out["heroes.json"] = { generated: c.generated, feature: "heroes-explorer", items: heroTrails };
  // Festivities and Themes Browser (docs/site/festivities.md): every festivity theme, its date window and its page, read from
  // the same files as the /[lang]/festivities/ pages (scripts/festivities.ts); the window is the switch the browser applies.
  out["festivities.json"] = { generated: c.generated, feature: "festivities-browser", ...festivityApiData(c) };
  const msg = messengerApiData(c, edgesFrom, byId);
  out["messengers.json"] = { generated: c.generated, feature: "messengers-browser", subjects: msg.subjects, items: msg.items };
  const muj = miracleApiData(c, edgesFrom, byId);
  out["miracles.json"] = { generated: c.generated, feature: "miracles-browser", subjects: muj.subjects, items: muj.items };
  const ans = ansabApiData(c, edgesFrom, byId);
  out["ansab.json"] = { generated: c.generated, feature: "ansab-browser", subjects: ans.subjects, items: ans.items };
  const qur = qurunApiData(c, edgesFrom, byId);
  out["qurun.json"] = { generated: c.generated, feature: "qurun-browser", subjects: qur.subjects, items: qur.items };
  out["madhahib.json"] = { generated: c.generated, feature: "madhahib-browser", items: madhahibRows(c, edgesFrom) };
  out["umam.json"] = { generated: c.generated, feature: "umam-browser", items: umamRows(c, edgesFrom, byId) };
  out["places.json"] = { generated: c.generated, feature: "places-browser", items: placesRows(c, edgesFrom, byId) };
  out["ulama.json"] = { generated: c.generated, feature: "ulama-browser", items: ulamaRows(c, byId) };
  return out;
}

const MADHABIB_FIELDS = ["kind", "wings", "themes", "tags", "traditions", "work", "ref", "unit"];

/** The Four Madhhabs Browser's rows (docs/plan/38): every member with its computed sections. */
function madhahibRows(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>): Record<string, unknown>[] {
  return madhahibMembers(c.nodes, c.edges).map((m) => {
    const n = m.node;
    const picked = Object.fromEntries(MADHABIB_FIELDS.filter((f) => n.data[f] !== undefined).map((f) => [f, n.data[f]]));
    return { ...compact(n), ...picked, sections: m.sections, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) };
  });
}

const UMAM_FIELDS = ["kind", "wings", "themes", "tags", "work", "ref", "unit", "sura", "aya"];

/** The Umam Browser's rows (docs/plan/63): every member with its computed sections and per-corpus mention counts. */
function umamRows(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>, byId: Map<string, Node>): Record<string, unknown>[] {
  return umamMembers(c.nodes, c.edges).map((m) => {
    const n = m.node;
    const picked = Object.fromEntries(UMAM_FIELDS.filter((f) => f !== "tags" && n.data[f] !== undefined).map((f) => [f, n.data[f]]));
    return { ...compact(n), ...picked, tags: n.tags, sections: m.sections, mentions: umamMentionCounts(n.id, c.edges, byId), connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) };
  });
}

const PLACES_FIELDS = ["kind", "wings", "themes", "tags", "country", "regions", "coordinates", "external_ids"];

/**
 * The Sacred Places Browser's rows (docs/plan/49): every `place` and `building` record tagged
 * `places-browser`, plus every record a passage mentions (`mentioned_in` inverses on the place
 * side) — so a place named in a book harvested later enters the export automatically. Each row
 * carries its sanctity `section` and per-corpus `mentions` counts.
 */
function placesRows(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>, byId: Map<string, Node>): Record<string, unknown>[] {
  const rows: Record<string, unknown>[] = [];
  for (const n of c.nodes) {
    if (n.stub || (n.class !== "place" && n.class !== "building")) continue;
    const mentioners = (edgesFrom.get(n.id) ?? [])
      .filter((e) => e.type === "mentioned_in")
      .map((e) => byId.get(e.to))
      .filter((p): p is Node => !!p && !p.stub && p.class === "passage");
    if (!n.tags.includes(PLACES_TAG) && mentioners.length === 0) continue;
    const mentions: Record<PlaceCorpus, number> = { quran: 0, sunnah: 0, seerah: 0, books: 0 };
    for (const p of mentioners) {
      const w = p.data.work as string | undefined;
      mentions[placeCorpusOf(w, w ? (byId.get(w)?.data.genre as string[] | undefined) : undefined, p.data.unit as string | undefined)]++;
    }
    const picked = Object.fromEntries(PLACES_FIELDS.filter((f) => f !== "tags" && n.data[f] !== undefined).map((f) => [f, n.data[f]]));
    rows.push({ ...compact(n), ...picked, tags: n.tags, section: placeSectionOf(n), mentions, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) });
  }
  return rows.sort((a, b) => String(a.id).localeCompare(String(b.id)));
}


const ULAMA_FIELDS = ["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "roles", "born", "died", "gender", "occupations", "external_ids"];

/**
 * The Ulama Browser's rows (docs/plan/70): every qualifying person (role/job) and every passage that
 * mentions one — by `mentions` edges, the reviewed Qur'an table or the guarded name lexicon — plus
 * curated `ulama-browser` records. Person rows carry `categories`; passage rows carry `section`,
 * `topics` and `mentions_persons`.
 */
function ulamaRows(c: Compiled, byId: Map<string, Node>): Record<string, unknown>[] {
  const persons = new Set(c.nodes.filter((n) => !n.stub && isUlamaPerson(n)).map((n) => n.id));
  const mentionMap = new Map<string, string[]>();
  for (const e of c.edges) {
    if (e.inverse || e.type !== "mentions" || !e.from.startsWith("passage/") || !persons.has(e.to)) continue;
    const list = mentionMap.get(e.from) ?? [];
    list.push(e.to);
    mentionMap.set(e.from, list);
  }
  const rows: Record<string, unknown>[] = [];
  for (const n of c.nodes) {
    if (n.stub) continue;
    const tagged = n.tags.includes(ULAMA_TAG);
    const person = isUlamaPerson(n);
    const mentioned = n.class === "passage" ? mentionMap.get(n.id) ?? [] : [];
    const pass = n.class === "passage" && isUlamaPassage(n, mentioned);
    if (!tagged && !person && !pass) continue;
    const picked = Object.fromEntries(ULAMA_FIELDS.filter((f) => f !== "tags" && n.data[f] !== undefined).map((f) => [f, n.data[f]]));
    const row: Record<string, unknown> = { ...compact(n), ...picked, tags: n.tags, prose: Object.keys(n.prose ?? {}) };
    row.section = n.class === "passage"
      ? ulamaCorpusOf(n.data.work as string | undefined, n.data.work ? (byId.get(n.data.work as string)?.data.genre as string[] | undefined) : undefined, n.data.unit as string | undefined)
      : person && !tagged ? ulamaPersonSection(n) : ulamaTagSection(n);
    if (person) row.categories = ulamaCategoriesOf(n);
    const tagTopics = ulamaTagTopics(n);
    if (tagTopics.length) row.topics = [...new Set([...((row.categories as string[] | undefined) ?? []), ...tagTopics])];
    if (n.class === "passage") {
      if (mentioned.length) row.mentions_persons = mentioned;
      row.signals = ulamaNameMatches(n);
    }
    rows.push(row);
  }
  return rows.sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

const COMPANION_FIELDS = ["gender", "roles", "born", "died", "kunya", "nisba"];

/** The Companions Browser's rows: each Companion record with its facets (docs/plan/29-companions-browser.md). */
function companionRows(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>): Record<string, unknown>[] {
  const idx = companionIndex(c.nodes, c.edges);
  const byId = new Map(c.nodes.map((n) => [n.id, n]));
  const ten = new Set(idx.ten);
  if (ten.size !== idx.tenListed) throw new Error(`companions.json: the Ten number ${ten.size} but their source list names ${idx.tenListed}`);
  const groupsOf = new Map<string, string[]>();
  for (const m of [idx.circles, idx.clans]) for (const [g, ids] of m) for (const id of ids) groupsOf.set(id, [...(groupsOf.get(id) ?? []), g]);
  const eventsOf = new Map<string, string[]>();
  for (const [ev, xs] of idx.events) for (const x of xs) eventsOf.set(x.id, [...(eventsOf.get(x.id) ?? []), ev]);
  return [...idx.ids].sort().map((id) => {
    const n = byId.get(id)!;
    const picked = Object.fromEntries(COMPANION_FIELDS.filter((f) => n.data[f] !== undefined).map((f) => [f, n.data[f]]));
    const death = idx.death.get(id);
    return {
      ...compact(n), ...picked,
      ten: ten.has(id),
      groups: (groupsOf.get(id) ?? []).sort(),
      events: (eventsOf.get(id) ?? []).sort(),
      ...(death ? { death_ah: death.year, death_ah_derived: death.derived, death_decade: decadeKey(death.year) } : {}),
      connections: edgesFrom.get(id) ?? [],
      prose: Object.keys(n.prose ?? {}),
    };
  });
}

/** The Messengers Browser's API rows: detected/class-edge passages plus curated records, and the subject index (docs/plan/41-messengers-browser.md). */
function messengerApiData(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>, byId: Map<string, Node>) {
  const real = c.nodes.filter((n) => !n.stub);
  const edgeSubjects = new Map<string, Set<string>>();
  for (const e of c.edges) {
    if (e.type !== "mentions" || !e.from.startsWith("passage/") || !MESSENGER_SUBJECT_SET.has(e.to)) continue;
    const set = edgeSubjects.get(e.from) ?? new Set<string>();
    set.add(e.to);
    edgeSubjects.set(e.from, set);
  }
  const genreOf = (workId: string | undefined): string[] | undefined =>
    workId ? (byId.get(workId)?.data.genre as string[] | undefined) : undefined;
  const isGeneric = (t: MessengerTopic) => !t.startsWith("person/");
  const items: Record<string, unknown>[] = [];
  const subjectPassages = new Map<string, { id: string; section: string }[]>();
  for (const n of real) {
    if (n.class === "passage") {
      const detected = messengerTopicsOf(n);
      const detectedSubjects = detected.filter((t): t is Extract<MessengerTopic, `person/${string}`> => t.startsWith("person/"));
      const generic = detected.filter(isGeneric);
      const edges = edgeSubjects.get(n.id) ?? new Set<string>();
      const edgeNonMuhammad = [...edges].filter((s) => s !== "person/muhammad");
      const include =
        detected.length > 0 ||
        edgeNonMuhammad.length > 0 ||
        (edges.has("person/muhammad") && (generic.length > 0 || detectedSubjects.includes("person/muhammad")));
      if (!include) continue;
      const section = messengerCorpusOf(n.data.work as string | undefined, genreOf(n.data.work as string | undefined), n.data.unit as string | undefined);
      const subjects = [...new Set([...detectedSubjects, ...edges])];
      const topics = [...new Set([...detectedSubjects, ...edgeNonMuhammad, ...generic])];
      const picked = Object.fromEntries(["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"].filter((f) => n.data[f] !== undefined).map((f) => [f, n.data[f]]));
      items.push({ ...compact(n), ...picked, section, subjects, topics, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) });
      for (const s of subjects) {
        if (!MESSENGER_SUBJECT_SET.has(s)) continue;
        const list = subjectPassages.get(s) ?? [];
        list.push({ id: n.id, section });
        subjectPassages.set(s, list);
      }
      continue;
    }
    if (n.tags.includes(MESSENGERS_TAG)) {
      items.push({
        ...compact(n), kind: n.data.kind, wings: n.wings, themes: n.themes, tags: n.tags,
        section: messengerTagSection(n), subjects: [], topics: [], connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}),
      });
    }
  }
  const sectionRank = (s: unknown) => (MESSENGER_SECTIONS as readonly string[]).indexOf(String(s));
  items.sort((a, b) => sectionRank(a.section) - sectionRank(b.section) || String(a.id).localeCompare(String(b.id)));
  const subjects = MESSENGER_SUBJECTS.map((id) => {
    const node = byId.get(id);
    if (!node || node.stub) return null;
    const passages = (subjectPassages.get(id) ?? []).sort((a, b) => sectionRank(a.section) - sectionRank(b.section) || a.id.localeCompare(b.id));
    const counts = { quran: 0, sunnah: 0, seerah: 0, books: 0 };
    for (const p of passages) if (p.section in counts) counts[p.section as keyof typeof counts]++;
    return { id, label: node.label, summary: node.summary, status: node.data.status?.review, counts, passages: passages.map((p) => p.id) };
  }).filter((x): x is NonNullable<typeof x> => !!x);
  return { items, subjects };
}

export function decisionsApiData() {
  const dir = p("docs", "decisions", "records");
  const records = existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith(".yaml")).sort()
        .map((f) => yparse(rf(join(dir, f), "utf8")))
    : [];
  const precFile = p("docs", "decisions", "precedents.yaml");
  const precedents = existsSync(precFile)
    ? ((yparse(rf(precFile, "utf8")) as { precedents?: unknown[] })?.precedents?.length ?? 0)
    : 0;
  // Deterministic stamp: the newest record's date, so the file only changes when the ledger does.
  const newest = records.reduce<string>((a, r) => {
    const d = String((r as { date?: string }).date ?? "");
    return d > a ? d : a;
  }, "");
  return { generated: newest || null, feature: "decision-ledger-poc", precedent_count: precedents, records };
}

export function exportApi(c: Compiled) {
  rmSync(OUT, { recursive: true, force: true });
  const real = c.nodes.filter((n) => !n.stub);
  const related = buildRelated(c);
  for (const cls of CLASSES) {
    const items = real.filter((n) => n.class === cls);
    if (!items.length && cls !== "invention" && cls !== "award") continue;
    write(`${cls}/index.json`, JSON.stringify(items.map(compact), null, 1));
    for (const n of items) {
      const connections = c.edges.filter((e) => e.from === n.id).map(({ from, ...e }) => e);
      write(`${cls}/${n.slug}.json`, JSON.stringify({ ...n, connections, related: related[n.id] ?? [], license: { prose: "CC BY-SA 4.0", data: "CC0 1.0" } }, null, 1));
    }
  }
  // Stubs get entity pages and a /api/v1/<class>/<slug>.json link (EntityLayout),
  // so each stub needs a minimal export too or the internal link check 404s.
  for (const n of c.nodes.filter((n) => n.stub)) {
    const slug = n.slug ?? n.id.split("/")[1];
    const connections = c.edges.filter((e) => e.from === n.id).map(({ from, ...e }) => e);
    write(`${n.class}/${slug}.json`, JSON.stringify({ ...n, slug, connections, related: [], license: { prose: "CC BY-SA 4.0", data: "CC0 1.0" } }, null, 1));
  }
  // Constellation neighbourhoods (docs/plan/21 §C.5): /api/v1/graph/<class>/<slug>.json, two hops, at most 40 nodes, one node per id.
  exportNeighbourhoods(c, real);
  write("graph/nodes.ndjson", c.nodes.map((n) => JSON.stringify(compact(n))).join("\n") + "\n");
  write("graph/edges.ndjson", c.edges.filter((e) => !e.inverse).map((e) => JSON.stringify(e)).join("\n") + "\n");
  write("themes/index.json", JSON.stringify(themeIndex(c), null, 1));
  write("meta/coverage.json", JSON.stringify({ generated: c.generated, ...c.coverage }, null, 1));
  // Site-wide totals that every page's header shows (docs/site/README.md, "site-wide numbers"): one small file, fetched by a
  // few lines of client script, so the numbers are never baked into the 100k+ static pages and a content commit leaves them untouched.
  // No `generated` field: the file changes only when a count does.
  // `wings` counts the records of each wing's own class (what the menu's noun counts: "{n} people", "{n} passages");
  // `halls` counts the records that carry the wing's tag, drafts included (what the wing's hall lists). The two are
  // different populations and were printed under one name (audit S15); `definitions` says which is which.
  write("meta/counts.json", JSON.stringify({
    wings: wingCounts(real), entities: real.length,
    halls: Object.fromEntries(["time", "place", "people", "ideas", "objects", "words", "living", "today", "made"].map((w) => [w, real.filter((n) => n.wings.includes(w)).length])),
    definitions: {
      wings: "Records of the wing's own class: time = events, place = places, people = persons, ideas = concepts, objects = objects and buildings, words = passages (verses and reports) and quotes. Drafts included. This is a class count shown beside the wing's name in the menu.",
      halls: "Records tagged with the wing, whatever their class, drafts included: the set the wing's hall lists.",
      entities: "Every record with a page of its own, drafts included, stubs excluded.",
    },
  }));
  // Canon-first search (scripts/search-canon.ts): per language, the names that stand for a canon record. The search
  // page fetches its language's file once and shows the record a query names above Pagefind's results. No `generated`
  // field: the file changes only when a canon record's names do.
  for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"] as const) write(`meta/search-canon.${lang}.json`, JSON.stringify(canonSearchIndex(c, lang, buildSynonyms(c, lang === "ur" ? "ar" : lang === "es" ? "en" : lang).whole)));
  const inventionData = inventionApiData(c);
  write("inventions.json", JSON.stringify(inventionData.inventions, null, 1));
  write("inventions/chains.json", JSON.stringify(inventionData.chains, null, 1));
  // Decision ledger (POC, docs/decisions/): the auditable records emitted by
  // scripts/decisions/decide.ts, exported so the ledger is API-readable like every feature.
  write("decisions.json", JSON.stringify(decisionsApiData(), null, 1));
  const modern = modernApiData(c);
  write("modern/index.json", JSON.stringify(modern.index, null, 1));
  for (const [section, items] of Object.entries(modern.sections)) {
    const label = modernTaxonomy.sections.find((s) => s.id === section)?.label;
    write(`modern/${section}.json`, JSON.stringify({ generated: c.generated, section, label, items }, null, 1));
  }
  for (const [year, items] of modern.years) write(`modern/year/${year}.json`, JSON.stringify({ generated: c.generated, year, items }, null, 1));
  for (const [list, items] of Object.entries(modern.top)) {
    write(`modern/top/${list}.json`, JSON.stringify({ generated: c.generated, list, formula: reachFormula(), items }, null, 1));
  }
  for (const [file, body] of Object.entries(featureApiData(c))) write(file, JSON.stringify(body, null, 1));
  // Khulafa Browser (docs/plan/30): the ordered succession chains per caliphate, computed from story_roles reigns.
  write("khulafa/chains.json", JSON.stringify(khulafaChains(c), null, 1));
  // The Time Browser's subject index (scripts/time-browser-explorer.ts runs in prebuild and writes .cache/time-browser/).
  const timeBrowserIndex = p(".cache", "time-browser", "explorer-index.json");
  if (existsSync(timeBrowserIndex)) {
    write("time-browser/index.json", JSON.stringify({ generated: c.generated, feature: "time-browser", subjects: JSON.parse(readFileSync(timeBrowserIndex, "utf8")) }, null, 1));
  }
  // Records a page has to name in another language than its own (audit S17): published persons with no English
  // label (an English page spells their id instead), and how many records of each class have no Arabic label.
  write("meta/label-gaps.json", JSON.stringify({
    published_persons_without_english_label: real.filter((n) => n.class === "person" && n.data.status?.review === "published" && !n.label.en).map((n) => n.id).sort(),
    records_without_english_label: real.filter((n) => !n.label.en).length,
    records_without_arabic_label_by_class: Object.fromEntries(Object.entries(real.filter((n) => !n.label.ar).reduce((a: Record<string, number>, n) => { a[n.class] = (a[n.class] ?? 0) + 1; return a; }, {})).sort()),
  }, null, 1));
  // The chains the Developers page promised at /api/v1/chains.json, and the API's own description beside the data.
  write("chains.json", JSON.stringify(successionChains(c), null, 1));
  const openapi = p("site", "public", "openapi", "v1.json");
  if (existsSync(openapi)) write("openapi.json", rf(openapi, "utf8"));
  write("meta/index.json", JSON.stringify({
    version: "v1", generated: c.generated, classes: CLASSES.filter((k) => k === "invention" || k === "award" || real.some((n) => n.class === k)),
    docs: "https://github.com/amado2k5/islam-museum/blob/main/docs/plan/09-ai-content-pipeline.md",
    license: { prose: "CC BY-SA 4.0", data: "CC0 1.0" },
  }, null, 1));
  // Bounded shards of every whole-class index, whole-feature file and graph dump (docs/engineering/90-api-tightening-analysis.md,
  // steps 2 and 3): the whole files go to .cache/api-bulk/ for the dataset release, and each old path answers with a manifest.
  exportShards(c);
  // The front door: /api/v1/index.json names what is here, from the list of files this run wrote.
  const top = [...new Set(written.map((f) => (f.includes("/") ? `${f.split("/")[0]}/` : f)))].sort();
  write("index.json", JSON.stringify({
    name: "islam.museum static JSON API", version: "v1", generated: c.generated,
    description: "Read-only JSON files built from the museum's knowledge graph. Every response is a static file.",
    openapi: "/api/v1/openapi.json", meta: "/api/v1/meta/index.json", counts: "/api/v1/meta/counts.json",
    license: { prose: "CC BY-SA 4.0", data: "CC0 1.0" },
    files: top.filter((f) => !f.endsWith("/")).map((f) => `/api/v1/${f}`),
    folders: top.filter((f) => f.endsWith("/")).map((f) => `/api/v1/${f}`),
  }, null, 1));
  return real.length;
}

/** Where the whole files go once the API serves manifests (step 3): never published; the release workflow packs them. */
export const BULK = p(".cache", "api-bulk");
/** The dataset release that carries the whole files (.github/workflows/dataset-release-assets.yml). */
const RELEASE = "https://github.com/amado2k5/islam-museum/releases/latest";
const DATASET = {
  notice: "This path returns a manifest, not the whole collection (since v3.0.0, docs/engineering/90-api-tightening-analysis.md). Read the shards it lists, or download the whole file from the dataset release. The data is CC0 and complete there.",
  release: RELEASE,
  doi: "https://doi.org/10.5281/zenodo.23692511",
};

/**
 * Step 3 of the API tightening (docs/engineering/90-api-tightening-analysis.md): every whole-class index, every whole-feature
 * file and the two graph dumps are moved to .cache/api-bulk/ (for the dataset release), and their old path, like
 * /api/v1/shards/<kind>/<name>/manifest.json, answers with a manifest that lists the bounded shards (scripts/api-shards.ts).
 */
function exportShards(c: Compiled) {
  rmSync(join(BULK, "api"), { recursive: true, force: true });
  const classIndex = new Set(CLASSES.map((k) => `${k}/index.json`));
  const wholes = written.filter((f) => classIndex.has(f) || (!f.includes("/") && f.endsWith(".json") && f !== "index.json" && f !== "openapi.json"));
  const move = (rel: string, body: string) => {
    mkdirSync(dirname(join(BULK, rel)), { recursive: true });
    writeFileSync(join(BULK, rel), body);
  };
  const shard = (kind: "class" | "feature" | "graph", name: string, rel: string, parsed: unknown, asset: string) => {
    const sharded = shardFile(kind, name, `/api/v1/${rel}`, parsed, undefined, { dataset: { ...DATASET, asset, download: `${RELEASE}/download/${asset}` } });
    if (!sharded) return false;
    for (const [f, body] of sharded.files) write(f, JSON.stringify(body));
    const manifest = JSON.stringify(sharded.manifest, null, 1);
    write(`shards/${kind}/${name}/manifest.json`, manifest);
    write(rel, manifest);
    return true;
  };
  for (const rel of wholes) {
    const kind = classIndex.has(rel) ? "class" : "feature";
    const name = kind === "class" ? rel.split("/")[0] : rel.replace(/\.json$/, "");
    const body = rf(`${OUT}/${rel}`, "utf8");
    const parsed = JSON.parse(body);
    if (!Array.isArray(parsed) && !(parsed && Array.isArray(parsed.items))) continue;
    move(`api/v1/${rel}`, body);
    shard(kind, name, rel, parsed, "islam-museum-api-bulk.tar.gz");
  }
  for (const name of ["nodes", "edges"] as const) {
    const rel = `graph/${name}.ndjson`;
    const body = rf(`${OUT}/${rel}`, "utf8");
    move(`api/v1/${rel}`, body);
    // The same rows the dump holds, from the graph in memory rather than by parsing 240 MB back.
    const items = name === "nodes" ? c.nodes.map((n) => compact(n)) : c.edges.filter((e) => !e.inverse);
    shard("graph", name, rel, items, `islam-museum-${name}.ndjson.gz`);
  }
}

const shortText = (s: string | undefined, n = 120) => (s && s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s ?? "");

/**
 * The one definition of "connected" for the graph endpoint: an entity with at least one typed relation, i.e. a forward
 * edge (schema/predicates.yaml) between two nodes of the graph, in either direction. Every connected entity gets
 * /api/v1/graph/<class>/<slug>.json; an entity without one has no neighbourhood to draw and no file.
 *
 * This is not the record's `related` list (scripts/derive.ts buildRelated): that is a "see also" recommendation, scored
 * from typed neighbours and shared themes, and it leaves out ayah passages, sources and media. An entity can therefore
 * have `related` entries from its themes alone and no graph file, or a graph file (an ayah's part_of edge) and `related: []`.
 */
export function connectedIds(c: Compiled): Set<string> {
  const known = new Set(c.nodes.map((n) => n.id));
  const out = new Set<string>();
  for (const e of c.edges) {
    if (e.inverse || !known.has(e.from) || !known.has(e.to)) continue;
    out.add(e.from); out.add(e.to);
  }
  return out;
}

export type Neighbourhood = { centre: string; nodes: { id: string; c: string; l: any; s?: { ar: string; en: string }; hop: number }[]; edges: { s: string; t: string; r: string }[] };

/** Two-hop neighbourhood per connected entity: the centre, its strongest neighbours, then theirs, capped at 40 nodes; forward edges among them. */
export function buildNeighbourhoods(c: Compiled, real: Node[]): Map<Node, Neighbourhood> {
  const byId = new Map(c.nodes.map((n) => [n.id, n]));
  const adj = new Map<string, { to: string; type: string }[]>();
  for (const e of c.edges) {
    if (e.inverse || !byId.has(e.from) || !byId.has(e.to)) continue;
    (adj.get(e.from) ?? adj.set(e.from, []).get(e.from)!).push({ to: e.to, type: e.type });
    (adj.get(e.to) ?? adj.set(e.to, []).get(e.to)!).push({ to: e.from, type: e.type });
  }
  const CAP = 40, HOP1 = 22;
  // passages crowd a neighbourhood; they come after everything else, and the best-connected neighbours first
  const rank = (id: string) => (byId.get(id)!.class === "passage" ? -1e6 : 0) + (byId.get(id)?.degree ?? 0);
  const pick = (ids: Set<string>, exclude: Set<string>, n: number) => [...ids].filter((i) => !exclude.has(i)).sort((a, b) => rank(b) - rank(a)).slice(0, n);
  const out = new Map<Node, Neighbourhood>();
  for (const n of real) {
    const first = adj.get(n.id);
    if (!first?.length) continue;
    const keep = new Set<string>([n.id]);
    const hop1 = pick(new Set(first.map((x) => x.to)), keep, HOP1);
    hop1.forEach((i) => keep.add(i));
    const cand = new Set<string>();
    for (const h of hop1) for (const x of adj.get(h) ?? []) if (!keep.has(x.to)) cand.add(x.to);
    pick(cand, keep, CAP - keep.size).forEach((i) => keep.add(i));
    const hopOf = (id: string) => (id === n.id ? 0 : hop1.includes(id) ? 1 : 2);
    // summaries only where the card shows them (centre and first hop), kept short
    const nodes = [...keep].map((id) => { const m = byId.get(id)!; const hop = hopOf(id); return { id, c: m.class, l: m.label, s: hop < 2 ? { ar: shortText(m.summary?.ar, 90), en: shortText(m.summary?.en, 90) } : undefined, hop }; });
    const seen = new Set<string>();
    for (const x of nodes) { if (seen.has(x.id)) throw new Error(`graph neighbourhood for ${n.id}: duplicate node ${x.id}`); seen.add(x.id); }
    const edges: { s: string; t: string; r: string }[] = [];
    const eseen = new Set<string>();
    for (const e of c.edges) {
      if (e.inverse || !keep.has(e.from) || !keep.has(e.to)) continue;
      // edges that the drawing uses: centre-first hop, first-first, first-second (second-second edges only clutter)
      if (hopOf(e.from) === 2 && hopOf(e.to) === 2) continue;
      const k = `${e.from}|${e.to}|${e.type}`;
      if (eseen.has(k)) continue;
      eseen.add(k); edges.push({ s: e.from, t: e.to, r: e.type });
    }
    out.set(n, { centre: n.id, nodes, edges });
  }
  return out;
}

/** Connected entities without a neighbourhood: the build fails on any (scripts/graph-endpoint.test.ts checks the same). */
export function missingNeighbourhoods(c: Compiled, real: Node[], hoods: Map<Node, Neighbourhood>): string[] {
  const connected = connectedIds(c);
  const have = new Set([...hoods.keys()].map((n) => n.id));
  return real.filter((n) => connected.has(n.id) && !have.has(n.id)).map((n) => n.id);
}

export function exportNeighbourhoods(c: Compiled, real: Node[]) {
  const hoods = buildNeighbourhoods(c, real);
  const missing = missingNeighbourhoods(c, real, hoods);
  if (missing.length) throw new Error(`graph endpoint: ${missing.length} connected entities have no neighbourhood, e.g. ${missing.slice(0, 5).join(", ")}`);
  for (const [n, hood] of hoods) write(`graph/${n.class}/${n.slug}.json`, JSON.stringify(hood));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const c: Compiled = readBigJson(p(".cache", "graph.json"));
  console.log(`api: ${exportApi(c)} entities -> site/public/api/v1/`);
}

/** The Miracles Browser's API rows: detected/class-edge passages plus curated records, and the subject index (docs/plan/44-miracles-browser.md). */
function miracleApiData(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>, byId: Map<string, Node>) {
  const real = c.nodes.filter((n) => !n.stub);
  const edgeSubjects = new Map<string, Set<string>>();
  for (const e of c.edges) {
    if (e.type !== "mentions" || !e.from.startsWith("passage/") || e.to === "person/muhammad" || !MIRACLE_SUBJECT_SET.has(e.to)) continue;
    const set = edgeSubjects.get(e.from) ?? new Set<string>();
    set.add(e.to);
    edgeSubjects.set(e.from, set);
  }
  const genreOf = (workId: string | undefined): string[] | undefined =>
    workId ? (byId.get(workId)?.data.genre as string[] | undefined) : undefined;
  const items: Record<string, unknown>[] = [];
  const subjectPassages = new Map<string, { id: string; section: string }[]>();
  for (const n of real) {
    if (n.class === "passage") {
      const corpus = miracleCorpusOf(n.data.work as string | undefined, genreOf(n.data.work as string | undefined), n.data.unit as string | undefined);
      const detected = miracleTopicsOf(n, corpus);
      const edges = edgeSubjects.get(n.id) ?? new Set<string>();
      if (detected.length === 0 && edges.size === 0) continue;
      const subjects = [...new Set([...detected.flatMap((t) => MIRACLE_TOPIC_SUBJECTS[t] ?? []), ...edges])];
      const kinds = detected.map((t) => MIRACLE_TOPIC_KIND[t]);
      const kind = kinds.includes("event") ? "event" : kinds.includes("sign") ? "sign" : "mention";
      const picked = Object.fromEntries(["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"].filter((f) => n.data[f] !== undefined).map((f) => [f, n.data[f]]));
      items.push({ ...compact(n), ...picked, section: corpus, kind, subjects, topics: detected, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) });
      for (const s of subjects) {
        if (!MIRACLE_SUBJECT_SET.has(s)) continue;
        const list = subjectPassages.get(s) ?? [];
        list.push({ id: n.id, section: corpus });
        subjectPassages.set(s, list);
      }
      continue;
    }
    if (n.tags.includes(MIRACLES_TAG)) {
      items.push({
        ...compact(n), kind: n.data.kind, wings: n.wings, themes: n.themes, tags: n.tags,
        section: miracleTagSection(n), subjects: [], topics: [], kind2: undefined, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}),
      });
    }
  }
  const sectionRank = (s: unknown) => (MIRACLE_SECTIONS as readonly string[]).indexOf(String(s));
  items.sort((a, b) => sectionRank(a.section) - sectionRank(b.section) || String(a.id).localeCompare(String(b.id)));
  const subjects = MIRACLE_SUBJECTS.map((id) => {
    const node = byId.get(id);
    if (!node || node.stub) return null;
    const passages = (subjectPassages.get(id) ?? []).sort((a, b) => sectionRank(a.section) - sectionRank(b.section) || a.id.localeCompare(b.id));
    const counts = { quran: 0, sunnah: 0, seerah: 0, books: 0 };
    for (const p of passages) if (p.section in counts) counts[p.section as keyof typeof counts]++;
    return { id, label: node.label, summary: node.summary, status: node.data.status?.review, counts, passages: passages.map((p) => p.id) };
  }).filter((x): x is NonNullable<typeof x> => !!x);
  return { items, subjects };
}

/**
 * The Genealogies, Peoples, Butun and Prophets' Tree Browser's API rows (docs/plan/55):
 * passages whose matn names a lineage link, tribe, people, matn or the class terms — plus
 * canonical `mentions` edges — and the curated `ansab-browser` records; the subject index
 * carries every lineage link, tribe, people, matn and concept with per-corpus counts, so a
 * book harvested later enters the export the day its passages land.
 */
function ansabApiData(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>, byId: Map<string, Node>) {
  const real = c.nodes.filter((n) => !n.stub);
  const edgeSubjects = new Map<string, Set<string>>();
  for (const e of c.edges) {
    if (e.type !== "mentions" || !e.from.startsWith("passage/") || !ANSAB_SUBJECT_SET.has(e.to)) continue;
    const set = edgeSubjects.get(e.from) ?? new Set<string>();
    set.add(e.to);
    edgeSubjects.set(e.from, set);
  }
  const genreOf = (workId: string | undefined): string[] | undefined =>
    workId ? (byId.get(workId)?.data.genre as string[] | undefined) : undefined;
  const isGeneric = (t: AnsabTopic) => !(t.startsWith("person/") || t.startsWith("group/") || t.startsWith("work/") || t.startsWith("concept/"));
  const items: Record<string, unknown>[] = [];
  const subjectPassages = new Map<string, { id: string; section: string }[]>();
  for (const n of real) {
    if (n.class === "passage") {
      const detected = ansabTopicsOf(n);
      const edges = edgeSubjects.get(n.id) ?? new Set<string>();
      if (detected.length === 0 && edges.size === 0) continue;
      const section = ansabCorpusOf(n.data.work as string | undefined, genreOf(n.data.work as string | undefined), n.data.unit as string | undefined);
      const subjects = [...new Set([...detected.filter((t) => !isGeneric(t)), ...edges])];
      const topics = [...new Set([...subjects, ...detected.filter(isGeneric)])];
      const picked = Object.fromEntries(["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"].filter((f) => n.data[f] !== undefined).map((f) => [f, n.data[f]]));
      items.push({ ...compact(n), ...picked, section, subjects, topics, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) });
      for (const s of subjects) {
        if (!ANSAB_SUBJECT_SET.has(s)) continue;
        const list = subjectPassages.get(s) ?? [];
        list.push({ id: n.id, section });
        subjectPassages.set(s, list);
      }
      continue;
    }
    if (n.tags.includes(ANSAB_TAG)) {
      items.push({
        ...compact(n), kind: n.data.kind, wings: n.wings, themes: n.themes, tags: n.tags,
        section: ansabSectionOf(n), subjects: [], topics: [], connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}),
      });
    }
  }
  const sectionRank = (s: unknown) => (ANSAB_SECTIONS as readonly string[]).indexOf(String(s));
  const corpusRank = (s: unknown) => ["quran", "sunnah", "seerah", "books"].indexOf(String(s));
  items.sort((a, b) => {
    const ra = a.class === "passage" ? corpusRank(a.section) : 4 + sectionRank(a.section);
    const rb = b.class === "passage" ? corpusRank(b.section) : 4 + sectionRank(b.section);
    return ra - rb || String(a.id).localeCompare(String(b.id));
  });
  const subjects = ANSAB_SUBJECTS.map((id) => {
    const node = byId.get(id);
    if (!node || node.stub) return null;
    const passages = (subjectPassages.get(id) ?? []).sort((a, b) => corpusRank(a.section) - corpusRank(b.section) || a.id.localeCompare(b.id));
    const counts = { quran: 0, sunnah: 0, seerah: 0, books: 0 };
    for (const p of passages) if (p.section in counts) counts[p.section as keyof typeof counts]++;
    return { id, label: node.label, summary: node.summary, status: node.data.status?.review, section: ansabSectionOf(node), counts, passages: passages.map((p) => p.id) };
  }).filter((x): x is NonNullable<typeof x> => !!x);
  return { items, subjects };
}


/** The Centuries, Years and Months Browser's API rows: detected/class-edge passages plus curated records, and the subject index (docs/plan/56-qurun-browser.md). */
function qurunApiData(c: Compiled, edgesFrom: Map<string, { type: string; to: string; inverse: boolean; role?: string }[]>, byId: Map<string, Node>) {
  const real = c.nodes.filter((n) => !n.stub);
  const edgeSubjects = new Map<string, Set<string>>();
  for (const e of c.edges) {
    if (e.type !== "mentions" || !e.from.startsWith("passage/") || !QURUN_SUBJECT_SET.has(e.to)) continue;
    const set = edgeSubjects.get(e.from) ?? new Set<string>();
    set.add(e.to);
    edgeSubjects.set(e.from, set);
  }
  const genreOf = (workId: string | undefined): string[] | undefined =>
    workId ? (byId.get(workId)?.data.genre as string[] | undefined) : undefined;
  const items: Record<string, unknown>[] = [];
  const subjectPassages = new Map<string, { id: string; section: string }[]>();
  for (const n of real) {
    if (n.class === "passage") {
      const corpus = qurunCorpusOf(n.data.work as string | undefined, genreOf(n.data.work as string | undefined), n.data.unit as string | undefined);
      const detected = qurunTopicsOf(n, corpus);
      const edges = edgeSubjects.get(n.id) ?? new Set<string>();
      if (detected.length === 0 && edges.size === 0) continue;
      const subjects = [...new Set([...detected.flatMap((t) => QURUN_TOPIC_SUBJECTS[t] ?? []), ...edges])];
      const kinds = detected.map((t) => QURUN_TOPIC_KIND[t]);
      const kind = kinds.includes("period") ? "period" : "mention";
      const picked = Object.fromEntries(["kind", "work", "ref", "unit", "text", "sura", "aya", "wings", "themes", "tags"].filter((f) => n.data[f] !== undefined).map((f) => [f, n.data[f]]));
      items.push({ ...compact(n), ...picked, section: corpus, kind, subjects, topics: detected, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}) });
      for (const s of subjects) {
        if (!QURUN_SUBJECT_SET.has(s)) continue;
        const list = subjectPassages.get(s) ?? [];
        list.push({ id: n.id, section: corpus });
        subjectPassages.set(s, list);
      }
      continue;
    }
    if (n.tags.includes(QURUN_TAG)) {
      items.push({
        ...compact(n), kind: n.data.kind, wings: n.wings, themes: n.themes, tags: n.tags,
        section: qurunTagSection(n), subjects: [], topics: [], kind2: undefined, connections: edgesFrom.get(n.id) ?? [], prose: Object.keys(n.prose ?? {}),
      });
    }
  }
  const sectionRank = (s: unknown) => (QURUN_SECTIONS as readonly string[]).indexOf(String(s));
  items.sort((a, b) => sectionRank(a.section) - sectionRank(b.section) || String(a.id).localeCompare(String(b.id)));
  const subjects = QURUN_SUBJECTS.map((id) => {
    const node = byId.get(id);
    if (!node || node.stub) return null;
    const passages = (subjectPassages.get(id) ?? []).sort((a, b) => sectionRank(a.section) - sectionRank(b.section) || a.id.localeCompare(b.id));
    const counts = { quran: 0, sunnah: 0, seerah: 0, books: 0 };
    for (const p of passages) if (p.section in counts) counts[p.section as keyof typeof counts]++;
    return { id, label: node.label, summary: node.summary, status: node.data.status?.review, counts, passages: passages.map((p) => p.id) };
  }).filter((x): x is NonNullable<typeof x> => !!x);
  return { items, subjects };
}
