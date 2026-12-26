# 108 · Build speed and reliability: findings and the fast build

Written 6 December 2026 at the founder's request: read the build workflows, the build scripts, GitHub's documentation of its runners and what GitHub and its users publish about good practice, and find what makes the build faster, shorter and less likely to fail, without losing a check or an output.

The result is in two parts. The findings are below. The changes that could be made safely without touching the build in use are in a **new workflow**, `build-fast.yml` ("Build islam.museum by language (fast)"). `build-exp.yml`, `build-lang.yml` and `build.yml` are unchanged.

**State on the day of writing: the fast build has never run.** Every time given for it below is an estimate from the measured steps of `build-exp.yml`, not a measurement. Its first run is the founder's to start (section 6).

## 1. What was measured

The last fully green run of "Build islam.museum by language (experimental)" before this was written is run 47598406207 (6 December 2026). Times are from the GitHub jobs API and the job logs.

| Job | Time | What it spent it on |
|---|---|---|
| `test` | 59 min | `npm test` 57 min: 74 files, 34,134 tests, one file at a time. Loading ("collect") 1,994 s, the tests themselves 1,388 s |
| `prebuild` | 57 min | validate 9.0 min, graph 4.0, time browser 0.8, derive 4.2, **API export 34.4**, daily schedule 8 s, then pack and upload 1 min |
| `build (<lang>)` ×7 | 35 to 52 min | checkout 1.4 to 2.1, free-disk step 1.1 to 2.2, the build step 28 to 44, of which in `es` the astro render was 39.6 (about 46 pages a second, one stream), Pagefind 3.3, books 0.4, static guard 2.2 to 3.3, pack 0.8 |
| `build (shared)` | 9 min | astro 6.4 |
| `sitemap` | 13 min | joining the sitemaps 10.8 |
| `check (whole site)` | 38 min | unpacking 7.0, `check:site` 26.9 |

The path that decides when a run ends: prebuild (57) → slowest language (about 50) → sitemap (13) → check (38), **about 155 minutes** when nothing fails. `test` runs beside it.

Run 47598406207 itself took from 02:28 to 10:03 UTC, because the English job failed twice and was started again (section 2).

## 2. What makes runs fail or wait

1. **Runners are shut down during Pagefind.** In run 47639475640 the `ur`, `tr` and `es` jobs ended with "The runner has received a shutdown signal" or "lost communication with the server". In `tr`, Pagefind started at 12:08:10; memory available was 11,544 MB at 12:08:57 and 2,829 MB at 12:09:57; the signal came at 12:09:59. In `ur` the signal came 94 seconds after Pagefind started. Astro had already finished in both. The resource report watched only node processes, so it never showed Pagefind (a Rust program). This is consistent with the machine running out of memory; it is not proven. GitHub publishes no explanation of the message; the log text itself names a process that "starves it for CPU/Memory".
2. **The in-step retry cannot help there.** `build-exp.yml` retries `build:lang` three times, but when the machine is shut down there is no step left to retry.
3. **A lost runner is declared failed about 45 minutes later.** `tr`: signal at 12:09:59, job closed at 12:54:38. `timeout-minutes` does not shorten this, and GitHub documents no setting that does.
4. **The automatic rerun starts only when the whole run has ended**, and then waits its turn in the concurrency group (`build-exp-<branch>`, one run at a time). In run 47598406207 the third start of the English job was created one second after another run in the same group ended. That queue, not the build, is most of the five hours between the first and last language.
5. **`sitemap` and `check (whole site)` finish green when a language is missing** (they print a notice and do nothing). The shared deploy accepts a `check (whole site)` that is "success". This is by design, so one failed language does not block the others, but a green check on such a run means "not run", not "passed". Left as it is; recorded here so nobody reads it wrongly.

## 3. What costs time without need

