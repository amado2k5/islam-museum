// The Model Context Protocol server of the graph API: POST /v1/graph/mcp.
//
// Streamable HTTP, as protocol revision 2026-07-28 defines it (https://modelcontextprotocol.io/specification/2026-07-28):
// one POST per JSON-RPC request, a single JSON object in answer, no session, no stream, the protocol version in every
// request's `_meta` and mirrored in the MCP-Protocol-Version, Mcp-Method and Mcp-Name headers. Clients that still
// open with the older `initialize` handshake (revisions 2025-03-26 to 2025-11-25) are answered as that handshake
// expects, on the same endpoint, statelessly: this server keeps nothing between two requests in either era.
//
// The tools are read-only and are the same functions the REST endpoints call (handlers.js): an agent and a browser
// get the same records, relations and citations.
import * as H from "./handlers.js";
import { LANGS } from "./params.js";

export const MODERN = ["2026-07-28"];
export const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
export const SERVER = { name: "islam-museum-graph", title: "islam.museum knowledge graph", version: "1.0.0", websiteUrl: "https://islam.museum/en/developers/" };

const HEADER_MISMATCH = -32020, UNSUPPORTED_VERSION = -32022, PARSE_ERROR = -32700, INVALID_REQUEST = -32600, METHOD_NOT_FOUND = -32601, INVALID_PARAMS = -32602;

export const INSTRUCTIONS = [
  "islam.museum is an open digital museum of Islam kept as a knowledge graph in git. These tools read that graph; they never generate text, and every record and relation they return names the sources it rests on (resolved under `citations`). Quote those, not the tool.",
  "Records are named by id, `class/slug` (person/al-shafii, work/al-risala, concept/ijma). Call find_entity first when you only have a name.",
  `Answers come in ${LANGS.join(", ")} (\`lang\`, default ar); a name missing in a language falls back to English, then Arabic, and \`label_lang\` says which was used.`,
  "The graph records what its sources state so far. A missing relation or path means it is not recorded yet, not that it did not exist; say so rather than infer one.",
  "On a contested matter, compare_scholarly_viewpoints returns each position attributed and cited, in the record's own order, and the museum gives no verdict. Do not add one in its name.",
  "Hijri years marked `ah_derived` were converted from a Gregorian or Julian date and may be a year off. Data is CC0; the articles on the linked pages are CC BY-SA 4.0.",
].join(" ");

const langProp = { type: "string", enum: LANGS, default: "ar", description: "Language of names and summaries." };
const idProp = (what) => ({ type: "string", pattern: "^[a-z]+/[a-z0-9][a-z0-9-]*$", description: `${what}, as class/slug (for example person/al-shafii).` });
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
/** Short titles for the tools' annotations, as the directories that list this server ask for; a tool's own `title` stays the descriptive one. */
const ANNOTATION_TITLES = {
  find_entity: "Find Entity",
  get_entity_neighborhood: "Get Entity Neighbourhood",
  find_historical_connection: "Find Historical Connection",
  trace_intellectual_lineage: "Trace Intellectual Lineage",
  explore_arabic_root_history: "Explore Arabic Root History",
  compare_scholarly_viewpoints: "Compare Scholarly Viewpoints",
};

