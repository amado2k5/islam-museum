// The two links from a record page to the Living Archive workbench (site/public/shell/entity.js): what they say,
// where they go, when they appear, and that writing them asks no service anything. The script is a plain file so that
// switching the links on was one upload and not a rewrite of every record page; this test is what keeps its words
// with the language files and its addresses with what the workbench reads.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { p } from "./lib.js";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const script = readFileSync(p("site", "public", "shell", "entity.js"), "utf8");
const layout = readFileSync(p("site", "src", "layouts", "EntityLayout.astro"), "utf8");
const base = readFileSync(p("site", "src", "layouts", "BaseLayout.astro"), "utf8");
const workbench = readFileSync(p("site", "public", "shell", "workbench.js"), "utf8");
const ui = Object.fromEntries(LANGS.map((l) => [l, parse(readFileSync(p("i18n", `${l}.yaml`), "utf8")).workbench as Record<string, string>]));

/** An element as far as the script uses one. */
interface El { tag: string; className: string; rel: string; href: string; style: Record<string, string>; attrs: Record<string, string>; children: (El | string)[]; textContent: string; parentNode?: El }
const el = (tag: string): El & { setAttribute(k: string, v: string): void; appendChild(c: El | string): void } => {
  const e: any = { tag, className: "", rel: "", href: "", style: {}, attrs: {}, children: [], textContent: "" };
  e.setAttribute = (k: string, v: string) => { e.attrs[k] = v; };
  e.appendChild = (c: El | string) => { e.children.push(c); };
  return e;
};
const text = (e: El): string => e.children.map((c) => (typeof c === "string" ? c : c.textContent || text(c))).join("");

/**
 * Runs the script on a page that has what is given: the record's id, the chip that opens the graph explorer, and an
 * opinions block whose panels do or do not carry a position's id and a person among their holders.
 */
function run(page: { lang: string; id?: string; graphChip?: boolean; opinions?: { ownPositions: boolean; namesPerson: boolean } }) {
  const row = el("p");
  const opinions = el("section") as any;
  const asked: string[] = [];
  opinions.querySelector = (sel: string) => {
    asked.push(sel);
    return page.opinions?.ownPositions && page.opinions.namesPerson ? el("a") : null;
  };
  const document = {
    documentElement: { lang: page.lang, scrollHeight: 0, clientHeight: 0, scrollTop: 0 },
    getElementById: () => null,
    createElement: (tag: string) => el(tag),
    createTextNode: (t: string) => t,
    querySelector: (sel: string) => {
      if (sel === ".reading-progress") return null;
      if (sel === "[data-tour-add]") return page.id === undefined ? null : { getAttribute: (k: string) => (k === "data-tour-add" ? page.id : null) };
      if (sel === 'a.chip[href*="/graph/?from="]') return page.graphChip ? { parentNode: row } : null;
      if (sel === "section.opinions") return page.opinions ? opinions : null;
      throw new Error(`the script asked the page for something this test does not know: ${sel}`);
    },
  };
  vm.runInNewContext(script, { document, addEventListener: () => {}, requestAnimationFrame: () => {}, MutationObserver: class { observe() {} } });
  const links = (host: El) => host.children.flatMap((c) => (typeof c === "string" ? [] : c.tag === "a" ? [c] : c.children.filter((x): x is El => typeof x !== "string" && x.tag === "a")));
  return { row, trace: links(row), viewpoints: links(opinions), opinions: opinions as El, asked };
}

