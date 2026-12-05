# Existing Islamic graph projects, and what the museum's graph service adds

A research and design brief for the graph query service (ADR 0003, `docs/engineering/93-neo4j-graph-api.md`) and its
workbench, The Living Archive. Written on 3 December 2026 at the founder's request.

**How to read it.** Section 1 is what other projects have built, read from their own pages on 3 December 2026
through the founder's browser. Section 2 is where they are stronger than the museum and where they stop. Section 3 is
what the museum's graph adds, with every figure measured in this repository on that day. Section 4 lists the claims
this brief was asked to support and does not, with the reason. Section 5 is what follows for the design.

**Status of the thing described.** On 3 December 2026 the graph service is built, tested against a local mirror and
loaded into two AuraDB Free instances, but it is **not deployed**: `https://api.islam.museum/v1/graph/health` and
`https://islam.museum/en/graph/workbench/` both answer 404. Deployment is the founder's step. Nothing below should be
repeated in public as live until it is. **Update, 4 December 2026:** the founder released the service to production
that day and deployed the pages, and both addresses answer; it is not on UAT. The figures below are still those of
3 December.

## 1. What exists

### 1.1 Hadith transmission graphs

| Project | What it holds | How it is offered | Read from |
|---|---|---|---|
| **Multi-IsnadSet (MIS)**, Farooqi, Malick, Shaikh and Akhunzada, *Data in Brief* 54 (2024), doi:10.1016/j.dib.2024.110439 | One book, Sahih Muslim: 7,748 hadiths, 2,092 narrators, 77,797 narrator-to-narrator edges across 14,155 chains. Narrators carry a name in Arabic and English, gender and generation | Three spreadsheets on Mendeley Data (doi:10.17632/gzprcr93zn.2), with dumps for NetworkX, Gephi, Cytoscape and Neo4j, and GML and GraphML files. No public query service or reader-facing site | The article on PubMed Central (PMC11096860) |
| **SemanticHadith KG**, Kamran and Basharat (ontology paper 2023; V2 2026) | An RDF knowledge graph of the six canonical collections with its own ontology. A secondary summary gives 34,458 hadiths, 6,735 narrators and links to 338 Qur'an verses (search-result snippet, not re-read in the paper) | Files on figshare, and a SPARQL endpoint with faceted browsing on OpenLink Virtuoso at `semantichadith.com:8890` (plain HTTP, port 8890) | The project's GitHub README |
| **NarratorsKG** with **AR-Sanad 280K-v2**, Mahmoud and others, *Neural Computing and Applications* (2024); Mosa and others, *Digital Scholarship in the Humanities* 40(4) (2025), 1085–1100 | A narrators' knowledge graph used to tell apart narrators who share a name: a chain is matched against the graph, then a language model ranks the candidates | Research papers and data sets. No reader-facing interface was found | Titles, venues and abstracts as listed by the publishers and indexes; the papers themselves were not read |
| **Sanadset 650K**, Mghari and others (2022) | 650,986 hadith records with their chains from 926 books | A data set | Search-result summary of the PMC article |
| **Muhaddithat Networks** (`muhaddithat/isnad-datasets`, `ayahea/hadith-networks`), a Northeastern University digital-humanities capstone | Chains of selected hadiths narrated by women, with narrator identifiers shared with muslimscholars.info. Its own README says the selection over-represents women narrators on purpose and is not a basis for network statistics | CSV files, notebooks and a small interactive graph | The repository README |
| **Hadith narrators data set on Kaggle** (from muslimscholars.info) | Over 24,000 scholars and narrators with teachers and students | A data set | Search-result summary |

What these have in common: they model one thing, the chain of transmission, at the grain of the single hadith, and
they are built for computation: link prediction and community detection with graph neural networks, centrality
measures, narrator disambiguation. Their public face is a download, a SPARQL form or a figure in a paper. A reader
who is not a programmer has nothing to open.

### 1.2 Scripture search and evidence graphs

