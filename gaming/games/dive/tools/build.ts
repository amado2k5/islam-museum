// The release build of DIVE. DIVE is an immersive experience with a host of its own (dive.islam.museum), not one of
// the games: it is not in games/registry.json, the games' release build (tools/build.ts) never sees it, and this is
// the only thing DIVE's deployment publishes.
//
// What it makes, in dist/dive/ (or --out):
//   index.html         the page, at the root of the host
//   404.html           the page for an address that is not there: no script, a link to the museum
//   assets/…           every script and style, each named by the hash of its content
//   data/…             the ocean compiled from the museum's records (npm run dive:compile makes it first)
//   release.json       the manifest: commit, every file with its size and SHA-256
// The media pack (scanned rock and coral, photographed materials, the banner's picture) is not in a release: media
// is never in git, so it is uploaded on its own (workers/dive/publish.mjs media) and the host answers /media/ from it.
// The response headers are not part of a release either: the host decides them (workers/dive/src/route.js).
//
// Usage: npx tsx --tsconfig tsconfig.json games/dive/tools/build.ts [--out dist/dive] [--home https://islam.museum/]
// Nothing here uploads anything. games/dive/tools/check-release.mjs verifies a built release, and
// games/dive/tools/local-host.ts serves it on this machine behind the host's own code.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const arg = (name: string, fallback: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const out = resolve(root, arg("out", "dist/dive"));
const home = arg("home", "https://islam.museum/");
if (!/^https:\/\/(uat\.)?islam\.museum\/$/.test(home)) throw new Error(`--home must be the museum's address, https://islam.museum/ or https://uat.islam.museum/, got ${home}`);
if (!out.startsWith(resolve(root, "dist") + "/")) throw new Error(`the output folder must be inside gaming/dist, got ${out}`);

// The ocean must have been compiled, and from the commit that is being built.
const ocean = resolve(root, "games/dive/data/generated");
if (!existsSync(resolve(ocean, "world.json")) || !existsSync(resolve(ocean, "index.json"))) throw new Error("the ocean has not been compiled: run npm run dive:compile first");
const world = JSON.parse(readFileSync(resolve(ocean, "world.json"), "utf8")) as { format: string; builtFrom?: string; digest?: string; profile?: string };
if (world.format !== "im.dive.world") throw new Error(`games/dive/data/generated/world.json is ${world.format}, not im.dive.world`);

const git = (...args: string[]): string => {
  try {
    return execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
};

// Where the page finds its records and its media: beside itself, on its own host.
process.env.VITE_DIVE_DATA = "./data/";
process.env.VITE_DIVE_MEDIA = "./media/";
const alias = { "@im/kernel": "packages/kernel/src", "@im/worldkit": "packages/worldkit/src", "@im/dive": "games/dive/src", "@im/audio": "packages/audio/src", "@im/platform": "packages/platform/src" };
rmSync(out, { recursive: true, force: true });
await build({
  // DIVE's own folder is the root, so that its page is the root of its host.
  root: resolve(root, "games/dive"),
  configFile: false,
  envDir: false,
  // Relative addresses, so the release works at the root of a host or under any folder of one.
  base: "./",
  logLevel: "warn",
  publicDir: false,
  resolve: { alias: Object.fromEntries(Object.entries(alias).map(([k, v]) => [k, resolve(root, v)])) },
  define: { "import.meta.env.VITE_DIVE_DATA": JSON.stringify("./data/"), "import.meta.env.VITE_DIVE_MEDIA": JSON.stringify("./media/") },
  build: {
    target: "es2023",
    outDir: out,
    emptyOutDir: true,
    sourcemap: false,
    // The engine is one large module; the warning is noise here and the manifest states every size.
    chunkSizeWarningLimit: 4096,
    rollupOptions: { input: { index: resolve(root, "games/dive/index.html") } },
  },
  worker: { format: "es" },
});
if (!existsSync(resolve(out, "index.html"))) throw new Error("the build made no page");

// The ocean, as compiled: every file of it, and nothing else from that folder's surroundings.
cpSync(ocean, resolve(out, "data"), { recursive: true });

// An address that is not there: a page with no script (the host's policy would refuse one) that names the museum.
writeFileSync(
  resolve(out, "404.html"),
  `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1" />\n    <meta name="robots" content="noindex" />\n    <title>DIVE · islam.museum</title>\n  </head>\n  <body>\n    <p>There is nothing at this address.</p>\n    <p><a href="./">DIVE</a> · <a href="${home}">islam.museum</a></p>\n  </body>\n</html>\n`,
);

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : [resolve(dir, e.name)]));
}
const files = walk(out)
  .map((f) => ({ path: relative(out, f).split("\\").join("/"), bytes: statSync(f).size, sha256: createHash("sha256").update(readFileSync(f)).digest("hex") }))
  .sort((a, b) => (a.path < b.path ? -1 : 1));
