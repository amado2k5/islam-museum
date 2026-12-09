// What the page knows of the ocean, and how it comes to know the rest.
//
// The manifest and the index are read once, at the start: enough to raise every record's form and to find any of
// them. Everything heavier is read when it is wanted and kept: the names in one language, a chunk's records and
// their relationships when the diver opens one of them, its words in the diver's language, a source when a
// citation is followed. Nothing here is written by the page; it is all the compiler's output, read as it stands.
import { sourceBucket } from "./compile";
import type { Chunk, ChunkText, EdgeRow, Labels, Lang, RecordText, SourceCore, SourceText, WorldGraph, WorldIndex, WorldManifest, WorldRecord } from "./types";

export interface Opened {
  i: number;
  record: WorldRecord;
  edges: EdgeRow[];
  text: RecordText;
  /** names of the records the edges lead to that have no place in the ocean */
  out: Record<string, string>;
}
export interface SourceCard extends SourceCore {
  label: string;
  summary?: string;
}
type PredicateLabels = Record<string, { en: [string, string]; ar: [string, string] }>;

export class Store {
  lang: Lang = "en";
  private labels: Labels = [];
  private readonly numbers = new Map<string, number>();
  private readonly chunks = new Map<string, Promise<Chunk>>();
  private readonly texts = new Map<string, Promise<ChunkText>>();
  private readonly sourceCores = new Map<number, Promise<Record<string, SourceCore>>>();
  private readonly sourceTexts = new Map<string, Promise<Record<string, SourceText>>>();
  private graphFile?: Promise<WorldGraph>;
  private neighbours?: Map<number, [number, number, 0 | 1][]>;
  private predicates?: PredicateLabels;

  constructor(readonly base: string, readonly world: WorldManifest, readonly index: WorldIndex) {
    index.ids.forEach((id, i) => this.numbers.set(id, i));
  }

  static async open(base: string): Promise<Store> {
    const [world, index] = await Promise.all([Store.read<WorldManifest>(`${base}world.json`), Store.read<WorldIndex>(`${base}index.json`)]);
    return new Store(base, world, index);
  }
  private static async read<T>(url: string): Promise<T> {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return (await r.json()) as T;
  }

  async setLang(lang: Lang): Promise<void> {
    this.labels = await Store.read<Labels>(`${this.base}labels/${lang}.json`);
    this.lang = lang;
    this.predicates ??= await Store.read<PredicateLabels>(`${this.base}predicates.json`).catch(() => ({}));
  }

  /** The number of a record in the index, or −1 when it has no place in the ocean. */
  no(id: string): number {
    return this.numbers.get(id) ?? -1;
  }
  id(i: number): string {
    return this.index.ids[i] ?? "";
  }
  /** A record's name in the diver's language, and the language it is really in when that is another. */
  label(i: number): { text: string; lang?: string } {
    const l = this.labels[i];
    if (l === undefined) return { text: this.id(i) };
    return typeof l === "string" ? { text: l } : { text: l[0], lang: l[1] };
  }
  tier(i: number): number {
    return (this.index.meta[i] ?? 0) & 3;
  }
  wanted(i: number): boolean {
    return ((this.index.meta[i] ?? 0) & 4) !== 0;
  }
  eco(i: number): number {
    return (this.index.meta[i] ?? 0) >> 3;
  }
  position(i: number): [number, number, number] {
    const p = this.index.pos;
    return [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!];
  }

  private chunk(key: string): Promise<Chunk> {
    let c = this.chunks.get(key);
    if (!c) this.chunks.set(key, (c = Store.read<Chunk>(`${this.base}chunks/${key}.json`)));
    return c;
  }
  private text(key: string): Promise<ChunkText> {
    const k = `${this.lang}/${key}`;
    let t = this.texts.get(k);
    if (!t) this.texts.set(k, (t = Store.read<ChunkText>(`${this.base}text/${k}.json`)));
    return t;
  }

