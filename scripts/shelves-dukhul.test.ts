import { describe, expect, it } from "vitest";
import type { Node } from "./build-graph.js";
import { SHELVES } from "./shelves.js";

const makeNode = (id: string, data: Record<string, any> = {}): Node => ({
  id, class: id.split("/")[0], slug: id.split("/")[1], label: { ar: id, en: id, ur: id }, summary: { ar: "", en: "", ur: "" }, stub: false,
  wings: [], regions: [], periods: [], tags: [], aliases: [], themes: [], data, prose: {}, degree: 0, contemporaries: [], updated: "2026-12-08",
});

describe("dukhul shelf membership", () => {
  it("reads conversion stories from the record's story_roles instead of only the seed list", () => {
    const early = makeNode("person/example-early-convert", {
      born: { edtf: "0600" },
      story_roles: [{ role: "convert", start: { edtf: "0620" }, sources: ["source/x"] }],
    });
    const modern = makeNode("person/example-modern-convert", {
      born: { edtf: "1940" },
      story_roles: [{ role: "convert", start: { edtf: "1968" }, sources: ["source/x"] }],
    });
    const modernByBirth = makeNode("person/example-modern-birth-convert", {
      born: { edtf: "1955" },
      story_roles: [{ role: "convert", sources: ["source/x"] }],
    });
    const leaver = makeNode("person/example-convert-leaver", {
      story_roles: [
        { role: "convert", start: { edtf: "0620" }, sources: ["source/x"] },
        { role: "left-islam", start: { edtf: "0630" }, sources: ["source/x"] },
      ],
    });
    const nonConvert = makeNode("person/example-non-convert", { story_roles: [{ role: "companion" }] });

    expect(SHELVES.dukhul.pick(early)).toBe(true);
    expect(SHELVES.dukhul.sectionOf(early)).toBe("converts");
    expect(SHELVES.dukhul.pick(modern)).toBe(true);
    expect(SHELVES.dukhul.sectionOf(modern)).toBe("modern");
    expect(SHELVES.dukhul.pick(modernByBirth)).toBe(true);
    expect(SHELVES.dukhul.sectionOf(modernByBirth)).toBe("modern");
    expect(SHELVES.dukhul.pick(leaver)).toBe(true);
    expect(SHELVES.dukhul.sectionOf(leaver)).toBe("leavers");
    expect(SHELVES.dukhul.pick(nonConvert)).toBe(false);
  });
});
