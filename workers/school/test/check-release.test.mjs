// The release check, on packs that were tampered with after packing. Each test breaks one thing and expects the
// check to name that class of failure, and only that class.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { linkSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRelease } from "../tools/check-release.mjs";
import { pack, releaseDigest } from "../tools/pack.mjs";
import { COMMIT, COMMIT_B, CSS, META, ORIGIN, makeSite, packDir } from "./site.mjs";

/** A good pack of the fixture site. */
function packed(target = "preview", site = {}, meta = {}) {
  const out = packDir();
  pack(makeSite({ target, ...site }), out, { target, ...META, ...meta });
  return out;
}
/** Changes the manifest and seals it again, as someone who edits a pack and knows the format would. */
function rewrite(dir, change) {
  const file = join(dir, "deploy-manifest.json");
  const manifest = JSON.parse(readFileSync(file, "utf8"));
  change(manifest);
  manifest.digest = releaseDigest(manifest);
  writeFileSync(file, `${JSON.stringify(manifest, null, 1)}\n`);
}
const failure = (dir, options) => {
  const { failed, problems } = checkRelease(dir, options);
  return { failed, text: problems.join("\n") };
};

test("a pack as the packer made it passes, preview and release", () => {
  for (const target of ["preview", "release"]) {
    const result = checkRelease(packed(target), { expectCommit: COMMIT, expectTarget: target });
    assert.equal(result.failed, null, result.problems.join("\n"));
    assert.deepEqual(result.problems, []);
    assert.equal(result.manifest.target, target);
  }
});

test("a changed byte is caught, even when the size is the same", () => {
  const dir = packed();
  const file = join(dir, "en/about/index.html");
  const body = readFileSync(file);
  body[body.indexOf("Placeholder")] = "p".charCodeAt(0);
  writeFileSync(file, body);
  const { failed, text } = failure(dir);
  assert.equal(failed, "changed files");
  assert.match(text, /en\/about\/index\.html does not match its SHA-256/);
});

test("a file that grew or shrank is caught", () => {
  const dir = packed();
  writeFileSync(join(dir, CSS), "body{margin:0;background:red}");
  const { failed, text } = failure(dir);
  assert.equal(failed, "changed files");
  assert.match(text, /assets\/site\.VB2UAZBR\.css is 29 bytes, the manifest says \d+/);
});

test("an extra file is caught", () => {
  const dir = packed();
  writeFileSync(join(dir, "en/extra.html"), "<p>added after packing</p>");
  const { failed, text } = failure(dir);
  assert.equal(failed, "extra files");
  assert.match(text, /en\/extra\.html is in the folder and not in the manifest/);
});

test("a missing file is caught", () => {
  const dir = packed();
  rmSync(join(dir, "en/lesson-one/index.html"));
  const { failed, text } = failure(dir);
  assert.equal(failed, "missing files");
  assert.match(text, /en\/lesson-one\/index\.html is in the manifest and not in the folder/);
});

test("a pack built from another commit is caught", () => {
  const { failed, text } = failure(packed(), { expectCommit: COMMIT_B });
  assert.equal(failed, "commit");
  assert.match(text, new RegExp(`the release was built from ${COMMIT}, not from ${COMMIT_B}`));
});

test("a pack of another product is caught", () => {
  const dir = packed();
  rewrite(dir, (m) => {
    m.product = "university";
  });
  const { failed, text } = failure(dir);
  assert.equal(failed, "manifest");
  assert.match(text, /this is a release of the product "university", not of school/);
  // Another product's own format is no better.
  rewrite(dir, (m) => {
    m.product = "school";
    m.format = "im.university.release";
  });
  assert.match(failure(dir).text, /deploy-manifest\.json is im\.university\.release version 1, not im\.school\.release version 1/);
  rewrite(dir, (m) => {
    m.format = "im.school.release";
    m.host = "uat-school.islam.museum";
  });
  assert.match(failure(dir).text, /the release is for the host "uat-school\.islam\.museum", not school\.islam\.museum/);
});

test("a manifest edited after packing no longer matches its own digest", () => {
  const dir = packed();
  const file = join(dir, "deploy-manifest.json");
  writeFileSync(file, readFileSync(file, "utf8").replace('"edition": "2026.12-test.1"', '"edition": "2027.01"'));
  const { failed, text } = failure(dir);
  assert.equal(failed, "manifest");
  assert.match(text, /does not match its own digest: it was changed after packing/);
});

test("no manifest, an unreadable manifest, or a manifest that lists a path outside the release", () => {
  const dir = packed();
  rewrite(dir, (m) => {
    m.files[0].path = "../outside.html";
  });
  assert.match(failure(dir).text, /lists "\.\.\/outside\.html", which is not a path inside a release/);
  writeFileSync(join(dir, "deploy-manifest.json"), "{ not json");
  assert.deepEqual(failure(dir), { failed: "manifest", text: "deploy-manifest.json cannot be read" });
  rmSync(join(dir, "deploy-manifest.json"));
  assert.match(failure(dir).text, /deploy-manifest\.json is missing: pack the build first/);
});

