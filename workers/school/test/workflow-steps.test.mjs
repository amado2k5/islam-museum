// A rehearsal of the guard steps of the school's deploy workflows: the shell scripts themselves, taken from the
// workflow files and run here the way a runner runs them (bash -eo pipefail), with a stand-in for the GitHub CLI
// (fake-gh.sh) that answers from files. Each test is one thing a deploy must refuse, or one thing it must let pass.
// Nothing here talks to GitHub. The steps that need a bucket, a Worker or a host are covered by the tools' own tests.
//
// Skipped where bash or jq is missing (a runner has both).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tempDir } from "./site.mjs";

const read = (name) => readFileSync(new URL(`../../../.github/workflows/${name}`, import.meta.url), "utf8");
const has = (tool) => spawnSync(tool, ["--version"], { encoding: "utf8" }).status === 0;
const skip = has("bash") && has("jq") ? false : "bash and jq are needed to rehearse the workflow steps";

/** The script of the step whose name starts with `name`, as the runner would write it to a file. */
function scriptOf(workflow, name) {
  const lines = read(workflow).split("\n");
  const start = lines.findIndex((line) => line.trim().startsWith(`- name: ${name}`));
  assert.ok(start >= 0, `${workflow} has no step "${name}"`);
  const at = lines.findIndex((line, i) => i > start && /^\s+run: \|$/.test(line));
  const next = lines.findIndex((line, i) => i > start && /^\s+- (name|uses): /.test(line));
  assert.ok(at > start && (next < 0 || at < next), `the step "${name}" has no script`);
  const indent = lines[at].indexOf("run:") + 2;
  const body = [];
  for (const line of lines.slice(at + 1)) {
    if (line.trim() !== "" && line.search(/\S/) < indent) break;
    body.push(line.slice(indent));
  }
  const script = body.join("\n");
  // The guard steps take everything from their environment: no expression is pasted into the script itself.
  assert.ok(!script.includes("${{"), `the script of "${name}" has a workflow expression pasted into it`);
  return script;
}

/** Runs a step's script. `answers` are the stand-in CLI's files: { "repos/o/r/actions/runs/7": {...} }. */
function runStep(workflow, name, env = {}, answers = {}) {
  const dir = tempDir("im-school-step-");
  const bin = join(dir, "bin");
  mkdirSync(bin);
  cpSync(fileURLToPath(new URL("./fake-gh.sh", import.meta.url)), join(bin, "gh"));
  chmodSync(join(bin, "gh"), 0o755);
  const gh = join(dir, "gh");
  mkdirSync(gh);
  for (const [path, body] of Object.entries(answers)) writeFileSync(join(gh, `${path.replace(/[^A-Za-z0-9]/g, "_")}.json`), JSON.stringify(body));
  const script = join(dir, "step.sh");
  writeFileSync(script, scriptOf(workflow, name));
  const result = spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", script], {
    cwd: dir,
    encoding: "utf8",
    env: { PATH: `${bin}:${process.env.PATH}`, HOME: dir, FAKE_GH_DIR: gh, GITHUB_OUTPUT: join(dir, "output"), GITHUB_STEP_SUMMARY: join(dir, "summary"), GH_TOKEN: "not-a-token", ...env },
  });
  const text = (file) => (existsSync(join(dir, file)) ? readFileSync(join(dir, file), "utf8") : "");
  return { status: result.status, out: result.stdout + result.stderr, output: text("output"), summary: text("summary"), calls: text("gh/calls.log").trim().split("\n").filter(Boolean) };
}

const REPO = "example-owner/example-repo";
const ENV = "school-deploy-env.yml";

