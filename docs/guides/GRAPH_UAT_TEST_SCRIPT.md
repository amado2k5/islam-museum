# Testing the graph service and The Living Archive on UAT

A test script for the founder. Written 3 December 2026. It covers the graph API and its MCP endpoint on
`uat-api.islam.museum`, and on `uat.islam.museum` the workbench, the views of the graph and their card on the landing
page. Nothing here touches production.

Deploys are the founder's alone (`AGENTS.md`, rule of 28 November 2026), so part A is his to do; no agent can do it.

## A. Getting it onto UAT

Two things are deployed separately: the API (a Worker; minutes) and the site (a build of `main`, then the UAT
deploy). The API can go first and be tested on its own.

### A1. Give the `uat` Environment the UAT database's four values (once)

On 3 December 2026 the `uat` Environment has no `NEO4J_*` secrets. This reads them from the credentials file Aura gave
for the UAT instance, so nothing is typed or shown:

```bash
f="$HOME/Downloads/Neo4j-cd558b47-Created-2026-12-03.txt"; for k in NEO4J_URI NEO4J_USERNAME NEO4J_PASSWORD NEO4J_DATABASE; do grep "^$k=" "$f" | cut -d= -f2- | tr -d '\n' | gh secret set "$k" --env uat --repo amado2k5/islam-museum; done
```

Check (names only are shown):

```bash
gh secret list --env uat --repo amado2k5/islam-museum
```

### A2. Deploy the API to UAT

GitHub → Actions → **Deploy the graph API to UAT** → Run workflow → `check`. It runs the Worker's tests and says what
it would do. Then run it again with `release`. The release deploys the Worker `islam-museum-graph-api-uat`, copies
the four secrets to it, and fails unless `/health` answers `ok` for `uat` and the two benchmark connections are
found.

If the run fails at the health step with a 404, the Worker's route did not attach in front of the bucket that
serves `uat-api.islam.museum` (the one thing that could not be tried without a deploy). The run's log then shows the
Worker's `workers.dev` address; say so and the route is changed to a host of its own.

### A3. Bring the UAT database up to date (optional)

The UAT database holds the graph as of commit `84d77a90f5b` (3 December). To bring it to today's `main`:
Actions → **Sync Neo4j from git** → environment `uat`, mode `incremental`.

### A4. Deploy the site to UAT

The workbench and the view pages reach UAT with the site: `main` must hold them (pull request 8979), the
**Build islam.museum** workflow must have finished successfully on that commit, and then Actions → **Deploy to
UAT** → Run workflow (leave the inputs as they are). A build takes about an hour and a half.

On 3 December 2026 no build of `main` had succeeded since 1 December: the build validates the content first, and the
pages arriving that day from the translation batches failed validation and the content-safety check. Until `main`
passes both, there is no build to deploy; the API (A2) does not depend on it.

Because pull request 8979 adds two endpoints (`backbone`, `shape`) and the file-style exports, run **Deploy the
graph API to UAT** again after it is merged, or the view pages for the whole graph and its shape will find no
answer.

## B. The API, in a browser tab

Open each address. Each answers with JSON. Crawlers are allowed on `uat-api.islam.museum` since 13 December 2026, from its next deploy.

