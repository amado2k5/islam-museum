import { describe, expect, it } from "vitest";
import { check, problems } from "./check-filenames";

describe("check-filenames", () => {
  it("refuses Windows device names as a folder, a base name or with an extension, in any case", () => {
    for (const p of ["data/place/nul.yaml", "content/ar/place/aux.md", "CON/x.md", "a/Com1.txt", "a/lpt².md", "a/prn"]) {
      expect(problems(p).join(), p).toMatch(/reserved/);
    }
  });
  it("accepts names that only contain a reserved word", () => {
    for (const p of ["data/place/nul-lamta.yaml", "content/en/place/console.md", "a/com10.md", "a/aux-x.md"]) expect(problems(p), p).toEqual([]);
  });
  it("refuses bad characters, trailing dots and spaces, macOS files, long and empty names", () => {
    expect(problems('a/b:c.md').length).toBe(1);
    expect(problems("a/b?.md").length).toBe(1);
    expect(problems("a/b.").length).toBe(1);
    expect(problems("a/b /c.md").length).toBe(1);
    expect(problems("a/.DS_Store").length).toBe(1);
    expect(problems("a/._x").length).toBe(1);
    expect(problems("a//b").length).toBe(1);
    expect(problems("a/" + "x".repeat(300)).length).toBeGreaterThan(0);
    expect(problems("a/\u0001b").length).toBe(1);
  });
  it("finds names that differ only by case or normalisation", () => {
    expect(check(["a/Foo.md", "a/foo.md"]).length).toBe(1);
    expect(check(["a/café.md", "a/café.md"]).length).toBe(1);
    expect(check(["a/x.md", "a/y.md"])).toEqual([]);
  });
});
