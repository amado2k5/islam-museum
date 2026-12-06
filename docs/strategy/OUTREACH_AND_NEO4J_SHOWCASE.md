# Outreach for the graph service and The Living Archive

A plan and a set of drafts, written on 3 December 2026 at the founder's request. **Nothing in this file has been
sent, posted or submitted.** The founder sends outreach himself (`docs/outreach/marketing-and-outreach-register-2026.md`,
standing rules); each send is checked against that register first and logged there afterwards.

This file is public text about the museum, so it is bound by "Truth in every public claim" (`AGENTS.md`) and by the
claims ledger (`docs/audit/public-claims-audit-2026-11-15.md`). Every figure below was read on 3 December 2026 and
must be read again on the day a text goes out.

## 1. The gate: what must be true before anything goes out

On 3 December 2026, when this file was written, the graph service was built and tested but **not live**:
`https://api.islam.museum/v1/graph/health` and `https://islam.museum/en/graph/workbench/` answered 404. **State on
4 December 2026, 22:10 UTC:** the graph service answers in production (released that day, 13:14 UTC), and the site
deploy of that evening (finished 22:07 UTC) published the workbench and the views in all seven languages. Two lines
below are ticked with their evidence; the rest are open, some with a note of how far they have got. No outreach
below is sent until every line here is ticked, by the founder or with evidence he can check:

- [ ] Both instance passwords rotated (they appeared in screenshots on 3 December) and the four `NEO4J_*` values set
      in the `uat` and `production` GitHub Environments.
- [ ] The Worker deployed to UAT, then to production; the site deployed with the workbench page.
      (4 December 2026: released to production, and the site deployed to production with the workbench and the
      views. UAT has had no release of the graph API and no sync.)
- [x] `GET /v1/graph/health` answers 200 on the production address, with the node and relationship counts expected.
      (4 December 2026, 20:04 UTC: status ok, 93,517 nodes and 130,565 relationships, graph commit `84d77a90f5b`,
      synced 3 December. The production database has not been synced since; a sync will raise both counts.
      6 December 2026, 13:17 UTC: the founder synced it on 5 December at 18:42 UTC, run 47554820681; status ok,
      95,118 nodes and 131,759 relationships, graph commit `6de036ee3929`.)
- [ ] The five benchmark requests timed at the edge, cached and uncached, and written into the runbook with the date.
- [ ] The keep-alive seen to run for seven days (the `Heartbeat` time in `/health` moves every day).
- [ ] The workbench and the views opened in all seven languages on the live site, on a phone and on a desktop.
      (4 December 2026, by script: the workbench, the five views, the views' index and the tools page in each of
      the seven languages, at a desktop size and at an emulated phone's size; 112 page loads, none with a console
      error, a failed request to the service or sideways overflow. Left open: no person has opened them and no real
      phone was used.)
- [ ] The views' strings translated into Urdu, French, Spanish, Turkish and Indonesian (they show English until then),
      or the texts below say "in Arabic and English" for the views.
- [x] The film re-captured from the live site (section 6), or its end card left saying it was recorded from a local
      build. (4 December 2026: the narrated film, `marketing/neo4j-film/`, was captured again from the live site and
      its end card says so. The first film, `marketing/graph-launch/`, was not, and its end card still says it was
      recorded from a local build.)
- [ ] Figures re-read: `https://api.islam.museum/api/v1/meta/counts.json`, `/v1/graph/health`,
      `python3 scripts/report/claims_audit.py`.
- [ ] `llms.txt` and the OpenAPI file updated to list the service (held until it is live, so they never list an
      address that does not answer). (Night of 4 December 2026: both are updated on `main`, each example call checked against
      the live service in the hour before 01:20 UTC on 5 December; the live files change at the founder's next build and deploy, and this line is
      ticked when `https://islam.museum/llms.txt` and `https://api.islam.museum/api/v1/openapi.json` show it.)

## 2. The description to work from

One paragraph that every text below is cut from. Figures are of 3 December 2026.

