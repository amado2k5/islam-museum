# School CI capacity

## How it runs now (19 December 2026)

The complete run no longer fits one job. Six runs in a row were cancelled at the 300-minute limit: in [run 50459828186](https://github.com/amado2k5/islam-museum/actions/runs/50459828186) each reflow width took 13 to 15 minutes, the desktop accessibility loop was still running after nearly five hours and the phone loop after more than four. So the loops over every page are now split, as the last section of this document asked, and no page, rule, state, viewport or project is dropped.

- The five loops over every page (accessibility in the desktop and phone projects; reflow at 320, 768 and 1440px) are tagged `@corpus`. The `check` job runs every other browser test (`SCHOOL_E2E_CORPUS=skip`), then the host tests.
- Eight `corpus` jobs run the tagged loops (`SCHOOL_E2E_CORPUS=only`). Shard `n` visits every eighth page starting at page `n` (`school/test/e2e/corpus.mjs`), with the same two workers, assertions and zero retries. `fail-fast` is off, so every shard reports.
- Each shard reports, per loop, how many pages it visited and a SHA-256 of their sorted paths, as a job output: the checks still keep no artifact.
- The `coverage` job fails unless `check` and all shards passed, then builds the preview again and runs `school/tools/corpus-coverage.mjs verify`: every shard and loop present once, each digest equal to that shard's slice of the page list, and the slices adding up to the whole list. A missing, repeated, short or extra report fails it. `school/test/corpus.stest.mjs` tests each of these refusals and keeps the matrix, the outputs and the shard count in step.

A local `npm run e2e` still runs everything, unsharded. To change the number of shards, change the matrix, the outputs and `SHARDS` in `school-ci.yml`. A shard job has 180 minutes; each loop logs its position every 100 pages, so a stopped run shows how far it got.

## The single-job budget (18 December 2026, superseded)

The complete School checks job has a 300-minute maximum runtime. This changes only the enclosing job budget; all existing commands, full-corpus page loops, assertions, both browser projects, two workers, zero retries, and subsequent host tests remain required. It does not enable a fixture, sample pages, change the browser channel, ignore failures or deploy anything.

### Evidence for the budget

Before this change, [School checks run 50207044971](https://github.com/amado2k5/islam-museum/actions/runs/50207044971) built 4,884 pages and started 134 tests on two workers. GitHub's annotation says the job exceeded its maximum execution time of 30 minutes. The full 320px reflow check took 15.0 minutes; the browser suite was cancelled and host tests did not run. The timeout predated the redesign.

The most recent earlier successful [School checks run 49893708961](https://github.com/amado2k5/islam-museum/actions/runs/49893708961) built only 338 pages. Its browser suite passed 125 tests with 9 intentional project-specific skips in 15.5 minutes; the complete job took 16 minutes 56 seconds. Its desktop and phone full-corpus accessibility checks took 13.7 and 12.8 minutes. That smaller corpus is not evidence that the current corpus fits 30 minutes.

A complete local run of the current 4,884-page corpus took approximately 2.6 hours, with 123 tests passing, 9 intentionally skipped and two completed accessibility assertions failing on inherited unnamed SVG drawings. The diagram-name repair is tested separately; increasing the time budget cannot turn those assertion failures into passes. The final complete suite must still run against the committed repair. The local run used the supported full Chromium channel because the local default headless-shell build stalled native animation frames on both baseline and candidate; Linux CI retains its existing default browser configuration and cannot be assumed to have that local issue.

A 240-minute budget gives 84 minutes above that observed 156-minute local duration. It is a plausible lower bound but has limited evidence on the standard Linux runner: the observed Linux 320px reflow phase alone was about 2.5 times the local phase. A simple extrapolation of the earlier per-page Linux accessibility timings to the current page count is already about 185–198 minutes for each long test, before other work on the critical path. Those estimates are not completion measurements or guarantees. The 300-minute limit gives more room for the demonstrated full-corpus workload while remaining bounded.

GitHub-hosted jobs have a documented [six-hour execution limit](https://docs.github.com/en/actions/reference/limits). The [workflow timeout setting](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idtimeout-minutes) cannot extend a job past that runner limit. The selected five-hour budget stays below it.

### Acceptance and future growth

A local test result and a capacity adjustment do not constitute a CI pass. The exact PR workflow must finish every existing check and host-test step successfully. Preserve any timeout, assertion failure, cancelled run or skipped-by-failure step as such; do not relabel it. No retries or continue-on-error were added.

If the complete corpus cannot finish within this measured-capacity budget, do not drop pages or rules. Partition the full page loops deterministically and require an aggregation check proving complete page/state/viewport coverage with no missing, duplicate, failed or incomplete shards. Playwright test-level sharding alone cannot split the existing monolithic full-corpus accessibility tests. Such an implementation needs its own equivalence and failure-propagation proof before changing the current contract.
