// Shared loaders and helpers for the build pipeline.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import edtf from "edtf";
import { parse } from "yaml";

export const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const p = (...parts: string[]) => join(ROOT, ...parts);
export const rel = (f: string) => relative(ROOT, f);

export const CLASSES = [
  "person", "group", "polity", "event", "period", "journey", "place", "building", "object",
  "media", "work", "passage", "quote", "concept", "language", "practice", "exhibit", "question", "source", "dataset", "listing", "screen", "job", "invention", "award", "course", "sport", "figure",
] as const;
export type EntityClass = (typeof CLASSES)[number];
// Languages that have UI strings (i18n/<lang>.yaml); prose may exist in any of them.
export const LANGS = ["en", "ar", "ur", "fr", "es", "tr", "id"] as const;
// Languages the site publishes now (docs/language.md): Arabic canonical, English published as its Phase-4 translation.
export const PUBLISHED_LANGS = ["ar", "en", "ur"] as const; // translations required in these languages; fr joins when the french lane lands its data

export type Localized = Record<string, string>;
export interface Entity {
  id: string; class: EntityClass; label: Localized; summary: Localized;
  relations?: any[]; sources?: string[]; [k: string]: any;
}
export interface Prose { id: string; lang: string; file: string; frontmatter: Record<string, any>; body: string }

export function readYaml<T = any>(file: string): T {
  try {
    return parse(readFileSync(file, "utf8")) as T;
  } catch (e) {
    throw new Error(`YAML parse failed in ${file}: ${e instanceof Error ? e.message : e}`);
  }
}

export function listFiles(dir: string, ext: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(f, ext));
    else if (e.name.endsWith(ext)) out.push(f);
  }
  return out.sort();
}

export function loadEnumIds(name: string): string[] {
  return readYaml<any[]>(p("schema", "enums", `${name}.yaml`)).map((x) => (typeof x === "string" ? x : x.id));
}

export interface Stub { id: string; label?: Localized; note?: string }
// Parsing ~17,000 entity files and ~2,000 prose files takes seconds, and the pipeline tests load them once
// per test. The parsed result is kept for the life of the process and handed out as a fresh deep copy, so a
// caller that mutates its copy cannot change what the next caller sees. A test that edits a data or content
// file on disk must call clearRepoCache() before it reads the repository again.
let entityCache: { entity: Entity; file: string }[] | null = null;
let stubCache: Stub[] | null = null;
let proseCache: Prose[] | null = null;

export function clearRepoCache(): void {
  entityCache = null;
  stubCache = null;
  proseCache = null;
}

// `shared: true` returns the cached array itself instead of a copy: the caller promises to only read it and never
// to change it or anything inside it. Copying ~17,000 entities costs seconds, and a read-only check does not need it.
export function loadStubs(opts: { shared?: boolean } = {}): Stub[] {
  // data/_stubs.yaml plus any data/_stubs.d/*.yaml, so parallel contributors never edit the same file
  if (!stubCache) {
    const files = [p("data", "_stubs.yaml"), ...listFiles(p("data", "_stubs.d"), ".yaml")];
    stubCache = files.filter((f) => existsSync(f)).flatMap((f) => {
      const doc = readYaml<unknown>(f);
      if (doc == null) return [];
      // _stubs.d files are YAML lists of { id: class/slug } entries only. A mapping file (a delegation
      // manifest was committed here once) flatMaps into a single bogus stub whose slug is undefined and
      // only fails much later as an Astro "Missing parameter: slug" build error — fail at load time.
      if (!Array.isArray(doc)) throw new Error(`${rel(f)}: stub files must be a YAML list of { id: class/slug } entries; manifests and notes belong in docs/delegation/, not data/_stubs.d/`);
      for (const s of doc as Stub[]) if (s?.id && !/^[a-z]+\/[a-z0-9][a-z0-9-]*$/.test(s.id)) throw new Error(`${rel(f)}: stub id "${s.id}" must be class/slug`);
      return doc as Stub[];
    });
  }
  return opts.shared ? stubCache : structuredClone(stubCache);
}

export function loadEntities(opts: { shared?: boolean } = {}): { entity: Entity; file: string }[] {
  if (!entityCache) {
    const out: { entity: Entity; file: string }[] = [];
    for (const cls of CLASSES) {
      for (const file of listFiles(p("data", cls), ".yaml")) out.push({ entity: readYaml<Entity>(file), file });
    }
    entityCache = out;
  }
  return opts.shared ? entityCache : structuredClone(entityCache);
}

/** Read one prose file (content/<lang>/<class>/<slug>.md); null for anything not at that depth (content/<lang>/_pages/*). */
function readProseFile(file: string): Prose | null {
  const r = rel(file).split("/"); // content/<lang>/<class>/<slug>.md
  if (r.length !== 4) return null;
  const raw = readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const fm = m ? (parse(m[1]) ?? {}) : {};
  return { id: `${r[2]}/${r[3].replace(/\.md$/, "")}`, lang: r[1], file, frontmatter: fm, body: m ? m[2] : raw };
}