test("who may start a deploy: the owner or an admin, and nobody else", { skip }, () => {
  const step = "Only the repository owner or an admin may start this workflow";
  const base = { GH_REPO: REPO, OWNER: "example-owner" };
  const owner = runStep(ENV, step, { ...base, ACTOR: "example-owner" });
  assert.equal(owner.status, 0, owner.out);
  assert.match(owner.out, /started by the owner/);
  assert.deepEqual(owner.calls, []);
  const admin = runStep(ENV, step, { ...base, ACTOR: "an-admin" }, { [`repos/${REPO}/collaborators/an-admin/permission`]: { permission: "admin" } });
  assert.equal(admin.status, 0, admin.out);
  assert.match(admin.out, /started by an admin/);
  for (const permission of ["write", "maintain", "read", "none"]) {
    const other = runStep(ENV, step, { ...base, ACTOR: "someone" }, { [`repos/${REPO}/collaborators/someone/permission`]: { permission } });
    assert.equal(other.status, 1, permission);
    assert.match(other.out, new RegExp(`::error::someone \\(${permission}\\) may not start this workflow`));
  }
  // An agent's or a bot's account that is not a collaborator at all: the lookup fails, and so does the step.
  const unknown = runStep(ENV, step, { ...base, ACTOR: "a-bot" });
  assert.equal(unknown.status, 1);
  assert.match(unknown.out, /::error::a-bot \(unknown\) may not start this workflow/);
});

const GOOD = {
  production: { ENVIRONMENT: "production", ACTION: "release", REF: "refs/heads/main", R2_BUCKET: "islam-museum-school", WRANGLER_ENV: "", HAS_R2_KEYS: "true", HAS_CLOUDFLARE: "true" },
  uat: { ENVIRONMENT: "uat", ACTION: "release", REF: "refs/heads/main", R2_BUCKET: "islam-museum-school-uat", WRANGLER_ENV: "uat", HAS_R2_KEYS: "true", HAS_CLOUDFLARE: "true" },
};
const resolve = (env) => runStep(ENV, "Resolve the environment", env);

test("the environment: each one's own names pass", { skip }, () => {
  const production = resolve(GOOD.production);
  assert.equal(production.status, 0, production.out);
  assert.equal(production.output, "bucket=islam-museum-school\nwrangler_env=\n");
  const uat = resolve(GOOD.uat);
  assert.equal(uat.status, 0, uat.out);
  assert.equal(uat.output, "bucket=islam-museum-school-uat\nwrangler_env=uat\n");
  for (const ACTION of ["check", "rollback"]) assert.equal(resolve({ ...GOOD.uat, ACTION }).status, 0, ACTION);
  // UAT may be tried from a branch (the pack must still be a build of main); production may not.
  assert.equal(resolve({ ...GOOD.uat, REF: "refs/heads/school/try-a-workflow-change" }).status, 0);
});

test("the environment: a UAT run that names anything of production is refused", { skip }, () => {
  for (const [change, message] of [
    [{ R2_BUCKET: "islam-museum-school" }, /a uat run publishes to islam-museum-school-uat, not "islam-museum-school"/],
    [{ WRANGLER_ENV: "" }, /WRANGLER_ENV must be "uat" for a uat run, got ""/],
    [{ R2_BUCKET: "islam-museum-search" }, /a uat run publishes to islam-museum-school-uat, not "islam-museum-search"/],
    [{ R2_BUCKET: "islam-museum-uat" }, /a uat run publishes to islam-museum-school-uat, not "islam-museum-uat"/],
  ]) {
    const result = resolve({ ...GOOD.uat, ...change });
    assert.equal(result.status, 1, JSON.stringify(change));
    assert.match(result.out, message);
    assert.equal(result.output, "", "a refused run still printed its outputs");
  }
});

test("the environment: a production run that names anything of UAT, or another branch's workflow, is refused", { skip }, () => {
  for (const [change, message] of [
    [{ R2_BUCKET: "islam-museum-school-uat" }, /production publishes to islam-museum-school, not "islam-museum-school-uat"/],
    [{ WRANGLER_ENV: "uat" }, /production deploys the top-level wrangler environment; WRANGLER_ENV must be empty, got "uat"/],
    [{ R2_BUCKET: "islam-museum-search" }, /production publishes to islam-museum-school, not "islam-museum-search"/],
    [{ REF: "refs/heads/school/grade6-pilot" }, /production is deployed from main only; this run was started on refs\/heads\/school\/grade6-pilot/],
    [{ REF: "refs/tags/main" }, /production is deployed from main only/],
  ]) {
    const result = resolve({ ...GOOD.production, ...change });
    assert.equal(result.status, 1, JSON.stringify(change));
    assert.match(result.out, message);
    assert.equal(result.output, "");
  }
});

