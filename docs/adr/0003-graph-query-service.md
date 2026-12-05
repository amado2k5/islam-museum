# ADR 0003 · A graph query service beside the static site

**Status:** accepted · 2026-12-03 (founder decision in chat, labelled `submission-impacting`; proposal `docs/delegation/neo4j-graph-api-proposal.md`). **Live in production since 4 December 2026:** the founder released the Worker that day (13:14 UTC) and deployed the pages that read it; it is not released to UAT. Amends ADR 0002 for one host path; ADR 0002 stands for everything else.

## Context

ADR 0002 says no Worker, function or database sits on the visitor path, and everything a visitor can ask is precomputed at build time. That holds for pages. It does not stretch to one kind of question: *how are these two records connected*, for any two of ninety thousand records, or *which records lie within three hops of this one, in this century, along these relations*. The static API publishes one two-hop neighbourhood per record, capped at 40 nodes (`/api/v1/graph/<class>/<slug>.json`); the pairs and the filtered walks cannot be enumerated in advance.

On 3 December 2026 the founder was shown two ways to answer such questions (a Worker reading the published graph dump from R2 with no database, or a Neo4j AuraDB projection behind a Worker) with the recommendation for the first, and chose the second: "Neo4j as specified". He then asked for one instance for production and one for UAT, designed for separate deployments, and created both himself.

## Decision

A **graph query service** is added beside the static site:

- **A Neo4j AuraDB instance per environment** (production, UAT), each a read projection of the graph in git. `scripts/graph/sync-to-neo4j.ts` fills it from the compiled graph and nothing else ever writes to it. A lost, paused-away or damaged instance is rebuilt by one sync.
- **A Cloudflare Worker per environment** (`workers/graph-api`), reached at `api.islam.museum/v1/graph/*` and `uat-api.islam.museum/v1/graph/*`. It answers a fixed set of questions with fixed, parameterised statements, returns every fact with its sources, and never accepts a query language from a caller. Its one write is a daily keep-alive.
- **The same questions as Model Context Protocol tools** at `/v1/graph/mcp`, so an agent gets the records and citations a browser gets.

What does not change:

- **Git is the single source of truth.** The database is derived, disposable and never edited.
- **The museum's pages are static and need none of this.** No page is generated on request; every page reads without JavaScript and without the graph service. A page feature that uses the service must still show its static reading when the service is down.
- **No model runs at runtime.** The service runs graph queries, not generation. The MCP endpoint serves data to other people's models; the museum runs none.
- **One graph.** Relationship types are the predicates of `schema/predicates.yaml`; the projection adds no relation the graph in git does not have.
- **Privacy.** No account, no cookie, no analytics. A request's address is used in memory by Cloudflare's rate limiter and is not stored by the museum.
- **Deploys are the founder's alone.** The Worker has its own workflows (`deploy-graph-api.yml`, `deploy-uat-graph-api.yml`), covered by the no-agent-deploy rule like every other.

## Consequences

- The sentence "no servers, no databases" is no longer true of the whole of `islam.museum` once this is deployed. It stays true of every page and of the static API. Public texts that make the claim are corrected when the service goes live, not before (the claims register and the DPGA evidence map carry the dated note).
- **A dependency on an outside service the museum does not control.** AuraDB Free has no uptime guarantee, pauses an instance after 72 hours without a write and deletes it after 30 days paused. The keep-alive covers the first; a sync covers the rest. The API says 503 and points at the static API when the database is away.
- **A ceiling.** AuraDB Free holds 200,000 nodes and 400,000 relationships. On 3 December 2026 the projection is 93,517 nodes and 130,565 relationships (46.8% and 32.6%). The sync warns at 90% of either limit and, past 100%, loads a priority subgraph so the service keeps working while the founder decides on a paid tier (about $66 a month for 1 GB at the price read that day). A paid tier would be the museum's first paid service beyond hosting: that is a separate founder decision.
- **A second deployable** with its own tests (`workers/graph-api/test`, `scripts/graph/projection.test.ts`) and its own runbook (`docs/engineering/93-neo4j-graph-api.md`).
- `scripts/check-static.ts` still fails any page that calls a non-static endpoint. The workbench that will call the graph API needs its own allowance there, stated in its own proposal.