/** The tools, in a fixed order (a client may cache the list). `run` maps the tool's arguments onto a handler. */
export const TOOLS = [
  {
    name: "find_entity", title: "Find a record by name",
    description: "Look up records of the museum's graph by name in any of its seven languages, and get their ids. Use it before the other tools when you have a name rather than an id.",
    inputSchema: { type: "object", properties: {
      query: { type: "string", minLength: 1, maxLength: 80, description: "A name or part of one, in any script (الشافعي, al-Shafi'i, Ibn Sina)." },
      classes: { type: "array", items: { type: "string" }, description: "Limit to these classes (person, work, group, concept, place, event, …)." },
      limit: { type: "integer", minimum: 1, maximum: 25, default: 10 }, lang: langProp,
    }, required: ["query"], additionalProperties: false },
    run: (a, ctx) => H.search({ q: a.query, nodeTypes: a.classes, limit: a.limit, lang: a.lang }, ctx),
  },
  {
    name: "get_entity_neighborhood", title: "The records around a record",
    description: "The records connected to one record within 1 to 3 hops, best-connected first, with the typed relations among them, a count by Hijri century and the sources of each relation. Filter by relation, class or a span of Hijri years.",
    inputSchema: { type: "object", properties: {
      slug: idProp("The record at the centre"),
      depth: { type: "integer", minimum: 1, maximum: 3, default: 1 },
      relTypes: { type: "array", items: { type: "string" }, description: "Relations to follow: predicates (student_of, authored, born_in, …) or groups (teacher_student, authored_commented, refuted_debated, influence, cited_in, located_in, family, affiliation). Default: all." },
      nodeTypes: { type: "array", items: { type: "string" }, description: "Classes to keep (person, work, group, concept, place, …). Default: all." },
      minYearAH: { type: "integer", minimum: 1, maximum: 1600 }, maxYearAH: { type: "integer", minimum: 1, maximum: 1600 },
      limit: { type: "integer", minimum: 10, maximum: 300, default: 40, description: "Most records to return." }, lang: langProp,
    }, required: ["slug"], additionalProperties: false },
    run: (a, ctx) => H.neighborhood({ ...a, limit: a.limit ?? 40, depth: a.depth ?? 1 }, ctx),
  },
  {
    name: "find_historical_connection", title: "How two records are connected",
    description: "The shortest recorded connection between two records, as ordered steps, each step a typed relation with its sources. mode `shortest` returns one path, `all_shortest` every path of that length, `scholarly_chain` only chains of teaching, authorship, commentary and response that are possible in time.",
    inputSchema: { type: "object", properties: {
      from: idProp("The record to start from"), to: idProp("The record to reach"),
      maxHops: { type: "integer", minimum: 1, maximum: 6, default: 5 },
      mode: { type: "string", enum: ["shortest", "all_shortest", "scholarly_chain"], default: "shortest" },
      excludeUnverified: { type: "boolean", default: false, description: "Keep only relations that carry their own source, and pass through no wanted stub." },
      lang: langProp,
    }, required: ["from", "to"], additionalProperties: false },
    run: (a, ctx) => H.path(a, ctx),
  },
  {
    name: "trace_intellectual_lineage", title: "A scholar's teachers and students",
    description: "A scholar's chain of teachers and of students, level by level (up to 3), from the recorded student_of relations, each with its sources. Give `to` instead to get the chain of learning that links two scholars.",
    inputSchema: { type: "object", properties: {
      scholar: idProp("The scholar"),
      to: idProp("A second scholar: return the scholarly chain between the two instead of the tree"),
      direction: { type: "string", enum: ["teachers", "students", "both"], default: "both" },
      depth: { type: "integer", minimum: 1, maximum: 3, default: 2 },
      lang: langProp,
    }, required: ["scholar"], additionalProperties: false },
    run: (a, ctx) => (a.to ? H.path({ from: a.scholar, to: a.to, mode: "scholarly_chain", maxHops: 6, lang: a.lang }, ctx) : H.lineage(a, ctx)),
  },
  {
    name: "explore_arabic_root_history", title: "A term and where it is used and argued",
    description: "From an Arabic term or concept to the texts that speak of it, the schools that hold positions on it and the scholars tied to it. Give `termSlug` (a concept record) or `root` (letters looked for in record names: a name search, not a morphological analysis of the root).",
    inputSchema: { type: "object", properties: {
      termSlug: { type: "string", description: "A concept record: its id (concept/ijma) or its slug (ijma)." },
      root: { type: "string", maxLength: 80, description: "Letters or a word to look for in record names (إجماع, qiyas)." },
      depth: { type: "integer", minimum: 1, maximum: 4, default: 2 },
      limit: { type: "integer", minimum: 10, maximum: 300, default: 40 }, lang: langProp,
    }, additionalProperties: false },
    run: (a, ctx) => H.lexiconBridge({ ...a, limit: a.limit ?? 40 }, ctx),
  },
  {
    name: "compare_scholarly_viewpoints", title: "The recorded positions on a contested matter",
    description: "Every position the museum records on a contested matter, in the record's own order (Sunni positions first, then academic, then others), each attributed, labelled by tradition and cited, with the scholars named as holding it, their school, era, places and works. No verdict is given.",
    inputSchema: { type: "object", properties: {
      topicSlug: { type: "string", description: "A record with a perspectives block: its id (concept/adalat-al-sahaba) or slug." }, lang: langProp,
    }, required: ["topicSlug"], additionalProperties: false },
    run: (a, ctx) => H.viewpoints(a, ctx),
  },
];

const listed = TOOLS.map(({ run, ...tool }) => ({ ...tool, annotations: { ...READ_ONLY, title: ANNOTATION_TITLES[tool.name] } }));
const rpcError = (id, code, message, data) => ({ jsonrpc: "2.0", ...(id === undefined ? {} : { id }), error: { code, message, ...(data ? { data } : {}) } });
const rpcResult = (id, result) => ({ jsonrpc: "2.0", id, result });

/** `=?base64?…?=`: how a header carries a name that is not plain ASCII (the specification's value encoding). */
export function decodeHeaderValue(v) {
  const m = /^=\?base64\?(.*)\?=$/.exec(v ?? "");
  if (!m) return v;
  try { return decodeURIComponent(escape(atob(m[1]))); } catch { return v; }
}

async function callTool(params, getCtx) {
  const tool = TOOLS.find((t) => t.name === params?.name);
  if (!tool) return { protocolError: [INVALID_PARAMS, `Unknown tool: ${String(params?.name).slice(0, 80)}`] };
  const args = params.arguments ?? {};
  if (typeof args !== "object" || Array.isArray(args)) return { protocolError: [INVALID_PARAMS, "Tool arguments must be an object."] };
  try {
    const data = await tool.run(args, await getCtx());
    return { result: { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data, isError: false } };
  } catch (e) {
    // A wrong argument, a record that does not exist, a database that is paused: the model can act on each of these.
    const status = e?.status ?? 500;
    const text = status === 500 ? "The tool failed unexpectedly." : e.message;
    return { result: { content: [{ type: "text", text }], isError: true } };
  }
}

