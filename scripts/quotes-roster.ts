// Build the quote scale-up roster approved in docs/delegation/quotes-class-proposal.md.
// The score is deliberately simple and transparent: every component is stored in the generated roster.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import {
  Entity,
  LANGS,
  loadEntities,
  loadPredicates,
  loadStubs,
  p,
  readYaml,
  resolvePredicate,
} from "./lib.js";
import { deriveHonourEdges, deriveInventionEdges, deriveQuoteEdges } from "./build-graph.js";

const PILOT_ROSTER = p("docs", "delegation", "quotes-pilot-roster.yaml");
const DEFAULT_OUT = p("docs", "delegation", "quotes-top500-roster.yaml");
const DEFAULT_LIMIT = 500;

// Role groups estimate how likely a person is to have attributable words that fit the quote class:
// transmitted teaching and jurisprudence first, then authored work, then public office, then media/culture.
const FOUNDATIONAL = new Set(["prophet"]);
const TRANSMITTED = new Set([
  "companion", "scholar", "muhaddith", "hadith-scholar", "transmitter", "jurist", "faqih",
  "theologian", "mufti", "qadi", "judge", "mufassir", "imam", "khatib", "preacher", "teacher",
  "ascetic", "mystic", "sufi", "sufi master", "religious-leader",
]);
const AUTHORED = new Set([
  "writer", "poet", "historian", "philosopher", "linguist", "grammarian", "translator", "academic",
  "professor", "scientist", "orientalist", "educator", "novelist", "playwright", "screenwriter",
  "editor", "traveler", "geographer", "mathematician", "astronomer", "physician", "economist",
]);
const PUBLIC_OFFICE = new Set([
  "caliph", "ruler", "sultan", "statesman", "vizier", "grand-vizier", "emir", "amir", "prince",
  "royal", "regent", "governor", "official", "military", "general", "commander", "military-leader",
  "military-commander", "warrior", "tribal-leader", "patron", "diplomat", "lawyer", "merchant",
  "activist", "politician", "journalist",
]);
const PUBLIC_CULTURE = new Set([
  "presenter", "producer", "director", "film-director", "artist", "musician", "singer", "actor",
  "actress", "reciter", "munshid", "composer", "songwriter", "rapper", "philanthropist",
  "businessman", "entrepreneur", "engineer", "architect", "calligrapher", "influencer", "athlete",
  "coach", "notable", "other",
]);

function roleScore(roles: string[]): number {
  if (roles.some((r) => FOUNDATIONAL.has(r))) return 30;
  if (roles.some((r) => TRANSMITTED.has(r))) return 25;
  if (roles.some((r) => AUTHORED.has(r))) return 18;
  if (roles.some((r) => PUBLIC_OFFICE.has(r))) return 14;
  if (roles.some((r) => PUBLIC_CULTURE.has(r))) return 6;
  return 0;
}

function proseCoverage(id: string): { languages: number; files: string[] } {
  const files: string[] = [];
  for (const lang of LANGS) {
    const file = p("content", lang, "person", `${id.split("/")[1]}.md`);
    if (existsSync(file)) files.push(`content/${lang}/person/${id.split("/")[1]}.md`);
  }
  return { languages: files.length, files };
}

function duplicateRisk(entity: Entity, fileText: string): { kind: string; penalty: number } {
  const slug = entity.id.split("/")[1];
  if (/\b(?:possible|suspected|unresolved) duplicate\b/i.test(fileText)) return { kind: "unresolved-duplicate-note", penalty: -8 };
  if (/\b(?:possible|suspected|unresolved) namesake\b/i.test(fileText)) return { kind: "unresolved-namesake-note", penalty: -6 };
  if (/-d\d{3,}$/.test(slug) || /-\d+$/.test(slug)) return { kind: "disambiguated-slug", penalty: -4 };
  if ((entity.aliases ?? []).length) return { kind: "merged-alias", penalty: -2 };
  return { kind: "none", penalty: 0 };
}

const args = process.argv.slice(2);
const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : DEFAULT_OUT;
const limit = Number(args.includes("--limit") ? args[args.indexOf("--limit") + 1] : DEFAULT_LIMIT);
if (!Number.isInteger(limit) || limit <= 0) throw new Error("--limit must be a positive integer");

const pilot = readYaml<any>(PILOT_ROSTER);
const pilotIds = new Set<string>((pilot.people ?? []).map((x: any) => x.id));
const entities = loadEntities({ shared: true }).map(({ entity }) => entity);
const personFiles = new Map(loadEntities({ shared: true }).filter(({ entity }) => entity.class === "person").map(({ entity, file }) => [entity.id, file]));
const stubs = loadStubs({ shared: true });
const predicates = loadPredicates();

const nodeIds = new Set<string>(entities.map((e) => e.id));
const aliasOwner = new Map<string, string>();
for (const entity of entities) for (const alias of entity.aliases ?? []) if (!nodeIds.has(alias)) aliasOwner.set(alias, entity.id);
const canon = (id: string) => aliasOwner.get(id) ?? id;
for (const stub of stubs) if (stub.id && !nodeIds.has(stub.id) && !aliasOwner.has(stub.id)) nodeIds.add(stub.id);

