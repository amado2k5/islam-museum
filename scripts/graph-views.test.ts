// The views of the graph (site/src/pages/[lang]/graph/views/, site/public/shell/graph-views.js): what the pages
// promise, pinned. Like the workbench they call a service at runtime (docs/adr/0003), so the first thing held here
// is where that call can go and that nothing else rides along with it.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { p } from "./lib.js";
import { API, DEFAULTS, LIBRARIES, SCRIPT_STRINGS, VIEWS, viewKey } from "../site/src/lib/graph-views";
// @ts-expect-error a plain JavaScript module of the graph API Worker
import { RELATION_GROUPS } from "../workers/graph-api/src/params.js";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const script = readFileSync(p("site", "public", "shell", "graph-views.js"), "utf8");
const page = readFileSync(p("site", "src", "pages", "[lang]", "graph", "views", "[view].astro"), "utf8");
const hub = readFileSync(p("site", "src", "pages", "[lang]", "graph", "views", "index.astro"), "utf8");
const worker = readFileSync(p("workers", "graph-api", "src", "index.js"), "utf8");
const ui = Object.fromEntries(LANGS.map((l) => [l, parse(readFileSync(p("i18n", `${l}.yaml`), "utf8")).views as Record<string, string>]));
const sha = (file: string) => createHash("sha256").update(readFileSync(p("site", "public", "vendor", file))).digest("hex");

