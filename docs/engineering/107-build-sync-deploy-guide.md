# 107. Build, sync and deploy: the founder's guide for production and UAT

Written 6 December 2026 (UTC) for the founder, who alone starts every step in it. It puts in one place how to build the site, deploy it to UAT and to production, sync the two Neo4j databases, and release the graph API Worker, with what each step needs, how long it took the last time, how to check it, and what to do when it fails.

Every workflow name, input and default below was read from the workflow files at commit `80e9987bfb2` of `main`. Every time and count carries the run or the address it was read from. Where something has never been run or tried, the guide says so.

**No agent starts, re-runs or schedules any of this** (founder rule, 28 November 2026, `AGENTS.md`). An agent reads this guide to tell the founder what to start; it does not start it.

The detailed runbooks stay where they are: `docs/engineering/06-deployment.md` (the site) and `docs/engineering/93-neo4j-graph-api.md` (the graph service). This guide is the path through them.

## Parallel deployments and R2 cleanup (14 December 2026)

Production cleanup 49286035371 read its manifest during deployment 49277846013. An object older than the retention window can be reused while the scan is running. Keep the museum manifest stable during cleanup.

| Environment | Museum and actual cleanup job | Cleanup workflow | Independent deployment groups |
| --- | --- | --- | --- |
| production | `pages` | `r2-cleanup-prod` | `university-deploy-production`, `games-deploy-production`, `dive-deploy-production` |
| UAT | `deploy-uat` | `r2-cleanup-uat` | `university-deploy-uat`, `games-deploy-uat`, `dive-deploy-uat` |

The four products can deploy concurrently. Media publishers have their own groups by environment and, for games, by kind. Existing hourly limits and serialization within each product still apply. Use fresh dispatches on main because older runs retain their original groups.

1. Both dry runs and real cleanups start with a read-only wait job outside all deployment queues. `scripts/r2-wait.mjs` polls GitHub Actions every minute for unfinished manual publisher runs in that environment, including media uploads and production seeding. Keep the environment tag in the media run name. Untagged legacy uploads block both environments. An API error, incomplete listing or 180-minute wait timeout stops cleanup before bucket access.
2. Once clear, the cleanup job takes the museum queue through the scan and deletion. A museum deployment that arrives then waits for cleanup to finish. Keep the lock on the museum caller only so its reusable workflows cannot deadlock. Production seeding uses the same queue.
3. The initial poll is a point-in-time check. University, Games, Dive and their media uploads can start later and proceed during cleanup. Their prefixes are always excluded from deletion. Never remove those exclusions or give these publishers access to the museum manifest without revisiting the locking design.

External scripts bypass GitHub concurrency. Avoid manual bucket writes during cleanup and review a dry run before deletion. When adding a publisher, update the wait script and run `npx vitest run scripts/r2-cleanup.test.ts scripts/deploy-spacing.test.ts`.

## 1. The short version

A normal release, in order. Each line is one start from the Actions tab.

| # | Step | Workflow to start | Inputs | Last measured |
|---|---|---|---|---|
| 1 | Build | **Build islam.museum by language (experimental)** | leave both as they are | 2 h 56 min |
| 2 | Site to UAT | **Deploy all parts to UAT (experimental)** | `build_run_id` = the build's run id | never run with this workflow |
| 3 | Graph to UAT | **Sync Neo4j from git** | `environment` = `uat`, `ref` = the built commit | never run in Actions for UAT |
| 4 | Look at UAT | (no workflow) | section 9 | |
| 5 | Site to production | **Deploy all parts to production (experimental)** | the same `build_run_id` | 3 h 02 min |
| 6 | Graph to production | **Sync Neo4j from git** | `environment` = `production`, `ref` = the built commit | 4 min 49 s |
| 7 | Look at production | (no workflow) | section 9 | |

Two steps are needed only sometimes:

- **Deploy the graph API to UAT** / **Deploy the graph API to production**: only when the Worker's code changed, when a database's password or instance changed, or the first time (UAT has never had one). Section 8.
- The games have their own build and deploy and are not in this guide: `docs/gaming/release-and-deploy.md`.

To start any workflow: GitHub → the repository → **Actions** → the workflow's name in the left list → **Run workflow** → branch `main` → fill the inputs → the green **Run workflow** button.

## 2. Rules that hold for every step

