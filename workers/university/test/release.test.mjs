// The packer, the release check and the pointer rules of the publisher, on a small built site in a temporary folder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { nextPointer, rollbackPointer } from "../publish.mjs";
import { checkRelease } from "../tools/check-release.mjs";
import { inlineScripts, pack, releaseIdOf, scriptHash } from "../tools/pack.mjs";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const PREFS = 'try{document.documentElement.dataset.theme="x"}catch(e){}';
const page = (target, extra = "") => `<!doctype html><html lang="en" data-target="${target}"><head><meta name="robots" content="noindex, nofollow"><script>${PREFS}</script><script id="i18n" type="application/json">{}</script><script type="module" src="/assets/app.js"></script></head><body>${extra}</body></html>`;
function site(target, pages = {}) {
  const dir = mkdtempSync(join(tmpdir(), "oie-built-"));
  const files = { "index.html": page(target), "404.html": "<!doctype html><p>404</p>", "_headers": "/*\n  X: y\n", "assets/app.js": "app", "release.json": JSON.stringify({ target, built: "2026-12-09T00:00:00Z" }), ...Object.fromEntries(LANGS.map((l) => [`${l}/index.html`, page(target)])), ...pages };
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  return dir;
}
const META = { commit: "0123456789abcdef0123456789abcdef01234567", commitDate: "2026-12-09T12:00:00-05:00", dirty: false };

test("inline scripts are the ones a page runs, not its data blocks or loaded scripts", () => {
  assert.deepEqual(inlineScripts(page("preview")), [PREFS]);
});

test("pack leaves out the build's headers file, names every inline script, and the check passes", () => {
  const built = site("preview");
  const out = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
  try {
    const m = pack(built, out, { target: "preview", ...META });
    assert.equal(releaseIdOf(m), "20261209-0123456789a-p");
    assert.ok(!m.files.some((f) => f.path === "_headers"));
    assert.deepEqual(m.scriptHashes, [scriptHash(PREFS)]);
    assert.deepEqual(checkRelease(out, { expectCommit: META.commit, expectTarget: "preview" }).problems, []);
    assert.match(checkRelease(out, { expectTarget: "release" }).problems.join("\n"), /not a release build/);
    // A file changed or added after packing is caught.
    writeFileSync(join(out, "assets/app.js"), "changed");
    writeFileSync(join(out, "en/extra.html"), "x");
    const problems = checkRelease(out).problems.join("\n");
    assert.match(problems, /assets\/app\.js does not match/);
    assert.match(problems, /en\/extra\.html is in the folder and not in the manifest/);
  } finally {
    rmSync(built, { recursive: true, force: true });
  }
});

test("a release build cannot be packed as a preview, and pages that load from elsewhere or run unknown scripts fail the check", () => {
  const built = site("release", { "en/bad.html": page("release", '<img src="https://example.org/x.png"><button onclick="x()">x</button>') });
  try {
    assert.throws(() => pack(built, join(tmpdir(), `oie-nope-${Date.now()}`), { target: "preview", ...META }), /is a release build, not a preview build/);
    const out = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
    pack(built, out, { target: "release", ...META });
    const problems = checkRelease(out).problems.join("\n");
    assert.match(problems, /loads https:\/\/example\.org\/x\.png from another origin/);
    assert.match(problems, /event-handler attribute/);
  } finally {
    rmSync(built, { recursive: true, force: true });
  }
});

test("a release is refused when a language's home page is missing or it was built from uncommitted changes", () => {
  const built = site("release");
  rmSync(join(built, "ur"), { recursive: true });
  const out = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
  try {
    pack(built, out, { target: "release", ...META, dirty: true });
    const problems = checkRelease(out).problems.join("\n");
    assert.match(problems, /ur\/index\.html is missing/);
    assert.match(problems, /uncommitted changes/);
  } finally {
    rmSync(built, { recursive: true, force: true });
  }
});

test("pointer moves: release, no-op re-release, rollback", () => {
  const m1 = { commit: "a".repeat(40), target: "release" };
  const p1 = nextPointer(null, "20261209-aaaaaaaaaaa", m1, "t1");
  assert.equal(p1.previous, null);
  assert.equal(nextPointer(p1, "20261209-aaaaaaaaaaa", m1, "t2"), p1);
  const p2 = nextPointer(p1, "20261210-bbbbbbbbbbb-p", { commit: "b".repeat(40), target: "preview" }, "t3");
  assert.equal(p2.previous, "20261209-aaaaaaaaaaa");
  const back = rollbackPointer(p2, "t4");
  assert.equal(back.current, "20261209-aaaaaaaaaaa");
  assert.equal(back.target, "release");
  assert.throws(() => rollbackPointer(p1, "t5"), /no release before it/);
  assert.throws(() => rollbackPointer(null, "t5"), /nothing has been released/);
});
