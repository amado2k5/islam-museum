# School: Cloudflare and GitHub runbook for the founder

What the school's deploy workflows use, and the little that is left for the founder to do; how to check that the host keeps no logs; how a first release and a rollback go; and what Cloudflare may still hold about a visitor. Written on 16 December 2026.

**Status (16 December 2026).** No Worker or domain of the school exists yet: the first `release` run of each deploy workflow creates them. Nothing else has to be created. By the founder's instruction of 16 December 2026 the school's deploys use the GitHub Environments, variables and secrets that the open-learning programme's deploy already uses, and the museum's bucket of each environment (`decisions.md` D14). No release of the school has been published. No agent or session starts a deploy: that is the founder's step (AGENTS.md, "no agent deploys anything, anywhere").

**How far to trust it.** The names below are exact: the workflows and the tools refuse any others. The places in the Cloudflare and GitHub dashboards are described by what they do, not by menu path, because the dashboards were not opened while this was written and their labels change. Every statement about how Cloudflare behaves is marked where it was not verified.

Values of secrets are never written in the repository, in an issue, in a chat or in this file. Only their names appear here.

## 1. The names

| | UAT | Production |
|---|---|---|
| Host | `uat-school.islam.museum` | `school.islam.museum` |
| R2 bucket (the museum's, shared) | `islam-museum-uat` | `islam-museum-search` |
| Worker | `islam-museum-school-uat` | `islam-museum-school` |
| GitHub Environment (existing, shared) | `uat` | `production` |
| Folder in the bucket | `school/` | `school/` |

They are fixed in `workers/school/tools/environment.mjs` and `workers/school/wrangler.production.toml`. To use other names, change those two files together (a test holds them in step).

Nothing is created by hand. The buckets, the Environments, their variables and their secrets exist already. The Workers and the domains are created by the first `release` run of each deploy workflow.

## 2. The buckets: the museum's, one folder each

The school has no bucket of its own. It publishes into the bucket that each Environment's `R2_BUCKET` variable names, the same variable the open-learning programme's deploy reads: `islam-museum-uat` for UAT and `islam-museum-search` for production. In each it uses one folder, `school/`, and nothing else.

- **What keeps the school inside its folder.** The R2 keys can write anywhere in the bucket, so the limit is in the school's own code: the publisher refuses any object name that is not plainly inside `school/`, never deletes, and never writes over a release (`workers/school/publish.mjs`; `publish.test.mjs` checks every address it sends). The Worker reads only under `school/`.
- **What keeps the museum's tools out of it.** The museum's clean-up tool treats `school/` as another publisher's folder and leaves it alone, as it does `games/`, `dive/` and `university/` (`scripts/r2-cleanup.mjs`; `scripts/r2-cleanup.test.ts` fails if it would delete a school object). The inventory-based clean-up classes anything under `school/` as an unknown path, which it protects. A clean-up run also waits while a school deploy is running (`scripts/r2-wait.mjs`).
- **Old releases stay.** A rollback needs the release before the live one to be there. Nothing deletes old school releases today: the clean-up workflows have no `school` scope yet, so they accumulate until someone removes them by hand. Each preview release is about 5 MB.
- **No lifecycle rule that deletes or expires objects under `school/`** should be added to either bucket. Not verified: whether either bucket has a lifecycle rule today (the dashboard was not opened).

## 3. The Cloudflare API token: the existing one

The deploy step runs `wrangler deploy` with the repository's pinned wrangler, using the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` that the other deploys use. The first release of each environment asks the token to create a new Worker and to attach a Custom Domain in the `islam.museum` zone.

- Not verified: that the existing token may create a new Worker and a new Custom Domain. The open-learning programme's deploy asks the same of it; whether that has succeeded was not checked. If the first release stops at the wrangler step with a permission error, the release is already in the bucket and nothing is live; widen the token and run `release` again with the same `build_run_id`.
- The account id is also used to form the R2 endpoint the publisher writes to.

## 4. GitHub: the existing Environments, variables and secrets

Nothing is created. The two deploy workflows read exactly what the open-learning programme's deploy reads.

| Kind | Name | UAT (`uat`) | Production (`production`) |
|---|---|---|---|
| Variable | `R2_BUCKET` | `islam-museum-uat` | `islam-museum-search` |
| Variable | `WRANGLER_ENV` | `uat` | **Not set.** Production deploys the top level of the Worker's configuration, and the workflow refuses a production run in which this variable has any value |
| Secret | `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | The Environment's own | The repository's |
| Secret | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | The repository's | The repository's |

Those values were read from the repository's settings on 16 December 2026 (variable values and secret names only; a secret's value cannot be read). The workflow itself refuses a production run started from any branch but `main`, and any run started by someone who is not the repository owner or an admin.

An Environment named `school-production` exists in the repository with no variables and no secrets. No workflow reads it any more; it can be deleted.

**Repository level** (not in an Environment):

| Kind | Name | What it is |
|---|---|---|
| Secret | `SCHOOL_INDEXNOW_KEY` | The school's IndexNow key (section 7). Optional, and the one name that is the school's own. Without it nothing is ever announced, and it is not looked at while the school is closed to search engines |
| Variable | `INDEXNOW` | Already exists for the museum's jobs. The value `off` switches off the school's announcement as well as the others' |

If the workflow reports "Environment uat has no variable R2_BUCKET" or "has no R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY", the name is missing in that Environment. If it reports that a UAT run "publishes to islam-museum-uat, not ...", the variable holds another bucket's name: the run stopped before anything was read or written.

## 5. Two Workers and two Custom Domains

Do not create them by hand. The first `release` run of "Deploy School to UAT" creates the Worker `islam-museum-school-uat`; the first `release` run of "Deploy School to production" creates `islam-museum-school`. Because each Custom Domain is declared in `workers/school/wrangler.production.toml`, the same deploy asks Cloudflare to create the DNS record and the certificate for the host.

What to know first:

- Today both names fall through the zone's wildcard record `*.islam.museum`, which points at GitHub Pages, and answer with GitHub's "Site not found" page (`decisions.md`, section 1). A Custom Domain gives the name a record of its own, which takes precedence over the wildcard. Not verified: that the deploy succeeds while the wildcard exists (it did for the open-learning programme's host, per `university/hosting/README.md`).
- The wildcard itself is a standing risk for every name without a record of its own (`decisions.md`, section 4, item 6). It is outside this runbook.
- A new certificate can take some minutes. The deploy's smoke test waits up to ten minutes for the host to answer.

After the first deploy of each Worker, look at its settings once and confirm:

| Setting | Must be |
|---|---|
| Domains | Only the one Custom Domain. No `workers.dev` address and no preview addresses (the configuration sets `workers_dev = false` and `preview_urls = false`) |
| Bindings | One R2 bucket, bound as `SCHOOL_BUCKET`, to this environment's bucket (the museum's; the Worker reads only under `school/`). Nothing else: no KV, D1, Durable Object, queue, analytics dataset, service or secret |
| Variables | `ROBOTS` = `noindex` for UAT, always; `allow` for production since 16 December 2026 (decision D25); `INDEXNOW_KEY` empty (UAT always; production until a key is set, section 7) |
| Logs | Off (section 6) |

Do not edit these in the dashboard. The next deploy overwrites them from the configuration file, and a dashboard change is a change nobody reviewed. To change one, change `workers/school/wrangler.production.toml` in a pull request.

**To undo.** Remove the Custom Domain from the Worker (Cloudflare removes the DNS record with it), then delete the Worker. The name falls back to the wildcard. The objects under `school/` stay in the bucket until deleted by hand.

## 6. Logging and observability: off, and how to check

The school tells its learners that it keeps nothing about them. The host's part of that:

- The Worker's code writes no log line, sets and reads no cookie, keeps no state and calls no other service. `workers/school/test/privacy.test.mjs` reads the source and fails if that changes.
- The configuration sets `[observability] enabled = false` for both environments, `logpush = false`, and binds no tail consumer. `workers/school/tools/environment.mjs` stops a deploy whose configuration switches observability on.

What only the founder can check, in the Cloudflare dashboard, after the first deploy and again after any change to the account:

1. **Workers Logs** for each of the two Workers: disabled. No stored invocation logs, no traces.
2. **Logpush**: no job in the account that exports Workers trace events, and no job on the `islam.museum` zone that exports HTTP requests. A zone-level job would include requests to the school's hosts whatever the Worker does.
3. **Tail Workers**: none attached to either Worker.
4. **Web Analytics** (the browser beacon): not enabled for `school.islam.museum` or `uat-school.islam.museum`, and automatic injection off. If it were injected, the page's content security policy (`script-src 'self'`, `connect-src 'self'`) would block it, but it should not be there to block.
5. **Anything that rewrites pages** on these two hosts: off. That includes email address obfuscation, Rocket Loader, Zaraz and similar features. Two reasons: the content security policy forbids injected scripts, and the offline pack checks the SHA-256 of every page before saving it, so a page changed on the way out would fail that check. Not verified: which of these features apply to a Worker's responses at all.

A live tail (`wrangler tail`, or the dashboard's live view) shows requests to the person watching while they watch. It is not stored, but it does show each request's address and headers. Do not run it against production without a reason.

None of this can be checked from outside Cloudflare. The repository can prove what the Worker's code and configuration ask for; only the dashboard shows what the account does.

## 7. Search engines, AI crawlers and bots

**What the school's own code does.**

- UAT: always closed. Every response carries `X-Robots-Tag: noindex, nofollow`, and `/robots.txt` is the Worker's own `Disallow: /`, whatever was published.
- Production: closed in the same way while `ROBOTS = "noindex"`, which is how it was first deployed on 16 December 2026, and whenever a preview is live, whatever the setting says.
- Production, opened: the founder had `ROBOTS` changed to `"allow"` in `workers/school/wrangler.production.toml` on 16 December 2026, after the first released edition was live (decision D25). From the next production deploy of a release, the release's own `robots.txt` and `llms.txt` are served. The build writes them (`school/src/lib/discovery.mjs`): open to search engines and to the named AI crawlers, with a content signal that allows search, AI input and AI training, following the family's public policy. Changing that policy is a change to the build, reviewed like any other.

**What Cloudflare can do on top, for the whole zone.** These are zone settings, shared with the museum's hosts. Look at each and decide; none was inspected while writing this.

- A setting that blocks AI crawlers, or serves them a decoy, would contradict the release's `robots.txt` on production. A setting that manages `robots.txt` for the zone may add its own lines in front of the Worker's. Not verified: whether a managed `robots.txt` applies to a Worker's response.
- Bot protection that challenges automated visitors may challenge three visitors the school needs: search engine crawlers after opening; IndexNow's fetch of the key file; and the deploy workflow's own smoke test, which runs from a GitHub runner. If a smoke test fails with challenge pages (HTTP 403 or 503 with Cloudflare's own body), this is the first place to look.
- Caching: the Worker sets `Cache-Control` itself (`no-cache` for pages and discovery files, one year for files named by their hash). A zone cache rule that overrides it for these hosts would serve stale pages after a release or a rollback. None is needed.

**IndexNow key.** IndexNow accepts a list of changed addresses only from someone who can serve a key file on the host.

1. Generate a key: 8 to 128 characters, letters, digits and dashes (32 hexadecimal characters is usual). It is the school's own; do not reuse another host's.
2. Store it as the repository secret `SCHOOL_INDEXNOW_KEY`. The key is public by design (the host serves it), and is kept as a secret only so that it lives in one place.
3. The next production `release` passes it to the Worker, which then answers `https://school.islam.museum/<key>.txt` with the key as plain text. The file is never committed (the repository ignores `*.txt`) and never served on UAT.
4. Open that address in a browser once and confirm it shows the key and nothing else. Without a key the address is an ordinary 404.

The announcement itself runs only after a production release of an approved edition while `ROBOTS` is `allow` (`release-boundary.md`, section 6). It reports what IndexNow received. It does not and cannot say that anything was indexed.

**Google Search Console and Bing Webmaster Tools.** Only once production is open; never for UAT.

- Verify by DNS. If `islam.museum` is already verified as a domain property, `school.islam.museum` is covered by it. Verification by an uploaded file or a meta tag would need a change to the school's build (the packer refuses a page without a canonical address on the school's host), so DNS is the method that needs nothing from the repository.
- Submit `https://school.islam.museum/sitemap.xml`. It exists only in a release; a preview has no sitemap.
- Google does not take part in IndexNow; Bing does. Bing's tools show what IndexNow received.
- Not verified: the current verification options of either service.

