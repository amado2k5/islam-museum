// A small client for Neo4j's Query API (https://neo4j.com/docs/query-api/current/query/): one HTTPS POST per
// statement, parameters always sent apart from the statement text. No driver and no dependency: the same endpoint
// serves a local Neo4j (http://127.0.0.1:7474) and an AuraDB instance (https://<id>.databases.neo4j.io, port 443),
// and it is the endpoint the graph API Worker uses (workers/graph-api/src/neo4j.js).
import { readFileSync } from "node:fs";

export interface Neo4jConfig { uri: string; username: string; password: string; database: string }
export interface QueryResult { fields: string[]; values: unknown[][]; rows: Record<string, any>[] }

/** KEY=VALUE lines (the shape of the credentials file Aura offers for download); `#` starts a comment. */
export function parseEnv(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}
export const readEnvFile = (path: string) => parseEnv(readFileSync(path, "utf8"));

export function configFrom(env: Record<string, string | undefined>): Neo4jConfig {
  const uri = env.NEO4J_URI, password = env.NEO4J_PASSWORD;
  if (!uri || !password) throw new Error("neo4j: NEO4J_URI and NEO4J_PASSWORD are required (in the environment, or in the file named by --env-file)");
  return { uri, username: env.NEO4J_USERNAME || "neo4j", password, database: env.NEO4J_DATABASE || "neo4j" };
}

/**
 * The Query API address of an instance. Aura hands out a Bolt address (neo4j+s://<id>.databases.neo4j.io): the Query
 * API is the same host over HTTPS. A local instance is named by its HTTP address as it is.
 */
export function queryUrl(uri: string, database: string): string {
  if (!/^[A-Za-z0-9_.-]+$/.test(database)) throw new Error(`neo4j: "${database}" is not a database name`);
  const m = /^([a-z0-9+]+):\/\/([^/?#]+)/i.exec(uri.trim());
  if (!m) throw new Error("neo4j: NEO4J_URI must look like neo4j+s://<host> or http(s)://<host>[:port]");
  const scheme = m[1].toLowerCase();
  // Bolt's port belongs to Bolt: the Query API of an Aura instance listens on 443.
  const base = scheme === "http" || scheme === "https" ? `${scheme}://${m[2]}` : `https://${m[2].replace(/:\d+$/, "")}`;
  return `${base}/db/${database}/query/v2`;
}

/** Comments out, then one statement per semicolon: how scripts/graph/schema.cypher is read. */
export function splitStatements(text: string): string[] {
  return text.split(/\r?\n/).filter((l) => !l.trim().startsWith("//")).join("\n").split(";").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
}

export class Neo4jError extends Error {
  constructor(message: string, readonly code?: string, readonly status?: number) { super(message); }
}

/** Delay before retry `attempt` (1-based): 1s, 2s, 4s … capped at 30s, so a brief endpoint blip is ridden out. */
export const retryDelayMs = (attempt: number) => Math.min(30_000, 1_000 * 2 ** (attempt - 1));

/** The useful part of a fetch failure: undici hides it in `cause` (ENOTFOUND, ECONNRESET, UND_ERR_SOCKET …). */
export function networkDiagnostic(error: unknown, host = ""): string {
  const parts: string[] = [];
  let current: any = error;
  for (let depth = 0; current && depth < 5; depth += 1, current = current.cause) {
    for (const key of ["code", "syscall"] as const) {
      const value = current[key];
      if (typeof value === "string" && value && !parts.includes(value)) parts.push(value);
    }
  }
  if (!parts.length) {
    const message = error instanceof Error ? error.message : String(error ?? "no answer");
    parts.push(host ? message.split(host).join("<instance>") : message);
  }
  return parts.join(", ");
}

export class Neo4jHttp {
  readonly url: string;
  private readonly auth: string;
  constructor(cfg: Neo4jConfig, private readonly fetchImpl: typeof fetch = fetch, private readonly retries = 6, private readonly label?: string) {
    this.url = queryUrl(cfg.uri, cfg.database);
    this.auth = "Basic " + Buffer.from(`${cfg.username}:${cfg.password}`).toString("base64");
  }

  /** Fail fast, before an expensive compile, if the instance cannot be reached at all. */
  async preflight(): Promise<void> { await this.run("RETURN 1 AS ok"); }

  /** Run one statement in its own transaction. Throws Neo4jError on any error the server reports. */
  async run(statement: string, parameters: Record<string, unknown> = {}): Promise<QueryResult> {
    const body = JSON.stringify({ statement: statement.replace(/\s+/g, " ").trim(), parameters });
    let last: unknown;
    for (let attempt = 0; attempt <= this.retries; attempt += 1) {
      if (attempt) await new Promise((r) => setTimeout(r, retryDelayMs(attempt)));
      let res: Response;
      try {
        res = await this.fetchImpl(this.url, {
          method: "POST", body, signal: AbortSignal.timeout(180_000),
          headers: { authorization: this.auth, "content-type": "application/json", accept: "application/json" },
        });
      } catch (e) { last = e; continue; } // the network, or a paused instance waking up: try again
      const text = await res.text();
      let json: any;
      try { json = text ? JSON.parse(text) : {}; } catch { json = undefined; }
      if (res.status === 401 || res.status === 403) throw new Neo4jError("neo4j: the instance refused the credentials", "Unauthorized", res.status);
      const err = json?.errors?.[0];
      if (err) {
        // A transient error (a leader switch, a deadlock) is worth another try; anything else is the statement's fault.
        if (/\.TransientError\./.test(String(err.code)) && attempt < this.retries) { last = new Neo4jError(err.message, err.code, res.status); continue; }
        throw new Neo4jError(`neo4j: ${err.code}: ${err.message}`, err.code, res.status);
      }
      if (res.status >= 500 || res.status === 429) { last = new Neo4jError(`neo4j: HTTP ${res.status}`, undefined, res.status); continue; }
      if (!res.ok || !json?.data) throw new Neo4jError(`neo4j: HTTP ${res.status}: ${text.slice(0, 300)}`, undefined, res.status);
      const fields: string[] = json.data.fields ?? [];
      const values: unknown[][] = json.data.values ?? [];
      return { fields, values, rows: values.map((v) => Object.fromEntries(fields.map((f, i) => [f, v[i]]))) };
    }
    if (last instanceof Neo4jError) throw last;
    // fetch reports every network failure as "fetch failed"; its cause carries the diagnosis. Name the
    // environment and cause, never the host (a secret), and do not presume the instance was paused: a
    // transient DNS or Aura front-end failure looks exactly the same from here.
    const host = new URL(this.url).host;
    throw new Neo4jError(
      `neo4j: could not reach the ${this.label ? `${this.label} ` : ""}instance after ${this.retries + 1} attempts (${networkDiagnostic(last, host)}). ` +
      "This can be a transient DNS/Aura endpoint failure or a paused instance: check the instance in the Aura console, resume it if it is paused, then run the sync again.",
    );
  }
}
