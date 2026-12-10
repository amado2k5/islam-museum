// The packer, the release check and the pointer rules of the publisher, on a small built site in a temporary folder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { nextPointer, rollbackPointer } from "../publish.mjs";
import { checkRelease } from "../tools/check-release.mjs";
import { inlineScripts, pack, releaseIdOf, scriptHash } from "../tools/pack.mjs";

const LANGS = ["ar", "en", "ur", "fr", "es", "tr", "id"];
const PREFS = 'try{document.documentElement.dataset.theme="x"}catch(e){}';
const page = (target, extra = "") => `<!doctype html><html lang="en" data-target="${target}"><head><meta name="robots" content="noindex, nofollow"><script>${PREFS}</script><script id="i18n" type="application/json">{}</script><script type="module" src="/assets/app.js"></script></head><body>${extra}</body></html>`;
const TRUST = "7".repeat(64);
/** A fixture built site. A release also gets the release-manifest.json the release build writes (unless told not to). */
function site(target, pages = {}, { releaseManifest = true, rm = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "oie-built-"));
  const kindFile = target === "preview" ? { "PREVIEW-NOT-FOR-RELEASE.txt": "fixture" } : {};
  const files = { ...kindFile, "index.html": page(target), "404.html": `<!doctype html><html data-target="${target}"><p>404</p></html>`, "_headers": "/*\n  X: y\n", "assets/app.js": "app", "release.json": JSON.stringify({ target, built: "2026-12-09T00:00:00Z" }), ...Object.fromEntries(LANGS.map((l) => [`${l}/index.html`, page(target)])), ...pages };
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  if (target === "release" && releaseManifest) {
    const hashes = Object.fromEntries(Object.entries(files).map(([p, body]) => [p, createHash("sha256").update(body).digest("hex")]));
    writeFileSync(join(dir, "release-manifest.json"), JSON.stringify({ commit: "0123456789abcdef0123456789abcdef01234567", working_tree_clean: true, policy: 1, trust_sha256: TRUST, registry_sha256: "8".repeat(64), units: ["FIXTURE101"], files: hashes, ...rm }));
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

test("R5-03: a build labelled release with no release manifest (no approved units, no trust root) is refused", () => {
  const bare = site("release", {}, { releaseManifest: false });
  const out = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
  try {
    pack(bare, out, { target: "release", ...META });
    assert.match(checkRelease(out, { expectCommit: META.commit, expectTarget: "release" }).problems.join("\n"), /a release must carry the build's release-manifest.json/);
  } finally {
    rmSync(bare, { recursive: true, force: true });
  }
  const good = site("release");
  const out2 = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
  try {
    pack(good, out2, { target: "release", ...META });
    assert.deepEqual(checkRelease(out2, { expectCommit: META.commit, expectTarget: "release", expectTrust: TRUST }).problems, []);
    assert.match(checkRelease(out2, { expectTrust: "9".repeat(64) }).problems.join("\n"), /not the pinned/);
  } finally {
    rmSync(good, { recursive: true, force: true });
  }
  // A file added after the release build (and packed, so the pack's own manifest agrees) is not one the build wrote.
  const added = site("release");
  writeFileSync(join(added, "en/added.html"), page("release"));
  const out3 = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
  try {
    pack(added, out3, { target: "release", ...META });
    assert.match(checkRelease(out3).problems.join("\n"), /en\/added\.html is in the release but not among the files the release build wrote/);
  } finally {
    rmSync(added, { recursive: true, force: true });
  }
  // A page that does not say which kind of build it is, and a preview without its warning file, are refused.
  const unlabeled = site("preview", { "en/x.html": "<!doctype html><html><meta name=\"robots\" content=\"noindex\"></html>" });
  rmSync(join(unlabeled, "PREVIEW-NOT-FOR-RELEASE.txt"));
  const out4 = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
  try {
    pack(unlabeled, out4, { target: "preview", ...META });
    const problems = checkRelease(out4).problems.join("\n");
    assert.match(problems, /en\/x\.html does not say which kind of build it is/);
    assert.match(problems, /a preview must carry PREVIEW-NOT-FOR-RELEASE.txt/);
  } finally {
    rmSync(unlabeled, { recursive: true, force: true });
  }
});

test("R5-16: the packer refuses a link or a hard link, so no bytes from outside the build can enter a release", (t) => {
  const outside = mkdtempSync(join(tmpdir(), "oie-outside-"));
  writeFileSync(join(outside, "outside.txt"), "OUTSIDE FIXTURE ONLY");
  const hard = site("preview");
  linkSync(join(outside, "outside.txt"), join(hard, "assets/outside.txt"));
  try {
    assert.throws(() => pack(hard, join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r"), { target: "preview", ...META }), /more than one name \(a hard link\)/);
  } finally {
    rmSync(hard, { recursive: true, force: true });
  }
  // R6-11: a link or junction to a whole build folder is refused as the pack root.
  const real = site("preview");
  const alias = join(mkdtempSync(join(tmpdir(), "oie-alias-")), "via");
  symlinkSync(real, alias, "junction");
  try {
    assert.throws(() => pack(alias, join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r"), { target: "preview", ...META }), /is a link or not a folder|reached through a link/);
  } finally {
    rmSync(alias, { force: true, recursive: false });
    rmSync(real, { recursive: true, force: true });
  }
  const soft = site("preview");
  try {
    try {
      symlinkSync(join(outside, "outside.txt"), join(soft, "assets/outside.txt"), "file");
    } catch {
      t.diagnostic("symbolic links cannot be made here (Windows without the privilege): the hard-link case above stands for both");
      return;
    }
    assert.throws(() => pack(soft, join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r"), { target: "preview", ...META }), /is a link/);
  } finally {
    rmSync(soft, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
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
  // R5-04: going back to a preview needs the same permission as publishing one.
  const p3 = nextPointer(p2, "20261211-ccccccccccc", { commit: "c".repeat(40), target: "release" }, "2026-12-11T00:00:00Z");
  assert.throws(() => rollbackPointer(p3, "t6"), /rolling back to it needs allow_preview/);
  assert.equal(rollbackPointer(p3, "t6", null, { allowPreview: true }).target, "preview");
  assert.throws(() => rollbackPointer(null, "t5"), /nothing has been released/);
});

test("AI release (founder's decision of 10 December 2026): a release with no trust root passes only if every unit is an AI release", () => {
  const AI = { human_review: "none", scope: "en", units: ["FIXTURE101", "FIXTURE101/01-01"] };
  const cases = [
    ["ai only", { trust_sha256: null, policy: null, units: ["FIXTURE101", "FIXTURE101/01-01"], ai_release: AI }, null],
    ["ai only, pin given", { trust_sha256: null, policy: null, units: ["FIXTURE101", "FIXTURE101/01-01"], ai_release: AI }, null, TRUST],
    ["a registry unit without a trust root", { trust_sha256: null, units: ["FIXTURE101", "OTHER101"], ai_release: AI }, /names no trust root, but not every unit is an AI release/],
    ["no ai record and no trust root", { trust_sha256: null }, /names no trust root, but not every unit is an AI release/],
    ["an ai record claiming a human review", { trust_sha256: null, units: ["FIXTURE101"], ai_release: { ...AI, human_review: "scholar" } }, /does not say human_review none/],
  ];
  for (const [name, rm, want, pin] of cases) {
    const built = site("release", {}, { rm });
    const out = join(mkdtempSync(join(tmpdir(), "oie-pack-")), "r");
    try {
      pack(built, out, { target: "release", ...META });
      const problems = checkRelease(out, { expectCommit: META.commit, expectTarget: "release", expectTrust: pin ?? null }).problems;
      if (want) assert.match(problems.join("\n"), want, name); else assert.deepEqual(problems, [], name);
    } finally {
      rmSync(built, { recursive: true, force: true });
    }
  }
});
