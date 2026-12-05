// Where the graph query service is described for programs: site/public/openapi/v1.json (copied to
// /api/v1/openapi.json by the API export) and llms.txt. Both are written by hand, and the Worker
// (workers/graph-api) is what answers, so this test reads the Worker's own code and holds the two descriptions to it:
// the endpoints, the parameters each one reads, their ranges, defaults and closed lists, the formats and the MCP tools.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { p } from "./lib.js";
import { API } from "../site/src/lib/graph-views";
// @ts-expect-error a plain JavaScript module of the graph API Worker
import { LANGS } from "../workers/graph-api/src/params.js";
// @ts-expect-error a plain JavaScript module of the graph API Worker
import { FORMATS } from "../workers/graph-api/src/export.js";
// @ts-expect-error a plain JavaScript module of the graph API Worker
import { LEGACY, MODERN, TOOLS } from "../workers/graph-api/src/mcp.js";

const openapi = JSON.parse(readFileSync(p("site", "public", "openapi", "v1.json"), "utf8"));
const llms = readFileSync(p("site", "src", "pages", "llms.txt.ts"), "utf8");
const index = readFileSync(p("workers", "graph-api", "src", "index.js"), "utf8");
const handlers = readFileSync(p("workers", "graph-api", "src", "handlers.js"), "utf8");
const wrangler = readFileSync(p("workers", "graph-api", "wrangler.production.toml"), "utf8");

const TAG = "graph-service";
const STATIC = "https://api.islam.museum/api/v1";

/** The parameters each endpoint reads, from the Worker's own table. */
const block = index.slice(index.indexOf("const PARAMS = {"), index.indexOf("};", index.indexOf("const PARAMS = {")));
const PARAMS: Record<string, string[]> = Object.fromEntries([...block.matchAll(/^\s*"?([a-z-]+)"?: \[([^\]]*)\]/gm)].map((m) => [m[1], [...m[2].matchAll(/"(\w+)"/g)].map((x) => x[1])]));
/** The function that answers each endpoint, and its text. */
const HANDLER: Record<string, string> = { neighborhood: "neighborhood", path: "path", "lexicon-bridge": "lexiconBridge", viewpoints: "viewpoints", search: "search", lineage: "lineage", backbone: "backbone", shape: "shape", export: "exportData" };
const bodyOf = (fn: string) => {
  const start = handlers.search(new RegExp(`\\nexport async function ${fn}\\(`));
  expect(start, fn).toBeGreaterThan(-1);
  const rest = handlers.slice(start + 1), end = rest.slice(1).search(/\nexport /);
  return end < 0 ? rest : rest.slice(0, end + 1);
};

const graphPaths: Record<string, any> = Object.fromEntries(Object.entries<any>(openapi.paths).filter(([, v]) => v.servers));
const resolve = (x: any) => (x.$ref ? x.$ref.slice(2).split("/").reduce((node: any, key: string) => node[key], openapi) : x);
const paramsOf = (path: string): any[] => (graphPaths[path].get.parameters ?? []).map(resolve);

