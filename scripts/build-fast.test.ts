import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

// The fast build (.github/workflows/build-fast.yml, docs/engineering/108-build-speed-and-reliability.md) runs the
// prebuild and the language build in pieces, through scripts of their own. These tests keep the pieces equal to the
// whole scripts the other builds run, and keep the names and the gate the deploys depend on.
const root = join(import.meta.dirname, "..");
const scripts = (file: string) => JSON.parse(readFileSync(join(root, file), "utf8")).scripts as Record<string, string>;
const steps = (script: string) => script.split("&&").map((s) => s.trim());
const workflow = parse(readFileSync(join(root, ".github/workflows/build-fast.yml"), "utf8")) as { jobs: Record<string, any> };

describe("the fast build's pieces", () => {
  it("validate + prebuild:compile + api are the steps of prebuild, nothing more and nothing less", () => {
    const s = scripts("package.json");
    const pieces = ["npm run validate", ...steps(s["prebuild:compile"]!), "npm run api"];
    expect([...pieces].sort()).toEqual(steps(s.prebuild!).sort());
    // the compile keeps the order of the prebuild
    const inOrder = steps(s.prebuild!).filter((x) => x !== "npm run validate" && x !== "npm run api");
    expect(steps(s["prebuild:compile"]!)).toEqual(inOrder);
  });

  it("build:lang:pages then build:lang:search is build:lang", () => {
    const s = scripts("site/package.json");
    const guard = 'test -n "$BUILD_LANG"';
    const pages = steps(s["build:lang:pages"]!);
    const search = steps(s["build:lang:search"]!);
    expect(pages[0]).toBe(guard);
    expect(search[0]).toBe(guard);
    expect([...pages, ...search.slice(1)]).toEqual(steps(s["build:lang"]!));
  });

  it("the job the deploys read passes only when the tests, the validation, the compile and the API export passed", () => {
    const gate = workflow.jobs.test;
    expect(gate.name).toBe("test");
    expect([...gate.needs].sort()).toEqual(["api", "prebuild", "unit", "validate"]);
    const run = gate.steps.map((x: any) => x.run ?? "").join("\n");
    for (const need of ["UNIT", "VALIDATE", "PREBUILD", "API"]) expect(run).toContain(`$${need}`);
    expect(run).toContain("= success ]");
  });

  it("the job and artifact names are the ones the deploys look for", () => {
    expect(workflow.jobs.build.name).toBe("build (${{ matrix.lang }})");
    expect(workflow.jobs.shared.name).toBe("build (shared)");
    expect(workflow.jobs.check.name).toBe("check (whole site)");
    const text = readFileSync(join(root, ".github/workflows/build-fast.yml"), "utf8");
    for (const artifact of ["dist-lang-${{ matrix.lang }}", "sitemap-lang-${{ matrix.lang }}", "dist-shared", "dist-sitemap", "site-pages"]) {
      expect(text).toContain(`name: ${artifact}\n`);
    }
  });

  it("every part of the unit tests runs, and the checks of the finished site are all there", () => {
    const unit = workflow.jobs.unit;
    const n = unit.strategy.matrix.shard.length;
    expect(unit.strategy.matrix.shard).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    const run = unit.steps.map((x: any) => x.run ?? "").join("\n");
    expect(run).toContain(`--shard=\${{ matrix.shard }}/${n}`);
    expect(run).toContain("workers/site/test/*.test.mjs");
    const all = Object.values(workflow.jobs).flatMap((j: any) => j.steps.map((x: any) => x.run ?? "")).join("\n");
    for (const check of ["npm run validate", "npm run check:static", "npm run check:site", "npm run check:weight", "npm run books", "npm run api"]) {
      expect(all).toContain(check);
    }
  });

  it("the fast deploys accept the fast build and nothing else, and the other deploys never accept it", () => {
    const dir = join(root, ".github/workflows");
    const name = (parse(readFileSync(join(dir, "build-fast.yml"), "utf8")) as any).name as string;
    for (const env of ["deploy-lang-env.yml", "deploy-shared-env.yml"]) {
      const text = readFileSync(join(dir, env), "utf8");
      expect(text).toContain(`wf_file=build-fast.yml; wf_name="${name}"`);
      expect(text).toContain('if [ "$BUILDER" = "fast" ]; then');
      // production stays main-only for the fast builder: only the experimental flag lifts that rule
      expect(text).toContain('[ "$SOURCE_BRANCH" != "main" ] && [ "$EXPERIMENTAL" != "true" ]');
    }
    for (const [file, environment] of [["deploy-fast-all-parts.yml", "production"], ["deploy-fast-uat-all-parts.yml", "uat"]] as const) {
      const wf = parse(readFileSync(join(dir, file), "utf8")) as any;
      expect(Object.keys(wf.on ?? wf.true)).toEqual(["workflow_dispatch"]);
      const calls = Object.entries(wf.jobs).filter(([, j]: any) => /deploy-(lang|shared)-env\.yml$/.test(j.uses ?? ""));
      expect(calls.map(([k]) => k).sort()).toEqual(["ar", "en", "es", "fr", "id", "shared", "tr", "ur"]);
      for (const [, j] of calls as any) {
        expect(j.with.builder).toBe("fast");
        expect(j.with.experimental).toBeUndefined();
        expect(j.with.environment).toBe(environment);
        expect(j.with.build_run_id).toBe("${{ inputs.build_run_id }}");
      }
    }
    for (const file of readdirSync(dir)) {
      if (!file.startsWith("deploy") || file.startsWith("deploy-fast-")) continue;
      expect(readFileSync(join(dir, file), "utf8").includes("builder: fast"), file).toBe(false);
    }
  });

  it("leaves failed fast builds stopped for a fresh dispatch", () => {
    const dir = join(root, ".github/workflows");
    expect(readdirSync(dir)).not.toContain("build-fast-rerun.yml");
    const text = readFileSync(join(dir, "build-fast.yml"), "utf8");
    expect(text).not.toMatch(/for attempt in|gh run rerun/);
    for (const command of ["build:lang:pages", "build:lang:search", "build:shared"]) {
      expect(text.split("npm --prefix site run " + command)).toHaveLength(2);
    }
  });

  it("the workflow is started by hand only and deploys nothing", () => {
    const text = readFileSync(join(root, ".github/workflows/build-fast.yml"), "utf8");
    const on = (parse(text) as any).on ?? (parse(text) as any).true;
    expect(Object.keys(on)).toEqual(["workflow_dispatch"]);
    for (const forbidden of ["wrangler", "CLOUDFLARE", "secrets."]) expect(text.includes(forbidden), forbidden).toBe(false);
  });
});