  /** Everything the page shows of one record: its facts, its relationships, its words in the diver's language. */
  async open(i: number): Promise<Opened> {
    const id = this.id(i);
    const key = this.index.chunks[this.index.chunk[i]!]!;
    const [chunk, text] = await Promise.all([this.chunk(key), this.text(key)]);
    const record = chunk.recs.find((r) => r.id === id);
    if (!record) throw new Error(`${id} is not in chunk ${key}`);
    return { i, record, edges: chunk.edges[id] ?? [], text: text.recs[id] ?? { l: this.label(i).text, s: "", c: [] }, out: text.out };
  }

  /** The sources named, each with its title in the diver's language. Unknown ids are left out. */
  async sources(ids: readonly string[]): Promise<Map<string, SourceCard>> {
    const out = new Map<string, SourceCard>();
    await Promise.all(
      [...new Set(ids)].map(async (id) => {
        const b = sourceBucket(id);
        let core = this.sourceCores.get(b);
        if (!core) this.sourceCores.set(b, (core = Store.read<Record<string, SourceCore>>(`${this.base}sources/s${b}.json`)));
        const tk = `${this.lang}/${b}`;
        let text = this.sourceTexts.get(tk);
        if (!text) this.sourceTexts.set(tk, (text = Store.read<Record<string, SourceText>>(`${this.base}srctext/${this.lang}/s${b}.json`)));
        const [c, t] = await Promise.all([core, text]);
        const found = c[id];
        if (found) out.set(id, { ...found, label: t[id]?.l ?? found.title ?? id, summary: t[id]?.s });
      }),
    );
    return out;
  }

  /** The records one relationship away in the ocean: [other record, predicate number, read from the other end]. */
  async around(i: number): Promise<[number, number, 0 | 1][]> {
    if (!this.neighbours) {
      const g = await (this.graphFile ??= Store.read<WorldGraph>(`${this.base}graph.json`));
      const map = new Map<number, [number, number, 0 | 1][]>();
      const add = (a: number, b: number, p: number, inv: 0 | 1) => {
        let list = map.get(a);
        if (!list) map.set(a, (list = []));
        list.push([b, p, inv]);
      };
      for (let k = 0; k < g.edges.length; k += 3) {
        add(g.edges[k]!, g.edges[k + 1]!, g.edges[k + 2]!, 0);
        add(g.edges[k + 1]!, g.edges[k]!, g.edges[k + 2]!, 1);
      }
      this.neighbours = map;
    }
    return this.neighbours.get(i) ?? [];
  }

  /**
   * The words for a relationship, read from this end or the other. The museum's registry gives them in Arabic and
   * English; `own` is the page's table for the other five languages, keyed "pred.<name>" and "pred.<name>.inv".
   */
  predicate(name: string, inverse: boolean, own: Record<string, string>): string {
    const key = inverse ? `pred.${name}.inv` : `pred.${name}`;
    if (own[key]) return own[key]!;
    const p = this.predicates?.[name];
    if (!p) return name.replace(/_/g, " ");
    const pair = this.lang === "ar" || this.lang === "ur" ? p.ar : p.en;
    return pair[inverse ? 1 : 0];
  }

  /** Records whose name holds the words typed, best first: a plain search of the names in the diver's language. */
  search(words: string, limit = 12): number[] {
    const fold = (s: string) => s.toLocaleLowerCase(this.lang).normalize("NFKD").replace(/[̀-ًͯ-ٰٟ]/g, "");
    const q = fold(words.trim());
    if (q.length < 2) return [];
    const hits: { i: number; score: number }[] = [];
    this.labels.forEach((l, i) => {
      const name = fold(typeof l === "string" ? l : l[0]);
      const at = name.indexOf(q);
      if (at < 0) return;
      hits.push({ i, score: (at === 0 ? 0 : name[at - 1] === " " ? 1 : 2) * 100 + name.length - this.tier(i) * 40 });
    });
    return hits.sort((a, b) => a.score - b.score).slice(0, limit).map((h) => h.i);
  }
}
