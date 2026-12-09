// DIVE's host on this machine: the DIVE Worker's own code (workers/dive) serving a built release from a folder laid
// out exactly like the bucket, with the media pack beside it when this machine has it. Every check of a release runs
// against it, never against UAT or production (founder rule, 28 November 2026: agents test locally; the hosted
// copies are the founder's to deploy and look at).
// Usage as a server: npx tsx --tsconfig tsconfig.json games/dive/tools/local-host.ts [release dir=dist/dive] [port=4350]
// Usage as a check:  npx tsx --tsconfig tsconfig.json games/dive/tools/local-host.ts [release dir=dist/dive] --check [--no-media]
//   (asks the host for the page, its script and style, the ocean's first files, the not-found page and, when the
//   pack is here, a media file and the banner's picture, and reads the headers of each)
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript modules of the Worker, with no type declarations
import worker from "../../../../workers/dive/src/index.js";
// @ts-expect-error
import { folderBucket } from "../../../../workers/dive/test/fake-bucket.mjs";

export interface DiveHost {
  base: string;
  releaseId: string;
  withMedia: boolean;
  /** The folder bucket, which records every key read (bucket.reads). */
  bucket: { reads: string[] };
  close: () => void;
}

const here = fileURLToPath(new URL(".", import.meta.url));

/**
 * Serves the release in releaseDir on 127.0.0.1 (port 0: any free port). `media: false` leaves the pack out although
 * this machine has it: the host as it is on the build's runner, and in an environment before its media is uploaded.
 */
export async function startDiveHost(releaseDir = "dist/dive", port = 0, media = true): Promise<DiveHost> {
  const dir = resolve(releaseDir);
  const manifest = JSON.parse(readFileSync(join(dir, "release.json"), "utf8")) as { commit: string; commitDate: string };
  const releaseId = `${manifest.commitDate.slice(0, 10).replaceAll("-", "")}-${manifest.commit.slice(0, 11)}`;
  // A bucket on disk: dive/channel.json, dive/r/<release>/… and, when the pack is here, dive/media/…
  const bucketDir = mkdtempSync(join(tmpdir(), "im-dive-bucket-"));
  cpSync(dir, join(bucketDir, "dive", "r", releaseId), { recursive: true });
  writeFileSync(join(bucketDir, "dive", "channel.json"), JSON.stringify({ format: "im.dive.channel", version: 1, current: releaseId, previous: null, commit: manifest.commit, updatedAt: manifest.commitDate }));
  const pack = resolve(here, "../../../media/dive");
  const withMedia = media && existsSync(join(pack, "tex")) && existsSync(join(pack, "models"));
  if (withMedia) {
    // (the pack is large, so it is linked and not copied; only what the manifest names is ever uploaded)
    mkdirSync(join(bucketDir, "dive", "media"), { recursive: true });
    for (const folder of ["tex", "models", "front"]) if (existsSync(join(pack, folder))) symlinkSync(join(pack, folder), join(bucketDir, "dive", "media", folder), "dir");
  }
  const bucket = folderBucket(bucketDir);
  const env = { DIVE_BUCKET: bucket, ROBOTS: "disallow" };

  const server = createServer(async (req, res) => {
    try {
      const request = new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers as Record<string, string> });
      const response: Response = await worker.fetch(request, env);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (e) {
      res.writeHead(500).end(String(e));
    }
  });
  await new Promise<void>((done) => server.listen(port, "127.0.0.1", done));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  return {
    base: `http://127.0.0.1:${address.port}`,
    releaseId,
    withMedia,
    bucket,
    close: () => {
      server.close();
      rmSync(bucketDir, { recursive: true, force: true });
    },
  };
}