- **The founder alone.** The build, the site deploys and the graph API release each check that the person who started them is the repository owner or an admin, and stop otherwise. The sync has no such check of its own; like every hand-started workflow it needs write access to the repository.
- **`main` only.** Everything is built and deployed from `main` (founder rule, 12 November 2026). The experimental production deploy would accept a build of another branch if `source_branch` named one, so leave `source_branch` at `main`.
- **One build, two deploys.** UAT and production are deployed from the same build run, by giving both the same `build_run_id`. Nothing is built twice.
- **A build lives five days.** Its artifacts expire after five days; an older build has to be made again before it can be deployed.
- **Production at most once an hour.** A production deploy started less than an hour after another is refused by its first job, "Hourly spacing" (R2 cost rule, 28 November 2026). The `urgent` box is for a broken production only.
- **Merged is not live.** A push to `main` publishes nothing. The site changes when a deploy finishes; the graph changes when a sync finishes.
- **A deploy is additive.** While a deploy runs, and when one fails, the site keeps serving the last good publish.

## 3. The workflows

The chain in use is the experimental one: every hand-started build and site deploy in the run list from 30 November to 6 December 2026 was one of these.

| Task | Name in the Actions tab | File | Inputs (default) |
|---|---|---|---|
| Build | Build islam.museum by language (experimental) | `build-exp.yml` | `languages` (empty: all), `mode` (`split`) |
| Site to UAT | Deploy all parts to UAT (experimental) | `deploy-exp-uat-all-parts.yml` | `build_run_id` (required), `source_branch` (`main`) |
| Site to production | Deploy all parts to production (experimental) | `deploy-exp-all-parts.yml` | `urgent` (off), `build_run_id` (required), `source_branch` (`main`) |
| Graph database | Sync Neo4j from git | `neo4j-sync.yml` | `environment` (`uat`), `mode` (`incremental`), `ref` (`main`) |
| Graph API, UAT | Deploy the graph API to UAT | `deploy-uat-graph-api.yml` | `action` (`check`) |
| Graph API, production | Deploy the graph API to production | `deploy-graph-api.yml` | `action` (`check`) |

Started by GitHub, not by hand:

- **Auto-rerun the experimental build** (`build-exp-rerun.yml`): when an experimental build ends failed or cancelled, it starts the failed jobs again, up to two times (three starts in all). A build the founder cancels may therefore start again once; cancel it a second time.
- **Build islam.museum** (`build.yml`): the older one-job build, started by every push to `main`. It publishes nothing. It takes runners the founder's build may be waiting for (section 5).
- **Validate** (`validate.yml`): the checks on every pull request.

**Build islam.museum by language (fast)** (`build-fast.yml`) produces artifacts for **Deploy all parts to UAT (fast)** and **Deploy all parts to production (fast)**. After a failure or cancellation the fast build stays stopped. Once a fix merges, start a new run from `main` and verify its commit. GitHub's rerun button reuses the old commit. See [108](108-build-speed-and-reliability.md).

The older paths still exist and are in section 14: the one-job build with `deploy.yml` / `deploy-uat.yml`, and the first by-language trial (`build-lang.yml`, `deploy-all-parts.yml`, `deploy-uat-all-parts.yml`, and one workflow per language and environment).

## 4. What changed decides what to run

| What changed on `main` | Build | Site deploy | Neo4j sync | Graph API release |
|---|---|---|---|---|
| Records (`data/**`) | yes | yes | yes | no |
| Prose only (`content/**`) | yes | yes | no (the graph database holds no prose) | no |
| Site code, pages, styles (`site/**`) | yes | yes | no | no |
| Interface strings (`i18n/*.yaml`) | yes | yes | only if a name in the `class` block changed (the graph API answers with those names) | no |
| `schema/predicates.yaml`, `scripts/graph/**`, `scripts/build-graph.ts`, `scripts/lib.ts` | yes | yes | yes; `full_reconcile` if `scripts/graph/schema.cypher` changed | no |
| The site's Workers (`workers/site/**`, `workers/r2-sync/**`) | yes (a deploy takes Worker code from the built commit) | yes | no | no |
| The graph API Worker (`workers/graph-api/**`) | no | no | no | yes |
| A database password, or a new database instance | no | no | `full_reconcile` for a new instance | yes (the release copies the secrets to the Worker) |
| The games (`gaming/**`, `workers/games/**`) | their own chain | | | |

The order matters in one place: **sync the graph after the site deploy, from the commit that was deployed.** The graph API answers with record ids that link to pages; a record that is in the graph before its page is on the site leads to a page that is not there yet.

## 5. Before the build

