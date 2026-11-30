// The Festivities and Themes Browser: one loader for the site (the landing theme, the banner, the overlay, the hub and
// the festivity pages) and for the build (scripts/export-api.ts writes /api/v1/festivities.json from it).
//
// A festivity is a file site/src/data/festivities/<slug>.json; the hub's strings and the occasions announced as coming are
// in site/src/data/festivities.json. A theme is a skin in site/public/shell/festivity/<theme>.css, switched on in the
// browser by site/public/shell/festivity.js. How to add one, and how a theme turns itself off: docs/site/festivities.md.
//
// The build is a function of the commit, not of the clock (docs/site/README.md): nothing here reads the date. Whether a
// theme is shown is decided twice: by `status` in the file (what the build puts in the page: "live" and "scheduled" put
// the banner and the note on the front page, "archived" takes them off), and by `window` in the visitor's browser (the
// script switches the theme on only between window.start and window.end, local date, so the museum returns to its usual
// look on its own when the window closes, without a deploy).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { findBlocked } from "./lib/extremism.js";

// The site bundles this file into its build (site/.astro/), where import.meta.url no longer points into scripts/, so the
// repository root is found from the working directory, as site/src/lib/paths.ts does (Astro runs from site/, the
// scripts and the tests from the root).
function findRoot(): string {
  let dir = resolve(process.cwd());
  for (let i = 0; i < 5; i++) {
    if (existsSync(join(dir, "schema", "predicates.yaml"))) return dir;
    dir = dirname(dir);
  }
  throw new Error("festivities: cannot locate the repository root from " + process.cwd());
}
const ROOT = findRoot();
const p = (...parts: string[]) => join(ROOT, ...parts);

export const FEST_LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
export type FestLang = (typeof FEST_LANGS)[number];
export type L10n = Record<FestLang, string>;
export type FestStatus = "live" | "scheduled" | "archived";

export interface Festivity {
  slug: string;
  theme: string;
  record: string | null;
  day: string;
  window: { start: string; end: string };
  status: FestStatus;
  provenance: Record<string, string>;
  sources: string[];
  text: Record<FestLang, Record<string, any>>;
  [k: string]: any;
}
export interface FestRegistry { ui: Record<FestLang, Record<string, string>>; upcoming: { key: string; record: string | null; name: L10n }[] }

const DIR = p("site", "src", "data", "festivities");
const DATE = /^\d{4}(-\d{2}(-\d{2})?)?$/;
// The festivity files sit in a folder of their own, below the site datasets that scripts/validate.ts and
// scripts/check-extremism.ts scan, so the loader applies the same two rules to them itself: an Arabic-script
// parenthetical must be isolated (the regex of scripts/validate.ts, ARABIC_PAREN_UNISOLATED), and no blocked
// organisation may be named (scripts/lib/extremism.ts, AGENTS.md hard block). Either one fails the build.
const ARABIC_PAREN_UNISOLATED = /(?<!\u2066)\([^()\n]*[\u0600-\u06FF][^()\n]*\)/;
function* strings(o: unknown, path = ""): Generator<[string, string]> {
  if (typeof o === "string") yield [path, o];
  else if (Array.isArray(o)) for (let i = 0; i < o.length; i++) yield* strings(o[i], `${path}[${i}]`);
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) yield* strings(v, path ? `${path}.${k}` : k);
}
/** The content rules every festivity file and the registry must pass (also used by the tests). */
export function contentProblems(raw: string, file: string): string[] {
  const out: string[] = [];
  for (const h of findBlocked(raw)) out.push(`${file}: names a blocked organisation (${h.label}: "${h.text}"), docs/agents/content-safety.md`);
  for (const [path, s] of strings(JSON.parse(raw))) if (ARABIC_PAREN_UNISOLATED.test(s)) out.push(`${file}: ${path}: wrap Arabic-script parentheses in U+2066 ( ... ) U+2069 (AGENTS.md)`);
  return out;
}
// a theme is a token file next to the shared layer (base.css is the layer, not a theme)
const THEMES = new Set(readdirSync(p("site", "public", "shell", "festivity")).filter((f) => f.endsWith(".css") && f !== "base.css").map((f) => f.replace(/\.css$/, "")));

/** Every object that carries an "en" string must carry all seven languages (AGENTS.md: all seven languages, every kind of content). */
function checkLangs(o: unknown, where: string, problems: string[]) {
  if (Array.isArray(o)) { o.forEach((x, i) => checkLangs(x, `${where}[${i}]`, problems)); return; }
  if (!o || typeof o !== "object") return;
  const rec = o as Record<string, unknown>;
  if (typeof rec.en === "string") {
    // a quotation's "translated_note" is empty in the quotation's own language
    const emptyEnOk = where.endsWith("translated_note");
    for (const l of FEST_LANGS) {
      const v = rec[l];
      if (typeof v !== "string") problems.push(`${where}: missing ${l}`);
      else if (!v.trim() && !(emptyEnOk && l === "en")) problems.push(`${where}: empty ${l}`);
    }
    return;
  }
  for (const [k, v] of Object.entries(rec)) checkLangs(v, `${where}.${k}`, problems);
}

