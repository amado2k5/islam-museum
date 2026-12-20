// The Neo4j projection and its sync, without a database: what a compiled graph becomes, how capacity is judged,
// and what a sync run decides to do. (The loaded database itself is checked by workers/graph-api/test/live.test.mjs.)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadPredicates, p } from "../lib.js";
import { configFrom, Neo4jHttp, networkDiagnostic, parseEnv, queryUrl, retryDelayMs, splitStatements } from "./neo4j-http.js";
import {
  BOOKKEEPING_NODES, CLASS_PRIORITY, GRAPH_LANGS, KIND_LABELS, STRUCTURAL_TYPES, TIERS, capacity, capacityReport, centuryAh, cslNames, cslYear, flat,
  pascal, project, projectionFromLines, projectionLines, relType, trimToTier, yearsOf, type Projection,
} from "./projection.js";
import { massDelete, plan, sync, vocabulary } from "./sync-to-neo4j.js";

const node = (id: string, data: Record<string, any> = {}, extra: Record<string, any> = {}) => ({
  id, class: id.split("/")[0], slug: id.split("/")[1], label: { ar: `ع ${id}`, en: id }, summary: { ar: "ملخص", en: "Summary." }, stub: false,
  wings: [], regions: [], periods: [], tags: [], aliases: [], themes: [], data, prose: {}, degree: 0, contemporaries: [], updated: "2026-12-03", ...extra,
}) as any;
const edge = (from: string, to: string, type: string, extra: Record<string, any> = {}) => [
  { from, to, type, inverse: false, ...extra },
  { from: to, to: from, type: `${type}_inv`, inverse: true, ...extra },
];

const compiled = () => ({
  commit: "c0ffee", generated: "2026-12-03T00:00:00Z",
  nodes: [
    node("person/al-shafii", { born: { edtf: "0767", calendar: "julian" }, died: { edtf: "0820-01-20", hijri: "0204-07", calendar: "julian" }, gender: "male", traditions: ["sunni"], sources: ["source/tabaqat"], status: { review: "published" }, external_ids: { wikidata: "Q9333" } }),
    node("person/ahmad-ibn-hanbal", { died: { edtf: "0855", hijri: "0241-03-12" }, sources: ["source/tabaqat"] }),
    node("person/wanted", { note: "wanted" }, { stub: true, summary: {} }),
    node("group/shafii-madhhab", { kind: "madhhab" }),
    node("group/some-sect", { kind: "sect" }),
    node("work/al-risala", { kind: "book", genre: "lexicon", composed: { edtf: "0815~" } }),
    node("work/a-fatwa", { kind: "fatwa" }),
    node("concept/ijma", { kind: "term", perspectives: [
      { tradition: "sunni", id: "majority", standing: "main", stance: { ar: "حجة", en: "Binding" }, summary: { ar: "…", en: "…" }, holders: ["person/al-shafii", "person/not-in-graph"], sources: ["source/tabaqat"] },
      { tradition: "academic", summary: { en: "…" }, sources: ["source/tabaqat"] },
    ] }),
    node("concept/al-rahman", { kind: "divine-name" }),
    node("period/abbasid-early", { kind: "era", start: { edtf: "0750" }, end: { edtf: "0861" } }),
    node("place/gaza", {}, { coordinates: [31.5, 34.46] }),
    node("source/tabaqat", { title: "Tabaqat al-Fuqaha", author: [{ family: "al-Shirazi", given: "Abu Ishaq" }, { literal: "Ihsan Abbas" }], issued: { "date-parts": [[1981]] }, publisher: "Dar al-Ra'id", URL: "https://example.org/t", type: "book", ISBN: "978-0" }),
    node("passage/quran-1-1", { kind: "ayah" }),
  ],
  edges: [
    ...edge("person/ahmad-ibn-hanbal", "person/al-shafii", "student_of", { role: "صاحب", sources: ["source/tabaqat"] }),
    ...edge("person/al-shafii", "work/al-risala", "authored"),
    ...edge("person/al-shafii", "group/shafii-madhhab", "member_of"),
    ...edge("person/al-shafii", "place/gaza", "born_in", { sources: ["source/tabaqat"] }),
    ...edge("passage/quran-1-1", "concept/al-rahman", "mentions"),
    // two honours of one award in different years: parallel edges, both kept
    ...edge("work/al-risala", "person/al-shafii", "about", { start: { edtf: "1990" }, role: "winner" }),
    ...edge("work/al-risala", "person/al-shafii", "about", { start: { edtf: "1995" }, role: "winner" }),
    ...edge("work/al-risala", "person/al-shafii", "about", { start: { edtf: "1995" }, role: "winner" }),
    // an edge to a record that is not in the graph is left out
    ...edge("person/al-shafii", "person/ghost", "student_of"),
  ],
});

