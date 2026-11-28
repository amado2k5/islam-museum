// The dataset release-asset workflow (docs/engineering/90-api-tightening-analysis.md, step 1; founder's ruling of
// 28 November 2026) runs only when the founder publishes a GitHub release, and never deploys: no schedule, no push
// or manual trigger, no Cloudflare secret, no wrangler, no R2.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const raw = readFileSync(join(__dirname, "..", ".github", "workflows", "dataset-release-assets.yml"), "utf8");
const wf = parse(raw);

describe("dataset-release-assets.yml", () => {
  it("triggers only on a published release", () => {
    expect(wf.on).toEqual({ release: { types: ["published"] } });
  });
  it("never deploys and holds no Cloudflare or R2 secret", () => {
    const code = raw.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
    expect(code).not.toMatch(/wrangler|CLOUDFLARE|R2_|deploy|aws s3|workflow_dispatch|schedule|push:/i);
  });
  it("attaches the graph dumps and the bulk archive to the release", () => {
    expect(raw).toContain("islam-museum-nodes.ndjson.gz");
    expect(raw).toContain("islam-museum-edges.ndjson.gz");
    expect(raw).toContain("islam-museum-api-bulk.tar.gz");
    expect(raw).toContain("gh release upload");
  });
});
