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
