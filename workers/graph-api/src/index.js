// The graph API: a Cloudflare Worker in front of the museum's Neo4j projection (docs/adr/0003, docs/engineering/93).
//
//   GET  /v1/graph/                  what is here
//   GET  /v1/graph/health            counts, tier use, the commit synced, the last keep-alive write
//   GET  /v1/graph/search            a record by name
//   GET  /v1/graph/neighborhood      the records around a record
//   GET  /v1/graph/path              how two records are connected
//   GET  /v1/graph/lexicon-bridge    a term, and the texts, schools and scholars around it
//   GET  /v1/graph/viewpoints        the recorded positions on a contested matter
//   GET  /v1/graph/lineage           a scholar's teachers and students, level by level
//   GET  /v1/graph/backbone          the best-connected records and the relations among them
//   GET  /v1/graph/shape             what the graph is made of: classes, relation types, centuries
//   GET  /v1/graph/export            a selection as JSON-LD, GraphML, CSV or BibTeX
//   GET  /v1/graph/files/<t>.<ext>   the same export at an address that ends in its format
//   POST /v1/graph/mcp               the same questions as Model Context Protocol tools
//
// The museum's pages do not need this Worker: they are static files and read without it. It answers the questions a
// static file cannot (a path between any two of ninety thousand records) for the workbench, for scholars' tools and
// for agents. It reads only; its one write is the daily keep-alive (`scheduled`). It never accepts Cypher.
import * as H from "./handlers.js";
import * as Q from "./cypher.js";
import { FORMATS, render } from "./export.js";
import * as mcp from "./mcp.js";
import { GraphUnavailable, connect } from "./neo4j.js";
import { BadRequest, LANGS, NotFound, oneOf } from "./params.js";
import { LICENSE, SITE, STATIC_API } from "./shape.js";

const BASE = "/v1/graph";
const ROUTES = {
  neighborhood: H.neighborhood, path: H.path, "lexicon-bridge": H.lexiconBridge, viewpoints: H.viewpoints, search: H.search, lineage: H.lineage,
  backbone: H.backbone, shape: H.shape,
};
/**
 * /v1/graph/files/<queryHash>.<ext>: an export whose address ends in its format. Programs that open a graph by its
 * address read the format from the end of it (Gephi Lite does, for .graphml), and a query string hides that.
 */
const FILE = /^files\/([A-Za-z0-9_-]{8,3000})\.(graphml|jsonld|csv|bib)$/;
const FILE_FORMAT = { graphml: "graphml", jsonld: "json-ld", csv: "csv", bib: "bibtex" };
/** The parameters each endpoint reads. Anything else in a query string is ignored and is not part of the cache key. */
const PARAMS = {
  neighborhood: ["slug", "depth", "relTypes", "nodeTypes", "minYearAH", "maxYearAH", "includeUndated", "limit", "detail", "lang"],
  path: ["from", "to", "maxHops", "mode", "excludeUnverified", "relTypes", "lang"],
  "lexicon-bridge": ["root", "termSlug", "depth", "limit", "lang"],
  viewpoints: ["topicSlug", "lang"],
  search: ["q", "nodeTypes", "limit", "lang"],
  lineage: ["scholar", "direction", "depth", "limit", "lang"],
  backbone: ["limit", "nodeTypes", "relTypes", "includeMentions", "lang"],
  shape: ["lang"],
  export: ["slugs", "queryHash", "format", "part", "lang"],
};

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-method, mcp-name",
  "access-control-max-age": "86400",
};
const baseHeaders = (env) => ({
  ...CORS, "x-content-type-options": "nosniff", "referrer-policy": "no-referrer",
  link: `<${LICENSE.data_url}>; rel="license"`,
  ...(String(env.ROBOTS ?? "").toLowerCase() === "disallow" ? { "x-robots-tag": "noindex" } : {}),
});
const json = (env, status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { ...baseHeaders(env), "content-type": "application/json; charset=utf-8", ...headers } });
const failure = (env, e) => {
  const status = e instanceof BadRequest || e instanceof NotFound || e instanceof GraphUnavailable ? e.status : 500;
  const body = { error: { status, message: status === 500 ? "The graph API failed unexpectedly." : e.message, ...(e.param ? { param: e.param } : {}) } };
  if (status >= 500) body.error.fallback = `The static API does not depend on this service: ${STATIC_API}/graph/<class>/<slug>.json is a record's two-hop neighbourhood.`;
  return json(env, status, body, { "cache-control": "no-store", ...(status === 503 ? { "retry-after": "120" } : {}) });
};

// ---------- what the database stands for (revision and vocabulary), remembered briefly ----------

