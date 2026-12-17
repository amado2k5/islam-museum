import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildSite } from "../src/build.mjs";
import { tempDir } from "./helpers.mjs";

test("with several grades, Courses has its own page and the menu marks it", async () => {
  const out = join(tempDir(), "site");
  const res = await buildSite({ out, target: "release", quiet: true, commit: "0".repeat(40) });
  assert.equal(res.ok, true, (res.errors ?? []).slice(0, 10).join("\n"));
  const file = join(out, "en", "courses", "index.html");
  assert.ok(existsSync(file));
  const html = readFileSync(file, "utf8");
  assert.match(html, /<a class="nav-a" href="\/en\/courses\/" aria-current="page">/);
  assert.match(html, /href="\/en\/grades\/1\/"/);
  assert.match(html, /href="\/en\/grades\/12\/quran\/"/);
  assert.match(readFileSync(join(out, "en", "index.html"), "utf8"), /<a class="nav-a" href="\/en\/courses\/">/);
});
