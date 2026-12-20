// Which built pages belong in the submitted sitemap (Google Search Console and Bing Webmaster Tools).
// One rule, shared by the one build (site/astro.config.mjs) and the by-language sitemap merge
// (scripts/merge-sitemaps.mjs), so the two can never drift apart: a page is listed exactly when it is
// meant to be indexed. Utility routes that carry their own noindex (search, embeds, the old viewpoint
// alias redirects, print/poster views, the Time Browser's per-record and QA pages) stay out, so the
// sitemap never contradicts a page's own indexing signal. Indexable landings stay in even when their
// neighbours are utility pages: the graph explorer and its views/workbench, and the Timeline
// Explorer's front page and guide, were once excluded wholesale with their folders, which kept real
// landing pages out of the sitemap search engines are handed.
const LANG = "(?:ar|en|ur|fr|es|tr|id)";

/** True when the page at this absolute address belongs in the sitemap. */
export function inSitemap(page) {
  const path = new URL(page).pathname;
  return (
    // The root serves the Arabic home with canonical /ar/. Listing both creates two ar alternates.
    path !== "/" &&
    // The five earlier persona addresses are noindex redirect stubs to the viewpoint pages.
    !new RegExp(`^/${LANG}/for/(?:convert|doubter|researcher|learner|critic)/$`).test(path) &&
    !new RegExp(`^/${LANG}/(?:search|embed)(?:/|$)`).test(path) &&
    // The Timeline Explorer's front page and guide are indexable; its per-record pages
    // (/time-browser/<kind>/<slug>/, /time-browser/s/...) and the QA list (/time-browser/all/)
    // carry noindex and stay out.
    !new RegExp(`^/${LANG}/time-browser/(?!$|guide/$)`).test(path) &&
    !/\/(?:print|poster)\/$/.test(path)
  );
}