1. **`main` must validate.** The build's `prebuild` job runs the validation and stops on any error, and its last job, `check (whole site)`, stops on a fault that only the whole built site shows. On 5 December 2026 `main` carried 11 validation errors (repaired in pull request #9507 before a build was started) and 60 records that had been brought back as duplicates, which validation does not catch: they failed run 47548074243 at its last job, 4 h 53 min after it started (repaired in #9643). An agent can run `npm run validate` on the head of `main`, and look for records whose id is another record's alias, before the founder starts.
2. **The tests must pass.** The build's `test` job must succeed or no deploy accepts the build (section 10, "its unit tests did not pass").
3. **Free runners.** Pull requests and pushes start their own Validate and Build runs, and they share the runners. If the build's jobs sit queued, the automatic runs are the likely cause. The founder can cancel them from the Actions tab, or ask an agent to cancel the automatic ones (an agent never cancels a hand-started run).
4. **Note the commit.** The build builds the head of `main` at the moment it starts. Anything merged later is not in it.

## 6. The build

**Start:** Actions → **Build islam.museum by language (experimental)** → Run workflow → branch `main`.

| Input | Leave as | When to change |
|---|---|---|
| `languages` | empty (all seven languages and the shared parts) | `ar en shared` and the like builds only those parts; a run without every language writes no sitemap |
| `mode` | `split` (one job per language) | `single` renders the whole site in one job, the older way; for when the split jobs keep losing runners |

**What runs** (times from run 47356901336, 4 December 2026, 2 h 56 min from start to end):

| Job | What it does | Time then | Limit |
|---|---|---|---|
| `test` | the unit tests | 39 min | 90 min |
| `prebuild (validate, graph, derived data, API)` | validation, the compiled graph, the API files, once for every language | 58 min | 90 min |
| `build (shared)` | everything that belongs to no language: scripts, styles, API, root files | 13 min | 90 min |
| `build (ar)` … `build (id)` | one language's pages and its search index each, in parallel | 29 to 50 min each | 180 min |
| `build (all languages)` | only in `single` mode; skipped otherwise | | 360 min |
| `sitemap` | joins the seven languages' sitemaps | 12 min | 30 min |
| `check (whole site)` | puts the parts together and runs the whole-site check and the page-weight check | 39 min | 150 min |

The repository has grown since that run, so expect more, not less.

**The run id** is the number at the end of the run's address: `https://github.com/amado2k5/islam-museum/actions/runs/<run id>`. The two site deploys ask for it.

**A build is good to deploy when** `test`, `build (shared)`, every `build (<language>)` and `check (whole site)` are green. A red `test` or `check (whole site)` blocks the deploy of every part; a red language blocks that language only.

**When a job fails:** wait. The auto-rerun starts the failed jobs again by itself, twice at most, and keeps the jobs that passed. That cures a lost runner. It does not cure an error in the content or the code, because a rerun builds the same commit: read the failed job's log, have the cause repaired on `main`, and start a new build.

## 7. The site: deploy to UAT, then to production

Both deploys do the same things in the same order: the shared parts first (the deploy stamp, the R2 sync Workers, the site Worker, the API and root files, the Pages project, a smoke test), then the seven languages one after another: ar, en, ur, fr, es, tr, id. If the shared parts fail, no language is deployed. If one language fails, it is reported and the others still run.

Each deploy takes its Worker code and configuration from the **built commit**, not from the head of `main`.

### 7.1 UAT

**Start:** Actions → **Deploy all parts to UAT (experimental)** → Run workflow → branch `main`.

| Input | Value |
|---|---|
| `build_run_id` | the build's run id (required) |
| `source_branch` | `main` |

It publishes to `https://uat.islam.museum` (bucket `islam-museum-uat`, its own Workers and Pages project). It changes nothing in production. Crawlers are allowed on UAT since 13 December 2026, from its next deploy.

**The next UAT deploy will be a large one.** On 6 December 2026 UAT still held the build of 20 November (section 15): 463,379 pages by its stamp, no Turkish or Indonesian pages, no workbench. Production's stamp said 728,662 pages. This workflow has never been run against UAT, so its time is not measured; expect longer than a production deploy, because nearly every file will be new or changed. Every file written is one R2 write (Class A, $4.50 a million): at least the 730,000 pages, plus the search index files, which is a few dollars by that arithmetic. That is an estimate, not a measurement.

