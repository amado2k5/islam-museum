// Small static projections of the existing graph, for the continuing home journey.
// No new facts, graph records, images, API meanings or build-time randomness.
import { realNodes, href, summaryOf } from "./graph";
import { ui, type Lang } from "./i18n";

export const JOURNEY_BUCKETS = 512;
export const journeyHash = (value: string): number => {
  let hash = 2166136261;
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
};
const nodes = realNodes.filter(n => !["source", "media", "dataset"].includes(n.class) && !(n.class === "passage" && n.data.unit === "ayah"));
const buckets = Array.from({ length: JOURNEY_BUCKETS }, () => [] as typeof nodes);
for (const node of nodes) buckets[journeyHash(node.id) % JOURNEY_BUCKETS].push(node);
for (const bucket of buckets) bucket.sort((a, b) => a.id.localeCompare(b.id, "en"));
const fallbacks = (lang: Lang): Lang[] => [...new Set<Lang>([lang, ...(lang === "ur" ? ["ar" as Lang] : []), "en", "ar"])];
const segmenters = new Map<Lang, Intl.Segmenter>();
export interface JourneyRecord { h: string; l: string; lg: Lang; s: string; sg: Lang; k: string }
export function journeyBucket(lang: Lang, index: number): JourneyRecord[] {
  if (!Number.isInteger(index) || index < 0 || index >= JOURNEY_BUCKETS) return [];
  const T = ui(lang), order = fallbacks(lang);
  if (!segmenters.has(lang)) segmenters.set(lang, new Intl.Segmenter(lang, { granularity: "sentence" }));
  return buckets[index].flatMap(n => {
    const lg = order.find(g => n.label[g]);
    const sg = order.find(g => n.summary[g]);
    if (!lg || !sg) return [];
    const summary = summaryOf(n, sg);
    if (!segmenters.has(sg)) segmenters.set(sg, new Intl.Segmenter(sg, { granularity: "sentence" }));
    const first = segmenters.get(sg)!.segment(summary)[Symbol.iterator]().next().value?.segment.trim() ?? "";
    const fact = n.data.education?.did_you_know?.[sg] ? summaryOf({ summary: n.data.education.did_you_know }, sg) : "";
    // A full existing sentence/fact, never a clipped quotation or invented synopsis.
    const s = [first, fact].find(value => value && [...value].length <= 320);
    if (!s) return [];
    return [{ h: href(lang, n.id), l: n.label[lg]!, lg, s, sg, k: T.class[n.class] ?? n.class }];
  });
}