describe("project", () => {
  const pr = project(compiled());
  const byId = new Map(pr.nodes.map((n) => [n.id, n]));

  it("gives every record the Entity label, its class, and the kind labels a query asks for", () => {
    expect(byId.get("person/al-shafii")!.labels).toEqual(["Entity", "Person"]);
    expect(byId.get("person/wanted")!.labels).toEqual(["Entity", "Person", "Stub"]);
    expect(byId.get("group/shafii-madhhab")!.labels).toEqual(["Entity", "Group", "Madhhab"]);
    expect(byId.get("group/some-sect")!.labels).toEqual(["Entity", "Group", "Sect"]);
    expect(byId.get("work/al-risala")!.labels).toEqual(["Entity", "Work", "Lexicon"]);
    expect(byId.get("work/a-fatwa")!.labels).toEqual(["Entity", "Work", "Fatwa"]);
    expect(byId.get("concept/ijma")!.labels).toEqual(["Entity", "Concept", "Term"]);
    expect(byId.get("concept/al-rahman")!.labels).toEqual(["Entity", "Concept", "DivineName"]);
    expect(byId.get("period/abbasid-early")!.labels).toEqual(["Entity", "Period", "Era"]);
    for (const n of pr.nodes) for (const l of n.labels) expect(l).toMatch(/^[A-Z][A-Za-z0-9]*$/);
    for (const n of pr.nodes) for (const l of n.labels.slice(2)) expect(KIND_LABELS).toContain(l);
  });

  it("keeps names and summaries per language, and only the languages a record has", () => {
    const s = byId.get("person/al-shafii")!.props;
    expect(s.label_ar).toBe("ع person/al-shafii");
    expect(s.label_en).toBe("person/al-shafii");
    expect(s.summary_ar).toBe("ملخص");
    for (const l of GRAPH_LANGS.filter((x) => !["ar", "en"].includes(x))) expect(s).not.toHaveProperty(`label_${l}`);
    expect(byId.get("person/wanted")!.props).not.toHaveProperty("summary_en");
  });

  it("reads years: the record's own Hijri year when it has one, a derived one otherwise, and says which", () => {
    const s = byId.get("person/al-shafii")!.props;
    expect([s.birth_year_ce, s.death_year_ce, s.death_year_ah]).toEqual([767, 820, 204]);
    expect(s.birth_year_ah).toBe(150); // 767 CE, converted
    expect(s.ah_derived).toBe(true);
    expect(s.century_ah).toBe(3); // a person stands in the century of the death
    const a = byId.get("person/ahmad-ibn-hanbal")!.props;
    expect([a.death_year_ah, a.century_ah]).toEqual([241, 3]);
    expect(a).not.toHaveProperty("ah_derived");
    expect(byId.get("period/abbasid-early")!.props.century_ah).toBe(2);
    expect(yearsOf({ edtf: "0570" })).toEqual({ ce: 570, edtf: "0570" }); // before the Hijra: no AH year
    expect(yearsOf({ edtf: "-0500" }).ce).toBe(-500);
    expect(yearsOf(undefined)).toEqual({});
    expect([centuryAh(1), centuryAh(100), centuryAh(101), centuryAh(0), centuryAh(undefined)]).toEqual([1, 1, 2, undefined, undefined]);
  });

  it("carries provenance on the node: its sources, its review state, and a source's bibliographic fields", () => {
    expect(byId.get("person/al-shafii")!.props).toMatchObject({ sources: ["source/tabaqat"], review: "published", wikidata: "Q9333", gender: "male", traditions: ["sunni"], madhhab: ["group/shafii-madhhab"] });
    expect(byId.get("source/tabaqat")!.props).toMatchObject({ title: "Tabaqat al-Fuqaha", author: "Abu Ishaq al-Shirazi; Ihsan Abbas", issued_year: 1981, publisher: "Dar al-Ra'id", url: "https://example.org/t", source_type: "book", isbn: "978-0" });
    expect(byId.get("place/gaza")!.props).toMatchObject({ lat: 31.5, lon: 34.46 });
    expect(cslNames([{ family: "X", given: "" }])).toBe("X");
    expect(cslYear({})).toBeUndefined();
    expect(flat({ ar: "ع", en: "E" })).toBe("E");
  });

  it("writes each relation once, forward, with its own sources, and tells parallel edges apart", () => {
    expect(pr.rels.every((r) => /^[A-Z][A-Z0-9_]*$/.test(r.type))).toBe(true);
    expect(pr.rels.some((r) => r.type.endsWith("_INV"))).toBe(false);
    const s = pr.rels.find((r) => r.type === "STUDENT_OF")!;
    expect([s.from, s.to]).toEqual(["person/ahmad-ibn-hanbal", "person/al-shafii"]);
    expect(s.props).toMatchObject({ sources: ["source/tabaqat"], role: "صاحب", verified: true });
    expect(pr.rels.find((r) => r.type === "AUTHORED")!.props.verified).toBe(false);
    expect(pr.rels.filter((r) => r.type === "ABOUT").length).toBe(2); // 1990 and 1995; the repeated 1995 is one
    expect(new Set(pr.rels.map((r) => `${r.from}|${r.type}|${r.props.key}`)).size).toBe(pr.rels.length);
    expect(pr.rels.some((r) => r.to === "person/ghost")).toBe(false);
    expect(byId.get("person/al-shafii")!.props.degree).toBe(6);
  });

  it("makes each position of a perspectives block a node, with the holders the graph knows", () => {
    expect(pr.perspectives.map((x) => x.id)).toEqual(["concept/ijma#majority", "concept/ijma#p2"]);
    expect(pr.perspectives[0].props).toMatchObject({ of: "concept/ijma", position: 1, tradition: "sunni", standing: "main", stance_en: "Binding", stance_ar: "حجة", sources: ["source/tabaqat"] });
    expect(pr.perspectives[0].holders).toEqual(["person/al-shafii"]);
    expect(pr.perspectives[1].props).toMatchObject({ position: 2, tradition: "academic" });
  });

  it("is the same for the same graph, and a change shows in exactly the hashes it touches", () => {
    const again = project(compiled());
    expect(again.nodes.map((n) => [n.id, n.hash, n.outHash])).toEqual(pr.nodes.map((n) => [n.id, n.hash, n.outHash]));
    expect(pr.nodes.map((n) => n.id)).toEqual([...pr.nodes.map((n) => n.id)].sort());
    const c = compiled();
    c.nodes.find((n: any) => n.id === "place/gaza").label.en = "Gaza";
    const moved = new Map(project(c).nodes.map((n) => [n.id, n]));
    expect(moved.get("place/gaza")!.hash).not.toBe(byId.get("place/gaza")!.hash);
    expect(moved.get("place/gaza")!.outHash).toBe(byId.get("place/gaza")!.outHash);
    expect(moved.get("person/al-shafii")!.hash).toBe(byId.get("person/al-shafii")!.hash);
    const d = compiled();
    d.edges = d.edges.filter((e: any) => e.type !== "born_in" && e.type !== "born_in_inv");
    const cut = new Map(project(d).nodes.map((n) => [n.id, n]));
    expect(cut.get("person/al-shafii")!.outHash).not.toBe(byId.get("person/al-shafii")!.outHash);
    expect(cut.get("person/ahmad-ibn-hanbal")!.outHash).toBe(byId.get("person/ahmad-ibn-hanbal")!.outHash);
  });

  it("names relationship types only from predicate names", () => {
    expect(relType("student_of")).toBe("STUDENT_OF");
    for (const bad of ["Student_Of", "a b", "a|b", "", "a-b", "1a"]) expect(() => relType(bad)).toThrow();
    expect(pascal("divine-name")).toBe("DivineName");
  });

  it("the links that carry perspectives are not predicates in capitals (a path must never walk through a position)", () => {
    const predicates = loadPredicates();
    const taken = new Set(Object.entries(predicates).flatMap(([name, v]) => [name.toUpperCase(), String(v.inverse).toUpperCase()]));
    for (const t of STRUCTURAL_TYPES) expect(taken.has(t), `${t} collides with a predicate`).toBe(false);
  });

  it("survives a trip through a file, and refuses one that is cut short", () => {
    const lines = [...projectionLines(pr)];
    expect(projectionFromLines(lines)).toEqual(pr);
    expect(() => projectionFromLines(lines.slice(0, -1))).toThrow(/cut short/);
    expect(() => projectionFromLines(lines.slice(1))).toThrow(/no head line/);
  });
});

