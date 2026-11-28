// Shards of the API's whole files (docs/engineering/90-api-tightening-analysis.md, step 2): every record lands in exactly
// one shard, keys are stable and file-safe, no shard is over the cap unless one record is, and, when the export has run,
// the shards on disk hold exactly the records of the whole file beside them.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { keyPart, SHARD_CAP, shardFile, shardItems } from "./api-shards.js";

const rec = (id: string, section?: string, pad = 0) => ({ id, ...(section ? { section } : {}), text: "x".repeat(pad) });

describe("shardItems", () => {
  it("groups by section, keeps input order, and loses nothing", () => {
    const items = [rec("passage/b", "sunnah"), rec("passage/a", "quran"), rec("passage/c", "sunnah"), rec("person/d")];
    const shards = shardItems(items, { bySection: true });
    expect(shards.map((s) => s.key)).toEqual(["all", "quran", "sunnah"]);
    expect(shards.find((s) => s.key === "sunnah")!.items.map((i) => i.id)).toEqual(["passage/b", "passage/c"]);
    expect(shards.flatMap((s) => s.items).length).toBe(items.length);
  });
  it("splits a group over the cap by whole slug prefix", () => {
    const items = ["aa", "ab", "ba", "bb"].map((s) => rec(`person/${s}`, undefined, 100));
    const shards = shardItems(items, { bySection: false, cap: 150 });
    expect(shards.map((s) => s.key)).toEqual(["all.aa", "all.ab", "all.ba", "all.bb"]);
  });
  it("makes keys file-safe", () => {
    expect(keyPart("Ibn Sina/ق")).toBe("ibn_sina__");
  });
});

describe("shardFile", () => {
  it("writes a manifest that names every shard and keeps small extra fields inline", () => {
    const body = { generated: "g", feature: "x", subjects: [{ id: "concept/a" }], items: [rec("passage/a", "quran"), rec("passage/b", "books")] };
    const out = shardFile("feature", "x", "/api/v1/x.json", body)!;
    expect(out.manifest.total).toBe(2);
    expect((out.manifest.shards as { href: string }[]).map((s) => s.href)).toEqual(["/api/v1/shards/feature/x/books.json", "/api/v1/shards/feature/x/quran.json"]);
    expect(out.manifest.subjects).toEqual(body.subjects);
    expect(out.manifest.source).toBe("/api/v1/x.json");
  });
  it("returns null for a file with no item list", () => {
    expect(shardFile("feature", "chains", "/api/v1/chains.json", { chains: [] })).toBeNull();
  });
});

// Against the real export, when it has been run (npm run api) and asked for: API_SHARDS_DISK=1 npx vitest run scripts/api-shards.test.ts.
// Opt-in because it parses every whole file (the largest near 80 MB), which ran the full parallel `npm test` out of heap.
const API = join(__dirname, "..", "site", "public", "api", "v1");
const SHARDS = join(API, "shards");
// Since step 3 the whole files live in .cache/api-bulk/ and the old paths hold manifests.
const BULK_API = join(__dirname, "..", ".cache", "api-bulk", "api", "v1");
describe.skipIf(!process.env.API_SHARDS_DISK || !existsSync(SHARDS))("shards on disk equal the whole files", () => {
  for (const kind of ["class", "feature", "graph"] as const) {
    for (const name of existsSync(join(SHARDS, kind)) ? readdirSync(join(SHARDS, kind)) : []) {
      it(`${kind}/${name}`, () => {
        const dir = join(SHARDS, kind, name);
        const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
        const raw = readFileSync(join(BULK_API, m.source.replace("/api/v1/", "")), "utf8");
        const whole = m.source.endsWith(".ndjson") ? raw.split("\n").filter(Boolean).map((l) => JSON.parse(l)) : JSON.parse(raw);
        expect(JSON.parse(readFileSync(join(API, m.source.replace("/api/v1/", "")), "utf8"))).toEqual(m);
        const items = Array.isArray(whole) ? whole : whole.items;
        const got: string[] = [];
        for (const s of m.shards) {
          const f = join(API, s.href.replace("/api/v1/", ""));
          const shard = JSON.parse(readFileSync(f, "utf8"));
          expect(shard.count).toBe(s.count);
          if (shard.items.length > 1) expect(statSync(f).size).toBeLessThanOrEqual(SHARD_CAP + 64 * 1024);
          for (const it of shard.items) got.push(JSON.stringify(it));
        }
        expect(m.total).toBe(items.length);
        expect(got.sort()).toEqual(items.map((i: unknown) => JSON.stringify(i)).sort());
      });
    }
  }
});
