// Fills a Neo4j instance from the graph in git, and keeps it in step.
//
// Git is the single source of truth: this script reads the repository, compiles the graph (scripts/build-graph.ts),
// projects it (scripts/graph/projection.ts) and makes the database agree with it. Nothing is ever written to Neo4j
// by any other road, so a database that is lost, paused away or damaged is rebuilt by one run of this script.
//
//   npm run neo4j:sync -- --dry-run                      count what would be loaded and check it against the tier; no database
//   npm run neo4j:sync -- --env-file <file> --schema     apply scripts/graph/schema.cypher
//   npm run neo4j:sync -- --env-file <file>              incremental: write only the records whose rows changed, delete what left git
//   npm run neo4j:sync -- --env-file <file> --mode full_reconcile    rewrite every node and edge, schema included
//   npm run neo4j:sync -- --env-file <file> --audit      print what the database holds (counts by label and type, indexes)
//   … --environment uat|production                       stamp the database with its environment, and refuse the other's credentials
//   npm run neo4j:sync -- --dry-run --write-projection <file>        compile once and keep the rows
//   npm run neo4j:sync -- --env-file <file> --projection <file>      load those rows (UAT, then production, from one compile)
//
// The connection comes from NEO4J_URI, NEO4J_USERNAME, NEO4J_PASSWORD and NEO4J_DATABASE, in the environment or in
// the file named by --env-file (the credentials file Aura offers for download has exactly these keys; the local
// mirror's is docker/neo4j/local.env). NEO4J_TIER (free, professional, local) says which limits to check.
//
// How a run stays safe to repeat: every node carries the hash of its row and the hash of its outgoing edges, so an
// incremental run compares hashes and touches only what differs; every edge is MERGEd on a key and stamped with the
// run's id, and the edges of a rewritten record that do not carry the stamp are removed afterwards. A run that stops
// half way leaves hashes that no longer match, and the next run finishes the work.
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { compile, type Compiled } from "../build-graph.js";
import { CLASSES, loadPredicates, p, readYaml } from "../lib.js";
import { readBigJson } from "../lib/graph-file.mjs";
import { Neo4jHttp, configFrom, readEnvFile, splitStatements } from "./neo4j-http.js";
import { GRAPH_LANGS, KIND_LABELS, PROJECTION_VERSION, capacity, capacityReport, project, projectionFromLines, projectionLines, trimToTier, type NeoNode, type NeoPerspective, type NeoRel, type Projection } from "./projection.js";

export interface Remote { hash: string | null; outHash: string | null }
export interface Plan { upsert: NeoNode[]; relink: NeoNode[]; remove: string[] }

/** What a run has to do, from the rows wanted and the hashes the database holds. `full` rewrites everything. */
export function plan(want: Projection, remote: Map<string, Remote>, full: boolean): Plan {
  const upsert: NeoNode[] = [], relink: NeoNode[] = [];
  for (const n of want.nodes) {
    const r = remote.get(n.id);
    if (full || !r || r.hash !== n.hash) upsert.push(n);
    if (full || !r || r.outHash !== n.outHash) relink.push(n);
  }
  const ids = new Set(want.nodes.map((n) => n.id));
  return { upsert, relink, remove: [...remote.keys()].filter((id) => !ids.has(id)).sort() };
}

/**
 * A deletion larger than this share of what the database holds stops the run: a compile that came out short (a
 * broken checkout, a failed read) must never empty the database. `--allow-mass-delete` is the deliberate override.
 */
export const MASS_DELETE_SHARE = 0.02;
export function massDelete(remove: number, remote: number): boolean {
  return remove > 50 && remove > remote * MASS_DELETE_SHARE;
}

const chunks = <T>(list: T[], size: number): T[][] => { const out: T[][] = []; for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size)); return out; };
function groupBy<T>(list: T[], key: (t: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const x of list) (out.get(key(x)) ?? out.set(key(x), []).get(key(x))!).push(x);
  return out;
}
/** A label or relationship type about to be written into statement text: letters, digits and underscores only. */
function ident(s: string): string {
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(s)) throw new Error(`sync: "${s}" cannot be a label or a relationship type`);
  return s;
}