> islam.museum is a free, open museum of Islam published as a static website from a knowledge graph kept in git. Its
> graph service puts that same graph in a Neo4j AuraDB database, re-synced from git, behind a read-only Cloudflare
> Worker. It answers multi-hop questions (a record's neighbourhood, the road between two records, the positions on a
> contested question) with the sources of every record, and offers the same answers to AI agents through six MCP
> tools. The Living Archive is the page that uses it: five curated exhibits, a step-by-step Chain of Evidence view, a
> Hijri-century filter, a map of journeys, and a researcher's canvas with exports, in seven interface languages. Five
> further views draw the same graph with open-source libraries: in three dimensions, along the Hijri years, as a grid,
> by what it is made of, and whole; each opens in Gephi Lite with one press. The graph holds 95,118 nodes and 131,759
> relationships. The service runs no AI model. The records themselves were
> drafted by AI agents under one person's direction, from sources each record names; about three in four are drafts
> not yet read by a human editor, and the site says so on each page. Data is CC0, prose CC BY-SA 4.0, code MIT.

**Say this, not that.** The full table with reasons is in
`docs/architecture/COMPETITIVE_LANDSCAPE_AND_BREAKTHROUGH_DESIGN.md`, section 4. In short:

| Do not say | Say |
|---|---|
| "the world's first …" | "we found no other project that joins these domains in one open graph with a reader's interface in seven languages" |
| "54,000+ entries", "108,000+ pages" | the live figure with its date: 89,380 records with a page of their own on 3 December 2026, drafts and source records included |
| "hallucination-free", "verified", "authenticated" | "returns what the records state, with their sources and their draft status; the service runs no model" |
| "every edge is cited" | "every record names its sources; a link shows its own source where the record gives one" |
| "sub-150 ms" | a measured edge figure with its date, once there is one |
| "partner of Neo4j", "Neo4j case study" | "built on Neo4j AuraDB Free and Cloudflare Workers" (a fact about the stack; no endorsement is implied) |
| "isnad authentication", "tabaqat validation" | "a chain-of-learning search that refuses a teacher born after the student died" |
| "museum robots" | "any MCP client" |

Neo4j, AuraDB and Cypher are trademarks of Neo4j, Inc.; Cloudflare and Workers of Cloudflare, Inc. Name them as the
tools used. Use no logo without permission.

## 3. Who to tell, what to offer, what to ask

### 3.1 Neo4j developer relations and community

*Why they might care.* An open-source cultural-heritage graph on the Free tier, queried from the edge over the HTTPS
Query API with no driver, with a capacity gate, a keep-alive and an MCP endpoint, all reproducible from a public
repository. Neo4j's Graphs4Good page already carries one heritage case study (the Rijksmuseum), read 3 December 2026.

*What is honest to offer.* A small, complete, reproducible example: 95,118 nodes is 47.6% of the Free tier's node
limit. It is not a large deployment and should not be pitched as one. The interesting parts for a Neo4j audience are
in `docs/developers/GRAPH_SCHEMA_AND_INGESTION.md`: git as the source of truth with content hashes for incremental
sync, registered predicates as relationship types, positions on contested questions modelled as nodes, a two-tier path
search that prefers typed links over mentions, and a revision-keyed edge cache.

*Channels seen on neo4j.com on 3 December 2026 (check each again on the day).*

| Channel | Ask | Note |
|---|---|---|
| The community forum | A post showing the project and the repository | Lowest cost; do this first and link to it afterwards |
| "This Week in Neo4j", the developer newsletter | A mention | Usually picks up community posts and articles |
| NODES AI 2027 (15 April 2027), call for papers shown as open | A talk proposal: "A museum's knowledge graph in git, served from AuraDB Free at the edge, with MCP" | The deadline was not read; check it |
| Graphs4Good | To be considered among its stories | The page shows no submission form; ask through developer relations |
| Neo4j Ninjas programme | Nothing yet | A community programme for regular contributors; relevant only if the founder wants that role |

*Sequence.* Forum post → a short technical article on the museum's own site or the founder's LinkedIn → the talk
proposal → a note to developer relations that links to all three. One contact per channel; log each in the register.

### 3.2 Digital humanities and Islamic studies

