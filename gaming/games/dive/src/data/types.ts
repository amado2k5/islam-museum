// DIVE's data contract. Everything a visitor can inspect in the ocean is a museum record, named by its museum id
// (`class/slug`), and every current drawn as a historical relationship is an edge of the museum's own graph. The
// types here are shared by the compiler (which reads the repository's records and runs in Node) and the page
// (which reads only what the compiler wrote). Nothing in this file touches the DOM, the file system or the engine.

export const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"] as const;
export type Lang = (typeof LANGS)[number];
export const RTL: readonly Lang[] = ["ar", "ur"];
export type Localized = Partial<Record<string, string>>;

/** The seven regions of the ocean: the sunlit arrival waters and the six ecosystem families. */
export const ECOS = ["surface", "reef", "city", "inv", "trade", "lib", "abyss"] as const;
export type Eco = (typeof ECOS)[number];

/** A museum record as the repository holds it (data/<class>/<slug>.yaml), read and never changed. */
export interface Entity {
  id: string;
  class: string;
  kind?: string;
  label?: Localized;
  summary?: Localized;
  relations?: RawRelation[];
  sources?: string[];
  aliases?: string[];
  [field: string]: unknown;
}
export interface RawRelation {
  type: string;
  target: string;
  start?: unknown;
  end?: unknown;
  role?: string;
  note?: string;
  sources?: string[];
  confidence?: "high" | "medium" | "low";
  perspective?: string;
  via?: string;
}
/** A wanted record: an id that edges point at before its record is written (data/_stubs.yaml, data/_stubs.d). */
export interface Stub {
  id: string;
  label?: Localized;
  note?: string;
}
export interface Predicate {
  inverse: string;
  domain: string[];
  range: string[];
  label: Localized;
  inverse_label: Localized;
  temporal?: boolean;
  derived?: boolean;
}

/** One edge of the compiled graph, forward direction only; the inverse is the same fact read the other way. */
export interface Edge {
  from: string;
  to: string;
  /** The canonical (forward) predicate of schema/predicates.yaml. */
  type: string;
  sources?: string[];
  note?: string;
  role?: string;
  confidence?: "high" | "medium" | "low";
  start?: string;
  end?: string;
  via?: string;
  /** Computed by the museum's build from structured fields (inventions, quotes), not written as a relation. */
  derived?: boolean;
}

// ---------------------------------------------------------------------------------------------------------------
// What the compiler writes

export type Vec3 = [number, number, number];

/** A dated fact of a record, as the record states it. */
export interface DateFact {
  /** Which field it came from: born, died, composed, built, made, founded, start, end, first_attested. */
  f: string;
  edtf?: string;
  hijri?: string;
  precision?: string;
  /** scriptural | tradition | historical | debated | legend */
  status?: string;
  derived?: boolean;
  sources?: string[];
}

/** A record placed in the ocean. Short keys: thousands of these are sent to the page. */
export interface WorldRecord {
  id: string;
  /** class */
  c: string;
  /** kind */
  k?: string;
  e: Eco;
  p: Vec3;
  /** Which drawn form stands for it (view/landmarks). Art, not history. */
  a: string;
  /** 0 specimen · 1 landmark · 2 major landmark · 3 signature landmark */
  t: 0 | 1 | 2 | 3;
  /** cluster index in the world manifest */
  cl: number;
  /** the museum's importance mark: 1 cornerstone, 2 major subject */
  i?: 1 | 2;
  /** the record's review state on the museum: d draft, p published */
  r: "d" | "p";
  /** a wanted record: named by the graph, not yet written. Shown as an empty plinth. */
  g?: 1;
  /** numeric span in years [earliest, latest] where the record has dates */
  y?: [number, number];
  d?: DateFact[];
  /** [lat, lon] of a place */
  ll?: [number, number];
  /** roles of a person, domain of an invention, and such short language-neutral facts */
  f?: Record<string, string | string[]>;
  /** record-level sources (ids without the "source/" prefix) */
  s: string[];
  /** how many edges the museum's graph holds for this record (all of them, not only those sent) */
  n: number;
  /** how many attributed perspectives the record carries */
  ps?: number;
}

/** [predicate, other id, inverse (1 when read from the other end), sources, extras] */
export type EdgeRow = [string, string, 0 | 1, string[], EdgeExtra?];
export interface EdgeExtra {
  n?: string;
  r?: string;
  c?: "high" | "medium" | "low";
  s?: string;
  e?: string;
  v?: string;
  d?: 1;
}