## 8. What Cloudflare may still retain

**Not verified. The founder must confirm this against Cloudflare's current terms, privacy policy and data processing addendum before the school's privacy page is treated as final** (`decisions.md`, section 4, item 5).

What can be said from how any such network works, not from Cloudflare's documents:

- Every request passes through Cloudflare before the Worker sees it. Cloudflare necessarily handles the visitor's IP address, the address asked for, the browser's headers and the time, in order to answer.
- Switching off Workers Logs, Logpush and analytics beacons stops the *school's account* from storing request logs. It does not stop Cloudflare from keeping its own operational and security records for as long as its terms say.
- The dashboard shows aggregate numbers whether or not logging is on: requests, errors and CPU time for each Worker, operations on each bucket, and for the zone traffic totals, including by country. Security events (a blocked or challenged request) are listed with the client's IP address for a period.
- A static site therefore cannot by itself promise "no information about a visitor is held by anyone". It can promise, and the tests hold it to, that the school's own code keeps nothing: no cookie, no account, no log line, no analytics, no call to any other service, and nothing in the browser unless the learner asks.

What to read and decide: how long Cloudflare keeps request metadata and security events on the account's plan; whether the data processing addendum is in place for the account; where the data is processed; and whether the privacy page's wording matches the answers. GitHub holds the logs of the founder's own deploy runs; those are about the deploy, not about any visitor.