// A release is code and the compiled records. Media belongs on R2 by the museum's hosting rule and is never in git.
const media = files.filter((f) => /\.(mp3|m4a|wav|ogg|flac|mp4|webm|mov|png|jpe?g|webp|gif|avif|glb|gltf|bin|ktx2)$/i.test(f.path));
if (media.length) throw new Error(`a release holds code and records only, but the build produced media: ${media.map((f) => f.path).join(", ")}`);
// The page must have been told where its records and its media are: nothing of the development layout may be left.
const scripts = files.filter((f) => f.path.startsWith("assets/") && f.path.endsWith(".js")).map((f) => readFileSync(resolve(out, f.path), "utf8"));
// (the development folders may still be written in it as the value used when nothing else is given; then the value
// given here must be written beside them)
const told = (name: string, value: string): boolean => scripts.some((s) => new RegExp(`${name}:\\s*[\`"']${value.replaceAll(".", "\\.")}[\`"']`).test(s));
const names = (text: string): boolean => scripts.some((s) => s.includes(text));
if ((names("data/generated/") && !told("VITE_DIVE_DATA", "./data/")) || (names("../../media/dive/") && !told("VITE_DIVE_MEDIA", "./media/"))) throw new Error("the built page would look in the development folders for its records or its media");
if (!names("./data/") || !names("./media/")) throw new Error("the built page does not name ./data/ and ./media/");

const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { version: string; dependencies: Record<string, string>; devDependencies: Record<string, string> };
const data = files.filter((f) => f.path.startsWith("data/"));
const manifest = {
  format: "im.dive.release",
  version: 1,
  workspaceVersion: pkg.version,
  commit: git("rev-parse", "HEAD"),
  // The commit's own date, so that the same commit always builds the same manifest.
  commitDate: git("show", "-s", "--format=%cI", "HEAD"),
  // Uncommitted changes to DIVE, to what it is built from, or to the records its ocean is compiled from.
  dirty: git("status", "--porcelain", "--", ".", "../data", "../schema") !== "",
  home,
  built: { node: process.version, vite: pkg.devDependencies.vite, three: pkg.dependencies.three },
  ocean: { builtFrom: world.builtFrom ?? null, digest: world.digest ?? null, profile: world.profile ?? null, files: data.length, bytes: data.reduce((n, f) => n + f.bytes, 0) },
  totalBytes: files.reduce((n, f) => n + f.bytes, 0),
  files,
};
writeFileSync(resolve(out, "release.json"), `${JSON.stringify(manifest, null, 1)}\n`);
const mb = (n: number) => (n / 1_048_576).toFixed(2);
console.log(`DIVE release ${manifest.commit.slice(0, 11)}${manifest.dirty ? " (uncommitted changes)" : ""}: ${files.length} files, ${mb(manifest.totalBytes)} MB; the ocean ${data.length} files, ${mb(manifest.ocean.bytes)} MB, compiled from ${world.builtFrom ?? "an unknown commit"}`);
for (const f of files.filter((x) => !x.path.startsWith("data/")).sort((a, b) => b.bytes - a.bytes).slice(0, 6)) console.log(`  ${mb(f.bytes).padStart(7)} MB  ${f.path}`);
