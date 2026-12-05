# The research workbench: a guide for scholars

For researchers in Islamic studies and the digital humanities. Written 3 December 2026. Arabic:
`SCHOLAR_RESEARCH_WORKBENCH_GUIDE.ar.md`. The API behind it: `docs/developers/MULTI_HOP_API_AND_MCP_GUIDE.md`.

**Status.** On the live site since 4 December 2026, when the founder deployed the graph service and the site. It was
built and tested against a local copy of the graph. The live service holds the graph as loaded on 3 December 2026
until it is synced again; every answer names the commit it was loaded from.

## 1. What this is, and what it is not

The workbench (`/en/graph/workbench/`) and the views of the graph (`/en/graph/views/`) ask one read-only service for
parts of the museum's knowledge graph and draw them. On 3 December 2026 the graph held 93,517 nodes and 130,565
relationships: records of people, works, places, events, groups, concepts and more, the relations among them, and
1,422 recorded positions on contested matters.

Read it as a finding aid with sources attached, not as an authority:

- **The records were drafted by AI agents** under one person's direction, from sources each record names. About
  three in four are drafts no human editor has read. About one in seven is a preliminary card whose sources have not
  been checked on the page. Each record's page says which.
- **The graph is broad, not deep.** It has 689 teacher-student relations. A hadith-transmission data set such as
  Multi-IsnadSet has 77,797 narrator links for Sahih Muslim alone. An absent link means "not on record here".
- **Most links carry no source of their own.** They rest on the sources of the record that states them, and the
  reading panel says which case applies.
- **No model runs in the service.** It returns what the records state. It does not authenticate a chain, grade a
  narrator or weigh an opinion.

## 2. Three questions

| Mode | Give it | It returns |
|---|---|---|
| **Explore a neighbourhood** | a record, and 1 to 3 **Hops** | the records around it, ring by ring, best-connected first, and the typed relations among everything shown |
| **Trace a connection** | two records, the **Longest road, in hops** (2 to 6), and a **Kind of road** | the road between them as ordered steps |
| **Follow a term** | a concept or a word from a title | the texts, schools and scholars around it |

**Kind of road.**

- **Shortest**: one shortest road.
- **Every shortest road**: up to ten of the same length.
- **Chain of learning**: follows only teaching, authorship, commentary, translation, response and influence, and
  refuses a teacher-student step in which the teacher was born after the student died. That is the one chronological
  rule; it is not a model of the generations.

**Only links that carry their own source** restricts a road to relations with a source written on the relation, and
passes through no wanted record that has no page yet.

A road is searched first through relations that tie two records together. Only when none exists within the limit
does the search accept "a work that mentions both", and the result says which it found: **A direct connection** or
**Connected through a work that mentions both**.

**Follow a term** is a search of record names followed by a walk along the relations of use and dispute. The graph
has no per-root dictionary records, so it is not a morphological search of the Arabic root.

## 3. Working on the canvas

| Action | How |
|---|---|
| Grow from a record without disturbing the rest | double-click it, or **Show one more hop** |
| Re-centre | **Make it the centre** |
| Keep a record where you put it | **Pin in place**; **Release** undoes it |
| Remove clutter | **Hide**, or **Hide its branch**; **Show the N hidden** brings them back |
| Start a road from a record | **Find a road from here** |
| Cite a record | **Copy citation** |

The same actions are in the record's menu (right-click) and in the **Actions** of the reading panel.

**Filters.** Kinds of record; eight relation groups (teacher and student; wrote and commented; refuted and debated;
influence; cited in; places; family; schools and groups); and the Hijri-century span with its histogram.

**Layouts.** **Tree** reads a lineage left to right (right to left in Arabic and Urdu). **Clusters** is a force
layout. **Rings** puts the centre in the middle and each hop on a ring.

## 4. Positions on a contested matter

A fourth question opens from an address, not from the form: `/en/graph/workbench/?mode=viewpoints&topic=<record id>`,
for example `topic=concept/adalat-al-sahaba`. The record is drawn with each of its **Positions on record** as a node
of its own, tied to the people and groups recorded as holding it. The reading panel gives each position as the
record states it, labelled, attributed and cited. The museum gives no verdict. The order is the record's own: the
Sunni position or positions first, then the academic view, then any other, as in every record of the museum.

The service returns the same through `/v1/graph/viewpoints`, with each holder's schools, places, works and teachers.
A link to this view from the positions block of a record's page is planned for when the service is live.

## 5. Five more views

`/en/graph/views/` has one page per drawing, each made with an open-source library.

| View | Use it to |
|---|---|
| The constellation in three dimensions | see the density and the bridges of a neighbourhood that is too crowded flat |
| Generations on the line of years | set a scholar's teachers and students against the Hijri years of their lives. A tie is drawn in broken red when the recorded dates would have the teacher born after the student died: a place to return to the sources |
| The grid of relations | read a dense neighbourhood as an adjacency matrix, ordered by kind, connections, century or name |
| The shape of the graph | see what the graph holds before relying on it: records by kind, relations between kinds, dated records by century |
| The graph at a glance | see the records with the most relations to one another, and find a name among them |

## 6. Taking it with you

| Format | From | For |
|---|---|---|
| PNG, SVG | the workbench | a figure, with a footer naming islam.museum, the licence, the address and the commit |
| GraphML | the workbench and every view | Gephi, Cytoscape, yEd, igraph, NetworkX |
| JSON-LD | the workbench and every view | linked-data tools; one `@graph` with records, relations as nodes of their own, and sources |
| CSV | the workbench and every view | a spreadsheet; edges or nodes |
| BibTeX | the workbench | the sources cited by what is on screen |

**Open in Gephi Lite**, on every view, hands the GraphML address to Gephi Lite, an open-source network tool that
runs in the browser, where you can run layouts, measure centrality and colour by any field.

**Copy a link to this view** gives an address that holds the whole state. Cite the address and the commit shown
under the drawing ("Graph as of commit …"); the graph changes with every sync.

**The whole graph.** The repository has a Docker file for a local Neo4j and the script that loads it
(`docs/developers/GRAPH_SCHEMA_AND_INGESTION.md`). With your own copy you can write Cypher and use Neo4j Browser,
Bloom, NeoDash or the Graph Data Science library. The public service accepts no Cypher.

## 7. Citing

- A record: its page address and the sources it names. "Copy citation" gives a line with both.
- A relation: the sources shown for it in the reading panel. If the panel says the relation rests on the record's
  sources, cite the record and say so.
- A figure or an export: the view's address and the commit.
- Licence: facts, relations and summaries are CC0; the articles on record pages are CC BY-SA 4.0, attributed as
  "islam.museum contributors" with the page address.

## 8. Reporting an error

The repository is public: `https://github.com/amado2k5/islam-museum`. A correction is most useful with the record's
id (`person/al-shafii`), the relation or date in question, and a source with a page number. A relation the sources
attest and the graph lacks is as welcome as a wrong one.

## 9. Limits to state in your own work

- The counts above are of 3 December 2026. `/v1/graph/health` and the shape view give the current ones.
- Relation names are in Arabic and English. In Urdu, French, Spanish, Turkish and Indonesian they appear in English.
- A neighbourhood shows at most 300 records, best-connected first, and says when it was cut.
- Dates are as the record has them; a Hijri year converted from a Gregorian one is marked as derived.
