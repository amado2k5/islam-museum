# 93 · The Neo4j projection and the graph API

Runbook for the graph query service (decision: `docs/adr/0003-graph-query-service.md`; approval and scope: `docs/delegation/neo4j-graph-api-proposal.md`). Written 3 December 2026.

**State on that day:** the code is in the repository; both AuraDB instances exist and hold the full graph; **no Worker is deployed and nothing is live.** Sections 5 and 6 are the founder's steps to make it live.

**State on 4 December 2026:** the founder released the Worker to production (13:14 UTC, run 47341492785) and deployed the site (finished 22:07 UTC), so `https://api.islam.museum/v1/graph/` answers and the workbench and the views are on the live site in seven languages. Not done: the UAT release, and a sync of production since the load of 3 December. The current state is kept in `docs/status.md`.

**State on 6 December 2026, 02:10 UTC:** the founder synced production on 5 December ("Sync Neo4j from git", run 47554820681, incremental, 18:37 to 18:42 UTC, from commit `6de036ee3929`); `/v1/graph/health` reports 95,118 nodes and 131,759 relationships, 47.6% and 32.9% of the Free tier, and a keep-alive write on 5 December at 03:17 UTC, so the scheduled keep-alive works in production. Still not done: any sync or release for UAT (`https://uat-api.islam.museum/v1/graph/health` answers 404). The founder's step-by-step path through the sync, the release and the site's build and deploys is `107-build-sync-deploy-guide.md`.

## 1. What it is

```
git (data/, schema/, i18n/)            the source of truth
   │  scripts/build-graph.ts           compile (records, stubs, aliases, derived edges)
   │  scripts/graph/projection.ts      project to labelled property-graph rows
   │  scripts/graph/sync-to-neo4j.ts   make an instance agree with the rows
   ▼
Neo4j AuraDB, one instance per environment       a read projection, never edited
   ▲  HTTPS, Neo4j Query API, fixed parameterised statements
workers/graph-api, one Worker per environment
   ▲
api.islam.museum/v1/graph/*  ·  uat-api.islam.museum/v1/graph/*      REST, exports, MCP
```

The museum's pages do not depend on any of it (ADR 0003).

| Piece | Where |
|---|---|
| Projection rules, capacity gate | `scripts/graph/projection.ts` |
| Sync (dry run, schema, incremental, full, audit) | `scripts/graph/sync-to-neo4j.ts`, `npm run neo4j:sync` |
| Schema: constraints and indexes | `scripts/graph/schema.cypher` |
| Query API client for scripts | `scripts/graph/neo4j-http.ts` |
| Local mirror | `docker/neo4j/docker-compose.yml`, `docker/neo4j/local.env` |
| The Worker | `workers/graph-api/src/` (`index.js` routing and cache, `handlers.js`, `cypher.js` every statement, `params.js` validation, `shape.js`, `export.js`, `mcp.js`) |
| Worker configuration | `workers/graph-api/wrangler.production.toml` (production and `[env.uat]`), `wrangler.toml` (local only) |
| Workflows | `neo4j-sync.yml` → `neo4j-sync-env.yml`; `deploy-graph-api.yml`, `deploy-uat-graph-api.yml` → `deploy-graph-api-env.yml` |
| Tests | `scripts/graph/projection.test.ts` (in `npm test`), `workers/graph-api/test/*.test.mjs` (`node --test`) |

## 2. What is in the database

