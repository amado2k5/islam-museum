import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
// @ts-expect-error: shared plain build module, without TypeScript declarations
import { assertPageToolLabels } from "../../shared/page-tools/check.mjs";
// @ts-expect-error: shared plain build module, without TypeScript declarations
import { pageTools } from "../../shared/page-tools/render.mjs";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const dictionaries = Object.fromEntries(["en", "ar", "ur", "fr", "es", "tr", "id"].map(lang => [lang, parse(read(`../src/i18n/${lang}.yaml`))]));
describe("shared local page utilities", () => {
  it("keeps all seven approved labels and refuses stale messages", () => {
    expect(() => assertPageToolLabels(dictionaries)).not.toThrow();
    const bad = structuredClone(dictionaries); bad.ur.pageTools.capture = "";
    expect(() => assertPageToolLabels(bad)).toThrow(/translation differs/);
    const removed = structuredClone(dictionaries); delete removed.fr;
    expect(() => assertPageToolLabels(removed)).toThrow(/Missing or empty.*fr/);
    const empty = structuredClone(dictionaries); empty.id = {};
    expect(() => assertPageToolLabels(empty)).toThrow(/Missing or empty.*id/);
    expect(() => assertPageToolLabels({})).toThrow(/Missing or empty/);
  });
  it("keeps URLs in a readonly fallback and leaves native actions capability-gated", () => {
    const html = pageTools(dictionaries.ar.pageTools);
    expect(html).toContain('<input type="url" readonly dir="ltr" data-page-link />');
    expect(html).toMatch(/data-tool="share" hidden/);
    expect(html).toMatch(/data-capture-tools hidden/);
    expect(html).not.toMatch(/<form\b|<textarea\b|\bname=|\bvalue=/);
  });
  it("bundles locally and preserves the Explorer target while exposing refusal", () => {
    expect(read("../src/client/main.ts")).toContain('import "../../../shared/page-tools/runtime.js"');
    const explorer = read("../src/client/explorer.ts");
    expect(explorer).toContain("await xp.requestFullscreen()");
    expect(explorer).toContain('[data-xp-full-status]');
    expect(explorer).toContain('status.dataset[cancelled ? "cancelled" : "unavailable"]');
    expect(read("../tools/lib/pages-course.mjs")).toContain('data-xp-full-status role="status"');
  });
});