*Why they might care.* CC0 data with stable identifiers, exports a researcher already uses (GraphML for Gephi and
Cytoscape, JSON-LD, CSV, BibTeX), a shareable address for any view, and a local mirror a class can run.

*What to say plainly.* The graph is broad, not deep in transmission data: 706 teacher-student relations (6 December 2026) against the
77,797 narrator links of Multi-IsnadSet for one book. Most records are AI-drafted and unread by a human editor. It is
a finding aid and a teaching tool with sources attached, not an authority.

*Who.*

| Group | Offer | Check first |
|---|---|---|
| Islamicate Digital Humanities Network (resource list at idhn.org) and the Digital Islamic Humanities Project (resource list at islamichumanities.org) | A listing among their resources | Whether either was already contacted (register) |
| The Digital Orientalist | A short piece on how the graph is built and where it is weak | Their submission guidelines |
| Access to Mideast and Islamic Resources (AMIR) | A listing as an open-access resource | The register: AMIR may already list the museum |
| H-Net lists | Nothing new unless the earlier announcement has run its course | The register records three H-Net submissions in November; do not repeat |
| University courses in Islamic history or digital humanities | A one-session exercise (section 5) and the local mirror | The education rows of the register |
| Peer projects: quran-graph (its Itqan community thread), Muhaddithat Networks, the SemanticHadith authors, KITAB | A collegial note proposing shared identifiers (muslimscholars.info narrator ids as `external_ids`), not a comparison | Each project's licence and stated terms before any data is linked |

### 3.3 Builders of AI agents

*Why they might care.* A hosted MCP endpoint over plain HTTP with six tools that return structured subgraphs and the
sources behind them, with no key and no local install, plus a static API as the fallback.

*What to say plainly.* Six tools, fixed queries, no model, no free-form Cypher. The answers are only as good as the
records, and the records carry their draft status. An agent that quotes the museum should quote the source the record
names and say when a record is a draft. Rate limits apply.

*Where.* The public MCP server directories current on the day (verify each; none was read on 3 December), the
museum's own `llms.txt` once the service is live, and a short demonstration transcript in the developer guide
(`docs/developers/MULTI_HOP_API_AND_MCP_GUIDE.md`).

### 3.4 Teachers, museums and general readers

*Why they might care.* A page that opens on a finished exhibit, not on an empty search box: the four Sunni imams and
their teachers, philosophy from Baghdad to Cordoba, the lexicographers, women scholars of hadith, the polymaths of
al-Andalus. A view can be shared as a link or saved as an image that carries its own citation line.

*What to say plainly.* It needs JavaScript and the graph service; when either is missing the page still lists the
exhibits and their records, and the Connections explorer works without the service. Records are drafts unless marked
otherwise.

*Who.* The education contacts already in the register (no second pitch to the same desk), and the museum's own
channels: the home page, the Explore menu when the founder adds the entry, the Education Explorer.

## 4. Order of work

1. Go live and pass the gate (section 1).
2. The founder's LinkedIn post with the film (draft in section 7), and the forum post for the Neo4j community.
3. One week later, with measured edge timings and a week of keep-alive: the technical article and the talk proposal.
4. The digital-humanities listings and the piece for The Digital Orientalist.
5. MCP directories, after `llms.txt` and the OpenAPI file list the service.
6. Peer projects, one note each, when there is a concrete identifier proposal to make.

## 5. A classroom exercise to offer

One session, no install, for a course in Islamic intellectual history or digital humanities:

1. Open the exhibit "The Four Sunni Imams and Their Teachers". Switch between the tree and the table. Ask: which
   links carry their own source, and which rest on the record's sources?
2. Trace a connection between two scholars of the students' choice. Read the Chain of Evidence. Open each record's
   full entry and find the cited page.
3. Find a missing link: a teacher-student relation the students know from their reading that the graph does not
   hold. Write down the source and page. (This is the honest centre of the exercise: the graph holds what its
   sources state so far.)
4. Export the view as GraphML, open it in Gephi or Cytoscape, and compare with one narrator network from
   Multi-IsnadSet. What does each data set make visible, and what does each leave out?

## 6. The film

