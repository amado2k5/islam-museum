// The one-job build of the whole site (build.yml), repaired on 26 December 2026 after its runner was lost seven times in
// a row (docs/engineering/108-build-speed-and-reliability.md). These tests hold what the repair rests on.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const yml = readFileSync(".github/workflows/build.yml", "utf8");
const root = JSON.parse(readFileSync("package.json", "utf8")).scripts as Record<string, string>;
const site = JSON.parse(readFileSync("site/package.json", "utf8")).scripts as Record<string, string>;
const steps = (script: string) => script.split("&&").map((s) => s.trim());
const at = (text: string) => { const i = yml.indexOf(text); expect(i, text).toBeGreaterThan(-1); return i; };

describe("the full build (build.yml)", () => {
  it("runs every step of `npm run build` and its prebuild, split over its jobs", () => {
    // prebuild = validate + prebuild:compile + api is held by build-fast.test.ts.
    for (const command of ["npm run validate\n", "npm run prebuild:compile", "npm run api\n", "npm --prefix site run build:pages", "run build:lang:search"]) at(command);
    const after = steps(root.build!).slice(1);
    expect(after).toEqual(["npm run check:site", "npm run check:weight", "npm run books"]);
    at(`run: ${after.join(" && ")}`);
  });

  it("indexes the same languages as the site's own build script, each one guarded", () => {
    const [pages, ...pagefind] = steps(site.build!);
    expect(pages).toBe("npm run build:pages");
    const languages = pagefind.map((s) => s.match(/^pagefind .*--output-subdir pagefind-(\w+)$/)![1]);
    at(`for lang in ${languages.join(" ")}; do`);
    at('BUILD_LANG="$lang" bash scripts/ci/guarded.sh npm --prefix site run build:lang:search');
    expect(at("Add 12 GB of swap")).toBeLessThan(at("scripts/ci/guarded.sh npm"));
  });

  it("gives the page writer the memory that the root .npmrc gives `npm run build`", () => {
    const limit = readFileSync(".npmrc", "utf8").match(/^node-options="?(--max-old-space-size=\d+)/m)![1];
    const step = yml.slice(at("run build:pages"), at("- name: Index the pages for search"));
    expect(step).toContain(`NODE_OPTIONS: ${limit}`);
  });

  it("adds the API before the site is checked and packed, and never over a file a page wrote", () => {
    const add = at("--skip-old-files -xf prebuild-api/prebuild-api.tar.zst -C dist");
    expect(add).toBeLessThan(at("npm run check:site"));
    expect(at("npm run check:site")).toBeLessThan(at("-cf dist.tar.zst dist"));
  });

  it("counts older builds only when the tests, the validation, the API and the build passed", () => {
    at("needs: [test, validate, api, build]");
  });
});
