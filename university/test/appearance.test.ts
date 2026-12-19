// Appearance on each kind of visit to this site.
//
// A reader who opens the site on its own gets the saved choice, and otherwise the device's light or dark:
// the first block holds that, for every saved value, as it was before the museum's link carried anything.
// A reader who follows the museum's link arrives with the museum's appearance in the fragment (`#theme=`):
// the first-paint script shows it and tidies the address, and `main.ts` saves it, both by one rule
// (`src/client/appearance.ts`). The script is run here as the page runs it, in a context that has only what
// a browser gives it.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { arriving, BROUGHT } from "../src/client/appearance";

const template = readFileSync(new URL("../tools/lib/pages.mjs", import.meta.url), "utf8");
const script = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('localStorage.getItem("oie-prefs")'))!;

interface Painted { theme?: string; look?: unknown; address: string; rewrites: string[]; writes: string[] }
/** Run the first-paint script for a reader with these saved preferences, at this address, on this device. */
function paint(prefs: Record<string, unknown> | null, address: string, deviceDark: boolean): Painted {
  const url = new URL(address, "https://university.islam.museum");
  const writes: string[] = [], rewrites: string[] = [];
  const values = new Map<string, string>(prefs ? [["oie-prefs", JSON.stringify(prefs)]] : []);
  const localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string) => { writes.push(key); },
    removeItem: (key: string) => { writes.push(key); },
  };
  const de = { dataset: {} as Record<string, string>, style: { setProperty: () => {} } };
  const location = { get hash() { return url.hash; }, get pathname() { return url.pathname; }, get search() { return url.search; } };
  const history = { state: null, replaceState: (_state: unknown, _title: string, to: string) => { rewrites.push(to); const next = new URL(to, url); url.pathname = next.pathname; url.search = next.search; url.hash = next.hash; } };
  const window: Record<string, unknown> = {};
  runInNewContext(script, { localStorage, document: { documentElement: de }, matchMedia: () => ({ matches: deviceDark }), location, history, window });
  return { theme: de.dataset.theme, look: window.__oieLook, address: url.pathname + url.search + url.hash, rewrites, writes };
}
/** What `main.ts` then shows, from the saved choice it ends with. */
const shown = (choice: string | undefined, deviceDark: boolean): string => (["light", "dark", "white", "sepia"].includes(choice || "") ? choice! : deviceDark ? "dark" : "light");

const SAVED: [string, Record<string, unknown> | null][] = [
  ["nothing saved", null], ["System", { theme: "system" }], ["Light", { theme: "light" }], ["Dark", { theme: "dark" }],
  ["White", { theme: "white" }], ["Sepia", { theme: "sepia" }], ["a value that is not a choice", { theme: "neon" }],
];

describe("a reader who opens the site on its own", () => {
  for (const [name, prefs] of SAVED) for (const deviceDark of [false, true]) {
    it(`${name}, ${deviceDark ? "dark" : "light"} device: the saved choice, else the device's; the address and storage are left alone`, () => {
      for (const address of ["/en/", "/ar/courses/ISL101/", "/en/about/#status", "/en/?q=1", "/en/?theme=dark", "/en/#theme", "/en/#theme=", "/en/#theme=sepia", "/en/#theme=neon", "/en/#themes=dark", "/en/#theme=dark&x=1", "/en/#Theme=dark", "/en/#x&theme=dark"]) {
        const p = paint(prefs, address, deviceDark);
        expect(p.theme, address).toBe(shown(prefs?.theme as string | undefined, deviceDark));
        expect(p.address, address).toBe(address);
        expect(p.rewrites, address).toEqual([]);
        expect(p.look, address).toBeUndefined();
        expect(p.writes, address).toEqual([]);
      }
    });
  }

  it("keeps a saved text size beside any appearance", () => {
    let size = "";
    const de = { dataset: {} as Record<string, string>, style: { setProperty: (_k: string, v: string) => { size = v; } } };
    runInNewContext(script, { localStorage: { getItem: () => JSON.stringify({ theme: "sepia", size: 21 }) }, document: { documentElement: de }, matchMedia: () => ({ matches: true }), location: { hash: "#theme=light", pathname: "/en/", search: "" }, history: { state: null, replaceState: () => {} }, window: {} });
    expect([de.dataset.theme, size]).toEqual(["sepia", "21px"]);
  });
});

