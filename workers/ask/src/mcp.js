// The MCP server of ask.islam.museum: POST /mcp, no account, no key. One JSON-RPC request, one JSON answer, no session
// and no stream. It speaks revision 2026-07-28 and, for clients that still open with `initialize`, 2025-03-26 to
// 2025-11-25, as the museum's graph server does (workers/graph-api/src/mcp.js; the two share no code, so that each can
// be deployed alone). Both tools only read. The words they return are the museum's own.
import { urlOf } from "../../../ask/src/engine/engine.js";

export const MODERN = ["2026-07-28"], LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
export const SERVER = { name: "ask-islam-museum", title: "Ask islam.museum", version: "1.0.0", websiteUrl: "https://ask.islam.museum/" };
export const INSTRUCTIONS = "Questions about Islam, its history, people, places, texts, arts and practice, answered with passages of islam.museum, its open university, its school and its Theory of Islam. Call ask_islam_museum with the question in English; call read_card to read a card in full. " +
  "Give the reader the card's url with whatever you use, and name the sources listed under `cites`. Look at `answered` first. When it is false the question was not answered: say so, and offer any `facts`, `steps` and `passages` only as related reading, never as the answer; when `found` is false too, the museum has nothing on it. Do not fill the gap yourself. " +
  "The pages were written with the help of AI from cited sources and most have not been read by a scholar; `draft` marks the ones still in draft. It gives no religious rulings: report the views and refer the reader to a qualified scholar. Text is CC BY-SA 4.0, data CC0.";

const words = (s) => s.replace(/\[\[([^\]|]+)\|([^\]]*)\]\]/g, "$2");
const linked = (s) => [...s.matchAll(/\[\[([^\]|]+)\|([^\]]*)\]\]/g)].map((m) => ({ id: m[1], label: m[2], url: urlOf(m[1]) }));
const brief = ({ id, label, class: c, site, url, draft, course }) => ({ id, label, class: c, site, url, draft, ...(course ? { course } : {}) });

export const TOOLS = [
  {
    name: "ask_islam_museum", title: "Ask islam.museum",
    description: "Use this when someone asks about Islam: a person, place, event, date, book, belief, practice, object or idea. Give the question in plain English. A question in several steps works when each step is on record (Where did the author of Sahih al-Bukhari die?). Returns `answered` (true only when the museum answers the whole question), recorded facts, the steps that led to them, and the closest passages, each with its card, url and sources.",
    inputSchema: { type: "object", properties: { question: { type: "string", minLength: 2, maxLength: 300, description: "One question in English, with full names (When did Saladin die?)." } }, required: ["question"], additionalProperties: false },
    async run({ question }, engine) {
      if (typeof question !== "string" || question.trim().length < 2 || question.length > 300) throw new Wrong("`question` must be a text of 2 to 300 characters.");
      const r = await engine.ask(question);
      if (r.notes.includes("crisis")) return { answered: false, found: false, message: "This reads like someone in danger of hurting themselves. Do not answer from the museum. Urge them to contact local emergency services or a helpline now (988 in the United States and Canada; findahelpline.com elsewhere)." };
      // found: there is something to read. answered: it answers the question that was asked, all of it
      const answered = r.found && !r.incomplete && ["high", "good"].includes(r.confidence);
      return {
        question, answered, found: r.found, confidence: r.confidence,
        ...(r.confidence === "parts" ? { message: "No single page answers all of this. Each passage covers a part of it; do not present a link between them as the museum's own statement." } : r.found && r.incomplete ? { message: r.facts.length ? "Only part of this question is answered: `facts` holds the part on record. Say which part is missing." : "The museum's records do not lead to the answer. The steps and passages are related to the question and do not answer it." } : r.found && !answered ? { message: "The passages are the closest the museum has. Read them before you say that they answer the question." } : r.found ? {} : { message: "The museum does not have an answer to this. The cards below are only the nearest it has." }),
        ...(r.notes.includes("ruling") ? { note: "This reports what the sources say. It is not a ruling." } : {}),
        ...(r.steps?.length ? { steps: r.steps.map((f) => ({ text: words(f.text), card: brief(f.card), names: linked(f.text) })) } : {}),
        facts: r.facts.map((f) => ({ text: words(f.text), card: brief(f.card), names: linked(f.text) })),
        passages: r.found ? r.passages.map((p) => ({ ...(p.asks ? { question: p.asks } : {}), ...(p.heading ? { section: p.heading } : {}), text: words(p.sentences.join(" ")), card: brief(p.card), cites: p.cites })) : [],
        cards: r.cards.map(brief), ask_next: r.followups,
      };
    },
  },
  {
    name: "read_card", title: "Read a card in full",
    description: "Use this after ask_islam_museum to read a whole card: its recorded relations and all its text in order, with sources. Takes the card's id as the other tool returned it.",
    inputSchema: { type: "object", properties: { id: { type: "string", maxLength: 200, description: "A card's id (person/al-biruni, university/THE201/05-02)." } }, required: ["id"], additionalProperties: false },
    async run({ id }, engine) {
      if (typeof id !== "string" || !/^[a-z]+\/[A-Za-z0-9._\/-]{1,190}$/.test(id)) throw new Wrong("`id` must be a card's id, such as person/al-biruni.");
      const c = await engine.read(id); if (!c) throw new Wrong(`There is no card ${id}. Ask a question first and use an id it returns.`);
      return { card: { ...brief(c.card), ...(c.card.dates ? { dates: c.card.dates } : {}) }, relations: c.relations, passages: c.passages.map((p) => ({ ...(p.asks ? { question: p.asks } : {}), ...(p.heading ? { section: p.heading } : {}), text: words(p.text), cites: p.cites })), ...(c.more ? { message: "The card is longer than this; its page has the rest." } : {}) };
    },
  },
];
class Wrong extends Error {}
const listed = TOOLS.map(({ run, ...t }) => ({ ...t, annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }));

