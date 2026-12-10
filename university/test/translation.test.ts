// The translation pipeline (docs/translation.md): every lesson that has a translation must survive the trip into a
// Word file and back unchanged, and every translation on disk must pass its checks against the English it was made
// from. A translation whose English has since changed is stale: it is reported, not failed, so that a writer editing
// an English lesson is never blocked by the translations that follow it.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error: a plain module of the build tools, without types
import { readDocx, writeDocx } from "../tools/lib/docx.mjs";
// @ts-expect-error: a plain module of the build tools, without types
import { checkExercise, forbidden, typedQuran } from "../tools/lib/lesson.mjs";
// @ts-expect-error: a plain module of the build tools, without types
import { TARGETS, checkTranslation, plain, segmentsOf, sha256, skeleton, transform } from "../tools/lib/translation.mjs";

const COURSES = path.resolve(__dirname, "..", "curriculum", "courses");
const read = (f: string) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
type Pair = { course: string; en: string; tr: string; lang: string };
const pairs: Pair[] = [];
const translated = new Set<string>();
for (const course of fs.readdirSync(COURSES).sort()) {
  const dir = path.join(COURSES, course, "lessons");
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".en.md")).sort())
    for (const lang of TARGETS as string[]) {
      const tr = path.join(dir, f.replace(/\.en\.md$/, `.${lang}.md`));
      if (fs.existsSync(tr) && /^  source_sha256: /m.test(fs.readFileSync(tr, "utf8"))) { pairs.push({ course, en: path.join(dir, f), tr, lang }); translated.add(path.join(dir, f)); }
    }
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
  it("pass their checks against the English they were made from", async () => {
    const failures: string[] = [];
    for (const p of pairs) {
      const en = read(p.en), tr = read(p.tr);
      const m = /source_sha256: (\w+)/.exec(tr);
      if (!m) continue; // made by tools/translate-word.mjs, which checks its own files
      if (m && m[1] !== sha256(en)) { console.warn(`stale translation, retranslate: ${path.relative(COURSES, p.tr)}`); continue; }
      const r = await checkTranslation(en, tr, p.lang, { forbidden, typedQuran, checkExercise });
      if (r.errors.length) failures.push(`${path.relative(COURSES, p.tr)}: ${r.errors.join("; ")}`);
    }
    expect(failures).toEqual([]);
  });
});