describe("the rule for a reader who arrives from the museum", () => {
  const cases: [string | undefined, string, boolean, string | null][] = [
    // saved here, sent by the museum, device dark?, the choice it becomes (null: stays)
    [undefined, "light", true, "light"],   // the reported fault: museum Light, device dark, this site opened dark
    [undefined, "dark", false, "dark"],
    [undefined, "light", false, null],     // already light: nothing to do
    [undefined, "dark", true, null],
    [undefined, "system", false, null],
    [undefined, "system", true, null],
    ["system", "light", true, "light"],
    ["dark", "light", false, "light"],     // a Dark saved here earlier gives way to a light museum
    ["dark", "light", true, "light"],
    ["dark", "system", false, "system"],   // the museum follows a light device: so does this site again
    ["dark", "system", true, null],
    ["dark", "dark", false, null],
    ["light", "dark", false, "dark"],
    ["light", "system", true, "system"],
    ["light", "system", false, null],
    ["light", "light", true, null],
    ["sepia", "light", false, null],       // Sepia is this site's own light look: a light museum leaves it
    ["sepia", "light", true, null],
    ["sepia", "system", false, null],
    ["sepia", "system", true, "system"],
    ["sepia", "dark", false, "dark"],
    ["white", "light", false, null],
    ["white", "system", false, null],
    ["white", "dark", true, "dark"],
    ["white", "white", false, null],
    [undefined, "white", false, "white"],  // the museum's White is a surface this site has too: always taken
    ["light", "white", false, "white"],
    ["sepia", "white", false, "white"],
    ["dark", "white", true, "white"],
    ["neon", "light", true, "light"],      // a saved value that is not a choice counts as System
  ];
  it.each(cases)("saved %s, museum sends %s, device dark %s: becomes %s", (saved, sent, deviceDark, becomes) => {
    expect(arriving(saved, sent, deviceDark)).toBe(becomes);
  });

  it("takes only the museum's four choices", () => {
    expect(BROUGHT).toEqual(["system", "light", "dark", "white"]);
    for (const odd of [undefined, null, "", "sepia", "neon", "LIGHT", " light", 1, true, {}, ["light"]]) {
      expect(arriving("dark", odd, false), String(odd)).toBeNull();
      expect(arriving(undefined, odd, true), String(odd)).toBeNull();
    }
  });
});

describe("the first paint of a reader who arrives from the museum", () => {
  for (const [name, prefs] of SAVED) for (const sent of BROUGHT) for (const deviceDark of [false, true]) {
    it(`${name}, museum sends ${sent}, ${deviceDark ? "dark" : "light"} device: shows what will be saved, and tidies the address`, () => {
      for (const [address, tidy] of [[`/en/#theme=${sent}`, "/en/"], [`/ar/courses/ISL101/?from=museum#theme=${sent}`, "/ar/courses/ISL101/?from=museum"]]) {
        const p = paint(prefs, address, deviceDark);
        const saved = prefs?.theme as string | undefined;
        const becomes = arriving(saved, sent, deviceDark);
        expect(p.theme, address).toBe(shown(becomes ?? saved, deviceDark));
        expect(p.look, address).toBe(sent);
        expect(p.address, address).toBe(tidy);
        expect(p.rewrites, address).toEqual([tidy]);
        expect(p.writes, address).toEqual([]);
      }
    });
  }

  it("the reported fault: the museum in Light on a device set to dark no longer opens this site dark", () => {
    expect(paint(null, "/en/", true).theme).toBe("dark");               // on its own: the device's dark, as before
    expect(paint(null, "/en/#theme=light", true).theme).toBe("light");  // from the museum in Light
  });

  it("still paints where the address cannot be read or rewritten", () => {
    const de = { dataset: {} as Record<string, string>, style: { setProperty: () => {} } };
    runInNewContext(script, { localStorage: { getItem: () => JSON.stringify({ theme: "dark" }) }, document: { documentElement: de }, matchMedia: () => ({ matches: false }), location: { hash: "#theme=light", pathname: "/en/", search: "" }, history: { state: null, replaceState: () => { throw new Error("SecurityError"); } }, window: {} });
    expect(de.dataset.theme).toBe("light");
  });
});

describe("how the site applies it", () => {
  const main = readFileSync(new URL("../src/client/main.ts", import.meta.url), "utf8");
  it("saves the museum's appearance by the same rule, before the appearance is applied", () => {
    const save = main.indexOf("arriving(state.prefs.theme, (window as { __oieLook?: unknown }).__oieLook, scheme.matches)");
    expect(save).toBeGreaterThan(-1);
    expect(main).toMatch(/if \(brought\) \{ state\.prefs\.theme = brought; save\(true\); \}/);
    expect(main.indexOf("applyTheme();", save)).toBeGreaterThan(save);
  });
  it("keeps one inline script in the page shell, so the host's content policy lists one hash", () => {
    const shell = template.slice(template.indexOf("export function shell("), template.indexOf("export function courseCard("));
    expect([...shell.matchAll(/<script>/g)].length).toBe(1);
  });
});