// Compile the same local edge surface used for this ranking without reading the 1.3GB rendered graph.
const edges = new Set<string>();
const addEdge = (from0: string, to0: string) => {
  const from = canon(from0);
  const to = canon(to0);
  if (!nodeIds.has(from) || !nodeIds.has(to) || from === to) return;
  edges.add(`${from}|${to}`);
};
for (const entity of entities) {
  for (const rel of entity.relations ?? []) {
    const target = canon(String(rel.target ?? ""));
    const resolved = resolvePredicate(predicates, rel.type, entity.class, target.split("/")[0]);
    if (!resolved || resolved.pred.derived || !nodeIds.has(target) || target === entity.id) continue;
    const [from, to] = resolved.reversed ? [target, entity.id] : [entity.id, target];
    edges.add(`${from}|${to}`);
    edges.add(`${to}|${from}`);
  }
}
for (const edge of [
  ...deriveInventionEdges(entities, predicates, nodeIds),
  ...deriveQuoteEdges(entities, predicates, nodeIds),
  ...deriveHonourEdges(entities, predicates, nodeIds),
]) addEdge(edge.from, edge.to);

const degree = new Map<string, number>();
for (const edge of edges) {
  const [from, to] = edge.split("|");
  degree.set(from, (degree.get(from) ?? 0) + 1);
  degree.set(to, (degree.get(to) ?? 0) + 1);
}

const scored = entities
  .filter((entity) => entity.class === "person" && typeof entity.id === "string" && !pilotIds.has(entity.id))
  .map((entity) => {
    const file = personFiles.get(entity.id)!;
    const fileText = readFileSync(file, "utf8");
    const prose = proseCoverage(entity.id);
    const importance = entity.importance === 1 ? 20 : entity.importance === 2 ? 12 : 0;
    const completeness = entity.status?.completeness === 3 ? 15 : entity.status?.completeness === 2 ? 9 : entity.status?.completeness === 1 ? 4 : 0;
    const coverage = prose.languages * 3;
    const wikidata = entity.external_ids?.wikidata ? 5 : 0;
    const roles = roleScore((entity.roles ?? []).map(String));
    const graphDegree = degree.get(entity.id) ?? 0;
    const degreeScore = Math.min(20, Math.round(Math.log1p(graphDegree) * 3));
    const risk = duplicateRisk(entity, fileText);
    const score = importance + completeness + coverage + wikidata + roles + degreeScore + risk.penalty;
    return {
      id: entity.id,
      label: entity.label,
      roles: entity.roles ?? [],
      score,
      components: {
        importance,
        completeness,
        prose_languages: coverage,
        wikidata,
        roles,
        graph_degree: degreeScore,
        duplicate_risk: risk.penalty,
      },
      evidence: {
        importance: entity.importance ?? null,
        status: entity.status ?? null,
        prose_languages: prose.languages,
        wikidata: entity.external_ids?.wikidata ?? null,
        graph_degree: graphDegree,
        aliases: entity.aliases ?? [],
        duplicate_risk: risk.kind,
      },
    };
  })
  .sort((a, b) => b.score - a.score || b.evidence.graph_degree - a.evidence.graph_degree || a.id.localeCompare(b.id));

const people = scored.slice(0, limit).map((row, index) => ({
  rank: index + 1,
  id: row.id,
  label: row.label,
  score: row.score,
  batch: Math.floor(index / 25) + 1,
  status: "queued",
  quotes_target: 10,
  roles: row.roles,
  components: row.components,
  evidence: row.evidence,
}));

const roster = {
  roster_version: 1,
  generated_by: "scripts/quotes-roster.ts",
  source_rule: "docs/delegation/quotes-class-proposal.md scale_gate",
  generated_at: new Date().toISOString().slice(0, 10),
  person_records_scored: scored.length,
  pilot_people_excluded: [...pilotIds],
  selection: `top ${limit} scored person records after excluding the completed ${pilotIds.size}-person pilot`,
  batch_size: 25,
  quotes_per_person_target: 10,
  score_formula: {
    importance: "cornerstone=20, major subject=12, unmarked=0",
    completeness: "3=15, 2=9, 1=4, absent=0",
    prose_languages: "existing content/<lang>/person files ×3 (0-21)",
    wikidata: "record has external_ids.wikidata=5, otherwise 0",
    roles: "prophet=30; transmitted scholarship=25; authored/cultural knowledge=18; public office=14; public culture=6; none/other=0",
    graph_degree: "min(20, round(3 × ln(1 + deduplicated incident graph edges)))",
    duplicate_risk: "unresolved duplicate note=-8; unresolved namesake note=-6; disambiguated slug=-4; merged alias=-2; none=0",
    ordering: "score desc, raw graph degree desc, id asc",
  },
  research_protocol: pilot.research_protocol,
  people,
};

writeFileSync(out, stringify(roster, { lineWidth: 0 }));
console.log(`wrote ${out}: ${people.length} people, ${Math.ceil(people.length / 25)} batches, ${scored.length} non-pilot people scored`);
console.log(`top 10: ${people.slice(0, 10).map((x) => `${x.rank}:${x.id}=${x.score}`).join(", ")}`);