`marketing/graph-launch/` holds the script, the storyboard, the capture and render scripts and the list of every claim
in the film with its source. The finished file is not in git. As first rendered on 3 December 2026 it was recorded
from a local build of the same code against a local mirror of the same graph, and its end card says so; re-capture
it from the live site before posting (`README.md` there gives the command).

A second film, `marketing/neo4j-film/` (64.5 seconds, narrated, made with HyperFrames in the manner of the
build-speed film), was added the same day at the founder's request: it opens on what Neo4j is and why a graph matters
to people and to AI agents, then shows the views from their real pages, the 3D view first. It too was first recorded
from a local build. On 4 December 2026, once the service and the English and Arabic pages answered on the live site,
every page in it was captured again from `https://islam.museum` and its end card now says "Recorded from the live
site, 4 December 2026"; its figures are those of the live service that day, whose database still held the load of
3 December. Its README lists every claim with its source and the day it was read again. Its voice is a local
synthetic one; the founder listened to it and chose it on 3 December.

## 7. Drafts

Drafts, not sent. Each is cut from section 2. Re-read every figure on the day.

### 7.1 LinkedIn post, to go with the film

Rewritten on 3 December 2026 at the founder's request for a livelier post. **It says "live": it is for the day every
line of section 1's gate that concerns the addresses is ticked, not before.** The two graph counts were read again
from `/v1/graph/health` on 6 December 2026, after the production sync of 5 December (18:42 UTC, graph commit
`6de036ee3929`): 95,118 nodes and 131,759 relationships. Read them again on the day the post goes up, or is edited:
every sync moves them. The counts by kind were read the same day from `/v1/graph/shape` (12,339 people, 5,793
buildings, 5,671 events, 5,321 concepts, 4,023 places, 4,856 works, 78 relation types in use); each figure the post
gives after "More than" is below its count.

```text
Fourteen centuries of Islamic history are now one graph you can query.

islam.museum's knowledge graph is live on Neo4j as a public graph service: 95,118 nodes and 131,759 relationships. More than 12,000 people, 5,700 buildings, 5,600 events, 5,000 concepts, 4,000 places and 4,000 works, joined by 78 kinds of relationship.

Free. Open source. No sign-up, no API key.

The connections were always in the sources. You had to already know them to find them. Now you can ask:

🔎 How are two scholars connected? You get the road, step by step, with the sources behind each record.
🧭 What surrounds this person, this book, this city? Walk outward: teacher → book → city → dynasty.
⚖️ Where did scholars disagree? Each position, who held it, where it is written. The museum gives no verdict.
🌌 What does it look like? Turn a neighbourhood in 3D, lay a scholar's teachers and students along the Hijri centuries, or see the 1,000 best-connected records at once.
🤖 Building an AI agent? Six MCP tools over plain HTTP. Every answer comes back with its sources.

How it is built:
• The graph lives in git as open data. Git is the single source of truth.
• One script projects it into Neo4j AuraDB. It fits on the Free tier.
• A read-only Cloudflare Worker runs fixed Cypher queries in front of it. No AI model runs anywhere in the service.
• On top: a research workbench in seven languages, right to left in Arabic and Urdu.

Build on it:
• REST endpoints for search, neighbourhoods, paths, lineages and positions.
• Export any view as GraphML, JSON-LD, CSV or BibTeX, or open it in Gephi Lite with one click.
• Clone the repository and load the same graph into your own Neo4j with Docker.
• Data CC0. Code MIT. Articles CC BY-SA 4.0.

How it compares: the open graphs I found in this field go deep on one corpus, mostly hadith chains or the Qur'an with one commentary, and come as downloads, SPARQL forms or local installs. On chains of transmission they are far deeper than we are. What I did not find is one openly licensed graph that joins scholars to their books, cities, dynasties and debates, with a hosted API, MCP tools and a reader's interface in seven languages. That is what this is.

What it is not: finished, or an authority. The records were drafted by AI agents under my direction, from sources each record names, and about three in four are drafts no human editor has read yet. Every page says so. The newest views are in Arabic and English so far.

Explore it. Break it. Build on it. Links in the first comment.

#Neo4j #KnowledgeGraph #GraphDatabase #MCP #OpenSource #OpenData #DigitalHumanities #IslamicHistory
```