- **`(:Entity)`**: every record and wanted stub, keyed by `id` (`class/slug`), with a label for its class (`:Person`, `:Work`, … 26 of them) and, where a query asks by name, for its kind: `:Sect`, `:Madhhab` (groups), `:Fatwa`, `:Lexicon` (works), `:DivineName`, `:Term` (concepts), `:Era` (periods), `:Stub`.
- **Properties**: `label_<lang>` and `summary_<lang>` for the languages the record has (`ar`, `en`, `ur`, `tr`, `id`, `fr`, `es`), `kind`, `wings`, `regions`, `periods`, `themes`, `tags`, `sources` (the ids of the sources the record cites), `review`, years (`start_year_ce`, `end_year_ce`, their `_ah` forms, `century_ah`; for persons `birth_year_*`, `death_year_*`), `lat`, `lon`, `degree`. A source record also carries `title`, `author`, `issued_year`, `publisher`, `url`, `isbn`.
- **Hijri years**: taken from the record's own Hijri string when it has one; otherwise converted from the CE year and the node is marked `ah_derived`. A date the compiler holds back as unverified is not projected.
- **Relationships**: one type per predicate of `schema/predicates.yaml`, in capitals, written once in the forward direction as in git. Each carries `sources` (those written on the relation), `role`, `note`, and `verified` (true when the relation has its own source). Queries walk them in both directions.
- **Perspectives**: each position of a `perspectives` block is a `(:Perspective)` node, `(record)-[:HAS_PERSPECTIVE]->(position)-[:HAS_HOLDER]->(person)`. These two types are not predicates and no path search walks them.
- **Bookkeeping**: `(:Meta {id:'sync'})` (the commit synced, the environment stamp), `(:Meta {id:'vocabulary'})` (predicate and class names in the seven languages, from `schema/predicates.yaml` and `i18n/`), `(:Heartbeat {id:'keepalive'})`.
- **Not in the database**: prose (`content/`), Qur'an text beyond what a passage record's summary holds, media files.

Measured on `84d77a90f5b` (3 December 2026): **93,517 nodes** (92,092 records and stubs, 1,422 positions, three bookkeeping nodes) **and 130,565 relationships**; 474 MB on disk in the local mirror, against AuraDB Free's 1 GB.

Measured again on 6 December 2026, after the founder's production sync of 5 December (run 47554820681, commit `6de036ee3929`): **95,118 nodes and 131,759 relationships** by `/v1/graph/health` (47.6% and 32.9% of the Free tier's limits). `/v1/graph/shape` counts 91,816 records and 1,846 stubs (93,662 together) in 26 classes, and 129,252 relations of 78 types between them; the other 1,456 nodes are positions and bookkeeping nodes. The counts move with every sync: the texts that quote them, and how to refresh them, are listed in `docs/engineering/107-build-sync-deploy-guide.md`, section 17.

