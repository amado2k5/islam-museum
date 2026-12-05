# The graph schema and the git-to-Neo4j ingestion

Written 3 December 2026.

**Status.** The graph query service is **live in production since 4 December 2026** at `https://api.islam.museum/v1/graph`
(the founder released the Worker that day). It is not released to UAT, where its address will be
`https://uat-api.islam.museum/v1/graph`. Both AuraDB Free instances hold the graph as loaded on 3 December 2026 until the
founder runs the sync again; `/v1/graph/health` names the commit and the time. On the day this was written, 3 December,
nothing answered at the public address.
`http://127.0.0.1:8799/v1/graph` is where `wrangler dev` serves it locally. Operations (going live, secrets, rotation,
recovery) are in the runbook, [`docs/engineering/93-neo4j-graph-api.md`](../engineering/93-neo4j-graph-api.md); the decision is
[`docs/adr/0003-graph-query-service.md`](../adr/0003-graph-query-service.md). The HTTP and MCP reference is
[`MULTI_HOP_API_AND_MCP_GUIDE.md`](MULTI_HOP_API_AND_MCP_GUIDE.md).

This document describes the property graph as the code writes it, and the script that writes it. Every name, default and
limit below is taken from `scripts/graph/projection.ts`, `scripts/graph/sync-to-neo4j.ts`, `scripts/graph/neo4j-http.ts`,
`scripts/graph/schema.cypher`, the workflows under `.github/workflows/` and `docker/neo4j/`. Where the code and this text
disagree, the code is right and this text should be corrected.

## 1. The shape of the pipeline

```
data/, schema/predicates.yaml, i18n/*.yaml     the graph in git: the only source of truth
   |  scripts/build-graph.ts  compile()        records, wanted stubs, aliases, derived edges, held-back dates
   |  scripts/graph/projection.ts  project()   labelled property-graph rows (no database, no network)
   |  scripts/graph/sync-to-neo4j.ts           makes one Neo4j instance agree with the rows
   v
Neo4j (one AuraDB instance per environment, or the local Docker mirror)    a read projection, never edited by hand
```

- The projection starts from `compile({ prose: false })`, the same compiler the site and the static API use, so aliases,
  stubs, derived edges and unverified dates held back by the compiler are settled before a row is made. Prose
  (`content/`) is not projected.