| # | Address | What to expect |
|---|---|---|
| 1 | `https://uat-api.islam.museum/v1/graph/` | The front door: `"environment": "uat"`, a list of endpoints with an example address each, and six MCP tools |
| 2 | `https://uat-api.islam.museum/v1/graph/health` | `"status": "ok"`, `"environment": "uat"`, `counts` near 93,517 nodes and 130,565 relationships (more after a sync), `tier` about 47% of nodes used, `graph.commit`, and `heartbeat.last_write` |
| 3 | `https://uat-api.islam.museum/v1/graph/search?q=shafi&lang=en&nodeTypes=person` | A short list that includes `person/al-shafii` |
| 4 | `https://uat-api.islam.museum/v1/graph/neighborhood?slug=person/al-shafii&depth=1&lang=en` | `nodes` (al-Shafi'i at `hop` 0 and the records one step away), `edges` with a `type` and a `label`, `citations` (the sources), `graph.commit` |
| 5 | `https://uat-api.islam.museum/v1/graph/path?from=person/al-shafii&to=person/ahmad-ibn-hanbal&lang=en` | One path of one step: Ahmad ibn Hanbal `student_of` al-Shafi'i, with its sources |
| 6 | `https://uat-api.islam.museum/v1/graph/path?from=person/al-farabi&to=person/ibn-sina&mode=scholarly_chain&lang=en` | A chain of learning between the two |
| 7 | `https://uat-api.islam.museum/v1/graph/lineage?scholar=person/al-shafii&lang=en` | His teachers and students on record, two generations each way |
| 8 | `https://uat-api.islam.museum/v1/graph/viewpoints?topicSlug=concept/ijma&lang=en` | The positions on record for the topic, each with its label, its holders and its sources; no verdict |
| 9 | `https://uat-api.islam.museum/v1/graph/export?slugs=person/al-shafii,person/ahmad-ibn-hanbal&format=graphml` | A GraphML file (the browser shows XML or downloads it) |
| 9a | `https://uat-api.islam.museum/v1/graph/backbone?limit=500&lang=en` | 500 records in order of `ties` (Baghdad, Medina, Damascus and Cairo near the top), and the relations among them; a few seconds the first time, then cached |
| 9b | `https://uat-api.islam.museum/v1/graph/shape?lang=en` | `counts` (about 90,000 records of 26 kinds, about 128,000 relations of 78 types), then `classes`, `types`, `relations`, `centuries` |
| 9c | In the answer of address 4, copy the `queryHash`; open `https://uat-api.islam.museum/v1/graph/files/<that value>.graphml` | The same neighbourhood as a GraphML file |
| 10 | `https://uat-api.islam.museum/v1/graph/neighborhood?slug=person/no-such-record` | Status 404 and `{"error": …}` |
| 11 | `https://uat-api.islam.museum/v1/graph/neighborhood?slug=person/al-shafii&depth=9` | Status 400; the message names `depth` |
| 12 | Address 4 again, same tab, reload | The same answer, faster. In the browser's developer tools (Network, response headers) `X-Graph-Cache` says `hit` |
| 13 | Address 4 with `lang=ar`, then `lang=ur` | Names and relation labels in Arabic; in Urdu the names are Urdu where the record has them and relation labels are English (the predicate list has Arabic and English only) |

The MCP endpoint, from a terminal:

```bash
curl -s https://uat-api.islam.museum/v1/graph/mcp -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H 'MCP-Protocol-Version: 2025-06-18' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Expect six tools: `find_entity`, `get_entity_neighborhood`, `find_historical_connection`,
`trace_intellectual_lineage`, `explore_arabic_root_history`, `compare_scholarly_viewpoints`.

To try it from Claude Code on this Mac (a user-level setting; remove it afterwards with `claude mcp remove`):

```bash
claude mcp add --transport http islam-museum-uat https://uat-api.islam.museum/v1/graph/mcp
```

Then ask, in a new session: "Using the islam-museum-uat tools, how is al-Shafi'i connected to Ahmad ibn Hanbal, and
what are the sources?" The answer should name the relation and the source records the tool returned.

## C. The workbench, on the UAT site

`https://uat.islam.museum/en/graph/workbench/` (and `/ar/`, `/ur/`, `/fr/`, `/es/`, `/tr/`, `/id/`).

**What you should see first.** The page title "The Living Archive", a row of five exhibits, a form with three
choices (explore a neighbourhood, trace a connection, follow a term), a filter panel, the network, and a reading
panel. The first exhibit, the four Sunni imams and their teachers, opens by itself. Under the workbench the same
five exhibits are listed as plain text with links to their records.

**If the workbench does not appear** and a line says the graph service is not answering: the page could not reach
`uat-api.islam.museum/v1/graph/health`. Check B2 first. The rest of the page (the exhibit list, the link to the
Connections explorer) is meant to stay usable in that case.

| # | Do this | Expect |
|---|---|---|
| 1 | Press each of the five exhibit buttons | A different network each time; the line above it gives the number of records and links |
| 2 | Click a record | The reading panel shows its name, kind, dates in AH and CE, a summary, its sources, and "Open the full museum entry" |
| 3 | Click a link (a line) | The reading panel names the relation and the two records, and either its own sources or the note that it rests on the record's sources |
| 4 | Double-click a record | One more hop appears around it; nothing already on screen jumps |
| 5 | Right-click a record. On a phone, tap the record and use the Actions buttons in the reading panel | The same actions either way: show one more hop, make it the centre, pin, hide, hide its branch, find a road from here, copy citation |
| 6 | "Trace a connection": type `shafi` in From and pick al-Shafi'i; type `hanbal` in To and pick Ahmad ibn Hanbal; Show | The road between them; switch the view to "Chain of evidence" to read it as cards, step by step |
| 7 | Same form, From al-Farabi, To Ibn Sina, kind of road "Chain of learning" | A chain through teachers and students |
| 8 | "Follow a term": type a concept, for example `ijma` | The records that carry the term and the links between them |
| 9 | Filters: turn a kind of record off and on; press a relation group; move the two century sliders | The network and the histogram follow; "Records without a date" keeps or drops the undated |
| 10 | Views: Network, Chain of evidence, Journeys on the map, Table | Four readings of the same records; the table sorts by its column headings |
| 11 | Layout: Tree, Clusters, Rings | The network redraws |
| 12 | Export: PNG, SVG, JSON-LD, GraphML, CSV, BibTeX | A file each; the PNG carries a line with the address and the licence |
| 13 | "Copy a link to this view", open it in a new tab | The same view opens |
| 14 | Switch the site language to Arabic, then Urdu | The whole workbench mirrors right to left; names are in the language where the record has them |
| 15 | Open the page on a phone | Filters and the reading panel become drawers opened by two buttons; the network takes the width |
| 16 | In the browser, turn JavaScript off and reload | The exhibit list and its links are still there; the workbench is not shown |

**Known limits to expect, not to report as faults.**

- Relation names are in English outside Arabic and English.
- Turkish and Indonesian names exist for about two records in three; the rest fall back to English.
- The teacher-student network is thin (689 relations), so many pairs of scholars have no chain of learning on
  record; the page says "No connection is on record within N hops".
- There is no direct `student_of` from al-Shafi'i to Malik ibn Anas in the data yet.
- "Follow a term" is a search by name; the graph has no dictionary-root records.

## C2. The views of the graph, on the UAT site

`https://uat.islam.museum/en/graph/views/` is the hub: seven cards (the workbench, five views, the tools page). Each
view has a form above the drawing, a reading card beside it, a legend, a row of files, and "The same as a table"
under it. Arabic (`/ar/graph/views/`) is fully written; Urdu, French, Spanish, Turkish and Indonesian show the
English labels until they are translated.

| # | Address (after `https://uat.islam.museum`) | Do this | Expect |
|---|---|---|---|
| 1 | `/en/` | Scroll to the Explore cards | A card "See the graph" with a dark thumbnail of joined points; its link opens the hub |
| 2 | `/en/graph/views/3d/` | Drag, scroll, click a point, then **Make it the centre**; set Hops to 2; press **Turn slowly** | A cloud around al-Shafi'i (63 records) that turns and zooms; the card follows the click; lights run along some lines |
| 3 | `/ar/graph/views/timeline/` | Click a bar; change the generations to 3; type another scholar | Malik ibn Anas with teachers above and students below, time running right to left, Hijri and Gregorian rulers; the clicked life's ties light up |
| 4 | `/en/graph/views/matrix/` | Point at squares; click one; change **Order** | A grid of al-Shafi'i's neighbourhood; the card names the relation between the row and the column |
| 5 | `/en/graph/views/shape/` | Click an arc, then a band | A ring of the kinds of record and bars by century; the card lists the relations with their counts |
| 6 | `/ar/graph/views/galaxy/` | Scroll in; point at a record; click one; type بغداد in the find box and press اعرض; choose 3,000 | The best-connected thousand records; names in joined Arabic; the map flies to Baghdad and rings it |
| 7 | Any view | Press **Open in Gephi Lite** | A new tab on lite.gephi.org that loads the same records and relations |
| 8 | Any view | Download GraphML, JSON-LD, CSV | Three files of what is drawn |
| 9 | `/en/graph/views/tools/` | Read | How to use Gephi Lite, the files, your own Neo4j and MCP; a table of five libraries and their licences |
| 10 | Any view, on a phone | Rotate, scroll | Nothing wider than the screen; the card moves under the drawing |
| 11 | Any view, dark theme (the half-moon button) | Look at names and lines | Light names on the dark ground |

**Known limits:** in a tab opened in the background the 3D cloud frames itself only when you look at it; the
whole-graph view takes a few seconds to arrange 3,000 records; the first answer of `backbone` after a sync takes a
few seconds.

## D. What to send back

For anything that looks wrong: the address in the address bar (it holds the whole view), the language, phone or
desktop, and what was expected. For an API problem, the address and the JSON that came back.