/**
 * The names a reader sees for predicates and classes, in the museum's languages, read from where the site reads
 * them: schema/predicates.yaml and the `class` block of i18n/<lang>.yaml. The graph API answers with these, so a
 * relation is called the same thing in the API as on the page. A language a name does not have yet is simply absent.
 */
export function vocabulary() {
  const classes: Record<string, Record<string, string>> = Object.fromEntries(CLASSES.map((c) => [c, {}]));
  for (const l of GRAPH_LANGS) {
    const block = readYaml<any>(p("i18n", `${l}.yaml`))?.class ?? {};
    for (const c of CLASSES) if (typeof block[c] === "string" && block[c].trim()) classes[c][l] = block[c].trim();
  }
  const predicates = Object.fromEntries(Object.entries(loadPredicates()).map(([name, v]) => [name, {
    inverse: v.inverse, label: v.label ?? {}, inverse_label: v.inverse_label ?? {}, domain: v.domain ?? [], range: v.range ?? [],
  }]));
  return { langs: [...GRAPH_LANGS], classes, predicates };
}

export interface SyncOptions {
  full: boolean; batch: number; allowMassDelete: boolean; mode: string; log?: (line: string) => void; vocabulary?: unknown;
  /** `uat` or `production`: stamped on the database at its first sync, and checked at every later one. */
  environment?: string;
}
export interface SyncResult { nodesWritten: number; relsWritten: number; perspectivesWritten: number; removed: number; relinked: number; rev: string }

