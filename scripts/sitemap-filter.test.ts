// The sitemap lists a page exactly when it is meant to be indexed (site/src/lib/sitemap-filter.mjs,
// shared by site/astro.config.mjs and scripts/merge-sitemaps.mjs). These cases hold the line both
// ways: noindex utility routes stay out, and indexable landings whose folders also hold utility
// pages (the graph explorer, the Timeline Explorer) stay in.
import { describe, expect, it } from "vitest";
import { inSitemap } from "../site/src/lib/sitemap-filter.mjs";

const page = (path: string) => `https://islam.museum${path}`;

describe("inSitemap", () => {
  it("lists ordinary pages and browser landings in every language", () => {
    for (const path of ["/ar/", "/en/", "/en/islamic-economy/", "/ar/islamic-economy/all/books/2/", "/en/person/muhammad/", "/ur/halal/", "/en/for/curious/", "/en/for/new/"])
      expect(inSitemap(page(path)), path).toBe(true);
  });

  it("lists the graph explorer and the Timeline Explorer landings", () => {
    for (const path of ["/en/graph/", "/ar/graph/views/", "/en/graph/workbench/", "/en/time-browser/", "/fr/time-browser/guide/"])
      expect(inSitemap(page(path)), path).toBe(true);
  });

  it("leaves out the root alias and every noindex utility route", () => {
    for (const path of [
      "/",
      "/en/for/convert/", "/ar/for/doubter/", "/en/for/researcher/", "/en/for/learner/", "/en/for/critic/",
      "/en/search/", "/en/embed/", "/en/embed/fact/", "/en/embed/trail-of-the-week/",
      "/en/time-browser/all/", "/en/time-browser/person/muhammad/", "/en/time-browser/s/person/muhammad/",
      "/en/learn/facts/poster/", "/en/learn/teachers/pathways/islam-in-30-minutes/print/",
    ])
      expect(inSitemap(page(path)), path).toBe(false);
  });
});