**Known limits of UAT** (from `06-deployment.md` section 8, and read in the site's code on 6 December 2026):

- UAT search queries the production search indexes.
- UAT pages carry production canonical addresses.
- **The workbench and the views on UAT query the production graph API**, not the UAT one: the address `https://api.islam.museum/v1/graph` is written into those pages. The UAT graph database and Worker are checked at their own addresses (section 9), not through the UAT workbench.

### 7.2 Production

**Start:** Actions → **Deploy all parts to production (experimental)** → Run workflow → branch `main`.

| Input | Value |
|---|---|
| `urgent` | off. On only for a broken production that cannot wait an hour |
| `build_run_id` | the same run id that was deployed to UAT (required) |
| `source_branch` | `main` |

Its first job is **Hourly spacing**: it refuses the run when another production deploy of the site started less than an hour ago, and nothing is published. Start it again after the hour.

Its last job, **notify-indexnow**, tells the search engines what changed. It is skipped when any part failed.

Times from run 47404660894, 4 December 2026, 3 h 02 min in all: shared 7 min; each language 22 to 27 min; IndexNow 2 min.

A second deploy started while one is running waits for it; two deploys never publish to one environment at once.

## 8. The graph: sync the database, release the Worker

The graph service has two parts per environment, and they are deployed apart from the site and from each other:

| | Production | UAT |
|---|---|---|
| Database (AuraDB Free) | `islam_museum_production`, under the repository owner's Aura account | `islam_museum_uat`, under the project's Gmail |
| Worker | `islam-museum-graph-api` | `islam-museum-graph-api-uat` |
| Address | `https://api.islam.museum/v1/graph/` | `https://uat-api.islam.museum/v1/graph/` |
| GitHub Environment (holds the four `NEO4J_*` secrets) | `production` | `uat` |
| Daily keep-alive write by the Worker | 03:17 UTC | 03:47 UTC, once the Worker is released |

Git is the source of truth. The database is a copy that only the sync writes, and the Worker only reads it (its one write is the daily keep-alive).

### 8.1 Sync Neo4j from git

**Start:** Actions → **Sync Neo4j from git** → Run workflow → branch `main`.

| Input | Value | Note |
|---|---|---|
| `environment` | `uat` or `production` | **The default is `uat`.** Choose `production` on purpose |
| `mode` | `incremental` | `full_reconcile` only in the cases below |
| `ref` | the commit the site was deployed from | the default `main` syncs the newest `main`, which may be ahead of the site |

**Which commit to give as `ref`:** open the environment's deploy stamp (`https://api.islam.museum/api/v1/meta/deploy.json` for production, `https://uat-api.islam.museum/api/v1/meta/deploy.json` for UAT) and copy the whole `commit` value, all 40 characters.

**What a run does:** it compiles the graph at that commit (four to five minutes), compares it with what the database holds, writes only the records and relations that differ, and removes what left git. When nothing changed it writes nothing. It is safe to repeat, and a run that stopped half way is finished by the next one.

**How long:** the production run of 5 December 2026 (47554820681) took 4 min 49 s. The job's limit is 45 minutes.

**Where to read the result:** the run's Summary. It shows the commit, the capacity report (nodes and relationships against the tier's limits) and a line of this form: "Wrote … nodes and … relationships, relinked … records, removed …. The database now holds … nodes and … relationships". The same report is kept as the artifact `neo4j-sync-report-<environment>`.

**`full_reconcile`** rewrites every node and relation and applies the schema (constraints and indexes). Use it when:

- `scripts/graph/schema.cypher` changed;
- the instance is new or was re-created (it is rebuilt by this one run);
- the database is suspected to differ from git in a way the hashes would not show.

The first full load into AuraDB Free took 348 s on 3 December 2026.

**The guards, and what each stop means:**

| The run says | Meaning | What to do |
|---|---|---|
| "Neo4j sync skipped: environment … has no Neo4j secrets yet" (the run is green) | one of the four secrets is missing; nothing was synced | set the secrets (section 12), start again |
| "refusing to delete … of … nodes in one run (more than 2%)" | the commit would remove more than 2% of the database (and more than 50 nodes); a broken checkout must never empty the database | check that `ref` is right. If git really lost them, the override is the script's `--allow-mass-delete` flag, which the workflow does not offer: it is run from a machine that holds the credentials file (runbook 93, section 3) |
| a refusal naming the other environment | the database is stamped `uat` and the run said `production`, or the reverse | the Environment's secrets point at the wrong instance; correct them |
| a capacity alert at the top of the report | the graph is past 90% of a tier limit | section 11 |
| a connection error at the sync step | the database is paused, deleted, or its password changed | section 11 or 12 |

