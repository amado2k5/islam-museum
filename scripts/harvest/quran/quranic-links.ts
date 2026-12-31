import type { Edge, Node } from "../../build-graph.js";
import { p, readYaml, type Predicate } from "../../lib.js";

interface Link {
  passage: string;
  target: string;
  source: string;
  location: string;
  line: number;
  anchors: string[];
  scope?: "lemma";
}

// The Quranic analysis is cited by occurrence. The Tanzil passage stays frozen.
// Explicit edges take precedence in the compiler, including their original sources.
export function deriveQuranicEdges(
  nodes: Map<string, Node>,
  predicates: Record<string, Predicate>,
  links = readYaml<Link[]>(p("scripts", "harvest", "quran", "quranic-links.json")),
): Edge[] {
  const predicate = predicates.mentions;
  const edges: Edge[] = [];
  for (const link of links) {
    const { passage, target, source, location, line } = link;
    const from = nodes.get(passage);
    const to = nodes.get(target);
    const witness = nodes.get(source);
    if (!from || from.stub || from.data.work !== "work/quran" || !to || to.stub ||
        !witness || witness.stub || witness.class !== "source" || !to.data.sources?.includes(source)) {
      throw new Error(`Quranic link has unresolved evidence: ${passage} → ${target}`);
    }
    if (!predicate.domain.includes(from.class) || !predicate.range.includes(to.class) ||
        !/^[1-9]\d*(?::[1-9]\d*){3}$/.test(location) || location.split(":").slice(0, 2).join(":") !== from.data.ref ||
        !link.anchors.includes(location) || !Number.isSafeInteger(line) || line < 2) {
      throw new Error(`Invalid Quranic link at ${location}: ${passage} → ${target}`);
    }
    const anchors = link.scope === "lemma" ? link.anchors : [location];
    const note = `Quranic.csv L${line} · ${anchors.join(" ")}`;
    const meta = { derived: true, sources: [source], note };
    edges.push({ from: passage, to: target, type: "mentions", inverse: false, ...meta });
    edges.push({ from: target, to: passage, type: predicate.inverse, inverse: true, ...meta });
  }
  return edges;
}
