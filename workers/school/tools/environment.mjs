// The school's two hosting environments, written down once. The publisher takes its bucket allowlist from here, the
// deploy workflow asks this file whether a run's settings agree with the commit it is about to deploy, and
// test/environment.test.mjs holds wrangler.production.toml to the same names.
//
//   node workers/school/tools/environment.mjs <production|uat> --bucket <name> --wrangler-env <name or empty> [--config <wrangler toml>]
//
// It prints key=value lines (the deploy workflow appends them to its step outputs) and exits 1, naming every
// disagreement, if the GitHub Environment's variables or the Worker's configuration name anything but this
// environment's own resources. It reads one file and contacts nothing.
//
// The GitHub Environments, their variables (R2_BUCKET, WRANGLER_ENV) and their secrets are the ones the open-learning
// programme's deploy already uses (founder's instruction, 16 December 2026): nothing is created for the school. So
// the school publishes into the museum's bucket of each environment, in a folder of its own, school/, and reads and
// writes nothing outside it (publish.mjs refuses any other key). Its two Workers and their Custom Domains are made by
// the first release run of each environment (school/docs/cloudflare-runbook.md).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const PRODUCTION_HOST = "school.islam.museum";
export const ENVIRONMENTS = Object.freeze({
  production: Object.freeze({ githubEnvironment: "production", wranglerEnv: "", worker: "islam-museum-school", host: PRODUCTION_HOST, bucket: "islam-museum-search" }),
  uat: Object.freeze({ githubEnvironment: "uat", wranglerEnv: "uat", worker: "islam-museum-school-uat", host: "uat-school.islam.museum", bucket: "islam-museum-uat" }),
});
/** The only buckets the publisher will ever write to, and in them only under school/. */
export const BUCKETS = Object.freeze(Object.values(ENVIRONMENTS).map((e) => e.bucket));
export const CONFIG = fileURLToPath(new URL("../wrangler.production.toml", import.meta.url));

/**
 * The few settings of a wrangler configuration this file needs, per table: { "": { name, … }, "vars": { ROBOTS },
 * "env.uat.r2_buckets": { bucket_name }, … }. Not a TOML parser: it reads `key = value` lines under `[table]` and
 * `[[table]]` headers, which is all the school's configuration uses, and ignores comments.
 */
export function readTables(text) {
  const tables = { "": {} };
  let table = "";
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const header = /^\[\[?([A-Za-z0-9_.-]+)\]\]?$/.exec(line);
    if (header) {
      table = header[1];
      tables[table] ??= {};
      continue;
    }
    const pair = /^([A-Za-z0-9_]+)\s*=\s*(.+)$/.exec(line);
    if (pair) tables[table][pair[1]] = pair[2].trim();
  }
  return tables;
}

const unquote = (value) => (typeof value === "string" && /^".*"$/.test(value) ? value.slice(1, -1) : value);

/** What the configuration says about one environment: the Worker's name, its host, its bucket and its switches. */
export function configOf(text, environment) {
  const tables = readTables(text);
  const env = ENVIRONMENTS[environment].wranglerEnv;
  const at = (name) => tables[env ? `env.${env}${name ? `.${name}` : ""}` : name] ?? null;
  const top = tables[""];
  const own = at("");
  const name = unquote(top.name);
  return {
    // Wrangler names an environment's Worker after the top-level name, with the environment's name added.
    worker: env ? (own?.name ? unquote(own.name) : name ? `${name}-${env}` : null) : name ?? null,
    declared: env ? own !== null : true,
    host: (/pattern\s*=\s*"([^"]+)"/.exec(own?.routes ?? "") ?? [])[1] ?? null,
    customDomain: /custom_domain\s*=\s*true/.test(own?.routes ?? ""),
    bucket: unquote(at("r2_buckets")?.bucket_name) ?? null,
    binding: unquote(at("r2_buckets")?.binding) ?? null,
    robots: unquote(at("vars")?.ROBOTS) ?? null,
    indexNowKey: unquote(at("vars")?.INDEXNOW_KEY) ?? null,
    observability: at("observability")?.enabled ?? null,
    tables: Object.keys(tables),
  };
}

/**
 * Every way a run's settings disagree with this environment. `bucket` and `wranglerEnv` are the GitHub Environment's
 * variables R2_BUCKET and WRANGLER_ENV; `config` is the text of the Worker's configuration in the commit being deployed.
 */
export function environmentProblems(environment, { bucket, wranglerEnv, config }) {
  const want = ENVIRONMENTS[environment];
  if (!want) return [`unknown environment "${environment}": the school has production and uat`];
  const problems = [];
  if (bucket !== want.bucket) problems.push(`${environment} publishes to the bucket ${want.bucket}, but R2_BUCKET is "${bucket ?? ""}"`);
  if ((wranglerEnv ?? "") !== want.wranglerEnv) problems.push(`${environment} deploys the wrangler environment "${want.wranglerEnv}" (empty means the top level), but WRANGLER_ENV is "${wranglerEnv ?? ""}"`);
  const has = configOf(config, environment);
  if (!has.declared) problems.push(`the configuration has no [env.${want.wranglerEnv}]: wrangler would fall back to the production bindings under a ${environment} name`);
  if (has.worker !== want.worker) problems.push(`the configuration names the ${environment} Worker "${has.worker}", not ${want.worker}`);
  if (has.host !== want.host) problems.push(`the configuration puts ${environment} at "${has.host}", not ${want.host}`);
  if (!has.customDomain) problems.push(`the configuration does not make ${want.host} a Custom Domain of the ${environment} Worker`);
  if (has.bucket !== want.bucket) problems.push(`the configuration binds the ${environment} Worker to the bucket "${has.bucket}", not ${want.bucket}`);
  if (has.binding !== "SCHOOL_BUCKET") problems.push(`the configuration binds the ${environment} bucket as "${has.binding}", not SCHOOL_BUCKET`);
  if (has.robots !== "noindex" && has.robots !== "allow") problems.push(`ROBOTS for ${environment} is "${has.robots}": it must be noindex or allow`);
  // UAT is a rehearsal of the same pages under another name: it is never offered to a search engine.
  if (environment !== "production" && has.robots !== "noindex") problems.push(`ROBOTS for ${environment} must be noindex`);
  if (has.observability !== "false") problems.push(`observability must be switched off for ${environment} (enabled = false): the school keeps no request logs`);
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [environment, ...rest] = process.argv.slice(2);
  const opt = (name) => {
    const i = rest.indexOf(`--${name}`);
    return i >= 0 ? rest[i + 1] ?? "" : undefined;
  };
  if (!environment || opt("bucket") === undefined || opt("wrangler-env") === undefined) {
    console.error("usage: node workers/school/tools/environment.mjs <production|uat> --bucket <name> --wrangler-env <name or empty> [--config <wrangler toml>]");
    process.exit(2);
  }
  const file = resolve(opt("config") ?? CONFIG);
  let config;
  try {
    config = readFileSync(file, "utf8");
  } catch {
    console.error(`::error::${file} cannot be read: this commit predates the school's host`);
    process.exit(1);
  }
  const problems = environmentProblems(environment, { bucket: opt("bucket"), wranglerEnv: opt("wrangler-env"), config });
  if (problems.length) {
    for (const p of problems) console.error(`::error::${p}`);
    process.exit(1);
  }
  const want = ENVIRONMENTS[environment];
  console.log([`bucket=${want.bucket}`, `wrangler_env=${want.wranglerEnv}`, `worker=${want.worker}`, `host=${want.host}`, `site_url=https://${want.host}`, `robots=${configOf(config, environment).robots}`].join("\n"));
}