test("a manifest that lists nothing, lists a file twice or names no commit is caught", () => {
  let dir = packed();
  rewrite(dir, (m) => {
    m.files = [];
  });
  assert.deepEqual(failure(dir), { failed: "manifest", text: "deploy-manifest.json lists no files" });
  dir = packed();
  rewrite(dir, (m) => {
    m.files.push({ ...m.files[0] });
  });
  assert.deepEqual(failure(dir), { failed: "manifest", text: "deploy-manifest.json lists a file twice" });
  dir = packed();
  rewrite(dir, (m) => {
    m.commit = "unknown";
  });
  assert.deepEqual(failure(dir), { failed: "manifest", text: 'the manifest gives no usable commit and date (release id "20261216-unknown-p")' });
});

test("a manifest whose types, total or page count do not describe the files is caught", () => {
  // These three are not part of the digest, so each is checked against the files themselves.
  let dir = packed();
  rewrite(dir, (m) => {
    m.files.find((f) => f.path === "sw.js").type = "text/html; charset=utf-8";
  });
  assert.deepEqual(failure(dir), { failed: "changed files", text: "sw.js is listed as text/html; charset=utf-8, the host serves it as text/javascript; charset=utf-8" });
  dir = packed();
  rewrite(dir, (m) => {
    m.totalBytes += 1;
  });
  assert.match(failure(dir).text, /^the files add up to \d+ bytes, the manifest says \d+$/);
  dir = packed();
  rewrite(dir, (m) => {
    m.pages += 1;
  });
  assert.deepEqual(failure(dir), { failed: "changed files", text: "the release has 6 pages, the manifest says 7" });
});

