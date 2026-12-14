# The multi-hop graph API and the MCP server: reference

Written 3 December 2026.

**Status.** The graph query service is **live in production since 4 December 2026** at `https://api.islam.museum/v1/graph`
(the founder released the Worker that day). It is not released to UAT, where its address will be
`https://uat-api.islam.museum/v1/graph` (a test copy); `http://127.0.0.1:8799/v1/graph` is where
`wrangler dev` serves it locally. The database holds the graph as loaded on 3 December 2026 until the founder runs the sync
again; `/v1/graph/health` names the commit. Every example below uses the production address. This guide was written the
day before the release, against a local copy: one example call for each endpoint, and `tools/list` and one `tools/call`
of the MCP endpoint, were run against the deployed service on 5 December 2026 (in the hour before 01:20 UTC) and answered; the
other examples have not been re-run against it. The endpoints are also in the OpenAPI file (`site/public/openapi/v1.json`,
the paths tagged `graph-service`).
Operations are in the runbook, [`docs/engineering/93-neo4j-graph-api.md`](../engineering/93-neo4j-graph-api.md); the data
model and the sync are in [`GRAPH_SCHEMA_AND_INGESTION.md`](GRAPH_SCHEMA_AND_INGESTION.md).

Everything here is taken from `workers/graph-api/src/` (`index.js`, `handlers.js`, `params.js`, `shape.js`, `export.js`,
`mcp.js`, `neo4j.js`) and its tests. Where the code and this text disagree, the code is right.

The museum's pages do not depend on this service. The static API (`https://api.islam.museum/api/v1/`) holds every record as
a file and is unaffected.

## 1. Conventions

- Base path `/v1/graph`. All endpoints are `GET` (and `HEAD`) except `POST /v1/graph/mcp`. A trailing slash is accepted.
- **Record ids** are `class/slug` (for example `person/al-shafii`), lower case. The check is `^[a-z]+/[a-z0-9][a-z0-9-]{0,199}$`.
  Ids in the examples exist as `data/<class>/<slug>.yaml` in the repository and are used by the Worker's tests:
  `person/al-shafii`, `person/ahmad-ibn-hanbal`, `person/al-farabi`, `person/ibn-sina`, `person/malik-ibn-anas`,
  `person/muhammad`, `concept/ijma`, `concept/adalat-al-sahaba`.
- **`lang`**: `ar` (default), `en`, `ur`, `tr`, `id`, `fr`, `es`. A name or summary missing in the asked language falls back to
  English, then Arabic; `label_lang` and `summary_lang` say which was used. Responses carry `dir`: `rtl` for `ar` and `ur`,
  otherwise `ltr`.
- **Lists** (`relTypes`, `nodeTypes`, `slugs`) are comma-separated strings in a query string.
- **Booleans**: `true`, `1`, `yes`, `false`, `0`, `no`.
- **Unknown parameters are ignored**, and are not part of the cache key.
- **Empty parameters** (`?depth=`) are treated as absent.
- **Relation filters** (`relTypes`): a predicate of `schema/predicates.yaml` (`student_of`, `authored`, ...), a predicate's
  inverse name, a relation group, or the relationship names of the original specification. Case is ignored and `-` equals `_`.
  Groups: `teacher_student`, `authored_commented`, `refuted_debated`, `influence`, `cited_in`, `located_in`, `family`,
  `affiliation`, and the specification's names `studied_under`, `taught`, `commented_on`, `refuted`, `affiliated_with`,
  `defined_in`, `studied_in`. Each group maps to registered predicates (`RELATION_GROUPS` in `params.js`); a name that is none
  of these is a 400 naming the parameter.
- **Class filters** (`nodeTypes`): a class of the graph (`person`, `work`, `group`, `concept`, `place`, `event`, ...), or an
  alias: `scholar`, `scholars` (person), `text`, `texts`, `fatwa` (work), `sect`, `sects` (group), `era` (period), `places`
  (place).

### 1.1 The envelope

Every answer except `/health` and the front door is one JSON object with these fields, then the endpoint's own fields, then
`license`:

| Field | Meaning |
|---|---|
| `api` | `"islam.museum graph"` |
| `version` | `1` |
| `endpoint` | the endpoint name (`neighborhood`, `path`, ...) |
| `lang`, `dir` | the language asked and its text direction |
| `query` | the parameters as the Worker understood them, defaults filled in; absent optional values are `null` |
| `queryHash` | an opaque token for this query (accepted by `/export`, see 3.8) |
| `graph` | `{ commit, synced_at }`: the git commit the database was last synced from, and when |
| `license` | `{ data: "CC0-1.0", data_url, prose: "CC-BY-SA-4.0", prose_url, note }` |

### 1.2 Nodes, edges, citations

A **node** (null and empty fields are left out):

| Field | Meaning |
|---|---|
| `id`, `class`, `kind` | record id, class, kind |
| `label`, `label_lang`, `label_ar`, `label_en` | name in the asked language (with fallback), the language used, and the Arabic and English names |
| `summary`, `summary_lang` | summary in the asked language (with fallback) |
| `dates` | object with any of `start_ce`, `end_ce`, `start_ah`, `end_ah`, `birth_ce`, `death_ce`, `birth_ah`, `death_ah`, `century_ah`, `ah_derived` |
| `coordinates` | `[latitude, longitude]` |
| `gender`, `traditions`, `madhhab`, `occupations`, `regions`, `periods` | as in the record |
| `stub` | `true` for a wanted stub (an id with no record yet; it has no `url` and no `record`) |
| `review`, `importance`, `wikidata`, `degree` | as in the record; `degree` is the number of relations touching it |
| `sources` | ids of the sources the record cites |
| `url` | the record's page on the museum site, in the asked language |
| `record` | the record's file in the static API |
| `hop` | only on `neighborhood` and `lexicon-bridge`: 0 for the centre, then the ring |

