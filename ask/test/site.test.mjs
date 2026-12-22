// The name of a release.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { putFile, share } from "../tools/files.mjs";
import { releaseId } from "../tools/site.mjs";

test("one commit with another index is another release, and the same index the same one", () => {
  const index = mkdtempSync(join(tmpdir(), "ask-id-")); writeFileSync(join(index, "a.json"), "1"); const first = releaseId({ index });
  assert.match(first, /^[0-9]{8}-[0-9a-f]{11}$/); assert.equal(releaseId({ index }), first);
  writeFileSync(join(index, "a.json"), "2"); assert.notEqual(releaseId({ index }), first);
});

test("an index built again leaves the release made before as it was", () => {
  const at = mkdtempSync(join(tmpdir(), "ask-share-")), index = join(at, "i"), out = join(at, "release"); mkdirSync(join(index, "tr"), { recursive: true });
  putFile(join(index, "tr", "centres.bin"), "first"); share(index, out); putFile(join(index, "tr", "centres.bin"), "second");
  assert.equal(readFileSync(join(out, "tr", "centres.bin"), "utf8"), "first"); assert.equal(readFileSync(join(index, "tr", "centres.bin"), "utf8"), "second");
  assert.doesNotMatch(readFileSync(new URL("../tools/index.mjs", import.meta.url), "utf8"), /writeFileSync\(/, "the index is written by putFile only");
});
