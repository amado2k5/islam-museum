// The Living Archive workbench (site/src/pages/[lang]/graph/workbench/, site/public/shell/workbench.js): what the
// page promises, pinned. It is the one page of the museum that calls a service at runtime (docs/adr/0003), so the
// first thing held here is where that call can go and that nothing else rides along with it.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { p } from "./lib.js";
// @ts-expect-error a plain JavaScript module of the graph API Worker
import { RELATION_GROUPS } from "../workers/graph-api/src/params.js";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const script = readFileSync(p("site", "public", "shell", "workbench.js"), "utf8");
const page = readFileSync(p("site", "src", "pages", "[lang]", "graph", "workbench", "index.astro"), "utf8");
const presets: any[] = JSON.parse(readFileSync(p("site", "src", "data", "workbench-presets.json"), "utf8"));
const ui = Object.fromEntries(LANGS.map((l) => [l, parse(readFileSync(p("i18n", `${l}.yaml`), "utf8")).workbench as Record<string, string>]));

describe("the workbench calls the graph service and nothing else", () => {
  it("every request goes to the one address the page names, and that address is /v1/graph on the API host", () => {
    const calls = [...script.matchAll(/\bfetch\(\s*([^,)]+)/g)].map((m) => m[1].trim());
    expect(calls.length).toBeGreaterThanOrEqual(2);
    for (const c of calls) expect(c, `fetch(${c}`).toMatch(/^API \+ /);
    // the address comes from the page, and is refused unless it is a /v1/graph address
    expect(script).toContain('root.getAttribute("data-api")');
    expect(script).toMatch(/if \(!\/\^https\?:\\\/\\\/\[\^\/\]\+\\\/v1\\\/graph\$\/\.test\(API\)\) return;/);
    expect(page).toContain('const API = "https://api.islam.museum/v1/graph";');
    expect(page).toContain("data-api={API}");
    // a developer may point it at a local Worker, and only from a page served on the same machine
    expect(script).toMatch(/if \(\/\^\(localhost\|127\\\.0\\\.0\\\.1\|\\\[::1\\\]\)\$\/\.test\(location\.hostname\)\) \{/);
    expect(script).toMatch(/\^http:\\\/\\\/\(localhost\|127\\\.0\\\.0\\\.1\)\(:\\d\+\)\?\\\/v1\\\/graph\$/);
  });

  it("it sends no credentials or referrer, sets no cookie and stores nothing on the device", () => {
    for (const m of script.matchAll(/\bfetch\([^;]*;/g)) { expect(m[0]).toContain('credentials: "omit"'); expect(m[0]).toContain('referrerPolicy: "no-referrer"'); }
    for (const banned of ["XMLHttpRequest", "WebSocket", "EventSource", "sendBeacon", "localStorage", "sessionStorage", "document.cookie", "indexedDB", "importScripts", "eval("]) expect(script, banned).not.toContain(banned);
    // the only scripts it loads are the five vendored libraries, from this site
    const loads = [...script.matchAll(/"(\/vendor\/[^"]+)"/g)].map((m) => m[1]);
    expect(loads).toEqual(["/vendor/cytoscape-3.35.0.min.js", "/vendor/cytoscape-dagre-4.1.0.min.js", "/vendor/layout-base-2.0.1.js", "/vendor/cose-base-2.2.0.js", "/vendor/cytoscape-fcose-2.2.0.js"]);
    expect(script).not.toMatch(/src\s*=\s*["']https?:/);
  });

  it("the page reads without the script: the exhibits and their records are plain links, and the workbench starts hidden", () => {
    expect(page).toMatch(/<div class="wb ui" data-workbench data-api=\{API\} hidden data-pagefind-ignore>/);
    expect(page).toContain("data-pagefind-body");
    expect(page).toContain("<a href={href(lang, n.id)}>{labelOf(n, lang)}</a>");
    expect(page).toContain("data-wb-offline hidden");
    expect(script).toContain("if (offline) offline.hidden = false;");
    // it shows itself only after the service says it is well
    expect(script).toMatch(/fetch\(API \+ "\/health"[\s\S]{0,400}hc\.status !== "ok"[\s\S]{0,200}root\.hidden = false;/);
  });
});

describe("the vendored libraries are the ones that were reviewed", () => {
  // MIT-licensed, from the npm registry, copied unmodified on 3 December 2026 (docs/engineering/93-neo4j-graph-api.md).
  const PINNED: Record<string, string> = {
    "cytoscape-3.35.0.min.js": "71fa9ebec21a7ca2",
    "cytoscape-dagre-4.1.0.min.js": "001b3542c717f208",
    "layout-base-2.0.1.js": "ec15ab5df9af3f20",
    "cose-base-2.2.0.js": "7cae9509bd36235a",
    "cytoscape-fcose-2.2.0.js": "4b1cab218d74996a",
  };
  for (const [file, start] of Object.entries(PINNED)) {
    it(`${file} is byte for byte the published file`, () => {
      const sum = createHash("sha256").update(readFileSync(p("site", "public", "vendor", file))).digest("hex");
      expect(sum.startsWith(start), `${file}: sha256 ${sum}`).toBe(true);
    });
  }
});

describe("the curated exhibits", () => {
  it("there are five, each titled and introduced in all seven languages", () => {
    expect(presets.map((x) => x.id)).toEqual(["four-imams", "philosophy-baghdad-cordoba", "lexicographers", "muhaddithat", "andalus"]);
    for (const x of presets) for (const l of LANGS) { expect(x.title[l], `${x.id} title ${l}`).toBeTruthy(); expect(x.lede[l], `${x.id} lede ${l}`).toBeTruthy(); }
  });
  it("every record an exhibit names is a record of the museum", () => {
    for (const x of presets) for (const id of x.seeds) expect(existsSync(p("data", `${id}.yaml`)), `${x.id}: ${id}`).toBe(true);
  });
  it("every relation filter an exhibit uses is one the graph service knows", () => {
    for (const x of presets) for (const r of x.rels) expect(Object.keys(RELATION_GROUPS), `${x.id}: ${r}`).toContain(r);
    for (const r of [...page.matchAll(/const REL_GROUPS = \[([^\]]+)\]/g)][0][1].split(",").map((s) => s.trim().replace(/"/g, ""))) expect(Object.keys(RELATION_GROUPS)).toContain(r);
  });
  it("Arabic and Urdu titles carry no bare parenthetical in Arabic script", () => {
    for (const x of presets) for (const l of ["ar", "ur"]) for (const t of [x.title[l], x.lede[l]]) expect(t).not.toMatch(/(?<!⁦)\([^)]*[؀-ۿ][^)]*\)/);
  });
});

describe("the workbench's words", () => {
  it("are in all seven languages, key for key", () => {
    const keys = Object.keys(ui.ar);
    expect(keys.length).toBeGreaterThan(100);
    for (const l of LANGS) { expect(Object.keys(ui[l]), l).toEqual(keys); for (const k of keys) expect(typeof ui[l][k] === "string" && ui[l][k].trim().length > 0, `${l}.${k}`).toBe(true); }
  });
  it("keep their placeholders in every language", () => {
    for (const k of Object.keys(ui.en)) { const want = (ui.en[k].match(/\{[a-z]+\}/g) ?? []).sort(); for (const l of LANGS) expect((ui[l][k].match(/\{[a-z]+\}/g) ?? []).sort(), `${l}.${k}`).toEqual(want); }
  });
  it("cover every word the script and the page ask for", () => {
    const asked = new Set([...script.matchAll(/\bT\.([a-z_]+)/g)].map((m) => m[1]));
    for (const m of page.matchAll(/\bW\.([a-z_]+)/g)) asked.add(m[1]);
    for (const m of page.matchAll(/W\[`rel_\$\{r\}`\]/g)) void m;
    expect(asked.size).toBeGreaterThan(80);
    for (const k of asked) expect(ui.en, k).toHaveProperty(k);
    for (const r of Object.keys(RELATION_GROUPS).slice(0, 8)) expect(ui.en, `rel_${r}`).toHaveProperty(`rel_${r}`);
  });
  it("carry no honorific and no bare Arabic-script parenthetical", () => {
    for (const l of LANGS) for (const [k, v] of Object.entries(ui[l])) {
      expect(v, `${l}.${k}`).not.toMatch(/ﷺ|صلى الله عليه|عليه السلام|رضي الله عن|رحمه الله/);
      if (l === "ar" || l === "ur") expect(v, `${l}.${k}`).not.toMatch(/(?<!⁦)\([^)]*[؀-ۿ][^)]*\)/);
    }
  });
});