First comment:

```text
Workbench: https://islam.museum/en/graph/workbench/
Views of the graph: https://islam.museum/en/graph/views/
API: https://api.islam.museum/v1/graph/
Code and data: https://github.com/amado2k5/islam-museum
Developer guide: https://github.com/amado2k5/islam-museum/blob/main/docs/developers/MULTI_HOP_API_AND_MCP_GUIDE.md
```

It does not say "first" (an earlier project shipped MCP tools for Islamic sources) and gives no speed (none has been
measured at the edge). "It fits on the Free tier" is 95,118 of 200,000 nodes and 131,759 of 400,000 relationships
(read 6 December 2026).

### 7.2 Post for the Neo4j community forum

```text
Title: A museum's knowledge graph in git, projected into AuraDB Free and served from a Cloudflare Worker (open source)

islam.museum is an open museum of Islam built as a static site from a knowledge graph in git (YAML records, CC0).
We added a query service beside it and would value this community's eyes on the model.

- Projection: one script compiles the repository and writes a property graph: one :Entity node per record plus its
  class label, relationship types taken from a registered predicate list, and each recorded position on a contested
  question as its own node. 95,118 nodes and 131,759 relationships, 47.6% and 32.9% of the Free tier.
- Sync: content hashes on nodes make the sync incremental; a full reconcile is a flag; a guard refuses a run that
  would delete more than 2% of the graph; a capacity gate warns at 90% and trims to a priority subgraph past 100%.
- Serving: a Cloudflare Worker calls the Query API over HTTPS with fixed, parameterised Cypher only, caches at the
  edge with the sync revision in the cache key, and keeps the Free instance awake with a daily write.
- MCP: six tools over stateless HTTP on the same Worker.

Repository: (link). Schema and sync: docs/developers/GRAPH_SCHEMA_AND_INGESTION.md. Questions we have: (1) path
search that prefers typed relationships over generic "mentions" links without a second query; (2) full-text search
across seven label fields.
```

### 7.3 Note to a digital-humanities list or resource page

```text
islam.museum, an open museum of Islam (data CC0, prose CC BY-SA 4.0, code MIT), has opened its knowledge graph as a
research workbench, The Living Archive: (address).

It joins people, works, places, events, groups and concepts in one graph (95,118 nodes on 6 December 2026) and lets a
reader explore a record's neighbourhood, trace the road between two records, filter by Hijri century, and export the
view as GraphML, JSON-LD, CSV or BibTeX. Any view has a stable address.

Its limits, stated plainly: the records were drafted by AI agents from sources each record names, and most have not
been read by a human editor; the teacher-student network is thin (706 relations); it is a finding aid with sources
attached, not an authority. Corrections are welcome through the repository.
```

### 7.4 One line for an MCP directory

```text
islam.museum graph: six read-only tools over a knowledge graph of Islamic history (people, works, places, events,
concepts), returning subgraphs, paths and attributed positions with the sources each record names. No key. No model.
```

## 8. What to record afterwards

In the register: date, channel, the exact text sent, the reply. In the runbook: edge timings, keep-alive, the number
of requests a day from `/health` and the Worker's analytics. In the claims ledger: any new figure a text used, with
its date. No outcome is reported that the register does not show.

## 9. Costs and risks to state when asked

- **The Free tier.** The instance pauses after three days without a write and is deleted after thirty days paused.
  The Worker's daily write prevents that once deployed; if it ever pauses, the workbench hides itself and the site
  is unaffected.
- **Growth.** At the rate of October to December 2026 the graph reaches the Free tier's node limit in an estimated
  2.5 to 6 months (`docs/engineering/93-neo4j-graph-api.md`). A paid tier is a separate decision of the founder's;
  read the price on Neo4j's pricing page on the day and do not quote one from memory.
- **Two accounts.** The production instance is under the repository owner's account and the UAT instance under the
  project's account, because a Free account holds one instance.
- **Attention.** Public pitches will draw readers to records that are drafts. The page says so; the texts above say
  so too.
