# 93 · The Neo4j projection and the graph API

Runbook for the graph query service (decision: `docs/adr/0003-graph-query-service.md`; approval and scope: `docs/delegation/neo4j-graph-api-proposal.md`). Written 3 December 2026.

**State on that day:** the code is in the repository; both AuraDB instances exist and hold the full graph; **no Worker is deployed and nothing is live.** Sections 5 and 6 are the founder's steps to make it live.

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
| Indexed by search engines | yes | never (`X-Robots-Tag: noindex`) |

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
| `/v1/graph/lexicon-bridge` | `termSlug` or `root`, `depth` 1–4 | a term, and the texts, schools and scholars around it |
| `/v1/graph/viewpoints` | `topicSlug` | every recorded position, attributed and cited, with its holders; no verdict |
| `/v1/graph/export` | `slugs` or `queryHash`, `format` (`json-ld`, `graphml`, `csv`, `bibtex`), `part` | a selection for a scholar's own tools |
| `POST /v1/graph/mcp` | JSON-RPC | the same as six MCP tools (protocol 2026-07-28, and the 2025 handshake revisions) |

- **`relTypes`** takes predicates (`student_of`, `authored`, …), their inverse names, the groups `teacher_student`, `authored_commented`, `refuted_debated`, `influence`, `cited_in`, `located_in`, `family`, `affiliation`, and the relationship names of the original specification (`STUDIED_UNDER`, `COMMENTED_ON`, …), each mapped to registered predicates.
- **`path`** first looks for a road through relations that tie two records together; only if there is none within the hop limit does it accept "a work that mentions both", and it says which it found (`strength`).
- **`excludeUnverified`** keeps relations that carry their own source and passes through no wanted stub.
- **`scholarly_chain`** follows only teaching, authorship, commentary, translation, response and influence, and drops a teacher-student link whose teacher was born after the student died.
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

`/[lang]/graph/workbench/` (`site/src/pages/[lang]/graph/workbench/index.astro`), in seven languages, linked from the Connections explorer (`/[lang]/graph/`). Built 3 December 2026; like the service it calls, **not live until deployed**.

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

**Held until the service is live** (`docs/delegation/neo4j-graph-api-proposal.md` section 4): the chip on record pages, the link from perspectives blocks, `llms.txt` and the OpenAPI description, and a header menu entry.
