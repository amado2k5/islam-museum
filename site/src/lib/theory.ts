// The Theory of Islam: a site of its own, theory.islam.museum, kept, built and deployed in a repository of its own
// (github.com/amado2k5/islam-museum-theory). The museum links to it from the header, the footer and one banner on the
// landing page (founder's instruction, 20 December 2026). The address and the switch are written here and nowhere else:
// set the switch to false to take all three off.
//
// Every link carries the reader's language on (founder's instruction, 20 December 2026). The theory site answers at
// /<lang>/ for all seven languages: where a translation is not ready yet it sends the reader to its English map by itself,
// so a new language there needs no change here except the last words of the banner's lede.
import type { Lang } from "./i18n";

const THEORY = "https://theory.islam.museum/";
export const theoryFor = (lang: Lang) => `${THEORY}${lang}/`;
export const THEORY_IS_LIVE = true;
