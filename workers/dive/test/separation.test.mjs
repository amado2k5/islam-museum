// DIVE's side of the walls round it (founder's instructions, 8 December 2026): DIVE has a build and a deployment of
// its own and a host of its own (dive.islam.museum), and it is an immersive experience, not one of the games. Its
// workflows build, test and deploy DIVE's own code and files and nothing of the website's or of the games'. The
// website's side is guarded in scripts/games-separation.test.ts, the games' in workers/games/test/separation.test.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../../../", import.meta.url);
const dir = new URL(".github/workflows/", root);
const read = (name) => readFileSync(new URL(name, dir), "utf8");
const file = (path) => readFileSync(new URL(path, root), "utf8");
const dive = readdirSync(dir).filter((f) => /^dive-.*\.yml$/.test(f));
/** A workflow's text without its comments, so that an explanation may name what the workflow does not touch. */
const code = (text) => text.split("\n").map((line) => line.replace(/(^|\s)#.*$/, "")).join("\n");

test("DIVE has its five workflows, and no other workflow is named like them", () => {
  assert.deepEqual(dive.sort(), ["dive-build.yml", "dive-deploy-env.yml", "dive-deploy-uat.yml", "dive-deploy.yml", "dive-media.yml"]);
});

test("no DIVE workflow builds, publishes or deploys anything of the website or of the games", () => {
  for (const name of dive) {
    const text = code(read(name));
    const website = ["workers/site", "dist-assets", "pages deploy", "r2-sync/batch", "publish.mjs --dist", "npm run build\n", "npm run validate", "site/", "PAGES_PROJECT", "R2_SYNC_TOKEN"];
    const games = ["workers/games", "games-release", "games/r/", "games/channel", "games/media", "games-media", "build:release", "check:release", "gaming/dist/release", "gaming/tools/check-release.mjs", "islam-museum-games", "games.islam.museum", "registry.json"];
    for (const forbidden of [...website, ...games]) assert.ok(!text.includes(forbidden), `${name} mentions ${forbidden}`);
    // No workflow but DIVE's own is called or looked up.
    assert.ok(!/(?<!dive-)(deploy-env|deploy-uat|deploy|build|validate|media)\.yml/.test(text), `${name} names a workflow that is not DIVE's`);
    // The only uploads are the build's artifact and the publisher's, which is confined to dive/ (publish.test.mjs).
    assert.ok(!/aws s3|wrangler r2|s3api/.test(text), `${name} talks to the bucket directly instead of through the publisher`);
    // The one publisher a DIVE workflow may run is DIVE's.
    for (const m of text.matchAll(/node (\S*publish\.mjs)/g)) assert.equal(m[1], "workers/dive/publish.mjs", `${name} runs ${m[1]}`);
  }
});

test("the build runs only for DIVE's own files, and the deploys only when a person starts them", () => {
  const build = read("dive-build.yml");
  const paths = [...build.matchAll(/^\s+- "([^"]+)"$/gm)].map((m) => m[1]);
  assert.deepEqual([...new Set(paths)].sort(), [
    ".github/workflows/dive-*.yml",
    "gaming/art/dive/**",
    "gaming/games/dive/**",
    "gaming/package-lock.json",
    "gaming/package.json",
    "gaming/packages/kernel/**",
    "gaming/packages/platform/**",
    "gaming/tsconfig.json",
    "gaming/vitest.config.ts",
    "workers/dive/**",
  ]);
  // Each path is listed for pull requests and again for pushes to main.
  for (const p of new Set(paths)) assert.equal(paths.filter((x) => x === p).length, 2, `${p} is not listed for both events`);
  assert.ok(!/secrets\./.test(code(build)), "the build needs no secret");
  assert.match(build, /name: dive-release/);
  for (const name of ["dive-deploy-uat.yml", "dive-deploy.yml", "dive-media.yml"]) {
    const text = code(read(name));
    const triggers = text.slice(text.indexOf("\non:"), text.indexOf("\npermissions:"));
    assert.match(triggers, /workflow_dispatch:/);
    assert.ok(!/\b(push|pull_request|schedule|workflow_run):/.test(triggers), `${name} can start without a person`);
    if (name !== "dive-media.yml") assert.match(text, /uses: \.\/\.github\/workflows\/dive-deploy-env\.yml/);
    else assert.match(text, /Only the repository owner or an admin may start this workflow/);
  }
  const shared = code(read("dive-deploy-env.yml"));
  assert.match(shared, /\non:\n  workflow_call:/);
  assert.match(shared, /Only the repository owner or an admin may start this workflow/);
  // Production and UAT never share a concurrency group, and neither shares one with the website's or the games' deploys.
  assert.match(read("dive-deploy-uat.yml"), /group: dive-deploy-uat\n/);
  assert.match(read("dive-deploy.yml"), /group: dive-deploy-production\n/);
  assert.match(read("dive-media.yml"), /group: dive-media-\$\{\{ inputs\.environment \}\}\n/);
});

test("a UAT run is refused if it names anything of production, and production is dive.islam.museum alone", () => {
  const shared = read("dive-deploy-env.yml");
  for (const guard of [
    '[ "$R2_BUCKET" = "islam-museum-search" ] || fail',
    '[ "$R2_BUCKET" != "islam-museum-search" ] || fail',
    '[ "$WRANGLER_ENV" = "$ENVIRONMENT" ] || fail',
    'a $ENVIRONMENT run may not take the production host',
    '[ "$ENVIRONMENT" != "production" ] && [ "$host" = "dive.islam.museum" ]',
    '[ "$ENVIRONMENT" = "production" ] && [ "$host" != "dive.islam.museum" ]',
    '[ "$bucket" = "$R2_BUCKET" ]',
  ]) {
    assert.ok(shared.includes(guard), guard);
  }
  const media = read("dive-media.yml");
  for (const guard of ['[ "$R2_BUCKET" = "islam-museum-search" ] || fail', '[ "$R2_BUCKET" != "islam-museum-search" ] || fail']) assert.ok(media.includes(guard), guard);
});

test("the Worker's configuration names DIVE's two hosts and buckets, and offers both to search engines", () => {
  const text = file("workers/dive/wrangler.production.toml").split("\n").filter((line) => !line.trim().startsWith("#")).join("\n");
  const at = text.indexOf("[env.uat]");
  assert.ok(at > 0, "there is a uat environment");
  const [production, uat] = [text.slice(0, at), text.slice(at)];
  assert.match(production, /^name = "islam-museum-dive"$/m);
  assert.match(production, /^routes = \[\{ pattern = "dive\.islam\.museum", custom_domain = true \}\]$/m);
  assert.match(production, /^binding = "DIVE_BUCKET"\nbucket_name = "islam-museum-search"$/m);
  assert.match(uat, /^routes = \[\{ pattern = "uat-dive\.islam\.museum", custom_domain = true \}\]$/m);
  assert.match(uat, /^binding = "DIVE_BUCKET"\nbucket_name = "islam-museum-uat"$/m);
  assert.ok(!uat.includes("islam-museum-search") && !/"dive\.islam\.museum"/.test(uat), "the uat section names nothing of production");
  // Crawlers and AI are welcome on both hosts (founder, 13 Dec 2026): every page is offered to a search engine.
  for (const section of [production, uat]) assert.match(section, /^ROBOTS = "allow"$/m);
  // One bucket binding per environment and nothing else: no other bucket, no key-value store, no secret.
  assert.equal([...text.matchAll(/^binding = /gm)].length, 2);
});

test("DIVE is not one of the games", () => {
  // It is not in the games' registry, so the games' release holds no page of it and the games host never serves it.
  const registry = JSON.parse(file("gaming/games/registry.json"));
  const ids = JSON.stringify(registry).match(/"id":\s*"[^"]+"/g) ?? [];
  assert.ok(ids.length > 0, "the registry lists the games");
  assert.ok(!ids.some((id) => /"dive"/.test(id)), "the games' registry lists DIVE");
  // The games' build does not start for a change to DIVE alone.
  const gamesBuild = read("games-build.yml");
  // (once for pull requests and once for pushes to main)
  for (const path of ['      - "!gaming/games/dive/**"\n', '      - "!gaming/art/dive/**"\n']) assert.equal(gamesBuild.split(path).length - 1, 2, `games-build.yml does not leave out ${path.trim()} for both events`);
  // DIVE's release is made by its own build, into its own folder, and holds no media.
  const scripts = JSON.parse(file("gaming/package.json")).scripts;
  assert.match(scripts["dive:build"], /games\/dive\/tools\/build\.ts$/);
  assert.match(scripts["dive:check"], /games\/dive\/tools\/check-release\.mjs dist\/dive$/);
  assert.ok(!scripts["build:release"].includes("dive"), "the games' release build names DIVE");
});

test("no agent session may run DIVE's publisher", () => {
  // The same wall the website's and the games' publishers have (founder's rule, 28 November 2026).
  const deny = JSON.parse(file(".claude/settings.json")).permissions.deny;
  assert.ok(deny.includes("Bash(*workers/dive/publish.mjs*)"), "DIVE's publisher is not on the deny list");
  assert.ok(deny.includes("Bash(*wrangler deploy*)"));
});
