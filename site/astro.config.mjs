import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://islam.museum",
  outDir: "../dist",
  trailingSlash: "always",
  // The stylesheet is small (~22KB when this was written, ~64KB now) and the only render-blocking resource; inlining it into each
  // page removes the html → css → font critical chain that Lighthouse measured at ~2s on every page.
  // It stays inline on purpose. Linking it as a file with a stable name (so that a CSS edit would not rewrite every page on the next
  // deploy) was built and measured on 6 Nov 2026: +200 to +350 ms first contentful paint in Lighthouse's mobile profile, and
  // /ar/index.html and /ur/index.html fall to 0.93-0.94 against the 0.95 gate lighthouserc.json had then (they sat at 0.95; the founder lowered the minimum to 0.90 the same day, which linking the sheet would now meet at a real cost to first paint).
  // docs/engineering/16-deploy-churn-proposal.md, section "What was built and what was not".
  build: { format: "directory", inlineStylesheets: "always" },
  // Renamed-entity redirects live in site/public/_redirects; Cloudflare Pages serves them as edge 301s.
  i18n: {
    locales: ["ar", "en", "ur", "fr", "es", "tr", "id"],
    defaultLocale: "ar",
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    svelte(),
    sitemap({
      i18n: { defaultLocale: "ar", locales: { ar: "ar", en: "en", ur: "ur", fr: "fr", es: "es", tr: "tr", id: "id" } },
      // Only routes that are deliberately noindex stay out of the submitted sitemap, so it
      // never contradicts the pages' own indexing signals (Google Search Console notices,
      // 9 Nov 2026): search, embeds, print/poster views, the old viewpoint aliases, and the
      // time-browser's noindex stop pages and QA index. The indexable graph explorer and
      // time-browser pages (landing, guide and subject pages) belong in the sitemap; the
      // graph's ?from= copies are blocked in robots.txt and never appear here.
      filter: (page) => {
        const path = new URL(page).pathname;
        // The root serves the Arabic home with canonical /ar/. Listing both creates two ar alternates.
        return (
          path !== "/" &&
          !/^\/(ar|en|ur|fr|es|tr|id)\/for\/(convert|doubter|researcher|learner|critic)\/$/.test(path) &&
          !/^\/(ar|en|ur|fr|es|tr|id)\/(search|embed)(\/|$)/.test(path) &&
          !/^\/(ar|en|ur|fr|es|tr|id)\/time-browser\/(all\/|(?!s\/)[^/]+\/[^/]+\/$)/.test(path) &&
          !/\/(print|poster)\/$/.test(path)
        );
      },
    }),
  ],
  vite: { plugins: [tailwindcss()], server: { fs: { allow: [".."] } } },
});