Measured again on 7 December 2026, from the live service at execution time: **97,133 nodes and 136,684 relationships** by `/v1/graph/health` (48.6% and 34.2% of the Free tier's limits), graph commit `d3ee4b500457`, synced that day at 11:35 UTC, with the keep-alive write at 03:17 UTC. `/v1/graph/shape` counts 93,833 records and 1,844 stubs in 26 classes, and 134,177 relations of 79 types between them, counted in the written direction; the dataset release's edges file carries 134,625 connections of the same 79 types. The two connection counts need not match: the projection deduplicates parallel edges and adds the perspective links. The Developers page texts were refreshed with these figures and their date in the same change (the refresh steps are in `docs/engineering/107-build-sync-deploy-guide.md`, section 17).

## 3. The sync

```bash
npm run neo4j:sync -- --dry-run                                   # count and check against the tier; no database
npm run neo4j:sync -- --env-file <file> --schema                  # apply scripts/graph/schema.cypher
npm run neo4j:sync -- --env-file <file> --environment uat         # incremental
npm run neo4j:sync -- --env-file <file> --environment uat --mode full_reconcile
npm run neo4j:sync -- --env-file <file> --audit                   # what the database holds: counts, labels, types, indexes
```

- **Connection**: `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE`, from the environment or from `--env-file`. The credentials file Aura offers for download has exactly these keys. An Aura database is named after its instance, not `neo4j`.
- **Memory**: the compile fits in an 8 GB heap (about 9 GB resident, four to five minutes on 90,000 records, without prose); the workflow gives it 12 GB. The repository's `.npmrc` sets `node-options`, and npm puts that in `NODE_OPTIONS` for every script it runs, over an exported `NODE_OPTIONS`: to give a run more, set `npm_config_node_options`.
- **Incremental**: every node stores the hash of its row and the hash of its outgoing edges. A run reads the hashes, writes the nodes whose row changed, rewrites the edges of the records whose outgoing side changed, and deletes what left git. Nothing changed: nothing written (about ten seconds after the compile).
- **Safe to repeat**: edges are MERGEd on a key and stamped with the run; a rewritten record's edges without the stamp are pruned. A run that stops half way is finished by the next.
- **Mass-delete guard**: a run that would delete more than 2% of the database (and more than 50 nodes) stops before deleting. `--allow-mass-delete` is the deliberate override.
- **Environment stamp**: `--environment uat|production` stamps the database at its first sync; a later run for the other environment stops before writing. The Worker's `/health` reports `environment_mismatch` if its secrets point at the other environment's database.
- **Capacity gate**: every run prints nodes and relationships against the tier (`NEO4J_TIER`: `free`, `professional`, `local`). From 90% of a limit the report opens with an alert and upgrade steps. Past 100% the run loads a **priority subgraph** under 90% (people, works, groups, concepts, places first; passages and sources last; `mentions`, `about`, `related_to` given up first) and says what it left out.
- **One compile, two instances**: `--dry-run --write-projection <file>`, then `--projection <file>` per instance.

Times measured on 3 December 2026: first full load 149 to 202 s into the local mirror, 348 s into AuraDB Free.

## 4. Environments

| | Production | UAT |
|---|---|---|
| AuraDB instance (Free) | `islam_museum_production` | `islam_museum_uat` |
| Aura account | the repository owner's | the project's Gmail |
| GitHub Environment | `production` | `uat` |
| Worker | `islam-museum-graph-api` | `islam-museum-graph-api-uat` |
| Address | `https://api.islam.museum/v1/graph/` | `https://uat-api.islam.museum/v1/graph/` |
| Synced | by hand ("Sync Neo4j from git"), after a production deploy of the site, from the same commit | by hand; and on a push to `main` that changes the graph, when the repository variable `NEO4J_AUTOSYNC_UAT` is `true` |
| Deployed | "Deploy the graph API to production" | "Deploy the graph API to UAT" |
| Answers cached for | a day | five minutes |
| Crawlers | allowed | allowed (`ROBOTS = "allow"`, founder, 13 December 2026), from the next UAT deploy |

Nothing in the UAT section of the Worker configuration names a production resource, and the deploy workflow refuses a UAT run that does.

## 5. One-time setup (founder)

Each GitHub Environment needs the four lines of its instance's credentials file as secrets. These commands read the values from the file, so nothing is typed or shown:

```bash
f=~/Downloads/Neo4j-<uat-instance>-Created-2026-12-03.txt; for k in NEO4J_URI NEO4J_USERNAME NEO4J_PASSWORD NEO4J_DATABASE; do grep "^$k=" "$f" | cut -d= -f2- | tr -d '\n' | gh secret set "$k" --env uat --repo amado2k5/islam-museum; done
```

```bash
f=~/Downloads/Neo4j-<production-instance>-Created-2026-12-03.txt; for k in NEO4J_URI NEO4J_USERNAME NEO4J_PASSWORD NEO4J_DATABASE; do grep "^$k=" "$f" | cut -d= -f2- | tr -d '\n' | gh secret set "$k" --env production --repo amado2k5/islam-museum; done
```

Then keep the two files somewhere safe outside the repository (a password manager) and delete them from Downloads. To let pushes sync UAT:

```bash
gh variable set NEO4J_AUTOSYNC_UAT --body true --repo amado2k5/islam-museum
```

`WRANGLER_ENV`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are the ones the other deploys already use.

**Rotate both passwords before going live.** They appeared in screenshots during setup. Either delete and re-create the instance (it is rebuilt by one full sync; update the four secrets from the new file), or change the password in the Aura console's Query tab with `ALTER CURRENT USER SET PASSWORD FROM '<old>' TO '<new>'` and update `NEO4J_PASSWORD` (this second way follows Neo4j's Cypher manual and was not tried here).

## 6. Going live (founder)

1. Actions → **Deploy the graph API to UAT** → `check`, then `release`. The run deploys the Worker, copies the four secrets to it, and fails unless `/health` says `ok` with the right environment and both benchmark connections are found.
2. Look at `https://uat-api.islam.museum/v1/graph/`.
3. Actions → **Sync Neo4j from git** → `production` (it is already loaded from this build; this brings it to the commit being served).
4. Actions → **Deploy the graph API to production** → `check`, then `release`.

**Not verified, because it needs a deploy:** that a Worker route on `api.islam.museum/v1/graph*` runs in front of the R2 bucket domain that serves the static API on the same host; the `[[ratelimits]]` binding as written; and the scheduled keep-alive in production. If the route does not attach, the Worker still answers on its `workers.dev` address, and the fix is a host of its own (for example `graph.islam.museum` as a Custom Domain) in `wrangler.production.toml`.