1. **The languages wait for work they do not use.** A language job reads only `.cache/` and the daily schedule. It never reads the API files (only the shared build ships them) and it does not need the validation to have finished in order to render. Yet both stand in front of it: 43 of the 57 prebuild minutes.
2. **The API export is 34 minutes on one core.** `scripts/export-api.ts` writes about 780 MB of small files one after the other.
3. **The tests load the repository again and again.** Each of 74 files runs in a fresh process, and the heavy ones each load the graph or validate the whole repository. Eleven files account for about 3,000 of the 3,410 seconds. The validation and the graph compile also run inside the tests (`pipeline.test.ts`, `build-graph.test.ts`), beside the prebuild that does the same.
4. **Every job that asks for full history fetches every branch and tag.** `fetch-depth: 0` means "all history for all branches and tags" (actions/checkout README): 808 branches in the measured run, in six jobs. Only `prebuild` (file dates, commit counts) and `shared` (the feed's last 40 data commits) read history at all.
5. **The free-disk step runs in six jobs and is needed in one.** A runner had 87 GB free before the step (`06-deployment.md`); a language build uses about 20 GB. Only the whole-site check, which unpacks about 66 GB, needs the room.
6. **The static guard and the site check each read every page**, one process, one core (2 to 3 minutes per language, then 27 minutes for the whole).
7. **Joining the sitemaps takes 11 minutes** and the whole-site check waits for it.
8. **`NODE_OPTIONS` on the prebuild step does nothing.** Under npm the `.npmrc` value (12288) wins; the log shows the validator at 10.6 GB under a "6144" setting. It does apply to the `npm --prefix site` astro steps, where there is no `.npmrc`.
9. **On pull requests, `validate.yml` validates twice**: once in its `test` job, once in the prebuild of its `build` job, and a third time inside the tests.

## 4. What the documentation says

| Topic | What was found | Source |
|---|---|---|
| Runner size | Public repositories: 4 CPUs, 16 GB, on x64 and on arm64 (`ubuntu-24.04-arm`). Larger runners are paid, also for public repositories | docs.github.com, "GitHub-hosted runners", "Larger runners" |
| Limits | 6 hours a job, 20 jobs at once on the Free plan, 10 GB of cache | docs.github.com, "Actions limits" |
| Lost runners | No documented way to fail fast; job and step timeouts are the only ceilings | workflow syntax reference |
| Swap | Not documented. Other projects' scripts show a swap file at `/mnt/swapfile` on the image. Adding a swap file with `fallocate`, `mkswap`, `swapon` is common practice; no report was found that proves or disproves that it prevents shutdowns | Rust CI script; community recipes |
| Checkout | `fetch-depth: 0` always fetches all branches and tags; there is no input for "full history of this branch only". A shallow checkout followed by `git fetch --unshallow` of one ref is the way | actions/checkout README and source |
| Concurrency | `queue: max` holds up to 100 waiting runs in order; it cannot be combined with `cancel-in-progress: true` | docs.github.com, changelog of 7 May 2026 |
| Reruns | `gh run rerun --failed` reruns failed jobs and the jobs that depend on them; there is no built-in automatic rerun | docs.github.com |
| Pagefind | No option limits memory or threads. An open pull request (pagefind #1420) reports about half the peak memory on large indexes; not released. Indexes built apart can be merged in the browser (`mergeIndex`) | pagefind.app; github.com/pagefind |
| Astro | `build.concurrency` is 1 by default and the documentation advises leaving it. Rendering across CPU cores (`experimental.parallelPrerender`) exists from Astro 7.4; the site is on Astro 5.18 | docs.astro.build |
| Vitest | `--shard=i/n` splits the files across jobs. Sharing one process between files (`isolate: false`) loads shared modules once but lets files see each other's module state | vitest.dev |

## 5. The fast build (`build-fast.yml`)

Same inputs (`languages`), same owner-or-admin guard, same job names the deploys read (`test`, `build (<lang>)`, `build (shared)`, `check (whole site)`), same artifacts (`dist-lang-<lang>`, `sitemap-lang-<lang>`, `dist-shared`, `dist-sitemap`, `site-pages`), same checks (validate, unit tests, Worker tests, static guard, `check:site`, `check:weight`, books).

| # | Change | Why it is safe | Expected effect (estimate) |
|---|---|---|---|
| 1 | `prebuild` only compiles (graph, time browser, derive, daily schedule). `validate` and `api` are jobs of their own, beside the languages | A language job reads only `.cache/` and the schedule (it already received only that archive in `build-exp.yml`). `export-api.ts` reads `.cache/graph.json` and `.cache/time-browser/` and writes `site/public/api/` and `.cache/api-bulk/`, which no page reads | Languages start about 43 minutes earlier |
| 2 | The job named `test` passes only if all four test parts, `validate`, `prebuild` and `api` passed | The deploys require `test` to be "success". In `build-exp.yml` a failed validation or API export stopped every language; here it fails `test`, which stops every deploy | Nothing deployable that was not deployable before |
| 3 | Unit tests in four jobs (`vitest --shard`), each one file at a time; the graph is compiled first in each | The one-file-at-a-time rule that protects a 16 GB runner is kept per machine. `validate.yml` already compiles the graph before the tests, so tests that read it behave as on pull requests | About 59 → about 30 minutes |
| 4 | 12 GB of swap added before a language build | If the file cannot be made the build goes on without it | Meant to carry the Pagefind peak; to be judged from the trial runs |
| 5 | Pagefind runs once in a clean index folder | `build:lang:pages` then `build:lang:search` are the same commands as `build:lang` (`scripts/build-fast.test.ts` keeps them equal) | A failed index costs minutes, not a second render |
| 6 | The resource report shows the largest process of any kind, and reports every 10 seconds during Pagefind | Reporting only | The next failure can be read from the log |
| 7 | Shallow checkout in the test, validate, api and language jobs; `prebuild` and `shared` fetch the whole history of the built commit only, and fail if the checkout is still shallow | The file dates and commit counts are computed in `prebuild` and travel in `.cache/graph.json`; the feed is built in `shared`. If fetching the one commit is refused, all branches are fetched as before | About half a minute a job |
| 8 | The free-disk step only in `check (whole site)` | 87 GB free against about 20 GB used | 1 to 2 minutes a job |
| 9 | The whole-site check unpacks three archives at a time | Each archive writes its own folders | A few minutes |
| 10 | Its own concurrency group and manual restart | It neither waits behind `build-exp.yml` runs nor makes them wait | |

On 14 December 2026 the founder retired automatic retries for the fast build. Astro and Pagefind run once per selected part. After a code fix dispatch a fresh run on main. The experimental workflow retains its own policy. Run 49309072782 measured 200.4 KB for the Arabic Hijra article and 122.8 KB for its children's reader. The founder tripled their HTML budgets from 200 to 600 KB and 120 to 360 KB respectively. The separate script limits and all other routes are unchanged.

Estimated path for a clean run: prebuild about 14 minutes → slowest language about 47 → sitemap 13 → check about 35, **about 110 minutes against about 155**, and every language artifact ready about an hour after the start instead of about an hour and three quarters.

What it does not have: the `single` mode of `build-exp.yml` (one job renders every language). `build-exp.yml` keeps it.

Two scripts were added for it and change nothing that existed: `prebuild:compile` in `package.json` and `build:lang:pages` / `build:lang:search` in `site/package.json`. `scripts/build-fast.test.ts` fails if they drift from `prebuild` and `build:lang`, if the gate loses a need, or if a job or artifact name the deploys look for changes.

## 6. Trying it, and what must happen before it can replace the build in use

1. The founder starts **Build islam.museum by language (fast)** from the Actions tab on `main`. No agent starts it.
2. Compare with a `build-exp.yml` run of the same commit: the page count in `site-pages`, the file counts in the job summaries, and the times. Read the "runner resources" lines around Pagefind in a language job: they show whether swap was used and how large Pagefind grew.
3. **A fast-build run is deployed only by the fast deploys** (added 6 December 2026, at the founder's request): **Deploy all parts to UAT (fast)** (`deploy-fast-uat-all-parts.yml`) and **Deploy all parts to production (fast)** (`deploy-fast-all-parts.yml`), each with the run id of the fast build. They are the same chain as the experimental deploys (shared parts first, then the seven languages, the hourly spacing and IndexNow on production) and call the same two reusable files with `builder: fast`, which makes them accept runs of `build-fast.yml` and nothing else. The experimental and the older deploys still refuse a fast-build run, and the fast deploys refuse theirs. Production takes builds of `main` only. Like the build, the fast deploys have not run yet; UAT first.
4. Things to watch in the first run, because they could not be tested without running it: that fetching the history of one commit works on GitHub (the step falls back to all branches if not, and fails loudly if history is still missing); the real split of test time across the four parts (computed in advance as roughly 20, 5, 25 and 12 minutes of the known heavy files, plus the rest); that `/mnt` has room for the swap file.

## 7. Recommended next, not done here

Each of these changes code that the build in use also runs, or needs a decision, so none was made.

| # | Recommendation | Expected gain | Note |
|---|---|---|---|
| 1 | Make `export-api.ts` write in parallel (a pool of workers or asynchronous writes) | Most of 34 minutes | After change 1 above it is off the critical path, so this saves runner time more than waiting time |
| 2 | Run `check:site` and `check:static` over several cores, or per language with one cross-language pass | Most of 27 minutes on the critical path | The largest remaining serial step after the render |
| 3 | Find why joining the sitemaps takes 11 minutes for about 730,000 addresses | Up to 10 minutes on the critical path | |
| 4 | Load the graph once for the tests that only read it (one shared process for those files, or a compiled cache they all read), and stop validating the whole repository in four test files | The tests' 1,994 s of loading | Needs care: files sharing a process share module state |
| 5 | Upgrade Astro to a version with parallel prerendering and try 2 or 3 workers | The render (39.6 minutes in `es`) is the longest step of all | A major-version upgrade (5 → 7); memory per worker must be measured on a 16 GB runner |
| 6 | Reduce Pagefind's peak: follow pagefind #1420, or build two indexes per language and merge them in the browser | Removes the cause that swap only cushions | The second changes the search page |
| 7 | In `validate.yml`, validate once per pull request | About 9 minutes of runner time per pull request | |
| 8 | Stop the one-job `build.yml` from starting on every push to `main` if nobody reads its result | Runners free for the founder's build | Founder's decision: `site-checks.yml` (links) reads its artifact |
| 9 | Decide whether `sitemap` and `check (whole site)` should say "skipped" rather than "success" when a language is missing | A clearer run page | Changes what the shared deploy accepts |
| 10 | Correct the comment in `build-exp.yml` about `NODE_OPTIONS` on the prebuild step | Accuracy | Not touched: the founder asked that the existing workflow stay as it is |

## 8. How this was established

- Times: GitHub's jobs API for runs 47598406207 and 47639475640, and the logs of their `test`, `prebuild`, `build (es)`, `build (tr)`, `build (ur)` and `build (en)` jobs.
- What each job needs: read from `build-exp.yml`, `package.json`, `site/package.json`, `scripts/git-dates.ts`, `scripts/build-graph.ts` (`repoStats`), `scripts/export-api.ts`, `scripts/derive.ts`, `site/src/pages/feed.xml.ts`, `deploy-lang-env.yml`, `deploy-shared-env.yml`.
- Checked on the day: `scripts/build-fast.test.ts` and the three tests that read the workflow folder pass; `actionlint` reports nothing on the new files beyond the `queue` key (which `build-exp.yml` uses too) and two style notes.
- Not checked: the workflow itself, which has not run; the full `npm test` and `npm run validate` were left to the Validate workflow of the pull request.

## Lost runners again, and a guard (17 December 2026)

Of 224 language jobs in the last 30 finished `build-fast.yml` runs, 7 ended with a lost runner, in the 12 GB swap
setup above. In run 50107924882 the `es` job's log stops while pages were still being written, with the loss at about
the time Pagefind would have started; the log's tail was not uploaded, so that is inferred. Healthy jobs fall to about
1.8 GB of free memory at Pagefind and use 2 to 3 GB of swap. Swap gives room, but nothing kept the runner's own agent
alive while the machine paged.

`scripts/ci/guarded.sh` now wraps the Pagefind step: its memory is throttled (`memory.high`) from 3 GB below the
machine's total, and the runner's processes are protected from the out-of-memory killer. Tried on an `ubuntu-latest`
runner (the group, the limit, the environment and the exit code). **Not yet tried on a real language build:** whether
it stops the losses, and how much slower Pagefind is under the limit, will show in the next runs. Look for the line
`guarded:` in a language job.

## The one-job build repaired (26 December 2026)

`build.yml` last succeeded on 9 December. The seven runs that failed between 23 and 26 December all lost their runner;
their unit tests passed. The three logs that are whole end one to two minutes after "Building search indexes" (once in
Arabic, twice in Urdu); the other four end earlier in the text, about an hour or more before GitHub noticed the loss, so
what they were doing at the end is not known. The founder chose to repair this build rather than retire it (recommendation
8 above), so it still starts on every push to `main`, and `site-checks.yml` (every internal link) still follows it.

| Change | Why |
|---|---|
| 12 GB of swap, and `guarded.sh` around Pagefind, one language at a time | The same protection as `build-fast.yml` |
| `validate` and `api` are jobs of their own, beside the build | They took about 50 minutes in front of it. The last good run needed 343 of the 360 minutes a job may take |
| The API is added to `dist/` before the checks of the whole site | No page reads it while it is rendered. A file that a page route wrote (`dist/api/v1/meta/`) is kept |

`scripts/build-full.test.ts` holds that the jobs together still run every step of `npm run build` and its prebuild.
