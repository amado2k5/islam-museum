# Proposal: DIVE, an underwater world of the museum's knowledge graph

Status: **the build was ordered by the founder in chat on 8 December 2026** (the hand-off and the directives quoted in `docs/gaming/dive/README.md`, section 1); under `docs/ai-change-gates.md` that instruction is the approval for the work in section 2. **The items of section 4 are not approved and wait for him.** Nothing is merged, registered, released or deployed. Written 8 December 2026 by Claude Code (claude-fable-5-2).

## 1. What DIVE is

A browser-native world in which the records of the museum's graph stand in a sea that a visitor swims through, to be served at `games.islam.museum/dive/` and `dive.islam.museum`. It is one of the games (`gaming/**`), built, tested and released apart from the website (founder rule, 25 November 2026). It is static: the world is compiled from the graph at build time, nothing calls a model or a server per visitor, and every card links to the record's own page in the museum.

## 2. Scope of the work the founder ordered

| Paths | Intent |
|---|---|
| `gaming/games/dive/**` | The game: the compiler from the graph, the sea and its optics, the reef, the court and its astrolabe, marine life, the cards, sound, strings in seven languages, tests, the capture tools |
| `gaming/art/dive/**` | The scripts, sources and manifest of the media pack (licence-verified CC0 photographs and scans). The media itself is never in git |
| `gaming/package.json` | The `dive:compile` script and DIVE's strings in the `strings` check |
| `docs/gaming/dive/**`, `docs/gaming/evidence/dive/**`, `docs/delegation/dive-proposal.md` | The continuity record, the evidence and this proposal |

Not touched: `site/`, `data/`, `content/`, `schema/`, root `i18n/`, any workflow, any Worker, the validator, the no-go files of `docs/ai-change-gates.md`.

Every commit so far is a work-in-progress checkpoint on the branch `gaming/dive-claude-fable-5-2`; no pull request is open.

## 3. What DIVE holds itself to

- The museum's content rules as they apply to a world of objects: nothing is made an object of scripture, prophets, Companions or the Prophet's family, sanctuaries and mosques, rulings, sensitive records, war or living people (`gaming/games/dive/src/data/policy.ts`, tested). No figurative depiction of them; no mosque or shrine forms. The landmark of the first sector is a palace court.
- No invented inscription. The court's bands carry geometry only; the astrolabe has no writing cut on it. Each card says in plain words what is DIVE's own making.
- Truth in what it shows: a card is the museum's record (label, summary, sources, related records), a record marked draft says so, and the strings say they were drafted by an AI agent.
- Media: only assets whose licence is verified per asset, from two sources, Poly Haven and the Smithsonian's Open Access 3D collection, all CC0; evidence and checksums in `gaming/art/dive/sources.json` and `manifest.json`. Nothing was bought. No verification wall or request limit was bypassed: one specimen is still unbuilt for that reason.
- Evidence only from the running application, with the weaknesses written beside the pictures.

## 4. What waits for the founder

| # | Decision | Why it is his |
|---|---|---|
| 1 | Whether DIVE's pull request is `submission-impacting` | A new game, a new hostname and (last) a box on the landing page could bear on the filed DPGA and UNESCO texts; the label is his |
| 2 | A third media kind, `dive`, in `games-media.yml` and its publisher, then the upload of the pack (341 files, 168.0 MB, 341 bucket writes for each environment, once) | A new media kind and every upload are his (hard block of 28 November 2026). The exact steps are in `gaming/art/dive/README.md`. Without the pack a release shows the sea and the court and no reef |
| 3 | Registration of DIVE in the games' build with status `prototype`, and its first release | Release status is his |
| 4 | The `dive.islam.museum` route and DNS | Cloudflare is his |
| 5 | The full-width "Dive into Islam" box on the landing page above the ten doors | It changes a file baked into every landing page; it is done last and only on his word |
| 6 | His judgement of the pictures | The directive of 8 December 2026 says that silence is not approval |

## 5. Costs and risks

- Money: none spent. No paid service, no purchased asset.
- Hosting: the pack adds 168.0 MB to each environment's bucket under `games/media/dive/` and 341 writes once per environment; a release of the game adds code only.
- Reversibility: the game is confined to its own folders and is not registered; removing it removes nothing else. An uploaded pack can be left unused.
- Open weaknesses are listed, with the pictures, in `docs/gaming/dive/visual-comparison-2026-12-08.md`.
