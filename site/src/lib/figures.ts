// The Islam in Numbers Browser's shared reads (docs/plan/98-numbers-browser.md): the one array the page, the
// whole-list filter index and /api/v1/numbers.json all draw from. Every row is one figure record — one sourced
// number — folded at build time by scripts/figures.ts. (Named figures.ts, not numbers.ts: site/src/lib/numbers.ts
// already holds the museum's own statistics, a different concern.)
import { realNodes } from "./graph";
import { figureItems, NUMBERS_SECTIONS, NUMBERS_TAG, figureSectionOf, type FigureItem } from "../../../scripts/figures";

export { NUMBERS_SECTIONS, NUMBERS_TAG, figureSectionOf, type FigureItem } from "../../../scripts/figures";

/** Every figure record, sectioned and sorted — the same rows the page renders and the API exports. */
export const numberItems: FigureItem[] = figureItems(realNodes);

/** The rows of one section, in the page's order. */
export const sectionItems = (section: string): FigureItem[] => numberItems.filter((i) => i.section === section);
