// The homepage scrolling intros (docs/engineering/museum-intro.md): every scene has its script and its words in all
// seven languages, the first-paint script knows every scene and never plays the same one twice running, the words
// stay in step with the homepage, and nothing here calls the network or keeps more than one small note in the browser.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ALL_LANGS, NUM_LOCALE, ui } from "../site/src/lib/i18n";
import { INTRO_IDS, INTRO_CSS, introData, introHead, introReplayLabel, ledeRest, sceneLines, scenesFromGlob, type SceneFile } from "../site/src/lib/museum-intro";
import { ARABIC_PAREN_UNISOLATED } from "./validate.js";

const ROOT = join(__dirname, "..");
const SHELL = join(ROOT, "site/public/shell/intro");
const DATA = join(ROOT, "site/src/data/intro");
const read = (p: string): string => readFileSync(join(ROOT, p), "utf8");
const copy = JSON.parse(read("site/src/data/museum-intro.json")) as Record<string, Record<string, unknown>>;
const headRaw = read("site/src/lib/museum-intro-head.js");
const extra: Record<string, SceneFile> = scenesFromGlob(
  Object.fromEntries((existsSync(DATA) ? readdirSync(DATA) : []).filter((f) => f.endsWith(".json")).map((f) => [`../data/intro/${f}`, JSON.parse(readFileSync(join(DATA, f), "utf8"))])),
);
const extraIds = Object.keys(extra).sort();
const ALL = [...INTRO_IDS, ...extraIds];
const sceneFiles = readdirSync(SHELL).filter((f) => f.endsWith(".js") && f !== "core.js").map((f) => f.slice(0, -3)).sort();
const head = introHead(headRaw, extra);

// Runs the first-paint script against a pretend browser and reports which intro it chose (or none).
function arrive(store: Record<string, string>, o: { path?: string; search?: string; hash?: string; referrer?: string; kind?: string; lang?: string; webdriver?: boolean; ua?: string; reduce?: boolean; attrs?: Record<string, string>; w?: number; h?: number; random?: () => number } = {}) {
  const attrs: Record<string, string> = {}, props: Record<string, string> = {}, added: string[] = [];
  const root = { dataset: { ...(o.attrs ?? {}) }, setAttribute: (k: string, v: string) => { attrs[k] = v; }, removeAttribute: (k: string) => { delete attrs[k]; }, style: { setProperty: (k: string, v: unknown) => { props[k] = String(v); }, removeProperty: (k: string) => { delete props[k]; } } };
  const document = { documentElement: root, referrer: o.referrer ?? "", createElement: () => ({}) as Record<string, unknown>, head: { appendChild: (n: Record<string, string>) => { added.push(n.href ?? n.src); } } };
  const localStorage = { getItem: (k: string) => (k in store ? store[k] : null), setItem: (k: string, v: string) => { store[k] = String(v); } };
  const window: Record<string, unknown> = { innerWidth: o.w ?? 1280, innerHeight: o.h ?? 800, localStorage, sessionStorage: { getItem: () => null, setItem: () => { throw new Error("the intro keeps nothing in session storage"); } } };
  const location = { search: o.search ?? "", pathname: o.path ?? "/en/", hash: o.hash ?? "", origin: "https://islam.museum" };
  const navigator = { userAgent: o.ua ?? "Mozilla/5.0 (Macintosh) Chrome/140 Safari/537", language: o.lang ?? "en-GB", languages: [o.lang ?? "en-GB"], webdriver: !!o.webdriver };
  const performance = { getEntriesByType: () => [{ type: o.kind ?? "navigate" }] };
  const history = { scrollRestoration: "auto" };
  const matchMedia = (q: string) => ({ matches: !!o.reduce && q.includes("reduced-motion") });
  const math = Object.create(Math); if (o.random) math.random = o.random;
  new Function("window", "document", "location", "navigator", "performance", "history", "matchMedia", "setTimeout", "Math", head)(window, document, location, navigator, performance, history, matchMedia, () => 0, math);
  return { id: attrs["data-intro"] ?? null, pages: props["--intro-pages"] ?? null, added, history };
}

