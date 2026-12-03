# Proposal: a Neo4j projection of the graph, a multi-hop graph API and a workbench

Status: **approved by the founder on 3 December 2026, in chat, as `submission-impacting`.** Stage 1 (below) is built and in this change. Nothing is deployed.

## 1. What was asked and what was approved

On 3 December 2026 the founder gave Claude Code a build specification: a Neo4j AuraDB knowledge graph synced from git, a Cloudflare Worker serving multi-hop queries and Model Context Protocol tools at `api.islam.museum/v1/graph/*`, and a three-pane research workbench in seven languages.

Before any edit, the agent reported that the specification conflicts with ADR 0002 and the "Static, no AI at runtime" rule of `AGENTS.md` (no database and no server code on the visitor path), that the change is `submission-impacting` under `docs/ai-change-gates.md` section 3, and that the same features could be built without an outside database. It recommended that second road and asked which the founder approved.

The founder's answers, in his words:

- "Neo4j as specified" (to the question "Which do you approve, as a `submission-impacting` change: the no-database Worker, Neo4j AuraDB as specified, or neither?").
- "please create an instance for production and one for uat and design them to allow separate deployments".
- He created both AuraDB Free instances himself (`islam_museum_production` under the repository owner's account, `islam_museum_uat` under the project's Gmail) and handed over each credentials file by path for the first load.

The decision is recorded as `docs/adr/0003-graph-query-service.md`.

## 2. Risk label

`submission-impacting` (`docs/ai-change-gates.md` section 3): the architecture gains a database and a Worker that answers requests; the data-extraction routes gain `/v1/graph/*`. The claims register (`docs/outreach/unesco-nomination-dossier.md` A.5) and the evidence map (`docs/outreach/dpga-evidence-map.md`) carry a dated note in this change. No record, class, licence, language or governance claim changes. No count changes.

## 3. Stage 1: what this change adds

| Files | Intent |
|---|---|
| `scripts/graph/projection.ts`, `neo4j-http.ts`, `sync-to-neo4j.ts`, `schema.cypher`, `projection.test.ts`; `package.json` (`neo4j:sync`) | The projection, its capacity gate, and the idempotent sync from git |
| `scripts/build-graph.ts` | One optional argument, `compile({ prose: false })`, so the sync does not read seven languages of prose it does not use. The default is unchanged. |
| `docker/neo4j/` | A local Neo4j mirror for schema and sync trials and for the Worker's live tests |
| `workers/graph-api/` | The Worker: eight read endpoints (one of them the export, in four formats), an MCP server with six tools, the daily keep-alive, and its tests |
| `.github/workflows/neo4j-sync.yml`, `neo4j-sync-env.yml` | Sync one environment; UAT on push only behind the founder's repository variable |
| `.github/workflows/deploy-graph-api.yml`, `deploy-uat-graph-api.yml`, `deploy-graph-api-env.yml` | Deploy one environment's Worker; founder-started only |
| `docs/adr/0003-…`, `docs/adr/0002-…` (status line), `AGENTS.md` (one dated exception in the static rule), `docs/plan/03-architecture.md` §13 (one dated note), `docs/engineering/93-neo4j-graph-api.md`, `docs/data/README.md`, `docs/status.md`, the two outreach files, `CANARY.md`, this file, one decision record | The record of the decision and the runbook |

Not touched in stage 1: `site/`, `data/`, `content/`, `schema/`, `i18n/`, the validator, any existing workflow or Worker.

## 4. Stage 2: the workbench (built 3 December 2026) and what is still held

**Built, in its own pull request:** The Living Archive at `/[lang]/graph/workbench/` (not `/explore/network`: the site's addresses are `/[lang]/<name>/`, and `/[lang]/network/` is the affiliates page), in seven languages, right to left for Arabic and Urdu. The page's static part (what the workbench is for, the five curated exhibits with links to their records) reads without JavaScript and is indexed by search; the workbench itself stays hidden until the graph service answers its health check, so the page is safe to deploy before the Worker. Plain files, no bundle change: `site/public/shell/workbench.js`, `workbench.css`, five vendored MIT libraries. `scripts/workbench.test.ts` holds the script to the one address it may call. `scripts/check-static.ts` is unchanged in what it checks.

**Still held**, to land after the founder has deployed the Worker (so no public file names an address that does not answer):

- `llms.txt`, the OpenAPI description and the developers page.
- The "Trace lineage and connections" chip on record pages and the "See the scholars behind these positions" link on records with a perspectives block. Both can be added in the plain file `site/public/shell/entity.js` (one upload, not a rewrite of every page); the words are already in `i18n/` (`workbench.trace_bar`, `workbench.viewpoints_network`).
- **For the founder's timing:** an entry in the header menu, which rewrites every page of the site (a `rewrites-all-pages` deploy).

## 5. Judgements made in the build

Each was the agent's to make under the delegation of 8 November 2026; each is reversible by editing the named file.

| Question | Decision | Why |
|---|---|---|
| Python sync, as the specification says, or TypeScript? | TypeScript, through Neo4j's Query API, no driver | The graph has one definition, the TypeScript compiler. A second parser would drift from it. |
| The specification's labels and relationship names, or the graph's own? | The graph's own (class labels, kind labels, one type per predicate); the specification's names are accepted as filters | "Relations use `schema/predicates.yaml` only"; there is no `sect`, `fatwa` or `dictionary-entry` class. |
| Citations as relationships or as properties? | Properties (`sources` on nodes and edges), with each source a node | Keeps 126,000 relationships out of a 400,000 limit; a shared source would also make every two records look connected. |
| Sync production on every push? | No: by hand. UAT on push only when the founder sets `NEO4J_AUTOSYNC_UAT` | "A push to `main` publishes nothing." |
| Purge the edge cache after a sync? | No purge: the synced revision is in every cache key | No Cloudflare token, nothing to forget. |
| How is "unverified" defined for `excludeUnverified`? | A relation without its own `sources`, or a path through a wanted stub | The two things the data can actually tell apart. |
| Shortest path through "a lecture that mentions both"? | Tried only after the relations that tie two records together find nothing; the answer says which | Half of all edges are `mentions` and `about`; they make every pair two hops apart. |
| A keep-alive every 36 hours? | Daily | Cron cannot say 36 hours. |
| Where do the Worker's credentials come from? | Copied at deploy from the GitHub Environment's secrets | One place per environment; the Worker always reads the instance its environment syncs. |

## 6. Found on the way, not fixed here

- **The teacher-student network is thin**: 689 `student_of` relations. One consequence: the graph has no direct `student_of` from al-Shafi'i to Malik ibn Anas, so the shortest scholarly chain between them is four steps through al-Humaydi and Sufyan ibn Uyayna. Adding the relation needs a cited source and belongs to a content lane.
- **Turkish and Indonesian names** exist on about 59,300 of 90,224 records; the API falls back to English or Arabic and says so.
- **No per-root dictionary entries exist**, so the lexicon bridge searches names; the Dictionaries Browser holds 21 lexicon works.

## 7. Verification

Recorded in the pull request and in `docs/status.md`: unit tests, live tests against the local mirror and against the UAT instance, and the audit of both instances after their first load. What only a deploy can verify is listed in `docs/engineering/93-neo4j-graph-api.md` section 6.