/** A projection of n nodes of one class and m relationships among them, as small as rows can be. */
function big(counts: Record<string, number>, rels: number, type = "MENTIONS"): Projection {
  const nodes: any[] = [];
  for (const [cls, n] of Object.entries(counts)) for (let i = 0; i < n; i += 1) nodes.push({ id: `${cls}/n${i}`, labels: ["Entity"], props: { class: cls, degree: i % 7 }, hash: "h", outHash: "o" });
  const out: any[] = [];
  for (let i = 0; i < rels; i += 1) out.push({ from: nodes[i % nodes.length].id, to: nodes[(i * 7 + 1) % nodes.length].id, type: i % 3 === 0 ? "STUDENT_OF" : type, props: { key: String(i) } });
  return { commit: "c", generated: "g", nodes, rels: out, perspectives: [] };
}

describe("capacity", () => {
  it("counts everything the database will hold: records, positions, their links and the bookkeeping nodes", () => {
    const c = capacity(project(compiled()), "free");
    expect(c.nodes).toBe(13 + 2 + BOOKKEEPING_NODES);
    expect(c.rels).toBe(7 + 2 + 1);
    expect(c.byType).toMatchObject({ ABOUT: 2, STUDENT_OF: 1, HAS_PERSPECTIVE: 2, HAS_HOLDER: 1 });
    expect(c.byClass.person).toBe(3);
    expect(c.status).toBe("ok");
    expect(() => capacity(project(compiled()), "platinum")).toThrow(/unknown tier/);
  });

  it("warns from 90% of either limit and says over past 100%", () => {
    expect(TIERS.free).toEqual({ nodes: 200_000, rels: 400_000 });
    expect(capacity(big({ person: 179_000 }, 10), "free").status).toBe("ok");
    expect(capacity(big({ person: 180_000 }, 10), "free").status).toBe("warn");
    expect(capacity(big({ person: 1_000 }, 360_000), "free").status).toBe("warn");
    expect(capacity(big({ person: 200_001 }, 10), "free").status).toBe("over");
    expect(capacity(big({ person: 200_001 }, 10), "professional").status).toBe("ok");
  });

  it("the alert states the exact counts and how to upgrade", () => {
    const over = capacity(big({ person: 150_000, passage: 60_000 }, 10), "free");
    const md = capacityReport(over, { nodes: 30_003, rels: 4, perspectives: 0 });
    expect(md).toMatch(/^> \[!CAUTION\]/);
    expect(md).toContain("the graph no longer fits");
    expect(md).toContain("Nodes 210,003 of 200,000 (105.0%)");
    expect(md).toContain("AuraDB Professional");
    expect(md).toContain("`NEO4J_TIER`");
    expect(md).toContain("30,003 nodes");
    expect(md).toContain("person 150,000, passage 60,000");
    expect(capacityReport(capacity(big({ person: 10 }, 5), "free"))).not.toContain("CAUTION");
  });

  it("a graph that does not fit is loaded as its priority subgraph, under the ceiling", () => {
    const whole = big({ passage: 120_000, source: 30_000, person: 60_000, work: 20_000 }, 50_000);
    const { projection: kept, dropped } = trimToTier(whole, "free");
    const after = capacity(kept, "free");
    expect(after.nodes).toBeLessThanOrEqual(180_000);
    expect(after.status).not.toBe("over");
    expect(after.byClass.person).toBe(60_000);
    expect(after.byClass.work).toBe(20_000);
    expect(after.byClass.source).toBe(30_000);
    expect(after.byClass.passage).toBe(180_000 - BOOKKEEPING_NODES - 110_000); // passages, last in priority, give way
    expect(dropped.nodes).toBe(230_000 - (180_000 - BOOKKEEPING_NODES));
    const ids = new Set(kept.nodes.map((n) => n.id));
    expect(kept.rels.every((r) => ids.has(r.from) && ids.has(r.to))).toBe(true);
    expect(CLASS_PRIORITY.indexOf("person")).toBeLessThan(CLASS_PRIORITY.indexOf("passage"));
  });

  it("when relationships are the limit, the ones that only mention go first", () => {
    const whole = big({ person: 50_000 }, 420_000);
    const { projection: kept } = trimToTier(whole, "free");
    expect(kept.rels.length).toBeLessThanOrEqual(360_000);
    expect(kept.rels.every((r) => r.type === "STUDENT_OF")).toBe(true);
    expect(kept.nodes.length).toBe(50_000);
  });

  it("a graph that fits is left alone", () => {
    const pr = project(compiled());
    const t = trimToTier(pr, "free");
    expect(t.projection).toBe(pr);
    expect(t.dropped).toEqual({ nodes: 0, rels: 0, perspectives: 0 });
  });
});

