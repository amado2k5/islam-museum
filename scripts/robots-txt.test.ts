import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANGS } from "../workers/site/src/route.js";

// Every entity page links to the graph explorer with ?from=<class/slug>. A language left out here lets crawlers
// fetch one copy of its explorer per record.
describe("robots.txt", () => {
  const robots = readFileSync("site/public/robots.txt", "utf8").split("\n");

  it.each(LANGS)("blocks the graph explorer's query URLs in %s", (lang) => {
    expect(robots).toContain(`Disallow: /${lang}/graph/?`);
  });
});

it("keeps the public guide and its sitemap discoverable", () => {
  const rules = readFileSync("site/public/robots.txt", "utf8").split("\n");
  expect(rules).toContain("User-agent: *");
  expect(rules).toContain("Allow: /");
  expect(rules).toContain("Sitemap: https://islam.museum/sitemap.xml");
  const blocks = rules.filter(r => r.startsWith("Disallow: ")).map(r => r.slice(10).trim()).filter(Boolean);
  for (const lang of LANGS) {
    for (const path of [`/${lang}/`, `/${lang}/for/curious/`, `/${lang}/questions/what-is-islam/`]) {
      expect(blocks.some(prefix => path.startsWith(prefix))).toBe(false);
    }
  }
});