**Syncing UAT on every push** is off. It turns on when the repository variable `NEO4J_AUTOSYNC_UAT` is `true`: then every push to `main` that touches the graph's files syncs UAT, incrementally. Production is never synced automatically.

### 8.2 Release the graph API Worker

Needed only when `workers/graph-api/**` changed, when an Environment's `NEO4J_*` secrets changed, or for an environment's first release. A site deploy never touches this Worker, and a sync never needs it released again.

**Start:** Actions → **Deploy the graph API to UAT** (or **… to production**) → Run workflow → branch `main`.

1. Run it with `action` = `check`. It runs the Worker's tests and says what a release would do. It writes nothing.
2. Run it again with `action` = `release`. It runs the tests, deploys the Worker from the branch chosen in Run workflow (`main`), copies the Environment's four `NEO4J_*` secrets to it, then asks the deployed Worker for proof and fails unless all of this holds:
   - `/health` answers, with `status` `ok` and the right `environment`;
   - the database holds more than 50,000 nodes (so it has been synced);
   - two known connections are found: `person/al-shafii` to `person/ahmad-ibn-hanbal`, and `person/al-farabi` to `person/ibn-sina` as a chain of teachers.

The three production runs of 4 December 2026 (two passed, one failed) took between 1 min 37 s and 2 min 24 s each. The job's limit is 15 minutes.

**For UAT, sync first, then release.** The release fails on an empty or sleeping database, and the sync is what shows the database is awake.

## 9. Check that it worked

Open these after each step. A failed check is worth one more look a minute later before it is treated as a failure, since caches take a moment.

| Check | Production | UAT |
|---|---|---|
| Which build is live | `https://api.islam.museum/api/v1/meta/deploy.json` | `https://uat-api.islam.museum/api/v1/meta/deploy.json` |
| The site | `https://islam.museum/ar/`, and one page in each of en, ur, fr, es, tr, id | `https://uat.islam.museum/ar/` and the same |
| Graph health | `https://api.islam.museum/v1/graph/health` | `https://uat-api.islam.museum/v1/graph/health` |
| The workbench | `https://islam.museum/en/graph/workbench/` | `https://uat.islam.museum/en/graph/workbench/` (it queries the production graph; section 7.1) |
| The file for AI readers | `https://islam.museum/llms.txt` | `https://uat.islam.museum/llms.txt` |

**In the deploy stamp**, read `build_run` (it must be the run id that was deployed), `commit`, `deployed_at` and `pages`.

**In the health answer**, read:

- `status`: `ok`. `environment_mismatch` means the Worker's secrets are the other environment's.
- `environment`: the one asked for.
- `counts.nodes`, `counts.relationships`: what the database holds.
- `graph.commit`, `graph.synced_at`: the commit of the last sync and when it ran. `graph.commit` should equal the deploy stamp's `commit`.
- `tier`: the share of the Free tier's limits in use.
- `heartbeat.last_write`: the Worker's last keep-alive write. More than a day old means the daily write is not happening.

The shared deploy also prints a smoke test in the run's Summary (eight addresses, each with its answer code). It reports; it does not fail the run.

## 10. When something fails

| Where | What it says or shows | Cause | What to do |
|---|---|---|---|
| Build, `prebuild` | validation errors, each with a file | content on `main` breaks a rule | repair on `main`, new build |
| Build, `test` | a failed test | a real failure, or a test that ran out of time | the auto-rerun tries again; if it fails three times, repair on `main`, new build |
| Build, a language | the job stops with no error of its own, or is cancelled at its limit | a lost runner | nothing: the auto-rerun starts it again |
| Build, `check (whole site)` | errors naming pages | the built site breaks a whole-site rule (5 December 2026: pages existed for two records that had been merged) | repair on `main`, new build |
| Deploy, "Find the build" | "its unit tests did not pass" | the build's `test` job is not green | a build whose tests pass |
| Deploy, "Find the build" | "its "build (…)" job did not pass" | that part of the build failed | rerun the build's failed job, or a new build |
| Deploy, "Find the build" | "it has no live … artifact (expired, or this language was not built in that run)" | the build is older than five days, or was a partial build | a new build |
| Deploy, "Find the build" | "Run … is "…", not a by-language build run" | the run id is of another workflow | give an experimental build's run id |
| Production deploy, "Hourly spacing" | "Production is deployed at most once an hour" | another production deploy started within the hour | start again after the hour; `urgent` only for a broken production |
| Deploy, shared parts fail | no language job runs | anything in the shared deploy | the site still serves the last publish. Read the log, then start the deploy again with the same run id |
| Deploy, one language fails | that language is red, the others green | usually the upload | on the run's page, **Re-run failed jobs**: it runs that language again and the languages after it in the order (a language already published has nothing new to upload). In production this does not meet the hourly spacing again. The single-language deploy workflows do not accept an experimental build |
| Sync | section 8.1's table | | |
| Graph API release | "…/health did not answer" | the route did not attach, or the Worker is not up yet | run `release` again; if it repeats, runbook 93 section 6 |
| Graph API release | "the database holds … nodes: it has not been synced" | the database is empty or nearly | sync first, then release |
| Graph API release | "the Worker says it is …, not …" or status `environment_mismatch` | the Environment's secrets point at the other instance | correct the secrets (section 12), release again |
| Graph API release | "no path … -> …" | the database lacks one of the two known connections | a `full_reconcile` sync, then release again |
| The graph API, any time | an answer with code 503 and `Retry-After` | the database is paused or starting | section 11 |