/** Make the database agree with the projection. Idempotent; see the head of this file. */
export async function sync(db: Neo4jHttp, want: Projection, opts: SyncOptions): Promise<SyncResult> {
  const log = opts.log ?? (() => {});
  const rev = `${want.commit?.slice(0, 12) ?? "nogit"}-${Date.now().toString(36)}`;

  // Two instances, two sets of credentials: a run that names one environment and is handed the other's credentials
  // stops here, before it reads or writes anything else. The first sync of an instance stamps it.
  if (opts.environment) {
    const [stamp] = (await db.run("OPTIONAL MATCH (m:Meta {id: 'sync'}) RETURN m.environment AS environment")).rows;
    if (stamp?.environment && stamp.environment !== opts.environment) {
      throw new Error(`sync: this database belongs to the "${stamp.environment}" environment, and this run is for "${opts.environment}". Check which credentials the run was given; nothing was changed.`);
    }
  }

  const remoteRows = await db.run("MATCH (n:Entity) RETURN n.id AS id, n.hash AS hash, n.out_hash AS outHash");
  const remote = new Map<string, Remote>(remoteRows.rows.map((r) => [String(r.id), { hash: r.hash ?? null, outHash: r.outHash ?? null }]));
  const todo = plan(want, remote, opts.full);
  log(`plan: ${todo.upsert.length} nodes to write, ${todo.relink.length} records to relink, ${todo.remove.length} to remove (database holds ${remote.size})`);
  if (massDelete(todo.remove.length, remote.size) && !opts.allowMassDelete) {
    throw new Error(`sync: refusing to delete ${todo.remove.length} of ${remote.size} nodes in one run (more than ${MASS_DELETE_SHARE * 100}%). If the graph in git really lost them, run again with --allow-mass-delete; examples: ${todo.remove.slice(0, 5).join(", ")}`);
  }

  // 1. Nodes, grouped by label set. The properties are replaced whole, so a field that left the record leaves the node.
  let nodesWritten = 0;
  for (const [labels, group] of groupBy(todo.upsert, (n) => n.labels.join(":"))) {
    const statement = `UNWIND $rows AS row MERGE (n:Entity {id: row.id}) WITH n, row, n.out_hash AS kept SET n = row.props SET n.out_hash = kept REMOVE ${KIND_LABELS.map((l) => `n:${ident(l)}`).join(", ")} SET ${labels.split(":").map((l) => `n:${ident(l)}`).join(", ")}`;
    for (const rows of chunks(group, opts.batch)) {
      await db.run(statement, { rows: rows.map((n) => ({ id: n.id, props: { ...n.props, hash: n.hash } })) });
      nodesWritten += rows.length;
    }
  }
  log(`nodes: ${nodesWritten} written`);

  // 2. Edges and perspectives of every record whose outgoing side changed.
  const relinkIds = new Set(todo.relink.map((n) => n.id));
  const rels: NeoRel[] = want.rels.filter((r) => relinkIds.has(r.from));
  let relsWritten = 0;
  for (const [type, group] of groupBy(rels, (r) => r.type)) {
    const statement = `UNWIND $rows AS row MATCH (a:Entity {id: row.from}) MATCH (b:Entity {id: row.to}) MERGE (a)-[r:${ident(type)} {key: row.key}]->(b) SET r = row.props`;
    for (const rows of chunks(group, opts.batch)) {
      await db.run(statement, { rows: rows.map((r) => ({ from: r.from, to: r.to, key: r.props.key, props: { ...r.props, rev } })) });
      relsWritten += rows.length;
    }
  }
  const perspectives: NeoPerspective[] = want.perspectives.filter((x) => relinkIds.has(x.of));
  for (const rows of chunks(perspectives, opts.batch)) {
    await db.run(
      "UNWIND $rows AS row MATCH (a:Entity {id: row.of}) MERGE (x:Perspective {id: row.id}) SET x = row.props MERGE (a)-[r:HAS_PERSPECTIVE {key: row.id}]->(x) SET r.rev = $rev",
      { rev, rows: rows.map((x) => ({ id: x.id, of: x.of, props: { ...x.props, rev } })) },
    );
    const held = rows.flatMap((x) => x.holders.map((h) => ({ id: x.id, holder: h })));
    for (const part of chunks(held, opts.batch)) {
      await db.run("UNWIND $rows AS row MATCH (x:Perspective {id: row.id}) MATCH (h:Entity {id: row.holder}) MERGE (x)-[r:HAS_HOLDER {key: row.holder}]->(h) SET r.rev = $rev", { rev, rows: part });
    }
  }
  // Whatever a relinked record still points at without this run's stamp is no longer in git.
  for (const ids of chunks([...relinkIds], opts.batch)) {
    await db.run("UNWIND $ids AS id MATCH (:Entity {id: id})-[:HAS_PERSPECTIVE]->(x:Perspective) WHERE x.rev <> $rev DETACH DELETE x", { rev, ids });
    await db.run("UNWIND $ids AS id MATCH (:Entity {id: id})-[:HAS_PERSPECTIVE]->(:Perspective)-[h]->() WHERE h.rev IS NULL OR h.rev <> $rev DELETE h", { rev, ids });
    await db.run("UNWIND $ids AS id MATCH (:Entity {id: id})-[r]->() WHERE r.rev IS NULL OR r.rev <> $rev DELETE r", { rev, ids });
  }
  for (const rows of chunks(todo.relink, opts.batch)) {
    await db.run("UNWIND $rows AS row MATCH (n:Entity {id: row.id}) SET n.out_hash = row.outHash", { rows: rows.map((n) => ({ id: n.id, outHash: n.outHash })) });
  }
  log(`edges: ${relsWritten} written for ${relinkIds.size} records; perspectives: ${perspectives.length}`);

  // 3. Records that left git, with their perspectives.
  for (const ids of chunks(todo.remove, opts.batch)) {
    await db.run("UNWIND $ids AS id MATCH (n:Entity {id: id}) OPTIONAL MATCH (n)-[:HAS_PERSPECTIVE]->(x:Perspective) DETACH DELETE x, n", { ids });
  }
  if (todo.remove.length) log(`removed: ${todo.remove.length}`);

  // 4. What the database now stands for. The graph API reads this node to say which commit it answers from.
  await db.run(
    "MERGE (m:Meta {id: 'sync'}) SET m.commit = $commit, m.generated = $generated, m.synced_at = datetime(), m.rev = $rev, m.mode = $mode, m.projection_version = $version, m.nodes = $nodes, m.rels = $rels, m.perspectives = $perspectives, m.environment = coalesce($environment, m.environment)",
    { commit: want.commit ?? "", generated: want.generated, rev, mode: opts.mode, version: PROJECTION_VERSION, nodes: want.nodes.length, rels: want.rels.length, perspectives: want.perspectives.length, environment: opts.environment ?? null },
  );
  await db.run("MERGE (m:Meta {id: 'vocabulary'}) SET m.json = $json, m.rev = $rev", { json: JSON.stringify(opts.vocabulary ?? vocabulary()), rev });
  return { nodesWritten, relsWritten, perspectivesWritten: perspectives.length, removed: todo.remove.length, relinked: relinkIds.size, rev };
}

