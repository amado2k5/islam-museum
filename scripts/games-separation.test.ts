// The website's side of the wall between the website and the games (founder's instruction, 25 November 2026):
// "make sure the existing islam museum build and deployment workflows do not deploy the games code or files or
// resources". A museum page may link to a game and the site may carry a Play page and a menu entry; the games' code
// and files are built, tested and deployed only by the games-*.yml workflows. The games' side of the same wall is
// guarded in their own suite, workers/games/test/separation.test.mjs.
//
// DIVE stands behind the same wall (founder's instructions, 8 December 2026): it has a build, a deployment and a host
// of its own (dive.islam.museum), built, tested and deployed only by the dive-*.yml workflows, and it is an immersive
// experience, not a game: the museum's landing page carries a banner to it, and the games page and the menus do not
// list it. DIVE's side of the wall is guarded in workers/dive/test/separation.test.mjs.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const workflows = readdirSync(join(root, ".github/workflows")).filter((f) => f.endsWith(".yml"));
const website = workflows.filter((f) => !f.startsWith("games-") && !f.startsWith("dive-"));
const GAMES_PATHS = ["gaming/**", "workers/games/**", "docs/gaming/**", ".github/workflows/games-*.yml"];
/** DIVE's own paths beyond the gaming workspace and its documents, which the games' paths already cover. */
const DIVE_PATHS = ["workers/dive/**", ".github/workflows/dive-*.yml"];
/** A workflow without its comments and without its paths-ignore lists, which are the one place it names the games or DIVE. */
const code = (text: string) =>
  text
    .split("\n")
    .filter((line) => ![...GAMES_PATHS, ...DIVE_PATHS].some((p) => line.trim() === `- "${p}"`))
    .map((line) => line.replace(/(^|\s)#.*$/, ""))
    .join("\n");

describe("the website's workflows and the games", () => {
  it("no website workflow builds, tests, packs or deploys anything of the games", () => {
    expect(website.length).toBeGreaterThan(20);
    for (const name of website) {
      const text = code(read(`.github/workflows/${name}`));
      for (const forbidden of ["gaming/", "gaming ", "workers/games", "games-release", "games-build", "games-deploy", "games/r/", "games/channel"]) expect(text.includes(forbidden), `${name} mentions ${forbidden}`).toBe(false);
      for (const forbidden of ["workers/dive", "dive-release", "dive-build", "dive-deploy", "dive-media", "dive/r/", "dive/channel", "dive/media", "dive:build", "dive:compile", "islam-museum-dive"]) expect(text.includes(forbidden), `${name} mentions ${forbidden}`).toBe(false);
    }
  });

  it("DIVE has five workflows of its own, and they are not the website's", () => {
    expect(workflows.filter((f) => f.startsWith("dive-")).sort()).toEqual(["dive-build.yml", "dive-deploy-env.yml", "dive-deploy-uat.yml", "dive-deploy.yml", "dive-media.yml"]);
  });

  it("the website's test and build workflows do not run for a change to the games alone", () => {
    for (const name of ["validate.yml", "build.yml"]) {
      const text = read(`.github/workflows/${name}`);
      for (const path of [...GAMES_PATHS, ...DIVE_PATHS]) expect(text.includes(`- "${path}"`), `${name} does not ignore ${path}`).toBe(true);
      expect(text).toContain("paths-ignore:");
    }
  });

  it("the site Worker does not serve the games' folder, and the site's publish does not write or delete in it", () => {
    const route = read("workers/site/src/route.js");
    const dirs = route.match(/export const R2_DATA_DIRS = \[([^\]]*)\]/)![1]!;
    expect(dirs).not.toMatch(/"games"/);
    const wrangler = read("workers/site/wrangler.production.toml");
    for (const list of wrangler.matchAll(/^run_worker_first = \[(.*)\]$/gm)) expect(list[1]).not.toMatch(/"\/games/);
    expect(wrangler).not.toContain("islam-museum-games");
    const publish = read("workers/r2-sync/batch/publish.mjs");
    expect(publish).not.toMatch(/(dir|prefix): "games"/);
    expect(publish).not.toMatch(/"games\//);
    for (const config of ["workers/r2-sync/wrangler.toml", "workers/r2-sync/wrangler.production.toml"]) {
      for (const list of read(config).matchAll(/^ALLOWED_PREFIXES = "([^"]+)"/gm)) expect(list[1]!.split(",")).not.toContain("games/");
    }
  });

  it("the site Worker does not serve DIVE's folder, and the site's publish does not write or delete in it", () => {
    const route = read("workers/site/src/route.js");
    const dirs = route.match(/export const R2_DATA_DIRS = \[([^\]]*)\]/)![1]!;
    expect(dirs).not.toMatch(/"dive"/);
    const wrangler = read("workers/site/wrangler.production.toml");
    for (const list of wrangler.matchAll(/^run_worker_first = \[(.*)\]$/gm)) expect(list[1]).not.toMatch(/"\/dive/);
    expect(wrangler).not.toContain("islam-museum-dive");
    // One build serves both environments: the UAT museum sends the banner to the UAT copy of DIVE.
    expect(wrangler).toMatch(/^HOST_REWRITES = "[^"]*\bdive\.islam\.museum=uat-dive\.islam\.museum\b[^"]*"$/m);
    const publish = read("workers/r2-sync/batch/publish.mjs");
    expect(publish).not.toMatch(/(dir|prefix): "dive"/);
    expect(publish).not.toMatch(/"dive\//);
    for (const config of ["workers/r2-sync/wrangler.toml", "workers/r2-sync/wrangler.production.toml"]) {
      for (const list of read(config).matchAll(/^ALLOWED_PREFIXES = "([^"]+)"/gm)) expect(list[1]!.split(",")).not.toContain("dive/");
    }
  });

  it("DIVE is on the landing page as a banner of its own, and is not listed among the games", () => {
    const named: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(astro|ts|svelte|js|mjs)$/.test(entry) && /dive\.islam\.museum|DiveFront/.test(readFileSync(path, "utf8"))) named.push(path.slice(root.length + 1));
      }
    };
    walk(join(root, "site/src"));
    // The banner's own component, and the landing page that places it. Not the games page, the menus or any layout.
    expect(named.sort()).toEqual(["site/src/components/DiveFront.astro", "site/src/components/Landing.astro"]);
    // The landing page shows it only when its switch says DIVE's host is live: the website is deployed apart from
    // DIVE, and must not offer a door to an address that is not there yet.
    const landing = read("site/src/components/Landing.astro");
    expect(landing).toMatch(/^const DIVE_IS_LIVE = (true|false);$/m);
    expect(landing).toContain('{DIVE_IS_LIVE && <div class="museum-dive wrap"><DiveFront lang={lang} /></div>}');
    expect(landing.match(/<DiveFront\b/g)).toHaveLength(1);
    // Dive follows the closed World/Future grid so its full-width wrapper cannot become a grid cell.
    expect(landing).toMatch(/<div id="museum-future">[\s\S]*?<FutureStrip\b[^>]*\/>\s*<\/div>\s*<\/div>\s*\{DIVE_IS_LIVE && <div class="museum-dive wrap">/);
    const banner = read("site/src/components/DiveFront.astro");
    expect(banner).toContain('const HOST = "https://dive.islam.museum"');
    // The picture comes from DIVE's own host (media is never on Pages), and the page's policy allows it.
    expect(banner).toContain("${HOST}/media/front/banner-1600.webp");
    expect(read("site/public/_headers")).toMatch(/img-src [^;]*https:\/\/dive\.islam\.museum/);
    // Nothing that every page carries names DIVE: the banner is on the seven landing pages only.
    const shell = read("tools/deploy/shell-paths.list");
    expect(shell).not.toMatch(/DiveFront|dive-front|Landing\.astro/);
    // The games' registry, which the games page is built from, does not hold it.
    expect(JSON.stringify(JSON.parse(read("gaming/games/registry.json")))).not.toMatch(/"id":"dive"/);
  });

  it("the site imports nothing from the games' workspace", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        if (entry === "node_modules" || entry === "dist" || entry.startsWith(".")) continue;
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(astro|ts|tsx|js|mjs|svelte|json)$/.test(entry) && /(from\s+|import\(\s*|require\(\s*)["'][^"']*(\/gaming\/|workers\/games|workers\/dive)/.test(readFileSync(path, "utf8"))) offenders.push(path.slice(root.length + 1));
      }
    };
    for (const dir of ["site/src", "scripts", "workers/site", "workers/r2-sync"]) walk(join(root, dir));
    expect(offenders).toEqual([]);
    for (const file of ["package.json", "site/package.json", "site/astro.config.mjs", "vitest.config.ts"]) expect(read(file), file).not.toMatch(/["'/]gaming\//);
  });
});