## 7. Staying alive

- **Keep-alive**: AuraDB Free pauses an instance after 72 hours without a write (Aura's documentation says "inactivity"; Neo4j's support article says writes) and deletes it after 30 days paused. Each Worker writes once a day (`MERGE (h:Heartbeat {id:'keepalive'}) SET h.lastPing = timestamp()`). `/health` shows the last write. **Until a Worker is deployed nothing keeps an instance awake except syncs.**
- **Paused**: resume it in the Aura console; the API answers 503 with `Retry-After` meanwhile and points at the static API.
- **Deleted or damaged**: create a new Free instance, put its four values in the Environment's secrets, run a `full_reconcile` sync, release the Worker again.
- **Capacity**: at the growth measured between 20 October and 3 December 2026 (23,428 to 90,233 records) the 200,000-node limit is two and a half to six months away. The sync's alert says when; the choice then is AuraDB Professional (1 GB, $0.09 per GB-hour, about $66 a month at the price read on 3 December 2026) with `NEO4J_TIER=professional`, or keeping the priority subgraph on Free.

## 8. Local mirror

```bash
docker compose -f docker/neo4j/docker-compose.yml up -d --wait
```

```bash
npm run neo4j:sync -- --env-file docker/neo4j/local.env --mode full_reconcile
```

```bash
GRAPH_API_TEST_ENV_FILE=docker/neo4j/local.env node --test workers/graph-api/test/*.test.mjs
```

Neo4j 2026.10 Community with APOC, bound to `127.0.0.1`, password in `docker/neo4j/local.env` (a development value, not a secret). The live tests run the Worker's code against whatever database the env file names; without `GRAPH_API_TEST_ENV_FILE` they are skipped and the other 42 run against a stand-in.

## 9. The API in brief

All `GET`, all with `lang` (`ar` default, `en`, `ur`, `tr`, `id`, `fr`, `es`); a name missing in a language falls back to English, then Arabic, and `label_lang` says which. Every answer carries `citations` (the bibliographic record of each source id it mentions), `license`, the commit it was synced from, and a `queryHash`.

| Endpoint | Parameters | Returns |
|---|---|---|
| `/v1/graph/health` | | counts, tier use, commit synced, last keep-alive |
| `/v1/graph/search` | `q`, `nodeTypes`, `limit` | records by name, in any of the seven languages |
| `/v1/graph/neighborhood` | `slug`, `depth` 1–3, `relTypes`, `nodeTypes`, `minYearAH`, `maxYearAH`, `includeUndated`, `limit` ≤ 300, `detail` | nodes with their hop, typed edges, a count by Hijri century |
| `/v1/graph/path` | `from`, `to`, `maxHops` 1–6, `mode` (`shortest`, `all_shortest`, `scholarly_chain`), `excludeUnverified`, `relTypes` | ordered steps, each a relation with its sources |
| `/v1/graph/lineage` | `scholar`, `direction`, `depth` 1–3 | teachers and students, level by level |
| `/v1/graph/backbone` | `limit` 100–3000 (1000), `nodeTypes`, `relTypes`, `includeMentions` | the records with the most relations to one another (`ties`), and those relations: the graph at a glance |
| `/v1/graph/shape` | | what the graph is made of: records by class, relations by type from class to class, dated records by Hijri century |
| `/v1/graph/lexicon-bridge` | `termSlug` or `root`, `depth` 1–4 | a term, and the texts, schools and scholars around it |
| `/v1/graph/viewpoints` | `topicSlug` | every recorded position, attributed and cited, with its holders; no verdict |
| `/v1/graph/export` | `slugs` or `queryHash`, `format` (`json-ld`, `graphml`, `csv`, `bibtex`), `part` | a selection for a scholar's own tools |
| `/v1/graph/files/<queryHash>.<ext>` | `ext` is `graphml`, `jsonld`, `csv` or `bib` | the same export at an address that ends in its format, for programs that read the format from the address (Gephi Lite) |
| `POST /v1/graph/mcp` | JSON-RPC | the same as six MCP tools (protocol 2026-07-28, and the 2025 handshake revisions) |