describe("the intro scenes", () => {
  it("has thirty scenes, each with a script, and no script without a scene", () => {
    expect(ALL.length).toBe(30);
    expect(new Set(ALL).size).toBe(ALL.length);
    expect(sceneFiles).toEqual([...ALL].sort());
    for (const id of ALL) expect(id, "a scene id is lowercase letters").toMatch(/^[a-z]+$/);
  });

  it.each(sceneFiles)("%s registers itself under its own name and draws no text of its own", (id) => {
    const src = readFileSync(join(SHELL, `${id}.js`), "utf8");
    expect(src).toContain(`MI.register("${id}"`);
    expect(src, "no Arabic-script characters typed into a drawing").not.toMatch(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/);
    for (const m of src.matchAll(/\bid="(mi-[a-z0-9-]+)|url\(#(mi-[a-z0-9-]+)/g)) expect(m[1] ?? m[2], "ids inside a scene carry its name").toMatch(new RegExp(`^mi-${id}-`));
  });

  it.each([...sceneFiles, "core"])("%s.js keeps to itself: no network, no storage, no running timer", (id) => {
    const src = readFileSync(join(SHELL, `${id}.js`), "utf8").replace(/http:\/\/www\.w3\.org\/[0-9a-zA-Z/]+/g, "");
    expect(src).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\bimport\s*\(|https?:\/\/|localStorage|sessionStorage|document\.cookie|indexedDB|setInterval/);
  });
});

describe("the words", () => {
  it("carries the shared lines in all seven languages, with the same keys and list lengths", () => {
    expect(Object.keys(copy).sort()).toEqual([...ALL_LANGS].sort());
    const shape = (o: Record<string, unknown>) => Object.keys(o).sort().map((k) => (Array.isArray(o[k]) ? `${k}[${(o[k] as unknown[]).length}]` : k));
    for (const lang of ALL_LANGS) {
      expect(shape(copy[lang]), lang).toEqual(shape(copy.en));
      for (const [k, v] of Object.entries(copy[lang])) for (const s of Array.isArray(v) ? v : [v]) expect(typeof s === "string" && s.trim().length > 0, `${lang}.${k}`).toBe(true);
    }
  });

  it.each(extraIds)("%s has its lines in all seven languages, and every reference resolves", (id) => {
    const f = extra[id];
    expect(INTRO_IDS as readonly string[], "a scene file never reuses a built-in name").not.toContain(id);
    if (f.pages !== undefined) expect([4, 5, 6, 7]).toContain(f.pages);
    expect(Object.keys(f.caps).sort()).toEqual([...ALL_LANGS].sort());
    for (const lang of ALL_LANGS) {
      expect(f.caps[lang].length, `${id} ${lang} line count`).toBe(f.caps.en.length);
      expect(f.caps[lang].length).toBeGreaterThanOrEqual(3);
      f.caps[lang].forEach((l, i) => {
        expect(l.length, `${id} ${lang} line ${i} is [small, title, body]`).toBe(3);
        l.forEach((s, j) => expect(/^[@$]/.test(s) ? /^[@$]/.test(f.caps.en[i][j]) : true, `${id} ${lang} line ${i}: a reference in one language is a reference in all`).toBe(true));
      });
      const lines = sceneLines(f, lang, ui(lang), copy[lang]);
      lines.forEach((l, i) => {
        expect(l[1].length, `${id} ${lang} line ${i} has a title`).toBeGreaterThan(0);
        f.caps[lang][i].forEach((s, j) => { if (/^[@$]/.test(s)) expect(l[j].length, `${id} ${lang} ${s} resolves`).toBeGreaterThan(0); });
        expect(l[1].length, `${id} ${lang} line ${i} is a short title`).toBeLessThanOrEqual(70);
      });
    }
  });

  it.each(ALL_LANGS)("gives every scene its captions in %s, as many as the scene asks for", (lang) => {
    const d = introData(lang, ui(lang), NUM_LOCALE[lang], extra);
    expect(d.dir).toBe(lang === "ar" || lang === "ur" ? "rtl" : "ltr");
    expect(Object.keys(d.t).sort()).toEqual([...ALL].sort());
    for (const s of [d.ui.label, d.ui.skip, d.ui.scroll, d.name, introReplayLabel(lang)]) expect(s.length).toBeGreaterThan(0);
    expect(d.wings.length).toBe(9);
    for (const id of ALL) {
      const lines = d.t[id], src = readFileSync(join(SHELL, `${id}.js`), "utf8");
      const asked = Math.max(0, ...[...src.matchAll(/\{\s*i:\s*(\d+)\s*,\s*from:/g)].map((m) => +m[1]));
      expect(lines.length, `${id} ${lang}: the scene names caption ${asked}`).toBeGreaterThan(asked);
      for (const l of lines) expect(l[0].length + l[1].length, `${id} ${lang}: a caption has a small line or a title`).toBeGreaterThan(0);
    }
  });

  it("keeps the lede fragments word for word with the homepage lede", () => {
    for (const lang of ALL_LANGS) {
      const lede = String(ui(lang).landing.lede).replace(/\s+/g, " ").trim(), parts = copy[lang].lede as string[];
      expect(lede.startsWith(parts.join(" ")), lang).toBe(true);
      expect(ledeRest(lede).length, `${lang} second sentence`).toBeGreaterThan(10);
      expect(lede.endsWith(ledeRest(lede))).toBe(true);
    }
  });

  it("wraps no bare parenthesis in Arabic or Urdu and types no honorific sign", () => {
    const all = (lang: string): string[] => [JSON.stringify(copy[lang]), ...extraIds.map((id) => JSON.stringify(extra[id].caps[lang]))];
    for (const lang of ["ar", "ur"]) for (const s of all(lang)) expect(ARABIC_PAREN_UNISOLATED.test(s), lang).toBe(false);
    for (const lang of ALL_LANGS) for (const s of all(lang)) expect(s).not.toMatch(/[\uFD40-\uFD4F\uFDF0-\uFDFF]|\(PBUH\)|\(SAW\)|\(RA\)/);
  });
});

describe("the first-paint script", () => {
  it("lists every scene, and the long ones", () => {
    const ids = /var IDS = "([^"]+)"/.exec(head)![1].split(" ");
    expect(ids).toEqual(ALL);
    expect(head).not.toMatch(/\/\*\+(ids|long)\*\//);
    for (const id of extraIds) if ((extra[id].pages ?? 5) !== 5) expect(head).toContain(`, ${id}: ${extra[id].pages}`);
    expect(arrive({}, { search: "?intro=road" })).toMatchObject({ id: "road", pages: "6" });
  });

  it("plays on every fresh arrival and refresh, and never the same scene twice running", () => {
    const store: Record<string, string> = {}, seen: string[] = [];
    for (let i = 0; i < ALL.length * 4; i++) seen.push(arrive(store, { kind: i % 3 ? "navigate" : "reload" }).id!);
    for (let i = 1; i < seen.length; i++) expect(seen[i], `arrival ${i}`).not.toBe(seen[i - 1]);
    expect(new Set(seen.slice(0, ALL.length)).size, "the first round shows every scene once").toBe(ALL.length);
    expect(new Set(seen.slice(ALL.length, ALL.length * 2)).size).toBe(ALL.length);
    expect(Object.keys(store), "one note in the browser and nothing else").toEqual(["museum:intro"]);
    // A new round that would open with the scene just shown starts with another one.
    const forced: Record<string, string> = { "museum:intro": `${ALL[0]}|` };
    expect(arrive(forced, { random: () => 0.999999 }).id).not.toBe(ALL[0]);
  });

  it("loads only the stage and the chosen scene, from this site", () => {
    const r = arrive({}, { search: "?intro=sands" });
    expect(r.added).toEqual(["/shell/intro/intro.css?v=1", "/shell/intro/core.js?v=1", "/shell/intro/sands.js?v=1"]);
    expect(r.history.scrollRestoration).toBe("manual");
  });

  it("stays out of the way of readers who are already inside, or asked for less", () => {
    expect(arrive({}, { referrer: "https://islam.museum/en/person/ibn-sina/" }).id, "coming home from a museum page").toBeNull();
    expect(arrive({}, { referrer: "https://islam.museum/en/person/ibn-sina/", kind: "reload" }).id, "a refresh still plays").not.toBeNull();
    expect(arrive({}, { referrer: "https://example.org/" }).id, "an outside link plays").not.toBeNull();
    expect(arrive({}, { kind: "back_forward" }).id).toBeNull();
    expect(arrive({}, { hash: "#wings" }).id).toBeNull();
    expect(arrive({}, { reduce: true }).id).toBeNull();
    expect(arrive({}, { webdriver: true }).id).toBeNull();
    expect(arrive({}, { ua: "Mozilla/5.0 (compatible; Googlebot/2.1)" }).id).toBeNull();
    expect(arrive({}, { w: 280 }).id).toBeNull();
    for (const k of ["effects", "motion", "contrast", "view"]) expect(arrive({}, { attrs: { [k]: { effects: "reduced", motion: "reduce", contrast: "high", view: "tv" }[k]! } }).id, k).toBeNull();
    expect(arrive({}, { search: "?intro=0" }).id).toBeNull();
    expect(arrive({}, { search: "?intro=play", referrer: "https://islam.museum/en/about/" }).id, "the replay link plays").not.toBeNull();
  });

  it("waits at the bare address for the visitor's own language", () => {
    expect(arrive({}, { path: "/", lang: "tr-TR" }).id, "shell.js sends this visitor to /tr/ first").toBeNull();
    expect(arrive({ lang: "fr" }, { path: "/", lang: "ar-EG" }).id, "a language chosen in the header wins").toBeNull();
    expect(arrive({}, { path: "/", lang: "ar-EG" }).id, "Arabic is served at the bare address").not.toBeNull();
    expect(arrive({ lang: "ar" }, { path: "/", lang: "en-US" }).id).not.toBeNull();
  });
});

describe("letting the homepage go when the intro ends", () => {
  const core = readFileSync(join(SHELL, "core.js"), "utf8");
  const part = (from: string, to: string): string => core.slice(core.indexOf(from), core.indexOf(to));

  it("does not wait for a pause: the hold ends a moment after the entrance is in view", () => {
    const hold = Number(core.match(/var HOLD_MS = (\d+);/)?.[1]);
    expect(hold, "long enough for the entrance to be seen").toBeGreaterThanOrEqual(200);
    expect(hold, "short enough that a reader who keeps scrolling is answered").toBeLessThanOrEqual(600);
    expect(core).toContain("holdEnd = leftAt + dur + HOLD_MS");
    const settle = part("function settle()", "function finish()");
    expect(settle, "a scroll event at or after the end of the hold lets the page go").toMatch(/t >= holdEnd\)\) release\(\)/);
    expect(settle, "the timer never runs past the end of the hold").toMatch(/setTimeout\(due, Math\.min\([^;]*holdEnd - t\)\)/);
  });

  it("never sets the scroll position under a reader who is scrolling", () => {
    const release = part("function release()", "function due()");
    expect(release, "letting go changes layout only").not.toMatch(/jumpTo|scrollTo|scrollBy/);
    expect(release).toContain('setAttribute("data-intro-kept"');
    expect(release).toContain('removeAttribute("data-intro")');
    expect(core, "the room kept above the homepage is this file's own rule").toContain("html[data-intro-kept] body::before");
    expect(part("function settle()", "function finish()"), "a scroll event never collapses; it lets go or re-arms the timer").not.toContain("collapse()");
    expect(part("function due()", "function settle()"), "the timer collapses only if the reader has been still").toMatch(/now\(\) - scrolledAt >= [^)]*\) collapse\(\); else \{ release\(\)/);
  });

  it("computes its scroll-behavior override before the instant move, as Chromium needs for scrollTo(0, 0)", () => {
    const jump = part("function jumpTo(y)", "function start()");
    const set = jump.indexOf('root.style.scrollBehavior = "auto"'), flush = jump.indexOf("getComputedStyle(root).scrollBehavior"), move = jump.indexOf("w.scrollTo(0, y)");
    expect(set).toBeGreaterThan(-1);
    expect(flush).toBeGreaterThan(set);
    expect(move).toBeGreaterThan(flush);
  });
});

