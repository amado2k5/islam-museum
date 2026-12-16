# School: release boundary

How the school is built, packed, promoted and rolled back, what belongs to it and what does not, and which workflow starts for which change. Written on 16 December 2026.

**Status.** Everything described here exists as files in the repository and has been tested on one machine with stand-ins (a folder for the bucket, a script for the AWS CLI, a script for the GitHub CLI, a local mock server). **Nothing here has run on GitHub or on Cloudflare.** No Worker, bucket, domain, Environment, secret or key exists. Section 9 lists what is not yet proven.

No agent or session deploys the school. Every deploy is started by the founder, by hand, from the Actions tab (AGENTS.md, "no agent deploys anything, anywhere").

## 1. Who owns what

| Owner | Paths and resources |
|---|---|
| The school | `school/**`, `workers/school/**`, `.github/workflows/school-*.yml` |
| The school, created by its first release runs (none exists on 16 December 2026) | Workers `islam-museum-school` and `islam-museum-school-uat`; hosts `school.islam.museum` and `uat-school.islam.museum`; the folder `school/` in each environment's bucket; the optional repository secret `SCHOOL_INDEXNOW_KEY` |
| Shared with the museum and the open-learning programme (founder's instruction, 16 December 2026; `decisions.md` D14) | The GitHub Environments `production` and `uat`, their variables `R2_BUCKET` and `WRANGLER_ENV`, the secrets `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and the buckets `islam-museum-search` and `islam-museum-uat`, in which the school reads and writes only under `school/` |
| The museum, read by the school and never changed | `data/passage/quran-*.yaml` and `data/work/quran-source/tanzil-uthmani-v1.1.txt`, read from git by `npm run snapshot:verify` to prove the school's Qur'an snapshot still matches the records |
| The museum, used by the school's deploy and never changed | `workers/r2-sync/package.json` and its lockfile: the repository's one pinned `wrangler` (4.151.3 on 16 December 2026). A change to that pin changes the wrangler the school's next deploy uses, without starting any school workflow |
| The museum's integration change set (not part of this work) | The museum's banner and links to the school, the school's host in the museum Worker's UAT host rewrites, the `vitest.config.ts` exclusion, the `paths-ignore` lines proposed in section 8, and the rest of the "Museum integration" row of `progress.md` |

The names of the school's hosting resources are written once, in `workers/school/tools/environment.mjs`. The Worker's configuration (`workers/school/wrangler.production.toml`), the publisher's bucket allowlist and the deploy workflow's guards are held to that file by tests.

Nothing under `school/` or `workers/school/` imports from `site/`, `university/`, `gaming/`, `scripts/` or the repository root, and the host needs no `npm install` of its own: it is plain ES modules on Node 22 built-ins.

## 2. The five workflows

| File | Name | Starts when | What it does | What it never does |
|---|---|---|---|---|
| `school-ci.yml` | School checks | A pull request that changes `school/**` (not `school/docs/**`), `workers/school/**` or `.github/workflows/school-*.yml`; or by hand | `npm ci`, `check`, `snapshot:verify`, `typecheck`, `test`, `build` (preview), browser tests, then the host's tests, which also pack the preview just built and serve it through the Worker's code | Reads a secret, keeps an artifact, deploys |
| `school-build.yml` | Build School | A push to `main` that changes the same paths; or by hand, with `target` `preview` (default) or `release` | The same checks, the build, the pack with its deploy manifest, the pack's verification, the host's tests. On `main` it keeps one artifact, `school-release`, for 90 days | Deploys, on a push or ever. Reads a secret. Packs a fixture build |
| `school-deploy-env.yml` | Deploy School (reusable, one environment) | Only when called by the two workflows below | `check`, `release` or `rollback` for one environment. See section 6 | Rebuilds anything. Deletes an object. Reads or writes outside `school/` in the environment's bucket |
| `school-deploy-uat.yml` | Deploy School to UAT | By hand only | Calls the shared workflow for `uat` | Notifies IndexNow or anyone else. Touches a production resource |
| `school-deploy.yml` | Deploy School to production | By hand only | The hourly spacing rule, then the shared workflow for `production`, then (under the conditions of section 6) the IndexNow job | Runs without a named build. Lets a failed notification fail or undo a release |

Every checkout in the five files is a sparse one. The actions used are `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7` and `actions/download-artifact@v8`, the versions the open-learning programme's workflows use; no third-party action is used.

## 3. Which workflow runs for which change

"Today" is the repository as it stands: the museum's `validate.yml` and `build.yml` ignore only the games' and DIVE's paths. "After section 8" is the state once the proposed `paths-ignore` lines are added by whoever owns those files.

| Change | School checks (pull request) | Build School (push to `main`) | School deploys | Museum `Validate` (pull request) and `Build islam.museum` (push) | Other products' workflows |
|---|---|---|---|---|---|
| A school lesson only (`school/content/**`) | Runs | Runs; keeps a new preview pack | None starts. A deploy is always started by hand | Today: both start. After section 8: neither | None (their `paths` filters do not match) |
| The school's Worker, tools or workflows only (`workers/school/**`, `.github/workflows/school-*.yml`) | Runs | Runs; keeps a new preview pack | None starts | Today: both start. After section 8: neither | None |
| School documents only (`school/docs/**`) | Does not run | Does not run; the last pack stays as it is | None starts | Today: both start. After section 8: neither | None |
| A sibling product only (`site/**`, `data/**`, `university/**`, `gaming/**`, `workers/dive/**`, and so on) | Does not run | Does not run | None starts | By the museum's own rules | By their own rules |
| The school and the museum in one change | Runs, and checks only the school | Runs, and packs only the school | None starts | Both start, and check only the museum (but see the couplings in section 8) | By their own rules |
| School media only (`school/assets/**`) | Runs | Runs; the pack carries the media | None starts. There is no separate media workflow: media travels inside the release | Today: both start. After section 8: neither | None |
| The wrong artifact, or a UAT run that points at production | n/a | n/a | Refused before anything is written. See below | n/a | n/a |

What "refused" means in the last row, and where each refusal is tested:

| Mistake | Where it stops | Test |
|---|---|---|
| No `build_run_id`, or something that is not a run number | "Find the build to deploy", before GitHub is asked anything | `workflow-steps.test.mjs` |
| A run of another workflow (another product's build, or a workflow that carries the same name) | "Find the build to deploy": the run's workflow id must be that of `school-build.yml` | `workflow-steps.test.mjs` |
| A failed or unfinished build; a build of another branch, of a fork or of a pull request | "Find the build to deploy" | `workflow-steps.test.mjs` |
| No `school-release` artifact, an expired one, another product's artifact, or two | "Find the build to deploy" | `workflow-steps.test.mjs` |
| A pack of another product, commit or kind; a changed, missing or extra file | "Verify the pack against its manifest" (`check-release.mjs`), and again inside the publisher | `check-release.test.mjs`, `publish.test.mjs` |
| A preview without `allow_preview` | The verify step, and again inside the publisher | `publish.test.mjs` |
| The UAT Environment's `R2_BUCKET` or `WRANGLER_ENV` naming production (or the reverse) | "Resolve the environment", before the checkout | `workflow-steps.test.mjs` |
| The commit's Worker configuration binding UAT to the production bucket or host, opening UAT to search engines, or switching request logs on | "The commit must describe this environment" (`environment.mjs`) | `environment.test.mjs` |
| Any bucket but the school's two; any key outside `school/` | The publisher itself, whatever the workflow passed it | `publish.test.mjs` |
| A production run started from another branch's copy of the workflow | "Resolve the environment" | `workflow-steps.test.mjs` |
| Anyone but the repository owner or an admin starting a deploy | The first step | `workflow-steps.test.mjs` |
| A second production release or rollback within the hour, without `urgent` | The "Hourly spacing" job | `workflow-steps.test.mjs` |

How the table was checked: the triggers of every workflow in `.github/workflows/` were evaluated against sample school paths with a small script (16 December 2026), and `workers/school/test/workflows.test.mjs` holds the school's own triggers to the lists above. It was not observed on GitHub.

## 4. What is in a pack

The artifact `school-release` is one folder: the built tree `school/dist/<target>`, byte for byte, plus `deploy-manifest.json`. `workers/school/tools/pack.mjs` writes it; it is deterministic (the same tree and arguments give the same bytes; no clock is read).

The manifest records: the product id (`school`), the host (`school.islam.museum`), the kind of build (`preview` or `release`), the commit and its date, the edition, the schema version, the approvals digest, the id of the workflow run that built it, the Node version, the number of pages, the total size, and for every file its path, content type, size and SHA-256. A page also carries its canonical address and whether the build offers it to search engines. A `digest` over the product, host, kind, commit, edition, schema and files seals it; the run id and the toolchain are left out of the digest, so the same bytes built by another run count as the same release.

A release's id is the commit's date and the first eleven characters of the commit, with `-p` for a preview: `20261216-0123456789a-p`.

The packer refuses, and writes nothing:

- the `fixture` target, and any target but `preview` or `release`;
- a symbolic link, a hard link, anything that is not a plain file, any file outside the tree;
- a hidden file or folder (a name that starts with a dot, so `.env` too), and anything named `test`, `tests`, `__tests__`, `fixture`, `fixtures` or `node_modules`;
- a file with no extension or with a name the host cannot serve;
- a tree without `404.html`, `robots.txt`, `llms.txt`, `offline/manifest.json`, `build.json` or `en/index.html`;
- a `build.json` whose product is not `school`, whose host is not `school.islam.museum`, or whose kind or commit is not the one being packed;
- a page whose canonical address is not on `https://school.islam.museum`, or that has none;
- a page with an inline script (a data block such as JSON-LD is not one), a `style` attribute, a `<style>` element or an event-handler attribute: the host's content security policy would refuse each of them;
- in a release: the draft band on any page; `noindex` on a page the build offers to search engines; a page built as a preview; a `robots.txt` that closes the whole site; a build that does not say it is approved; no indexable page at all; an indexable page that is not in the tree;
- in a preview: a page that does not say `noindex`;
- an output folder that already exists, or one inside the tree being packed; a tree that already holds a `deploy-manifest.json`;
- a commit that is not a full 40-character hash, a date that is not the commit's date, a run id that is not a number;
- from the command line: uncommitted changes under `school/` or `workers/school/`.

What is not in the pack: the Worker's code (the deploy takes it from the same commit as the pack), the source records, the tests, the fixtures, the dependencies.

`workers/school/tools/check-release.mjs` verifies a pack against its manifest, in classes, and stops at the first class that fails so the message names one thing to fix: the manifest itself; the kind of build; the commit; links; missing files; extra files; changed files (size, SHA-256, type, totals); required files; the offline pack (every file it offers is in the release with the same size and hash); the sitemaps (every address is on the production host and is a page the build offers to search engines, and every such page is named).

## 5. Why a release build stops with exit code 2

`node src/build.mjs --target release` builds an edition only when the release gate is open (`src/lib/release.mjs`). Since the founder's decision of 16 December 2026 (`decisions.md` D20) the gate asks, for every course, for a signed-off AI review: `reviews/<course id>/review-log.json` with a review of the whole course by ChatGPT and by Gemini, every finding rated medium, high or critical fixed or rejected with a reason, the AI's sign-off, and every record of the course marked `released` (`reviews/ai-review.md`). It no longer asks for approvals by named people; where `reviews/policy.yaml` says `approvals: required` it asks for those instead (D10, `reviews/how-to-approve.md`). A picture with unsettled rights stops a release on either route. While a condition is unmet the build prints each one, writes nothing and exits with code 2. "Build School" then fails, says "The release gate is closed" in its summary and keeps no pack.

That is the state on 16 December 2026: every lesson is an AI-written draft and no person has approved any of it. Only a preview can be built, and a preview can be published only with `allow_preview`, with the draft band on every page and closed to search engines. Agents never write approvals.

## 6. Promote: from a commit to production

Each step is the founder's. Nothing moves by itself after the build.

1. **Build.** A push to `main` that changes the school builds a preview. For a release, start "Build School" by hand with `target: release`. Note the run id in the run's summary.
2. **UAT, check.** Start "Deploy School to UAT" with `action: check` and that `build_run_id` (and `allow_preview` for a preview). It verifies everything and says what a release would do. It writes nothing.
3. **UAT, release.** The same, with `action: release`. Look at `https://uat-school.islam.museum`.
4. **Production, check**, then **production, release**: "Deploy School to production" with the same `build_run_id`.

A `release` run, in order:

1. checks who started it (the repository owner or an admin);
2. resolves the environment and refuses a run that names the other environment's resources;
3. finds the named build: a successful run of `school-build.yml` on `main`, started by a push or by hand, with exactly one live `school-release` artifact;
4. checks out that commit (the Worker, the publisher and their tests of the same commit as the pack) and holds its Worker configuration to the environment;
5. downloads the pack, verifies it against its manifest and the commit, and runs the host's tests;
6. uploads the pack under `school/r/<id>/`, the manifest last, and never over an existing release (the same release already there, identical, is left alone; the same id with other content stops the run);
7. reads the release back from the bucket and verifies it again;
8. moves the pointer `school/channel.json` to it, remembering the release before;
9. deploys the Worker with the repository's pinned wrangler;
10. asks the host a handful of questions (`workers/school/tools/smoke.mjs`): the host names the release just published as the live one; `/` redirects with 308 to `/en/`; `/en/` answers 200 and is not cached; an unknown address answers 404; `/robots.txt` answers, and closes the site whenever the host is closed; a hashed asset is kept for a year; every security header is there; no cookie is set; `X-Robots-Tag: noindex, nofollow` is there whenever the host is closed, which on UAT is always. A failed check fails the run. It does not undo the release: the pointer has moved, and the founder decides whether to roll back.

**Search engines.** UAT is deployed with `ROBOTS = "noindex"`, always. Production was first deployed closed as well, and was opened by the founder on 16 December 2026: that one line in `workers/school/wrangler.production.toml` now says `"allow"` (decision D25), from the next production deploy. Even so the Worker opens only a `release`: while a preview is live, every response stays closed whatever the setting says.

**IndexNow.** After a production release, a separate job tells IndexNow which pages were added, changed or removed since the last announcement (`workers/school/tools/indexnow.mjs`; host allowlist exactly `school.islam.museum`). It is skipped after a `check` or a `rollback`, after a preview, while `ROBOTS` is `noindex`, when the repository variable `INDEXNOW` is `off`, and when the release or its smoke test failed; without the secret `SCHOOL_INDEXNOW_KEY` it says so and sends nothing. A failure there is a warning on a finished release: it cannot fail the run and has no means to touch the bucket or the Worker. It reports "received", never "indexed". UAT never notifies.

## 7. Rollback

Start the same deploy workflow with `action: rollback`. It needs no build id.

- It moves the pointer to the release before the live one, after checking that release's manifest is still in the bucket and is of the kind the pointer says. Nothing is uploaded, changed or removed, and the Worker is not redeployed.
- A running copy of the Worker trusts the pointer for thirty seconds, so the change is everywhere within about that time. The smoke test waits for it.
- Going back to a preview needs `allow_preview`, like publishing one.
- The pointer remembers one release back. A second rollback goes forward again. To reach an older release, release its build again by run id: the publisher finds it in the bucket, identical, uploads nothing and moves the pointer. The build's artifact is kept for 90 days.
- In production a rollback is spaced like a release: refused within an hour of the last one unless the founder ticks `urgent`.
- No rollback notifies IndexNow. The next release announces the difference from the last release IndexNow received.

The publisher has no way to delete, so a release, once uploaded, stays in the bucket until the founder removes it by hand. Nothing else removes school objects: the museum's clean-up tools work on the museum's buckets.

## 8. Existing workflows that a school change starts, and the lines that would stop that

**Update, 16 December 2026:** the three lines below were added to `validate.yml` and `build.yml` as part of the museum integration change set (`school/docs/museum-integration.md`), and `scripts/school-front.test.ts` guards them. `"school/**"` is in `vitest.config.ts`'s `exclude`. The pointer in `decisions.md` is corrected. The two proposals for `.claude/settings.json` and `AGENTS.md` are **not** made: they are the founder's files, and an agent does not edit its own permission rules.

The table below records what was found before that change.

**Started today by a change under `school/**` or `workers/school/**`:**

| Workflow | Trigger | Why it starts | Proposed lines |
|---|---|---|---|
| `.github/workflows/validate.yml` ("Validate") | `pull_request`, `paths-ignore` | Its ignore list names only the games and DIVE | Under `on.pull_request.paths-ignore`, after `- ".github/workflows/dive-*.yml"` (line 14), add the three lines below |
| `.github/workflows/build.yml` ("Build islam.museum") | `push` to `main` and `release/**`, `paths-ignore` | The same | Under `on.push.paths-ignore`, after `- ".github/workflows/dive-*.yml"` (line 21), add the same three lines |
| `.github/workflows/site-checks.yml` | `workflow_run`, after "Build islam.museum" completes on `main` | It follows `build.yml` | None: it stops following school changes once `build.yml` ignores them |

```yaml
      # The school likewise: its own checks (school-ci.yml), build (school-build.yml), Worker and deploy.
      - "school/**"
      - "workers/school/**"
      - ".github/workflows/school-*.yml"
```

`decisions.md` records that the repository ruleset has no required status checks, so an ignored path cannot strand a pull request.

**Started only for their own branches, whatever changed:** `r2-html-test.yml` (push to `feat/html-from-r2`) and `r2-sync-parallel-test.yml` (push to `perf/r2-archive-size`) have no path filter. A school change starts them only if it is pushed to those branches. No change proposed.

**Not started by a school change** (their `paths` filters do not match any school path): `dive-build.yml`, `games-build.yml`, `graph-api-tests.yml`, `neo4j-sync.yml`, `university-build.yml`, `university-ci.yml`. Every other workflow starts only by hand, by a call, on a schedule or on a release.

**Whole-repository checkouts and scans that see the school's files when they run for their own reasons:**

| What | What it does with the school's files | Proposal |
|---|---|---|
| The museum's unit tests, `npm test` (vitest 3), in `validate.yml`, `build.yml` and the other full-checkout builds | Vitest's default pattern `**/*.{test,spec}.?(c|m)[jt]s?(x)` matches the school's four browser tests, `school/test/e2e/*.spec.mjs`. They are Playwright tests, not vitest tests, so the museum's test step would fail on a branch that has `school/` and no exclusion. (The pattern was read from the installed vitest 3.2.7; the run itself was not made.) The school's unit tests (`*.stest.mjs`) and the host's tests (`workers/**/test/**`, already excluded) are not matched | The line is already in this working tree, uncommitted, made by the museum's integration change set and not by this work: `exclude: [...configDefaults.exclude, "workers/**/test/**", "university/**", "school/**"],` (`vitest.config.ts`, line 28). It must land in the same change as `school/`, or before it |
| `scripts/school-front.test.ts` (new, the museum's integration change set) | The museum's own guard on its banner and links to the school. It reads the museum's files, not the school's workflows | None |
| `scripts/check-filenames.ts`, part of `npm run validate` | Lists every path in the repository, the school's included, and refuses a name Windows cannot hold. Every new path of the school passes the same rule today (replayed on 16 December 2026). A later school file with such a name would fail the museum's next Validate, not the school's checks | None. A known coupling |
| `scripts/games-separation.test.ts` | Treats every workflow not named `games-*` or `dive-*` as the website's and refuses the games' and DIVE's names in it. The school's five pass (replayed) | None |
| `scripts/r2-cleanup.test.ts` | Parses every workflow file as YAML. A school workflow that did not parse would fail the museum's unit tests. The school's five parse. It does not count the school's deploys among the publishers the museum's clean-up waits for, which is right: they write to other buckets | None |
| `r2-cleanup-prod.yml`, `r2-cleanup-uat.yml` (scheduled inventory; deletion by hand only) | They work on the museum's buckets, which since 16 December 2026 also hold the school's folder (`decisions.md` D14). The legacy clean-up keeps every object under `school/` (`scripts/r2-cleanup.mjs`), the inventory-based one classes it as an unknown, protected path, and both wait for a running school deploy (`scripts/r2-wait.mjs`) | `scripts/r2-cleanup.test.ts` fails if a school object would be deleted. Not verified against the real buckets: no school object is in them yet |

**Other proposals, for files this work did not touch:**

| File | Proposed change | Why |
|---|---|---|
| `.claude/settings.json`, `permissions.deny` | After `"Bash(*workers/university/publish.mjs*)",` add `"Bash(*workers/school/publish.mjs*)",` and `"Bash(*workers/school/tools/indexnow.mjs*--submit*)",` | The existing entries `gh workflow run *deploy*`, `*Deploy*` and `*wrangler deploy*` already cover the school's deploy workflows and wrangler. The school's publisher and a real IndexNow submission are not covered |
| `AGENTS.md`, the paragraph "HARD BLOCK: no agent deploys anything, anywhere" (line 47) | In the list of workflows, after `` `university-deploy*.yml` `` add `` `school-deploy*.yml` `` | So the rule names the school's deploys as it names the others |
| `school/docs/decisions.md`, section 4, item 5 | It points to `school/docs/runbooks/cloudflare.md`. The runbook is `school/docs/cloudflare-runbook.md` | One of the two should change |

## 9. Not yet proven

Plainly: no part of this has run anywhere but one developer machine.

**GitHub**

- No workflow has run. The five files parse as YAML, every `run:` script passes `bash -n`, the guard steps (who may start, the environment, the build, the spacing rule, the last announcement) were run locally against a stand-in for the GitHub CLI, and the action versions match the house's. That is all.
- The scripts were run with bash 3.2 (macOS); runners have bash 5. The publish step, the Worker's deploy step and the IndexNow send step expand an empty array under `set -u` (the idiom of the open-learning programme's deploy), which bash 5 allows and bash 3.2 does not; those three steps were syntax-checked only, not run.
- Not exercised: expression syntax as GitHub evaluates it; the outputs of the reusable workflow reaching the IndexNow job; Environment secrets resolving inside the reusable workflow's job; `queue: max`; downloading another run's artifact; the shapes of the API answers the scripts read (`workflow_id`, `head_repository.full_name`, `workflow_run.id` on an artifact); the cache step of `setup-node` on a run that installs nothing.
- The tests ran on Node 25.4.0 and Node 24.8.0. The workflows use Node 22; no Node 22 was available here.
- `npm ci`, the browser tests and `snapshot:verify` in a sparse, blob-less checkout on a runner: not run.
- Whether the spacing rule, written for one release an hour, reads the job names of a real run as the stand-in assumes.

**Cloudflare**

- The Worker has never been deployed, not even as a dry run (no agent runs wrangler). Its tests run its real code against an in-memory stand-in for R2. How real R2 answers a ranged read, a `head`, an ETag, a missing key: not observed.
- `wrangler.production.toml` has not been read by wrangler. The keys `preview_urls`, `logpush` and the two `observability` tables, the empty `--env=""` for production and `--var INDEXNOW_KEY:<key>` are written from the documentation as understood, not from a run of the pinned wrangler.
- The publisher's AWS CLI calls ran against a stand-in script. Against R2: the per-type recursive uploads with `--include` filters, the content types that result, the `when_required` checksum settings, the meaning of each error text (the publisher treats only "this object is not there" as nothing released; a missing bucket or a refused key stops it): not observed.
- On the very first production release the Worker does not exist until step 9. Between step 8 and step 9 the name still falls through the zone's wildcard record. A first release therefore shows nothing until the Worker and its certificate are up; the smoke test waits up to ten minutes for that.
- After a rollback the smoke test expects the `ROBOTS` value of `main`'s configuration, not of the commit the Worker was last deployed from. If the two differ, the smoke test of a rollback reports a mismatch that is not a fault.
- What Cloudflare itself records about a request is outside the Worker's control: see `cloudflare-runbook.md`, section 8.

**IndexNow**

- IndexNow has never been contacted. The tool ran against a local mock only. Which status codes the real service returns, and whether it accepts the key file as the Worker serves it: not observed.
- The record of the last announcement is an artifact kept for 90 days. After 90 days without a release the next one announces every page again.

**The release path**

- No released edition exists yet (no course has a signed-off AI review, and no edition is approved by named people), so the school's build has never produced a release tree from the real course. The packer's and the checker's release rules (the sitemap rules above all) were tested on a small tree written for the tests, never on a real release build. A real preview build was packed, checked, published into a stand-in bucket and served through the Worker's code (`real-tree.test.mjs`, on the 52-file Unit 1 snapshot).
- Builds are assumed reproducible when an old release is released again after its artifact expired. Not tested.

**Known gaps**

- `decisions.md` D15 speaks of uploading "only objects the bucket does not already hold". This publisher uploads each new release whole, under its own folder, as the task for this work specified and as the house pattern does. A release of about 50 files is about 50 Class A writes; a course with many recordings will want the content-addressed upload before it grows.
- There is no separate media workflow. Media is part of the release and is uploaded with it.
- The pack does not contain the Worker's code; the deploy takes it from the built commit's checkout. D15 lists "the Worker bundle" as part of the artifact.
- The museum's whole-repository filename check still applies to the school's files (section 8), and the school's own checks do not run it.