describe("the workbench links on a record page", () => {
  it("say what the language files say, in all seven languages", () => {
    for (const lang of LANGS) {
      const { trace, viewpoints } = run({ lang, id: "concept/adalat-al-sahaba", graphChip: true, opinions: { ownPositions: true, namesPerson: true } });
      expect(trace, lang).toHaveLength(1);
      expect(viewpoints, lang).toHaveLength(1);
      expect(text(trace[0]), lang).toBe(`${ui[lang].trace_bar} →`);
      expect(text(viewpoints[0]), lang).toBe(`${ui[lang].viewpoints_network} →`);
      expect(ui[lang].trace_bar, lang).toBeTruthy();
      expect(ui[lang].viewpoints_network, lang).toBeTruthy();
    }
    // the table holds these seven languages and no other
    const table = script.slice(script.indexOf("var WORDS = {"), script.indexOf("};", script.indexOf("var WORDS = {")));
    expect([...table.matchAll(/^\s{4}([a-z]{2}): \[/gm)].map((m) => m[1])).toEqual(LANGS);
  });

  it("open the workbench of the page's own language on the page's own record, at addresses the workbench reads", () => {
    for (const lang of LANGS) {
      const { trace, viewpoints, row } = run({ lang, id: "person/al-shafii", graphChip: true, opinions: { ownPositions: true, namesPerson: true } });
      expect(trace[0].href).toBe(`/${lang}/graph/workbench/?mode=explore&root=person/al-shafii`);
      expect(viewpoints[0].href).toBe(`/${lang}/graph/workbench/?mode=viewpoints&topic=person/al-shafii`);
      for (const a of [trace[0], viewpoints[0]]) {
        expect(a.className).toBe("chip");
        expect(a.rel).toBe("nofollow"); // as the graph chip beside it: an address with a query is not for crawlers
        const arrow = a.children[1] as El;
        expect(arrow.className).toBe("flip"); // mirrored in a right-to-left page by the site's own rule
        expect(arrow.attrs["aria-hidden"]).toBe("true");
      }
      expect(row.style).toMatchObject({ display: "flex", flexWrap: "wrap", gap: "8px" });
    }
    // what the workbench makes of those addresses
    expect(workbench).toContain('S.mode = str("mode", /^(explore|trace|term|viewpoints)$/)');
    expect(workbench).toContain('S.root = str("root", ID)');
    expect(workbench).toContain('S.topic = str("topic", ID)');
    // and the workbench is where the links say it is
    expect(readFileSync(p("site", "src", "pages", "[lang]", "graph", "workbench", "index.astro"), "utf8")).toContain("data-workbench");
  });

  it("appear only where they have something to show", () => {
    const all = { lang: "en", id: "concept/ijma", graphChip: true, opinions: { ownPositions: true, namesPerson: true } };
    // a record with no relation has no graph chip, and so no trace chip beside it
    expect(run({ ...all, graphChip: false }).trace).toHaveLength(0);
    // no opinions, opinions stated only in a prose file (the graph does not hold those), or positions that name nobody
    expect(run({ ...all, opinions: undefined }).viewpoints).toHaveLength(0);
    expect(run({ ...all, opinions: { ownPositions: false, namesPerson: true } }).viewpoints).toHaveLength(0);
    expect(run({ ...all, opinions: { ownPositions: true, namesPerson: false } }).viewpoints).toHaveLength(0);
    // the question the script puts to the opinions block: a panel that carries a position's id, with a person in it
    expect(run(all).asked).toEqual(['.panel[id^="op-"] a.chip[href*="/person/"]']);
    // a language the table does not hold, a page with no record id, an id that is not class/slug: nothing is written
    for (const page of [{ ...all, lang: "de" }, { ...all, id: undefined }, { ...all, id: "" }, { ...all, id: "Person/X" }, { ...all, id: "person/a b" }, { ...all, id: "person/x?y=1" }]) {
      const out = run(page);
      expect(out.trace).toHaveLength(0);
      expect(out.viewpoints).toHaveLength(0);
      expect(out.row.style).toEqual({});
    }
  });

  it("the layout still gives the script what it reads", () => {
    expect(base).toContain("<html lang={lang}");
    expect(layout).toContain("data-tour-add={n.id}");
    expect(layout).toContain("href={`/${lang}/graph/?from=${n.id}`}");
    expect(layout).toContain('class="sec opinions"');
    expect(layout.match(/class="panel" id=\{p\.id \? `op-\$\{p\.id\}` : undefined\}/g)).toHaveLength(2);
    // a prose file's positions carry no id (the graph does not hold them); the record's own carry theirs
    expect(layout).toMatch(/label: p\.tradition, id: ""/);
    expect(layout).toContain('<script is:inline src="/shell/entity.js" defer></script>');
  });

  it("writing the links asks no service anything and keeps nothing on the device", () => {
    for (const banned of ["fetch(", "XMLHttpRequest", "WebSocket", "EventSource", "sendBeacon", "localStorage", "sessionStorage", "document.cookie", "indexedDB", "importScripts", "import(", "eval(", "innerHTML", "document.write"]) expect(script, banned).not.toContain(banned);
    // no address of another host anywhere in the file: both links stay on this site
    expect(script).not.toMatch(/https?:\/\//);
    expect(script).not.toMatch(/["'`]\/\//);
    // one upload: the layout loads the plain file and holds neither phrase itself
    for (const lang of LANGS) { expect(layout).not.toContain(ui[lang].trace_bar); expect(layout).not.toContain(ui[lang].viewpoints_network); }
    expect(layout).not.toContain("trace_bar");
    expect(layout).not.toContain("viewpoints_network");
  });
});