- **`relTypes`** takes predicates (`student_of`, `authored`, …), their inverse names, the groups `teacher_student`, `authored_commented`, `refuted_debated`, `influence`, `cited_in`, `located_in`, `family`, `affiliation`, and the relationship names of the original specification (`STUDIED_UNDER`, `COMMENTED_ON`, …), each mapped to registered predicates.
- **`path`** first looks for a road through relations that tie two records together; only if there is none within the hop limit does it accept "a work that mentions both", and it says which it found (`strength`).
- **`excludeUnverified`** keeps relations that carry their own source and passes through no wanted stub.
- **`scholarly_chain`** follows only teaching, authorship, commentary, translation, response and influence, and drops a teacher-student link whose teacher was born after the student died.
- **`backbone`** ranks a record by the relations this picture can draw (of the asked types, to records of the asked classes), not by everything on record about it; relations that only mention are left out unless `includeMentions=true`; verses, sources and media are left out unless asked for in `nodeTypes`. It is one pass over the relations (about 60,000 without mentions): 3 to 5 seconds on the local mirror while this Mac was heavily loaded, then served from the edge cache until the next sync. A stored count per record would make it an index read; that is a change to the projection, not done here.
- **`shape`** is three counts over the whole database with no parameters, asked once per sync.
- **A `queryHash`** from `neighborhood`, `path`, `lineage`, `lexicon-bridge` or `backbone` can be exported.
- **`root`** is a search of record names, not a morphological analysis of the Arabic root: the museum has no per-root dictionary entries yet, and the answer says so.

## 10. Where this differs from the original specification, and why

| Specification | Built | Reason |
|---|---|---|
| `sync_to_neo4j.py` (Python, the `neo4j` driver) | `sync-to-neo4j.ts` (TypeScript, the Query API over HTTPS) | The graph's one definition is the TypeScript compiler; a second parser of 90,000 YAML files would drift from it. No new dependency. |
| Labels `:Sect`, `:Fatwa`, `:DivineName`, `:DictionaryEntry`, `:Era`; types `STUDIED_UNDER`, `REFUTED`, … | Class labels plus kind labels; one type per registered predicate | "Relations use `schema/predicates.yaml` only." There are no dictionary-entry records. The specification's names are accepted as filters. |
| Uniqueness on `:Entity(slug)` | on `:Entity(id)` | A slug is unique only within its class. |
| Indexes on `category`, `madhhab` | on `kind`; `madhhab` is a list property | The record field is `kind`; a person may belong to more than one school. |
| Cron `0 */36 * * *` | daily | A cron hour field cannot say 36; daily is well inside the 72 hours. |
| Cloudflare Cache Purge API after a sync | the synced revision is part of every cache key | A sync retires every cached answer within a minute, with no token and no purge. |
| Sync on every push to `main` | UAT on push behind the founder's switch; production by hand | Two environments; "a push to `main` publishes nothing" stays the default. |
| `GET /api/v1/graph/health` | `GET /v1/graph/health` | `/api/v1/graph/` on that host is the static API's own folder. |
| A TypeScript Worker | JavaScript with JSDoc, `node --test` | The shape of the repository's three other Workers and their test runner. |
| `llms.txt`, `openapi.json`, the workbench and page integrations | not in this change | They describe or call the live service; they land with the workbench, after the Worker is deployed, so no public file names an address that does not answer. |

## 11. Privacy and safety

- No account, cookie or analytics. The Worker has observability off and logs only the keep-alive's result.
- Cloudflare's rate limiter counts requests by client address in memory (60 uncached requests a minute); the museum stores no address.
- Every statement is fixed text in `cypher.js`; values travel as parameters; the two things ever written into a statement (a hop count, relationship type names) are checked against a range and against the vocabulary, and again against a pattern. `workers/graph-api/test/cypher.test.mjs` fails if the Worker gains a second write.
- The database's own error text is never passed to a caller.
- The content rules of `AGENTS.md` are enforced where content is written (the validator, before a record reaches `main`); the projection adds no text of its own.

## 12. The workbench: The Living Archive

`/[lang]/graph/workbench/` (`site/src/pages/[lang]/graph/workbench/index.astro`), in seven languages, linked from the Connections explorer (`/[lang]/graph/`). Built 3 December 2026; live since 4 December 2026, with the service it calls.