test("only preview and release are allowed, and the one expected", () => {
  const dir = packed();
  assert.deepEqual(failure(dir, { expectTarget: "release" }), { failed: "target", text: "this is a preview build, not a release build" });
  rewrite(dir, (m) => {
    m.target = "fixture";
  });
  const { failed, text } = failure(dir);
  assert.equal(failed, "target");
  assert.match(text, /the manifest's target is "fixture": only preview and release are ever deployed/);
});

test("a pack built from uncommitted changes is refused unless that was allowed", () => {
  const dir = packed("preview", {}, { dirty: true });
  assert.deepEqual(failure(dir), { failed: "commit", text: "the release was built from a tree with uncommitted changes" });
  assert.equal(checkRelease(dir, { allowDirty: true }).failed, null);
});

test("a link inside the pack is caught", () => {
  const dir = packed();
  symlinkSync(join(dir, "robots.txt"), join(dir, "en/robots-link.txt"));
  const { failed, text } = failure(dir);
  assert.equal(failed, "links");
  assert.match(text, /en\/robots-link\.txt is a link/);
});

test("a hard link or a named pipe inside the pack is caught", (t) => {
  const dir = packed();
  const outside = join(packDir(), "..", "outside.txt");
  writeFileSync(outside, "OUTSIDE");
  linkSync(outside, join(dir, "en/outside.txt"));
  assert.deepEqual(failure(dir), { failed: "links", text: "en/outside.txt has more than one name (a hard link)" });
  const piped = packed();
  if (spawnSync("mkfifo", [join(piped, "assets/pipe.css")]).status !== 0) return t.skip("mkfifo is not available here");
  assert.deepEqual(failure(piped), { failed: "links", text: "assets/pipe.css is not a plain file" });
});

test("a pack without robots.txt or llms.txt, or whose build.json says otherwise, is caught", () => {
  for (const need of ["robots.txt", "llms.txt", "404.html"]) {
    const dir = packed();
    rmSync(join(dir, need));
    rewrite(dir, (m) => {
      m.files = m.files.filter((f) => f.path !== need);
      m.totalBytes = m.files.reduce((n, f) => n + f.bytes, 0);
      m.pages = m.files.filter((f) => f.path.endsWith(".html")).length;
    });
    assert.deepEqual(failure(dir), { failed: "required files", text: `${need} is missing` });
  }
  // A build.json of another commit than the manifest's, re-hashed so the file itself matches.
  const dir = packed();
  const built = JSON.parse(readFileSync(join(dir, "build.json"), "utf8"));
  writeFileSync(join(dir, "build.json"), JSON.stringify({ ...built, commit: COMMIT_B }));
  const body = readFileSync(join(dir, "build.json"));
  rewrite(dir, (m) => {
    const entry = m.files.find((f) => f.path === "build.json");
    m.totalBytes += body.length - entry.bytes;
    entry.bytes = body.length;
    entry.sha256 = createHash("sha256").update(body).digest("hex");
  });
  const { failed, text } = failure(dir);
  assert.equal(failed, "required files");
  assert.match(text, new RegExp(`build\\.json says commit "${COMMIT_B}", the manifest says "${COMMIT}"`));
});

test("an offline manifest that disagrees with the packed files is caught", () => {
  // A hash that is not the file's: a browser would refuse the file when saving the course for offline use.
  const wrong = { format: "im.school.offline/1", files: [{ path: "/en/", bytes: 10, sha256: "0".repeat(64), group: "core" }] };
  let result = failure(packed("preview", { files: { "offline/manifest.json": JSON.stringify(wrong) } }));
  assert.equal(result.failed, "offline pack");
  assert.match(result.text, /the offline pack describes \/en\/ with another size or SHA-256 than the file in the release/);
  // A file that is not in the release at all.
  const absent = { format: "im.school.offline/1", files: [{ path: "/en/not-built/", bytes: 1, sha256: "0".repeat(64) }, { path: "../outside", bytes: 1, sha256: "0".repeat(64) }] };
  result = failure(packed("preview", { files: { "offline/manifest.json": JSON.stringify(absent) } }));
  assert.equal(result.failed, "offline pack");
  assert.match(result.text, /the offline pack offers \/en\/not-built\/, which is not in the release/);
  assert.match(result.text, /the offline pack offers \.\.\/outside, which is not in the release/);
  result = failure(packed("preview", { files: { "offline/manifest.json": "{}" } }));
  assert.deepEqual(result, { failed: "offline pack", text: "offline/manifest.json offers no files" });
});

test("a sitemap address on another host is caught", () => {
  for (const address of ["https://uat-school.islam.museum/en/about/", "https://islam.museum/en/about/", "http://school.islam.museum/en/about/"]) {
    const { failed, text } = failure(packed("release", { files: { "sitemap.txt": `${ORIGIN}/en/\n${address}\n${ORIGIN}/en/lesson-one/\n` } }));
    assert.equal(failed, "sitemap");
    assert.match(text, new RegExp(`sitemap\\.txt names ${address.replaceAll(".", "\\.")}, which is not on https://school\\.islam\\.museum`));
  }
});

test("a sitemap address that is not a page of the release, or not one meant for indexing, is caught", () => {
  const urlset = (urls) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`;
  const all = [`${ORIGIN}/en/`, `${ORIGIN}/en/about/`, `${ORIGIN}/en/lesson-one/`];
  let result = failure(packed("release", { files: { "sitemaps/pages-en.xml": urlset([...all, `${ORIGIN}/en/lesson-two/`]) } }));
  assert.equal(result.failed, "sitemap");
  assert.match(result.text, /sitemaps\/pages-en\.xml names https:\/\/school\.islam\.museum\/en\/lesson-two\/, which is not a page of the release/);
  result = failure(packed("release", { files: { "sitemaps/pages-en.xml": urlset([...all, `${ORIGIN}/en/my-work/`]) } }));
  assert.match(result.text, /names https:\/\/school\.islam\.museum\/en\/my-work\/, a page the build does not offer to search engines/);
  // A page meant for indexing that no sitemap names.
  result = failure(packed("release", { files: { "sitemaps/pages-en.xml": urlset(all.slice(0, 2)), "sitemap.txt": `${all.slice(0, 2).join("\n")}\n` } }));
  assert.match(result.text, /en\/lesson-one\/index\.html is offered to search engines and no sitemap names it/);
  // A sitemap index that names a sitemap the release does not hold; and a release with no sitemap.xml at all.
  result = failure(packed("release", { files: { "sitemaps/pages-en.xml": null } }));
  assert.match(result.text, /sitemap\.xml names the sitemap https:\/\/school\.islam\.museum\/sitemaps\/pages-en\.xml, which is not in the release/);
  result = failure(packed("release", { files: { "sitemap.xml": null } }));
  assert.match(result.text, /a release must carry sitemap\.xml/);
});

test("the check stops at the first class of failure, so the message names one thing to fix", () => {
  const dir = packed();
  writeFileSync(join(dir, CSS), "changed");
  writeFileSync(join(dir, "en/extra.html"), "extra");
  rmSync(join(dir, "llms.txt"));
  // Wrong commit, a missing file, an extra file and a changed file: the commit is reported, alone.
  assert.deepEqual(failure(dir, { expectCommit: COMMIT_B }), { failed: "commit", text: `the release was built from ${COMMIT}, not from ${COMMIT_B}` });
  assert.deepEqual(failure(dir), { failed: "missing files", text: "llms.txt is in the manifest and not in the folder" });
});

test("the command exits 0 for a good pack and 1, with the class of failure, for a bad one", () => {
  const tool = fileURLToPath(new URL("../tools/check-release.mjs", import.meta.url));
  const dir = packed();
  const good = spawnSync(process.execPath, [tool, dir, "--expect-commit", COMMIT, "--expect-target", "preview"], { encoding: "utf8" });
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /School preview 20261216-0123456789a-p: \d+ files, 6 pages/);
  assert.match(good.stdout, /the release matches its manifest/);
  const wrong = spawnSync(process.execPath, [tool, dir, "--expect-commit", COMMIT_B], { encoding: "utf8" });
  assert.equal(wrong.status, 1);
  assert.match(wrong.stderr, /::error::The release failed its check \(commit\): do not publish it/);
  assert.match(wrong.stderr, /PROBLEM {2}the release was built from/);
  assert.equal(spawnSync(process.execPath, [tool], { encoding: "utf8" }).status, 2);
});
