import test from "node:test";
import assert from "node:assert/strict";
import { nameHash, sha256 } from "../src/lib/util.mjs";
import { isHashedAsset } from "../../workers/school/src/route.js";

test("a file's name hash always holds a letter, so the host keeps the file for a year", () => {
  assert.equal(nameHash("5065144897a1b2"), "5065144897a");
  assert.equal(nameHash("0a1b2c3d4e5f"), "0a1b2c3d4e");
  for (let i = 0; i < 3000; i++) assert.ok(isHashedAsset(`assets/art/x.${nameHash(sha256(String(i)))}.webp`), String(i));
});
