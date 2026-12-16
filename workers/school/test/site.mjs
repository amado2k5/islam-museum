// A tiny built tree of the school in a temporary folder, shaped like the output of school/src/build.mjs: the same
// files, the same markers on a page, the same build.json and offline manifest. Tests pack it, break it and serve it.
// Nothing here is a lesson: the pages hold placeholder text only.
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export const ORIGIN = "https://school.islam.museum";
export const COMMIT = "0123456789abcdef0123456789abcdef01234567";
export const COMMIT_B = "a707db02d7fe3919a07fa35d7541ea99e3ff065a";
export const META = { commit: COMMIT, commitDate: "2026-12-16T09:00:00+00:00", run: "1001", node: "v22.0.0" };
export const CSS = "assets/site.VB2UAZBR.css";
export const JS = "assets/app.EHJJNAOS.js";
export const FONT = "assets/fonts/atkinson.XD2DM5SQ.woff2";
export const DATA = "assets/search.aba83326f4.json";

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const made = [];
/** A new temporary folder, by its real path, removed when the test process ends. */
export function tempDir(name = "im-school-test-") {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), name)));
  made.push(dir);
  return dir;
}
process.on("exit", () => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});

/** A page as the school's shell writes it: canonical address, robots tag, draft band in a preview, no inline code. */
export function page(target, path, { index = true, body = "<p>Placeholder.</p>", head = "" } = {}) {
  const preview = target !== "release";
  const robots = preview || !index ? "noindex, nofollow" : "index, follow, max-snippet:-1, max-image-preview:large";
  return `<!doctype html>
<html lang="en" dir="ltr" data-kind="page" data-target="${target}">
<head>
<meta charset="utf-8">
<title>School ${path}</title>
<link rel="canonical" href="${ORIGIN}${path}">
<meta name="robots" content="${robots}">
<link rel="stylesheet" href="/${CSS}">
<script src="/${JS}" defer></script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","url":"${ORIGIN}/en/"}</script>${head}
</head>
<body>
${preview ? '<p class="draft-band" data-chrome role="note">Draft preview. Not for teaching.</p>\n' : ""}<main id="main">${body}</main>
</body>
</html>
`;
}

const PAGES = [
  { path: "/en/", index: true },
  { path: "/en/about/", index: true },
  { path: "/en/lesson-one/", index: true },
  { path: "/en/my-work/", index: false },
  { path: "/404.html", index: false },
];
const fileOf = (path) => (path.endsWith("/") ? `${path.slice(1)}index.html` : path.slice(1));

/**
 * Writes the tree and returns its folder.
 *   target   preview (default) or release
 *   files    extra or replacement files: { "path": "text" | Buffer }; null removes a file
 *   build    values laid over build.json
 *   tag      text that makes this build's pages and scripts differ from another's
 */
export function makeSite({ target = "preview", files = {}, build = {}, commit = COMMIT, tag = "one" } = {}) {
  const dir = tempDir("im-school-built-");
  const release = target === "release";
  const tree = {
    "index.html": `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Islam Museum School</title><link rel="canonical" href="${ORIGIN}/en/"><meta http-equiv="refresh" content="0; url=/en/"><meta name="robots" content="noindex, follow"></head><body><p><a href="/en/">Islam Museum School</a></p></body></html>\n`,
    ...Object.fromEntries(PAGES.map((p) => [fileOf(p.path), page(target, p.path, { index: p.index, body: `<p>Placeholder ${tag}.</p>` })])),
    [CSS]: `body{margin:0}/* ${tag} */`,
    [JS]: `"use strict";/* ${tag} */`,
    [FONT]: Buffer.from([0x77, 0x4f, 0x46, 0x32, 0, 1, 2, 3]),
    [DATA]: JSON.stringify({ items: [tag] }),
    "favicon.svg": '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48"/></svg>\n',
    "site.webmanifest": JSON.stringify({ name: "Islam Museum School", start_url: "/en/" }),
    "sw.js": '"use strict";self.addEventListener("install",()=>self.skipWaiting());',
    "robots.txt": release ? `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n` : "# Preview build. Nothing here is to be indexed.\nUser-agent: *\nDisallow: /\n",
    "llms.txt": `# Islam Museum School\n\nEditorial status: ${release ? "approved" : "DRAFT"}.\n`,
  };
  if (release) {
    const indexed = PAGES.filter((p) => p.index).map((p) => ORIGIN + p.path);
    tree["sitemap.txt"] = `${indexed.join("\n")}\n`;
    tree["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<sitemap><loc>${ORIGIN}/sitemaps/pages-en.xml</loc></sitemap>\n</sitemapindex>\n`;
    tree["sitemaps/pages-en.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`;
  }
  for (const [path, body] of Object.entries(files)) {
    if (body === null) delete tree[path];
    else tree[path] = body;
  }
  // As the build does: the offline pack lists pages and assets (not the bare-host page) by address, size and hash.
  if (!("offline/manifest.json" in files)) {
    const offline = Object.keys(tree).filter((f) => (/\.html$|^assets\//.test(f) || f === "favicon.svg" || f === "site.webmanifest") && f !== "index.html").sort();
    tree["offline/manifest.json"] = JSON.stringify({ format: "im.school.offline/1", edition: "2026.12-test.1", files: offline.map((f) => ({ path: `/${f.replace(/index\.html$/, "")}`, bytes: Buffer.byteLength(tree[f]), sha256: sha256(tree[f]), group: "core" })) });
  }
  if (!("build.json" in files)) {
    tree["build.json"] = `${JSON.stringify({ format: "im.school.build/1", product: "school", host: "school.islam.museum", target, edition: "2026.12-test.1", schema: 1, commit, approvals_digest: "f".repeat(64), approved: release, releasable: release, pages: PAGES.map((p) => ({ path: p.path, updated: "2026-12-16", index: p.index && release })), ...build }, null, 1)}\n`;
  }
  for (const [path, body] of Object.entries(tree)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

/** A folder path that does not exist yet, for a pack. */
export const packDir = () => join(tempDir("im-school-pack-"), "pack");