| Project | What it holds | How it is offered | Read from |
|---|---|---|---|
| **Ilm** (`arriqaaq/ilm`, article of 9 April 2026) | The Qur'an with Tafsir Ibn Kathir, 34,000 hadiths of the six collections, 18,000 narrators with Ibn Hajar's gradings; hybrid full-text and vector search; question answering through a local model with the chains as context | A Rust server and SvelteKit application that a user runs on their own machine, with **SurrealDB** as the single graph, vector and full-text store, Cytoscape.js for narrator networks, a versioned REST API, and **61 MCP tools over stdio**. Its README now opens: "This project is abandoned", with the author's reason that knowledge is kept by scholars | The repository README |
| **quran-graph** (`mohamed-soubhi/quran-graph`, begun 29 October 2026) | A four-layer **Neo4j** graph: the text (114 suras, 6,236 verses, 77,429 words, 4,832 lemmas, 1,642 roots), Ibn Kathir's tafsir in 1,911 segments, the evidence each segment quotes (31,203 footnote spans and 26,686 Qur'an quotations loaded; hadith spans in review), and a planned layer of topics. Every link stores its place in the text, its source, its method and a confidence | Neo4j 5 in Docker on the authors' machine with scripts; a project page in Arabic and English. Phases 5 to 7 (hadith linking, semantics, question answering) are still to come | The repository README, status dated 14 November 2026 |
| **A multi-layer Qur'anic knowledge graph**, Wiharja and others, Telkom University (2026) | Verses, word occurrences, translations and tafsir nodes as a property graph in Neo4j, with a hybrid retrieval method | A paper | Search-result summary |

Two corrections to the description this brief started from. Ilm does not run on Neo4j: its own article presents
SurrealDB as the alternative to combining Neo4j with a vector store and a search engine. And Ilm already ships an MCP
server, so an MCP interface to Islamic sources is not new with the museum.

### 1.3 Neighbours that are not graphs of this kind

- **Onomasticon Arabicum** (IRHT, CNRS): a prosopographical database of the first Muslim millennium, searched through
  forms. Published counts differ by date: "more than 15,000" in 2016 notices, "over 25,000" in a 2018 book,
  "more than 27,000" on the Islamicate Digital Humanities Network's resource list.
- **KITAB and OpenITI**: a machine-readable corpus of Arabic texts and the detection of text reuse between them
  (texts cut into 300-word passages and compared with passim), with data on Zenodo and an explorer application. The
  links are between passages of books, not between people, places and ideas.
- **Usul.ai**: search and question answering over "over 15,000 texts including all of Shamela", by its own
  description; a product with paid plans, not an open graph.
- **Neo4j's own showcase**: the Graphs4Good page lists a cultural-heritage case study, the Rijksmuseum, beside the
  Panama Papers and life-science work. Heritage on Neo4j has a precedent there; an Islamic-studies one was not found.

## 2. Where they are stronger, and where they stop

**Stronger than the museum, plainly.**

- *Depth of transmission data.* MIS has 77,797 narrator links for one book. The museum's whole graph holds 689
  `student_of` relations. For isnad analysis the hadith projects are the right tools and the museum is not.
- *Narrator-level scholarship.* SemanticHadith, NarratorsKG and Ilm carry narrator gradings and identities resolved
  against the rijal literature. The museum records a person's teachers where a source it has read states them.
- *Text-level evidence.* quran-graph stores the character offsets of every quotation inside the tafsir. The museum
  links records to records, and cites a source and page for the record, not a span inside a text.
- *Machine learning.* Vector search, graph embeddings and question answering are what several of these projects are
  for. The museum's published site and its graph service run no model (ADR 0002, ADR 0003).

**Where they stop.**

- *One corpus each.* Hadith chains, or the Qur'an with one tafsir. None joins scholars to the books they wrote, the
  cities they lived in, the dynasties they served, the schools they belonged to and the terms they defined.
- *One or two languages.* Arabic with English transliteration or translation.
- *No reader's interface.* Downloads, SPARQL, a local install or a notebook. Ilm had the fullest interface and is
  abandoned; quran-graph is a research build in progress.
- *No hosted, citable service.* None offers a stable public address that answers a multi-hop question with the
  sources of every link, that a page, a lesson or an agent can call.
- *No representation of disagreement.* Gradings of narrators are recorded, but positions on a contested question,
  each attributed and cited with no verdict, are not part of these models.

## 3. What the museum's graph adds

All figures are from this repository on 3 December 2026.

### 3.1 Breadth: one graph across domains

The projection of the graph in git (commit `84d77a90f5b`) is 93,517 nodes and 130,565 relationships: 92,092 records
and wanted-record stubs across the museum's classes (people, works, places, buildings, events, concepts, groups,
polities, objects, passages and more), 1,422 recorded positions, and three bookkeeping nodes. Relationship types are
the 99 registered predicates of `schema/predicates.yaml`, so one query can go from a scholar to a teacher, to the
teacher's book, to the city where it was written, to the dynasty that ruled it.

What that breadth is not: it is not deep everywhere. The same honesty the hadith projects show about their limits
applies here (section 4).

