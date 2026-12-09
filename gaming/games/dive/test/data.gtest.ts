// The rules of DIVE's world compiler, checked on real records of the museum.
//
// The fixture is read from the repository at the commit under test: the records the signature landmarks stand for and
// the records their relations name, a few steps out. Nothing is invented for the test, so the assertions are about the
// compiler's rules (which edges it keeps, what it never places, where it stands a record), never about what a record
// says: a record may be rewritten tomorrow and these tests still hold.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { beforeAll, describe, expect, it } from "vitest";
import { CHUNK_SIZE, chunkKey, compile, type CompileInput, type CompileOutput } from "../src/data/compile";
import { adjacency, compileGraph, resolvePredicate } from "../src/data/graph";
import type { SignatureSource } from "../src/data/layout";
import { NEVER_CLASSES, neverPlaced } from "../src/data/policy";
import { SMALL } from "../src/data/select";
import { SECTORS, SUMMIT_RADIUS, Terrain, WORLD_RADIUS, baseHeight, ecoAt, layerOf, sectorAt, symbolicDepth, worldY } from "../src/data/terrain";
import { cleanText, pickLabel, pickText } from "../src/data/text";
import { ECOS, EDGE_CAP, LANGS, type Chunk, type ChunkText, type Entity, type Predicate, type WorldIndex } from "../src/data/types";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../../../..");
const READ: readonly string[] = ["person", "group", "polity", "event", "period", "journey", "place", "building", "object", "work", "concept", "language", "practice", "question", "invention", "sport"];
const yaml = <T>(file: string): T => JSON.parse(JSON.stringify(parse(readFileSync(file, "utf8")))) as T;
const record = (id: string): Entity | undefined => {
  const file = join(repo, "data", `${id}.yaml`);
  return existsSync(file) ? yaml<Entity>(file) : undefined;
};

const signatures = JSON.parse(readFileSync(join(here, "../data/signatures.json"), "utf8")) as SignatureSource[];
const predicates = yaml<Record<string, Predicate>>(join(repo, "schema", "predicates.yaml"));

/** The signature records and what their relations name, breadth first, at most `cap` records. */
function fixture(cap: number): { entities: Entity[]; sources: Map<string, Entity> } {
  const seen = new Map<string, Entity>();
  let frontier = signatures.map((s) => s.id).filter((x): x is string => !!x);
  for (let depth = 0; depth < 6 && frontier.length && seen.size < cap; depth++) {
    const next: string[] = [];
    for (const id of frontier) {
      if (seen.has(id) || seen.size >= cap || !READ.includes(id.split("/")[0]!)) continue;
      const e = record(id);
      if (!e) continue;
      seen.set(id, e);
      for (const r of Array.isArray(e.relations) ? e.relations : []) if (r && typeof r.target === "string") next.push(r.target);
    }
    frontier = [...new Set(next)].sort();
  }
  // the museum's order: class by class, records by name
  const entities = [...seen.values()].sort((a, b) => READ.indexOf(a.class) - READ.indexOf(b.class) || (a.id < b.id ? -1 : 1));
  const sources = new Map<string, Entity>();
  for (const e of entities)
    for (const s of Array.isArray(e.sources) ? e.sources : []) {
      if (typeof s !== "string" || sources.has(s) || sources.size >= 120) continue;
      const src = record(s);
      if (src) sources.set(s, src);
    }
  return { entities, sources };
}

let fx: ReturnType<typeof fixture>;
let input: CompileInput;
let out: CompileOutput;
beforeAll(() => {
  fx = fixture(420);
  input = { entities: fx.entities, stubs: [], predicates, sources: fx.sources, commit: "test", commitDate: "2026-12-08T00:00:00Z", profile: SMALL, signatures, expeditions: [], stripScaffold: (text) => ({ text: text ?? "", scaffold: false }) };
  out = compile(input);
});

describe("the fixture", () => {
  it("is made of real records of several classes", () => {
    expect(fx.entities.length).toBeGreaterThan(150);
    expect(new Set(fx.entities.map((e) => e.class)).size).toBeGreaterThanOrEqual(6);
    for (const e of fx.entities) expect(e.id).toBe(`${e.class}/${e.id.split("/")[1]}`);
  });
});