An **edge** (stored once, in the direction written in git; `student_of` runs from student to teacher):

| Field | Meaning |
|---|---|
| `from`, `to` | record ids |
| `type` | the predicate, lower case (`student_of`) |
| `label`, `inverse`, `inverse_label` | the predicate's name in the asked language, the inverse predicate, its name |
| `role`, `note`, `via`, `confidence` | as recorded |
| `verified` | `true` when the relation carries its own source |
| `derived` | `true` for a relation the compiler derived |
| `start_ce`, `end_ce` | the relation's span |
| `sources` | source ids written on the relation |

**`citations`** maps each source id an answer rests on (the relations' own sources first, then the records', up to 400) to a
bibliographic record: `id`, `label`, `title`, `author`, `year`, `publisher`, `edition`, `language`, `type`, `kind`, `isbn`,
`doi`, `url`, `reliability_note`, `reference` (a one-line citation), `record` (the source's file in the static API).

The values in this document's samples are placeholders, marked `<...>`.

## 2. Errors, status codes, caching, rate limits, CORS

### 2.1 Error responses

```json
{ "error": { "status": 400, "message": "\"depth\" must be from 1 to 3.", "param": "depth" } }
```

`param` is present on a validation error. For a status of 500 or more `error.fallback` points at the static API
(`https://api.islam.museum/api/v1/graph/<class>/<slug>.json`, a record's two-hop neighbourhood). Errors carry
`Cache-Control: no-store`.

| Status | When |
|---|---|
| 400 | a parameter failed its check (the body names it); an MCP request that is malformed |
| 404 | an unknown endpoint, a record that is not in the graph, a path outside `/v1/graph`, a `termSlug` or `topicSlug` that matches nothing |
| 405 | any method other than `GET`, `HEAD`, `OPTIONS` on a REST endpoint (`Allow: GET, HEAD, OPTIONS`); `GET` or `DELETE` on `/mcp` (`Allow: POST, OPTIONS`) |
| 429 | rate limit (`Retry-After: 60`) |
| 500 | an unexpected failure; the message is generic |
| 503 | the database is down, paused, unconfigured, empty ("has not been synced yet") or refused its credentials; `Retry-After: 120` |
| 504 | the query exceeded its time limit (10 s per statement; 15 s for `viewpoints`); narrow it |

The database's own error text is never passed to a caller.

### 2.2 Caching

- Endpoint answers carry `Cache-Control: public, max-age=<CACHE_SECONDS>`: 86,400 in production, 300 in UAT, 60 in the local
  configuration; `0` gives `no-store`. They also carry `X-Graph-Cache: hit` or `miss`.
- The Worker keeps its own edge cache (when the platform's Cache API is present and `CACHE_SECONDS` is not zero). The key is
  the environment, the revision last synced, the endpoint and the parameters it reads in a fixed order, so a sync retires
  every cached answer within a minute without a purge. The revision is read from the database at most once a minute per
  Worker instance.
- `/v1/graph/` is `public, max-age=3600`; `/v1/graph/health` is `public, max-age=60` and is not edge-cached.
- MCP responses are `no-store`.

### 2.3 Rate limit

When the Worker has the `RATE_LIMITER` binding (production and UAT do: 60 requests per 60 seconds per client address,
`wrangler.production.toml`), an uncached REST request over the limit gets a 429. Answers served from the edge cache, the front
door and `/health` are not counted. Every MCP `POST` is counted. The local configuration declares no limiter. If the limiter
itself fails, the request is allowed. The museum stores no address.

### 2.4 CORS and headers

All responses: `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET, HEAD, POST, OPTIONS`,
`Access-Control-Allow-Headers: content-type, accept, mcp-protocol-version, mcp-method, mcp-name`,
`Access-Control-Max-Age: 86400`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and
`Link: <https://creativecommons.org/publicdomain/zero/1.0/>; rel="license"`. A UAT Worker deployed before 13 December 2026 also adds `X-Robots-Tag: noindex`. An `OPTIONS`
request to any path under `/v1/graph` is answered 204 with these headers. No credentials, cookies or keys are involved.

## 3. Endpoints

Quick reference (details follow):

| Endpoint | Parameters (default; range) |
|---|---|
| `GET /v1/graph/` | none |
| `GET /v1/graph/health` | none |
| `GET /v1/graph/search` | `q` (required), `nodeTypes`, `limit` (10; 1-25), `lang` |
| `GET /v1/graph/neighborhood` | `slug` (required), `depth` (2; 1-3), `relTypes`, `nodeTypes`, `minYearAH`, `maxYearAH` (1-1600), `includeUndated` (false), `limit` (120; 10-300), `detail` (`full`; `compact`), `lang` |
| `GET /v1/graph/path` | `from`, `to` (required), `maxHops` (5; 1-6), `mode` (`shortest`; `all_shortest`, `scholarly_chain`), `excludeUnverified` (false), `relTypes`, `lang` |
| `GET /v1/graph/lineage` | `scholar` (required), `direction` (`both`; `teachers`, `students`), `depth` (2; 1-3), `limit` (80; 10-300), `lang` |
| `GET /v1/graph/lexicon-bridge` | `termSlug` or `root` (one required), `depth` (2; 1-4), `limit` (120; 10-300), `lang` |
| `GET /v1/graph/viewpoints` | `topicSlug` (required), `lang` |
| `GET /v1/graph/backbone` | `limit` (1000; 100-3000), `nodeTypes`, `relTypes`, `includeMentions` (false), `lang` |
| `GET /v1/graph/shape` | `lang` |
| `GET /v1/graph/files/<queryHash>.<ext>` | `ext`: `graphml`, `jsonld`, `csv`, `bib`; `part`, `lang` as for `export` |
| `GET /v1/graph/export` | `slugs` or `queryHash` (one required), `format` (`json-ld`; `graphml`, `csv`, `bibtex`), `part` (`edges`; `nodes`), `lang` |
| `POST /v1/graph/mcp` | JSON-RPC (section 4) |

The examples use shell variables and small helpers so each stays short:

```bash
API=https://api.islam.museum/v1/graph
```

```python
import requests
API = "https://api.islam.museum/v1/graph"
def get(name, **params):
    r = requests.get(f"{API}/{name}", params=params, timeout=30)
    r.raise_for_status()           # error bodies are JSON: r.json()["error"]
    return r.json()
```

```ts
const API = "https://api.islam.museum/v1/graph";
async function get(name: string, params: Record<string, string | number | boolean>) {
  const url = `${API}/${name}?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(JSON.stringify((await res.json()).error));
  return res.json();
}
```

### 3.1 `GET /v1/graph/` (front door)

No parameters. Returns the API name, `version`, the `environment`, `about`, `languages`, an `endpoints` map (an example URL for
each endpoint), `mcp` (`{ transport: "streamable-http", protocolVersions, tools }`), a `documentation` block and `license`.
It does not touch the database. The `documentation` block names `https://api.islam.museum/api/v1/openapi.json`,
`https://islam.museum/en/developers/` and `https://islam.museum/llms.txt`; the runbook states that the OpenAPI file, `llms.txt`
and the developers page are not part of this change, so those addresses are not published yet.

```bash
curl -s "$API/"
```
```python
print(get("")["endpoints"].keys())
```
```ts
console.log(Object.keys((await get("", {})).endpoints));
```

### 3.2 `GET /v1/graph/health`

No parameters. Not wrapped in the envelope and carries no `license` field.

| Field | Meaning |
|---|---|
| `api`, `version`, `endpoint` | as usual (`endpoint: "health"`) |
| `status` | `ok`, or `environment_mismatch` when this Worker's database was synced for the other environment (then `problem` explains) |
| `environment` | `production`, `uat` (or `local`) |
| `counts` | `{ nodes, relationships }` in the database |
| `tier` | `{ name, limit_nodes, limit_relationships, nodes_used_percent, relationships_used_percent }`; limits and percentages are `null` for tiers with no limit checked |
| `graph` | `{ commit, synced_at, mode, projection_version, environment }` |
| `heartbeat` | `{ last_write, schedule: "daily" }`: the last keep-alive write |

```bash
curl -s "$API/health"
```
```python
h = get("health"); print(h["status"], h["counts"], h["graph"]["commit"])
```
```ts
const h = await get("health", {}); console.log(h.status, h.counts, h.graph.commit);
```

### 3.3 `GET /v1/graph/search`

Finds records by name, in any of the seven languages; the way to get the id the other endpoints take.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `q` | string | required | letters, digits and spaces of any script; other characters are dropped; lower-cased; cut to 80 characters; must contain at least one letter. Every word must match (as a word, or as the start of a word); matching is on the names in all seven languages |
| `nodeTypes` | list | all classes except `passage`, `source`, `media` | class names or aliases (1.); ask for those classes explicitly to include them |
| `limit` | integer | 10 | 1 to 25 |
| `lang` | string | `ar` | seven codes |

Body: the envelope, then `counts: { results }` and `results`: nodes as in 1.2 but without `sources`, and with `summary`
shortened to about 240 characters followed by an ellipsis.

```bash
curl -s "$API/search?q=%D8%A7%D9%84%D8%B4%D8%A7%D9%81%D8%B9%D9%8A&nodeTypes=person&limit=5&lang=en"
```
```python
res = get("search", q="الشافعي", nodeTypes="person", limit=5, lang="en")
print([(r["id"], r["label"]) for r in res["results"]])
```
```ts
const res = await get("search", { q: "الشافعي", nodeTypes: "person", limit: 5, lang: "en" });
console.log(res.results.map((r: any) => [r.id, r.label]));
```

### 3.4 `GET /v1/graph/neighborhood`

The records around one record, ring by ring, with the typed relations among everything returned.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `slug` | string | required | a record id `class/slug` |
| `depth` | integer | 2 | 1 to 3 |
| `relTypes` | list | all relations | predicates, inverse names or groups (1.) |
| `nodeTypes` | list | all classes | classes or aliases |
| `minYearAH`, `maxYearAH` | integer | none | 1 to 1600; `minYearAH` must not be after `maxYearAH`; a record is kept when its span overlaps the range |
| `includeUndated` | boolean | false | when a year range is given, also keep records with no Hijri dates |
| `limit` | integer | 120 | 10 to 300; shared among the rings (nearer ring first, with room kept for farther ones) |
| `detail` | string | `full` | `full` or `compact`; `compact` leaves out `summary`, `summary_lang` and `citations` (ids stay) |
| `lang` | string | `ar` | seven codes |

Within a ring, records of the classes `passage`, `source` and `media` come last; among the rest, records reached only
through the relations `mentions`, `about` or `related_to` come after those reached through any other relation; then by
`degree` descending, then by id. The same request returns the same records.

Body fields (after the envelope):

| Field | Meaning |
|---|---|
| `centre` | the id asked for |
| `counts` | `{ nodes, edges }` |
| `truncated` | `true` when a ring reached its cap (more exist) |
| `nodes` | the centre (`hop` 0) and the ring members (`hop` 1 to 3) |
| `edges` | the relations among the returned records |
| `histogram` | `{ buckets: [{ century_ah, from_ah, to_ah, count }], undated }`: records per Hijri century, and how many have none |
| `citations` | as 1.2 (omitted when `detail=compact`) |

Unknown record: 404 (`No record "<id>" in the graph.`).

```bash
curl -s "$API/neighborhood?slug=person/al-shafii&depth=2&relTypes=teacher_student&lang=en"
```
```python
g = get("neighborhood", slug="person/al-shafii", depth=2, relTypes="teacher_student", lang="en")
print(g["counts"], g["truncated"], [(n["id"], n["hop"]) for n in g["nodes"]][:5])
```
```ts
const g = await get("neighborhood", { slug: "person/al-shafii", depth: 2, relTypes: "teacher_student", lang: "en" });
console.log(g.counts, g.truncated, g.histogram.buckets);
```

### 3.5 `GET /v1/graph/path`

How two records are connected.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `from`, `to` | string | required | record ids; must differ (else 400 on `to`); both must exist (else 404 naming the missing one) |
| `maxHops` | integer | 5 | 1 to 6 |
| `mode` | string | `shortest` | `shortest` (one path), `all_shortest` (every path of the shortest length, at most 10), `scholarly_chain` (only teaching, authorship, commentary, translation, response and influence links, at most 5 paths; a `student_of` link whose teacher was born after the student died is dropped) |
| `excludeUnverified` | boolean | false | keep only relations that carry their own source and pass through no wanted stub |
| `relTypes` | list | all (see below) | predicates, inverse names or groups; in `scholarly_chain` mode the filter is intersected with the scholarly predicates (`student_of`, `influenced`, `authored`, `commentary_on`, `translation_of`, `debated_with`, `critic_of`, `responded_to`, `relies_on`, `agrees_with`, `revised_by`, `codified_in`, `corresponded_with`); an empty intersection is a 400 |
| `lang` | string | `ar` | seven codes |

Search order: when no `relTypes` is given and the mode is not `scholarly_chain`, the search first uses only relations that
tie two records together (everything except `mentions`, `about`, `related_to`); only if there is no path within `maxHops`
does it accept "a work that mentions both". The answer says which it found.

Body fields:

| Field | Meaning |
|---|---|
| `found` | boolean |
| `strength`, `strength_note` | when found by the two-step search: `direct` (every step ties two records together) or `mention` (at least one step is a work or passage that mentions or is about both ends) |
| `note` | when nothing was found: "No connection of at most N hops under these conditions..." |
| `paths` | array of `{ hops, nodes: [ids in order], steps }` |
| `steps[]` | `{ step, from, to, relation, stored_as, direction, label, role, note, verified, sources }`: `relation` is read in the direction walked (`student_of` is stored from student to teacher, so walking from the teacher to the student gives the inverse predicate, `teacher_of`), `stored_as` is the predicate as stored, `direction` is `forward` or `inverse` |
| `counts` | `{ paths, nodes, edges }` |
| `nodes`, `edges`, `citations` | as 1.2 |

The step values below come from the Worker's tests (`worker.test.mjs`, `live.test.mjs`): from `person/al-shafii` to
`person/ahmad-ibn-hanbal` the test expects one hop, relation `teacher_of`, stored as `student_of`, `verified`, with sources.

```bash
curl -s "$API/path?from=person/al-shafii&to=person/ahmad-ibn-hanbal&lang=en"
curl -s "$API/path?from=person/al-farabi&to=person/ibn-sina&mode=scholarly_chain&lang=en"
```
```python
p = get("path", **{"from": "person/al-shafii", "to": "person/ahmad-ibn-hanbal", "lang": "en"})   # "from" is a Python keyword
for s in p["paths"][0]["steps"]:
    print(s["from"], s["relation"], s["to"], s["sources"])
```
```ts
const p = await get("path", { from: "person/al-farabi", to: "person/ibn-sina", mode: "scholarly_chain", lang: "en" });
console.log(p.found, p.paths[0]?.hops, p.paths[0]?.steps.map((s: any) => s.relation));
```

### 3.6 `GET /v1/graph/lineage`

A scholar's chain of teachers and students, level by level, from `student_of` relations only, among person records.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `scholar` | string | required | a record id; a bare slug is read as `person/<slug>` |
| `direction` | string | `both` | `teachers`, `students`, `both` |
| `depth` | integer | 2 | 1 to 3 |
| `limit` | integer | 80 | 10 to 300 |
| `lang` | string | `ar` | seven codes |

Body fields: `scholar`; `teachers` and `students` (arrays of levels, each level an array of record ids, sorted; the level
nearest the scholar first); `counts` (`{ nodes, edges }`); `truncated`; `note` (the graph records the ties its sources state
so far, so a chain is a floor); `nodes`, `edges` (the `student_of` relations among them), `citations`.

```bash
curl -s "$API/lineage?scholar=person/al-shafii&direction=teachers&depth=2&lang=en"
```
```python
l = get("lineage", scholar="person/al-shafii", direction="teachers", depth=2, lang="en")
print(l["teachers"])      # list of levels, each a list of record ids
```
```ts
const l = await get("lineage", { scholar: "person/al-shafii", direction: "students", lang: "en" });
console.log(l.students);
```

### 3.7 `GET /v1/graph/lexicon-bridge` and `GET /v1/graph/viewpoints`

**Lexicon bridge**: from a term to the texts, schools and scholars around it.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `termSlug` | string | none | a record id, or a bare slug read as `concept/<slug>`; wins over `root` when both are given |
| `root` | string | none | letters or a word looked up in the names of concepts and works (same text rules as `search`'s `q`); the best match is used and up to 8 matches are listed |
| `depth` | integer | 2 | 1 to 4 |
| `limit` | integer | 120 | 10 to 300 |
| `lang` | string | `ar` | seven codes |

One of `termSlug` or `root` is required (400 on `termSlug` otherwise). `root` is a search of record names, **not** a
morphological analysis of the Arabic root: the museum has no per-root dictionary entries yet, and the `method` field says so.
The walk follows only a fixed set of relations (`mentions`, `about`, `rules_on`, `regulates`, `basis_for`, `exemplifies`,
`part_of`, `related_to`, `critic_of`, `wrote_about`, `influenced`, `authored`, `commentary_on`, `relies_on`, `responded_to`,
`member_of`, `debated_with`) and the classes `work`, `group`, `person`, `concept`, `passage`, `practice`, `question`.

Body fields: `term` (the id used); `method`; `matches` (`[{ id, label, class, kind }]`, only for `root`); `groups`
(`{ texts, schools, scholars, concepts, passages, practices, questions }`, each an array of ids reached, excluding the term);
`counts`, `truncated`, `nodes`, `edges`, `citations`.

```bash
curl -s "$API/lexicon-bridge?termSlug=concept/ijma&depth=2&lang=en"
```
```python
b = get("lexicon-bridge", termSlug="concept/ijma", depth=2, lang="en")
print(b["method"], {k: len(v) for k, v in b["groups"].items()})
```
```ts
const b = await get("lexicon-bridge", { root: "إجماع", lang: "ar" });
console.log(b.term, b.matches);
```

**Viewpoints**: every recorded position on a contested matter, attributed and cited, with no verdict.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `topicSlug` | string | required | a record that has a `perspectives` block, as `class/slug`; a bare slug is looked up among records with perspectives (404 if none, 400 if ambiguous, naming the candidates) |
| `lang` | string | `ar` | seven codes |

Body fields: `topic` (a node); `note`; `counts` (`{ perspectives, holders }`); `perspectives[]`, in the order the record states
them: `{ id, position, tradition, standing, stance, stance_lang, summary, summary_lang, sources, holders[] }`, where each
holder is `{ person, schools[], places[{ relation, sources, place }], works[], teachers[] }`; and `citations` (including each
position's sources). A record without a block returns an empty list and says so in `note`.

```bash
curl -s "$API/viewpoints?topicSlug=concept/adalat-al-sahaba&lang=en"
```
```python
v = get("viewpoints", topicSlug="concept/adalat-al-sahaba", lang="en")
for x in v["perspectives"]:
    print(x["position"], x["tradition"], x["standing"], len(x["holders"]))
```
```ts
const v = await get("viewpoints", { topicSlug: "concept/adalat-al-sahaba", lang: "en" });
console.log(v.counts, v.note);
```

### 3.8 `GET /v1/graph/export`

A selection of records and their relations for a scholar's own tools. The selection is either named records or the graph an
earlier answer returned.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `slugs` | list | none | record ids, at most 200; the export holds those records that exist, the relations among them, and their citations (404 if none exists) |
| `queryHash` | string | none | the `queryHash` of an earlier `neighborhood`, `path`, `lineage`, `lexicon-bridge` or `backbone` answer; the query is run again and exported. Tokens from other endpoints, or not issued by this service, are a 400. Wins over `slugs` |
| `format` | string | `json-ld` | `json-ld`, `graphml`, `csv`, `bibtex` |
| `part` | string | `edges` | `edges` or `nodes`; read only for `csv` |
| `lang` | string | `ar` (the earlier query's language for `queryHash` when `lang` is omitted) | seven codes |

One of `slugs` or `queryHash` is required (400 on `slugs` otherwise). The response is the file itself, not the JSON envelope,
with `Content-Disposition: inline; filename="islam-museum-graph.<ext>"`, the cache headers of 2.2 and `X-Graph-Cache`.

| `format` | Content-Type | Extension | Content |
|---|---|---|---|
| `json-ld` | `application/ld+json; charset=utf-8` | `jsonld` | one `@graph` holding the records (typed with schema.org types by class, names in Arabic, English and the asked language, dates, coordinates, `sameAs` Wikidata, `citation` links), each relation as a node of its own (`im:from`, `im:to`, `im:predicate`, `im:hasOwnSource`, `citation`) and the sources. Top level: `@context` (with `im` = `https://islam.museum/ns/graph#`), `@type: Dataset`, `name`, `license` (the CC0 URL), `creator`, `isBasedOn` (the repository), `version` (the git commit), `dateModified` (the sync time), `im:selection`, `usageInfo` (the licence note) |
| `graphml` | `application/graphml+xml; charset=utf-8` | `graphml` | nodes with `label`, `label_ar`, `label_en`, `class`, `kind`, `century_ah`, `start_ce`, `end_ce`, `url`, `sources`; edges with `type`, `label`, `role`, `verified`, `sources`; an XML comment at the top gives the licence (CC0-1.0), the repository and the commit |
| `csv` | `text/csv; charset=utf-8` | `csv` | `part=edges`: `from, from_label, relation, relation_label, to, to_label, role, has_own_source, sources, license`; `part=nodes`: `id, class, kind, label, label_ar, label_en, century_ah, start_ce, end_ce, start_ah, end_ah, latitude, longitude, url, sources, license`; the `license` column holds `CC0-1.0`; values that start like a spreadsheet formula are written as text |
| `bibtex` | `application/x-bibtex; charset=utf-8` | `bib` | one entry per cited source (`@book`, `@article` or `@misc`), with `note` giving the museum's record of the source |

Licence metadata is in every format: the CC0 licence for facts, relations and record summaries, and the note that the
articles on the linked pages are CC BY-SA 4.0 (attribute as "islam.museum contributors, <page URL>"). Every format keeps the
sources of the relations.

```bash
curl -s "$API/export?slugs=person/al-shafii,person/ahmad-ibn-hanbal&format=json-ld" -o shafii-hanbal.jsonld
curl -s "$API/export?slugs=person/al-shafii,person/ahmad-ibn-hanbal&format=csv&part=nodes" -o nodes.csv
# the graph an earlier answer returned (take queryHash from that answer):
curl -s "$API/export?queryHash=<queryHash>&format=graphml" -o neighbourhood.graphml
```
```python
r = requests.get(f"{API}/export", params={"slugs": "person/al-shafii,person/ahmad-ibn-hanbal", "format": "bibtex"}, timeout=30)
r.raise_for_status()
open("sources.bib", "w", encoding="utf-8").write(r.text)
```
```ts
const g = await get("neighborhood", { slug: "person/al-shafii", depth: 1, lang: "en" });
const res = await fetch(`${API}/export?${new URLSearchParams({ queryHash: g.queryHash, format: "csv" })}`);
const csv = await res.text();
```

### 3.9 `GET /v1/graph/backbone`

The records that have the most relations to one another, and those relations: the graph seen whole, at a size a browser
can draw. It is what the "graph at a glance" page of the site asks.

| Parameter | Type | Default | Allowed / limits |
|---|---|---|---|
| `limit` | integer | 1000 | 100 to 3000 records |
| `nodeTypes` | list | every class except `passage`, `source`, `media` | class names or aliases (1.) |
| `relTypes` | list | every predicate except `mentions`, `about`, `related_to` | predicates, inverse names or groups (1.) |
| `includeMentions` | boolean | false | adds `mentions`, `about` and `related_to` when `relTypes` is not given |
| `lang` | string | `ar` | seven codes |

A record is ranked by `ties`: the number of relations of the asked types it has to records of the asked classes (stubs
are left out). It is not ranked by everything on record about it: a book that quotes a thousand verses would otherwise
crowd out the people it is about. The statement is one pass over the relations of the asked types and is allowed 15
seconds; the answer is then served from the cache until the next sync.

Body: the envelope, then

| Field | Meaning |
|---|---|
| `counts` | `{ nodes, edges }` |
| `truncated` | `true` when more than 20,000 relations joined the records and the rest were cut |
| `note` | what the ranking is, in words |
| `relations` | each relation type in the answer once, with its name in the asked language |
| `nodes` | as in 1.2 without `summary` and `sources`, in order of `ties`, each with `ties` |
| `edges` | `{ from, to, type }`, plus `verified: true` when the relation carries its own source; both ends are always among `nodes`; one edge per (`from`, `type`, `to`) |
| `histogram` | records per Hijri century, as on `neighborhood` |

```bash
curl -s "$API/backbone?limit=500&nodeTypes=person&relTypes=teacher_student&lang=en"
```
```python
g = get("backbone", limit=1000, lang="en")
print(g["counts"], [(n["id"], n["ties"]) for n in g["nodes"][:5]])
```
```ts
const g = await get("backbone", { limit: 1000, lang: "en" });
console.log(g.counts, g.nodes.slice(0, 5).map((n: any) => [n.id, n.ties]));
```

### 3.10 `GET /v1/graph/shape`

What the graph is made of. No parameters but `lang`. Three counts over the whole database, asked once per sync.

| Field | Meaning |
|---|---|
| `counts` | `{ classes, records, stubs, relation_types, relations }`. `stubs` are wanted records: ids that other records point to and that have no page yet. Relations are counted between records only; the positions on contested matters and the bookkeeping nodes are not records |
| `classes` | `{ class, label, records, stubs }` for each class, most records first |
| `types` | `{ type, label, count }` for each relation type in use, most used first |
| `relations` | `{ from, type, label, to, count }`: how many relations of a type run from one class to another, in the direction they are written |
| `centuries` | `{ century_ah, class, records }`: dated records (stubs left out) by Hijri century and class |

```bash
curl -s "$API/shape?lang=en"
```
```python
s = get("shape", lang="en"); print(s["counts"], s["types"][:3])
```
```ts
const s = await get("shape", { lang: "en" }); console.log(s.counts, s.types.slice(0, 3));
```

### 3.11 `GET /v1/graph/files/<queryHash>.<ext>`

The export of 3.8 at an address that ends in its format, with no query string needed. `<queryHash>` is the token of an
earlier `neighborhood`, `path`, `lineage`, `lexicon-bridge` or `backbone` answer; `<ext>` is `graphml`, `jsonld`, `csv`
or `bib`. `part` and `lang` are read as on `export`. Anything else after `files/` is a 404, and a token this service did
not issue is a 400.

It exists for programs that open a graph by its address and read the format from the end of it. Gephi Lite is one:
`https://lite.gephi.org/?file=` followed by the address of a `.graphml` file, URL-encoded, opens that graph in the
browser. The service answers any origin (2.4), which Gephi Lite requires.

```bash
HASH=$(curl -s "$API/neighborhood?slug=person/al-shafii&depth=1&lang=en" | python3 -c 'import json,sys; print(json.load(sys.stdin)["queryHash"])')
curl -s "$API/files/$HASH.graphml" -o al-shafii.graphml
```

## 4. The MCP endpoint: `POST /v1/graph/mcp`

The Model Context Protocol server of the graph API: the same functions as the REST endpoints, read-only, exposed as six
tools. Streamable HTTP, one POST per JSON-RPC request, one JSON object in answer, no session and no stream.

### 4.1 Protocol revisions

| Era | Revisions | How it works |
|---|---|---|
| modern | `2026-07-28` | no handshake; every request carries the protocol version in `params._meta["io.modelcontextprotocol/protocolVersion"]`, mirrored in headers; methods `server/discover`, `tools/list`, `tools/call` |
| handshake | `2025-11-25`, `2025-06-18`, `2025-03-26` | the older `initialize` handshake is answered, statelessly (nothing is remembered between requests); methods `initialize`, `ping`, `tools/list`, `tools/call`; notifications are accepted with `202` and no body |

Server identity: name `islam-museum-graph`, title "islam.museum knowledge graph", version `1.0.0`. Capabilities:
`{ tools: { listChanged: false } }`. The server publishes instructions for the model with its answers (cite `citations`, call
`find_entity` first when you have only a name, a missing relation means "not recorded yet", no verdict on contested matters,
hijri years marked `ah_derived` may be a year off).

### 4.2 Requests

- Method `POST` only. `GET` and `DELETE` get 405 with a JSON-RPC error and `Allow: POST, OPTIONS`.
- Body: one JSON-RPC 2.0 request object (`jsonrpc: "2.0"`, `id`, `method`, `params`); batches (arrays) are refused (400,
  code -32600); a body that is not JSON is 400, code -32700.
- A request with an `Origin` header must carry an `http://` or `https://` origin; anything else (for example `null`) is 403.
- The code does not check `Content-Type` or `Accept`; send `Content-Type: application/json` and
  `Accept: application/json, text/event-stream` as the protocol asks (the Worker answers with `application/json` only).

Required headers in the modern era (they must agree with the body, else 400 with code -32020):

| Header | Value |
|---|---|
| `MCP-Protocol-Version` | `2026-07-28`, equal to `params._meta["io.modelcontextprotocol/protocolVersion"]` |
| `Mcp-Method` | the JSON-RPC `method` (`tools/list`, ...) |
| `Mcp-Name` | for `tools/call` only: the tool name (a name that is not plain ASCII may be written `=?base64?<base64>?=`) |

Other protocol errors (JSON-RPC `error.code`): -32022 unsupported version (HTTP 400, `data: { supported, requested }`),
-32602 invalid params (missing `_meta` version, unknown tool, arguments not an object; HTTP 400 in the modern era),
-32601 method not found (HTTP 404 in the modern era, HTTP 200 in the handshake era). In the handshake era an
`MCP-Protocol-Version` header, when present, must be one of the three legacy revisions (else 400).

### 4.3 Results

A modern result is `{ resultType: "complete", ..., _meta: { "io.modelcontextprotocol/serverInfo": {...} } }`. `tools/list` and
`server/discover` add `ttlMs: 3600000` and `cacheScope: "public"`. A `tools/call` result has:

| Field | Meaning |
|---|---|
| `content` | one text block holding the answer as JSON text |
| `structuredContent` | the same answer as an object: the same body as the matching REST endpoint |
| `isError` | `false`; `true` when the tool failed for a reason the model can act on (a wrong argument, a record that does not exist, a paused database): then `content` holds the message and there is no `structuredContent`. An unknown tool is a protocol error instead |

### 4.4 Tools

All six carry `annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }` and
`additionalProperties: false`. Every tool takes `lang` (one of the seven codes, default `ar`). `slug`, `from`, `to`, `scholar`
have the pattern `^[a-z]+/[a-z0-9][a-z0-9-]*$`.

| Tool | Inputs (type; default; range) | Required | Same as |
|---|---|---|---|
| `find_entity` | `query` (string, 1-80 chars); `classes` (array of strings); `limit` (integer; 10; 1-25); `lang` | `query` | `/search` (`query` is `q`, `classes` is `nodeTypes`) |
| `get_entity_neighborhood` | `slug` (record id); `depth` (integer; 1; 1-3); `relTypes` (array of strings); `nodeTypes` (array of strings); `minYearAH`, `maxYearAH` (integer; 1-1600); `limit` (integer; 40; 10-300); `lang` | `slug` | `/neighborhood` (note the tool defaults: depth 1, limit 40) |
| `find_historical_connection` | `from`, `to` (record ids); `maxHops` (integer; 5; 1-6); `mode` (`shortest`, `all_shortest`, `scholarly_chain`; `shortest`); `excludeUnverified` (boolean; false); `lang` | `from`, `to` | `/path` |
| `trace_intellectual_lineage` | `scholar` (record id); `to` (record id: return the scholarly chain between the two instead of the tree); `direction` (`teachers`, `students`, `both`; `both`); `depth` (integer; 2; 1-3); `lang` | `scholar` | `/lineage`, or `/path` with `mode=scholarly_chain` and `maxHops=6` when `to` is given |
| `explore_arabic_root_history` | `termSlug` (string: a concept id or slug); `root` (string, at most 80 chars); `depth` (integer; 2; 1-4); `limit` (integer; 40; 10-300); `lang` | none in the schema; the call needs `termSlug` or `root` | `/lexicon-bridge` (tool default limit 40) |
| `compare_scholarly_viewpoints` | `topicSlug` (string: a record id or slug); `lang` | `topicSlug` | `/viewpoints` |

The schemas are served by `tools/list` and are the authority; the table above is a summary of `src/mcp.js`.

### 4.5 Raw JSON-RPC examples (modern era)

`tools/list`:

```bash
curl -s https://api.islam.museum/v1/graph/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: tools/list' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientInfo":{"name":"example","version":"1"},"io.modelcontextprotocol/clientCapabilities":{}}}}'
```

The answer has this structure (placeholders in angle brackets):

```json
{ "jsonrpc": "2.0", "id": 1,
  "result": { "resultType": "complete",
    "tools": [ { "name": "find_entity", "title": "<title>", "description": "<text>", "inputSchema": { "type": "object", "...": "..." },
                 "annotations": { "readOnlyHint": true, "destructiveHint": false, "idempotentHint": true, "openWorldHint": false } },
               "... five more tools ..." ],
    "ttlMs": 3600000, "cacheScope": "public",
    "_meta": { "io.modelcontextprotocol/serverInfo": { "name": "islam-museum-graph", "title": "islam.museum knowledge graph", "version": "1.0.0", "websiteUrl": "<url>" } } } }
```

`tools/call` (the arguments are those of the Worker's own test, which expects `person/al-shafii` among the results):

```bash
curl -s https://api.islam.museum/v1/graph/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: tools/call' \
  -H 'Mcp-Name: find_entity' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"find_entity","arguments":{"query":"الشافعي","lang":"en"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}'
```

```json
{ "jsonrpc": "2.0", "id": 2,
  "result": { "resultType": "complete",
    "content": [ { "type": "text", "text": "<the structuredContent as a JSON string>" } ],
    "structuredContent": { "endpoint": "search", "counts": { "results": "<n>" }, "results": [ { "id": "<class/slug>", "label": "<name>" } ], "...": "..." },
    "isError": false,
    "_meta": { "io.modelcontextprotocol/serverInfo": { "name": "islam-museum-graph" } } } }
```

The same call from Python and TypeScript:

```python
import requests
body = {"jsonrpc": "2.0", "id": 2, "method": "tools/call",
        "params": {"name": "find_entity", "arguments": {"query": "الشافعي", "lang": "en"},
                   "_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}}}}
r = requests.post("https://api.islam.museum/v1/graph/mcp", json=body, timeout=30, headers={
    "Accept": "application/json, text/event-stream", "MCP-Protocol-Version": "2026-07-28",
    "Mcp-Method": "tools/call", "Mcp-Name": "find_entity"})
print(r.json()["result"]["structuredContent"]["results"][0]["id"])
```
```ts
const res = await fetch("https://api.islam.museum/v1/graph/mcp", {
  method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream",
             "MCP-Protocol-Version": "2026-07-28", "Mcp-Method": "tools/call", "Mcp-Name": "find_entity" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: {
    name: "find_entity", arguments: { query: "الشافعي", lang: "en" },
    _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {} } } }),
});
console.log((await res.json()).result.structuredContent.results[0].id);
```

Handshake-era clients send `initialize` (the server answers with the requested revision if it is one of the three legacy
ones, otherwise `2025-11-25`), then `notifications/initialized` (answered 202), then `tools/list` and `tools/call` without the
`_meta` version and without the `Mcp-*` headers.

### 4.6 Registering the server in MCP clients

**These registrations have not been tried in the clients themselves; check your client's current documentation.** The endpoint answers in production since 4 December 2026 (`tools/list` and a `tools/call` sent with curl on 5 December).

- **Claude Code CLI:**

  ```bash
  claude mcp add --transport http islam-museum https://api.islam.museum/v1/graph/mcp
  ```

- **A client that accepts remote HTTP servers in a JSON configuration** (for example Cursor's `~/.cursor/mcp.json`):

  ```json
  {
    "mcpServers": {
      "islam-museum": { "url": "https://api.islam.museum/v1/graph/mcp" }
    }
  }
  ```

- **A client that only launches local stdio servers:** use a bridge such as the `mcp-remote` npm package, which runs locally
  over stdio and forwards to the remote URL:

  ```json
  {
    "mcpServers": {
      "islam-museum": { "command": "npx", "args": ["-y", "mcp-remote", "https://api.islam.museum/v1/graph/mcp"] }
    }
  }
  ```

- **Ollama:** Ollama itself does not speak MCP. To use an Ollama model with this server you need an MCP-capable host
  application that can drive an Ollama model and register the server as above.

For UAT use `https://uat-api.islam.museum/v1/graph/mcp`; for a local Worker `http://127.0.0.1:8799/v1/graph/mcp`.

## 5. Differences from the original specification

Consistent with section 10 of the runbook:

- The sync is TypeScript (`scripts/graph/sync-to-neo4j.ts`), not Python.
- Records are identified by `class/slug` ids; there is no bare-`slug` key (a bare slug is accepted where a class can be
  assumed: `lineage` assumes `person`, `lexicon-bridge` assumes `concept`, `viewpoints` searches the records that have
  perspectives).
- Relationship types are the registered predicates (`STUDENT_OF`, `AUTHORED`, ...), not an invented list; the specification's
  relationship names (`STUDIED_UNDER`, `COMMENTED_ON`, ...) are accepted in `relTypes` and mapped to predicates.
- The health endpoint is `/v1/graph/health`, not `/api/v1/graph/health`.
- The Query API path uses the instance's database name (`/db/<NEO4J_DATABASE>/query/v2`), not `/db/neo4j/`.
- The Worker is JavaScript with JSDoc, not TypeScript.
- Four endpoints beyond the original five questions exist: `search`, `lineage`, `backbone` and `shape`, and exports have a file-style address (`files/<queryHash>.<ext>`).
- `llms.txt`, an OpenAPI description, the record-page chip and the header menu entry were not part of that change; the
  workbench page (`/<lang>/graph/workbench/`) went live with the service on 4 December 2026, and `llms.txt`, the OpenAPI
  description and the record-page links were added that night (live at the founder's next deploy). The header menu
  entry is still held.
- Cache invalidation is by revision in the cache key, not by a purge call.

## 6. Limits of what this service knows

The graph records what its sources state so far. A missing relation or path means it is not recorded yet, not that it did not
exist. Contested matters are returned as attributed positions with no verdict. Hijri years marked `ah_derived` were converted
from Gregorian or Julian dates and may be a year off. Facts, relations and record summaries are CC0; the articles on the
linked pages are CC BY-SA 4.0.
