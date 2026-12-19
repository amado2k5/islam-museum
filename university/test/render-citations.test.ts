import { describe, it, expect } from "vitest";
// @ts-ignore: plain ES module
import { renderLesson } from "../tools/lib/render.mjs";
const render = (kind: string, data: unknown) => renderLesson({ parsed: {
  meta: { sources: [{ id: "example", kind: "primary", cite: "Example source" }] },
  sections: [{ title: "Learn", parts: [{ block: { kind, data } }] }],
}}, (key: string) => key).html;

describe("citations inside structured lesson blocks", () => {
  it.each([
    ["compare", { title: "Title [example]", columns: ["Column [example]"], rows: [{ label: "Row [example]", cells: ["Claim [example]"] }] }, 4],
    ["timeline", { title: "Title [example]", items: [{ ce: 1930, label: "Event [example]" }] }, 2],
    ["chain", { title: "Title [example]", links: ["Link [example]"] }, 2],
    ["passage", { cite: "Citation [example]", en: "Meaning [example]", note: "Note [example]", translation: "Course translation" }, 3],
    ["passage", { quran: "1:1", note: "Note [example]" }, 1],
  ])("links defined sources in %s blocks", (kind, data, count) => {
    const html = render(kind as string, data);
    expect(html.match(/href="#src-example"/g)).toHaveLength(count as number);
    expect(html).not.toContain("[example]");
    expect(html).toContain('id="src-example"');
  });
  it("preserves ordinary markdown links and unresolved labels", () => {
    const html = render("compare", { columns: ["Example"], rows: [{ cells: ["[example](https://example.org) [unknown]"] }] });
    expect(html).toContain('href="https://example.org"');
    expect(html).toContain("[unknown]");
    expect(html).not.toContain('href="#src-example"');
  });
});


describe("lesson fragment preservation", () => {
  it("keeps the first legacy heading fragment and gives repeated Arabic headings distinct outline targets", () => {
    const result = renderLesson({ parsed: { meta: {}, sections: [
      { title: "Learn", parts: [{ md: "### عنوان\n\nText" }] },
      { title: "Summary", parts: [{ md: "### عنوان\n\nMore text" }] },
    ] } }, (key: string) => key);
    const ids = result.outline.flatMap((section: { sub: { id: string }[] }) => section.sub.map((h) => h.id));
    expect(ids).toEqual(["h-x-1", "h-x-1-2"]);
    for (const id of ids) expect(result.html.split(`id="${id}"`)).toHaveLength(2);
  });
});
