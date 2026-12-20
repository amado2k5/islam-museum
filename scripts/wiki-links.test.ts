import { describe, expect, it } from "vitest";
import { brokenWikiLinks } from "./validate";

describe("wiki links that would print as raw code", () => {
  it("are reported", () => {
    for (const bad of ["[[work/a|*T*]]", "[[work/a|`Asqalani]]", "[[event/a|the batch] and", "[[person/a|x [y] z]]", "[[/ur/dua/|X]]"])
      expect(brokenWikiLinks(bad), bad).toHaveLength(1);
  });
  it("leave good links and editorial brackets alone", () => {
    for (const good of ["*[[work/a|T]]*", "[[work/a]]", "[[passage/quran-2-1|Surah]] [sic]", "he said [[the revelation]"])
      expect(brokenWikiLinks(good), good).toHaveLength(0);
  });
});
