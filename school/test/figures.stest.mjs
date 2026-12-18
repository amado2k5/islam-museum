// Unnamed teaching diagrams use their registered description; already named SVGs remain intact.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderBlock } from "../src/lib/render/blocks.mjs";
import { SCHOOL, esc, readYaml } from "../src/lib/util.mjs";

for (const register of ["ar-u3", "ar-u4"]) {
  const asset = readYaml(join(SCHOOL, "assets/register.d", `${register}.yaml`)).assets[0];
  test(`${asset.id}: the existing registered alt names its previously unnamed SVG image; the original drawing and teaching text survive`, () => {
    const svg = readFileSync(join(SCHOOL, "assets/art", asset.file), "utf8").replace(/<\?xml[^>]*\?>/g, "").replace(/<!--[\s\S]*?-->/g, "").trim();
    const ctx = { site: { assets: { assets: [asset] } }, picture: () => null, svg: () => svg, U: (key) => key };
    const html = renderBlock({ type: "figure", asset: asset.id }, ctx);
    assert.ok(html.includes(`<div class="fig-art" role="img" aria-label="${esc(asset.alt_before)}">`));
    const drawing = html.match(/<svg\b[\s\S]*?<\/svg>/)?.[0];
    assert.ok(drawing, "the complete inline drawing remains");
    assert.ok(drawing.startsWith(`<svg aria-label="${esc(asset.alt_before)}" `));
    assert.equal(drawing.replace(` aria-label="${esc(asset.alt_before)}"`, ""), svg, "no drawing content changes");
    assert.ok(html.includes(`<figcaption>${asset.caption}</figcaption>`));
    for (const text of asset.text_equivalent) assert.ok(html.includes(`<li>${text}</li>`), text);
  });
}

test("an after-state keeps its approved description, including escaped attribute characters", () => {
  const asset = { id: "fixture", title: "Fixture", alt_before: "Before", alt_after: 'After "A" & <B>', text_equivalent: ["Before"] };
  const html = renderBlock({ type: "figure", asset: asset.id, state: "after" }, { site: { assets: { assets: [asset] } }, picture: () => null, svg: () => '<svg role="img"><text>Original drawing text</text><path d="M0 0"/></svg>', U: (key) => key });
  assert.ok(html.includes('role="img" aria-label="After &quot;A&quot; &amp; &lt;B&gt;"'));
  assert.ok(html.includes('<svg aria-label="After &quot;A&quot; &amp; &lt;B&gt;" role="img"><text>Original drawing text</text>'));
  assert.ok(html.includes('<p>After “A” &amp; &lt;B&gt;</p>'));
});

test("generated picture alt text and dimensions remain on the native image", () => {
  const asset = { id: "fixture-picture", title: "Picture", alt_before: 'A "picture" & its meaning', text_equivalent: ["Meaning"], generated: true };
  const html = renderBlock({ type: "figure", asset: asset.id }, { site: { assets: { assets: [asset] } }, picture: () => ({ src: "/assets/art/fixture.webp", width: 400, height: 250 }), svg: () => { throw Error("A picture must not render SVG"); }, U: (key) => key });
  assert.match(html, /<img class="pic" src="\/assets\/art\/fixture.webp" width="400" height="250" alt="A &quot;picture&quot; &amp; its meaning" loading="lazy" decoding="async">/);
  assert.doesNotMatch(html, /aria-hidden|focusable/);
  assert.match(html, /<div class="pic-alt">fig.pictureSays /);
});

test("existing title and ARIA names are not replaced or hidden", () => {
  const asset = { id: "named", title: "Fixture", alt_before: "Wrapper description", text_equivalent: ["Transcript"] };
  for (const svg of ['<svg role="img"><title>Existing title</title><text>Independent labels</text></svg>', '<svg role="img" aria-label="Existing label"><text>Independent labels</text></svg>', '<svg role="img" aria-labelledby="heading"><text id="heading">Existing heading</text></svg>']) {
    const html = renderBlock({ type: "figure", asset: asset.id }, { site: { assets: { assets: [asset] } }, picture: () => null, svg: () => svg, U: (key) => key });
    assert.ok(html.includes(svg), "every byte of a named drawing stays unchanged");
    assert.doesNotMatch(html, /aria-hidden|focusable/);
  }
});
