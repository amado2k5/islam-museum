import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { deriveQuoteEdges, entitySpan } from "./build-graph.js";
import { loadEntities, loadPredicates, p, type Entity } from "./lib.js";
import { validateAll } from "./validate.js";

const schema = (name: string) => JSON.parse(readFileSync(p("schema", `${name}.schema.json`), "utf8"));
const predicates = loadPredicates();
const records = loadEntities({ shared: true }).map(({ entity }) => entity);
const source = records.find((e) => e.class === "source")!.id;
const person = records.find((e) => e.class === "person")!.id;
const place = records.find((e) => e.class === "place")!.id;
const event = records.find((e) => e.class === "event")!.id;

const baseQuote = (): Entity => ({
  id: "quote/validator-probe",
  class: "quote",
  label: { ar: "قول اختبار", en: "Test quote", ur: "آزمائشی قول" },
  summary: { ar: "قول للاختبار.", en: "A quote for testing.", ur: "آزمائش کے لیے قول۔" },
  text: { original: { lang: "ar", text: "إنما الأعمال بالنيات" } },
  attributions: [{ entity: person, standing: "established", confidence: "high", rank: 1, sources: [source] }],
  delivery: {
    mode: "spoken",
    date: { edtf: "0622", hijri: "0001", calendar: "julian", precision: "year", status: "tradition" },
    place,
    audience: [{ entity: person, role: "audience", sources: [source] }],
    occasion: { ar: "مناسبة.", en: "Occasion.", ur: "موقع۔" },
  },
  attestations: [{ source, form: "verbatim", locator: "test" }],
  sources: [source],
  provenance: { source: "fixture", generated_by: "test", model: "test", run: "quotes-test" },
  status: { review: "draft", completeness: 1 },
});

describe("quote class", () => {
  it("is registered in the base and class schemas", () => {
    expect(schema("_base").properties.class.enum).toContain("quote");
    expect(schema("quote").required).toEqual(expect.arrayContaining(["text", "attributions"]));
    expect(schema("quote").properties.attributions.items.properties.standing.enum).toEqual(["established", "traditional", "disputed", "misattributed", "unknown"]);
    expect(schema("person").properties.name_parts).toBeDefined();
    expect(schema("passage").properties.headwords).toBeDefined();
  });

  it("derives attribution and audience edges once, forward and inverse", () => {
    const q = baseQuote();
    const ids = new Set([q.id, person]);
    const edges = deriveQuoteEdges([q], predicates, ids);
    const forward = edges.find((e) => e.from === q.id && e.to === person && e.type === "quote_attributed_to");
    const inverse = edges.find((e) => e.from === person && e.to === q.id && e.type === "attributed_quotes");
    const audience = edges.find((e) => e.from === q.id && e.to === person && e.type === "quote_addressed_to");
    expect(forward).toMatchObject({ inverse: false, derived: true, role: "established", confidence: "high" });
    expect(inverse).toMatchObject({ inverse: true, derived: true, role: "established" });
    expect(audience).toMatchObject({ inverse: false, derived: true, role: "audience" });
    expect(edges).toHaveLength(4);
  });

  it("uses the delivery date as the entity span", () => {
    const span = entitySpan(baseQuote());
    expect(span.span?.earliest).toBeCloseTo(622, 0);
    expect(span.display?.start?.hijri).toBe("0001");
  });

  it("accepts a fully sourced minimal fixture", () => {
    const file = p("data", "quote", "validator-probe.yaml");
    const result = validateAll([{ entity: baseQuote(), file }], { onlyExtra: true });
    const messages = result.issues.filter((i) => i.file.endsWith("validator-probe.yaml") && i.level === "error").map((i) => i.msg);
    expect(messages).toEqual([]);
  });

  it("rejects weak quote structure: duplicates, wrong audience class, missing evidence and long verbatim text", () => {
    const q = baseQuote();
    q.text.original.text = Array.from({ length: 41 }, (_, i) => `word${i}`).join(" ");
    q.attributions.push({ entity: person, standing: "disputed", rank: 2, sources: [source] });
    q.delivery.audience = [{ entity: event, role: "audience", sources: [] }];
    delete q.attestations;
    const file = p("data", "quote", "validator-probe.yaml");
    const result = validateAll([{ entity: q, file }], { onlyExtra: true });
    const messages = result.issues.filter((i) => i.file.endsWith("validator-probe.yaml")).map((i) => i.msg).join("\n");
    expect(messages).toContain("text.original.text has 41 words");
    expect(messages).toContain("duplicate attribution");
    expect(messages).toContain("delivery.audience[0].entity");
    expect(messages).toContain("attestations: at least one attestation");
  });
});