test("the environment: an unknown name or action, or an Environment that is not set up, is refused", { skip }, () => {
  for (const [change, message] of [
    [{ ENVIRONMENT: "staging" }, /unknown environment "staging": the school has production and uat/],
    [{ ENVIRONMENT: "" }, /unknown environment ""/],
    [{ ENVIRONMENT: "Production" }, /unknown environment "Production"/],
    [{ ACTION: "delete" }, /unknown action "delete": check, release or rollback/],
    [{ ACTION: "" }, /unknown action ""/],
    [{ R2_BUCKET: "" }, /Environment "school-uat" has no variable R2_BUCKET/],
    [{ HAS_R2_KEYS: "false" }, /Environment "school-uat" has no R2_ACCESS_KEY_ID \/ R2_SECRET_ACCESS_KEY/],
    [{ HAS_CLOUDFLARE: "false" }, /Environment "school-uat" has no CLOUDFLARE_API_TOKEN \/ CLOUDFLARE_ACCOUNT_ID/],
  ]) {
    const result = resolve({ ...GOOD.uat, ...change });
    assert.equal(result.status, 1, JSON.stringify(change));
    assert.match(result.out, message);
  }
});

const SHA = "0123456789abcdef0123456789abcdef01234567";
const BUILD = { id: 9001, name: "Build School", workflow_id: 555, head_sha: SHA, head_branch: "main", event: "push", conclusion: "success", created_at: "2026-12-16T09:30:00Z", display_title: "school: unit 1", html_url: "https://github.invalid/run/9001", head_repository: { full_name: REPO } };
const ARTIFACT = { name: "school-release", expired: false };
/** What the stand-in CLI knows: the school's build workflow, one run of it, and that run's artifacts. */
const github = (run = {}, artifacts = [ARTIFACT]) => ({
  [`repos/${REPO}/actions/workflows/school-build.yml`]: { id: 555, name: "Build School", path: ".github/workflows/school-build.yml" },
  [`repos/${REPO}/actions/runs/9001`]: { ...BUILD, ...run },
  [`repos/${REPO}/actions/runs/9001/artifacts`]: { artifacts },
});
const find = (requested, answers = github()) => runStep(ENV, "Find the build to deploy", { GH_REPO: REPO, REQUESTED: requested }, answers);