describe("sync", () => {
  const pr = project(compiled());

  it("an incremental run touches only what differs; a full one rewrites everything", () => {
    const remote = new Map(pr.nodes.map((n) => [n.id, { hash: n.hash, outHash: n.outHash }]));
    expect(plan(pr, remote, false)).toEqual({ upsert: [], relink: [], remove: [] });
    remote.set("place/gaza", { hash: "stale", outHash: pr.nodes.find((n) => n.id === "place/gaza")!.outHash });
    remote.set("person/al-shafii", { hash: pr.nodes.find((n) => n.id === "person/al-shafii")!.hash, outHash: "stale" });
    remote.delete("work/a-fatwa");
    remote.set("person/left-git", { hash: "x", outHash: "y" });
    const todo = plan(pr, remote, false);
    expect(todo.upsert.map((n) => n.id).sort()).toEqual(["place/gaza", "work/a-fatwa"]);
    expect(todo.relink.map((n) => n.id).sort()).toEqual(["person/al-shafii", "work/a-fatwa"]);
    expect(todo.remove).toEqual(["person/left-git"]);
    const full = plan(pr, remote, true);
    expect(full.upsert.length).toBe(pr.nodes.length);
    expect(full.relink.length).toBe(pr.nodes.length);
  });

  it("refuses to delete a large share of the database in one run", () => {
    expect(massDelete(50, 100)).toBe(false); // small databases and small removals pass
    expect(massDelete(51, 90_000)).toBe(false);
    expect(massDelete(1_801, 90_000)).toBe(true);
    expect(massDelete(90_000, 90_000)).toBe(true);
  });

  /** A database that records what it is told and holds `existing` ids. */
  function fakeDb(existing: string[] = []) {
    const calls: { statement: string; parameters: any }[] = [];
    return {
      calls,
      async run(statement: string, parameters: any = {}) {
        calls.push({ statement, parameters });
        if (statement.startsWith("MATCH (n:Entity) RETURN n.id AS id")) return { fields: [], values: [], rows: existing.map((id) => ({ id, hash: "old", outHash: "old" })) };
        return { fields: [], values: [], rows: [] };
      },
    } as any;
  }

  it("writes nodes, then edges and perspectives, then prunes, then records what the database stands for", async () => {
    const db = fakeDb();
    const res = await sync(db, pr, { full: false, batch: 5, allowMassDelete: false, mode: "incremental", vocabulary: { classes: {}, predicates: {} } });
    expect(res.nodesWritten).toBe(pr.nodes.length);
    expect(res.relsWritten).toBe(pr.rels.length);
    expect(res.perspectivesWritten).toBe(2);
    const text = db.calls.map((c: any) => c.statement);
    const first = (re: RegExp) => text.findIndex((s: string) => re.test(s));
    expect(first(/MERGE \(n:Entity \{id: row\.id\}\)/)).toBeLessThan(first(/MERGE \(a\)-\[r:[A-Z_]+ \{key: row\.key\}\]->\(b\)/));
    expect(first(/MERGE \(a\)-\[r:[A-Z_]+ \{key: row\.key\}\]->\(b\)/)).toBeLessThan(first(/WHERE r\.rev IS NULL OR r\.rev <> \$rev DELETE r/));
    expect(first(/SET n\.out_hash = row\.outHash/)).toBeGreaterThan(first(/DELETE r/));
    expect(first(/MERGE \(m:Meta \{id: 'sync'\}\)/)).toBeGreaterThan(first(/SET n\.out_hash/));
    expect(text.at(-1)).toMatch(/MERGE \(m:Meta \{id: 'vocabulary'\}\)/);
    // batches respect the size asked for, and nothing a record says is ever in statement text
    for (const c of db.calls) { if (c.parameters.rows) expect(c.parameters.rows.length).toBeLessThanOrEqual(5); expect(c.statement).not.toContain("al-shafii"); }
    // every node keeps its outgoing hash through a rewrite of its properties, and sheds stale kind labels
    const upsert = text.find((s: string) => /MERGE \(n:Entity/.test(s))!;
    expect(upsert).toMatch(/n\.out_hash AS kept SET n = row\.props SET n\.out_hash = kept/);
    for (const l of KIND_LABELS) expect(upsert).toContain(`n:${l}`);
    // edges are stamped with the run, so the prune can tell old from new
    const relCall = db.calls.find((c: any) => /MERGE \(a\)-\[r:STUDENT_OF/.test(c.statement));
    expect(relCall.parameters.rows[0].props.rev).toBe(res.rev);
  });

  it("a second run with nothing changed writes nothing but the two bookkeeping records", async () => {
    const db = fakeDb();
    db.run = async (statement: string, parameters: any = {}) => {
      db.calls.push({ statement, parameters });
      if (statement.startsWith("MATCH (n:Entity) RETURN n.id AS id")) return { rows: pr.nodes.map((n) => ({ id: n.id, hash: n.hash, outHash: n.outHash })) };
      return { rows: [] };
    };
    const res = await sync(db, pr, { full: false, batch: 2000, allowMassDelete: false, mode: "incremental", vocabulary: {} });
    expect([res.nodesWritten, res.relsWritten, res.relinked, res.removed]).toEqual([0, 0, 0, 0]);
    expect(db.calls.map((c: any) => c.statement).filter((s: string) => /MERGE|DELETE|SET /.test(s)).length).toBe(2);
  });

  it("stops before deleting when a short compile would empty the database", async () => {
    const ghosts = Array.from({ length: 5_000 }, (_, i) => `person/ghost-${i}`);
    const db = fakeDb(ghosts);
    await expect(sync(db, pr, { full: false, batch: 2000, allowMassDelete: false, mode: "incremental", vocabulary: {} })).rejects.toThrow(/refusing to delete 5000 of 5000/);
    expect(db.calls.length).toBe(1); // only the read: nothing was written or removed
    const allowed = fakeDb(ghosts);
    const res = await sync(allowed, pr, { full: false, batch: 2000, allowMassDelete: true, mode: "incremental", vocabulary: {} });
    expect(res.removed).toBe(5_000);
  });

  it("a run for one environment refuses a database stamped with the other", async () => {
    const stamped = (environment: string | null) => {
      const db = fakeDb();
      const run = db.run;
      db.run = async (statement: string, parameters: any = {}) => (statement.includes("RETURN m.environment AS environment") ? (db.calls.push({ statement, parameters }), { rows: [{ environment }] }) : run(statement, parameters));
      return db;
    };
    const opts = { full: false, batch: 2000, allowMassDelete: false, mode: "incremental", vocabulary: {} };
    const other = stamped("production");
    await expect(sync(other, pr, { ...opts, environment: "uat" })).rejects.toThrow(/belongs to the "production" environment, and this run is for "uat"/);
    expect(other.calls.length).toBe(1); // it stopped at the first read
    const fresh = stamped(null);
    await sync(fresh, pr, { ...opts, environment: "uat" });
    expect(fresh.calls.find((c: any) => /MERGE \(m:Meta \{id: 'sync'\}\)/.test(c.statement)).parameters.environment).toBe("uat");
    await expect(sync(stamped("uat"), pr, { ...opts, environment: "uat" })).resolves.toBeTruthy();
  });

  it("the vocabulary names every class and predicate from the files the site reads", () => {
    const v = vocabulary();
    const predicates = loadPredicates();
    expect(Object.keys(v.predicates).sort()).toEqual(Object.keys(predicates).sort());
    expect(v.predicates.student_of).toMatchObject({ inverse: "teacher_of" });
    expect(v.predicates.student_of.label.ar).toBeTruthy();
    expect(Object.keys(v.classes)).toContain("person");
    expect(Object.keys(v.classes).length).toBe(28);
    for (const l of GRAPH_LANGS) expect(v.classes.person[l], `class name for person in ${l}`).toBeTruthy();
  });
});

describe("the Query API client", () => {
  it("reads the credentials file Aura offers, comments and all", () => {
    const env = parseEnv("# Wait a few minutes before connecting using these details.\nNEO4J_URI=neo4j+s://abc123.databases.neo4j.io\nNEO4J_USERNAME=abc123\nNEO4J_PASSWORD=p=ss-w0rd\nNEO4J_DATABASE=abc123\nAURA_INSTANCEID=abc123\n\n");
    expect(configFrom(env)).toEqual({ uri: "neo4j+s://abc123.databases.neo4j.io", username: "abc123", password: "p=ss-w0rd", database: "abc123" });
    expect(() => configFrom({ NEO4J_URI: "x" })).toThrow(/NEO4J_URI and NEO4J_PASSWORD/);
  });

  it("names the environment and network cause when the instance cannot be reached", async () => {
    const down = (async () => { throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ENOTFOUND", syscall: "getaddrinfo", hostname: "abc123.databases.neo4j.io" } }); }) as typeof fetch;
    const db = new Neo4jHttp({ uri: "neo4j+s://abc123.databases.neo4j.io", username: "u", password: "p", database: "neo4j" }, down, 0, "uat");
    const message = await db.run("RETURN 1").then(() => "", (e: Error) => e.message);
    expect(message).toMatch(/could not reach the uat instance after 1 attempts \(ENOTFOUND, getaddrinfo\).*transient DNS\/Aura endpoint failure or a paused instance/);
    expect(message).not.toContain("abc123");
    expect(networkDiagnostic(new Error("connect abc123.databases.neo4j.io failed"), "abc123.databases.neo4j.io")).toBe("connect <instance> failed");
  });

  it("backs off long enough to ride out a brief endpoint blip, and preflights with one read", async () => {
    expect([1, 2, 3, 4, 5, 6].map(retryDelayMs)).toEqual([1_000, 2_000, 4_000, 8_000, 16_000, 30_000]);
    let calls = 0;
    const up = (async () => { calls += 1; return new Response(JSON.stringify({ data: { fields: ["ok"], values: [[1]] } }), { status: 200 }); }) as typeof fetch;
    await new Neo4jHttp({ uri: "neo4j+s://abc123.databases.neo4j.io", username: "u", password: "p", database: "neo4j" }, up, 0, "uat").preflight();
    expect(calls).toBe(1);
  });

  it("turns an instance address into its Query API address", () => {
    expect(queryUrl("neo4j+s://abc123.databases.neo4j.io", "neo4j")).toBe("https://abc123.databases.neo4j.io/db/neo4j/query/v2");
    expect(queryUrl("neo4j+s://abc123.databases.neo4j.io:7687", "abc123")).toBe("https://abc123.databases.neo4j.io/db/abc123/query/v2");
    expect(queryUrl("http://127.0.0.1:7474", "neo4j")).toBe("http://127.0.0.1:7474/db/neo4j/query/v2");
    expect(() => queryUrl("abc123.databases.neo4j.io", "neo4j")).toThrow();
    expect(() => queryUrl("https://x", "neo4j/../system")).toThrow(/not a database name/);
  });

  it("the schema file is idempotent statements, one per semicolon", () => {
    const statements = splitStatements(readFileSync(p("scripts", "graph", "schema.cypher"), "utf8"));
    expect(statements.length).toBeGreaterThanOrEqual(12);
    for (const s of statements) { expect(s).toMatch(/^CREATE (CONSTRAINT|INDEX|FULLTEXT INDEX) [a-z_]+ IF NOT EXISTS /); expect(s).not.toContain("//"); }
    expect(statements.some((s) => /REQUIRE n\.id IS UNIQUE/.test(s) && /\(n:Entity\)/.test(s))).toBe(true);
    const fulltext = statements.find((s) => s.startsWith("CREATE FULLTEXT INDEX"))!;
    for (const l of GRAPH_LANGS) expect(fulltext).toContain(`n.label_${l}`);
  });
});