export function validateFestivity(f: Festivity, file: string): string[] {
  const problems: string[] = [];
  const at = (m: string) => problems.push(`${file}: ${m}`);
  if (!/^[a-z0-9-]+$/.test(f.slug)) at(`bad slug ${f.slug}`);
  if (`${f.slug}.json` !== file) at(`slug ${f.slug} does not match the file name`);
  if (!THEMES.has(f.theme)) at(`theme ${f.theme} has no skin site/public/shell/festivity/${f.theme}.css`);
  if (!["live", "scheduled", "archived"].includes(f.status)) at(`bad status ${f.status}`);
  if (!f.record || !/^[a-z]+\/[a-z0-9-]+$/.test(f.record)) at("record must name the festivity's graph record (class/slug)");
  if (!DATE.test(f.day) || !DATE.test(f.window?.start) || !DATE.test(f.window?.end)) at("day and window dates must be YYYY-MM-DD");
  if (f.window.start > f.window.end) at("window.start is after window.end");
  for (const l of FEST_LANGS) {
    const t = f.text?.[l];
    if (!t) { at(`text.${l} is missing`); continue; }
    for (const k of Object.keys(f.text.en)) if (t[k] === undefined || t[k] === "") at(`text.${l}.${k} is missing`);
  }
  const rest = { ...f, text: undefined };
  checkLangs(rest, "", problems);
  return problems.map((m) => (m.startsWith(file) ? m : `${file}: ${m}`));
}

let cache: Festivity[] | null = null;
/** Every festivity, newest day first. Throws on a malformed file, so the build fails rather than show half a theme. */
export function festivities(): Festivity[] {
  if (cache) return cache;
  const files = readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
  const out: Festivity[] = [];
  const problems: string[] = [];
  for (const file of files) {
    const raw = readFileSync(`${DIR}/${file}`, "utf8");
    const f = JSON.parse(raw) as Festivity;
    problems.push(...validateFestivity(f, file), ...contentProblems(raw, file));
    out.push(f);
  }
  if (problems.length) throw new Error(`festivities: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  cache = out.sort((a, b) => b.day.localeCompare(a.day) || a.slug.localeCompare(b.slug));
  return cache;
}

let reg: FestRegistry | null = null;
export function festRegistry(): FestRegistry {
  if (reg) return reg;
  const raw = readFileSync(p("site", "src", "data", "festivities.json"), "utf8");
  const r = JSON.parse(raw) as FestRegistry;
  const problems: string[] = contentProblems(raw, "festivities.json");
  for (const l of FEST_LANGS) for (const k of Object.keys(r.ui.en)) if (!r.ui[l]?.[k]) problems.push(`ui.${l}.${k} is missing`);
  checkLangs(r.upcoming, "upcoming", problems);
  if (problems.length) throw new Error(`festivities.json: ${problems.join("; ")}`);
  return (reg = r);
}

/** The festivities whose theme the build puts on the front page (the browser still checks the window). */
export const onFrontPage = () => festivities().filter((f) => f.status !== "archived");
/** A theme's drawing (site/src/data/festivity-art/<theme>.svg), or null when the theme has none. */
export function festArt(theme: string): string | null {
  const file = p("site", "src", "data", "festivity-art", `${theme}.svg`);
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}
/** The theme layer and a theme's tokens, inlined into the front page so a theme in its window is painted from the first
 *  frame (no flash, no shift); festivity pages and the browser link the same two files. */
export const festCss = (name: string): string => readFileSync(p("site", "public", "shell", "festivity", `${name}.css`), "utf8");
export const festPath = (lang: string, slug?: string) => `/${lang}/festivities/${slug ? `${slug}/` : ""}`;
/** A language block, with English as the fallback for a language outside the seven (never expected: the loader checks). */
export const tr = (o: Partial<Record<string, string>> | null | undefined, lang: string): string => (o ? o[lang] ?? o.en ?? "" : "");

/** The /api/v1/festivities.json export: one row per festivity whose record is in the graph (a festivity is a front door
 *  over the graph, never data of its own), with its titles, its window and its page in every language. */
export function festivityApiData(graph?: { nodes: { id: string }[] }) {
  const r = festRegistry();
  const ids = graph ? new Set(graph.nodes.map((n) => n.id)) : null;
  return {
    items: festivities().filter((f) => !ids || (f.record !== null && ids.has(f.record))).map((f) => ({
      slug: f.slug,
      theme: f.theme,
      record: f.record,
      day: f.day,
      window: f.window,
      status: f.status,
      title: Object.fromEntries(FEST_LANGS.map((l) => [l, f.text[l].title])),
      lede: Object.fromEntries(FEST_LANGS.map((l) => [l, f.text[l].lede])),
      pages: Object.fromEntries(FEST_LANGS.map((l) => [l, `https://islam.museum${festPath(l, f.slug)}`])),
      stylesheet: `https://islam.museum/shell/festivity/${f.theme}.css`,
      related: f.related ?? [],
      sources: f.sources,
    })),
    upcoming: r.upcoming,
  };
}