describe("the OpenAPI file describes the graph service as the Worker answers", () => {
  it("has one path for each endpoint, each naming the service's own address", () => {
    const routes = [...index.slice(index.indexOf("const ROUTES = {"), index.indexOf("};", index.indexOf("const ROUTES = {"))).matchAll(/(?:^|[\s,{])"?([a-z-]+)"?: H\./g)].map((m) => m[1]);
    expect(routes.sort()).toEqual(Object.keys(PARAMS).filter((k) => k !== "export").sort());
    const want = ["/", "/health", "/mcp", "/export", "/files/{queryHash}.{ext}", ...routes.map((r) => `/${r}`)].sort();
    expect(Object.keys(graphPaths).sort()).toEqual(want);
    for (const [path, item] of Object.entries(graphPaths)) {
      expect(item.servers, path).toHaveLength(1);
      expect(item.servers[0].url, path).toBe(API);
      const op = path === "/mcp" ? item.post : item.get;
      expect(op, path).toBeTruthy();
      expect(op.tags, path).toEqual([TAG]);
      expect(op.summary, path).toBeTruthy();
      expect(op.description, path).toBeTruthy();
    }
    expect(API).toBe("https://api.islam.museum/v1/graph");
    expect(index).toContain('const BASE = "/v1/graph";');
    expect(openapi.tags.map((t: any) => t.name)).toEqual([TAG]);
  });

  it("leaves the static API as it was: its own address, and no path of it sent to the service", () => {
    expect(openapi.servers).toEqual([{ url: STATIC, description: "Production (Cloudflare R2)" }]);
    const statics = Object.entries<any>(openapi.paths).filter(([, v]) => !v.servers);
    expect(statics.length).toBeGreaterThanOrEqual(107);
    for (const [path, item] of statics) for (const op of Object.values<any>(item)) if (op?.tags) expect(op.tags, path).not.toContain(TAG);
    // the description no longer says of the whole file what is true only of the static part
    expect(openapi.info.description).toContain("for these there is no runtime server");
    expect(openapi.info.description).toContain(API);
    expect(openapi.info.description).toContain("no AI model");
  });

  it("names, for each endpoint, exactly the parameters the Worker reads", () => {
    for (const [name, reads] of Object.entries(PARAMS)) {
      expect(paramsOf(`/${name}`).map((x) => x.name).sort(), name).toEqual([...reads].sort());
      for (const x of paramsOf(`/${name}`)) { expect(x.in, `${name} ${x.name}`).toBe("query"); expect(x.description, `${name} ${x.name}`).toBeTruthy(); }
    }
    // the file address carries the token and the format in its path; it still reads `part` and `lang`
    expect(index).toContain("const FILE = /^files\\/([A-Za-z0-9_-]{8,3000})\\.(graphml|jsonld|csv|bib)$/;");
    const file = paramsOf("/files/{queryHash}.{ext}");
    expect(file.filter((x) => x.in === "path").map((x) => x.name)).toEqual(["queryHash", "ext"]);
    expect(file.find((x) => x.name === "queryHash").schema.pattern).toBe("^[A-Za-z0-9_-]{8,3000}$");
    expect(file.find((x) => x.name === "ext").schema.enum).toEqual(["graphml", "jsonld", "csv", "bib"]);
    expect(file.filter((x) => x.in === "query").map((x) => x.name).sort()).toEqual(["lang", "part"]);
  });

  it("gives each whole number the range and the default the Worker checks", () => {
    let seen = 0;
    for (const [name, fn] of Object.entries(HANDLER)) {
      for (const m of bodyOf(fn).matchAll(/P\.int\(input\.\w+(?: \?\? input\.\w+)?, "(\w+)", (\d+), (\d+), (null|\d+)\)/g)) {
        const [, param, lo, hi, fallback] = m;
        const schema = paramsOf(`/${name}`).find((x) => x.name === param)?.schema;
        expect(schema, `${name} ${param}`).toBeTruthy();
        expect(schema.type, `${name} ${param}`).toBe("integer");
        expect([schema.minimum, schema.maximum], `${name} ${param}`).toEqual([Number(lo), Number(hi)]);
        expect(schema.default, `${name} ${param}`).toBe(fallback === "null" ? undefined : Number(fallback));
        seen += 1;
      }
    }
    expect(seen).toBe(11); // neighborhood 4, path 1, lexicon-bridge 2, search 1, lineage 2, backbone 1
    // every whole number the file describes was met above: none is described that the Worker does not check
    const described = Object.keys(PARAMS).flatMap((name) => paramsOf(`/${name}`).filter((x) => x.schema?.type === "integer").map((x) => `${name} ${x.name}`));
    expect(described).toHaveLength(seen);
  });

  it("gives each closed list the values and the default the Worker checks", () => {
    const lists = [...(handlers + index).matchAll(/oneOf\(input\.(\w+), "(\w+)", (\[[^\]]*\]|Object\.keys\(FORMATS\)), "([\w-]+)"\)/g)].map((m) => ({ param: m[2], values: m[3].startsWith("[") ? JSON.parse(m[3]) : Object.keys(FORMATS), fallback: m[4] }));
    expect(lists.map((l) => l.param).sort()).toEqual(["detail", "direction", "format", "mode", "part"]);
    for (const l of lists) {
      const found = Object.keys(graphPaths).filter((path) => path !== "/mcp" && path !== "/" && path !== "/health").flatMap((path) => paramsOf(path).filter((x) => x.name === l.param && x.in === "query").map((x) => ({ path, schema: x.schema })));
      expect(found.length, l.param).toBeGreaterThan(0);
      for (const f of found) { expect(f.schema.enum, `${f.path} ${l.param}`).toEqual(l.values); expect(f.schema.default, `${f.path} ${l.param}`).toBe(l.fallback); }
    }
    // true-or-false parameters, false when absent
    const bools = [...handlers.matchAll(/P\.bool\(input\.(\w+), "(\w+)", false\)/g)].map((m) => m[2]).sort();
    expect(bools).toEqual(["excludeUnverified", "includeMentions", "includeUndated"]);
    for (const path of Object.keys(PARAMS).map((k) => `/${k}`)) for (const x of paramsOf(path)) if (x.schema?.type === "boolean") { expect(bools, `${path} ${x.name}`).toContain(x.name); expect(x.schema.default).toBe(false); }
    // the languages, and Arabic when none is asked for
    const lang = openapi.components.parameters.graphLang;
    expect(lang.schema.enum).toEqual(LANGS);
    expect(lang.schema.default).toBe("ar");
    expect(readFileSync(p("workers", "graph-api", "src", "params.js"), "utf8")).toContain('const v = String(value ?? "ar").trim().toLowerCase();');
    // an export of at most 200 records
    expect(bodyOf("exportData")).toContain('P.list(input.slugs, "slugs", 200)');
    expect(paramsOf("/export").find((x) => x.name === "slugs").schema.maxItems).toBe(200);
  });

  it("names the formats, the errors and the limit as they are", () => {
    const types = Object.values<any>(FORMATS).map((f) => f.type.split(";")[0]).sort();
    for (const path of ["/export", "/files/{queryHash}.{ext}"]) expect(Object.keys(graphPaths[path].get.responses["200"].content).sort(), path).toEqual(types);
    expect(Object.values<any>(FORMATS).map((f) => f.ext).sort()).toEqual(["bib", "csv", "graphml", "jsonld"]);
    // every error answer is the one shape, and the two that say when to come back say what the Worker says
    const responses = openapi.components.responses;
    for (const r of Object.values<any>(responses)) expect(r.content["application/json"].schema.$ref).toBe("#/components/schemas/GraphError");
    expect(index).toContain('"retry-after": "60"');
    expect(responses.GraphTooManyRequests.headers["retry-after"].description).toContain("60");
    expect(index).toContain('"retry-after": "120"');
    expect(responses.GraphUnavailable.headers["retry-after"].description).toContain("120");
    expect(wrangler).toMatch(/\[\[ratelimits\]\][\s\S]*?simple = \{ limit = 60, period = 60 \}/);
    expect(responses.GraphTooManyRequests.description).toContain("60 requests in a minute");
    // an answer served from the cache is returned before the limit is counted
    expect(index.indexOf('res.headers.set("x-graph-cache", "hit"); return finish(res);')).toBeGreaterThan(-1);
    expect(index.indexOf('res.headers.set("x-graph-cache", "hit"); return finish(res);')).toBeLessThan(index.indexOf("if (await limited(request, env)) return tooMany(env);"));
    // every reference in the file leads somewhere
    const refs: string[] = [];
    const walk = (x: any) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) { if (k === "$ref") refs.push(v as string); else walk(v); } };
    walk(openapi);
    expect(refs.length).toBeGreaterThan(40);
    for (const ref of refs) expect(resolve({ $ref: ref }), ref).toBeTruthy();
  });

  it("describes the MCP endpoint with the tools and protocol versions the server has", () => {
    const mcp = graphPaths["/mcp"].post;
    expect(TOOLS).toHaveLength(6);
    for (const tool of TOOLS) expect(mcp.description, tool.name).toContain(tool.name);
    for (const version of [...MODERN, ...LEGACY]) expect(mcp.description, version).toContain(version);
    expect(Object.keys(mcp.responses).sort()).toEqual(["200", "202", "400", "429"]);
  });

  it("gives every operation of the file a name of its own", () => {
    const ids = Object.values<any>(openapi.paths).flatMap((item) => Object.values<any>(item).filter((op) => op?.operationId).map((op) => op.operationId));
    expect(new Set(ids).size).toBe(ids.length);
    expect(openapi.paths["/ghayb.json"].get.operationId).toBe("getGhayb");
    expect(openapi.paths["/qudsi.json"].get.operationId).toBe("getQudsi");
  });
});