## 11. Keeping the two databases alive, and their size

- **AuraDB Free pauses an instance after 72 hours without a write, and deletes it after 30 days paused.** Each released Worker writes once a day, which keeps its database awake. A database whose Worker has not been released is kept awake only by syncs. That is UAT's case today (section 15).
- **Paused:** sign in to the Aura console with the account that owns the instance (the table in section 8) and resume it. Meanwhile the API answers 503 and points at the static API; the site itself is unaffected. Then run a sync.
- **Deleted or damaged:** create a new Free instance, put its four values in the Environment's secrets (section 12), run a `full_reconcile` sync, release the Worker.
- **Size:** the Free tier holds 200,000 nodes and 400,000 relationships. On 5 December 2026 production used 47.6% and 32.9%. From 90% the sync's report opens with an alert. Past 100% the sync loads a smaller priority graph that fits and says what it left out, so the API keeps working. The choice then is a paid tier (AuraDB Professional, about $66 a month at the price read on 3 December 2026, with the Environment variable `NEO4J_TIER` set to `professional`) or staying on the priority graph. A paid tier is a separate founder decision.

## 12. Credentials

Nothing here is typed, shown or pasted into a chat. Each Environment holds four secrets, the four lines of the credentials file Aura gave for its instance: `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE`.

To set them from the file, in a terminal on the founder's machine (the values go from the file to GitHub without appearing on screen):

```bash
f=~/Downloads/Neo4j-<uat-instance>-Created-2026-12-03.txt; for k in NEO4J_URI NEO4J_USERNAME NEO4J_PASSWORD NEO4J_DATABASE; do grep "^$k=" "$f" | cut -d= -f2- | tr -d '\n' | gh secret set "$k" --env uat --repo amado2k5/islam-museum; done
```

```bash
f=~/Downloads/Neo4j-<production-instance>-Created-2026-12-03.txt; for k in NEO4J_URI NEO4J_USERNAME NEO4J_PASSWORD NEO4J_DATABASE; do grep "^$k=" "$f" | cut -d= -f2- | tr -d '\n' | gh secret set "$k" --env production --repo amado2k5/islam-museum; done
```

**After any change to these secrets, release that environment's Worker** (section 8.2). The Worker holds its own copy, made at release; until the next release it still uses the old values.

**Rotating a password** (runbook 93, section 5, advised because both passwords appeared in screenshots during setup): either delete and re-create the instance, set the four secrets from the new file, run a `full_reconcile` sync and release the Worker; or change the password in the Aura console and update `NEO4J_PASSWORD`, then release the Worker. The second way was not tried here.

The site's deploys use secrets that are already set and need nothing from this section.

## 13. Going back

| What is wrong | How to go back |
|---|---|
| A bad site deploy, and the previous build is less than five days old | start the deploy again with the previous build's run id |
| A bad site deploy, and no older build is left | revert the change on `main` by pull request, new build, deploy. Cloudflare Pages also keeps earlier deployments of the Pages project |
| The graph database is ahead of, or different from, what is wanted | **Sync Neo4j from git** with `ref` = the commit wanted. The sync writes the difference; if that removes more than 2% of the nodes, the guard stops it (section 8.1) |
| A bad graph API Worker | revert the change on `main` by pull request, then `release` again |
| A deploy that fails half way | nothing to undo: what was published stays, the rest is as it was. Start it again |

## 14. The older paths

