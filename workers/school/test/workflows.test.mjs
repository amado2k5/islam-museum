// The school's side of the wall between the school and every other product in the repository: the school's five
// workflows build, test and deploy the school's own code and files and nothing else; nothing else builds, tests or
// deploys the school; and the safeguards a deploy rests on are written in the workflows, not only in the tools.
// These tests read the workflow files as text. They start nothing and contact nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = new URL("../../../.github/workflows/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");
const all = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).sort();
const school = all.filter((f) => f.startsWith("school"));
const FIVE = ["school-build.yml", "school-ci.yml", "school-deploy-env.yml", "school-deploy-uat.yml", "school-deploy.yml"];
/** A workflow's text without its comments, so that an explanation may name what the workflow does not touch. */
const code = (text) => text.split("\n").map((line) => line.replace(/(^|\s)#.*$/, "")).join("\n");
/** The triggers of a workflow: from "on:" to "permissions:" (or to "jobs:" where there are none at the top). */
const triggers = (text) => {
  const from = text.indexOf("\non:");
  const to = text.indexOf("\npermissions:", from) > 0 ? text.indexOf("\npermissions:", from) : text.indexOf("\njobs:", from);
  return text.slice(from, to);
};
const pathsOf = (text, event) => {
  const block = new RegExp(`\\n  ${event}:\\n((?:    .*\\n)*)`).exec(text)?.[1] ?? "";
  return [...block.matchAll(/^      - "([^"]+)"$/gm)].map((m) => m[1]);
};

test("the school has its five workflows, and no other workflow is named like them", () => {
  assert.deepEqual(school, FIVE);
});

test("every action is one the house already uses, at the same version", () => {
  // The versions of the open-learning programme's workflows on 16 December 2026 (its build, checks and deploy).
  // Written out here, not read from its files: a change to another product must never fail the school's tests.
  const ALLOWED = ["actions/checkout@v7", "actions/setup-node@v7", "actions/upload-artifact@v7", "actions/download-artifact@v8", "./.github/workflows/school-deploy-env.yml"];
  for (const name of FIVE) {
    const used = [...code(read(name)).matchAll(/^\s*(?:-\s+)?uses:\s*(\S+)\s*$/gm)].map((m) => m[1]);
    for (const action of used) assert.ok(ALLOWED.includes(action), `${name} uses ${action}`);
    // No third-party action at all: only GitHub's own, and the school's reusable workflow.
    for (const action of used) assert.ok(action.startsWith("actions/") || action.startsWith("./.github/workflows/school-"), `${name} uses ${action}`);
  }
});

test("no school workflow builds, tests, publishes or deploys anything of another product", () => {
  for (const name of FIVE) {
    const text = code(read(name));
    // Nothing of the website, the games, DIVE or the open-learning programme: no folder, Worker, artifact, host or
    // script of theirs. The bucket alone is shared (the Environment's R2_BUCKET, founder's instruction of 16 December
    // 2026): the school keeps to school/ in it, which publish.test.mjs holds the publisher to.
    for (const forbidden of ["university", "workers/site", "workers/dive", "workers/games", "workers/graph", "gaming", "site/", "scripts/", "dist-assets", "pages deploy", "r2-sync/batch", "PAGES_PROJECT", "R2_SYNC_TOKEN", "OIE_", "dive", "games", "neo4j", "islam-museum-university", "//islam.museum", "//uat.islam.museum", "npm run validate", "npm run axe"]) {
      assert.ok(!text.includes(forbidden), `${name} mentions ${forbidden}`);
    }
    // No other product's workflow is called or looked up: only the school's own (school-*.yml).
    for (const [, file] of text.matchAll(/([A-Za-z0-9_-]+)\.yml/g)) assert.ok(file.startsWith("school-"), `${name} names the workflow ${file}.yml`);
    // The bucket is reached through the school's publisher only, which is confined to school/ (publish.test.mjs).
    assert.ok(!/aws s3|wrangler r2|s3api|\bcurl\b|\bwget\b/.test(text), `${name} talks to a bucket or a host directly instead of through the school's tools`);
    // The folders a job checks out are the school's own, plus the two museum folders the Qur'an snapshot is verified
    // against (read only) and the repository's one pinned wrangler.
    const checkedOut = [...text.matchAll(/sparse-checkout: \|\n((?: {12}\S.*\n)+)/g)].flatMap((m) => m[1].trim().split(/\s+/));
    for (const folder of checkedOut) assert.ok(["school", "shared/page-tools", "school/tools", "workers/school", "workers/r2-sync", "data/passage", "data/work/quran-source", ".github/workflows"].includes(folder), `${name} checks out ${folder}`);
    // Every checkout is a sparse one: no job has the whole repository on disk.
    assert.equal((text.match(/uses: actions\/checkout@/g) ?? []).length, (text.match(/sparse-checkout: \|/g) ?? []).length, `${name} has a checkout of the whole repository`);
  }
  // The pinned wrangler is the one thing shared, and only the deploy uses it.
  for (const name of FIVE.filter((n) => n !== "school-deploy-env.yml")) assert.ok(!code(read(name)).includes("r2-sync"), `${name} uses the pinned wrangler`);
});

test("no other workflow builds, tests or deploys the school, and the school is in no other product's matrix", () => {
  for (const name of all.filter((f) => !FIVE.includes(f))) {
    for (const line of code(read(name)).split("\n")) {
      if (!/school/i.test(line)) continue;
      // The one thing another workflow may say about the school is that it leaves the school's paths alone.
      // One named exception (28 December 2026): ask-build.yml gathers the school's text for
      // ask.islam.museum, so it installs the school's dependencies to read its content. It builds,
      // tests and deploys nothing of the school; only those two lines may name it.
      if (name === "ask-build.yml" && /^\s*(school\/package-lock\.json|- run: npm ci && npm ci --prefix university && npm ci --prefix school)\s*$/.test(line)) continue;
      assert.match(line, /^\s*- "!?(school\/\*\*|workers\/school\/\*\*|\.github\/workflows\/school-\*\.yml)"\s*$/, `${name} mentions the school: ${line.trim()}`);
    }
  }
});

test("the checks run on a pull request to the school's own paths, with read-only access, no secret and no artifact", () => {
  const text = read("school-ci.yml");
  const on = triggers(text);
  assert.deepEqual(pathsOf(on, "pull_request"), ["school/**", "shared/page-tools/**", "!school/docs/**", "workers/school/**", ".github/workflows/school-*.yml"]);
  assert.match(on, /\n  workflow_dispatch:/);
  assert.ok(!/\b(push|schedule|workflow_run|pull_request_target):/.test(on), "the checks start on something other than a pull request or a person");
  const body = code(text);
  assert.match(body, /\npermissions:\n  contents: read\n\n/);
  assert.equal((body.match(/permissions:/g) ?? []).length, 1);
  assert.ok(!/secrets\.|vars\./.test(body), "the checks read a secret or a variable");
  assert.ok(!/upload-artifact|download-artifact/.test(body), "the checks keep or fetch an artifact");
  assert.ok(!/publish\.mjs|wrangler|indexnow\.mjs|smoke\.mjs/.test(body), "the checks publish, deploy, notify or contact a host");
  assert.match(body, /persist-credentials: false/);
  // The steps the plan names, in its order.
  const steps = ["npm ci --no-audit --no-fund", "npm run check", "npm run snapshot:verify", "npm run typecheck", "npm test", "npm run build", "npx playwright install --with-deps chromium", "npm run e2e", "node --test workers/school/test/*.test.mjs"];
  const at = steps.map((step) => body.indexOf(`${step}\n`));
  assert.ok(at.every((i) => i > 0), `a step is missing: ${steps.filter((_, i) => at[i] < 0).join(", ")}`);
  assert.deepEqual(at, [...at].sort((a, b) => a - b), "the steps are out of order");
});

test("the build runs on a push to main for the school's own paths, keeps one artifact, and deploys nothing", () => {
  const text = read("school-build.yml");
  const on = triggers(text);
  assert.deepEqual(pathsOf(on, "push"), ["school/**", "shared/page-tools/**", "!school/docs/**", "workers/school/**", ".github/workflows/school-*.yml"]);
  assert.match(on, /\n  push:\n    branches: \[main\]\n/);
  assert.match(on, /\n  workflow_dispatch:\n    inputs:\n      target:/);
  assert.match(on, /options: \[preview, release\]\n\s+default: preview/);
  assert.ok(!/\b(pull_request|schedule|workflow_run|pull_request_target):/.test(on));
  const body = code(text);
  assert.match(body, /\npermissions:\n  contents: read\n\n/);
  assert.ok(!/secrets\.|vars\./.test(body), "the build reads a secret or a variable");
  assert.ok(!/publish\.mjs|wrangler|indexnow\.mjs|smoke\.mjs|deployments:/.test(body), "the build publishes, deploys, notifies or contacts a host");
  // Its own queue, which never cancels a running build.
  assert.match(body, /group: school-build-\$\{\{ github\.ref \}\}-\$\{\{ inputs\.target \|\| 'preview' \}\}\n  cancel-in-progress: false/);
  // One artifact, on main only.
  assert.equal((body.match(/upload-artifact@/g) ?? []).length, 1);
  assert.match(body, /if: github\.ref == 'refs\/heads\/main'\n\s+uses: actions\/upload-artifact@v7\n\s+with:\n\s+name: school-release\n\s+path: pack\n/);
  // A fixture is never built or packed here; a closed release gate (exit code 2) is said plainly.
  assert.ok(!/fixture/.test(body.replace(/A fixture build is for tests only and is never packed\./, "")), "the build names the fixture target");
  assert.match(body, /node src\/build\.mjs --target "\$TARGET" \|\| code=\$\?/);
  assert.match(body, /if \[ "\$code" = "2" \]; then\n\s+echo "::error::The release gate is closed \(exit code 2\)/);
  assert.match(body, /exit "\$code"/);
  // Packed with this run's id, then verified against this commit.
  assert.match(body, /pack\.mjs "school\/dist\/\$TARGET" pack --target "\$TARGET" --run "\$RUN"\n\s+node workers\/school\/tools\/check-release\.mjs pack --expect-commit "\$SHA" --expect-target "\$TARGET"/);
  const order = ["npm run check", "npm run snapshot:verify", "npm run typecheck", "npm test", "node src/build.mjs", "tools/pack.mjs", "node --test workers/school/test/*.test.mjs", "upload-artifact@"].map((step) => body.indexOf(step));
  assert.ok(order.every((i) => i > 0));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test("the deploys start only when a person starts them, each in its own queue", () => {
  for (const [name, group] of [["school-deploy-uat.yml", "school-deploy-uat"], ["school-deploy.yml", "school-deploy-production"]]) {
    const text = code(read(name));
    const on = triggers(text);
    assert.match(on, /\non:\n  workflow_dispatch:\n    inputs:\n      action:/);
    assert.ok(!/\b(push|pull_request|schedule|workflow_run|workflow_call|repository_dispatch|pull_request_target):/.test(on), `${name} can start without a person`);
    assert.match(on, /options: \[check, release, rollback\]\n\s+default: check/);
    assert.match(text, /uses: \.\/\.github\/workflows\/school-deploy-env\.yml/);
    assert.match(text, new RegExp(`\\nconcurrency:\\n  group: ${group}\\n  cancel-in-progress: false\\n  queue: max\\n`));
    assert.match(text, /secrets: inherit/);
  }
  assert.match(code(read("school-deploy-uat.yml")), /\n    with:\n      environment: uat\n/);
  assert.match(code(read("school-deploy.yml")), /\n    with:\n      environment: production\n/);
  const shared = code(read("school-deploy-env.yml"));
  assert.match(shared, /\non:\n  workflow_call:/);
  assert.ok(!/\b(push|pull_request|schedule|workflow_dispatch|workflow_run):/.test(triggers(shared)), "the shared deploy can be started on its own");
  // The two callers hold the queues, one per environment. The shared workflow takes no lock of its own: a second
  // lock there could deadlock its caller (the house rule for every product's shared deploy).
  assert.ok(!/concurrency:/.test(shared), "the shared deploy takes a lock of its own");
});

test("the shared deploy checks who started it before anything else, and rebuilds nothing", () => {
  const shared = code(read("school-deploy-env.yml"));
  const steps = [...shared.matchAll(/^      - (?:name|uses): (.+)$/gm)].map((m) => m[1]);
  assert.equal(steps[0], "Only the repository owner or an admin may start this workflow");
  for (const line of ['[ "$ACTOR" = "$OWNER" ] && {', 'perm=$(gh api "repos/$GH_REPO/collaborators/$ACTOR/permission" --jq .permission 2>/dev/null || echo unknown)', '[ "$perm" = "admin" ] && {', "exit 1"]) assert.ok(shared.includes(line), line);
  // The order a release depends on: who, where, which build, that commit, its pack, verified, published, deployed, tested.
  const order = ["Only the repository owner or an admin may start this workflow", "Resolve the environment", "Find the build to deploy", "Checkout the built commit", "The commit must describe this environment", "Download the pack", "Verify the pack against its manifest", "id: publish", "Deploy the school's Worker", "Smoke test the host"].map((step) => shared.indexOf(step));
  assert.ok(order.every((i) => i > 0), order.join(","));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  // Nothing is installed or built for the school here: the pack is the build's, byte for byte.
  for (const forbidden of ["build.mjs", "npm run build", "pack.mjs", "working-directory: school", "npm ci --no-audit", "playwright"]) assert.ok(!shared.includes(forbidden), `the deploy runs ${forbidden}`);
  assert.deepEqual([...shared.matchAll(/npm ci[^\n]*/g)].map((m) => m[0]), ["npm ci --prefix ../r2-sync"]);
  // The Worker is deployed with the repository's pinned wrangler, from the school's own configuration, on a release only.
  assert.match(shared, /if: inputs\.action == 'release'\n\s+working-directory: workers\/school\n/);
  assert.match(shared, /\.\.\/r2-sync\/node_modules\/\.bin\/wrangler deploy -c wrangler\.production\.toml --env="\$WRANGLER_ENV" "\$\{key\[@\]\}"/);
  assert.equal((shared.match(/wrangler deploy/g) ?? []).length, 1);
  // The publisher is the only thing given the bucket's keys.
  const withKeys = shared.split(/\n      - /).filter((step) => step.includes("secrets.R2_SECRET_ACCESS_KEY }}") && !step.includes("HAS_R2_KEYS"));
  assert.equal(withKeys.length, 1);
  assert.match(withKeys[0], /node workers\/school\/publish\.mjs release/);
  assert.ok(!/--delete|\brm\b|s3 sync/.test(shared));
});

test("a run aimed at the other environment's resources is refused, before the checkout and again after it", () => {
  const shared = read("school-deploy-env.yml");
  for (const guard of [
    'case "$ENVIRONMENT" in production|uat) ;; *) fail',
    'case "$ACTION" in check|release|rollback) ;; *) fail',
    '[ "$R2_BUCKET" = "islam-museum-search" ] || fail "production publishes to islam-museum-search',
    '[ -z "$WRANGLER_ENV" ] || fail "production deploys the top-level wrangler environment',
    '[ "$R2_BUCKET" = "islam-museum-uat" ] || fail "a uat run publishes to islam-museum-uat',
    '[ "$WRANGLER_ENV" = "uat" ] || fail',
    '[ "$REF" = "refs/heads/main" ] || fail "production is deployed from main only',
    'node workers/school/tools/environment.mjs "$ENVIRONMENT" --bucket "$R2_BUCKET" --wrangler-env "$WRANGLER_ENV"',
  ]) assert.ok(shared.includes(guard), guard);
  // Any name but "production" gets the UAT Environment's secrets, never production's. The two Environments are the
  // ones the open-learning programme's deploy uses: the school has none of its own.
  assert.match(shared, /environment: \$\{\{ inputs\.environment == 'production' && 'production' \|\| 'uat' \}\}/);
  assert.ok(!/(?<!islam-museum-)school-(production|uat)\b/.test(read("school-deploy-env.yml") + read("school-deploy.yml") + read("school-deploy-uat.yml")), "a school workflow still names an Environment of the school's own");
  // The bucket the publisher is given is the one the commit's own check printed.
  assert.match(shared, /BUCKET: \$\{\{ steps\.config\.outputs\.bucket \}\}/);
});

test("only the named, successful build of main is deployed, as the one artifact it kept", () => {
  const shared = read("school-deploy-env.yml");
  for (const guard of [
    '[ -n "$REQUESTED" ] || fail "build_run_id is needed',
    '[[ "$REQUESTED" =~ ^[0-9]+$ ]] || fail',
    'builder=$(gh api "repos/$GH_REPO/actions/workflows/school-build.yml" --jq .id)',
    '[ "$(jq -r .workflow_id <<<"$run")" = "$builder" ] || fail',
    '[ "$conclusion" = "success" ] || fail',
    '[ "$branch" = "main" ] || fail',
    '[ "$from" = "$GH_REPO" ] || fail',
    'case "$event" in push|workflow_dispatch) ;; *) fail',
    'select(.expired == false and .name == "school-release")',
    '[ "$live" = "1" ] || fail',
    'node workers/school/tools/check-release.mjs pack --expect-commit "$SHA"',
    '[ "$built_by" = "$BUILD_RUN" ] ||',
    'if [ "$target" = "preview" ] && [ "$ALLOW_PREVIEW" != "true" ]; then',
    "node --test workers/school/test/*.test.mjs",
  ]) assert.ok(shared.includes(guard), guard);
  assert.match(shared, /uses: actions\/checkout@v7\n\s+with:\n\s+ref: \$\{\{ steps\.build\.outputs\.sha \}\}/);
  assert.match(shared, /uses: actions\/download-artifact@v8\n\s+with:\n\s+name: school-release\n\s+path: pack\n\s+run-id: \$\{\{ steps\.build\.outputs\.run_id \}\}/);
  // A check writes nothing: the publisher is run with --dry-run and the Worker is not deployed.
  assert.match(shared, /check\)\s+node workers\/school\/publish\.mjs release .* --dry-run \| tee publish\.log ;;/);
  assert.match(shared, /rollback\) node workers\/school\/publish\.mjs rollback --bucket "\$BUCKET" --endpoint "\$ENDPOINT" "\$\{preview\[@\]\}" --run "\$RUN" \| tee publish\.log ;;/);
});

test("the smoke test follows a release or a rollback, and a failure fails the run", () => {
  const shared = code(read("school-deploy-env.yml"));
  const step = shared.slice(shared.indexOf("- name: Smoke test the host"), shared.indexOf("- name: Record what was done"));
  assert.match(step, /if: inputs\.action != 'check'/);
  assert.match(step, /node workers\/school\/tools\/smoke\.mjs --site "\$SITE_URL" --robots "\$ROBOTS" --release-id "\$RELEASE_ID" --wait-seconds 600 \| tee smoke\.log \|\| code=\$\?/);
  assert.match(step, /exit "\$code"/);
  assert.ok(!/continue-on-error/.test(shared), "a failed step of the deploy is ignored");
});

test("production is spaced an hour apart, counting only the school's own releases", () => {
  const text = read("school-deploy.yml");
  const body = code(text);
  assert.match(body, /\n  spacing:\n    name: Hourly spacing\n    if: inputs\.action != 'check'\n/);
  assert.match(body, /actions\/workflows\/school-deploy\.yml\/runs\?per_page=30/);
  assert.match(body, /MINUTES: "60"/);
  assert.match(body, /URGENT: \$\{\{ inputs\.urgent == true \}\}/);
  assert.match(body, /select\(\.name \| contains\("check \("\)\)/);
  assert.match(body, /\n  production:\n    needs: \[spacing\]\n    if: \$\{\{ !cancelled\(\) && \(needs\.spacing\.result == 'success' \|\| needs\.spacing\.result == 'skipped'\) \}\}\n/);
  // The spacing rule finds a check by the shared job's name: "<action> (<environment>)".
  assert.match(read("school-deploy-env.yml"), /\n    name: \$\{\{ inputs\.action \}\} \(\$\{\{ inputs\.environment \}\}\)\n/);
  // UAT is not spaced, and has no urgent override to misuse.
  assert.ok(!/spacing|urgent/.test(code(read("school-deploy-uat.yml"))));
});

test("IndexNow is told by production only, after a reviewed release only, and can never fail or undo one", () => {
  // UAT never notifies, and neither does the shared deploy, the build or the checks.
  for (const name of FIVE.filter((n) => n !== "school-deploy.yml")) assert.ok(!/indexnow\.mjs|api\.indexnow|notify/i.test(code(read(name))), `${name} notifies`);
  const body = code(read("school-deploy.yml"));
  const job = body.slice(body.indexOf("\n  notify-indexnow:"));
  assert.match(job, /needs: \[production\]\n/);
  // Skipped after a check or a rollback, after a preview, while the host is closed, when switched off, and when the release failed.
  assert.match(job, /if: \$\{\{ !cancelled\(\) && needs\.production\.result == 'success' && inputs\.action == 'release' && needs\.production\.outputs\.target == 'release' && needs\.production\.outputs\.robots == 'allow' && vars\.INDEXNOW != 'off' \}\}\n/);
  // Skipped, step by step, when no key is set.
  assert.match(job, /HAS_KEY: \$\{\{ secrets\.SCHOOL_INDEXNOW_KEY != '' \}\}/);
  const steps = job.split(/\n      - /).slice(1);
  assert.match(steps[0], /^name: Is there a key\?/);
  for (const step of steps.slice(1)) assert.match(step, /if: steps\.(key\.outputs\.present == 'true'|notify\.outputs\.outcome == 'received' \|\| steps\.notify\.outputs\.outcome == 'nothing-to-send')/, step.split("\n")[0]);
  // A failure here is a warning on a finished release, never a failed run.
  assert.match(job, /\n    continue-on-error: true\n/);
  assert.match(job, /\n    permissions:\n      contents: read\n\s*actions: read\n    steps:\n/);
  for (const forbidden of ["R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", "publish.mjs", "wrangler", "environment:", "deployments:"]) assert.ok(!job.includes(forbidden), `the notifier has ${forbidden}`);
  // The school's own tool, told to send, with the key from the environment (never on a command line), and held to
  // the release that was just made live.
  assert.match(job, /node workers\/school\/tools\/indexnow\.mjs --current pack\/deploy-manifest\.json "\$\{previous\[@\]\}" --expect-release "\$RELEASE_ID" --result indexnow-result\.json --submit/);
  assert.match(job, /INDEXNOW_KEY: \$\{\{ secrets\.SCHOOL_INDEXNOW_KEY \}\}/);
  assert.ok(!/--key\b/.test(job));
  assert.ok(!/scripts\/indexnow|--host/.test(job));
  // What was announced is remembered only when IndexNow received it (or there was nothing to send).
  assert.match(job, /name: school-indexnow-state\n\s+path: state\n/);
});

test("the workflows parse as YAML (where the school's dependencies are installed)", async (t) => {
  const module = fileURLToPath(new URL("../../../school/node_modules/yaml/dist/index.js", import.meta.url));
  if (!existsSync(module)) return t.skip("school/node_modules/yaml is not installed here");
  const { default: YAML } = await import(module);
  for (const name of FIVE) {
    const doc = YAML.parseDocument(read(name));
    assert.deepEqual(doc.errors.map(String), [], name);
    assert.deepEqual(doc.warnings.map(String), [], name);
    const workflow = doc.toJS();
    assert.equal(typeof workflow.name, "string", name);
    assert.ok(Object.keys(workflow.jobs).length > 0, name);
    // Every job that runs steps has a time limit; every step that runs a script is a string.
    for (const [id, job] of Object.entries(workflow.jobs)) {
      if (job.uses) continue;
      assert.ok(job["timeout-minutes"] > 0, `${name}: ${id} has no time limit`);
      assert.equal(job["runs-on"], "ubuntu-latest", `${name}: ${id}`);
      for (const step of job.steps) assert.ok(typeof step.run === "string" || typeof step.uses === "string", `${name}: ${id} has a step that does nothing`);
    }
  }
  assert.deepEqual(Object.keys(YAML.parse(read("school-deploy.yml")).jobs), ["spacing", "production", "notify-indexnow"]);
  assert.deepEqual(Object.keys(YAML.parse(read("school-deploy-env.yml")).on.workflow_call.outputs), ["target", "release_id", "site_url", "robots"]);
});


test("only School check/build jobs consume the shared page utilities, as a narrow static input", () => {
  for (const name of FIVE) {
    const text = code(read(name));
    const consumes = ["school-ci.yml", "school-build.yml"].includes(name);
    assert.equal(text.includes("            shared/page-tools\n"), consumes, name);
    assert.equal(text.includes('"shared/page-tools/**"'), consumes, name);
    assert.ok(!text.includes("            shared\n"), `${name}: whole shared tree checked out`);
  }
});
