// Shared build-time reads for the Muqatta‘at Explorer (docs/plan/99-muqattaat-browser.md).
import { realNodes } from "./graph";
import { MUQATTAAT_COMBINATIONS, MUQATTAAT_INTERPRETATIONS, muqattaatInterpretationsFor, MUQATTAAT_TAG, MUQATTAAT_COMBINATION_TAG, muqattaatItems, type MuqattaatCombination, type MuqattaatInterpretation } from "../../../scripts/muqattaat";
export { MUQATTAAT_COMBINATIONS, MUQATTAAT_INTERPRETATIONS, muqattaatInterpretationsFor, MUQATTAAT_TAG, MUQATTAAT_COMBINATION_TAG, type MuqattaatCombination, type MuqattaatInterpretation };
export const muqattaat = muqattaatItems(realNodes);