export function loadProse(): Prose[] {
  if (!proseCache) {
    const out: Prose[] = [];
    for (const file of listFiles(p("content"), ".md")) {
      const item = readProseFile(file);
      if (item) out.push(item);
    }
    proseCache = out;
  }
  return structuredClone(proseCache);
}

/** The prose files of just these entity ids, in these languages, read straight from disk (no repository-wide scan). */
export function loadProseFor(ids: Iterable<string>, langs: readonly string[]): Prose[] {
  const out: Prose[] = [];
  for (const id of ids) {
    if (typeof id !== "string" || !/^[a-z]+\/[a-z0-9-]+$/.test(id)) continue; // only well-formed class/slug ids name a path
    const [cls, slug] = id.split("/");
    for (const lang of langs) {
      const file = p("content", lang, cls, `${slug}.md`);
      if (!existsSync(file)) continue;
      const item = readProseFile(file);
      if (item) out.push(item);
    }
  }
  return out;
}

// ---------- dates ----------
/** Decimal year (CE, astronomical; proleptic-Gregorian arithmetic) from epoch ms. */
export function msToYear(ms: number): number {
  return 1970 + ms / (365.2425 * 86_400_000);
}
export interface Range { earliest: number; latest: number }

/**
 * Parse an EDTF string into a numeric year range; throws on invalid input.
 * An open-ended interval ("1079/.." is "1079 or later", "../1079" is "1079 or earlier", "1079/" is "end unknown") has an
 * infinite or null bound in the EDTF library. A bound that is not a finite number would reach graph.json as null and stop
 * the build (derive.ts calls toFixed on it, 6 Nov 2026: one record with died "1079/.." failed every build of main), so the
 * open side takes the known side's value: the range is then the one point we know, and nothing is invented. An interval open
 * on both sides ("../..") carries no date and throws.
 */
/**
 * The EDTF library reads a bare 1–3 digit year as decade shorthand ("617" parses as the 6170s, year ×10);
 * data records use it for years 1–999 CE, so each side of an interval gets its leading year zero-padded to 4 digits
 * before parsing ("617" → "0617", "585~" → "0585~", "0945/0946" → unchanged).
 */
function padEdtfYear(s: string): string {
  return s.split("/").map((side) => {
    const m = side.match(/^(-?)(\d{1,3})([-~?%].*|)$/);
    return m ? m[1] + m[2].padStart(4, "0") + m[3] : side;
  }).join("/");
}

export function edtfRange(s: string): Range {
  const d: any = edtf(padEdtfYear(s));
  const lo = Number.isFinite(d.min) ? d.min : d.max;
  const hi = Number.isFinite(d.max) ? d.max : d.min;
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) throw new Error(`EDTF "${s}" is open on both sides: it has no date`);
  return { earliest: msToYear(lo), latest: msToYear(hi) };
}

export function dateRange(d: any): Range | undefined {
  if (!d) return undefined;
  if (d.edtf) return edtfRange(d.edtf);
  return undefined;
}

export function parseRef(ref: string): { cls: string; slug: string } {
  const [cls, slug] = ref.split("/");
  return { cls, slug };
}

// ---------- predicates ----------
export interface Predicate { inverse: string; domain: string[]; range: string[]; label: Localized; inverse_label: Localized; temporal: boolean; derived?: boolean }
export interface ResolvedPredicate { canonical: string; reversed: boolean; pred: Predicate }

export function loadPredicates(): Record<string, Predicate> {
  return readYaml<Record<string, Predicate>>(p("schema", "predicates.yaml"));
}

/** Resolve a written predicate (forward or inverse name) to its canonical forward form. */
export function resolvePredicates(preds: Record<string, Predicate>): Map<string, ResolvedPredicate> {
  const m = new Map<string, ResolvedPredicate>();
  for (const [name, pred] of Object.entries(preds)) m.set(name, { canonical: name, reversed: false, pred });
  for (const [name, pred] of Object.entries(preds)) {
    if (!m.has(pred.inverse)) m.set(pred.inverse, { canonical: name, reversed: true, pred });
  }
  return m;
}

export function resolvePredicate(
  preds: Record<string, Predicate>,
  name: string,
  fromClass: string,
  toClass: string,
): ResolvedPredicate | undefined {
  const candidates: ResolvedPredicate[] = [];
  for (const [canonical, pred] of Object.entries(preds)) {
    if (canonical === name) candidates.push({ canonical, reversed: false, pred });
    else if (pred.inverse === name && pred.inverse !== canonical) candidates.push({ canonical, reversed: true, pred });
  }
  const includes = (classes: string[], cls: string) => classes.includes("*") || classes.includes(cls);
  const matches = (candidate: ResolvedPredicate) => candidate.reversed
    ? includes(candidate.pred.range, fromClass) && includes(candidate.pred.domain, toClass)
    : includes(candidate.pred.domain, fromClass) && includes(candidate.pred.range, toClass);
  const matching = candidates.filter(matches);
  if (matching.length === 1) return matching[0];
  if (matching.length > 1 || candidates.length > 1) return undefined;
  return candidates[0];
}
