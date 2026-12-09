# Proposal: DIVE, an underwater world of the museum's knowledge graph

Status: **the build was ordered by the founder in chat on 8 December 2026** (the hand-off and the directives quoted in `docs/gaming/dive/README.md`, section 1); under `docs/ai-change-gates.md` that instruction is the approval for the work in section 2. **The items of section 4 are not approved and wait for him.** Nothing is merged, released or deployed, and nothing is configured in Cloudflare. Written 8 December 2026 by Claude Code (claude-fable-5-2); revised the same day after the founder's further instructions (section 2a).

## 1. What DIVE is

A browser-native world in which the records of the museum's graph stand in a sea that a visitor swims through, to be served at `dive.islam.museum`. It is an immersive experience and not one of the games (founder, 8 December 2026): its code lives in the gaming workspace (`gaming/games/dive/`) and shares two of its packages, and it is built, tested, released and hosted apart from both the website and the games. It is static: the world is compiled from the graph at build time, nothing calls a model or a server per visitor, and every card links to the record's own page in the museum.

## 2. Scope of the work the founder ordered

| Paths | Intent |
|---|---|
| `gaming/games/dive/**` | The game: the compiler from the graph, the sea and its optics, the reef, the court and its astrolabe, marine life, the cards, sound, strings in seven languages, tests, the capture tools |
| `gaming/art/dive/**` | The scripts, sources and manifest of the media pack (licence-verified CC0 photographs and scans). The media itself is never in git |
| `gaming/package.json` | The `dive:compile` script and DIVE's strings in the `strings` check |
| `docs/gaming/dive/**`, `docs/gaming/evidence/dive/**`, `docs/delegation/dive-proposal.md` | The continuity record, the evidence and this proposal |

Not touched: `data/`, `content/`, `schema/`, the validator, the games' registry and release, the no-go files of `docs/ai-change-gates.md`.

The work is on the branch `gaming/dive-claude-fable-5-2`. Its pull request to `main` was opened on 8 December 2026 at the founder's word and is not merged: https://github.com/amado2k5/islam-museum/pull/10028. The merge is his (section 4).

## 2a. Added by the founder's instructions of 8 December 2026

In chat, in his words: "pleas create a separate build and deployment workflow for the dive and did you configure it in cloudflare as dive.islam.museum, also did you make the changes to add it on the landing page"; "i dont want dive to be added as a game, it is an immersive experience, and it does not need to be added under games browser or under play or under games"; a concept picture of the banner for the landing page; "think of highlights and a small animation when the user hovers over the banner"; "show some konooz in the distance on the ocean floor in the banner with colorful reflective jeewllery" "and beside them books in gold cover". Under `docs/ai-change-gates.md` these are the approval for the following, and for nothing wider:

| Paths | Intent |
|---|---|
| `.github/workflows/dive-build.yml`, `dive-deploy-env.yml`, `dive-deploy-uat.yml`, `dive-deploy.yml`, `dive-media.yml` | DIVE's own build, its deploys to UAT and production and its media upload. Written after the games' workflows and sharing none of them. Only the founder starts a deploy or an upload |
| `workers/dive/**` | DIVE's host Worker (`islam-museum-dive`, `islam-museum-dive-uat`), its configuration naming `dive.islam.museum` and `uat-dive.islam.museum`, its publisher and their tests. **Written, never deployed** |
| `gaming/games/dive/tools/{build.ts,check-release.mjs,local-host.ts,release-smoke.ts}`, four scripts in `gaming/package.json` | The release build and its checks on the local host |
| `gaming/games/dive/src/view/court/hoard.ts` and its place in `main.ts` | The treasure and the gilt books he asked for, built into DIVE so that the banner's picture is a photograph of the place and not a painting |
| `site/src/components/DiveFront.astro`, `dive-front.css`, an import, a switch and one line in `Landing.astro`, a `dive:` block in the seven `i18n/*.yaml` | The banner on the landing page, in seven languages, **switched off** until DIVE's host is live. It is in no layout: when it is on, only the seven landing pages change |
| `site/public/_headers` (one host added to `img-src`), `workers/site/wrangler.production.toml` (one pair added to the UAT host swap) | So that the banner's picture loads from DIVE's host, and the UAT museum points at the UAT copy of DIVE |
| `.github/workflows/games-build.yml` (DIVE's two folders left out), `validate.yml` and `build.yml` (DIVE's Worker and workflows added to the ignored paths) | So that a change to DIVE alone starts DIVE's build and neither the games' nor the website's |
| `scripts/games-separation.test.ts`, `workers/games/test/separation.test.mjs`, `workers/site/test/route.test.mjs`, `workers/dive/test/separation.test.mjs`, `workers/dive/test/spacing.test.mjs` | The walls between the website, the games and DIVE, extended to DIVE. No existing assertion was removed or loosened; the games' build list is pinned to its new exact form |
| `gaming/packages/platform/src/host.ts` and its test | `uat-dive.islam.museum` belongs to the UAT museum, as `uat-games.islam.museum` does |
| `.claude/settings.json` | Three more denials: DIVE's publisher and DIVE's media workflow, beside the website's and the games'. A strengthening only |