They are unchanged and still work. They matter in two cases.

- **Seeding an empty bucket.** The by-parts deploys refuse to run without a publish record. A new or emptied bucket is seeded by the one-job deploy: **Deploy islam.museum to UAT** (`deploy-uat.yml`) with `seed` ticked, from a build of **Build islam.museum** (`build.yml`). UAT has a record (from the deploy of 20 November 2026), so this is not needed now.
- **One language, or the shared parts, alone.** The workflows "Deploy `<language>` pages to production / to UAT" and "Deploy shared parts to production / to UAT" accept builds of **Build islam.museum by language** (`build-lang.yml`) only, not experimental builds.

| Chain | Build | Deploy |
|---|---|---|
| One job | Build islam.museum (`build.yml`; also runs on every push to `main`) | Deploy islam.museum to UAT (`deploy-uat.yml`), Deploy islam.museum to Cloudflare (`deploy.yml`) |
| By language, first trial | Build islam.museum by language (`build-lang.yml`) | Deploy all parts to UAT / to production (`deploy-uat-all-parts.yml`, `deploy-all-parts.yml`), and one workflow per part |
| By language, experimental (in use) | Build islam.museum by language (experimental) (`build-exp.yml`) | Deploy all parts to UAT / to production (experimental) |

A deploy accepts only the builds of its own chain.

## 15. The state on 6 December 2026, 02:10 UTC

Read from the live addresses and the run list at that time. These figures go out of date with the next deploy or sync; read them again before quoting them.

**Production**

- Site: deployed 4 December 2026, 19:07 UTC, from build run 47356901336, commit `807186060788`, version 3.2.0, 728,662 pages.
- Graph database: synced 5 December 2026, 18:42 UTC (run 47554820681, incremental), from commit `6de036ee3929`; 95,118 nodes and 131,759 relationships; 47.6% and 32.9% of the Free tier.
- So the graph is one day of `main` ahead of the site: records added on 5 December may be in the graph without a page yet. The next site deploy closes that; the sync after it, from the deployed commit, makes the two agree.
- Graph API Worker: released 4 December 2026; health `ok`; last keep-alive write 5 December, 03:17 UTC.
- The counts 93,517 nodes and 130,565 relationships, quoted on the Developers page, in the outreach post and in the film, were read before that sync. **Brought in line on 6 December 2026, 13:17 UTC** (section 17): the Developers paragraph in `main` (it reaches the site with the next build and deploy), the post's text and the film now say 95,118 and 131,759. No deploy and no sync had run between 02:10 and 13:17 UTC.

**UAT**

- Site: deployed 20 November 2026, 17:56 UTC, from build run 44761868478 (the first by-language chain), version 2.26.1, 463,379 pages. No Turkish or Indonesian pages and no workbench (each answered 404).
- Graph database: loaded with the whole graph on 3 December 2026 (`docs/status.md`), from a machine and not from Actions; no sync of UAT appears in the Actions run list. Its state could not be read from outside, because no Worker answers for it. If nothing has written to it since that load, Aura pauses it 72 hours after it, about midday UTC on 6 December; a sync before then resets the clock, and after then it must be resumed first (section 11).
- Graph API Worker: never released; `https://uat-api.islam.museum/v1/graph/health` answered 404.
- Never run for UAT: **Deploy all parts to UAT (experimental)**, **Sync Neo4j from git**, **Deploy the graph API to UAT**.

**The build in progress**

