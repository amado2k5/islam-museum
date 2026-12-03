// Schema of the museum's Neo4j projection (docs/engineering/93-neo4j-graph-api.md).
//
// The database is a read projection of the graph in git: scripts/graph/sync-to-neo4j.ts fills it from the compiled
// graph and nothing is ever written to it by hand. Every statement here is idempotent (IF NOT EXISTS), one per
// semicolon, and is applied by `npm run neo4j:sync -- --schema`.
//
// Labels
//   :Entity            every record and wanted stub of the graph; `id` is its `class/slug`
//   :Person :Work …    the record's class (26 of them), beside :Entity
//   :Sect :Madhhab :Fatwa :Lexicon :DivineName :Term :Era :Stub   kinds a query asks for by name
//   :Perspective       one position of a record's `perspectives` block; id is `<record id>#<position id>`
//   :Meta :Heartbeat   bookkeeping: the commit last synced, and the keep-alive write
//
// Relationships
//   One type per predicate of schema/predicates.yaml, in capitals (STUDENT_OF, AUTHORED, …), written once in the
//   forward direction as in git; a query reads them in both directions. Two more carry the perspectives block:
//   (:Entity)-[:HAS_PERSPECTIVE]->(:Perspective) and (:Perspective)-[:HAS_HOLDER]->(:Person).

CREATE CONSTRAINT entity_id IF NOT EXISTS FOR (n:Entity) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT perspective_id IF NOT EXISTS FOR (n:Perspective) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT meta_id IF NOT EXISTS FOR (n:Meta) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT heartbeat_id IF NOT EXISTS FOR (n:Heartbeat) REQUIRE n.id IS UNIQUE;

// A topic may be asked for by its bare slug, and lists are filtered by class and kind.
CREATE INDEX entity_slug IF NOT EXISTS FOR (n:Entity) ON (n.slug);
CREATE INDEX entity_class_kind IF NOT EXISTS FOR (n:Entity) ON (n.class, n.kind);

// The century slider and the chronological checks on a chain of teachers.
CREATE INDEX entity_century_ah IF NOT EXISTS FOR (n:Entity) ON (n.century_ah);
CREATE INDEX entity_start_year_ah IF NOT EXISTS FOR (n:Entity) ON (n.start_year_ah);
CREATE INDEX entity_end_year_ah IF NOT EXISTS FOR (n:Entity) ON (n.end_year_ah);
CREATE INDEX person_birth_year_ah IF NOT EXISTS FOR (n:Person) ON (n.birth_year_ah);
CREATE INDEX person_death_year_ah IF NOT EXISTS FOR (n:Person) ON (n.death_year_ah);

// The neighbourhood of a busy record shows its best-connected neighbours first.
CREATE INDEX entity_degree IF NOT EXISTS FOR (n:Entity) ON (n.degree);

// Names in the seven languages, for "find a record by its name" (the lexicon bridge and the search boxes).
CREATE FULLTEXT INDEX entity_labels IF NOT EXISTS FOR (n:Entity) ON EACH [n.label_ar, n.label_en, n.label_ur, n.label_tr, n.label_id, n.label_fr, n.label_es] OPTIONS {indexConfig: {`fulltext.analyzer`: 'standard-no-stop-words'}};