Not done and not an agent's to do: any deploy, any upload, any change in Cloudflare. `docs/gaming/dive/release-and-deploy.md` has the founder's steps.

## 3. What DIVE holds itself to

- The museum's content rules as they apply to a world of objects: nothing is made an object of scripture, prophets, Companions or the Prophet's family, sanctuaries and mosques, rulings, sensitive records, war or living people (`gaming/games/dive/src/data/policy.ts`, tested). No figurative depiction of them; no mosque or shrine forms. The landmark of the first sector is a palace court.
- No invented inscription. The court's bands carry geometry only; the astrolabe has no writing cut on it. Each card says in plain words what is DIVE's own making.
- Truth in what it shows: a card is the museum's record (label, summary, sources, related records), a record marked draft says so, and the strings say they were drafted by an AI agent.
- Media: only assets whose licence is verified per asset, from two sources, Poly Haven and the Smithsonian's Open Access 3D collection, all CC0; evidence and checksums in `gaming/art/dive/sources.json` and `manifest.json`. Nothing was bought. No verification wall or request limit was bypassed: one specimen is still unbuilt for that reason.
- Evidence only from the running application, with the weaknesses written beside the pictures.

## 4. What waits for the founder

| # | Decision | Why it is his |
|---|---|---|
| 1 | Whether DIVE's pull request is `submission-impacting` | A new hostname and a banner on the landing page could bear on the filed DPGA and UNESCO texts; the label is his |
| 2 | The upload of the media pack through "Upload DIVE's media" (343 files, 168.2 MB, 343 bucket writes for each environment, once) | Every upload is his (hard block of 28 November 2026). The steps are in `docs/gaming/dive/release-and-deploy.md`. Without the pack a release shows the sea and the court and no reef |
| 3 | DIVE's first release to UAT and to production, and when it stops being a prototype (both hosts answer `Disallow: /` until he says otherwise) | Every deploy and the release status are his |
| 4 | `dive.islam.museum` and `uat-dive.islam.museum` in Cloudflare | They are created by his first deploy to each environment, from the Worker's configuration; nothing is created before |
| 5 | When the banner is switched on (`DIVE_IS_LIVE` in `site/src/components/Landing.astro`, off in this change) | It must follow DIVE's own production release, or the museum's front page offers a door to an address that does not answer. The website's deploy is his |
| 6 | His judgement of the pictures | The directive of 8 December 2026 says that silence is not approval |

## 5. Costs and risks

- Money: none spent. No paid service, no purchased asset.
- Hosting: one more Worker per environment and one folder, `dive/`, in each bucket. The pack adds 168.2 MB and 343 writes once per environment. A release adds about 1,345 writes and 53 MB each time (nearly all of it the compiled ocean; a release is never deleted), and production releases are spaced an hour apart. A first visit asks the host for about 230 files. The figures are of 8 December 2026 (`docs/gaming/dive/release-and-deploy.md`, section 5).
- Reversibility: DIVE is confined to its own folders, Worker and bucket folder; removing it removes nothing else. A release can be rolled back by moving a pointer. The banner is one component placed by one line of the landing page.
- Open weaknesses are listed, with the pictures, in `docs/gaming/dive/visual-comparison-2026-12-08.md`.