const STATE_TTL_MS = 60_000;
let memo = { at: 0, key: "", state: null };
/** For tests: forget the remembered state. */
export const forgetState = () => { memo = { at: 0, key: "", state: null }; };

const STATE = `OPTIONAL MATCH (m:Meta {id: 'sync'}) OPTIONAL MATCH (v:Meta {id: 'vocabulary'}) RETURN m.rev AS rev, m.commit AS commit, toString(m.synced_at) AS synced_at, v.json AS vocabulary`;
const edgeCache = () => (typeof caches !== "undefined" && caches.default ? caches.default : null);
const stateKey = (env) => new Request(`https://graph-cache.invalid/${env.ENVIRONMENT ?? "production"}/state`);

/**
 * The revision last synced and the vocabulary, from this isolate's memory, else from the edge cache, else from the
 * database; each for a minute. The revision is part of every cache key, so a sync retires every cached answer
 * within a minute without any purge.
 */
async function stateOf(env, deps) {
  const now = deps.now();
  const key = `${env.ENVIRONMENT ?? ""}|${env.NEO4J_URI ?? ""}`;
  if (memo.state && memo.key === key && now - memo.at < STATE_TTL_MS) return memo.state;
  const cache = edgeCache();
  let state = null;
  if (cache) { const hit = await cache.match(stateKey(env)); if (hit) { try { state = await hit.json(); } catch { state = null; } } }
  if (!state) {
    const db = connect(env, deps.fetch);
    const [row] = await db.run(STATE, {});
    if (!row?.vocabulary) throw new GraphUnavailable("The graph database is empty: it has not been synced yet.");
    state = { rev: { rev: row.rev ?? "", commit: row.commit ?? null, synced_at: row.synced_at ?? null }, vocab: JSON.parse(row.vocabulary) };
    if (cache) await cache.put(stateKey(env), new Response(JSON.stringify(state), { headers: { "content-type": "application/json", "cache-control": "max-age=60" } }));
  }
  memo = { at: now, key, state };
  return state;
}
async function contextOf(env, deps) {
  const state = await stateOf(env, deps);
  return { db: connect(env, deps.fetch), vocab: state.vocab, rev: state.rev };
}

// ---------- the front door ----------

const index = (env, origin) => ({
  api: "islam.museum graph", version: 1, environment: env.ENVIRONMENT ?? "production",
  about: "Multi-hop questions over the museum's knowledge graph: every record and relation is cited to its sources. A read projection of https://github.com/amado2k5/islam-museum; the static API at " + STATIC_API + " holds the full records.",
  languages: LANGS,
  endpoints: {
    health: `${origin}${BASE}/health`,
    search: `${origin}${BASE}/search?q=الشافعي&lang=ar`,
    neighborhood: `${origin}${BASE}/neighborhood?slug=person/al-shafii&depth=2&lang=en`,
    path: `${origin}${BASE}/path?from=person/al-shafii&to=person/ahmad-ibn-hanbal&lang=en`,
    lineage: `${origin}${BASE}/lineage?scholar=person/al-shafii&direction=students&lang=en`,
    backbone: `${origin}${BASE}/backbone?limit=500&lang=en`,
    shape: `${origin}${BASE}/shape?lang=en`,
    "lexicon-bridge": `${origin}${BASE}/lexicon-bridge?termSlug=concept/ijma&depth=2&lang=ar`,
    viewpoints: `${origin}${BASE}/viewpoints?topicSlug=concept/adalat-al-sahaba&lang=en`,
    export: `${origin}${BASE}/export?slugs=person/al-shafii,person/ahmad-ibn-hanbal&format=json-ld`,
    files: `${origin}${BASE}/files/<queryHash>.graphml`,
    mcp: `${origin}${BASE}/mcp`,
  },
  mcp: { transport: "streamable-http", protocolVersions: [...mcp.MODERN, ...mcp.LEGACY], tools: mcp.TOOLS.map((t) => t.name) },
  documentation: { openapi: `${STATIC_API}/openapi.json`, guide: `${SITE}/en/developers/`, llms: `${SITE}/llms.txt` },
  license: LICENSE,
});

/** One request per client per second on average, in bursts: the binding is optional, and a Worker without it does not limit. */
async function limited(request, env) {
  if (!env.RATE_LIMITER?.limit) return false;
  const who = request.headers.get("cf-connecting-ip") ?? "unknown";
  try { return !(await env.RATE_LIMITER.limit({ key: who })).success; } catch { return false; }
}
const tooMany = (env) => json(env, 429, { error: { status: 429, message: "Too many requests from this address. Wait a minute; cached answers are not counted." } }, { "retry-after": "60", "cache-control": "no-store" });