/** Asks the local host for what a visit asks for and reads the answers. Returns the problems found. */
export async function checkDiveHost(host: DiveHost, releaseDir: string): Promise<string[]> {
  const problems: string[] = [];
  const manifest = JSON.parse(readFileSync(join(resolve(releaseDir), "release.json"), "utf8")) as { files: { path: string; bytes: number }[] };
  const get = async (path: string, want: number): Promise<Response | null> => {
    const r = await fetch(host.base + path, { redirect: "manual" });
    if (r.status !== want) {
      problems.push(`${path} answered ${r.status}, not ${want}`);
      return null;
    }
    return r;
  };
  const page = await get("/", 200);
  if (page) {
    const html = await page.text();
    if (!/text\/html/.test(page.headers.get("content-type") ?? "")) problems.push("the page is not served as HTML");
    const csp = page.headers.get("content-security-policy") ?? "";
    if (!csp.includes("default-src 'none'") || !csp.includes("script-src 'self'")) problems.push("the page does not carry the host's content security policy");
    if (page.headers.get("x-robots-tag") !== "noindex") problems.push("the page is not marked noindex");
    for (const m of html.matchAll(/\b(?:src|href)="\.\/(assets\/[^"]+)"/g)) {
      const asset = await get(`/${m[1]}`, 200);
      if (asset && !/immutable/.test(asset.headers.get("cache-control") ?? "")) problems.push(`${m[1]} is not cached as unchanging`);
      await asset?.arrayBuffer();
    }
    if (!/assets\/[^"]+\.js/.test(html)) problems.push("the page names no script");
  }
  for (const path of ["data/world.json", "data/index.json"]) {
    const r = await get(`/${path}`, 200);
    const want = manifest.files.find((f) => f.path === path)?.bytes;
    if (r && (await r.arrayBuffer()).byteLength !== want) problems.push(`${path} came back another size than the manifest records`);
  }
  const missing = await get("/no-such-page.html", 404);
  if (missing && !(await missing.text()).includes("islam.museum")) problems.push("the not-found page does not name the museum");
  await get("/_channel", 200);
  await get("/.env", 404);
  if (host.withMedia) {
    const packManifest = JSON.parse(readFileSync(resolve(here, "../../../art/dive/manifest.json"), "utf8")) as { assets: { files: { path: string; bytes: number }[] }[]; other_files?: { path: string; bytes: number }[] };
    const all = [...packManifest.assets.flatMap((a) => a.files), ...(packManifest.other_files ?? [])];
    const samples = [all.find((f) => f.path.endsWith(".glb")), all.find((f) => f.path.startsWith("tex/")), ...all.filter((f) => f.path.startsWith("front/"))].filter((f): f is { path: string; bytes: number } => !!f);
    if (!samples.some((f) => f.path.startsWith("front/"))) problems.push("the media manifest does not name the banner's picture (front/)");
    for (const f of samples) {
      const r = await get(`/media/${f.path}`, 200);
      if (r && (await r.arrayBuffer()).byteLength !== f.bytes) problems.push(`media/${f.path} came back another size than the media manifest records`);
    }
  } else {
    // Without the pack the host says plainly that a media file is not there: the page then builds its fallback reef,
    // and the museum's banner shows its drawn sea.
    const r = await get("/media/front/banner-1600.webp", 404);
    if (r && r.headers.get("cache-control") !== "no-store") problems.push("a missing media file's answer may be cached, so the pack would stay missing after it is uploaded");
  }
  // The host reads its own folder of the bucket and nothing else.
  const stray = host.bucket.reads.filter((k) => !k.startsWith("dive/"));
  if (stray.length) problems.push(`the host read outside dive/: ${stray.slice(0, 3).join(", ")}`);
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const releaseDir = args[0] ?? "dist/dive";
  if (process.argv.includes("--check")) {
    const host = await startDiveHost(releaseDir, 0, !process.argv.includes("--no-media"));
    const problems = await checkDiveHost(host, releaseDir);
    console.log(`DIVE host for ${host.releaseId} at ${host.base}: ${host.bucket.reads.length} objects read${host.withMedia ? ", media pack present" : ", no media pack on this machine"}`);
    host.close();
    for (const p of problems) console.error(`PROBLEM  ${p}`);
    if (problems.length) process.exit(1);
    console.log("the local host serves the release as the real host would");
  } else {
    const host = await startDiveHost(releaseDir, Number(args[1] ?? 4350), !process.argv.includes("--no-media"));
    console.log(`DIVE host for ${host.releaseId}: ${host.base}/ (Ctrl-C to stop)${host.withMedia ? "" : "; no media pack on this machine, so the reef is the fallback"}`);
    process.on("SIGINT", () => (host.close(), process.exit(0)));
  }
}