describe("the graph", () => {
  it("keeps only forward edges of the museum's own predicates, between known records, never a record to itself", () => {
    const g = compileGraph(fx.entities, [], predicates);
    expect(g.edges.length).toBeGreaterThan(100);
    const seen = new Set<string>();
    for (const e of g.edges) {
      expect(predicates[e.type], e.type).toBeDefined();
      expect(g.nodes.has(e.from)).toBe(true);
      expect(g.nodes.has(e.to)).toBe(true);
      expect(e.from).not.toBe(e.to);
      const k = `${e.from}|${e.to}|${e.type}`;
      expect(seen.has(k), k).toBe(false);
      seen.add(k);
      for (const s of e.sources ?? []) expect(typeof s).toBe("string");
    }
  });
  it("reads an edge written by its inverse name as the same fact from the other end", () => {
    const [name, p] = Object.entries(predicates).find(([n, q]) => q.inverse && q.inverse !== n && q.domain.length && q.range.length)!;
    const from = p.domain[0]!;
    const to = p.range[0]!;
    const forward = resolvePredicate(predicates, name, from, to);
    const inverse = resolvePredicate(predicates, p.inverse, to, from);
    expect(forward).toBeDefined();
    expect(inverse).toBeDefined();
    expect(forward!.canonical).toBe(name);
    expect(inverse!.canonical).toBe(name);
    expect(forward!.reversed).toBe(false);
    expect(inverse!.reversed).toBe(true);
    expect(resolvePredicate(predicates, "no-such-predicate", from, to)).toBeUndefined();
  });
  it("lists every edge at both of its ends", () => {
    const g = compileGraph(fx.entities, [], predicates);
    const adj = adjacency(g.edges);
    let n = 0;
    for (const rows of adj.values()) n += rows.length;
    expect(n).toBe(g.edges.length * 2);
    const e = g.edges[0]!;
    expect(adj.get(e.from)!.some(([x, inv]) => x === e && !inv)).toBe(true);
    expect(adj.get(e.to)!.some(([x, inv]) => x === e && inv)).toBe(true);
  });
  it("lets a former id of a record lead to the record", () => {
    const a: Entity = { id: "place/new-name", class: "place", aliases: ["place/old-name"] };
    const b: Entity = { id: "person/someone", class: "person", relations: [{ type: "born_in", target: "place/old-name" }] };
    const g = compileGraph([b, a], [], predicates);
    expect(g.aliasOwner.get("place/old-name")).toBe("place/new-name");
    if (predicates.born_in) expect(g.edges.some((e) => e.from === "person/someone" && e.to === "place/new-name")).toBe(true);
  });
});

