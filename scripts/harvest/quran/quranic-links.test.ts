import { describe, expect, it } from "vitest";
import type { Node } from "../../build-graph.js";
import { loadPredicates, p, readYaml } from "../../lib.js";
import { deriveQuranicEdges } from "./quranic-links.js";

const nodes = new Map<string, Node>();
for (const id of ["passage/quran-1-2", "concept/hamd-praise", "source/noorbayan-quranic"]) {
  const data = readYaml(p("data", id + ".yaml"));
  nodes.set(id, { id, class: data.class, stub: false, data } as Node);
}
const link = { passage: "passage/quran-1-2", target: "concept/hamd-praise", source: "source/noorbayan-quranic", location: "1:2:1:2", line: 11, anchors: ["1:2:1:1", "1:2:1:2"] };
const predicates = loadPredicates();

describe("Quranic passage links", () => {
  it("retains the cited occurrence in both directions", () => {
    const edges = deriveQuranicEdges(nodes, predicates, [link]);
    expect(edges).toMatchObject([
      { type: "mentions", from: link.passage, to: link.target, sources: [link.source], note: "Quranic.csv L11 · 1:2:1:2" },
      { type: "mentioned_in", from: link.target, to: link.passage, sources: [link.source] },
    ]);
  });
  it("rejects a different verse or absent source", () => {
    expect(() => deriveQuranicEdges(nodes, predicates, [{ ...link, location: "1:3:1:2" }])).toThrow();
    expect(() => deriveQuranicEdges(nodes, predicates, [{ ...link, source: "source/missing" }])).toThrow();
  });
});
