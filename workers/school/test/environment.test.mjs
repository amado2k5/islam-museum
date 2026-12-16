// The school's two environments: the names in tools/environment.mjs, the Worker's configuration and the publisher
// agree, and a run whose settings point one environment at the other's resources is refused.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { BUCKETS, CONFIG, ENVIRONMENTS, PRODUCTION_HOST, configOf, environmentProblems, readTables } from "../tools/environment.mjs";
import { tempDir } from "./site.mjs";

const config = readFileSync(CONFIG, "utf8");
const TOOL = fileURLToPath(new URL("../tools/environment.mjs", import.meta.url));
/** The configuration with one setting of one table changed: setIn(config, "env.uat.vars", "ROBOTS", '"allow"'). */
function setIn(text, table, key, value) {
  let at = "";
  let done = false;
  const out = text.split("\n").map((line) => {
    const header = /^\[\[?([A-Za-z0-9_.-]+)\]\]?$/.exec(line.trim());
    if (header) at = header[1];
    if (at !== table || !line.startsWith(`${key} = `)) return line;
    done = true;
    return `${key} = ${value}`;
  });
  assert.ok(done, `no ${key} in [${table}]`);
  return out.join("\n");
}
const problems = (environment, over = {}, text = config) => environmentProblems(environment, { bucket: ENVIRONMENTS[environment]?.bucket, wranglerEnv: ENVIRONMENTS[environment]?.wranglerEnv, config: text, ...over });

test("the names are the plan's: two Workers, two hosts, two buckets, two GitHub Environments", () => {
  assert.equal(PRODUCTION_HOST, "school.islam.museum");
  assert.deepEqual(ENVIRONMENTS.production, { githubEnvironment: "school-production", wranglerEnv: "", worker: "islam-museum-school", host: "school.islam.museum", bucket: "islam-museum-school" });
  assert.deepEqual(ENVIRONMENTS.uat, { githubEnvironment: "school-uat", wranglerEnv: "uat", worker: "islam-museum-school-uat", host: "uat-school.islam.museum", bucket: "islam-museum-school-uat" });
  assert.deepEqual(Object.keys(ENVIRONMENTS), ["production", "uat"]);
  assert.deepEqual(BUCKETS, ["islam-museum-school", "islam-museum-school-uat"]);
  // Nothing is shared between the two.
  for (const field of ["githubEnvironment", "worker", "host", "bucket"]) assert.notEqual(ENVIRONMENTS.production[field], ENVIRONMENTS.uat[field], field);
});

test("wrangler.production.toml names exactly these resources, closed to search engines, with no request logs", () => {
  assert.deepEqual(problems("production"), []);
  assert.deepEqual(problems("uat"), []);
  const production = configOf(config, "production");
  const uat = configOf(config, "uat");
  assert.deepEqual([production.worker, production.host, production.customDomain, production.bucket, production.binding], ["islam-museum-school", "school.islam.museum", true, "islam-museum-school", "SCHOOL_BUCKET"]);
  assert.deepEqual([uat.worker, uat.host, uat.customDomain, uat.bucket, uat.binding], ["islam-museum-school-uat", "uat-school.islam.museum", true, "islam-museum-school-uat", "SCHOOL_BUCKET"]);
  // Both start closed: production opens only when the founder releases an approved edition and changes this line.
  assert.deepEqual([production.robots, uat.robots], ["noindex", "noindex"]);
  assert.deepEqual([production.indexNowKey, uat.indexNowKey], ["", ""]);
  assert.deepEqual([production.observability, uat.observability], ["false", "false"]);
  // The file says plainly that nothing in it exists yet.
  assert.match(config, /TEMPLATE/);
  assert.match(config, /[Nn]othing (named )?(in this file|here) (exists|has been created|is provisioned)/);
});