test("the build: a successful Build School run of main with its one artifact is accepted", { skip }, () => {
  for (const event of ["push", "workflow_dispatch"]) {
    const result = find("9001", github({ event }));
    assert.equal(result.status, 0, result.out);
    assert.equal(result.output, `run_id=9001\nsha=${SHA}\n`);
    assert.match(result.summary, /## School build 9001/);
    assert.ok(result.summary.includes(`- Commit: \`${SHA}\` (school: unit 1)`));
  }
});

test("the build: no run id, or something that is not one, is refused before GitHub is asked anything", { skip }, () => {
  const none = find("");
  assert.equal(none.status, 1);
  assert.match(none.out, /::error::build_run_id is needed: the run id of the "Build School" run to deploy/);
  assert.deepEqual(none.calls, []);
  for (const requested of ["latest", "9001; echo x", "9001 9002", "-1", "v9001", "$(id)"]) {
    const result = find(requested);
    assert.equal(result.status, 1, requested);
    assert.match(result.out, /::error::build_run_id must be a run number/);
    assert.deepEqual(result.calls, [], requested);
  }
});

test("the build: a run of any other workflow is refused, even one that carries the same name", { skip }, () => {
  const other = find("9001", github({ workflow_id: 777, name: "Build Open Islamic Education" }));
  assert.equal(other.status, 1);
  assert.match(other.out, /::error::Run 9001 is "Build Open Islamic Education", not a run of "Build School" \(school-build\.yml\)/);
  const impostor = find("9001", github({ workflow_id: 778, name: "Build School" }));
  assert.equal(impostor.status, 1);
  assert.match(impostor.out, /not a run of "Build School" \(school-build\.yml\)/);
  assert.equal(impostor.output, "");
});

test("the build: a failed, cancelled or unfinished build is refused", { skip }, () => {
  for (const conclusion of ["failure", "cancelled", "timed_out", null]) {
    const result = find("9001", github({ conclusion }));
    assert.equal(result.status, 1, String(conclusion));
    assert.match(result.out, new RegExp(`::error::Build 9001 ended with "${conclusion}", not success: it is not deployable`));
  }
});

test("the build: a build of another branch, of another repository or of a pull request is refused", { skip }, () => {
  const branch = find("9001", github({ head_branch: "school/grade6-pilot" }));
  assert.equal(branch.status, 1);
  assert.match(branch.out, /::error::Build 9001 built school\/grade6-pilot, not main/);
  const fork = find("9001", github({ head_repository: { full_name: "someone-else/example-repo" } }));
  assert.equal(fork.status, 1);
  assert.match(fork.out, /::error::Build 9001 was built from someone-else\/example-repo, not from this repository/);
  for (const event of ["pull_request", "pull_request_target", "schedule", "workflow_run"]) {
    const result = find("9001", github({ event }));
    assert.equal(result.status, 1, event);
    assert.match(result.out, new RegExp(`::error::Build 9001 was started by "${event}"`));
  }
  const noCommit = find("9001", github({ head_sha: "main" }));
  assert.equal(noCommit.status, 1);
  assert.match(noCommit.out, /::error::Build 9001 names no commit/);
});

test("the build: the wrong artifact, an expired one, none or more than one is refused", { skip }, () => {
  for (const [artifacts, count] of [
    [[], 0],
    [[{ name: "school-release", expired: true }], 0],
    [[{ name: "university-release", expired: false }], 0],
    [[{ name: "school-indexnow-state", expired: false }], 0],
    [[ARTIFACT, ARTIFACT], 2],
  ]) {
    const result = find("9001", github({}, artifacts));
    assert.equal(result.status, 1, JSON.stringify(artifacts));
    assert.match(result.out, new RegExp(`::error::Build 9001 has ${count} live school-release artifacts, not exactly one`));
    assert.equal(result.output, "");
  }
  // Another artifact beside the right one is no obstacle.
  assert.equal(find("9001", github({}, [ARTIFACT, { name: "something-else", expired: false }])).status, 0);
});

test("the build: a run id that does not exist is refused", { skip }, () => {
  const result = find("4242");
  assert.notEqual(result.status, 0);
  assert.equal(result.output, "");
});

const minutesAgo = (n) => new Date(Date.now() - n * 60_000).toISOString().replace(/\.\d+Z$/, "Z");
const RUNS = `repos/${REPO}/actions/workflows/school-deploy.yml/runs?per_page=30`;
const jobsOf = (id) => `repos/${REPO}/actions/runs/${id}/jobs?per_page=100`;
const RELEASE_JOBS = { jobs: [{ name: "Hourly spacing", conclusion: "success" }, { name: "production / release (production)", conclusion: "success" }] };
const space = (answers, env = {}) => runStep("school-deploy.yml", "Refuse a production release within an hour of the last one", { REPO, RUN: "500", URGENT: "false", MINUTES: "60", ...env }, answers);
const earlier = (id, minutes, status = "completed") => ({ id, run_started_at: minutesAgo(minutes), status, html_url: `https://github.invalid/run/${id}` });

test("spacing: the first release, and one more than an hour after the last, may go ahead", { skip }, () => {
  const first = space({ [RUNS]: { workflow_runs: [{ id: 500, run_started_at: minutesAgo(0), status: "in_progress", html_url: "x" }] } });
  assert.equal(first.status, 0, first.out);
  assert.match(first.out, /No production release of the school in the last 60 minutes: this one may go ahead/);
  const later = space({ [RUNS]: { workflow_runs: [earlier(499, 61)] }, [jobsOf(499)]: RELEASE_JOBS });
  assert.equal(later.status, 0, later.out);
});

test("spacing: a second release or rollback within the hour is refused, unless the founder says it is urgent", { skip }, () => {
  const answers = { [RUNS]: { workflow_runs: [earlier(499, 20)] }, [jobsOf(499)]: RELEASE_JOBS };
  const refused = space(answers);
  assert.equal(refused.status, 1);
  assert.match(refused.out, /::error::The school is released to production at most once an hour .*: run 499 started /);
  assert.match(refused.summary, /Hourly spacing: \*\*refused\*\*; run 499 .* Nothing was published\./);
  const rollback = space({ [RUNS]: { workflow_runs: [earlier(499, 20)] }, [jobsOf(499)]: { jobs: [{ name: "Hourly spacing", conclusion: "success" }, { name: "production / rollback (production)", conclusion: "success" }] } });
  assert.equal(rollback.status, 1);
  // A release still running counts too.
  assert.equal(space({ [RUNS]: { workflow_runs: [earlier(499, 5, "in_progress")] }, [jobsOf(499)]: { jobs: [{ name: "Hourly spacing", conclusion: "success" }, { name: "production / release (production)", conclusion: null }] } }).status, 1);
  const urgent = space(answers, { URGENT: "true" });
  assert.equal(urgent.status, 0, urgent.out);
  assert.match(urgent.out, /::warning::urgent: releasing although run 499/);
  assert.match(urgent.summary, /\*\*urgent override\*\* used/);
});

test("spacing: a check, a run that was itself refused, and a run still waiting do not count", { skip }, () => {
  const check = space({ [RUNS]: { workflow_runs: [earlier(499, 10)] }, [jobsOf(499)]: { jobs: [{ name: "Hourly spacing", conclusion: "skipped" }, { name: "production / check (production)", conclusion: "success" }] } });
  assert.equal(check.status, 0, check.out);
  const refusedBefore = space({ [RUNS]: { workflow_runs: [earlier(499, 10)] }, [jobsOf(499)]: { jobs: [{ name: "Hourly spacing", conclusion: "failure" }, { name: "production", conclusion: "skipped" }] } });
  assert.equal(refusedBefore.status, 0, refusedBefore.out);
  for (const status of ["queued", "pending", "waiting"]) assert.equal(space({ [RUNS]: { workflow_runs: [earlier(499, 10, status)] }, [jobsOf(499)]: RELEASE_JOBS }).status, 0, status);
  // Only the school's own production workflow is asked about: no other product's release delays the school's.
  const calls = space({ [RUNS]: { workflow_runs: [earlier(499, 20)] }, [jobsOf(499)]: RELEASE_JOBS }).calls;
  assert.deepEqual(calls, [RUNS, jobsOf(499)]);
});

const STATE = `repos/${REPO}/actions/artifacts?name=school-indexnow-state&per_page=100`;
const stateOf = (run, created, expired = false) => ({ name: "school-indexnow-state", expired, created_at: created, workflow_run: { id: run } });
const DEPLOY = { [`repos/${REPO}/actions/workflows/school-deploy.yml`]: { id: 888 } };
const runInfo = (id, over = {}) => ({ [`repos/${REPO}/actions/runs/${id}`]: { id, workflow_id: 888, head_branch: "main", event: "workflow_dispatch", ...over } });
const last = (answers) => runStep("school-deploy.yml", "Find the manifest of the release last announced", { REPO, RUN: "500" }, { ...DEPLOY, ...answers });

test("IndexNow: the last announcement is the newest one recorded by this workflow on main", { skip }, () => {
  const result = last({ [STATE]: { artifacts: [stateOf(410, "2026-12-01T10:00:00Z"), stateOf(430, "2026-12-10T10:00:00Z"), stateOf(420, "2026-12-05T10:00:00Z")] }, ...runInfo(410), ...runInfo(420), ...runInfo(430) });
  assert.equal(result.status, 0, result.out);
  assert.equal(result.output, "run_id=430\n");
});

test("IndexNow: with nothing on record, every page is new; a record from anywhere else is not believed", { skip }, () => {
  const none = last({ [STATE]: { artifacts: [] } });
  assert.equal(none.status, 0, none.out);
  assert.equal(none.output, "run_id=\n");
  assert.match(none.out, /no earlier announcement is on record: every page of this release is new to IndexNow/);
  // An expired record, this run's own, one made by another workflow, on another branch or by another kind of event.
  const result = last({
    [STATE]: { artifacts: [stateOf(500, "2026-12-16T10:00:00Z"), stateOf(490, "2026-12-15T10:00:00Z"), stateOf(480, "2026-12-14T10:00:00Z"), stateOf(470, "2026-12-13T10:00:00Z"), stateOf(460, "2026-12-12T10:00:00Z", true), stateOf(450, "2026-12-11T10:00:00Z")] },
    ...runInfo(490, { workflow_id: 999 }),
    ...runInfo(480, { head_branch: "school/some-branch" }),
    ...runInfo(470, { event: "pull_request" }),
    ...runInfo(450),
  });
  assert.equal(result.status, 0, result.out);
  assert.equal(result.output, "run_id=450\n");
});