describe("what is never an object of the ocean", () => {
  const person = (extra: Record<string, unknown>): Entity => ({ id: "person/x", class: "person", ...extra });
  it("refuses scripture, attributed speech and the classes of the museum's other doors", () => {
    for (const c of NEVER_CLASSES) expect(neverPlaced({ id: `${c}/x`, class: c })).toBe("class");
    expect(neverPlaced({ id: "work/quran", class: "work", kind: "book" })).toBe("sacred");
    expect(neverPlaced({ id: "work/x", class: "work", kind: "book", genre: ["tafsir"] })).toBe("sacred");
    expect(neverPlaced({ id: "work/x", class: "work", kind: "fatwa" })).toBe("ruling-or-preaching");
    expect(neverPlaced({ id: "work/x", class: "work", kind: "book" })).toBeNull();
  });
  it("refuses prophets, the Prophet's family, Companions and anyone of the prophetic era", () => {
    for (const role of ["prophet", "prophet-figure", "companion", "family-of-the-prophet"]) expect(neverPlaced(person({ roles: [role], died: { edtf: "0650" } }))).toBe("sacred");
    expect(neverPlaced(person({ story_roles: [{ role: "companion" }], died: { edtf: "0650" } }))).toBe("sacred");
    expect(neverPlaced(person({ periods: ["period/prophetic-era"], died: { edtf: "0650" } }))).toBe("sacred");
    expect(neverPlaced(person({ being: "angel" }))).toBe("sacred");
  });
  it("profiles no living or recent person, and nobody whose record cannot show they are historical", () => {
    expect(neverPlaced(person({ died: { edtf: "1037" } }))).toBeNull();
    expect(neverPlaced(person({ died: { edtf: "1975" } }))).toBe("living-or-recent");
    expect(neverPlaced(person({ born: { edtf: "1960" } }))).toBe("living-or-recent");
    expect(neverPlaced(person({}))).toBe("undated");
    expect(neverPlaced(person({ periods: ["period/modern-era"] }))).toBe("undated");
    expect(neverPlaced(person({ periods: ["period/abbasid-era"] }))).toBeNull();
  });
  it("refuses sanctuaries, sensitive records, rulings and war", () => {
    expect(neverPlaced({ id: "place/x", class: "place", tags: ["places-sanctuaries"] })).toBe("sacred");
    expect(neverPlaced({ id: "building/x", class: "building", kind: "mosque" })).toBe("sacred");
    expect(neverPlaced({ id: "building/x", class: "building", kind: "library" })).toBeNull();
    expect(neverPlaced({ id: "place/x", class: "place", sensitivity: "high" })).toBe("sensitivity");
    expect(neverPlaced({ id: "concept/x", class: "concept", kind: "legal" })).toBe("ruling-or-doctrine");
    expect(neverPlaced({ id: "concept/x", class: "concept", kind: "scientific", themes: ["creed"] })).toBe("ruling-or-doctrine");
    expect(neverPlaced({ id: "event/x", class: "event", kind: "battle" })).toBe("conflict");
    expect(neverPlaced({ id: "invention/x", class: "invention", domain: "military" })).toBe("conflict");
    expect(neverPlaced({ id: "practice/x", class: "practice", kind: "worship" })).toBe("worship");
  });
  it("holds for every record the compiler placed", () => {
    const byId = new Map(fx.entities.map((e) => [e.id, e]));
    const index = out.files.get("index.json") as WorldIndex;
    expect(index.ids.length).toBeGreaterThan(20);
    for (const id of index.ids) {
      const e = byId.get(id);
      if (e) expect(neverPlaced(e), id).toBeNull();
    }
  });
});

