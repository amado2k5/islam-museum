// The Worker's only door to the database: Neo4j's Query API over HTTPS
// (https://neo4j.com/docs/query-api/current/query/). One POST per statement, parameters always apart from the
// statement text. The statement texts live in cypher.js and are never built from what a visitor typed.

/** A failure of the database or of the road to it. `status` is what the API answers with. */
export class GraphUnavailable extends Error {
  constructor(message, status = 503) { super(message); this.status = status; }
}

/** The Query API address of an instance: Aura hands out neo4j+s://<host>; the Query API is that host over HTTPS. */
export function queryUrl(uri, database = "neo4j") {
  if (!/^[A-Za-z0-9_.-]+$/.test(database)) throw new Error("graph-api: NEO4J_DATABASE is not a database name");
  const m = /^([a-z0-9+]+):\/\/([^/?#]+)/i.exec(String(uri ?? "").trim());
  if (!m) throw new Error("graph-api: NEO4J_URI must look like neo4j+s://<host> or http(s)://<host>[:port]");
  const scheme = m[1].toLowerCase();
  const base = scheme === "http" || scheme === "https" ? `${scheme}://${m[2]}` : `https://${m[2].replace(/:\d+$/, "")}`;
  return `${base}/db/${database}/query/v2`;
}

/**
 * @param {{NEO4J_URI?: string, NEO4J_USERNAME?: string, NEO4J_PASSWORD?: string, NEO4J_DATABASE?: string}} env
 * @param {typeof fetch} [fetchImpl]
 */
export function connect(env, fetchImpl = fetch) {
  if (!env.NEO4J_URI || !env.NEO4J_PASSWORD) throw new GraphUnavailable("The graph database is not configured for this environment.", 503);
  const url = queryUrl(env.NEO4J_URI, env.NEO4J_DATABASE || "neo4j");
  const auth = "Basic " + btoa(`${env.NEO4J_USERNAME || "neo4j"}:${env.NEO4J_PASSWORD}`);
  return {
    /**
     * Run one statement. `seconds` is the server-side limit on the transaction (maxExecutionTime).
     * @returns {Promise<Record<string, any>[]>} one object per row, keyed by the RETURN names
     */
    async run(statement, parameters = {}, seconds = 10) {
      let res;
      try {
        res = await fetchImpl(url, {
          method: "POST",
          headers: { authorization: auth, "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ statement: statement.replace(/\s+/g, " ").trim(), parameters, maxExecutionTime: seconds }),
          signal: AbortSignal.timeout((seconds + 5) * 1000),
        });
      } catch {
        throw new GraphUnavailable("The graph database did not answer.");
      }
      let json;
      try { json = await res.json(); } catch { json = null; }
      if (res.status === 401 || res.status === 403) throw new GraphUnavailable("The graph database refused this environment's credentials.");
      const err = json?.errors?.[0];
      if (err) {
        // A statement cut off by its time limit is the request's size, not an outage.
        if (/TransactionTimedOut|TransactionTerminated|Terminated/i.test(`${err.code} ${err.message}`)) throw new GraphUnavailable("The query took too long; narrow it (fewer hops, fewer relation types, a smaller limit).", 504);
        throw new GraphUnavailable("The graph database reported an error.");
      }
      if (!res.ok || !json?.data) throw new GraphUnavailable("The graph database is unavailable (it may be paused or starting).");
      const { fields = [], values = [] } = json.data;
      return values.map((v) => Object.fromEntries(fields.map((f, i) => [f, v[i]])));
    },
  };
}
