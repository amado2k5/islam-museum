// The semantic scene compiler: museum records in, an ocean out. It reads nothing but what it is handed and writes
// nothing itself (tools/dive-compile.ts does the reading and the writing), so the whole of it runs in a test.
//
//   records + stubs + predicates ─▶ the museum's graph (graph.ts)
//     ─▶ which records stand in the ocean, and where each belongs (policy.ts, select.ts)
//     ─▶ clusters on the six slopes and a place for every record (layout.ts, terrain.ts)
//     ─▶ chunks of records with their ranked relationships, text in seven languages, the shelved sources,
//        an index, a route graph, the validated expeditions and a manifest with the digest of every file.
//
// It invents nothing. A label, a sentence, a date, a relationship or a citation in the output is one a record
// holds; where a record lacks a language the nearest one is sent and marked as such; and the compile stops, rather
// than guess, when something it was told to build on is missing.
import { hash32 } from "@im/kernel/prng";
import { adjacency, compileGraph } from "./graph";
import { layout, shelve, type SignatureSource } from "./layout";
import { yearOf } from "./policy";
import { cluster, select, type Chosen, type Profile } from "./select";
import { cleanText, pickLabel, pickText } from "./text";
import { EDGE_CAP, LANGS, SOURCE_BUCKETS, stripSource, ECOS } from "./types";
import type { Chunk, ChunkText, Cite, DateFact, Edge, EdgeExtra, EdgeRow, Entity, Expedition, ExpeditionStep, Labels, Lang, Localized, PerspectiveText, Predicate, RecordText, SourceCore, SourceText, Spine, Stub, Vec3, WorldGraph, WorldIndex, WorldManifest, WorldRecord } from "./types";

export const CHUNK_SIZE = 200;
export const chunkKey = (x: number, z: number): string => `c${Math.floor(x / CHUNK_SIZE) + 50}_${Math.floor(z / CHUNK_SIZE) + 50}`;
export const sourceBucket = (id: string): number => hash32(stripSource(id)) % SOURCE_BUCKETS;

export interface ExpeditionSource {
  key: string;
  /** record ids in order; a step written as { id, thematic: true } is joined to the one before by theme, not by an edge */
  steps: (string | { id: string; thematic?: boolean; detours?: string[] })[];
}
export interface CompileInput {
  /** every record of the classes DIVE reads, in the museum's order (class by class, files by name) */
  entities: Entity[];
  stubs: Stub[];
  predicates: Record<string, Predicate>;
  /** every source record, by id */
  sources: Map<string, Entity>;
  commit: string;
  commitDate: string;
  profile: Profile;
  signatures: SignatureSource[];
  expeditions: ExpeditionSource[];
  /** scripts/scaffold.ts stripScaffold: takes the pipeline's "Draft card for …" frame off a summary */
  stripScaffold: (text: string | undefined, lang: string) => { text: string; scaffold: boolean };
}
export interface CompileOutput {
  /** every file to write, by its path under data/generated/, as the value to serialise */
  files: Map<string, unknown>;
  manifest: Omit<WorldManifest, "files" | "digest">;
  /** what the compile wants a person to know: counts by reason, records left out, weak spots */
  report: Record<string, unknown>;
}

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const obj = (v: unknown): Record<string, unknown> | undefined => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined);
const loc = (v: unknown): Localized | undefined => obj(v) as Localized | undefined;
const round2 = (n: number) => Math.round(n * 100) / 100;

const DATE_FIELDS: readonly string[] = ["born", "died", "floruit", "composed", "built", "made", "founded", "start", "end"];
/** A date the museum's own build holds back: written by the date-enrichment pass and confirmed by no source. */
const unverified = (d: Record<string, unknown>): boolean => /Date-enrichment pass/.test(String(d.note ?? "")) && list(d.sources).length === 0;
function datesOf(e: Entity): DateFact[] {
  const out: DateFact[] = [];
  const take = (f: string, v: unknown) => {
    const d = obj(v);
    if (!d || (typeof d.edtf !== "string" && typeof d.hijri !== "string") || unverified(d)) return;
    const fact: DateFact = { f };
    if (typeof d.edtf === "string") fact.edtf = d.edtf;
    if (typeof d.hijri === "string") fact.hijri = d.hijri;
    if (typeof d.precision === "string") fact.precision = d.precision;
    if (typeof d.status === "string") fact.status = d.status;
    if (d.derived === true) fact.derived = true;
    const s = list(d.sources).map(stripSource);
    if (s.length) fact.sources = s;
    out.push(fact);
  };
  for (const f of DATE_FIELDS) take(f, e[f]);
  const date = obj(e.date);
  if (date) { take("start", date.start); take("end", date.end); }
  const era = obj(e.era);
  if (era) take("first_attested", era.first_attested);
  return out;
}
function spanOf(dates: DateFact[]): [number, number] | undefined {
  const ys = dates.map((d) => yearOf({ edtf: d.edtf })).filter((y): y is number => y !== undefined);
  return ys.length ? [Math.min(...ys), Math.max(...ys)] : undefined;
}

