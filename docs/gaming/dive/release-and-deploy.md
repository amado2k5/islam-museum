# DIVE: build, release and deploy

DIVE has a build, a deployment and a host of its own (founder's instruction, 8 December 2026). It is an immersive experience, not one of the games: it is not in the games' registry, the games' release holds no page of it, and it is served at `dive.islam.museum`, never under `games.islam.museum`.

**Nothing in this file has been run against Cloudflare.** On 8 December 2026 no Worker, DNS record, certificate or object of DIVE exists there. Every deploy and every media upload is the founder's alone, started by hand from the Actions tab of the GitHub website (`AGENTS.md`, the hard block of 28 November 2026). What an agent may do, and has done, is write the files and prove them on the local host.

## 1. What exists

| Piece | Where | What it is |
|---|---|---|
| The release build | `gaming/games/dive/tools/build.ts` (`npm --prefix gaming run dive:build`) | the page, its script and style, and the compiled ocean, in `gaming/dist/dive/`, with `release.json` (every file with its size and SHA-256). No media |
| The release check | `gaming/games/dive/tools/check-release.mjs` | every file against the manifest; the ocean compiled from the same commit as the code; no media in the release |
| The host | `workers/dive/` (`src/route.js`, `src/index.js`, `wrangler.production.toml`) | one Worker, `islam-museum-dive` (UAT: `islam-museum-dive-uat`), that answers from `dive/` in the environment's bucket and from nowhere else |
| The publisher | `workers/dive/publish.mjs` | `status`, `release`, `rollback`, `media`; it cannot delete, and refuses any key outside `dive/` |
| The local host | `gaming/games/dive/tools/local-host.ts` (`dive:serve`, port 4350) | the Worker's own code over a folder laid out like the bucket |
| The browser check | `gaming/games/dive/tools/release-smoke.ts` (`dive:smoke`) | opens the release in Chrome behind the host's code and its content security policy |
| The workflows | `.github/workflows/dive-build.yml`, `dive-deploy-env.yml`, `dive-deploy-uat.yml`, `dive-deploy.yml`, `dive-media.yml` | section 3 |
| The tests | `workers/dive/test/*.test.mjs` (49 on 8 December 2026) | routes, headers, publisher, an end-to-end publish against a fake bucket, the separation from the website and the games, the hourly spacing |

In the bucket (production `islam-museum-search`, UAT `islam-museum-uat`), everything of DIVE is under one folder:

```text
dive/channel.json            the pointer: which release is live, and the one before it
dive/r/<release>/…           a release, never overwritten and never deleted (id: YYYYMMDD-<11 characters of the commit>)
dive/media/…                 the media pack and the banner's picture, uploaded on their own
```

The host serves `/` (the page), `/assets/…` (named by content, cached for a year), `/data/…` (the ocean), `/media/…` (from `dive/media/`), `/_channel` (which release is live) and `/robots.txt`. Both environments answer `Disallow: /` and mark every response `noindex`: DIVE is a prototype, and offering it to a search engine is the founder's decision (`ROBOTS` in `wrangler.production.toml`).

## 2. On this machine (an agent may run all of this)

All from `gaming/`:

```bash
npm run dive:compile
```

```bash
npm run dive:build
```

```bash
npm run dive:check
```

```bash
npx tsx --tsconfig tsconfig.json games/dive/tools/local-host.ts dist/dive --check
```

```bash
npm run dive:smoke
```

`dive:check` is strict: it fails on a tree with uncommitted changes (`--allow-dirty` is for a look before committing, never for a release). `local-host.ts --check --no-media` asks the host as it is before the media pack is there. `npm run dive:serve` leaves the host running at `http://127.0.0.1:4350/`.

Measured here on 8 December 2026, from commit `8edd8e2ba95` with the tree not yet committed: 1,344 files, 52.75 MB (the page's script 1.19 MB; the ocean 1,340 files, 51.56 MB). In Chrome behind the host's code a first visit made 230 requests: 2 of the page's own files, 4 of the ocean, 223 of the media pack; no error in the console, nothing refused by the content security policy, nothing asked of another origin.

## 3. The workflows

| Workflow | Starts | Does |
|---|---|---|
| **Build DIVE** (`dive-build.yml`) | on a pull request or a push to `main` that touches DIVE's own files, or by hand | type-check, DIVE's unit tests, its strings, the Worker's tests, compile the ocean, build, check, ask the host's code for the release on the runner. On `main` it keeps the release as the artifact `dive-release` for ninety days. Publishes nothing, needs no secret |
| **Deploy DIVE to UAT** (`dive-deploy-uat.yml`) | by the founder | `check`, `release` or `rollback` against `uat-dive.islam.museum` |
| **Deploy DIVE to production** (`dive-deploy.yml`) | by the founder | the same against `dive.islam.museum`, at most once an hour (`urgent` is the founder's) |
| **Upload DIVE's media** (`dive-media.yml`) | by the founder | carries the media pack from a draft release into `dive/media/` |
| `dive-deploy-env.yml` | only by the two deploys | the shared procedure |

"Build DIVE" starts by itself only for DIVE's own files. The ocean is compiled from the museum's records at the commit being built, so **to take in new records, start "Build DIVE" by hand on `main`**; a change to the records alone does not start it.

A deploy never builds. It takes the artifact of a "Build DIVE" run of `main`, checks out that same commit for the Worker and the publisher, verifies every file, runs the Worker's tests, deploys the Worker, uploads the release under `dive/r/<id>/`, reads the whole release back and verifies it again, and only then moves the pointer. Only the repository's owner or an admin can start it. A UAT run that names the production bucket or `dive.islam.museum` is refused.

## 4. The founder's steps, in order

Nothing below has been done.

1. **Merge DIVE's pull request**, so that "Build DIVE" runs on `main` and leaves a `dive-release` artifact. (Or start "Build DIVE" by hand on `main`.)
2. **Deploy DIVE to UAT**, action `check`. It writes nothing and says what a release would upload.
3. **Deploy DIVE to UAT**, action `release`. This first run creates the Worker `islam-museum-dive-uat` and, because the Custom Domain is declared in `workers/dive/wrangler.production.toml`, the DNS record and certificate for `uat-dive.islam.museum`. A new certificate can take a few minutes.
4. **Put the media pack where the upload can find it** (once, on the machine that holds it, from `gaming/`):

   ```bash
   python3 -I art/dive/manifest.py --check
   ```

   ```bash
   python3 -I art/dive/stage.py ../../dive-media-staged
   ```

   ```bash
   gh release create dive-media --draft --title "DIVE media (transport only)" --notes "Not a release of anything." ../../dive-media-staged/*
   ```

   The staging folder must be empty and outside the repository. A draft release is not public. This is an upload to GitHub of 343 files, 168.2 MB (on 8 December 2026), so it is the founder's step too.
5. **Upload DIVE's media**, environment `uat`, action `check`, then `upload`.
6. **Look at `https://uat-dive.islam.museum`.** Without step 5 it shows the sea, its light and the court on bare sand and no reef at all.
7. **Deploy DIVE to production**, action `check`, then `release`, with the `build_run_id` shown in the UAT run's summary, so that the identical release goes out. The first run creates `islam-museum-dive` and the DNS record and certificate for `dive.islam.museum`.
8. **Upload DIVE's media**, environment `production`, `check`, then `upload`.
9. **Only then switch the banner on and deploy the museum's website.** The banner's switch is `const DIVE_IS_LIVE` in `site/src/components/Landing.astro`. Turning it to `true` is a one-line pull request that any session can make on the founder's word; the website's next build and deploy then carry it, to UAT first and to production after (section 6). **Done on 9 December 2026**, on the founder's word in chat that the banner is to show with the website's next build and production deploy. What was true of DIVE's host that day is in section 6.

To go back: either deploy workflow with action `rollback` moves the pointer to the release before. Nothing is uploaded or removed.

## 5. What a run costs in the bucket

Counted from the release and the pack of 8 December 2026; they will grow with the world.

| Run | Writes (Class A) | Reads (Class B) | Stored |
|---|---|---|---|
| A release, per environment | about 1,345 (one per file, and the pointer) | about 1,345 (the read-back) and a few | 53 MB more each time: a release is never deleted |
| A release already in the bucket (the same build again) | 0 or 1 (the pointer) | the read-back | nothing |
| A rollback | 1 | 2 | nothing |
| A check | 0 | a few | nothing |
| The media pack, per environment, once | 343 | 686 | 168 MB |
| The media pack again, unchanged | 0 | 343 | nothing |

Nearly all of a release is the ocean: 1,340 small files that change whenever the museum's records do. If releases become frequent, the ocean should be packed into fewer files or uploaded only where it differs from the release before; neither is built.

A first visit asks the host for about 230 files, 223 of them media; the Worker reads each media file's entry and then the file (two reads). After that a browser keeps the media for a day and the page's own files for a year.

## 6. The museum's side: the banner on the landing page

A "Dive in" banner is written for the landing page, in seven languages, to stand between the Grand Tour and the doors (`site/src/components/DiveFront.astro`, placed by `Landing.astro` when its switch is on). It links to `https://dive.islam.museum/?lang=<the page's language>` and takes its picture from `https://dive.islam.museum/media/front/banner-1600.webp` (and `banner-2560.webp`), which are part of the media pack: pictures are not kept on Pages. Three things in the website go with it:

- `site/public/_headers`: `img-src` allows `https://dive.islam.museum`;
- `workers/site/wrangler.production.toml`: the UAT museum rewrites `dive.islam.museum` to `uat-dive.islam.museum`, in the page and in its content security policy, as it does for the games;
- the banner is in the landing page alone, not in a layout, so when it is switched on only the seven landing pages change.

**Order matters, so the banner has a switch.** A website deployed with the banner before DIVE's host is live would offer a door to an address that does not answer, on the museum's front page, in seven languages. The website is deployed often and DIVE's first release takes several steps, so the banner ships switched off (`DIVE_IS_LIVE` in `Landing.astro`) and the seven landing pages are unchanged until it is turned on. If it is turned on before the media pack is up, the banner still works: behind the picture it has a sea drawn in the page itself, and that is what shows. The website's deploy is separate and the founder's (`deploy-uat.yml`, `deploy.yml`).

**The switch was turned on on 9 December 2026.** The founder had released DIVE to production, and asked in chat that the banner show with the website's next build and production deploy. Read that day from this machine: `https://dive.islam.museum/` answered (HTTP 200) with DIVE's page and its compiled ocean; the banner's two pictures (`/media/front/banner-1600.webp`, `banner-2560.webp`) and the two other media files asked for did not (HTTP 404). So on that day the media pack was not on the production host: the banner shows its drawn sea until the pictures are there, and DIVE itself opens as section 4, step 6 describes a host without the pack (the sea, its light and the court on bare sand, and no reef) until the founder's upload of step 8. The banner's own note tells a visitor that it is an early preview with unfinished parts and needs a desktop browser with WebGPU. The website is not deployed by this change; the banner is on the seven landing pages from the founder's next build and deploy of the website.

The banner's picture is a photograph of DIVE itself, taken by the capture tool and cut by `gaming/art/dive/front.py` (the command is in that file). When the place it shows changes, retake it, run `manifest.py`, and upload again with `replace` set to `front/banner-1600.webp,front/banner-2560.webp`.

## 7. What is not done or not proven

- No deploy, no upload, no Cloudflare change. The workflows have never run: they are written after the games' workflows, which do run, and every command in them that can be run on this machine has been.
- The museum's full site build was not run here when the banner was written (the worktree had no `site/node_modules`). The banner was looked at then by placing its own markup and style into the live landing page in a local browser. When the switch was turned on (9 December 2026) the seven landing pages were rendered from that branch by the website's development server, after `npm --prefix site ci`, the graph, the time browser's caches, `derive` and `daily`: each carries the banner between the Grand Tour and the doors, with its words in that page's language and its link to `https://dive.islam.museum/?lang=<that language>`, and the English page was looked at in a browser (the banner showed its drawn sea, its photograph not being on the host that day). `npm run validate` gave 0 errors and `npm test` passed. The full build of the site (`npm run build`) was still not run on this machine; the Validate workflow builds the site on the pull request.
- The runner has no graphics card for WebGPU, so "Build DIVE" does not open the page in a browser; `dive:smoke` does that on a developer's machine.
- Frame rates on a quiet machine on mains are still owed.