## 9. First release: checklist

Before starting: the school's workflows are on `main`, and "Build School" has built the commit that carries the names of section 1 (a build made before 16 December 2026's change names the old buckets, and the deploy refuses it).

UAT:

1. "Build School" has a successful run on `main`. Note its run id from the run's summary. A push to `main` that changes the school builds a preview by itself.
2. "Deploy School to UAT", `action: check`, that `build_run_id`, `allow_preview` ticked for a preview. It reads the bucket with the Environment's keys and writes nothing. Read its summary: the build, the environment, what a release would upload.
3. The same with `action: release`. This is the first real run of the publisher against R2 and of wrangler against the account, so read the whole log. It creates the Worker, the DNS record and the certificate.
4. The smoke test passes. Then look yourself at `https://uat-school.islam.museum/`: it redirects to `/en/`; the pages carry the draft band; `/robots.txt` says `Disallow: /`; the response headers include `x-robots-tag: noindex, nofollow` and the content security policy; an invented address shows the school's own 404 page.
5. Check the Worker's settings (section 5) and that logging is off (section 6).
6. Try `action: rollback` once a second release exists, so the first rollback is not made under pressure.

Production, only after UAT looks right:

7. "Deploy School to production", `action: check`, the same `build_run_id`.
8. The same with `action: release`. Until the Worker and its certificate are up, the name still shows GitHub's "Site not found" page.
9. Repeat steps 4 and 5 for `https://school.islam.museum/`. With a preview, or while `ROBOTS` is `noindex`, production is as closed to search engines as UAT, and the IndexNow job is skipped.
10. Do not switch on the museum's links to the school until this has passed (`decisions.md` D18).

Opening production to search engines was a separate decision, taken by the founder on 16 December 2026 (decision D25): a `release` build, `ROBOTS = "allow"` in a pull request, then a production deploy. Still his to do if he wants them: a key for IndexNow (section 7) and registration with the search engines. Without a key nothing is announced; search engines find the pages by crawling.

## 10. Rollback: checklist

1. Start the same deploy workflow with `action: rollback`. No build id is needed. Tick `allow_preview` if the release before is a preview. In production, tick `urgent` if another release or rollback started within the hour.
2. It moves the pointer to the release before the live one and changes nothing else. Within about thirty seconds every copy of the Worker serves it. The smoke test waits for that.
3. Look at the host. The run's summary names the release that is now live.
4. A second rollback goes forward again. To go further back, release the older build again by its run id (`release-boundary.md`, section 7).
5. If the Worker itself is at fault rather than a release, a rollback does not help: the pointer moved, the Worker did not. Release a build of an earlier commit, which redeploys the Worker of that commit, or use Cloudflare's own rollback of the Worker's version.
6. No rollback tells IndexNow anything.