export function compile(input: CompileInput): CompileOutput {
  const { profile } = input;
  const graph = compileGraph(input.entities, input.stubs, input.predicates);
  const adj = adjacency(graph.edges);
  const must = [...new Set([...input.signatures.map((s) => s.id).filter((x): x is string => !!x), ...input.expeditions.flatMap((x) => x.steps.flatMap((s) => (typeof s === "string" ? [s] : [s.id, ...(s.detours ?? [])])))])];
  const sel = select(graph, profile, must);
  const groups = cluster(sel, graph, profile);

  // The stops of a journey, as its record lists them: the ends of its legs in order, else its waypoints.
  const stopsOf = (id: string): string[] => {
    const e = graph.nodes.get(id)?.entity;
    const legs = Array.isArray(e?.legs) ? (e!.legs as { from?: string; to?: string }[]) : [];
    const way = Array.isArray(e?.waypoints) ? (e!.waypoints as { place?: string }[]) : [];
    const raw = legs.length ? legs.flatMap((l, i) => (i === 0 ? [l?.from, l?.to] : [l?.to])) : way.map((w) => w?.place);
    const out: string[] = [];
    for (const p of raw) if (typeof p === "string" && graph.nodes.has(p) && out[out.length - 1] !== p) out.push(p);
    return out.slice(0, 14);
  };
  const placed = layout(groups, input.signatures, profile.seed, stopsOf);
  const inWorld = (id: string) => placed.pos.has(id);
  /** a record whose very name is kept out of the ocean: one the museum marks as sensitive */
  const hidden = (id: string) => {
    const s = graph.nodes.get(id)?.entity?.sensitivity;
    return typeof s === "string" && s !== "none";
  };

  // ---- relationships of each record, ranked: those that lead somewhere in the ocean first, a spread of kinds,
  // the sourced before the unsourced, the surer before the less sure.
  const CONF: Record<string, number> = { high: 3, medium: 2, low: 1 };
  const rowsOf = (id: string): { rows: EdgeRow[]; total: number } => {
    const all = (adj.get(id) ?? []).filter(([e, inv]) => !hidden(inv ? e.from : e.to));
    const scored = all.map(([e, inv]) => {
      const other = inv ? e.from : e.to;
      const c = sel.chosen.get(other);
      const s = (inWorld(other) ? 1000 : 0) + (c ? c.score : 0) + (e.sources?.length ? 40 : 0) + (e.confidence ? CONF[e.confidence]! * 4 : 10) + (e.type === "related_to" ? -30 : 0);
      return { e, inv, other, s };
    });
    scored.sort((a, b) => b.s - a.s || (a.other < b.other ? -1 : a.other > b.other ? 1 : a.e.type < b.e.type ? -1 : 1));
    // a spread of kinds: take the best of each kind of relationship in turn
    const byType = new Map<string, typeof scored>();
    for (const x of scored) (byType.get(`${x.e.type}|${x.inv}`) ?? byType.set(`${x.e.type}|${x.inv}`, []).get(`${x.e.type}|${x.inv}`)!).push(x);
    const order: typeof scored = [];
    const queues = [...byType.values()];
    for (let round = 0; order.length < Math.min(EDGE_CAP, scored.length); round++) {
      let took = false;
      for (const q of queues) {
        const take = Math.max(1, round === 0 ? 2 : 3);
        for (let k = 0; k < take && q.length && order.length < EDGE_CAP; k++) { order.push(q.shift()!); took = true; }
      }
      if (!took) break;
    }
    order.sort((a, b) => b.s - a.s || (a.other < b.other ? -1 : 1));
    const rows: EdgeRow[] = order.map(({ e, inv, other }) => {
      const x: EdgeExtra = {};
      if (e.note) x.n = e.note;
      if (e.role) x.r = e.role;
      if (e.confidence) x.c = e.confidence;
      if (e.start) x.s = e.start;
      if (e.end) x.e = e.end;
      if (e.via) x.v = e.via;
      if (e.derived) x.d = 1;
      const row: EdgeRow = [e.type, other, inv ? 1 : 0, (e.sources ?? []).map(stripSource)];
      if (Object.keys(x).length) row.push(x);
      return row;
    });
    return { rows, total: all.length };
  };

  // ---- records
  const ids = [...placed.pos.keys()].sort((a, b) => (placed.clusterOf.get(a)! - placed.clusterOf.get(b)!) || (a < b ? -1 : 1));
  const chunks = new Map<string, Chunk>();
  const chunkOf = new Map<string, string>();
  const cited = new Set<string>();
  const cite = (s: string | undefined) => { if (s && input.sources.has(`source/${stripSource(s)}`)) cited.add(stripSource(s)); };
  const records = new Map<string, WorldRecord>();
  const outLabels = new Map<string, Set<string>>(); // chunk → ids the edges name that have no place in the ocean
  for (const id of ids) {
    const c: Chosen = sel.chosen.get(id)!;
    const e = c.entity;
    const p = placed.pos.get(id)!;
    const key = chunkKey(p[0], p[2]);
    chunkOf.set(id, key);
    const { rows, total } = rowsOf(id);
    const dates = e ? datesOf(e) : [];
    const rec: WorldRecord = { id, c: c.class, e: c.eco, p, a: c.archetype, t: placed.tier.get(id) ?? 0, cl: placed.clusterOf.get(id)!, r: e && (e.status as { review?: string } | undefined)?.review && (e.status as { review?: string }).review !== "draft" ? "p" : "d", s: e ? list(e.sources).map(stripSource) : [], n: total };
    if (e?.kind) rec.k = String(e.kind);
    if (e?.importance === 1 || e?.importance === 2) rec.i = e.importance;
    if (c.gap) rec.g = 1;
    if (dates.length) { rec.d = dates; const span = spanOf(dates); if (span) rec.y = span; }
    const coords = e?.coordinates;
    if (Array.isArray(coords) && typeof coords[0] === "number" && typeof coords[1] === "number") rec.ll = [coords[0], coords[1]];
    const f: Record<string, string | string[]> = {};
    if (e) {
      const roles = list(e.roles).slice(0, 4);
      if (roles.length) f.roles = roles;
      if (typeof e.domain === "string") f.domain = e.domain;
      const today = obj(e.era)?.status_today;
      if (typeof today === "string") f.today = today;
      const attribution = obj(e.attribution)?.status;
      if (typeof attribution === "string") f.attribution = attribution;
      const route = placed.routes.get(id);
      if (route) { f.stops = route.map((s) => s.place); f.route = route.map((s) => s.p.join(",")); }
      const ps = Array.isArray(e.perspectives) ? e.perspectives.length : 0;
      if (ps) rec.ps = ps;
    }
    if (Object.keys(f).length) rec.f = f;
    records.set(id, rec);
    const ch = chunks.get(key) ?? chunks.set(key, { key, recs: [], edges: {} }).get(key)!;
    ch.recs.push(rec);
    if (rows.length) ch.edges[id] = rows;
    for (const s of rec.s) cite(s);
    for (const d of dates) for (const s of d.sources ?? []) cite(s);
    for (const r of rows) {
      for (const s of r[3]) cite(s);
      if (!inWorld(r[1])) (outLabels.get(key) ?? outLabels.set(key, new Set()).get(key)!).add(r[1]);
    }
    for (const stop of (f.stops as string[] | undefined) ?? []) if (!inWorld(stop)) (outLabels.get(key) ?? outLabels.set(key, new Set()).get(key)!).add(stop);
  }

  // ---- text, in every language
  const entityOf = (id: string) => graph.nodes.get(id)?.entity;
  const stubOf = (id: string) => graph.nodes.get(id)?.stub;
  const labelIn = (id: string, lang: Lang): [string, string | undefined] => {
    const e = entityOf(id);
    const slug = id.split("/")[1] ?? id;
    const [label, from] = pickLabel(e?.label ?? stubOf(id)?.label, lang, slug, e?.names);
    // a name is not a sentence, but a mining slip has left a citation inside one or two: the name is shown without it
    return [/\{cite:|\[\[|\]\]/.test(label) ? cleanText(label, () => undefined).text : label, from];
  };
  const texts = new Map<string, ChunkText>(); // `${lang}/${chunk}`
  const labels = new Map<Lang, Labels>();
  let scaffolds = 0;
  let fallbacks = 0;
  /** marks a translation damaged, by language: reported so the records can be mended at their source */
  const brokenMarks: Record<string, number> = {};
  const brokenIn = new Set<string>();
  for (const lang of LANGS) {
    const lab: Labels = [];
    for (const id of ids) {
      const [l, ll] = labelIn(id, lang);
      lab.push(ll ? [l, ll] : l);
      const key = chunkOf.get(id)!;
      const ct = texts.get(`${lang}/${key}`) ?? texts.set(`${lang}/${key}`, { recs: {}, out: {} }).get(`${lang}/${key}`)!;
      const e = entityOf(id);
      const rt: RecordText = { l, s: "", c: [] };
      if (ll) rt.ll = ll;
      const labelFor = (other: string) => labelIn(other, lang)[0];
      const clean = (raw: string, textLang: string): { text: string; cites: Cite[] } => {
        const framed = input.stripScaffold(raw, textLang);
        if (framed.scaffold) scaffolds++;
        const c = cleanText(framed.text, labelFor);
        if (c.broken) { brokenMarks[lang] = (brokenMarks[lang] ?? 0) + c.broken; brokenIn.add(id); }
        for (const x of c.cites) cite(x[1]);
        return { text: c.text, cites: c.cites.filter((x) => input.sources.has(`source/${x[1]}`)) };
      };
      if (e) {
        const [raw, sl] = pickText(loc(e.summary), lang);
        const c = clean(raw, sl ?? lang);
        rt.s = c.text;
        rt.c = c.cites;
        if (sl) { rt.sl = sl; fallbacks++; }
        const issue = pickText(loc(e.issue) ?? loc(e.question), lang)[0];
        if (issue) rt.q = clean(issue, lang).text;
        const attribution = pickText(loc(obj(e.attribution)?.claim), lang)[0];
        if (attribution) {
          const c3 = clean(attribution, lang);
          rt.x = c3.text;
          if (c3.cites.length) rt.xc = c3.cites;
        }
        const ps: PerspectiveText[] = [];
        for (const raw of Array.isArray(e.perspectives) ? (e.perspectives as Record<string, unknown>[]) : []) {
          const [text] = pickText(loc(raw?.summary), lang);
          if (!text || typeof raw.tradition !== "string") continue;
          const c2 = clean(text, lang);
          const src = list(raw.sources).map(stripSource);
          for (const s of src) cite(s);
          ps.push({ tradition: raw.tradition, standing: typeof raw.standing === "string" ? raw.standing : undefined, text: c2.text, cites: c2.cites, sources: src });
        }
        if (ps.length) rt.ps = ps;
      } else {
        // a wanted record's note is the lane's own working line, in whatever language it was written
        const note = stubOf(id)?.note;
        if (note) {
          const c = cleanText(note, labelFor);
          for (const x of c.cites) cite(x[1]);
          if (c.text) rt.x = c.text;
          const noteCites = c.cites.filter((x) => input.sources.has(`source/${x[1]}`));
          if (noteCites.length) rt.xc = noteCites;
        }
      }
      ct.recs[id] = rt;
    }
    labels.set(lang, lab);
    for (const [key, set] of outLabels) {
      const ct = texts.get(`${lang}/${key}`)!;
      for (const other of [...set].sort()) ct.out[other] = labelIn(other, lang)[0];
    }
  }

  // ---- the Stacks: every cited source, shelved round the great hall, the primary sources nearest the door
  const hall = placed.signatures.find((s) => s.key === "great-hall");
  const KIND_ORDER: readonly string[] = ["primary", "secondary", "tertiary", "reference_data"];
  const citedSorted = [...cited].sort((a, b) => {
    const ka = KIND_ORDER.indexOf(String(input.sources.get(`source/${a}`)?.kind));
    const kb = KIND_ORDER.indexOf(String(input.sources.get(`source/${b}`)?.kind));
    return (ka < 0 ? 9 : ka) - (kb < 0 ? 9 : kb) || (a < b ? -1 : 1);
  });
  const spinePos = new Map<string, Vec3>();
  if (hall) {
    const shelf = shelve(citedSorted.length, hall.p, hall.yaw);
    citedSorted.forEach((id, i) => {
      const p = shelf[i]!;
      spinePos.set(id, p);
      const key = chunkKey(p[0], p[2]);
      const ch = chunks.get(key) ?? chunks.set(key, { key, recs: [], edges: {} }).get(key)!;
      const spine: Spine = [id, p[0], p[1], p[2], Math.max(0, KIND_ORDER.indexOf(String(input.sources.get(`source/${id}`)?.kind)))];
      (ch.spines ??= []).push(spine);
    });
  }
  const sourceCore = new Map<number, Record<string, SourceCore>>();
  const sourceText = new Map<string, Record<string, SourceText>>();
  for (const id of citedSorted) {
    const e = input.sources.get(`source/${id}`)!;
    const b = sourceBucket(id);
    const core: SourceCore = { id };
    if (typeof e.kind === "string") core.kind = e.kind;
    if (typeof e.type === "string") core.type = e.type;
    if (typeof e.title === "string") core.title = e.title;
    const authors = (Array.isArray(e.author) ? (e.author as Record<string, unknown>[]) : []).map((a) => [a?.given, a?.family].filter((x) => typeof x === "string" && x).join(" ") || (typeof a?.literal === "string" ? a.literal : "")).filter(Boolean);
    if (authors.length) core.author = authors.join("; ");
    const parts = (obj(e.issued)?.["date-parts"] as unknown[][] | undefined)?.[0];
    if (parts?.length) core.year = String(parts[0]);
    if (typeof e.publisher === "string") core.publisher = e.publisher;
    if (typeof e.URL === "string" && /^https:\/\//.test(e.URL)) core.url = e.URL;
    if (typeof e.DOI === "string") core.doi = e.DOI;
    if (typeof e.ISBN === "string") core.isbn = e.ISBN;
    if (typeof e.language === "string") core.language = e.language;
    if (typeof e.open_access === "boolean") core.open = e.open_access;
    if (typeof e.reliability_note === "string") core.note = e.reliability_note;
    const p = spinePos.get(id);
    if (p) core.p = p;
    (sourceCore.get(b) ?? sourceCore.set(b, {}).get(b)!)[id] = core;
    for (const lang of LANGS) {
      const [l, ll] = pickLabel(loc(e.label), lang, id, undefined);
      const [s, sl] = pickText(loc(e.summary), lang);
      const t: SourceText = { l: ll && core.title ? core.title : l };
      if (s) { t.s = cleanText(s, () => undefined).text; if (sl) t.sl = sl; }
      (sourceText.get(`${lang}/${b}`) ?? sourceText.set(`${lang}/${b}`, {}).get(`${lang}/${b}`)!)[id] = t;
    }
  }

  // ---- expeditions: every step must be a record of the ocean, and every step that claims an edge must have one
  const findEdge = (a: string, b: string): { e: Edge; inv: boolean } | undefined => {
    for (const [e, inv] of adj.get(a) ?? []) if ((inv ? e.from : e.to) === b) return { e, inv };
    return undefined;
  };
  const expeditions: Expedition[] = input.expeditions.map((x) => {
    const steps: ExpeditionStep[] = [];
    x.steps.forEach((raw, i) => {
      const s = typeof raw === "string" ? { id: raw } : raw;
      if (!inWorld(s.id)) throw new Error(`expedition ${x.key}: ${s.id} is not in the ocean`);
      const step: ExpeditionStep = { id: s.id };
      if (i > 0) {
        const prev = steps[i - 1]!.id;
        const found = findEdge(prev, s.id);
        if (found && !s.thematic) step.via = { type: found.e.type, inverse: found.inv, sources: (found.e.sources ?? []).map(stripSource) };
        else if (s.thematic) step.thematic = true;
        else throw new Error(`expedition ${x.key}: no edge of the museum's graph joins ${prev} and ${s.id}; mark the step thematic or choose another`);
      }
      const detours = (s.detours ?? []).filter((d) => {
        if (!inWorld(d)) throw new Error(`expedition ${x.key}: detour ${d} is not in the ocean`);
        if (!findEdge(s.id, d)) throw new Error(`expedition ${x.key}: no edge joins ${s.id} and its detour ${d}`);
        return true;
      });
      if (detours.length) step.detours = detours;
      steps.push(step);
    });
    return { key: x.key, steps };
  });

  // ---- index, route graph, manifest
  const chunkKeys = [...chunks.keys()].sort();
  const chunkNo = new Map(chunkKeys.map((k, i) => [k, i]));
  const forms = [...new Set([...records.values()].map((r) => r.a))].sort();
  const formNo = new Map(forms.map((f, i) => [f, i]));
  const index: WorldIndex = { ids, pos: [], chunk: [], meta: [], chunks: chunkKeys, forms, form: [] };
  const no = new Map<string, number>();
  ids.forEach((id, i) => {
    no.set(id, i);
    const r = records.get(id)!;
    index.form.push(formNo.get(r.a)!);
    index.pos.push(r.p[0], r.p[1], r.p[2]);
    index.chunk.push(chunkNo.get(chunkOf.get(id)!)!);
    index.meta.push(ECOS.indexOf(r.e) * 8 + r.t + (r.g ? 4 : 0));
  });
  const predicates = [...new Set(graph.edges.map((e) => e.type))].sort();
  const predNo = new Map(predicates.map((p, i) => [p, i]));
  const wg: WorldGraph = { predicates, edges: [] };
  let worldEdges = 0;
  for (const e of graph.edges) {
    const a = no.get(e.from);
    const b = no.get(e.to);
    if (a === undefined || b === undefined) continue;
    wg.edges.push(a, b, predNo.get(e.type)!);
    worldEdges++;
  }

  const files = new Map<string, unknown>();
  for (const key of chunkKeys) {
    const ch = chunks.get(key)!;
    ch.recs.sort((a, b) => (a.id < b.id ? -1 : 1));
    files.set(`chunks/${key}.json`, ch);
    for (const lang of LANGS) files.set(`text/${lang}/${key}.json`, texts.get(`${lang}/${key}`) ?? { recs: {}, out: {} });
  }
  for (let b = 0; b < SOURCE_BUCKETS; b++) {
    files.set(`sources/s${b}.json`, sourceCore.get(b) ?? {});
    for (const lang of LANGS) files.set(`srctext/${lang}/s${b}.json`, sourceText.get(`${lang}/${b}`) ?? {});
  }
  for (const lang of LANGS) files.set(`labels/${lang}.json`, labels.get(lang)!);
  files.set("index.json", index);
  files.set("graph.json", wg);
  // the names of the relationships, in the two languages the museum's registry gives them (the page's own string
  // tables carry the other five, drafted and marked as such)
  const predLabels: Record<string, { en: [string, string]; ar: [string, string] }> = {};
  for (const p of predicates) {
    const d = input.predicates[p]!;
    predLabels[p] = { en: [d.label.en ?? p, d.inverse_label.en ?? d.inverse], ar: [d.label.ar ?? d.label.en ?? p, d.inverse_label.ar ?? d.inverse_label.en ?? d.inverse] };
  }
  files.set("predicates.json", predLabels);

  const byEco: Record<string, number> = {};
  const byClass: Record<string, number> = {};
  let gaps = 0;
  for (const r of records.values()) {
    byEco[r.e] = (byEco[r.e] ?? 0) + 1;
    byClass[r.c] = (byClass[r.c] ?? 0) + 1;
    if (r.g) gaps++;
  }
  const manifest: CompileOutput["manifest"] = {
    format: "im.dive.world",
    version: 1,
    builtFrom: input.commit,
    commitDate: input.commitDate,
    profile: profile.name,
    seed: profile.seed,
    chunkSize: CHUNK_SIZE,
    counts: { records: ids.length, edges: worldEdges, sources: citedSorted.length, gaps, byEco, byClass, museumRecords: input.entities.length, museumEdges: graph.edges.length },
    clusters: placed.clusters.map((c) => ({ ...c, y: round2(c.y), r: round2(c.r) })),
    signatures: placed.signatures,
    expeditions,
    chunks: chunkKeys.map((key) => ({ key, n: chunks.get(key)!.recs.length, spines: chunks.get(key)!.spines?.length ?? 0 })),
    sourceBuckets: SOURCE_BUCKETS,
  };

  const whyCount: Record<string, number> = {};
  for (const w of sel.why.values()) whyCount[w] = (whyCount[w] ?? 0) + 1;
  const lonely = ids.filter((id) => !records.get(id)!.g && !(adj.get(id) ?? []).some(([e, inv]) => inWorld(inv ? e.from : e.to)));
  const report = {
    graph: { nodes: graph.nodes.size, edges: graph.edges.length, dropped: graph.dropped },
    notPlaced: whyCount,
    scaffoldsStripped: scaffolds,
    summaryFallbacks: fallbacks,
    brokenMarks,
    brokenMarkRecords: [...brokenIn].sort(),
    recordsWithoutAnInOceanNeighbour: lonely.length,
    clusters: placed.clusters.length,
  };
  return { files, manifest, report };
}
