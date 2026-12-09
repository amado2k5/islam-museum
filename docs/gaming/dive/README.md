# DIVE: continuity record

DIVE is a browser-native underwater world of the museum's knowledge graph: the records of the graph stand in a sea that a visitor swims through. It is an immersive experience with a host of its own, `dive.islam.museum` (UAT: `uat-dive.islam.museum`), and it is not one of the games: it is not in the games' registry, not on the games page and not under `games.islam.museum` (founder's instructions, 8 December 2026).

This file is where a new session starts. It says what exists, how to run it, what the founder asked for, what is done, what is owed and what only the founder may do. It is kept current by whoever works on DIVE; every figure in it carries its date.

**State on 9 December 2026:** a prototype, on `main` since that day. Its pull request (https://github.com/amado2k5/islam-museum/pull/10028), opened on 8 December 2026 at the founder's word, was merged from the founder's account on 9 December 2026 at 07:01 UTC, and "Build DIVE" was then started by hand on `main` for that commit and passed. It has a release build, a host Worker and five workflows of its own; the release path is proven on the local host only (`release-and-deploy.md`). When this was written no DIVE deploy and no media upload had run (GitHub's list of workflow runs, read on 9 December 2026 at about 08:10 UTC); what is set up in Cloudflare cannot be seen from this repository. The `submission-impacting` label is the founder's to give. Work on the review's findings goes on in the same branch, `gaming/dive-claude-fable-5-2`, in further pull requests.

## 1. What the founder asked for

1. The hand-off of 8 December 2026 (`dive-brief/04-code-session-directive.txt`, thirty sections; the folder is the founder's and is never committed): build DIVE, report a verified baseline, carry on without waiting, ask only for a real permission, security, money, deployment or technical blocker.
2. The diver: "diver character can be male adult, female adult, boy , girl, but all wearing modest full scooba gear and no body revealing clothes".
3. The first critique of the pictures: not acceptable as final quality; a dedicated object-detail and landmark-detail pass with before and after; "If something only looks acceptable from far away, it is not finished".
4. **The governing instruction: the "Fundamental environmental quality correction and AAA vertical slice directive"** (twenty-four sections, 8 December 2026). In his words: "You are currently rendering objects inside an underwater environment. I want you to create an underwater WORLD." and "I would rather have one magnificent coral reef and one breathtaking architectural landmark than twenty visually mediocre environments. Establish a production-quality vertical slice before expanding the world further." The slice must hold a convincing surface from below, sunlight in the water, real geology, a rich coral ecosystem, several species of marine life with true anatomy and behaviour, natural motion, photographic materials, underwater optics, one Islamic architectural landmark, one explorable historical artifact, real connections to the museum's records and spatial sound. Earlier pictures are "early blockout and diagnostic quality only"; silence about a picture is not approval. Professional, licence-verified assets are "a current requirement". Evidence comes only from the running application, at three distances, with before and after from matching viewpoints, and with independent review that names concrete deficiencies and gives no scores.
5. A banner on the museum's landing page that takes the visitor to DIVE, in seven languages (first asked as a full-width "Dive into Islam" box; on 8 December 2026 he sent the concept: a gold line "A new immersive experience", the title "Dive in.", a short lede and a button "Start your dive", dark at the reading side with the sea at the other, between the Grand Tour and the doors). Then: "think of highlights and a small animation when the user hovers over the banner", and "show some konooz in the distance on the ocean floor in the banner with colorful reflective jeewllery" "and beside them books in gold cover".
6. 8 December 2026: "pleas create a separate build and deployment workflow for the dive" and its configuration as `dive.islam.museum`; and "i dont want dive to be added as a game, it is an immersive experience, and it does not need to be added under games browser or under play or under games".

## 2. Rules that bind this work

- No agent deploys anything (the hard block of `AGENTS.md`, 28 November 2026). DIVE is tried only on the local host.
- `main` takes pull requests only; no force-push; explicit paths in every commit; fetch and three-way merge `origin/main` before every push; the attribution trailers on every commit.
- Media is never in git. The media pack is made locally (`gaming/art/dive/`) and reaches a release only through the founder's own upload (section 6).
- Seven languages for anything a visitor reads (`games/dive/i18n/`), Arabic parentheticals isolated, no typed honorifics, no Qur'an text typed.
- DIVE never makes an object of scripture, prophets, Companions or the Prophet's family, sanctuaries and mosques, rulings, sensitive records, war or living people; `src/data/policy.ts` holds the classes that are never placed.
- Determinism (ADR G-0005): no `Math.random()` and no `Date.now()` in the world; `seeded(key)` and `mixKey(a, b, c)` in `src/view/reef/rocks.ts`.
- The founder alone: Cloudflare DNS and the `dive.islam.museum` route, every deploy, the `submission-impacting` label, the release status (DIVE stays `prototype`), media uploads, any new media kind, any purchase.
- Do not touch `docs/outreach/unesco-nomination-dossier.md`, `docs/outreach/dpga-evidence-map.md`, `docs/outreach/media-licence-audit.md`.

## 3. Run it and check it

All commands from `gaming/`.

| What | Command |
|---|---|
| Compile the world from the museum's graph (output git-ignored, `games/dive/data/generated/`) | `npm run dive:compile -- --cache <a cache folder>` |
| Types | `npx tsc -p tsconfig.json --noEmit` |
| DIVE's tests (157 on 9 December 2026: data, life, court, reef, crust, diver, room, arrival) | `npx vitest run games/dive` |
| The whole games suite | `npm test` |
| The strings in seven languages | `npm run strings` |
| The release: build, check, serve on the local host, open in Chrome | `npm run dive:build`, `npm run dive:check`, `npm run dive:serve`, `npm run dive:smoke` (`release-and-deploy.md`) |
| The host Worker's and the publisher's tests (from the repository's root) | `node --test workers/dive/test/*.test.mjs` |
| Pictures of the running page | `npx tsx --tsconfig tsconfig.json games/dive/tools/shot.ts <out dir> [--only a,b] [--q high\|ultra\|balanced\|mobile] [--w px] [--h px] [--pose "name=x,y,z,yawDeg,pitchDeg;..."] [--seq N:ms] [--fps] [--hud] [--opening] [--query "..."]` (`--opening` first photographs the page as it opened, before any viewpoint is set: where a visitor really begins) |
| Pictures of the test room: every coral kind alone, four pieces of the court (a column with its capital, one bay of the arcade, the carved plaster panel, a run of the muqarnas cornice) and the nine animals, six pictures each (plain light with no water, the shallows, the lamp alone, very close, very close in plain light, and from above for a coral, aslant from below for masonry or from ahead for an animal) | `npx tsx --tsconfig tsconfig.json games/dive/tools/room.ts <out dir> [--only coral:fan,coral:pavona-cactus,court:capital,animal:turtle] [--q tier] [--w px] [--h px]` |
| A recording and measurement of the page's own sound | `npx tsx --tsconfig tsconfig.json games/dive/tools/hear.ts <out dir> [--seconds 14]` |

The page reads these from its address: `q=<tier>`, `t=<seconds>` (frozen time), `lang=<code>`, `comfort`, `room=1` (the test room in place of the sea: one asset alone, judged before it is placed; `room=coral:fan&picture=studio` shows a kind at once, `room=court:capital`, `court:bay`, `court:panel` or `court:muqarnas` a piece of the court, and `room=animal:turtle`, `animal:sohal`, `animal:parrot`, `animal:butterfly`, `animal:sergeant`, `animal:fusilier`, `animal:anthias`, `animal:chromis` or `animal:manta` an animal; `review-2026-12-08-chatgpt.md` section 4), and `media=off`, `court=off`, `hoard=off`, `arch=off`, `crust=off` (the reef's walls as the painted slope they were, for telling what the built rock adds), `life=off`, `motes=off`, `hud=off` to leave one thing out.

The camera's yaw: looking along (sin ψ, 0, −cos ψ); 0 is north (−Z), 180° is south (+Z). The tool takes degrees.

## 4. The vertical slice: the Rosette Reef

The slice is the reef sector due south of the summit (+Z). Depths are metres below the surface.

| Place | Where | What is there |
|---|---|---|
| Lagoon floor and sea-grass meadow | z 260 to 330, about 10 m deep | photographed sand with ripples, shell skirt, sea grass in beds, patch reefs sown in fields and crowned with scanned rock, seven heads of reef grown up beside the court, one of them between the gap and the court's western end |
| **The arrival** | the mouth of a groove on the fore-reef: 10.5, −10.6, 466, heading 329° (`src/arrival.ts`) | where a visit begins: open water between two spurs with coral on both hands. The groove leads 24 m to an arch of reef rock, and 40 m on between the spurs to the gap where it opens on the reef flat; the court stands 23 m beyond the gap. Until 9 December 2026 a visit began on open sand before the court |
| **The court** (the landmark) | centre (7.9, −9.85, 377.9), turned to face the reef's crest; it stood at (0, −10.95, 340) until 9 December 2026 | a ruined Nasrid court after the Alhambra: an arcade of six bays on seven slender columns with muqarnas eaves, carved and pierced plaster, zellij dado, paving, fallen blocks, grown over. Its capital, arches, plaster and muqarnas follow Owen Jones's drawings of the Alhambra (`review-2026-12-08-chatgpt.md` section 5d); the court as a whole is DIVE's own and stands for no building |
| **The astrolabe** (the artifact) | in the court, on its stand | a planispheric astrolabe laid out by true stereographic projection for the latitude of Granada; it opens into mater, plates, rete and rule as the diver comes close. No writing is cut on it |
| **The hoard** | on the sand before the court, 2.5 m east and 10.5 m south of its middle | two chests, one open and one fallen, with heaps of blank gold coins, cut stones in six colours, strings of pearls, ewers, a bowl, bangles, and gilt-covered books in stacks. It is DIVE's own invention, asked for by the founder for the landing page's banner; it stands for no find and no object in a collection, nothing on it is written, and no book is marked as any book |
| Reef flat and crest | z 300 to 430 | coral in zones by depth and exposure |
| Fore-reef, spurs and grooves | z 430 to 525 | radial grooves 3 to 5 m wide; **the passage**: two spans of rock over the groove near (−8.25, −12.4, 464) with open water between them |
| The wall | z 525 to 580, falling to about 30 m | rock buttresses, sponges, sea whips; the diver's lamp comes on from about 13 m |

What the directive asked of the slice, and where each stands (8 December 2026, the session's own judgement, not the founder's):

| Asked | State |
|---|---|
| Surface from below, sunlight in the water | Built: a spectral sea, Snell's window with an edge as wide as the ripples a pixel cannot show, shafts read from the same focused light as the floor's caustics |
| Geology | Built: lagoon, patch reefs, crest, spur and groove, wall; scanned rock; a swim-through. No cavern, no overhanging ledge on the wall |
| Coral ecosystem | Built: 26 scanned coral skeletons (Smithsonian Open Access, CC0) in use, with a sea fan, sea whips and a barrel sponge grown by rule, placed by depth and exposure. Every kind was photographed alone in the test room on the night of 8 December 2026, and five grown kinds that read as made things (dome, table, plate, soft coral, tube sponge) were taken out (`review-2026-12-08-chatgpt.md` section 5b). Five scans that stood as museum specimens were re-stood as they grew on 9 December 2026, from the scans' own geometry (`gaming/art/dive/stand.py`). Weak: the scans' skin is one wash of colour with no living tissue; the reef has no table coral and its crest is barer for it; a fan's branch ends close into triangles; the barrel's skin is clay at arm's length; repetition of single specimens in clusters |
| Marine life | Two passes: reef fish in communities (sea goldies, chromis, sergeants, butterflyfish, parrotfish, surgeonfish, fusilier schools), a turtle, a manta, jellies; no pause when the diver arrives somewhere. On 9 December 2026 the turtle, the sohal surgeonfish and the manta were rebuilt, each judged alone in the test room first (a deep shell with a plastron, a head with eyes in sockets and flippers with an arm; a steep forehead over a low mouth and thin level stripes; a blunt head with a mouth, rolled cephalic fins and eyes), and every fish's fins got their counted rays in relief. Still weak, and said in section 5e of the review record: the other six fish are as an outside review found them, flat-lit like an illustration; none of the three rebuilt animals holds at the nearest distance; a school is one pose and one blue; their characters were written from memory and every proportion is an estimate. The humphead wrasse is held back from the sea (`HUMPHEAD_READY` in `life.ts`) until its body is right |
| Motion | Sway of soft growth and grass, schools, drifting specks, the surface and its light |
| Materials | Photographed ground and stone (Poly Haven, CC0), scanned rock and coral; sponge crust with relief. The stone is laid on a rock by the true face of its surface (it ran in streaks down coarse faces when the scan's carved normal chose), with a closer reading within arm's reach. Weak: the scans' coarse faces show at arm's length; colour on a rock does not follow its form |
| Optics | Spectral absorption and scattering, the eye's exposure and white balance by depth, caustics with slight colour fringes, a lamp that restores colour |
| Landmark | The court. On 9 December 2026 four of its pieces were rebuilt from documents, two books of Owen Jones's measured drawings of the Alhambra (1842 to 1845, and 1854), and each was first judged alone in the test room (`review-2026-12-08-chatgpt.md` section 5d). The capital has his parts in his proportions: a looped drum hardly wider than the shaft and a square block with an arch of lobes, a cone, scrolls and rosettes on each face. The arcade is spaced as his side arcade of the Court of the Lions is, close-set columns under narrow stilted arches struck from two centres, with piers over the capitals and pierced plaster in the spandrels. The plaster is his diaper on the wall and his pierced work over the arches. The muqarnas is prisms on his three plan figures, each cut below by one curve, in real depth. Weak: all of it is new and clean; the plaster's relief is in the surface only and the pierced work is a slab with no thickness; the capital's carving is in two planes, undercut nowhere, and all nine capitals are one; the drawing of every leaf is DIVE's own after his plates; the muqarnas is a straight cornice only; no paired columns at the middle arch; the far wall's doorway and windows still have DIVE's own lobed arch; no writing is cut anywhere, on purpose, so the bands of inscription of the real plaster are absent; the stone is evenly pale; the sea has hardly touched the building; nobody has compared it with the building, and no outside reviewer has seen it |
| Artifact | The astrolabe, with a tarnish film on the brass and its cut lines an old green-black. Weak: the metal is still one even colour; the rete's pointers are thick wedges; the rule has no sights; it is a metre across, and nothing says it is a monument and not an instrument |
| Knowledge connections | Four places in the court open a card from the museum's own records (building/alhambra, concept/islamic-geometric-patterns, invention/muqarnas, invention/ibn-al-saffar-astrolabe-manual), in seven languages, with sources, related records, a link to the museum page, and a plain line saying what is DIVE's own making |
| Sound | Made in the page (no audio file): rumble, surge, surface wash, the diver's breath, reef crackle placed at the nearest coral heads. Measured by `tools/hear.ts`; **not judged by ear** |

Built since the first version of this record: the diver moves as a body in water (inertia, glide) and the seabed, the reef's rocks, the court's masonry, the passage's spans and every coral colony from 0.3 m up are solid (`src/ui/diver.ts`, `src/view/reef/thicket.ts`; tried in the running page, `docs/gaming/evidence/dive/swim-check.json`). A rock or a wall stops the diver; a coral colony is swum over (a diver pressing into one is carried up its side), because a reef top that stopped a swimmer at every coral would be a maze. The fallen column and the loose rubble are not yet solid.

The hoard (`src/view/court/hoard.ts`) holds from the distance the banner shows it at. At arm's length it is a first version: the ewers are plain turned shapes, the stones read as cut glass, the covers' tooling is one simple pattern, the chests are plain planks and bands. Two liberties are taken and stated in the code: gold's reflected light is brought part of the way to white (true reflection of this water turns gold silver-blue), and each stone keeps a little of its own colour at depth (true only of ruby's fluorescence).

Not built at all yet: the four diver characters, click-to-swim, labels, the inspector and evidence panel, search, settings, the full accessibility pass.

## 5. Where the code is (`gaming/games/dive/`)

- `src/data/`: the compiler from the museum's graph to the world (`compile.ts`, `layout.ts`, `select.ts`, `policy.ts`, `terrain.ts`, `graph.ts`, `text.ts`, `store.ts`).
- `src/view/stage.ts`: renderer, lights, exposure and white balance, the diver's lamp, the composed picture (shafts, bloom, waterline).
- `src/view/{optics,sea,waves,surface}.ts`: the water's optics, the wave cascade, caustics, the surface and backdrop.
- `src/view/{floor,surfaces,media,motes}.ts`: the photographed ground, shared material rules, the media pack loader, what hangs in the water.
- `src/arrival.ts`: where a visit begins and the way from there to the court (the start, the arch, the gap), in plain numbers that the page, the picture tool and the tests all read.
- `src/room.ts`: the test room, a mode of the page in which one asset stands alone on level sand and is seen in the lights it is judged in (`Stage.light`: the sea, a studio with no water, night with the lamp alone). It shows every coral kind, four pieces of the court built by the court's own code (`Court.pieces`), and the nine animals, each alone and held at one moment of its stroke (`view/life/specimens.ts`); it never brings its camera nearer an animal than 0.2 m, since the sea's own camera draws nothing nearer than 0.12 m.
- `src/view/reef/`: `reef.ts` (the assembly), `rocks.ts`, `arch.ts`, `corals.ts`, `forms.ts`, `scatter.ts`, `thicket.ts` (the bodies of the coral colonies, for the diver), `crust.ts` (the rock of the reef's walls and rims as a solid over the ground: shelves that overhang, the corals' footing on a wall, what stops a diver there). The plan of the fore-reef (spurs as lobes, grooves between them) is in `src/data/terrain.ts` (`spurAt`, `grooveAt`); `tools/relief.ts` draws it as a map and in section.
- `src/view/court/`: `court.ts` (the assembly, the arcade and its arches), `capital.ts` (the capital's profile and carving), `muqarnas.ts` (the cornices' prisms), `patterns.ts` (tilework, the plaster's diaper and pierced work), `astrolabe.ts`, `hoard.ts`. The first three name in their headers the documents they follow and what in them is DIVE's own.
- `src/view/life/`: fish, schools, turtle, manta, jellies and their behaviour.
- `src/ui/`: `diver.ts` (how the diver moves and what is solid to them), `plaques.ts` (the cards), `sound.ts`, `dive.css`.
- `i18n/`: seven tables. They are drafted by an AI agent and say so in `_meta`.
- `test/`: `data`, `life`, `court`, `reef`, `diver`, `crust`, `arrival`, `room`.
- `tools/`: `compile.ts`, `shot.ts` (pictures, sequences, frame rates, `--swim` to have the diver kick from a viewpoint, `--beside` to go to an animal), `room.ts` (pictures of the test room), `hear.ts`; the release: `build.ts`, `check-release.mjs`, `local-host.ts`, `release-smoke.ts`.

Outside that folder: the host Worker and the publisher (`workers/dive/`), the five workflows (`.github/workflows/dive-*.yml`), the media pack's scripts and manifest (`gaming/art/dive/`), and the landing page's banner (`site/src/components/DiveFront.astro`, `dive-front.css`, the `dive:` block of the seven `i18n/*.yaml`).

## 6. The media pack

Made by the scripts in `gaming/art/dive/` (its `README.md` has the method, the licence checks and the founder's upload steps); listed with sizes and SHA-256 in `gaming/art/dive/manifest.json`. On 8 December 2026: 20 photographed materials and 14 scanned rocks from Poly Haven, 27 scanned coral skeletons from the Smithsonian's Open Access 3D collection, every one CC0 and verified per asset; and the two pictures of the landing page's banner (`front/`), which are photographs of DIVE itself. 343 files with the pack's index, 168.2 MB.

- **The pack exists only on the machine that made it**, in the git-ignored `gaming/media/dive/` of this worktree (758 MB with the originals). If that folder is lost it can be rebuilt from the scripts, but the Smithsonian's public key allows about ten requests an hour, so a rebuild takes hours.
- One specimen, *Heliopora coerulea*, was still held by that request limit and is neither built nor used.
- One specimen in the pack, *Lobophyllia wellsi*, is not used (a fragment that did not read as a colony).
- The specimens are skeletons from museum drawers and **come from two oceans**: Caribbean species (*Acropora cervicornis*, *Diploria labyrinthiformis*, *Meandrina meandrites*, *Agaricia lamarcki*, *Mussa*, *Madracis*, *Millepora alcicornis*) stand beside Indo-Pacific ones. The Rosette Reef is therefore a reef of no one sea. Their living colours are DIVE's own, laid over the scanned form.
- **Fallback and flagship.** Without the pack the page still runs, and it is a far poorer place: tried on 8 December 2026 with `?media=off`, it drew the sea, its light and the court on bare pale sand, and **no reef at all** (no rock, coral, sea grass or passage). A release without the pack would show an empty sea, so the pack goes up before any release, and a reef of grown shapes for the fallback is owed. `media.flagship` and `reef.built` in the capture tool's report say which of the two a picture was made with. Every picture in the evidence set was made with the pack.

## 7. Evidence

`docs/gaming/evidence/dive/` holds the pictures of the running page and `docs/gaming/dive/visual-comparison-2026-12-08.md` reads them: the baseline of 8 December 2026 beside the slice from matching subjects, the three-distance sets, the measurements and the remaining weaknesses.

Measure frame rates only on a quiet machine on mains: `shot.ts --fps` writes the machine's load averages into `report.json` (`load`), and a figure taken beside other work (tests running, another session's checks, the battery) measures that and not the page. Do not run tests or a type check while a measuring run is under way.

Pictures of animals are taken by going to the animal, not to a place: `shot.ts --pose "sohal=20,-4,436,180,-10" --beside "sohal=sohal,1.0"` goes to that viewpoint (so that the animals of the place are made), then sets the camera down a metre off the flank of the nearest surgeonfish, in open water, looking at it. The kinds are the names in `info().life.species` (anthias, chromis, fusilier, sergeant, butterfly, sohal, parrot, napoleon) and `turtle`, `manta`, `jelly`. A viewpoint where an animal once was is worthless: the animals move, and the reef is planted afresh whenever the set of models changes. `animals/animals.json` beside the pictures has the poses used. `swim-check.json` records the diver kicking at the court's wall, doorway, columns and astrolabe, through the passage, into the sand and into the reef's growth, with the count of steps in which the mask was inside anything solid (none).

## 8. What is owed, in order

**An outside review of 8 December 2026 did not approve the slice** (six blockers, seven major findings). Its findings, the builder's reading of each and the order of work that now leads are in `review-2026-12-08-chatgpt.md`: the reef's ground first, then the coral library, the arrival, Nasrid pieces from documents, the animals, one documented astrolabe, light and materials, the court made part of the reef, the optics, and a second outside review. No part of the sea is added and no species until the slice passes. The first of those tasks, the reef's ground, was done in its first form the same night (grooves that wind and fork, walls and rims of solid rock with shelves that overhang); what it shows and what is still wrong with it are in section 5a of that record, and no outside reviewer has seen it. The second, the coral library, was begun on 8 and 9 December (a test room, every kind judged alone, five kinds grown by rule taken out, five scans re-stood as they grew: section 5b). The third, the arrival, was done in its first form on 9 December: the court was moved to the inner end of the reef's own groove, a visit begins among the corals at the groove's mouth, and the court is found beyond the gap (section 5c). The fourth, Nasrid pieces from documents, was done in its first form on 9 December as well: the court's capital, arcade, plaster and muqarnas were rebuilt from Owen Jones's drawings of the Alhambra (section 5d). The fifth, the animals, was begun on 9 December: the turtle, the surgeonfish and the manta were rebuilt in the test room and every fish's fins and gill cover were corrected, while six fish are still owed and no motion has been recorded (section 5e). No outside reviewer has seen the second, the third, the fourth or the fifth either. The list below is what was owed before that review; its first point is replaced by the review's order and the rest wait behind it.

1. The points of `visual-comparison-2026-12-08.md` section 9, in that order. Points 3 to 5 (grown corals, capitals, cornice) were reworked on the evening of 8 December 2026 and what remains of each is written under it; the plaster's motif and the capitals' leafwork were then redrawn from documented Nasrid forms on 9 December (`review-2026-12-08-chatgpt.md` section 5d); next come the astrolabe's metal and rete, and scanned rock at arm's length, which needs the media pack built again. No independent reviewer has yet seen the rework, and its frame rate is not measured.
2. *Heliopora coerulea* when the request limit lifts: `fetch.py --record`, choose its orientation from the preview renders, `build_models.py --only heliopora-coerulea`, add it to `SCANS` in `corals.ts`, `manifest.py`.
3. The four modest divers; the fallen column and loose rubble made solid; a viewpoint set down by coordinates kept out of rock; the pauses of 90 to 230 ms while reef cells are built during a swim.
4. The standard of the slice carried to the other six sectors (their landmarks are still the first blockouts).
5. Labels, inspector and evidence panel, search, settings, accessibility pass.
6. The pull request: merged on 9 December 2026 (the release path, the workflows and the banner are written; `release-and-deploy.md` section 7 says what is not proven).
7. A fallback reef for a visit without the media pack; fewer, larger files for the ocean if releases become frequent.

## 9. For the founder

Only he can do these. The first step of the release path, merging DIVE's pull request, was done from his account on 9 December 2026; none of the following was done when this was written:

- Every step of `release-and-deploy.md` section 4: the deploys to UAT and production (the first of each creates the Worker, the DNS record and the certificate for `uat-dive.islam.museum` and `dive.islam.museum`), and the upload of the media pack (343 files, 168.2 MB) through DIVE's own workflow, "Upload DIVE's media".
- Say when the banner is to be switched on. It is written and off (`DIVE_IS_LIVE = false` in `site/src/components/Landing.astro`), so that a website deploy cannot offer a door to DIVE before DIVE's host answers; turning it on is a one-line change, made after DIVE's first production release.
- Say whether DIVE's pull request is `submission-impacting` (a new hostname, a banner on the landing page).
- Judge the pictures. Nothing in this record is his approval.

## 10. Found in the museum's data and reported, not changed

- `work/kitab-al-manazir` is labelled "Book of Debates" in Turkish and Indonesian.
- Wrong class names in the root `i18n/tr.yaml`.
- A doubtful `ruler_of place/siqilliya` edge on `person/al-idrisi-muhammad-ibn-abd-allah`.
- 128 of 14,185 persons had Turkish and Indonesian labels when the world was compiled.
- The plain `object/astrolabe` exists only as a stub.
- Citation marks damaged in translation in 22 records (listed in the compiler's `report.json`); unclosed citation marks in `person/yazid-ibn-al-walid` and `event/mihna-of-the-quran`.
- The label of `group/mutazila` in Arabic, Turkish and Indonesian is a paragraph with a citation.
