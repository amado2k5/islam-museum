import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { parse } from "yaml";
import { COMPARE, COMPARE_IS_LIVE } from "../site/src/lib/compare";
const read = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const home = read("site/src/components/Landing.astro");
const card = read("site/src/components/CompareFront.astro");
describe("Compare links", () => {
  it("points all four placements to the same live English site", () => {
    expect(COMPARE).toBe("https://compare.islam.museum/");
    expect(COMPARE_IS_LIVE).toBe(true);
    for (const page of [home,card,read("site/src/components/SiteFooter.astro"),read("site/src/layouts/BaseLayout.astro")]) {
      expect(page.match(/href=\{COMPARE\} hreflang="en"/g)).toHaveLength(1);
      if (page !== card) expect(page).toMatch(/COMPARE_IS_LIVE && <[^\n]+href=\{COMPARE\}/);
    }
    expect(read("tools/deploy/shell-paths.list")).toContain("site/src/lib/compare.ts");
  });
  it("places the banner last in the learning group, without third-party assets", () => {
    const section = home.split('id="museum-learning"')[1].split("</MuseumScene>")[0];
    expect(section).toMatch(/COMPARE_IS_LIVE && <CompareFront lang=\{lang\} \/>\}\s*<\/div>\s*$/);
    expect(card).not.toMatch(/<script|<img|https?:\/\//);
    expect(card).toContain('aria-hidden="true"');
  });
  for (const lang of ["en","ar","ur","fr","es","id","tr"]) it("provides "+lang+" labels", () => {
    const t = parse(read("i18n/"+lang+".yaml"));
    for (const text of [t.nav.compare,t.compare_front.title,t.compare_front.description,t.compare_front.language]) expect(text).toMatch(/\S/);
  });
});