describe("the views call the graph service and nothing else", () => {
  it("every request goes to the one address the page names, and that address is /v1/graph on the API host", () => {
    const calls = [...script.matchAll(/\bfetch\(\s*([^,)]+)/g)].map((m) => m[1].trim());
    expect(calls.length).toBeGreaterThanOrEqual(2);
    for (const c of calls) expect(c, `fetch(${c}`).toMatch(/^API \+ /);
    expect(script).toContain('root.getAttribute("data-api")');
    expect(script).toMatch(/if \(!\/\^https\?:\\\/\\\/\[\^\/\]\+\\\/v1\\\/graph\$\/\.test\(API\)\) return;/);
    expect(API).toBe("https://api.islam.museum/v1/graph");
    expect(page).toContain("data-api={API}");
    // a developer may point a view at a local Worker, and only from a page served on the same machine
    expect(script).toMatch(/if \(\/\^\(localhost\|127\\\.0\\\.0\\\.1\|\\\[::1\\\]\)\$\/\.test\(location\.hostname\)\) \{/);
    expect(script).toMatch(/\^http:\\\/\\\/\(localhost\|127\\\.0\\\.0\\\.1\)\(:\\d\+\)\?\\\/v1\\\/graph\$/);
  });

  it("it sends no credentials or referrer, sets no cookie and stores nothing on the device", () => {
    for (const m of script.matchAll(/\bfetch\([^;]*;/g)) { expect(m[0]).toContain('credentials: "omit"'); expect(m[0]).toContain('referrerPolicy: "no-referrer"'); }
    for (const banned of ["XMLHttpRequest", "WebSocket", "EventSource", "sendBeacon", "localStorage", "sessionStorage", "document.cookie", "indexedDB", "importScripts", "eval(", "new Function"]) expect(script, banned).not.toContain(banned);
  });

  it("the only scripts it loads are the vendored libraries, from this site, and each is the published file", () => {
    const loads = [...script.matchAll(/"(\/vendor\/[^"]+)"/g)].map((m) => m[1].slice("/vendor/".length)).sort();
    const listed = LIBRARIES.filter((l) => l.views.some((v) => v !== "workbench")).flatMap((l) => l.files).sort();
    expect(loads).toEqual(listed);
    expect(script).not.toMatch(/src\s*=\s*["']https?:/);
    // byte for byte the files of the npm packages named in site/src/lib/graph-views.ts (docs/engineering/93 section 13)
    expect(sha("3d-force-graph-1.80.3.min.js")).toBe("fd64043e151d161e2d88dcd6caeddabf55a314ee8b98f64f0db5d9d02596f634");
    expect(sha("d3-7.9.2.min.js")).toBe("912111098ea99503a6f4967361d2bbdc9dbf58cf9c678c8e27e5b02d1a07f0c1");
    expect(sha("sigma-4.0.6.min.js")).toBe("4c7a2b7e717393717ffac2dd8736e92d77aeafae39ac40a9c4a83c5f78d1d4d0");
    expect(sha("graphology-0.26.0.umd.min.js")).toBe("dc337efa23903f61e064c8e7e7f93a429e6855dccfc2458802b4ed30c621c087");
    for (const l of LIBRARIES) for (const f of l.files) expect(existsSync(p("site", "public", "vendor", f)), f).toBe(true);
    for (const l of LIBRARIES) expect(["MIT", "ISC", "BSD-3-Clause", "Apache-2.0"], `${l.name}: an open-source licence`).toContain(l.licence);
  });

  it("the one outside address in the script is a link the reader chooses to follow: Gephi Lite, in a new tab, with no referrer", () => {
    const outside = [...script.matchAll(/["'](https?:\/\/[^"'\s]+)/g)].map((m) => m[1]).filter((u) => !u.startsWith("http://www.w3.org/"));
    expect(outside).toEqual(["https://lite.gephi.org/?file="]);
    expect(script).toMatch(/g\.target = "_blank"; g\.rel = "noopener noreferrer";/);
  });
});

describe("each view has a page, a drawing and an endpoint of the graph service", () => {
  it("the script draws every view the pages are built for, and no other", () => {
    const drawn = /var VIEWS = \{([^}]+)\}/.exec(script)![1].split(",").map((s) => s.split(":")[0].trim().replace(/"/g, "")).sort();
    expect(drawn).toEqual(VIEWS.map((v) => v.id).sort());
    expect(page).toContain('[...VIEWS.map((v) => v.id), "tools"]');
  });

  it("every endpoint a view asks is one the Worker serves", () => {
    const served = [.../const PARAMS = \{([\s\S]*?)\n\};/.exec(worker)![1].matchAll(/^\s*"?([a-z-]+)"?: \[/gm)].map((m) => m[1]);
    for (const v of VIEWS) { expect(served, v.id).toContain(v.endpoint); expect(script, v.id).toContain(`api("${v.endpoint}"`); }
    expect(script).toContain('api("search"');
    // the file-style export the downloads and the Gephi Lite link use
    expect(worker).toContain("files\\/([A-Za-z0-9_-]{8,3000})\\.(graphml|jsonld|csv|bib)$");
    expect(script).toContain('API + "/files/" + answer.queryHash');
  });

  it("the default records exist, and the timeline opens on a scholar", () => {
    for (const id of Object.values(DEFAULTS)) expect(existsSync(p("data", `${id}.yaml`)), id).toBe(true);
    expect(DEFAULTS.scholar.startsWith("person/")).toBe(true);
  });

  it("the grid colours a relation by the family the graph service puts it in", () => {
    const fam = new Function(`return ${/var FAMILY = (\{[^}]+\});/.exec(script)![1]}`)() as Record<string, string>;
    for (const [type, group] of Object.entries(fam)) {
      if (type === "related_to") continue; // not in a group of the service; drawn with the mentions
      expect(RELATION_GROUPS[group], `${type} -> ${group}`).toBeDefined();
      expect(RELATION_GROUPS[group], `${type} -> ${group}`).toContain(type);
    }
  });

  it("a drawing a reader cannot step through has a text label, and every view has the same content as a table", () => {
    expect(page).toContain('role="img" aria-label={V.canvas_label}');
    expect(page).toContain("data-gv-table");
    expect(script).toContain("function drawTable(nodes, edges)");
    for (const v of VIEWS) expect(v.canvas, v.id).toBe(v.id === "3d" || v.id === "galaxy");
  });
});

describe("the views speak the museum's seven languages", () => {
  const keys = Object.keys(ui.en).sort();
  it("the same strings in every language file", () => {
    for (const l of LANGS) expect(Object.keys(ui[l] ?? {}).sort(), l).toEqual(keys);
  });

  it("every string the script and the pages read exists, and the script is handed only what it reads", () => {
    for (const k of SCRIPT_STRINGS) expect(ui.en[k], k).toBeTruthy();
    const read = [...new Set([...script.matchAll(/\bT\.([a-z_0-9]+)/g)].map((m) => m[1]))].sort();
    expect([...SCRIPT_STRINGS].sort()).toEqual(read);
    for (const m of (page + hub).matchAll(/\bV\.([a-z_0-9]+)/g)) expect(ui.en[m[1]], m[1]).toBeTruthy();
    for (const v of [...VIEWS.map((x) => x.id), "tools"]) for (const s of v === "tools" ? ["title", "lede"] : ["title", "lede", "what", "how"]) expect(ui.en[`${viewKey(v)}_${s}`], `${v} ${s}`).toBeTruthy();
  });

  it("placeholders survive translation, and no string is empty", () => {
    for (const l of LANGS) for (const k of keys) {
      expect(String(ui[l][k]).trim().length, `${l} ${k}`).toBeGreaterThan(0);
      expect((String(ui[l][k]).match(/\{[a-z]+\}/g) ?? []).sort(), `${l} ${k}`).toEqual((String(ui.en[k]).match(/\{[a-z]+\}/g) ?? []).sort());
    }
  });

  it("no honorific is typed, and an Arabic-script parenthetical is isolated", () => {
    for (const l of LANGS) for (const k of keys) {
      const v = String(ui[l][k]);
      expect(v, `${l} ${k}`).not.toMatch(/ﷺ|صلى الله عليه|عليه السلام|رضي الله عن|رحمه الله/);
      if (l === "ar" || l === "ur") for (const m of v.matchAll(/\(([^)]*)\)/g)) if (/[؀-ۿ]/.test(m[1])) expect(v.includes(`⁦(${m[1]})⁩`), `${l} ${k}: ${m[0]}`).toBe(true);
    }
  });

  it("the Arabic strings are written, not copied from English", () => {
    const same = keys.filter((k) => ui.ar[k] === ui.en[k]);
    expect(same).toEqual([]);
  });
});

describe("the views are reachable", () => {
  it("from the landing page, the Connections explorer and the workbench", () => {
    expect(readFileSync(p("site", "src", "components", "Landing.astro"), "utf8")).toContain("/graph/views/");
    expect(readFileSync(p("site", "src", "pages", "[lang]", "graph", "index.astro"), "utf8")).toContain("/graph/views/");
    expect(readFileSync(p("site", "src", "pages", "[lang]", "graph", "workbench", "index.astro"), "utf8")).toContain("/graph/views/");
  });
});