/** What the database holds: totals, nodes by label, relationships by type, the sync record and the indexes. */
export async function audit(db: Neo4jHttp) {
  const one = async (q: string) => (await db.run(q)).rows;
  const [nodes] = await one("MATCH (n) RETURN count(n) AS n");
  const [rels] = await one("MATCH ()-[r]->() RETURN count(r) AS n");
  const labels = await one("MATCH (n) UNWIND labels(n) AS label RETURN label, count(*) AS n ORDER BY n DESC, label");
  const types = await one("MATCH ()-[r]->() RETURN type(r) AS type, count(*) AS n ORDER BY n DESC, type");
  const meta = await one("MATCH (m:Meta {id: 'sync'}) RETURN m.commit AS commit, toString(m.synced_at) AS synced_at, m.mode AS mode, m.nodes AS nodes, m.rels AS rels, m.perspectives AS perspectives, m.environment AS environment");
  const indexes = await one("SHOW INDEXES YIELD name, type, state, entityType, labelsOrTypes, properties RETURN name, type, state, entityType, labelsOrTypes, properties ORDER BY name");
  const constraints = await one("SHOW CONSTRAINTS YIELD name, type, labelsOrTypes, properties RETURN name, type, labelsOrTypes, properties ORDER BY name");
  return { nodes: Number(nodes.n), rels: Number(rels.n), labels, types, meta: meta[0] ?? null, indexes, constraints };
}

export async function applySchema(db: Neo4jHttp): Promise<number> {
  const statements = splitStatements(readFileSync(p("scripts", "graph", "schema.cypher"), "utf8"));
  for (const s of statements) await db.run(s);
  return statements.length;
}

