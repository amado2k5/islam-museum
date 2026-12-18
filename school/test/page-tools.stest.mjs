// Shared page utilities are a local static input, not another product's runtime.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { assertPageToolLabels } from "../../shared/page-tools/check.mjs";
import { pageTools, PAGE_TOOL_KEYS } from "../../shared/page-tools/render.mjs";
const read = p => readFileSync(new URL(p, import.meta.url), "utf8");
const dictionaries = Object.fromEntries(["en", "ar", "ur", "fr", "es", "tr", "id"].map(lang => [lang, parse(read(`../i18n/${lang}.yaml`))]));
test("page utility messages match the shared seven-language text; stale or missing labels stop the build", () => {
  assert.doesNotThrow(() => assertPageToolLabels(dictionaries));
  const bad = structuredClone(dictionaries); bad.ar.pageTools.copy_link = "";
  assert.throws(() => assertPageToolLabels(bad), /translation differs/);
  delete bad.ar.pageTools; assert.throws(() => assertPageToolLabels(bad), /translation differs/);
  const removed = structuredClone(dictionaries); delete removed.fr;
  assert.throws(() => assertPageToolLabels(removed), /Missing or empty.*fr/);
  const empty = structuredClone(dictionaries); empty.id = {};
  assert.throws(() => assertPageToolLabels(empty), /Missing or empty.*id/);
  assert.throws(() => assertPageToolLabels({}), /Missing or empty/);
  assert.doesNotThrow(() => assertPageToolLabels({ en: dictionaries.en }, { locales: ["en"] }));
  assert.throws(() => assertPageToolLabels({ en: {} }, { locales: ["en"] }), /Missing or empty/);
  assert.throws(() => assertPageToolLabels(dictionaries, { locales: [] }), /nonempty/);
});
test("the toolbar only adds named buttons and a readonly local-link fallback", () => {
  const html = pageTools(dictionaries.en.pageTools);
  assert.deepEqual([...html.matchAll(/data-tool="([^"]+)"/g)].map(m => m[1]), ["fullscreen", "share", "copy", "print", "capture", "close"]);
  assert.equal((html.match(/<input\b/g) || []).length, 1);
  assert.ok(html.includes('<input type="url" readonly dir="ltr" data-page-link />'));
  assert.ok(!/<form\b|<textarea\b|\bname=|\bvalue=|\bonclick=/.test(html));
  for (const key of PAGE_TOOL_KEYS) assert.throws(() => pageTools({ ...dictionaries.en.pageTools, [key]: "" }), /Missing page-tools/);
});
test("school bundles the shared runtime locally, and refreshes labels through the existing language flow", () => {
  assert.match(read("../src/client/app.js"), /import "\.\.\/\.\.\/\.\.\/shared\/page-tools\/runtime\.js"/);
  assert.match(read("../src/styles/site.css"), /@import "\.\.\/\.\.\/\.\.\/shared\/page-tools\/style\.css"/);
  assert.match(read("../src/client/i18n.js"), /menu\.dispatchEvent\(new Event\("page-tools:labels"\)\)/);
  assert.ok(!/https?:\/\//.test(read("../../shared/page-tools/runtime.js")));
});