### 3.2 Attributed positions as part of the graph

A contested record carries a `perspectives` block: the Sunni position or positions first, then the academic view,
then any other view, each labelled and cited, with no verdict (`AGENTS.md`, "Voice and scope"). The projection turns
each position into a node linked to its record (`HAS_PERSPECTIVE`) and to the people and groups on record as holding
it (`HAS_HOLDER`), and `/v1/graph/viewpoints` returns the positions with their holders, schools and sources. The
workbench shows them side by side under the line "The museum gives no verdict."

This does not remove bias or error. It makes the attribution inspectable: a reader sees who is recorded as holding a
position and which source the record cites for it.

### 3.3 Two readers, one page

For a visitor: five curated exhibits that open with one press, a Chain of Evidence view that lays a path out as
cards in reading order with the source of every step, and a Hijri-century filter with a histogram of what is shown.

For a researcher: expand a record by one hop, make any record the centre, pin, hide a record or its branch, find a
road between two records (shortest, every shortest, or a chain of learning that refuses a teacher born after the
student died), restrict to links that carry their own source, filter by kind of record and by eight relation groups,
read the network as a tree, clusters or rings, as journeys on a map, or as a sortable table, and export what is on
screen as PNG, SVG, JSON-LD, GraphML, CSV or BibTeX. The address of the page holds the whole view, so a view can be
cited.

Beside the workbench, five further views each draw the same service with a different open-source library
(`/[lang]/graph/views/`): a neighbourhood in three dimensions (3d-force-graph), a scholar's teachers and students along
the Hijri years (D3), a neighbourhood as a grid of relations (D3), the shape of the whole graph by kind, relation and
century (D3), and the best-connected records at once (Sigma.js). Each has the same content as a table, the files of
what is drawn, and a link that opens it in Gephi Lite. Which tools were looked at, and why each is or is not used, is
in `docs/engineering/93-neo4j-graph-api.md` section 13.

The interface is built for the museum's seven languages and runs right to left in Arabic and Urdu, with the limits
stated in section 4.

### 3.4 A hosted service that agents can call, beside a site that does not need it

`/v1/graph/mcp` offers six tools (`find_entity`, `get_entity_neighborhood`, `find_historical_connection`,
`trace_intellectual_lineage`, `explore_arabic_root_history`, `compare_scholarly_viewpoints`) over stateless HTTP, so
an agent needs an address and no local install. Every tool runs a fixed, parameterised query; none runs a model, and
none accepts free-form Cypher. Answers carry the records' sources and the commit of the graph they came from.

The static site stays whole without the service: every page is readable with the service down, the workbench hides
itself until the service answers, and the static API (`/api/v1/`) remains the fallback named in every 503.

### 3.5 Open by construction

Git is the single source of truth and the database is a projection that one script writes
(`scripts/graph/sync-to-neo4j.ts`). Data is CC0, prose CC BY-SA 4.0, code MIT. The projection, the schema, the
Worker, the workbench and the local mirror (`docker/neo4j/`) are in the repository, so anyone can load the same graph
into their own Neo4j.

## 4. Claims this brief does not make

| Claim asked for | Why it is not made | What can be said instead |
|---|---|---|
| "The world's first" open, multilingual, cross-domain graph and MCP research engine for Islamic civilisation | A superlative that cannot be checked; the claims audit already lists one like it as unverifiable (row R18). Ilm shipped MCP tools first | "We found no other project that joins these domains in one openly licensed graph with a reader's interface in seven languages" (state it as what was found, with the date) |
| "54,000+ entities", "108,000+ pages" | Stale. The live site's `entities` figure on 3 December 2026 is 89,380, and it counts drafts, source records and preliminary cards | The live figure with its date and what it includes |
| "Every node and edge retains primary-source citations" | Every record names source records, but about one content record in seven is a preliminary card whose sources are not yet checked on the page (11,153 of 78,585), and most links carry no source of their own: they rest on the record's sources. The workbench says so on each such link | "Every record names its sources; a link shows its own source where the record gives one" |
| "Hallucination-free", "solving AI hallucination and sectarian bias" | The service runs no model, so it cannot invent text; but 91.8% of content records were drafted by AI agents and 76.1% are drafts not read by a human. Errors in the records pass straight through | "The service returns what the records state, with their sources and their draft status" |
| "Sub-150 ms" | Measured only on a local machine (96 ms uncached, 3 to 4 ms cached for one large answer). No edge measurement exists before a deploy | The local figures, labelled local |
| Chains "with chronological tabaqat validation" | The check that exists is one rule: a teacher born after the student's death is refused in chain-of-learning mode. It is not a tabaqat model | Name the rule as it is |
| "Joins dictionary roots across works" | The graph has no per-root dictionary records. The term mode is a name search across records and the links between what it finds | "Follow a term through the records that use it" |
| "Museum robots" | No robot integration exists or was tested. An MCP client of any kind can call the endpoint | "Any MCP client" |
| Seven-language parity | The workbench's interface text is in seven languages; the views' text is written in Arabic and English and shows English in the other five until it is translated. Relation names come from `schema/predicates.yaml`, which has English and Arabic only, so they show in English in Urdu, French, Spanish, Turkish and Indonesian. About 59,300 of 90,224 records have Turkish and Indonesian labels | State all three limits |