describe("the text a visitor reads", () => {
  it("takes citations out of the sentence and keeps where each stood", () => {
    const c = cleanText("He was born in Basra {cite:ibn-khallikan p.9} and wrote on optics {cite:sabra-1989 vol.1, p.3}.", () => undefined);
    expect(c.text).toBe("He was born in Basra and wrote on optics.");
    expect(c.cites).toEqual([[20, "ibn-khallikan", "p.9"], [40, "sabra-1989", "vol.1, p.3"]]);
    expect(c.text.slice(0, c.cites[0]![0])).toBe("He was born in Basra");
    expect(c.text.slice(0, c.cites[1]![0])).toBe("He was born in Basra and wrote on optics");
  });
  it("turns links into words and lists the records they name", () => {
    const c = cleanText("See [[work/kitab-al-manazir|the Book of Optics]] and [[place/basra]] and [[place/no-label]].", (id) => (id === "place/basra" ? "Basra" : undefined));
    expect(c.text).toBe("See the Book of Optics and Basra and no label.");
    expect(c.links).toEqual(["work/kitab-al-manazir", "place/basra", "place/no-label"]);
  });
  it("never prints the pipeline's sourcing notes, and leaves no stray space", () => {
    const c = cleanText("  A fact (needs_source: check the page) stands here  ,  and another needs_source {cite:x p.2} .", () => undefined);
    expect(c.text).not.toMatch(/needs_source/);
    expect(c.text).not.toMatch(/ {2}| [.,]/);
    expect(c.text.startsWith("A fact")).toBe(true);
    for (const [at] of c.cites) expect(at).toBeGreaterThanOrEqual(0), expect(at).toBeLessThanOrEqual(c.text.length);
  });
  it("takes off a mark a translation damaged, and keeps every later citation in its place", () => {
    const c = cleanText("Yemin etti {cite:History-Khulafa-1434, s. 408} ve öldü {cite:suyuti-1434 s. 409}. Bkz. [[فرانسس/فرانسس-ای|فرانسس اول]] ve [[Place/Basra]].", () => undefined);
    expect(c.text).toBe("Yemin etti ve öldü. Bkz. فرانسس اول ve Place/Basra.");
    expect(c.cites).toEqual([[18, "suyuti-1434", "s. 409"]]);
    expect(c.text.slice(0, 18)).toBe("Yemin etti ve öldü");
    expect(c.broken).toBe(3);
    expect(cleanText("A sound line {cite:a p.1}.", () => undefined).broken).toBe(0);
    const d = cleanText("ve [[iş/al-tahbir|Al-Tahbir|Al-Tahbir]' vardır. Al-Mu'jam]] ile [[ açık {cite:a-b p.2}.", () => undefined);
    expect(d.text).not.toMatch(/\[\[|\]\]|\{cite/);
    expect(d.cites).toEqual([[d.text.length - 1, "a-b", "p.2"]]);
  });
  it("closes a citation its writer left open, and gives the swallowed sentence back to the text", () => {
    // as in person/yazid-ibn-al-walid: the first mark is never closed, and the second is closed twice
    const c = cleanText("He drew them near {cite:tarikh-khulafa p. 408-409, and he was called the Lesser {cite:muruj-al-dhahab p. 204}}, and he died.", () => undefined);
    expect(c.text).toBe("He drew them near, and he was called the Lesser, and he died.");
    expect(c.cites).toEqual([[17, "tarikh-khulafa", "p. 408-409"], [47, "muruj-al-dhahab", "p. 204"]]);
    expect(c.broken).toBe(1);
    const ar = cleanText("وقرب أصحاب غيلان {cite:tarikh-khulafa ص ٤٠٨، وكان يزيد أحول {cite:muruj p. 204}}.", () => undefined);
    expect(ar.text).toBe("وقرب أصحاب غيلان، وكان يزيد أحول.");
    expect(ar.cites.map((x) => [x[1], x[2]])).toEqual([["tarikh-khulafa", "ص ٤٠٨"], ["muruj", "p. 204"]]);
    // a mark closed late by a stray brace, with no second mark inside it
    const late = cleanText("It was built in that year {cite:yaqut-buldan p. 12, and the town grew round it until the river moved, as the geographers say}.", () => undefined);
    expect(late.text).toBe("It was built in that year, and the town grew round it until the river moved, as the geographers say.");
    expect(late.cites).toEqual([[25, "yaqut-buldan", "p. 12"]]);
    // a translation that damaged the id of an open mark loses the citation, and nothing of the sentence
    const tr = cleanText("yakınlaştırdı {cite:History-Khulafa-1434, s. 408-409. Yezid sağlam bir adamdı {cite:muruj p. 204}}.", () => undefined);
    expect(tr.text).toBe("yakınlaştırdı. Yezid sağlam bir adamdı.");
    expect(tr.cites.map((x) => x[1])).toEqual(["muruj"]);
  });
  it("keeps Arabic text and its isolated parentheses exactly", () => {
    const raw = "وُلد في البصرة ⁦(العراق)⁩ {cite:ibn-khallikan ص ٩}.";
    const c = cleanText(raw, () => undefined);
    expect(c.text).toBe("وُلد في البصرة ⁦(العراق)⁩.");
    expect(c.cites).toEqual([[c.text.length - 1, "ibn-khallikan", "ص ٩"]]);
  });
  it("says which language a label or a text is really in when it falls back", () => {
    expect(pickLabel({ ar: "بغداد", en: "Baghdad" }, "ar", "baghdad")).toEqual(["بغداد", undefined]);
    expect(pickLabel({ ar: "بغداد", en: "Baghdad" }, "tr", "baghdad")).toEqual(["Baghdad", "en"]);
    expect(pickLabel({ ar: "بغداد", en: "Baghdad" }, "ur", "baghdad")).toEqual(["بغداد", "ar"]);
    expect(pickLabel({}, "fr", "bayt-al-hikma")).toEqual(["Bayt Al Hikma", "en"]);
    expect(pickText({ en: "text" }, "id")).toEqual(["text", "en"]);
    expect(pickText({ ar: "نص" }, "es")).toEqual(["نص", "ar"]);
    expect(pickText({ fr: "texte", en: "text" }, "fr")).toEqual(["texte", undefined]);
  });
});

describe("the shape of the ocean", () => {
  it("is one floor for the compiler and the page: seeded, below the surface, deeper slope by slope", () => {
    for (const [x, z] of [[0, 0], [300, 400], [-900, 250], [1500, -1200], [-40, -1900]] as const) {
      expect(baseHeight(x, z, 7)).toBe(baseHeight(x, z, 7));
      expect(baseHeight(x, z, 7)).toBeLessThanOrEqual(-6);
    }
    expect(baseHeight(0, 0, 1)).not.toBe(baseHeight(900, 0, 1));
    const depthAt = (eco: string) => {
      const s = SECTORS.find((q) => q.eco === eco)!;
      const a = (s.angle * Math.PI) / 180;
      return baseHeight(Math.cos(a) * 900, Math.sin(a) * 900, 20261208);
    };
    expect(depthAt("reef")).toBeGreaterThan(depthAt("inv"));
    expect(depthAt("inv")).toBeGreaterThan(depthAt("lib"));
    expect(depthAt("lib")).toBeGreaterThan(depthAt("abyss"));
  });
  it("names the slope of every point, and the summit as the arrival water", () => {
    expect(ecoAt(0, 0)).toBe("surface");
    expect(ecoAt(SUMMIT_RADIUS * 0.5, 0)).toBe("surface");
    for (const s of SECTORS) {
      const a = (s.angle * Math.PI) / 180;
      expect(ecoAt(Math.cos(a) * 800, Math.sin(a) * 800)).toBe(s.eco);
      expect(sectorAt(Math.cos(a) * 800, Math.sin(a) * 800).blend).toBeCloseTo(0, 5);
    }
  });
  it("keeps the reef a living floor: a garden eases its ground, a landmark levels only its court, the eras level nothing", () => {
    // (the founder's correction of 8 December 2026: the seabed is not a display floor)
    const garden = { key: "reef:t", e: "reef" as const, x: 60, z: 330, y: -30, r: 40, n: 3 };
    const eased = new Terrain(5, [garden]);
    const natural = baseHeight(60, 330, 5);
    expect(eased.height(60, 330)).toBeCloseTo(natural + (garden.y - natural) * 0.55, 6);
    expect(eased.height(60 + 80, 330)).toBe(baseHeight(140, 330, 5));
    const court = { key: "sig:t", e: "reef" as const, x: 0, z: 340, y: -17, r: 95, n: 1 };
    const levelled = new Terrain(5, [court]);
    expect(levelled.height(0, 340)).toBeCloseTo(-17, 6);
    // (level to the corners of its court, 10.6 m from the middle, and no farther: since 9 December 2026 the reef's own
    // ground is whole again 27 m off; it had been levelled to 30 m and eased to 54, a parade ground on the reef flat)
    expect(levelled.height(8.6, 340 + 6.2)).toBeCloseTo(-17, 6);
    expect(levelled.height(20, 350)).not.toBeCloseTo(-17, 1);
    expect(levelled.height(0, 340 + 28)).toBe(baseHeight(0, 368, 5));
    expect(levelled.height(0, 340 + 60)).toBe(baseHeight(0, 400, 5));
    const eras = { key: "surface:eras", e: "surface" as const, x: 0, z: 0, y: -40, r: 96, n: 13 };
    expect(new Terrain(5, [eras]).height(10, 10)).toBe(baseHeight(10, 10, 5));
  });
  it("gives the reef a terrace in the light, a fore-reef, a wall and relief at more than one scale", () => {
    // the profile along the reef's own bearing, averaged across the slope so that one mound or groove does not decide it
    const mean = (r: number) => { let sum = 0; for (let k = -10; k <= 10; k++) { const a = Math.PI / 2 + k * 0.012; sum += baseHeight(Math.cos(a) * r, Math.sin(a) * r, 5); } return sum / 21; };
    // the flat lies in the light (the sun still has its red there) and well under the waves
    expect(mean(300)).toBeGreaterThan(-15);
    expect(mean(300)).toBeLessThan(-6);
    // the crest is the shallowest ground of the reef
    expect(mean(430)).toBeGreaterThan(mean(300));
    expect(mean(500)).toBeLessThan(mean(400) - 4);
    expect(mean(600)).toBeLessThan(mean(520) - 18);
    // the terrace is not a plane: within a hundred metres of the rosette the ground rises and falls by metres
    let lo = 0;
    let hi = -1e9;
    for (let x = -100; x <= 100; x += 2) for (let z = 240; z <= 440; z += 2) { const y = baseHeight(x, z, 5); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    expect(hi - lo).toBeGreaterThan(6);
    expect(hi).toBeLessThanOrEqual(-3.5);
  });
  it("levels the ground of a cluster and leaves the floor beyond it alone", () => {
    const c = { key: "t", e: "city" as const, x: 600, z: 340, y: -70, r: 40, n: 3 };
    const t = new Terrain(5, [c]);
    expect(t.height(600, 340)).toBeCloseTo(-70, 6);
    expect(t.height(600 + 30, 340)).toBeCloseTo(-70, 6);
    expect(t.height(600 + 200, 340)).toBe(baseHeight(800, 340, 5));
    const n = t.normal(600, 340);
    expect(n[1]).toBeCloseTo(1, 6);
    expect(Math.hypot(...n)).toBeCloseTo(1, 9);
  });
  it("reads a symbolic depth that only grows going down, and gives the height back", () => {
    let last = -1;
    for (let y = 0; y >= -460; y -= 7) {
      const s = symbolicDepth(y);
      expect(s).toBeGreaterThan(last);
      last = s;
      expect(worldY(s)).toBeCloseTo(y, 6);
    }
    expect(symbolicDepth(0)).toBe(0);
    expect(symbolicDepth(5)).toBe(0);
    expect(layerOf(symbolicDepth(-10))).toBe("surface");
    expect(layerOf(symbolicDepth(-60))).toBe("coral");
    expect(layerOf(symbolicDepth(-150))).toBe("twilight");
    expect(layerOf(symbolicDepth(-250))).toBe("archives");
    expect(layerOf(symbolicDepth(-400))).toBe("abyss");
  });
});

describe("a compiled ocean", () => {
  const chunksOf = (o: CompileOutput): Chunk[] => [...o.files].filter(([p]) => p.startsWith("chunks/")).map(([, v]) => v as Chunk);
  it("is the same ocean every time it is compiled from the same records", () => {
    const again = compile({ ...input, entities: fx.entities.map((e) => JSON.parse(JSON.stringify(e)) as Entity) });
    expect([...again.files.keys()]).toEqual([...out.files.keys()]);
    for (const [path, value] of out.files) expect(JSON.stringify(again.files.get(path)), path).toBe(JSON.stringify(value));
    expect(JSON.stringify(again.manifest)).toBe(JSON.stringify(out.manifest));
  });
  it("stands every record inside the charted ocean, below the surface, in the chunk that lists it", () => {
    const m = out.manifest;
    expect(m.format).toBe("im.dive.world");
    expect(m.chunkSize).toBe(CHUNK_SIZE);
    const terrain = new Terrain(m.seed, m.clusters);
    let n = 0;
    for (const ch of chunksOf(out)) {
      for (const r of ch.recs) {
        n++;
        expect(chunkKey(r.p[0], r.p[2]), r.id).toBe(ch.key);
        expect(Math.hypot(r.p[0], r.p[2])).toBeLessThan(WORLD_RADIUS);
        expect(r.p[1]).toBeLessThan(0);
        expect(ECOS).toContain(r.e);
        expect(m.clusters[r.cl], r.id).toBeDefined();
        expect(m.clusters[r.cl]!.e).toBe(r.e);
        // a record stands on the floor the page draws; the eras alone float, in their ring over the summit
        if (r.e !== "surface" && r.t !== 3) expect(Math.abs(r.p[1] - terrain.height(r.p[0], r.p[2])), r.id).toBeLessThan(0.11);
        // and on its own slope of the mountain
        if (r.e !== "surface") expect(ecoAt(m.clusters[r.cl]!.x, m.clusters[r.cl]!.z), r.id).toBe(r.e);
      }
    }
    expect(n).toBe(m.counts.records);
    expect(n).toBe((out.files.get("index.json") as WorldIndex).ids.length);
  });
  it("gives every cluster ground of its own", () => {
    const cs = out.manifest.clusters.filter((c) => c.e !== "surface");
    expect(cs.length).toBeGreaterThan(8);
    for (let i = 0; i < cs.length; i++)
      for (let j = i + 1; j < cs.length; j++) {
        const a = cs[i]!;
        const b = cs[j]!;
        expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.key} and ${b.key}`).toBeGreaterThanOrEqual(a.r + b.r + 15.8);
      }
  });
  it("keeps two records of a cluster from standing in one another", () => {
    const all = chunksOf(out).flatMap((c) => c.recs).filter((r) => r.e !== "surface");
    const byCluster = new Map<number, typeof all>();
    for (const r of all) (byCluster.get(r.cl) ?? byCluster.set(r.cl, []).get(r.cl)!).push(r);
    for (const recs of byCluster.values())
      for (let i = 0; i < recs.length; i++)
        for (let j = i + 1; j < recs.length; j++) expect(Math.hypot(recs[i]!.p[0] - recs[j]!.p[0], recs[i]!.p[2] - recs[j]!.p[2]), `${recs[i]!.id} and ${recs[j]!.id}`).toBeGreaterThan(3);
  });
  it("sends each record's relationships as the museum's predicates, capped, with the other end named", () => {
    const index = out.files.get("index.json") as WorldIndex;
    const placed = new Set(index.ids);
    let rows = 0;
    for (const ch of chunksOf(out)) {
      const text = out.files.get(`text/en/${ch.key}.json`) as ChunkText;
      for (const [id, list] of Object.entries(ch.edges)) {
        expect(placed.has(id)).toBe(true);
        expect(list.length).toBeLessThanOrEqual(EDGE_CAP);
        for (const [type, other, inverse, sources] of list) {
          rows++;
          expect(predicates[type], type).toBeDefined();
          expect([0, 1]).toContain(inverse);
          expect(other).not.toBe(id);
          for (const s of sources) expect(s.startsWith("source/")).toBe(false);
          // a record that has no place in the ocean still has a name to show and a museum page to open
          if (!placed.has(other)) expect(text.out[other], `${id} → ${other}`).toBeTruthy();
        }
      }
    }
    expect(rows).toBeGreaterThan(50);
  });
  it("writes every record's text in all seven languages, with a label in each", () => {
    const index = out.files.get("index.json") as WorldIndex;
    for (const lang of LANGS) {
      const labels = out.files.get(`labels/${lang}.json`) as unknown[];
      expect(labels.length).toBe(index.ids.length);
      for (const ch of out.manifest.chunks.filter((c) => c.n > 0)) {
        const text = out.files.get(`text/${lang}/${ch.key}.json`) as ChunkText;
        expect(text, `${lang}/${ch.key}`).toBeDefined();
        for (const t of Object.values(text.recs)) {
          expect(t.l.length).toBeGreaterThan(0);
          for (const shown of [t.s, t.q ?? "", t.x ?? "", ...(t.ps ?? []).map((p) => p.text)]) expect(shown).not.toMatch(/\{cite:|\[\[|needs_source/);
          for (const [at] of t.c) expect(at).toBeLessThanOrEqual(t.s.length);
          for (const [at] of t.xc ?? []) expect(at).toBeLessThanOrEqual((t.x ?? "").length);
        }
      }
    }
  });
  it("keeps the index in step with the chunks", () => {
    const index = out.files.get("index.json") as WorldIndex;
    expect(index.pos.length).toBe(index.ids.length * 3);
    expect(new Set(index.ids).size).toBe(index.ids.length);
    const where = new Map(chunksOf(out).flatMap((c) => c.recs.map((r) => [r.id, [c.key, r] as const])));
    index.ids.forEach((id, i) => {
      const [key, r] = where.get(id)!;
      expect(index.chunks[index.chunk[i]!]).toBe(key);
      expect([index.pos[i * 3], index.pos[i * 3 + 1], index.pos[i * 3 + 2]]).toEqual(r.p);
      expect(index.meta[i]).toBe(ECOS.indexOf(r.e) * 8 + r.t + (r.g ? 4 : 0));
      expect(index.forms[index.form[i]!]).toBe(r.a);
    });
  });
});
