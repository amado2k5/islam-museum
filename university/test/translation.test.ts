// The translation pipeline (tools/translate-word.mjs, docs/translation.md): every lesson that has a translation must
// survive the trip into a Word file and back unchanged, and every translation on disk must pass its checks against the
// English it was made from, except the older translations listed in tools/translation-baseline.tsv (golden-set rule).
// A translation whose English has since changed is stale: it is reported, not failed, so that a writer editing an
// English lesson is never blocked by the translations that follow it.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error: a plain module of the build tools, without types
import { readDocx, writeDocx } from "../tools/lib/docx.mjs";
// @ts-expect-error: a plain module of the build tools, without types
import { TARGETS, plain, segmentsOf, skeleton, transform } from "../tools/lib/translation.mjs";
// @ts-expect-error: a plain module of the build tools, without types
import { checkAll } from "../tools/translate-word.mjs";

const COURSES = path.resolve(__dirname, "..", "curriculum", "courses");
const read = (f: string) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const translated = new Set<string>();
for (const course of fs.readdirSync(COURSES).sort()) {
  const dir = path.join(COURSES, course, "lessons");
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".en.md")).sort())
    if ((TARGETS as string[]).some((lang) => fs.existsSync(path.join(dir, f.replace(/\.en\.md$/, `.${lang}.md`))))) translated.add(path.join(dir, f));
}

describe("the Word round trip", () => {
  it("rebuilds every translated lesson's English unchanged from its own Word paragraphs", () => {
    for (const f of translated) {
      const raw = read(f);
      const paras = segmentsOf(raw);
      const back = readDocx(writeDocx(paras, "en"));
      expect(back.length, f).toBe(paras.length);
      let k = 0;
      const built = transform(raw, () => back[k++]);
      expect(built.md, f).toBe(transform(raw, (r: unknown) => r).md);
      expect(skeleton(built.md), f).toBe(skeleton(raw));
      expect(back.map(plain), f).toEqual(paras.map(plain));
    }
  });
});

describe("the translations on disk", () => {
  it("pass their checks, or are listed in translation-baseline.tsv", () => {
    const r = checkAll();
    for (const u of r.stale) console.warn(`stale translation, translate again: ${u}`);
    expect(r.fail.map(([u, e]: [string, string[]]) => `${u}: ${e.join("; ")}`)).toEqual([]);
    expect(r.pass + r.legacy.length + r.stale.length).toBe(r.n);
  });
});
