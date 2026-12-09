// The Islam in Numbers Browser's build-time fold (docs/plan/98-numbers-browser.md section 4): every `figure`
// record is one sourced number. This module holds the section list, the tag rules, the coherence checks the
// validator runs on every record (a volatile figure without `as_of` fails; a variant without sources fails;
// exactly one of `value` or the `value_min`/`value_max` pair), and the grouping the page and the API export share.
import edtf from "edtf";
import type { Node } from "./build-graph.js";

export const NUMBERS_TAG = "numbers-browser";
export const NUMBERS_SECTIONS = [
  "quran-text", "quran-through-time", "quran-today", "prophet", "places", "umma", "civilization", "wonders", "curated",
] as const;
export type NumbersSection = (typeof NUMBERS_SECTIONS)[number];

/** The section a figure record belongs to: its `numbers-<section>` tag, or `curated` when none is set. */
export function figureSectionOf(n: Node): NumbersSection {
  const tag = (n.tags ?? []).find((t) => t.startsWith("numbers-") && t !== NUMBERS_TAG);
  const id = tag ? tag.slice("numbers-".length) : "curated";
  return (NUMBERS_SECTIONS as readonly string[]).includes(id) ? (id as NumbersSection) : "curated";
}

/** The count a record states: `{ value }` or `{ min, max }`, or null when the record is malformed. */
export function figureValue(d: any): { value?: number; min?: number; max?: number } | null {
  if (typeof d?.value === "number") return { value: d.value };
  if (typeof d?.value_min === "number" && typeof d?.value_max === "number") return { min: d.value_min, max: d.value_max };
  return null;
}

function validEdtf(s: string): boolean {
  try { edtf(s); return true; } catch { return false; }
}

/**
 * The coherence rules of the class (docs/plan/98-numbers-browser.md sections 2-3), run by the validator on every
 * figure record. Returns the error strings; an empty list passes.
 */
export function figureErrors(data: any): string[] {
  const errors: string[] = [];
  const v = figureValue(data);
  if (!v) errors.push("exactly one of value or the value_min+value_max pair is required");
  else if (v.min !== undefined && v.max !== undefined && v.min > v.max) errors.push("value_min must not exceed value_max");
  if (typeof data?.value === "number" && (typeof data?.value_min === "number" || typeof data?.value_max === "number"))
    errors.push("value and value_min/value_max are mutually exclusive");
  if (!data?.nature || !["exact", "enumeration", "estimate"].includes(data.nature)) errors.push("nature must be exact, enumeration or estimate");
  if (!data?.unit || typeof data.unit !== "object") errors.push("unit is required (a language block: verses, people, copies, metres…)");
  if (!data?.counted?.label || typeof data.counted.label !== "object") errors.push("counted.label is required: what the number counts, as a language block");
  if (data?.volatile === true) {
    if (!data?.as_of) errors.push("a volatile figure requires as_of (EDTF): the number is true only as-at a stated date");
    else if (typeof data.as_of === "string" && !validEdtf(data.as_of)) errors.push(`as_of "${data.as_of}" is not valid EDTF`);
  }
  if (data?.as_of && typeof data.as_of === "string" && !validEdtf(data.as_of)) errors.push(`as_of "${data.as_of}" is not valid EDTF`);
  for (const [i, variant] of (data?.variants ?? []).entries()) {
    const where = `variants[${i}]`;
    const vv = figureValue(variant);
    if (!vv) errors.push(`${where}: a variant needs its own value or value_min+value_max pair`);
    else if (vv.min !== undefined && vv.max !== undefined && vv.min > vv.max) errors.push(`${where}: value_min must not exceed value_max`);
    if (!Array.isArray(variant.sources) || variant.sources.length === 0) errors.push(`${where}: a variant without sources is not a variant — every count cites where it is read`);
  }
  const tags: string[] = data?.tags ?? [];
  if (!tags.includes(NUMBERS_TAG)) errors.push(`tags must include ${NUMBERS_TAG}`);
  const sectionTags = tags.filter((t) => t.startsWith("numbers-") && t !== NUMBERS_TAG);
  if (sectionTags.length > 1) errors.push(`one numbers-<section> tag only (found ${sectionTags.join(", ")})`);
  if (sectionTags.length === 1 && !(NUMBERS_SECTIONS as readonly string[]).includes(sectionTags[0].slice("numbers-".length)))
    errors.push(`unknown numbers section "${sectionTags[0]}" (one of ${NUMBERS_SECTIONS.join(", ")})`);
  return errors;
}

/** One row of the browser and of the API export: the record's node plus the folded figure. */
export interface FigureItem {
  node: Node;
  section: NumbersSection;
  value: { value?: number; min?: number; max?: number };
  variants: number;
  volatile: boolean;
}

export function figureItems(nodes: Node[]): FigureItem[] {
  return nodes
    .filter((n) => !n.stub && n.class === "figure")
    .map((n) => ({
      node: n,
      section: figureSectionOf(n),
      value: figureValue(n.data) ?? {},
      variants: (n.data.variants ?? []).length,
      volatile: n.data.volatile === true,
    }))
    .sort((a, b) => a.section.localeCompare(b.section) || a.node.id.localeCompare(b.node.id, "en", { numeric: true }));
}