/** A source shelved in the Submerged Libraries. */
export type Spine = [id: string, x: number, y: number, z: number, kind: number];

export interface Chunk {
  key: string;
  recs: WorldRecord[];
  /** ranked edges of each record in this chunk (at most EDGE_CAP each) */
  edges: Record<string, EdgeRow[]>;
  spines?: Spine[];
}

/** [character offset in the cleaned text, source id without prefix, locator such as "p.9"] */
export type Cite = [number, string, string];
export interface PerspectiveText {
  tradition: string;
  standing?: string;
  text: string;
  cites: Cite[];
  sources: string[];
}
export interface RecordText {
  l: string;
  /** language of the label when it is not the visitor's (a fallback) */
  ll?: string;
  s: string;
  /** language of the summary when it is not the visitor's (a fallback) */
  sl?: string;
  c: Cite[];
  /** the record's own open question (`issue`) */
  q?: string;
  /** attributed accounts, in the record's order (the museum writes the Sunni position first) */
  ps?: PerspectiveText[];
  /** a stub's note, or an invention's attribution claim: short text beside the summary */
  x?: string;
  /** the citations of that text, as `c` is for the summary */
  xc?: Cite[];
}
export interface ChunkText {
  recs: Record<string, RecordText>;
  /** labels of records the edges name that have no place in the ocean: they open on the museum */
  out: Record<string, string>;
}

export interface SourceCore {
  id: string;
  kind?: string;
  type?: string;
  title?: string;
  author?: string;
  year?: string;
  publisher?: string;
  url?: string;
  doi?: string;
  isbn?: string;
  language?: string;
  open?: boolean;
  note?: string;
  p?: Vec3;
}
export interface SourceText {
  l: string;
  s?: string;
  sl?: string;
}

export interface Cluster {
  /** stable key: eco + ":" + what gathers the records (a place id, a theme, a domain…) */
  key: string;
  e: Eco;
  /** the record at the centre, when the cluster gathers round one */
  hub?: string;
  /** a vocabulary term naming the cluster when no record does: "theme:mathematics", "domain:timekeeping" */
  term?: string;
  x: number;
  z: number;
  /** floor height at the centre (world y, negative down) */
  y: number;
  /** radius of the levelled ground */
  r: number;
  n: number;
}

export interface SignatureLandmark {
  key: string;
  e: Eco;
  p: Vec3;
  yaw: number;
  /** the museum record it stands for, where it stands for one */
  id?: string;
}

export interface ExpeditionStep {
  id: string;
  /** the edge that leads here from the step before: predicate, and whether it is read from the other end */
  via?: { type: string; inverse: boolean; sources: string[] };
  /** true when no edge joins this step to the one before: a thematic step, shown as such */
  thematic?: boolean;
  /** optional detours offered at this step */
  detours?: string[];
}
export interface Expedition {
  key: string;
  steps: ExpeditionStep[];
}

export interface WorldManifest {
  format: "im.dive.world";
  version: 1;
  /** the repository commit the records were read at, and its date */
  builtFrom: string;
  commitDate: string;
  profile: string;
  seed: number;
  chunkSize: number;
  counts: { records: number; edges: number; sources: number; gaps: number; byEco: Record<string, number>; byClass: Record<string, number>; museumRecords: number; museumEdges: number };
  clusters: Cluster[];
  signatures: SignatureLandmark[];
  expeditions: Expedition[];
  chunks: { key: string; n: number; spines: number }[];
  sourceBuckets: number;
  /** SHA-256 of every file the compiler wrote beside this one, by its path */
  files: Record<string, string>;
  /** SHA-256 over the sorted list above: one value that names the whole snapshot */
  digest: string;
}

export interface WorldIndex {
  ids: string[];
  /** x, y, z of each id, in order */
  pos: number[];
  /** chunk number of each id */
  chunk: number[];
  /** eco number (ECOS order) * 8 + tier (+ 4 for a wanted record), of each id */
  meta: number[];
  chunks: string[];
  /** the drawn forms in use, and which one stands for each id: enough to raise the whole ocean before any chunk loads */
  forms: string[];
  form: number[];
}
/** Each label in the order of WorldIndex.ids; a pair when the label is a fallback in another language. */
export type Labels = (string | [string, string])[];

/** The whole in-ocean graph for route finding: [from index, to index, predicate index]. */
export interface WorldGraph {
  predicates: string[];
  edges: number[];
}

export const EDGE_CAP = 48;
export const SOURCE_BUCKETS = 64;
export const stripSource = (id: string): string => (id.startsWith("source/") ? id.slice(7) : id);