export async function handleRequest(request, env, ctx, deps = {}) {
  const d = { fetch: deps.fetch ?? fetch, now: deps.now ?? Date.now };
  const url = new URL(request.url);
  if (!url.pathname.startsWith(BASE)) return json(env, 404, { error: { status: 404, message: `The graph API lives under ${BASE}/.` } }, { "cache-control": "no-store" });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: baseHeaders(env) });
  let name = url.pathname.slice(BASE.length).replace(/^\/+|\/+$/g, "");
  const file = name.match(FILE);
  if (file) name = "export";

  try {
    if (name === "mcp") {
      if (request.method === "POST" && (await limited(request, env))) return tooMany(env);
      const out = await mcp.handle(request, () => contextOf(env, d));
      return out.body === undefined
        ? new Response(null, { status: out.status, headers: { ...baseHeaders(env), ...(out.headers ?? {}) } })
        : json(env, out.status, out.body, { "cache-control": "no-store", ...(out.headers ?? {}) });
    }
    if (request.method !== "GET" && request.method !== "HEAD") return json(env, 405, { error: { status: 405, message: "Use GET." } }, { allow: "GET, HEAD, OPTIONS", "cache-control": "no-store" });
    const head = request.method === "HEAD";
    const finish = (res) => (head ? new Response(null, { status: res.status, headers: res.headers }) : res);

    if (name === "") return finish(json(env, 200, index(env, url.origin), { "cache-control": "public, max-age=3600" }));
    if (name === "health") {
      const c = { db: connect(env, d.fetch), vocab: null, rev: {} };
      return finish(json(env, 200, await H.health(c, env), { "cache-control": "public, max-age=60" }));
    }
    if (!ROUTES[name] && name !== "export") throw new NotFound(`No endpoint "${name}". See ${url.origin}${BASE}/.`);

    // The cache key: the revision synced, the endpoint, and the parameters it reads, in a fixed order.
    const input = {};
    for (const k of PARAMS[name]) { const v = url.searchParams.get(k); if (v !== null && v !== "") input[k] = v; }
    if (file) { delete input.slugs; input.queryHash = file[1]; input.format = FILE_FORMAT[file[2]]; }
    const state = await stateOf(env, d);
    const cache = edgeCache();
    const canonical = new URLSearchParams(Object.entries(input).sort(([a], [b]) => a.localeCompare(b))).toString();
    const key = new Request(`https://graph-cache.invalid/${env.ENVIRONMENT ?? "production"}/${encodeURIComponent(state.rev.rev)}/${name}?${canonical}`);
    if (cache) {
      const hit = await cache.match(key);
      if (hit) { const res = new Response(hit.body, hit); res.headers.set("x-graph-cache", "hit"); return finish(res); }
    }
    if (await limited(request, env)) return tooMany(env);

    const c = { db: connect(env, d.fetch), vocab: state.vocab, rev: state.rev };
    const seconds = Math.max(0, Number(env.CACHE_SECONDS ?? 86400)) || 0;
    const cacheControl = seconds ? `public, max-age=${seconds}` : "no-store";
    let res;
    if (name === "export") {
      const format = oneOf(input.format, "format", Object.keys(FORMATS), "json-ld");
      const part = oneOf(input.part, "part", ["edges", "nodes"], "edges");
      const data = await H.exportData(input, c);
      res = new Response(render(format, data, c, part), {
        status: 200,
        headers: { ...baseHeaders(env), "content-type": FORMATS[format].type, "content-disposition": `inline; filename="islam-museum-graph.${FORMATS[format].ext}"`, "cache-control": cacheControl, "x-graph-cache": "miss" },
      });
    } else {
      res = json(env, 200, await ROUTES[name](input, c), { "cache-control": cacheControl, "x-graph-cache": "miss" });
    }
    if (cache && seconds) ctx?.waitUntil?.(cache.put(key, res.clone()));
    return finish(res);
  } catch (e) {
    return failure(env, e);
  }
}

/** The keep-alive write. Returns what happened, so the scheduled run's log says whether the instance was reached. */
export async function heartbeat(env, deps = {}) {
  try {
    const [row] = await connect(env, deps.fetch ?? fetch).run(Q.HEARTBEAT, {});
    return { ok: true, lastPing: row?.lastPing ?? null };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export default {
  fetch: (request, env, ctx) => handleRequest(request, env, ctx),
  async scheduled(event, env, ctx) {
    const run = heartbeat(env).then((r) => console.log(JSON.stringify({ event: "neo4j-heartbeat", environment: env.ENVIRONMENT ?? "production", cron: event.cron, ...r })));
    ctx.waitUntil(run);
    await run;
  },
};