describe("the homepage wiring", () => {
  it("mounts the intro on the homepage only, with a replay link, and reserves its room in plain CSS", () => {
    const landing = read("site/src/components/Landing.astro");
    expect(landing).toContain("<MuseumIntro {lang} />");
    expect(landing).toContain("<MuseumArrival {lang} />");
    expect(read("site/src/components/MuseumArrival.astro")).toContain('class="intro-replay"');
    expect(read("site/src/layouts/BaseLayout.astro"), "no shared layout carries the intro").not.toMatch(/museum-intro|MuseumIntro/);
    expect(INTRO_CSS).toContain("html[data-intro] body::before");
    expect(INTRO_CSS).toContain("position:sticky");
    expect(INTRO_CSS, "print and no-script readers get the homepage itself").toMatch(/@media print\{[^}]*display:none/);
    expect(INTRO_CSS).not.toMatch(/url\(|@import/);
  });

  it("hides the replay link wherever the intro would not play, and out-ranks its row's own display rule", () => {
    const row = read("site/src/styles/museum-arrival.css").match(/\.arrival-invitations a \{[^}]*\}/)?.[0] ?? "";
    expect(row, "the row under the search field still sets its links' display").toMatch(/display:\s*inline-flex/);
    // `.arrival-invitations a` weighs one class and one element; the hide rules must weigh more than that.
    expect(INTRO_CSS).toContain("@media (prefers-reduced-motion:reduce),(forced-colors:active){.arrival-invitations>.intro-replay{display:none}}");
    expect(INTRO_CSS).toContain('html:not(.js) .intro-replay,html:is([data-effects="reduced"],[data-motion="reduce"],[data-contrast="high"],[data-view="tv"]) .intro-replay{display:none}');
    expect(read("site/src/components/MuseumArrival.astro")).toMatch(/<div class="arrival-invitations ui">(?:\s*<a [^\n]*\n)*\s*<a class="intro-replay"/);
  });

  it("keeps the replay link out of the entrance's bottom row, which has no room for it at 1280 px in four languages", () => {
    const nav = read("site/src/components/Landing.astro").match(/<nav slot="wayfinding"[\s\S]*?<\/nav>/)?.[0] ?? "";
    expect(nav).toContain("arrival-shortcuts");
    expect(nav).not.toContain("intro-replay");
  });

  it("says in the privacy text, in every language, what the browser keeps", () => {
    const said: Record<string, RegExp> = { en: /homepage intro/, ar: /آخر مقدمة/, ur: /تعارف/, fr: /dernière introduction/, es: /última introducción/, tr: /tanıtım/, id: /pengantar beranda/ };
    for (const lang of ALL_LANGS) expect(String(ui(lang).privacy.device_body), lang).toMatch(said[lang]);
  });
});