## 5. What follows for the design

1. **Deepen the teacher-student network before promoting lineage features.** 689 relations cannot carry "trace any
   scholar's lineage". The honest framing today is "what the sources read so far record". Mining the tabaqat and
   biographical dictionaries already in the harvest register is the museum's own way to deepen it.
2. **Link out instead of competing.** Narrator identifiers from muslimscholars.info are shared by MIS, the Kaggle
   set and Muhaddithat Networks. Recording them as `external_ids` on the museum's person records (with the pattern
   registered in `schema/external-id-patterns.yaml`) would let a reader go from a museum record to the hadith-level
   graphs, and let those projects link back. This needs a proposal and a check of each data set's terms.
3. **Give the lexicon a real root layer or stop calling it a bridge.** Either add per-root records from the
   dictionaries the museum already cites, or keep the current wording ("follow a term").
4. **Translate the relation names.** Adding the five missing languages to `schema/predicates.yaml` removes the most
   visible gap in the workbench outside Arabic and English. It is translation work and goes through the founder's
   translation route.
5. **Keep the reader's interface as the difference.** Every project in section 1 is stronger than the museum in its
   own data. None has a page a student can open. The exhibits, the Chain of Evidence view and the plain-language
   wording are what the museum should keep improving.
6. **Measure before claiming speed or uptime.** After the first deploy: time the benchmark queries at the edge, watch
   the keep-alive for a week, and write the figures into the runbook with their date.

## Sources

Read on 3 December 2026. "Summary" means the fact comes from a search-result or index summary and the document
itself was not opened.

- Farooqi and others, "Multi-IsnadSet MIS for Sahih Muslim Hadith with chain of narrators, based on multiple ISNAD",
  *Data in Brief* 54 (2024): https://pmc.ncbi.nlm.nih.gov/articles/PMC11096860/ (PubMed's own search page showed a
  browser check and was not used).
- SemanticHadith KG: https://github.com/A-Kamran/SemanticHadithKG ; counts from a ResearchGate summary of Kamran and
  others, "SemanticHadith: An ontology-driven knowledge graph for the hadith corpus" (2023).
- NarratorsKG: Mahmoud and others, "Narrator identification by querying Sanad graph and utilizing the NarratorsKG on
  AR-Sanad 280K-v2 dataset" (2024); Mosa and others, "a knowledge graph-transformer framework for narrator
  disambiguation", *Digital Scholarship in the Humanities* (2025). Summaries.
- Sanadset 650K: Mghari and others (2022), PMC9440281. Summary.
- Muhaddithat Networks: https://github.com/muhaddithat/isnad-datasets
- Ilm: https://github.com/arriqaaq/ilm ; "Ilm: Searching the Quran and Sunnah with Graph and LLMs", arriqaaq.com,
  9 April 2026 (summary).
- quran-graph: https://github.com/mohamed-soubhi/quran-graph
- Wiharja and others, "A Multi-Layer Quranic Knowledge Graph and Hybrid KG-…", Telkom University journals (2026).
  Summary.
- Onomasticon Arabicum: notices by McGill Library (2016), the Digital Islamic Humanities Project and the Islamicate
  Digital Humanities Network. Summaries.
- KITAB: https://kitab-project.org (Methods, text reuse). Summary.
- Usul.ai: https://usul.ai . Summary.
- Neo4j Graphs4Good: https://neo4j.com/graphs4good/
- The museum's own figures: `python3 scripts/report/claims_audit.py` at `5d4b6e11946`;
  `https://api.islam.museum/api/v1/meta/counts.json`; `docs/engineering/93-neo4j-graph-api.md` section 2;
  `docs/delegation/neo4j-graph-api-proposal.md`.
