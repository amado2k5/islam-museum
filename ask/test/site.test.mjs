// The name of a release.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { releaseId } from "../tools/site.mjs";

test("one commit with another index is another release, and the same index the same one", () => {
  const index = mkdtempSync(join(tmpdir(), "ask-id-")); writeFileSync(join(index, "a.json"), "1"); const first = releaseId({ index });
  assert.match(first, /^[0-9]{8}-[0-9a-f]{11}$/); assert.equal(releaseId({ index }), first);
  writeFileSync(join(index, "a.json"), "2"); assert.notEqual(releaseId({ index }), first);
});