- Run 47589299394, started 6 December 2026, 00:43 UTC, at commit `6bfd4dbbe8a`. Its `prebuild` and `build (shared)` jobs passed and the seven languages were building.
- Its `test` job failed after 61 minutes: the whole-repository validation test took 320 s against a limit of 300 s. That limit was raised to 30 minutes on `main` an hour later (pull request #9651), which this build's commit does not have. The auto-rerun will try the test again on the same commit, up to twice. If it passes, the build can be deployed; if it fails three times, a new build from the current `main` is needed.

## 16. Where each fact comes from

| Fact | Read from |
|---|---|
| Workflow names, inputs, defaults, job order, limits | `.github/workflows/build-exp.yml`, `build-exp-rerun.yml`, `deploy-exp-uat-all-parts.yml`, `deploy-exp-all-parts.yml`, `deploy-shared-env.yml`, `deploy-lang-env.yml`, `deploy-spacing.yml`, `neo4j-sync.yml`, `neo4j-sync-env.yml`, `deploy-graph-api.yml`, `deploy-uat-graph-api.yml`, `deploy-graph-api-env.yml` |
| What the sync writes, its guards and its report | `scripts/graph/sync-to-neo4j.ts`; `docs/engineering/93-neo4j-graph-api.md` sections 3 to 7 |
| The Worker's addresses and keep-alive times | `workers/graph-api/wrangler.production.toml` |
| UAT's layout and limits, seeding, the older chains | `docs/engineering/06-deployment.md` sections 5, 8, 9 and 9a |
| The workbench's graph address | `site/src/pages/[lang]/graph/workbench/index.astro`, `site/src/lib/graph-views.ts` |
| Times of the build, the deploy and the sync | runs 47356901336, 47404660894 and 47554820681 |
| The state in section 15 | the deploy stamps and health addresses of section 9, and the list of hand-started runs, on 6 December 2026 between 02:05 and 02:15 UTC |

## 17. After a production sync: the texts that quote the graph's size

Every sync of the production database moves the two counts, and several texts a reader sees quote them. After a sync, read `https://api.islam.museum/v1/graph/health` (nodes, relationships, commit, time of sync) and `https://api.islam.museum/v1/graph/shape` (records, classes, relation types), then bring these in line. An agent can do all of it in one pull request; none of it is a deploy.

Last done: 6 December 2026, for the sync of 5 December (95,118 nodes, 131,759 relationships, 78 relation types, commit `6de036ee3929`).

| Text | Where | What to change |
|---|---|---|
| The Developers page's paragraph on the live graph | `developers.livegraph_1` in the seven `i18n/*.yaml` | The two counts, each in its language's own numerals and separators (Arabic-Indic digits in `ar`; a space in `fr`; a full stop in `es`, `tr`, `id`), and the number of relation types if it moved. Swapping a numeral is not translation. It reaches the site with the next build started after the merge and the deploy of that build |
| The LinkedIn post and its notes | `docs/strategy/OUTREACH_AND_NEO4J_SHOWCASE.md`, sections 2, 3.1 and 7 | The counts, the Free-tier shares, the counts by kind behind each "More than", the teacher-to-student count, and the date read. A post already published is the founder's to edit |
| The film | `marketing/neo4j-film/` | **Nothing, as a rule** (founder, 6 December 2026): a film need not match the day's totals. Its counts carry their date on screen, and the museum says publicly that data is loaded continuously. Record it again only when the founder asks or when something other than a total is wrong |
| The runbook's measurement | `docs/engineering/93-neo4j-graph-api.md`, section 2 | Add a dated line; keep the older ones |
| The state sections | Section 15 of this guide, `docs/status.md` | A dated line |
| The claims ledger | `docs/audit/public-claims-audit-2026-11-15.md`, item R22 | What was read, when, and what was changed |

Left as they are, because each is a dated record of what was true on its day: ADR 0003, `docs/developers/GRAPH_SCHEMA_AND_INGESTION.md`, the two workbench guides, `marketing/graph-launch/README.md`, `docs/guides/GRAPH_UAT_TEST_SCRIPT.md` (it describes UAT), the decision record and the past entries of `CANARY.md`.

**The film again, when the founder asks for it.** It needs the live site and service, Node, ffmpeg and the local voice (`marketing/neo4j-film/.venv-voice`); about twenty minutes. From the repository root:

```bash
node marketing/neo4j-film/scripts/capture.mjs --site https://islam.museum
```

Then read every figure on the captured pages (the status lines of the 3D, whole-graph, matrix and shape pages; Baghdad's panel) and write them into `compositions/scale.html`, `v3d.html`, `whole.html`, `grid.html`, `agents.html` and `end.html` with the day's date; write the rounded counts into line `l05` of `script/en.json`. Then, inside `marketing/neo4j-film/`:

```bash
HYPERFRAMES_PYTHON="$PWD/.venv-voice/bin/python" node scripts/voice.mjs --only l05
```

```bash
node scripts/retime.mjs && node scripts/build-beat.mjs && node scripts/build-audio.mjs && npm run check
```

```bash
npm run render -- --quality delivery --video-frame-format png -o renders/islam-museum-neo4j-film-en.mp4
```

Look at a frame of every scene before the file is used, keep the earlier file beside the new one, and update the README's table. The footage, the audio and the renders are not kept in git. The finished files are in `~/Movies/islam-museum/neo4j-film/` on the founder's Mac.

If the production site was deployed since the last capture, the pages themselves may have changed: look at each captured page, and at the positions the script clicks, before trusting the timing.