describe("llms.txt lists the graph service", () => {
  it("names the service's address from the one place the site keeps it, and every endpoint under it", () => {
    expect(llms).toContain('import { API as GRAPH } from "../lib/graph-views";');
    expect(llms).toContain('"## Graph query service"');
    for (const name of ["health", "mcp", ...Object.keys(PARAMS)]) expect(llms, name).toMatch(new RegExp(`\\$\\{GRAPH\\}/${name}[?)\` ]`));
    expect(llms).toContain("(${GRAPH}/)");
    for (const tool of TOOLS) expect(llms, tool.name).toContain(tool.name);
    expect(llms).toContain("(${SITE}/openapi/v1.json)");
  });

  it("says what the service is and is not, in the terms the service itself keeps", () => {
    const section = llms.slice(llms.indexOf('"## Graph query service"'), llms.indexOf('"## Entries"'));
    for (const said of ["read-only", "no AI model", "graph.commit", "can be older than the static files", "60 requests a minute", "CC0 1.0", "default ar"]) expect(section, said).toContain(said);
    for (const lang of LANGS) expect(section, lang).toMatch(new RegExp(`\\b${lang}\\b`));
    // every example address asks for a record or a parameter the endpoint reads
    for (const m of section.matchAll(/\$\{GRAPH\}\/([a-z-]+)\?([^)]+)\)/g)) {
      const [, name, query] = m;
      for (const pair of query.split("&")) expect(PARAMS[name], `${name}?${pair}`).toContain(pair.split("=")[0]);
    }
    // nothing in it that a load of the graph would make untrue: no count of records or relations
    expect(section).not.toMatch(/\d{2},\d{3}/);
  });
});