function parseArgs(argv: string[]) {
  const flag = (name: string) => argv.includes(`--${name}`);
  const value = (name: string) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
  return {
    dryRun: flag("dry-run"), schema: flag("schema"), audit: flag("audit"), fromCache: flag("from-cache"), allowMassDelete: flag("allow-mass-delete"),
    mode: value("mode") ?? "incremental", envFile: value("env-file"), tier: value("tier"), batch: Number(value("batch") ?? 2000), report: value("report"),
    projection: value("projection"), writeProjection: value("write-projection"), environment: value("environment"),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!["incremental", "full_reconcile"].includes(args.mode)) throw new Error(`--mode must be incremental or full_reconcile, got "${args.mode}"`);
  if (!Number.isInteger(args.batch) || args.batch < 1 || args.batch > 10_000) throw new Error("--batch must be a whole number from 1 to 10000");
  const env = { ...process.env, ...(args.envFile ? readEnvFile(args.envFile) : {}) } as Record<string, string | undefined>;
  const tier = args.tier ?? env.NEO4J_TIER ?? "free";
  const note = (md: string) => { console.log(md); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n\n"); };

  // --schema and --audit are jobs of their own: they talk to the database and never compile or write the graph.
  if (args.audit || args.schema) {
    const db = new Neo4jHttp(configFrom(env));
    if (args.schema) console.log(`schema: ${await applySchema(db)} statements applied`);
    if (args.audit) {
      const a = await audit(db);
      const used = capacity({ commit: null, generated: "", nodes: [], rels: [], perspectives: [] }, tier);
      console.log(JSON.stringify({ tier, limitNodes: used.limitNodes, limitRels: used.limitRels, nodeShare: a.nodes / used.limitNodes, relShare: a.rels / used.limitRels, ...a }, null, 1));
      if (args.report) writeFileSync(args.report, JSON.stringify(a, null, 1));
    }
    return;
  }

  const environment = args.environment ?? env.NEO4J_ENVIRONMENT;
  if (environment && !/^[a-z][a-z0-9-]{1,30}$/.test(environment)) throw new Error("--environment must be a short lower-case name (uat, production)");
  // Reachability first: a two-minute compile should not precede discovering the instance is unreachable.
  const db = args.dryRun ? undefined : new Neo4jHttp(configFrom(env), fetch, 6, environment);
  if (db) { await db.preflight(); console.log(`neo4j: ${environment ?? "instance"} reachable`); }

  const started = Date.now();
  let whole: Projection;
  if (args.projection) {
    // Line by line: the file is a few hundred megabytes, more than one string should hold.
    const buf = readFileSync(args.projection);
    const lines = function* () { let a = 0; for (let b = buf.indexOf(10); b >= 0; a = b + 1, b = buf.indexOf(10, a)) yield buf.toString("utf8", a, b); if (a < buf.length) yield buf.toString("utf8", a); };
    whole = projectionFromLines(lines());
  } else {
    const compiled: Pick<Compiled, "nodes" | "edges" | "commit" | "generated"> = args.fromCache ? (readBigJson(p(".cache", "graph.json")) as Compiled) : compile({ prose: false });
    whole = project(compiled);
  }
  if (args.writeProjection) {
    const fd = openSync(args.writeProjection, "w");
    try { for (const line of projectionLines(whole)) writeSync(fd, line + "\n"); } finally { closeSync(fd); }
    console.log(`projection written to ${args.writeProjection}`);
  }
  const before = capacity(whole, tier);
  // The capacity gate: a graph past 90% of the tier is reported loudly; one that no longer fits is loaded as its
  // priority subgraph, under the ceiling, so the database and the API keep working while the tier is decided.
  const fitted = before.status === "over" ? trimToTier(whole, tier) : { projection: whole, dropped: { nodes: 0, rels: 0, perspectives: 0 } };
  const want = fitted.projection;
  note(`### Neo4j sync (${args.dryRun ? "dry run" : args.mode}), commit \`${want.commit?.slice(0, 12) ?? "none"}\`\n\n${capacityReport(before, fitted.dropped)}`);
  console.log(`compiled and projected in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  if (args.report) writeFileSync(args.report, JSON.stringify({ commit: want.commit, capacity: before, dropped: fitted.dropped }, null, 1));
  if (args.dryRun) return;

  if (!db) throw new Error("sync: internal error: no database client outside a dry run");
  const full = args.mode === "full_reconcile";
  if (full) console.log(`schema: ${await applySchema(db)} statements applied`);
  const result = await sync(db, want, { full, batch: args.batch, allowMassDelete: args.allowMassDelete, mode: args.mode, environment, log: (l) => console.log(l) });
  const after = await audit(db);
  note(`Wrote ${result.nodesWritten} nodes and ${result.relsWritten} relationships, relinked ${result.relinked} records, removed ${result.removed}. The database now holds ${after.nodes.toLocaleString("en-US")} nodes and ${after.rels.toLocaleString("en-US")} relationships (${((Date.now() - started) / 1000).toFixed(0)} s).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
}