- **Static part** (read without JavaScript, indexed by search): what the workbench is for, and the five curated exhibits of `site/src/data/workbench-presets.json`, each with links to its records' own pages.
- **The workbench** (`site/public/shell/workbench.js`, `workbench.css`; plain files, not bundled, loaded by this page only): hidden until `GET /v1/graph/health` answers `ok`. If it does not, the page says so and points at the Connections explorer, which works from static files. So the site can be deployed before the Worker.
- **What it calls:** only the address in the page's `data-api` attribute, `https://api.islam.museum/v1/graph` (in UAT the site Worker's host rewrite makes it the UAT API host). No credentials, no referrer, no cookie, nothing stored on the device; the view's state is in the page address. `scripts/workbench.test.ts` pins all of that.
- **Three questions:** a record's neighbourhood (1 to 3 hops), a road between two records (shortest, every shortest, a chain of learning; optionally only links with their own source), a term's surroundings. A fourth, the recorded positions on a contested matter, opens from an address (`?mode=viewpoints&topic=<id>`).
- **Four views of the same answer:** the network (tree, clusters or rings), the chain of evidence (each step a placard with its citation), journeys on the map (a person's places of birth, residence, travel and death, joined), and a sortable table, which is also the keyboard and screen-reader reading of the network.
- **Working on the graph:** filters by kind of record, relation group and Hijri century (a histogram of what is loaded, and the two ends of the span); double-click or "Show one more hop" to grow from a record without moving what is placed; the record's menu (right click, long press, or the Actions list in the reading panel): make it the centre, pin, hide, hide its branch, find a road from here, copy a citation.
- **Export:** PNG and SVG of the canvas with a footer (licence, address, commit), and JSON-LD, GraphML, CSV and BibTeX of the visible records through `/v1/graph/export`. "Copy a link to this view" copies the address, which holds the whole state.
- **The five libraries** are vendored unmodified from the npm registry (3 December 2026), loaded from this site only when the network is first drawn, about 813 KB before compression:

| File under `site/public/vendor/` | npm package and version | File in the package | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|
| `cytoscape-3.35.0.min.js` | `cytoscape@3.35.0` | `dist/cytoscape.min.js` | MIT | 442,752 | `71fa9ebec21a7ca2c40cff6aacc30d1f6464e363662ad4b2c197e1adc770cd94` |
| `cytoscape-dagre-4.1.0.min.js` | `cytoscape-dagre@4.1.0` | `dist/cytoscape-dagre.min.js` | MIT | 45,684 | `001b3542c717f2084177aa58b73879986c2d2406017fa63968980677c056f279` |
| `layout-base-2.0.1.js` | `layout-base@2.0.1` | `layout-base.js` | MIT | 147,958 | `ec15ab5df9af3f20708f4faab994accf91cda71848cd5bb10a23432cc50b6745` |
| `cose-base-2.2.0.js` | `cose-base@2.2.0` | `cose-base.js` | MIT | 118,906 | `7cae9509bd36235a63a85e71c8d9fa2cd0bc1d0c1ecc5b5a737976f39d040ddf` |
| `cytoscape-fcose-2.2.0.js` | `cytoscape-fcose@2.2.0` | `cytoscape-fcose.js` | MIT | 57,239 | `4b1cab218d74996aa59cd8473f9239cc6398b8c1774d84d7e59ad9a68959cb57` |

**To run it locally** (three terminals, or the two temporary entries described in the pull request): the mirror (section 8), the Worker (`cd workers/graph-api && npx wrangler dev -c wrangler.toml --local --port 8799`), the site (`cd site && NODE_OPTIONS=--max-old-space-size=12288 npx astro dev --port 4323`), then `http://localhost:4323/en/graph/workbench/?api=http://127.0.0.1:8799/v1/graph`. The `?api=` override is honoured only on a page served from `localhost` and only for a local `/v1/graph` address.

**Switched on once the service was live** (4 December 2026, on the founder's word; `docs/delegation/neo4j-graph-api-proposal.md` section 4). They reach the live site at the founder's next build and deploy.

- **Two links on record pages**, written by the plain file `site/public/shell/entity.js` (one upload; no record page is rebuilt for them, and the layout does not hold their words). "Trace lineage and connections" stands beside the chip that opens the graph explorer and opens `/<lang>/graph/workbench/?mode=explore&root=<id>`. "See the scholars behind these positions" stands under the opinions and opens `?mode=viewpoints&topic=<id>`; it appears only where the page shows the record's own positions (a panel carries the position's id; the graph does not hold positions that only a prose file states) and at least one of them names a person. The script takes the record's id from the page and the words from a table of the seven languages copied from `i18n/<lang>.yaml` (`workbench.trace_bar`, `workbench.viewpoints_network`). Counted on 4 December 2026: 563 records have a perspectives block and 339 of them name a person; on 195 of those the page shows the record's own positions and gets the link, and on the other 144 an article states its own positions, the page shows those without holders, and the link is absent (the script cannot tell from such a page that the record has positions of its own; a marker in the layout would let it, at the cost of rebuilding those pages). It asks the graph service nothing, so it cannot know whether the service is up or whether a record added since the last sync is in the database yet: the workbench says so itself in either case. `scripts/entity-links.test.ts` runs the script on a stand-in page and holds the words, the addresses and the conditions.
- **`llms.txt`** has a section "Graph query service" (`site/src/pages/llms.txt.ts`), with one example call for each endpoint and no figure that a sync would make untrue.
- **The OpenAPI file** (`site/public/openapi/v1.json`, copied to `/api/v1/openapi.json` by the API export) describes the thirteen addresses of the service as paths tagged `graph-service`, each naming `https://api.islam.museum/v1/graph` as its server, so the static API's paths keep theirs. `scripts/graph-service-listed.test.ts` reads the Worker's code (`PARAMS`, the checks in `handlers.js`, `FORMATS`, the MCP tools) and fails when the file or `llms.txt` says something else. A change to an endpoint's parameters is a change to the OpenAPI file in the same commit.

**Still held:** the developers page (`/[lang]/developers/`), which the service's own index names as its guide and which does not describe the service yet (new text there needs all seven languages); and a header menu entry (a `rewrites-all-pages` change, the founder's timing).