- Nothing writes to the database except the sync script (and the Worker's daily keep-alive, section 9). A database that is
  lost, paused away or damaged is rebuilt by one full sync.
- The sync talks to Neo4j through the Query API over HTTPS (`scripts/graph/neo4j-http.ts`), one statement per request,
  parameters always apart from the statement text. There is no driver and no new dependency.

## 2. The property-graph model

### 2.1 Labels

| Label | On what | Rule (from `scripts/graph/projection.ts`) |
|---|---|---|
| `:Entity` | every record and every wanted stub | always |
| `:<Class>` (`:Person`, `:Work`, `:Group`, `:Concept`, `:Place`, `:Source`, `:Passage`, ...) | the record's class | `pascal(class)`: `person` becomes `Person`, `divine-name` would become `DivineName` |
| `:Stub` | a wanted stub (an id that is referred to but has no record yet) | `n.stub` is set |
| `:Sect` | `group` records | `kind` is `sect` or `denomination` |
| `:Madhhab` | `group` records | `kind` is `madhhab` |
| `:Fatwa` | `work` records | `kind` is `fatwa` |
| `:Lexicon` | `work` records | `genre` is `lexicon`, or the record carries the tag `maajim-browser` |
| `:DivineName` | `concept` records | `kind` is `divine-name` |
| `:Term` | `concept` records | `kind` is `term` |
| `:Era` | `period` records | always |
| `:Perspective` | one position of a record's `perspectives` block | see 2.5 |
| `:Meta` | bookkeeping | see 2.6 |
| `:Heartbeat` | bookkeeping | see 2.6 |

The kind labels (`KIND_LABELS`: Sect, Madhhab, Fatwa, Lexicon, DivineName, Term, Era, Stub) exist because queries ask for
them by name. The sync removes all of them from a node and sets the current set again, so a record whose `kind` changed
loses the old label. The class labels come from the classes of the graph (`CLASSES` in `scripts/lib.ts`); the runbook counts
26.

### 2.2 Node properties

Empty values are not written: a property that a record does not have does not exist on the node. All of these are on
`:Entity` nodes unless the row says otherwise.

| Property | Type | Meaning |
|---|---|---|
| `id` | string | the record id, `class/slug` (immutable in git; unique, see section 4) |
| `class`, `slug` | string | the two halves of the id |
| `kind` | string | the record's `kind` (for the `screen` class, `format` first, then `kind`) |
| `stub` | boolean | true for a wanted stub |
| `label_<lang>`, `summary_<lang>` | string | name and summary, for each of `ar`, `en`, `ur`, `tr`, `id`, `fr`, `es` that the record has |
| `wings`, `regions`, `periods`, `themes`, `tags` | string list | the compiler's classification of the record |
| `sources` | string list | ids of the sources the record cites |
| `review` | string | the record's `status.review` |
| `importance`, `wikidata` | string | `importance` mark and `external_ids.wikidata` |
| `degree` | integer | number of relations written that touch the record, either direction, each counted once |
| `lat`, `lon` | float | coordinates, when the record has a pair of numbers |
| `start_year_ce`, `start_year_ah`, `start_edtf`, `end_year_ce`, `end_year_ah`, `end_edtf` | integer / string | the record's span (see below) |
| `ah_derived` | boolean | set when a Hijri year was converted from the CE year rather than read from the record |
| `century_ah` | integer | `ceil(year_ah / 100)`; a person is placed by the death year first, everything else by the start year first |
| `hash`, `out_hash` | string | sync bookkeeping (section 4) |

Person records (`:Person`) also carry `birth_year_ce`, `birth_year_ah`, `death_year_ce`, `death_year_ah`, `gender`,
`traditions`, `occupations`, `roles` and `madhhab`. `madhhab` is a list: the ids of the `group` records of kind `madhhab`
that the person is `member_of`.

Source records (`:Source`) also carry `title`, `author` (CSL names joined as "Given Family; ..."), `issued_year`,
`publisher`, `url`, `source_type`, `language`, `edition`, `isbn`, `doi`, `reliability_note`. Work records carry `genre` and
`language`.

How the span fields are chosen, by class (`spanFields`): person: born (or floruit) to died; event: `date.start` to
`date.end`; period and polity: `start` to `end`; group: founded to dissolved; place: founded; building: built; object: made;
work: composed; award: since to until; every other class has no span.

How years are read (`yearsOf`): CE comes from the leading year of the EDTF string. AH comes from the record's own Hijri
string when it has one; otherwise it is converted from the CE year (a year before the Hijra gets none), taken at mid-year, and
`ah_derived` is set. A date the compiler holds back as unverified is not projected.

### 2.3 Relationships

- One relationship type per predicate of `schema/predicates.yaml`, in capitals: `student_of` is `STUDENT_OF`, `authored` is
  `AUTHORED`, `member_of` is `MEMBER_OF`, `mentions` is `MENTIONS`. The projection refuses anything that is not a plain
  lower-case predicate name.
- Each relation is written once, in the forward direction as it is written in git (the compiler's inverse edges are not
  projected). Queries walk the arrows in both directions. `student_of` runs from the student to the teacher.
- Both ends must exist as nodes; an edge to an id with no node is not written.

Relationship properties:

| Property | Meaning |
|---|---|
| `key` | `<to id>\|<first 12 hex of the hash of the other properties>`: tells parallel edges apart and is what the loader MERGEs on |
| `sources` | the sources written on the relation itself |
| `role`, `note`, `via`, `confidence`, `perspective` | as in the graph |
| `derived` | true for a relation the compiler derived |
| `start_year_ce`, `start_edtf`, `end_year_ce`, `end_edtf` | the relation's time span |
| `verified` | true when the relation carries its own source; an edge without one rests on the record's sources as a whole |
| `rev` | the id of the sync run that wrote it (section 4) |

### 2.4 The two structural relationship types

`HAS_PERSPECTIVE` and `HAS_HOLDER` (`STRUCTURAL_TYPES`) are not predicates and no path search walks them.
`scripts/graph/projection.test.ts` checks that neither name is a predicate in capitals (`held_by` is one, which is why the
names are not `HELD_BY`).

### 2.5 Perspective nodes

Each item of a record's `perspectives` block becomes a node: `(record)-[:HAS_PERSPECTIVE]->(:Perspective)-[:HAS_HOLDER]->(person)`.

| Property | Meaning |
|---|---|
| `id` | `<record id>#<position id>`; the position id is the item's `id`, or `p<n>` when it has none |
| `of`, `pid`, `position` | the record id, the position id, the 1-based order in the block |
| `tradition`, `standing` | as written |
| `stance_<lang>`, `summary_<lang>`, `label_<lang>` | per language, when present |
| `sources` | the position's own sources |
| `rev` | sync run id |

`HAS_PERSPECTIVE` carries `key` (the perspective id) and `rev`; `HAS_HOLDER` carries `key` (the holder's id) and `rev`. A
holder id that is not a node is dropped. The order of positions is the record's own order.

### 2.6 Bookkeeping nodes

| Node | Properties |
|---|---|
| `(:Meta {id:'sync'})` | `commit`, `generated`, `synced_at` (datetime), `rev`, `mode`, `projection_version`, `nodes`, `rels`, `perspectives`, `environment` |
| `(:Meta {id:'vocabulary'})` | `json` (a JSON string with `langs`, `classes` (class names per language, from the `class` block of `i18n/<lang>.yaml`), and `predicates` (each predicate's `inverse`, `label`, `inverse_label`, `domain`, `range`, from `schema/predicates.yaml`)), `rev` |
| `(:Heartbeat {id:'keepalive'})` | `lastPing` (epoch milliseconds), written by the Worker once a day |

The Worker reads `sync` to say which commit it answers from and `vocabulary` to name relations and classes in the reader's
language. `Meta.nodes` and `Meta.rels` are the projection's counts at the last sync (perspectives are counted apart).

## 3. Constraints and indexes (`scripts/graph/schema.cypher`)

Every statement is idempotent (`IF NOT EXISTS`), one per semicolon, comment lines starting `//`.

| Name | Kind | On |
|---|---|---|
| `entity_id` | uniqueness constraint | `(:Entity).id` |
| `perspective_id` | uniqueness constraint | `(:Perspective).id` |
| `meta_id` | uniqueness constraint | `(:Meta).id` |
| `heartbeat_id` | uniqueness constraint | `(:Heartbeat).id` |
| `entity_slug` | range index | `(:Entity).slug` |
| `entity_class_kind` | range index | `(:Entity).class, kind` |
| `entity_century_ah` | range index | `(:Entity).century_ah` |
| `entity_start_year_ah`, `entity_end_year_ah` | range indexes | `(:Entity).start_year_ah`, `(:Entity).end_year_ah` |
| `person_birth_year_ah`, `person_death_year_ah` | range indexes | `(:Person).birth_year_ah`, `(:Person).death_year_ah` |
| `entity_degree` | range index | `(:Entity).degree` |
| `entity_labels` | full-text index | `(:Entity)` on `label_ar`, `label_en`, `label_ur`, `label_tr`, `label_id`, `label_fr`, `label_es`; analyzer `standard-no-stop-words` |

The schema is applied by `--schema`, and by every `full_reconcile` run before it writes. An incremental run does not apply
it. The file's own header notes the index purposes (the century slider, chronological checks on a chain of teachers, best
connected neighbours first, find a record by name).

## 4. Identity and hashes: how an incremental sync knows what changed

- **Identity.** A node is identified by `id` (`class/slug`); a slug alone is unique only within its class, so the
  uniqueness constraint is on `id`. Renames in git go through `aliases`, so the compiler's node list already reflects
  them.
- **Row hash `hash`.** `sha1(JSON([PROJECTION_VERSION, labels, properties sorted by name]))` of the node row, stored on the
  node as `hash`.
- **Outgoing hash `out_hash`.** `sha1(JSON([PROJECTION_VERSION, the node's outgoing relationships (type, to, properties),
  the node's perspectives (properties, holders)]))`, stored as `out_hash`. Relationships belong to the record they leave.
- **`PROJECTION_VERSION`** is `1`. It is part of both hashes, so bumping it rewrites every node on the next sync.
- **Edge key.** `key` (section 2.3) is the MERGE key of a relationship; the tuple (from, type, key) identifies it.
- **Run stamp `rev`.** Each run makes `rev = <first 12 characters of the commit>-<base-36 time>` (`nogit` when there is no
  commit). Every relationship, perspective and holder edge written in the run carries it. After a record's edges are
  rewritten, any edge leaving it without this run's `rev` (or with none) is deleted, and so is any perspective with an older
  `rev`. This is how an edge that left git leaves the database.
- **Stable order.** The projection is sorted, so the same commit always gives the same rows and hashes.

Nodes are written with `SET n = row.props` (properties are replaced whole, so a field that left the record leaves the node),
and `out_hash` is kept across that replacement and rewritten only when the record's edges are rewritten. A run that stops
half way leaves hashes that no longer match, and the next run finishes the work.

## 5. The sync: `scripts/graph/sync-to-neo4j.ts`

Entry point: `npm run neo4j:sync -- <flags>` (`tsx scripts/graph/sync-to-neo4j.ts`).

### 5.1 Connection

`NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE`, from the environment or from the file named by
`--env-file` (`KEY=VALUE` lines, `#` comments; the credentials file Aura offers for download has exactly these keys). The
username defaults to `neo4j`, the database to `neo4j`. An Aura database is named after its instance, not `neo4j`, so it
must be given. The Query API address is `<host>/db/<database>/query/v2`: for a Bolt address (`neo4j+s://<host>`) the host
over HTTPS on port 443, for `http(s)://` addresses the address as given. Requests time out after 180 s and are retried up to
three times on network errors, HTTP 429 and 5xx and transient Neo4j errors.

### 5.2 Flags

| Flag | Default | Effect |
|---|---|---|
| `--dry-run` | off | compile, project and print the capacity report; no database is contacted |
| `--schema` | off | apply `scripts/graph/schema.cypher`; with `--schema` or `--audit` the script does nothing else (no compile, no write of the graph) |
| `--audit` | off | print what the database holds: nodes and relationships (with their share of the tier), nodes by label, relationships by type, the sync record, indexes and constraints |
| `--mode incremental\|full_reconcile` | `incremental` | see 5.3 |
| `--env-file <file>` | none | read `NEO4J_*` (and `NEO4J_TIER`, `NEO4J_ENVIRONMENT`) from this file; the file overrides the process environment |
| `--environment <name>` | `NEO4J_ENVIRONMENT`, else none | environment stamp, a short lower-case name (`uat`, `production`); must match `^[a-z][a-z0-9-]{1,30}$` |
| `--tier <name>` | `NEO4J_TIER`, else `free` | which limits to check: `free`, `professional`, `local` |
| `--batch <n>` | `2000` | rows per statement; a whole number from 1 to 10000 |
| `--allow-mass-delete` | off | override the mass-delete guard (5.4) |
| `--report <file>` | none | write a JSON report (5.7) |
| `--from-cache` | off | read the compiled graph from `.cache/graph.json` instead of compiling |
| `--write-projection <file>` | none | write the projection as NDJSON (a head line, then one row per line: `n` nodes, `r` relationships, `p` perspectives) |
| `--projection <file>` | none | load a projection written by `--write-projection` instead of compiling; refused if written by another `PROJECTION_VERSION` or cut short |

Examples (from the script's own header):

```bash
npm run neo4j:sync -- --dry-run
npm run neo4j:sync -- --env-file <file> --schema
npm run neo4j:sync -- --env-file <file> --environment uat
npm run neo4j:sync -- --env-file <file> --environment uat --mode full_reconcile
npm run neo4j:sync -- --env-file <file> --audit
npm run neo4j:sync -- --dry-run --write-projection <file>     # compile once ...
npm run neo4j:sync -- --env-file <file> --projection <file>   # ... load it into one instance, then the other
```

Memory: the compile holds about 90,000 records in memory; the runbook measured an 8 GB heap as enough (about 9 GB resident,
four to five minutes) and the workflow gives it 12 GB. The repository's `.npmrc` sets `node-options`, and npm puts that in
`NODE_OPTIONS` for every script it runs, over an exported `NODE_OPTIONS`; to give a run more, set `npm_config_node_options`.

### 5.3 Modes

- **`incremental`**: reads `id`, `hash` and `out_hash` of every `:Entity` in the database, then
  1. writes nodes that are missing or whose `hash` differs (grouped by label set, `MERGE (n:Entity {id})`, properties
     replaced, kind labels reset);
  2. for records whose `out_hash` differs (or that are new), MERGEs their relationships on `key`, stamped with `rev`, writes
     their perspectives and holder edges, and deletes whatever leaves them without this run's stamp;
  3. deletes `:Entity` nodes (and their perspectives) that are no longer in the projection;
  4. writes `(:Meta {id:'sync'})` and `(:Meta {id:'vocabulary'})`.
  If nothing changed, nothing is written beyond step 4 (the runbook measured about ten seconds after the compile).
- **`full_reconcile`**: first applies the schema, then treats every node and every record's edges as changed, so everything
  is rewritten. Use it for a first load, after a schema or projection-version change, and after a database was re-created.

Both modes are safe to repeat.

### 5.4 Mass-delete guard

If the plan would delete more than 50 nodes and more than 2% of what the database holds (`MASS_DELETE_SHARE = 0.02`), the run
stops before deleting and names five example ids. `--allow-mass-delete` is the deliberate override. The guard protects
against a compile that came out short (a broken checkout, a failed read). Note that anything not in the loaded projection
counts as a removal, including records left out by the capacity trim (section 7).

### 5.5 Environment stamp

With `--environment`, the run first reads `(:Meta {id:'sync'}).environment`. If it holds a different name, the run stops
before writing anything ("this database belongs to the ... environment"). The first sync stamps the database; later runs
keep the stamp (`coalesce`). The Worker's `/health` reports `environment_mismatch` if its secrets point at the other
environment's database.

### 5.6 Dry run

`--dry-run` compiles, projects, applies the capacity gate and prints the report (and appends it to the GitHub step summary
when `GITHUB_STEP_SUMMARY` is set), then exits. It contacts no database and needs no credentials. With `--write-projection`
it also saves the rows.

### 5.7 Report file and summaries

- `--report <file>` on a sync or dry run writes `{ commit, capacity, dropped }`: the commit, the capacity object (tier,
  node and relationship counts and limits, shares, status, counts by class and by type, perspectives) and what the priority
  trim left out.
- `--report <file>` with `--audit` writes the audit object instead.
- The script prints a Markdown block (and appends it to `GITHUB_STEP_SUMMARY`): the capacity report, then what was written
  (nodes, relationships, records relinked, nodes removed) and the totals the database now holds, with the run time.

### 5.8 Audit

`--audit` prints one JSON object: `tier`, the limits and the share of each used, `nodes`, `rels`, `labels` (count per
label), `types` (count per relationship type), `meta` (commit, synced_at, mode, nodes, rels, perspectives, environment),
`indexes` and `constraints`.

## 6. The workflows

None of these is started by an agent; deployments and production syncs are the founder's, started by hand from the GitHub
Actions tab.

| Workflow | Starts | What it does |
|---|---|---|
| `neo4j-sync.yml` ("Sync Neo4j from git") | by hand: choose `environment` (`uat` or `production`), `mode` (`incremental` or `full_reconcile`) and `ref` (default `main`). On a push to `main` that changes `data/**`, `schema/predicates.yaml`, `i18n/*.yaml`, `scripts/graph/**`, `scripts/build-graph.ts` or `scripts/lib.ts`: UAT only, incremental, and only when the repository variable `NEO4J_AUTOSYNC_UAT` is `true` | calls `neo4j-sync-env.yml`; one sync per environment at a time (concurrency group per instance, no cancelling; the newest waiting run wins) |
| `neo4j-sync-env.yml` (reusable) | called by the above | checks the request, skips with a notice when the environment lacks any of the four secrets, checks out `ref`, `npm ci --ignore-scripts`, runs `npm run neo4j:sync -- --mode <mode> --environment <env> --report neo4j-sync-report.json` with a 12 GB heap (`npm_config_node_options`), and uploads the report as the artifact `neo4j-sync-report-<environment>` (30 days). Timeout 45 minutes |
| `deploy-graph-api.yml`, `deploy-uat-graph-api.yml` | by hand, input `action`: `check` or `release` | call `deploy-graph-api-env.yml`; only the repository owner or an admin may start it; the run tests the Worker, refuses a UAT run that names a production host, and for `release` verifies the deployed Worker's `/health` and the two benchmark connections |
| `graph-api-tests.yml` | pull requests and pushes to `main` that touch `workers/graph-api/**` | `node --test workers/graph-api/test/*.test.mjs` against a stand-in database (the live tests are skipped) |

A sync publishes nothing to Cloudflare. A push to `main` syncs nothing unless the founder has set `NEO4J_AUTOSYNC_UAT`.

Secrets and variables (set per GitHub Environment, `production` and `uat`; values are never in git):

| Name | Kind | Used by | Meaning |
|---|---|---|---|
| `NEO4J_URI` | secret | sync, Worker deploy | the instance's address (Aura gives `neo4j+s://<id>.databases.neo4j.io`) |
| `NEO4J_USERNAME` | secret | sync, Worker deploy | database user |
| `NEO4J_PASSWORD` | secret | sync, Worker deploy | its password |
| `NEO4J_DATABASE` | secret | sync, Worker deploy | database name (named after the instance on Aura) |
| `NEO4J_TIER` | variable (optional) | sync | `free` (default when unset), `professional` or `local` |
| `NEO4J_AUTOSYNC_UAT` | repository variable | `neo4j-sync.yml` | `true` lets pushes sync UAT |
| `WRANGLER_ENV` | variable | Worker deploy | empty for production, `uat` for UAT |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | secrets | Worker deploy | the ones the museum's other deploys use |

The Worker itself reads `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE` (secrets copied to it at release)
and the plain variables `ENVIRONMENT`, `NEO4J_TIER`, `CACHE_SECONDS`, `ROBOTS` from `workers/graph-api/wrangler.production.toml`.
The setup steps for the secrets are in the runbook, section 5; this document does not repeat the commands.

## 7. The capacity gate (AuraDB Free)

Limits (`TIERS` in `scripts/graph/projection.ts`, read from Neo4j's quotas page on 3 December 2026):

| Tier | Nodes | Relationships |
|---|---|---|
| `free` | 200,000 | 400,000 |
| `professional` | no limit checked | no limit checked |
| `local` | no limit checked | no limit checked |

What is counted: nodes = records and stubs + perspective nodes + 3 bookkeeping nodes; relationships = projected
relationships + one `HAS_PERSPECTIVE` per perspective + one `HAS_HOLDER` per holder. The status comes from the larger of the
two shares:

| Status | Condition | What the sync does |
|---|---|---|
| `ok` | below 90% of both limits | loads the whole graph |
| `warn` | 90% (`WARN_AT = 0.9`) up to 100% of either limit | loads the whole graph; the report opens with an alert |
| `over` | above 100% of either limit | loads the **priority subgraph** under 90% of the limits, and says what it left out |

**Priority trim (`trimToTier`).** Nodes are kept in this class order (`CLASS_PRIORITY`): person, work, group, concept,
period, place, polity, event, practice, language, journey, invention, building, object, question, exhibit, job, award, sport,
course, screen, listing, dataset, media, source, passage; within a class by `degree`, highest first, then by id. Perspectives
are kept when there is room and their record is kept; holders are kept when kept. A relationship stays only if both its ends
are kept. If the relationship limit still binds, the types `MENTIONS`, `ABOUT` and `RELATED_TO` (`LOW_PRIORITY_TYPES`) are
given up first, in that order, and then the remainder is cut. The outgoing hash of every kept node is made again from what
is actually loaded.

**Reading the capacity report** (printed by every run, dry or not):

1. If the status is not `ok`, it opens with a `[!CAUTION]` block: the tier, whether the graph has passed 90% or no longer
   fits, the nodes and relationships against their limits with percentages, and the upgrade steps it knows (AuraDB
   Professional, 1 GB or 2 GB, $0.09 per GB-hour, about $66 a month for 1 GB at the price read on 3 December 2026; the
   instance's menu, Upgrade; then set the environment's `NEO4J_TIER` variable to `professional` and run a `full_reconcile`).
2. A table: nodes and relationships, count, the tier's limit, share used.
3. If a trim happened, a line "Loaded a priority subgraph: N nodes, N relationships and N perspectives were left out to stay
   under 90.0% of the tier."
4. "Nodes by class" (largest first, with the perspective count) and "Relationships by type" (the 20 largest, then "and N
   more").

State on 3 December 2026 (runbook, commit `84d77a90f5b`): 93,517 nodes (92,092 records and stubs, 1,422 positions, three
bookkeeping nodes) and 130,565 relationships; 474 MB on disk in the local mirror against AuraDB Free's 1 GB. The runbook
estimates, from the growth between 20 October and 3 December 2026, that the node limit is two and a half to six months away.
That is an estimate from past growth, not a forecast.

## 8. Timings measured locally

From the runbook, 3 December 2026: the first full load took 149 to 202 s into the local Docker mirror and 348 s into AuraDB
Free; an incremental run with nothing changed took about ten seconds after the compile. These are single measurements, not
promises.

## 9. The keep-alive

AuraDB Free pauses an instance after 72 hours without a write and deletes it after 30 days paused (the runbook notes that
Aura's documentation says "inactivity" and Neo4j's support article says writes). Each Worker has a scheduled trigger that
runs one statement once a day:

```
MERGE (h:Heartbeat {id:'keepalive'}) SET h.lastPing = timestamp()
```

Schedules (`wrangler.production.toml`): production `17 3 * * *`, UAT `47 3 * * *` (UTC). `/v1/graph/health` reports the last
write as `heartbeat.last_write`. The scheduled run logs one JSON line with `event: "neo4j-heartbeat"`, the environment and
whether the instance was reached. **Until a Worker is deployed nothing keeps an instance awake except syncs.** A paused
instance is resumed in the Aura console; the API answers 503 meanwhile. A deleted instance is replaced by creating a new
one, updating the four secrets, running a `full_reconcile` sync and releasing the Worker again (runbook, section 7).

## 10. The local Docker mirror

`docker/neo4j/docker-compose.yml` runs `neo4j:2026.10.2-community` with APOC as the container `islam-museum-neo4j`:

- ports `127.0.0.1:7474` (HTTP: the Browser and the Query API at `/db/neo4j/query/v2`) and `127.0.0.1:7687` (Bolt), bound to
  this machine only;
- heap 512 MB initial and 1 GB maximum, page cache 512 MB (sized like the smallest Aura instance);
- a named volume `neo4j-data`; the connection values are in `docker/neo4j/local.env` (a local development value, not a
  secret; it has the keys `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE`, `NEO4J_TIER`), and the password
  is not repeated here.

```bash
docker compose -f docker/neo4j/docker-compose.yml up -d --wait
npm run neo4j:sync -- --env-file docker/neo4j/local.env --mode full_reconcile
npm run neo4j:sync -- --env-file docker/neo4j/local.env --audit
docker compose -f docker/neo4j/docker-compose.yml down        # add -v to drop the data
```

The Worker's tests against the mirror (the live tests are skipped without the variable; the other 42 run against a
stand-in, per the runbook):

```bash
GRAPH_API_TEST_ENV_FILE=docker/neo4j/local.env node --test workers/graph-api/test/*.test.mjs
```

The Worker on the mirror (from the runbook, section 12): `cd workers/graph-api && npx wrangler dev -c wrangler.toml --local
--port 8799`, which serves `http://127.0.0.1:8799/v1/graph`. `wrangler.toml` holds the mirror's connection values and
`ENVIRONMENT = "local"`, `NEO4J_TIER = "local"`, `CACHE_SECONDS = "60"`, `ROBOTS = "disallow"`; it declares no rate limiter, so
the local Worker does not limit requests.

## 11. Differences from the original specification

Consistent with section 10 of the runbook:

| The original specification | What was built | Why (from the runbook) |
|---|---|---|
| `sync_to_neo4j.py` (Python, the `neo4j` driver) | `scripts/graph/sync-to-neo4j.ts` (TypeScript, the Query API over HTTPS) | the graph's one definition is the TypeScript compiler; a second parser of the YAML would drift; no new dependency |
| labels `:Sect`, `:Fatwa`, `:DivineName`, `:DictionaryEntry`, `:Era`; relationship types such as `STUDIED_UNDER`, `REFUTED` | class labels plus kind labels; one relationship type per registered predicate (`STUDENT_OF`, ...) | relations use `schema/predicates.yaml` only; there are no dictionary-entry records; the specification's names are accepted as request filters by the API |
| uniqueness on `:Entity(slug)` | on `:Entity(id)`, where `id` is `class/slug` | a slug is unique only within its class |
| indexes on `category`, `madhhab` | an index on `(class, kind)`; `madhhab` is a list property | the record field is `kind`; a person may belong to more than one school |
| cron `0 */36 * * *` | daily | a cron hour field cannot say 36; daily is inside the 72 hours |
| Cloudflare cache purge after a sync | the synced revision is part of every cache key | a sync retires cached answers within a minute with no token |
| sync on every push to `main` | UAT on push behind `NEO4J_AUTOSYNC_UAT`; production by hand | two environments; a push to `main` publishes nothing by default |
| `GET /api/v1/graph/health` | `GET /v1/graph/health` | `/api/v1/graph/` on that host is the static API's own folder |
| a TypeScript Worker | JavaScript with JSDoc and `node --test` | the shape of the repository's other Workers |
| Neo4j database path `/db/neo4j/` | `/db/<NEO4J_DATABASE>/query/v2` | an Aura database is named after its instance |
| `llms.txt`, `openapi.json` and page integrations | not in this change | they land after the Worker is deployed, so no public file names an address that does not answer |