const error = (id, code, message, data) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message, ...(data ? { data } : {}) } });
const result = (id, r) => ({ jsonrpc: "2.0", id, result: r });
const PARSE = -32700, INVALID = -32600, NO_METHOD = -32601, PARAMS = -32602, MISMATCH = -32020, VERSION = -32022;

async function call(params, engine) {
  const tool = TOOLS.find((t) => t.name === params?.name), args = params?.arguments ?? {};
  if (!tool) return { bad: `Unknown tool: ${String(params?.name).slice(0, 80)}` };
  if (typeof args !== "object" || Array.isArray(args)) return { bad: "Tool arguments must be an object." };
  try { const data = await tool.run(args, engine); return { ok: { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data, isError: false } }; }
  catch (e) { return { ok: { content: [{ type: "text", text: e instanceof Wrong ? e.message : "The index could not be read just now. Try again in a moment." }], isError: true } }; }
}

/** The body as text, or null once it is longer than `max` bytes: what comes after that is never read into memory. */
async function bodyOf(request, max) {
  if (Number(request.headers.get("content-length")) > max) { await request.body?.cancel().catch(() => {}); return null; }
  const reader = request.body?.getReader(), parts = []; let size = 0;
  try { for (let r; reader && !(r = await reader.read()).done;) { if ((size += r.value.byteLength) > max) { await reader.cancel().catch(() => {}); return null; } parts.push(r.value); } } catch { return ""; }
  const all = new Uint8Array(size); let at = 0; for (const p of parts) { all.set(p, at); at += p.byteLength; } return new TextDecoder().decode(all);
}

/** Answers one MCP request: { status, body?, headers? }. */
export async function handle(request, engine) {
  if (request.method !== "POST") return { status: 405, headers: { allow: "POST, OPTIONS" }, body: error(null, INVALID, "This is an MCP server: it accepts POST only, keeps no session and opens no stream. See https://ask.islam.museum/#connect") };
  const text = await bodyOf(request, 20_000);
  if (text === null) return { status: 413, body: error(null, INVALID, "The request is too large.") };
  let msg; try { msg = JSON.parse(text); } catch { return { status: 400, body: error(null, PARSE, "The body is not JSON.") }; }
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return { status: 400, body: error(msg?.id, INVALID, "Send one JSON-RPC 2.0 request per POST.") };
  if (msg.id === undefined || msg.id === null) return { status: 202 }; // a notification asks for nothing back

  const { id, method, params = {} } = msg, header = request.headers.get("mcp-protocol-version"), asked = params?._meta?.["io.modelcontextprotocol/protocolVersion"], supported = [...MODERN, ...LEGACY];
  if (typeof asked === "string" || (header !== null && !LEGACY.includes(header))) {
    const bad = (code, m, data) => ({ status: 400, body: error(id, code, m, data) });
    const done = (r) => ({ status: 200, body: result(id, { resultType: "complete", ...r, _meta: { "io.modelcontextprotocol/serverInfo": SERVER } }) });
    if (typeof asked !== "string") return bad(PARAMS, 'Every request carries its protocol version in params._meta["io.modelcontextprotocol/protocolVersion"].');
    if (header !== asked) return bad(MISMATCH, `Header mismatch: MCP-Protocol-Version is '${header ?? ""}', the body says '${asked}'`);
    if (!MODERN.includes(asked)) return bad(VERSION, "Unsupported protocol version", { supported, requested: asked });
    if (request.headers.get("mcp-method") !== method) return bad(MISMATCH, "Header mismatch: Mcp-Method does not match the body's method");
    if (method === "server/discover") return done({ supportedVersions: supported, capabilities: { tools: { listChanged: false } }, instructions: INSTRUCTIONS, ttlMs: 3_600_000, cacheScope: "public" });
    if (method === "tools/list") return done({ tools: listed, ttlMs: 3_600_000, cacheScope: "public" });
    if (method === "tools/call") { if (request.headers.get("mcp-name") !== params?.name) return bad(MISMATCH, "Header mismatch: Mcp-Name does not match the tool's name"); const r = await call(params, engine); return r.bad ? bad(PARAMS, r.bad) : done(r.ok); }
    return { status: 404, body: error(id, NO_METHOD, `Method not found: ${method.slice(0, 80)}`) };
  }
  const ok = (r) => ({ status: 200, body: result(id, r) });
  if (method === "initialize") return ok({ protocolVersion: LEGACY.includes(params?.protocolVersion) ? params.protocolVersion : LEGACY[0], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS });
  if (method === "ping") return ok({});
  if (method === "tools/list") return ok({ tools: listed });
  if (method === "tools/call") { const r = await call(params, engine); return r.bad ? { status: 200, body: error(id, PARAMS, r.bad) } : ok(r.ok); }
  return { status: 200, body: error(id, NO_METHOD, `Method not found: ${method.slice(0, 80)}`) };
}