## 13. Views of the graph

`/[lang]/graph/views/` (hub) and one page per view under it (`site/src/pages/[lang]/graph/views/`), in the museum's seven languages, linked from the landing page's Explore cards, the Connections explorer and the workbench. Built 3 December 2026 at the founder's request for the open-source visualisation tools that fit the graph service; live since 4 December 2026, with the service.

| Page | What it draws | Asks | Drawn with |
|---|---|---|---|
| `views/3d/` | a record and its neighbours as a cloud that can be turned and entered; lights run along a relation that carries its own source | `neighborhood` | 3d-force-graph (three.js inside) |
| `views/timeline/` | a scholar, the teachers before and the students after, each life across its Hijri years, with a Gregorian ruler; a tie the dates contradict is drawn in broken red | `lineage` | D3 |
| `views/matrix/` | a neighbourhood as a grid of who is tied to whom, coloured by family of relation, ordered by kind, connections, century or name | `neighborhood` | D3 |
| `views/shape/` | the kinds of record on a ring with bands as wide as the relations between them; dated records by Hijri century | `shape` | D3 |
| `views/galaxy/` | the records with the most ties to one another, all at once; find a name and fly to it | `backbone` | Sigma.js and Graphology for the drawing, D3 for the arrangement |
| `views/tools/` | static: Gephi Lite, the file formats, running the graph in your own Neo4j, MCP, the libraries and their licences | | |

- **One script, one stylesheet** (`site/public/shell/graph-views.js`, `graph-views.css`; plain files, loaded by these pages only), on the workbench's rules: the drawing is hidden until `GET /v1/graph/health` answers `ok`; the only address called is the page's `data-api`; no credentials, referrer, cookie or storage; the view's state is in the page address. Each page says in plain HTML what the view is for, how to read it and what it does not show, and that part is indexed by search.
- **Every drawing has the same content as a table** under it. The two drawings that are one picture (3D and the whole graph) carry a text label; the others are SVG a keyboard can step through.
- **Take it with you:** under each drawing, GraphML, JSON-LD and CSV of exactly what is drawn (`/v1/graph/files/<queryHash>.<ext>`), and **Open in Gephi Lite**, which opens `https://lite.gephi.org/?file=<that GraphML address>` in a new tab. Gephi Lite (GPL-3.0, a separate site) loads the file from the graph service, which answers any origin. It is a link the reader chooses to follow, not something the page loads.
- **Names on the whole-graph view are drawn by the page**, on a layer of its own, with the browser's text drawing. Sigma 4 draws a name letter by letter, which leaves Arabic and Urdu unjoined; it is given no names at all.
- **Right to left:** the line of years runs right to left in Arabic and Urdu, the grid puts its row names on the right, and a count in brackets is isolated so the brackets keep their side.
- **The libraries** are vendored unmodified from the npm registry (3 December 2026) and loaded from this site only when a view first draws:

| File under `site/public/vendor/` | npm package and version | File in the package | Licence | Bytes | SHA-256 |
|---|---|---|---|---|---|
| `3d-force-graph-1.80.3.min.js` | `3d-force-graph@1.80.3` | `dist/3d-force-graph.min.js` | MIT | 1,494,849 | `fd64043e151d161e2d88dcd6caeddabf55a314ee8b98f64f0db5d9d02596f634` |
| `d3-7.9.2.min.js` | `d3@7.9.2` | `dist/d3.min.js` | ISC | 280,622 | `912111098ea99503a6f4967361d2bbdc9dbf58cf9c678c8e27e5b02d1a07f0c1` |
| `sigma-4.0.6.min.js` | `sigma@4.0.6` | `dist/sigma.min.js` | MIT | 393,874 | `4c7a2b7e717393717ffac2dd8736e92d77aeafae39ac40a9c4a83c5f78d1d4d0` |
| `graphology-0.26.0.umd.min.js` | `graphology@0.26.0` | `dist/graphology.umd.min.js` | MIT | 73,629 | `dc337efa23903f61e064c8e7e7f93a429e6855dccfc2458802b4ed30c621c087` |

**What was looked at and why it is or is not used** (read on 3 December 2026 from Neo4j's own guide to visualisation tools, the npm registry and each project's pages):

| Tool | Licence | Decision |
|---|---|---|
| Cytoscape.js, D3, Sigma.js with Graphology, 3d-force-graph | MIT, ISC, MIT, MIT | Used. Neo4j's guide calls these "embeddable libraries without direct Neo4j connection": the page is fed by an API in front of the database, which is the museum's design |
| Gephi Lite | GPL-3.0 | Linked, not embedded: it opens a GraphML file by its address. The site's content policy does not allow framing another site, and a link needs none |
| vis-network, AntV G6, Vivagraph, Memgraph Orb, Reagraph | Apache-2.0 or MIT, MIT, BSD-3-Clause, Apache-2.0, Apache-2.0 | Not used: each draws the node-and-link picture the workbench already has (Reagraph also needs React) |
| cosmos.gl (`@cosmos.gl/graph`) | MIT | Not used yet. It draws on the graphics card and suits tens of thousands of points; the whole-graph view shows at most 3,000 |
| Cosmograph (`@cosmograph/cosmos`) | CC BY-NC 4.0 | Not used: licensed for non-commercial use only, which is not an open-source licence |
| Neo4j Visualization Library (NVL) | Neo4j's own licence | Not used: free with Neo4j products, not open source |
| neovis.js, Popoto | Apache-2.0, GPL-3.0 | Not used on the site: both connect the visitor's browser to the database with a login. neovis.js was last published in May 2023 |
| Neo4j Browser, Bloom, NeoDash | GPL-3.0, commercial, Apache-2.0 | Not on the site: standalone tools that log in to a database. They work against a reader's own copy (section 8), and the tools page says how |

**Checked on 3 December 2026** against the compiled pages (a production compile of the landing page, the Connections explorer, the workbench, the hub and the six view pages in seven languages: 70 pages) and the local graph service: 79 scripted browser runs passed (five views × seven languages × desktop 1440×900 and phone 390×844, one interaction each; the hub, the tools page and the landing card in seven languages; one run without JavaScript; one with the service unreachable). Clicking a point on the whole-graph view and in 3D was tried by hand in a real browser, because the headless one does not read Sigma's click detection reliably. `scripts/graph-views.test.ts` (15 tests) pins the promises above.

**Not checked:** the pages against a deployed service; phones and tablets other than by screen size; screen readers by ear. **Not translated:** the `views` strings of `i18n/{ur,fr,es,tr,id}.yaml` are still the English text, under the founder's rule of 3 December 2026 that translation is done on the translation laptop; the pages work in those languages with English labels until then.