/**
 * Answer one MCP request.
 * @param {Request} request
 * @param {() => Promise<any>} getCtx  the database, vocabulary and revision; asked for only when a tool is called
 * @returns {Promise<{status: number, body?: any, headers?: Record<string, string>}>}
 */
export async function handle(request, getCtx) {
  if (request.method !== "POST") return { status: 405, headers: { allow: "POST, OPTIONS" }, body: rpcError(undefined, INVALID_REQUEST, "The MCP endpoint accepts POST only: this server keeps no session and opens no stream.") };
  const origin = request.headers.get("origin");
  if (origin && !/^https?:\/\/[^\s/]+$/i.test(origin)) return { status: 403, body: rpcError(undefined, INVALID_REQUEST, "Origin not allowed.") };

  let msg;
  try { msg = await request.json(); } catch { return { status: 400, body: rpcError(null, PARSE_ERROR, "The body is not JSON.") }; }
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return { status: 400, body: rpcError(msg?.id ?? null, INVALID_REQUEST, "Send one JSON-RPC 2.0 request per POST.") };
  }
  // A notification asks for nothing back (the legacy handshake sends notifications/initialized).
  if (msg.id === undefined || msg.id === null) return { status: 202 };

  const { id, method, params = {} } = msg;
  const meta = params?._meta ?? {};
  const headerVersion = request.headers.get("mcp-protocol-version");
  const bodyVersion = meta["io.modelcontextprotocol/protocolVersion"];
  const supported = [...MODERN, ...LEGACY];
  const modern = typeof bodyVersion === "string" || (headerVersion !== null && !LEGACY.includes(headerVersion));

  if (modern) {
    const withInfo = (result) => rpcResult(id, { resultType: "complete", ...result, _meta: { "io.modelcontextprotocol/serverInfo": SERVER } });
    if (typeof bodyVersion !== "string") return { status: 400, body: rpcError(id, INVALID_PARAMS, 'Every request carries its protocol version in params._meta["io.modelcontextprotocol/protocolVersion"].') };
    if (headerVersion !== bodyVersion) return { status: 400, body: rpcError(id, HEADER_MISMATCH, `Header mismatch: MCP-Protocol-Version header value '${headerVersion ?? ""}' does not match body value '${bodyVersion}'`) };
    if (!MODERN.includes(bodyVersion)) return { status: 400, body: rpcError(id, UNSUPPORTED_VERSION, "Unsupported protocol version", { supported, requested: bodyVersion }) };
    const headerMethod = request.headers.get("mcp-method");
    if (headerMethod !== method) return { status: 400, body: rpcError(id, HEADER_MISMATCH, `Header mismatch: Mcp-Method header value '${headerMethod ?? ""}' does not match body value '${method}'`) };
    if (method === "tools/call") {
      const headerName = decodeHeaderValue(request.headers.get("mcp-name"));
      if (headerName !== params?.name) return { status: 400, body: rpcError(id, HEADER_MISMATCH, `Header mismatch: Mcp-Name header value '${headerName ?? ""}' does not match body value '${String(params?.name ?? "")}'`) };
    }
    if (method === "server/discover") {
      return { status: 200, body: withInfo({ supportedVersions: supported, capabilities: { tools: { listChanged: false } }, instructions: INSTRUCTIONS, ttlMs: 3_600_000, cacheScope: "public" }) };
    }
    if (method === "tools/list") return { status: 200, body: withInfo({ tools: listed, ttlMs: 3_600_000, cacheScope: "public" }) };
    if (method === "tools/call") {
      const out = await callTool(params, getCtx);
      if (out.protocolError) return { status: 400, body: rpcError(id, ...out.protocolError) };
      return { status: 200, body: withInfo(out.result) };
    }
    return { status: 404, body: rpcError(id, METHOD_NOT_FOUND, `Method not found: ${method.slice(0, 80)}`) };
  }

  // The handshake era. Nothing is remembered between requests, so `initialize` is only an answer, not a session.
  if (headerVersion !== null && !LEGACY.includes(headerVersion)) {
    return { status: 400, body: rpcError(id, INVALID_REQUEST, `Unsupported protocol version. Supported: ${supported.join(", ")}`, { supported, requested: headerVersion }) };
  }
  if (method === "initialize") {
    const asked = params?.protocolVersion;
    return { status: 200, body: rpcResult(id, { protocolVersion: LEGACY.includes(asked) ? asked : LEGACY[0], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS }) };
  }
  if (method === "ping") return { status: 200, body: rpcResult(id, {}) };
  if (method === "tools/list") return { status: 200, body: rpcResult(id, { tools: listed }) };
  if (method === "tools/call") {
    const out = await callTool(params, getCtx);
    return { status: 200, body: out.protocolError ? rpcError(id, ...out.protocolError) : rpcResult(id, out.result) };
  }
  return { status: 200, body: rpcError(id, METHOD_NOT_FOUND, `Method not found: ${method.slice(0, 80)}`) };
}
