// Ask islam.museum: a host of its own, ask.islam.museum, built from ask/ and deployed apart from the website. The museum
// links to it from one banner on the landing page (founder's instruction, 21 December 2026). The address and the switch
// are written here and nowhere else. The founder had the switch turned on, on 22 December 2026, to be deployed after
// the host itself: until ask.islam.museum is released, its address leads to an error page. Set it to false to take the
// banner away.
export const ASK = "https://ask.islam.museum/";
/** Ask has a page in each of the seven languages; the English one is its front page. */
export const askIn = (lang: string): string => (lang === "en" ? ASK : `${ASK}${lang}/`);
export const ASK_IS_LIVE = true;