test("the configuration shares nothing with another product", () => {
  const settings = config.split("\n").filter((line) => !line.trim().startsWith("#")).join("\n");
  for (const other of ["university", "dive", "games", "islam-museum-search", "islam-museum-uat\"", "\"islam.museum\"", "uat.islam.museum", "MUSEUM", "UNIVERSITY_BUCKET", "DIVE_BUCKET"]) assert.ok(!settings.includes(other), `the configuration names ${other}`);
  assert.deepEqual([...settings.matchAll(/bucket_name = "([^"]+)"/g)].map((m) => m[1]), ["islam-museum-school", "islam-museum-school-uat"]);
  assert.deepEqual([...settings.matchAll(/pattern = "([^"]+)"/g)].map((m) => m[1]), ["school.islam.museum", "uat-school.islam.museum"]);
  assert.match(settings, /^main = "src\/index\.js"$/m);
});

test("a UAT run that points at production, or the other way round, is refused", () => {
  // The GitHub Environment's variables name the other environment's resources.
  assert.deepEqual(problems("uat", { bucket: "islam-museum-school" }), ['uat publishes to the bucket islam-museum-school-uat, but R2_BUCKET is "islam-museum-school"']);
  assert.deepEqual(problems("uat", { wranglerEnv: "" }), ['uat deploys the wrangler environment "uat" (empty means the top level), but WRANGLER_ENV is ""']);
  assert.deepEqual(problems("production", { bucket: "islam-museum-school-uat" }), ['production publishes to the bucket islam-museum-school, but R2_BUCKET is "islam-museum-school-uat"']);
  assert.deepEqual(problems("production", { wranglerEnv: "uat" }), ['production deploys the wrangler environment "" (empty means the top level), but WRANGLER_ENV is "uat"']);
  // Another product's bucket, or none.
  for (const bucket of ["islam-museum-search", "islam-museum-uat", "", undefined]) assert.equal(problems("uat", { bucket }).length, 1, String(bucket));
  assert.deepEqual(problems("staging"), ['unknown environment "staging": the school has production and uat']);
});

test("a configuration that crosses the two environments is refused", () => {
  const swap = (from, to) => config.replace(from, to);
  // UAT bound to the production bucket.
  assert.deepEqual(problems("uat", {}, swap('bucket_name = "islam-museum-school-uat"', 'bucket_name = "islam-museum-school"')), ['the configuration binds the uat Worker to the bucket "islam-museum-school", not islam-museum-school-uat']);
  // UAT answering at the production address.
  assert.deepEqual(problems("uat", {}, swap('pattern = "uat-school.islam.museum"', 'pattern = "school.islam.museum"')), ['the configuration puts uat at "school.islam.museum", not uat-school.islam.museum']);
  // UAT open to search engines.
  assert.deepEqual(problems("uat", {}, setIn(config, "env.uat.vars", "ROBOTS", '"allow"')), ["ROBOTS for uat must be noindex"]);
  // Production may be opened, by that one line; a typo there is refused.
  assert.deepEqual(problems("production", {}, setIn(config, "vars", "ROBOTS", '"allow"')), []);
  // Opening production does not open UAT: its own line is separate.
  assert.equal(configOf(setIn(config, "vars", "ROBOTS", '"allow"'), "uat").robots, "noindex");
  assert.deepEqual(problems("production", {}, setIn(config, "vars", "ROBOTS", '"index"')), ['ROBOTS for production is "index": it must be noindex or allow']);
  // Request logs switched on.
  assert.deepEqual(problems("uat", {}, setIn(config, "env.uat.observability", "enabled", "true")), ["observability must be switched off for uat (enabled = false): the school keeps no request logs"]);
  assert.deepEqual(problems("production", {}, setIn(config, "observability", "enabled", "true")), ["observability must be switched off for production (enabled = false): the school keeps no request logs"]);
  // No [env.uat] at all: wrangler would deploy the top-level bindings under a UAT name.
  const noUat = config.slice(0, config.indexOf("[env.uat]"));
  assert.ok(problems("uat", {}, noUat).some((p) => p.includes("the configuration has no [env.uat]")));
  // Another product's configuration.
  const university = 'name = "islam-museum-university"\nmain = "src/index.js"\nroutes = [{ pattern = "university.islam.museum", custom_domain = true }]\n[[r2_buckets]]\nbinding = "UNIVERSITY_BUCKET"\nbucket_name = "islam-museum-search"\n[vars]\nROBOTS = "allow"\n';
  assert.equal(problems("production", {}, university).length, 5);
});

test("readTables reads the few settings it needs and ignores comments", () => {
  const tables = readTables('# a comment\nname = "x"\n\n[vars]\nROBOTS = "noindex" \n# ROBOTS = "allow"\n[[r2_buckets]]\nbinding = "B"\n[env.uat.vars]\nROBOTS = "noindex"\n');
  assert.deepEqual(tables, { "": { name: '"x"' }, vars: { ROBOTS: '"noindex"' }, r2_buckets: { binding: '"B"' }, "env.uat.vars": { ROBOTS: '"noindex"' } });
});

test("the command prints the environment's values for the workflow, or names every disagreement and exits 1", () => {
  const run = (...args) => spawnSync(process.execPath, [TOOL, ...args], { encoding: "utf8" });
  const uat = run("uat", "--bucket", "islam-museum-school-uat", "--wrangler-env", "uat");
  assert.equal(uat.status, 0, uat.stderr);
  assert.equal(uat.stdout, "bucket=islam-museum-school-uat\nwrangler_env=uat\nworker=islam-museum-school-uat\nhost=uat-school.islam.museum\nsite_url=https://uat-school.islam.museum\nrobots=noindex\n");
  const production = run("production", "--bucket", "islam-museum-school", "--wrangler-env", "");
  assert.equal(production.status, 0, production.stderr);
  assert.equal(production.stdout, "bucket=islam-museum-school\nwrangler_env=\nworker=islam-museum-school\nhost=school.islam.museum\nsite_url=https://school.islam.museum\nrobots=noindex\n");
  const crossed = run("uat", "--bucket", "islam-museum-school", "--wrangler-env", "");
  assert.equal(crossed.status, 1);
  assert.equal(crossed.stdout, "");
  assert.match(crossed.stderr, /::error::uat publishes to the bucket islam-museum-school-uat, but R2_BUCKET is "islam-museum-school"/);
  assert.match(crossed.stderr, /::error::uat deploys the wrangler environment "uat"/);
  // A commit whose configuration differs is judged by that configuration.
  const file = join(tempDir(), "wrangler.toml");
  writeFileSync(file, config.replace('bucket_name = "islam-museum-school-uat"', 'bucket_name = "islam-museum-school"'));
  assert.equal(run("uat", "--bucket", "islam-museum-school-uat", "--wrangler-env", "uat", "--config", file).status, 1);
  assert.equal(run("uat", "--bucket", "islam-museum-school-uat", "--wrangler-env", "uat", "--config", join(tempDir(), "missing.toml")).status, 1);
  assert.equal(run("uat").status, 2);
  assert.equal(run().status, 2);
});
