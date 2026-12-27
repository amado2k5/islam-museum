# Engineering documentation — islam.museum

This directory is the **engineering view** of the project: what the system
must do, how it is built, tested, deployed and paid for, how the content is
made at scale, how the fleet of machines is run, and how to extend it.
It complements — and never restates — the product plan in
[`docs/plan/`](../plan/00-README.md), which remains the source of truth for
vision, content model, editorial policy and roadmap.

See [quick podcast and discovery releases](quick-files.md) for publishing a feed without rebuilding the museum.

See [search visibility and the introductory gate](islam-organic-search.md) for the search strategy and post-release checks.

Read [Museum Without Walls interface engineering](museum-interface.md) before changing
the museum UI, themes, navigation or interface wording. It maps component ownership,
the compact entrance, artwork, accessibility, language and regression contracts.

See [the homepage scrolling intros](museum-intro.md) for the illustrated intro a visitor
scrolls through before the homepage: when it plays, how a scene is built, and how to add one.

See [viewpoint navigation and content checks](viewpoints-and-content-checks.md)
for the door transition, scroll behaviour, gallery theme, citation formats and
links to the related maintenance changes.

Founded and owned by [Ahmed Abdel Aal](https://www.linkedin.com/in/ahmadit2017/),
a Canadian of Egyptian origin, resident in Oakville, Ontario (`@amado2k5`).

There are 126 files here. This page says what each one is **for**, in groups.
Numbers are not unique in the browser specifications (several were written in
parallel), so always link by file name. A document marked *record* is a dated
account of work done; read it for history and lessons, and re-read its figures
from their source before you repeat them.

## 1. The foundation set (read these first)

| Doc | What it is for | Audience |
|---|---|---|
| [01 · Business requirements](01-business-requirements.md) | Vision, stakeholders, functional and non-functional requirements, scope, success metrics | Everyone |
| [02 · Architecture](02-architecture.md) | System context, containers, hosting, the graph-in-git pattern, key decisions | Developers, reviewers |
| [03 · Design](03-design.md) | Content model, pipeline design, site design, i18n and right-to-left, licensing | Developers, content authors |
| [04 · Implementation](04-implementation.md) | Module map and the detailed flows (validate, graph, derive, build, deploy), conventions | Developers |
| [05 · Testing](05-testing.md) | The validator, vitest suites, Lighthouse CI, review gates, per-change commands | Developers, reviewers |
| [06 · Deployment](06-deployment.md) | CI/CD to Cloudflare Pages and R2, secrets, rollback, checklist | Maintainers, ops |
| [07 · Performance](07-performance.md) | Budgets, lazy islands, Pagefind chunks, media strategy | Developers |
| [08 · Security](08-security.md) | Threat model, supply chain, secrets, licensing enforcement, privacy, content integrity | Maintainers, reviewers |
| [09 · Cost analysis](09-cost-analysis.md) | Free-tier inventory, harvest-side costs, scale scenarios, the $0 a month runtime | Founder, funders |
| [10 · Extensibility](10-extensibility.md) | How to add classes, languages, islands, predicates and harvest lanes; the delegation model | Contributors |
| [11 · Assessment](11-assessment.md) | Scorecard against world-class knowledge projects: ratings, gaps, priorities | Founder, reviewers, funders |
| [12 · AI ecosystem](12-ai-ecosystem.md) | The agent workforce: who the agents are, governance, executable guardrails, the image pipeline, remaining gaps | Everyone; the project's signature document |
| [13 · Clone as template](13-clone-as-template.md) | Reusing the repository for any knowledge-graph museum: what transfers, what to replace, the clone procedure, a master prompt | Founders of new projects |
| [14 · Local development](14-local-development.md) | Run the whole museum offline on a laptop with no accounts or secrets; commands, troubleshooting | Developers |
| [15 · Release notes and versioning](15-release-notes-and-versioning.md) | The canary workflow: every change appends its entry; how the version is bumped | Everyone |
| [Authenticity](authenticity.md) | Where each authenticity check lives in code and how the ledger is checked | Developers, reviewers |
| [Diagrams](diagrams.md) | All the Mermaid diagrams in one place | Everyone |
| [Executive deck](../presentation/executive-deck.md) | A slide deck for new developers | New joiners |

## 2. Build, deploy, CI, platform and cost

| Doc | What it is for |
|---|---|
| [16 · Deploy churn proposal](16-deploy-churn-proposal.md) | Why a deploy re-uploads about 180,000 files to R2, the measurements, prior art and the phased fix (phase 1 done) |
| [45 · Build and deploy review](45-build-deploy-review.md) | The November 2026 review of the stack, CI, build and deploy: measurements before and after, the Cloudflare and GitHub limits it was checked against, what is open (*record*) |
| [45 · The Fable 5.2 run and the speed work](45-fable-5-2-improvements.md) | The engineering record of what that run changed in the application and the build, with independent before and after production checks (*record*) |
| [46 · CI flow proposal](46-ci-flow-proposal.md) | A fast answer for pull requests: the proposal, its open items and the measured result |
| [67 · Cloudflare version retention](67-cloudflare-version-retention.md) | What Cloudflare's retention change of 8 December 2026 means for the site; investigation only |
| [68 · Singapore traffic investigation](68-singapore-traffic-investigation.md) | The analysis of the October to November 2026 traffic from two Singapore networks (*record*) |
| [69 · Cloudflare unrestricted-access audit](69-cloudflare-unrestricted-access-audit.md) | The scrubbed repository copy of the access audit of 24 November 2026 |
| [90 · API tightening analysis](90-api-tightening-analysis.md) | Analysis and design for tightening the static API; a proposal awaiting the founder, nothing implemented |
| [93 · The Neo4j projection and the graph API](93-neo4j-graph-api.md) | Runbook of the graph query service: what the database holds, the sync and its guards, the two environments, credentials, the API |
| [107 · Build, sync and deploy: the founder's guide](107-build-sync-deploy-guide.md) | One path through every founder-started step for production and UAT: the build, both site deploys, the Neo4j sync and the graph API release |
| [108 · Build speed and reliability: findings and the fast build](108-build-speed-and-reliability.md) | Where the build spends its time and why runners die (measured on runs of 6 December 2026), what GitHub documents, the new trial workflow `build-fast.yml` and what is recommended next. |
| [53 · Scholarly record](53-scholarly-record.md) | Zenodo archiving, the concept-DOI citation policy, the description paper, ORCID, and which indexes carry the dataset |

## 3. Local models, decisions and how the content is made

| Doc | What it is for |
|---|---|
| [17 · The autonomous decision approver](17-decision-approver.md) | The proof of concept of the decision ledger and judge: rules decide, the judge only recommends |
| [18 · The local model layer](18-local-models.md) | The models running on the founder's Mac, how they are set up and used |
| [48 · Lane operations](48-lane-operations.md) | How the content lanes run day to day: roles, the board, queues, drafting and checking, the lander's train, registers and the deletion gate |
| [50 · Inventions wave 2](50-inventions-wave2-orchestration.md) | How 100 records were orchestrated through the packet pipeline (*record*) |
| [63 · Translation by document files](63-translation-by-document-files.md) | How prose and strings are translated in bulk through Word and Google Translate document files, imported and checked by script |
| [65 · Podcast pipeline](65-podcast-pipeline.md) | How the children's podcasts are made: voices, scripts from the museum's own records, the pre-publish gate, the feed |
| [92 · Prose enrichment operating model](92-prose-enrichment-operating-model.md) | How prose is filled at scale by any orchestrator and any number of agents: roles, packet stages and gates, the mailbox |

## 4. The machines, the fleet and the orchestrator (December 2026)

Read in this order if you take over the orchestration: 94, 95, 98, 100, then 105 and 106.

| Doc | What it is for |
|---|---|
| [94 · Machines, private bridge and lanes](94-machines-private-bridge-and-lanes.md) | Where the work runs: the Mac orchestrator, the Windows laptop (translation only), the rented servers, Devin, DeepSeek, Codex, the local model and Gemini, and the private bridge repository that connects them |
| [95 · Orchestrator handbook](95-orchestrator-handbook.md) | What the orchestrator does from the first minute: the goal, the recurring duties, the boxes, verification, harvesting, the traps |
| [96 · The autonomous Vast miner](96-autonomous-vast-miner.md) | The design of the box that mines OCRed books by itself under oversight: the pipeline, the gates, the models |
| [97 · Claude's two jobs and the delegation plan](97-claude-budget-and-delegation-plan.md) | Claude does only orchestration and the Word translation; everything else goes to the cheapest capable worker |
| [98 · Standing rules and flow changes](98-standing-rules-and-flow-changes.md) | The living log of the founder's rules (R1 and on) with date and scope; binds every agent until changed |
| [99 · The harvest and mine box](99-vast-crawl-box.md) | The box that fetches Shamela and Dorar with a headless browser and mines what it fetched; its safety rules |
| [100 · Orchestrator bootstrap](100-orchestrator-bootstrap.md) | The exact restart procedure and the state of 5 December 2026: roles, rules, the end-of-OCR step |
| [101 · Mining the crawled harvest](101-crawl-harvest-mining.md) | The design for shipping crawled pages to the A100 miners and the status of each part |
| [102 · Typed relations audit](102-miner-typed-relations-audit.md) | The scope and fidelity audit for the relations the miner extracts (Codex) |
| [103 · Archnet adapter spec](103-archnet-adapter-spec.md) | Design only: how an adapter for Archnet would work; no crawler exists |
| [104 · EAMENA adapter spec](104-eamena-adapter-spec.md) | Design only: the EAMENA adapter; automated harvesting is disabled |
| [105 · Fleet findings of 5 December](105-fleet-findings-5-dec-2026.md) | What went wrong and the fixes: git fetch time, heartbeats that lie, feeder stalls, the OCR memory retry bug, miner gates, and the rules added (*record*) |
| [106 · Fleet updates of 5 and 6 December](106-fleet-updates-5-6-dec-2026.md) | The later changes and lessons: two OCR A100s, four crawl sessions, how to rent and bring up a box, OCR estimates, the end-of-credit plan and its outcome (*record*) |

## 5. Browser and explorer specifications

Each file keeps the founder's original request for one browser or explorer, the
requirements read out of it and the acceptance checks any agent can run against
production. The register of every browser, its routes and status is
[`docs/site/browsers.md`](../site/browsers.md).

**Foundations and the first set**

| Doc | Browser |
|---|---|
| [19 · Asma ul Husna](19-asma-browser-requirements.md) | The Most Beautiful Names of God |
| [19 · Education](19-education-browser-requirements.md) | The school syllabus: country, board, grade, connection cards |
| [19 · Islam map](19-islam-map-requirements.md) | The full-viewport interactive map (MapLibre and PMTiles) |
| [20 · Battles](20-battles-browser-requirements.md) | Military events, wars and conquests |
| [21 · Nature explorer](21-nature-explorer-requirements.md) | Animals, plants and creation in the Qur'an and tradition |
| [21 · Seerah and life planner](21-seerah-life-planner-requirements.md) | The Seerah as a method of life |
| [22 · Ghayb](22-ghayb-browser-requirements.md) | The unseen |
| [23 · Dreams](23-dream-browser-requirements.md) | Dreams |
| [24 · Angels](24-angels-browser-requirements.md) | Angels |
| [25 · Jinn and devils](25-jinn-devils-requirements.md) | Jinn, devils and demons |
| [26 · Magic](26-magic-browser-requirements.md) | Magic and magicians |
| [27 · Madhhabs](27-madhahib-browser-requirements.md) | The four Sunni legal schools |
| [28 · Bayt](28-bayt-browser-requirements.md) | The household of the Prophet |
| [29 · Messengers](29-messengers-browser-requirements.md) | Messengers and prophets |
| [30 · Eschatology](30-eschatology-browser-requirements.md) | The signs of the Hour |
| [31 · Du'a](31-dua-browser-requirements.md) | Supplications |
| [32 · Miracles](32-miracles-browser-requirements.md) | Divine and prophetic miracles |
| [32 · Sayyi'at](32-sayyiat-browser-requirements.md) | Evil deeds |
| [33 · Hasanat](33-hasanat-browser-requirements.md) | Good deeds |
| [34 · Mukatabat](34-mukatabat-browser-requirements.md) | Prophetic, caliphal and royal correspondence |
| [35 · Islamic economy](35-islamic-economy-browser-requirements.md) | Currencies, bonds and endowments |
| [36 · Nubuwat](36-nubuwat-browser-requirements.md) | Prophecies and the Qur'an's secrets |
| [37 · Sacred places](37-places-browser-requirements.md) | Sacred and significant places |
| [38 · Hisab ledger](38-hisab-ledger-requirements.md) | A ledger, calculator and counter for good and evil deeds |
| [39 · Ibadat](39-ibadat-browser-requirements.md) | Acts of worship and remembrances |
| [40 · Hudud](40-hudud-browser-requirements.md) | The limits of God and the major sins |
| [40 · Fire](40-nar-browser-requirements.md) | Every mention of the Fire |
| [41 · Janna](41-janna-browser-requirements.md) | Paradise |
| [42 · Akhlaq](42-akhlaq-browser-requirements.md) | Character and dealings |
| [43 · Ansab](43-ansab-browser-requirements.md) | Genealogies, peoples, clans and the prophets' tree |
| [43 · Usra](43-usra-browser-requirements.md) | The family |
| [44 · Qiyama](44-qiyama-browser-requirements.md) | Resurrection and reckoning |
| [44 · Qurun](44-qurun-browser-requirements.md) | Centuries and years |
| [47 · Medicine](47-tibb-browser-requirements.md) | Medicine and healing |
| [49 · Halal and haram](49-halal-haram-browser-requirements.md) | The lawful and the forbidden |
| [51 · Cosmos](51-cosmos-browser-requirements.md) | Other beings, earlier nations and the secrets of the universe |
| [52 · Qira'at](52-qiraat-browser-requirements.md) | Qur'an readings, orthography, scripts and dotting |
| [53 · Arkan](53-arkan-browser-requirements.md) | The pillars of Islam and of faith, its branches and the traits of the believer |
| [54 · Wasaya](54-wasaya-browser-requirements.md) | Testaments of prophets, the righteous and rulers |
| [55 · Bunuwwa](55-bunuwwa-browser-requirements.md) | Sonship |
| [55 · Trade](55-trade-browser-requirements.md) | The winter and summer caravan and the Silk Road |
| [55 · Ukhuwwa](55-ukhuwwa-browser-requirements.md) | Brotherhood |
| [56 · Umuma](56-umuma-browser-requirements.md) | Motherhood |
| [57 · Ubuwwa](57-ubuwwa-browser-requirements.md) | Fatherhood |
| [58 · Sport](58-sport-browser-requirements.md) | Horsemanship, swimming, archery and every sport |
| [59 · I'lam](59-i3lam-browser-requirements.md) | Muslim media-makers, from the muezzin to the journalist |
| [60 · Umam](60-umam-browser-requirements.md) | Other nations, religions and peoples |
| [61 · Munazarat](61-munazarat-browser-requirements.md) | Debates |
| [62 · Ulama](62-ulama-browser-requirements.md) | Scholars |
| [64 · Ahkam](64-ahkam-browser-requirements.md) | The rulings: obligations through forbidden acts |
| [64 · Juha](64-juha-browser-requirements.md) | Juha and Islamic folklore |
| [64 · Ritha](64-ritha-browser-requirements.md) | Elegies and death announcements |
| [66 · Arabic language](66-arabic-language-browser-requirements.md) | The Arabic language browser (the founder's request of 21 November 2026) |
| [67 · Asbab al-nuzul](67-asbab-nuzul-browser-requirements.md) | The occasions of revelation |
| [68 · Tajwid](68-tajwid-browser-requirements.md) | Recitation and its rules |

**The shelves wave (70 to 91)**

| Doc | Browser |
|---|---|
| [70 · Imara](70-imara-browser-requirements.md) | Sacred architecture: every building that is not a tomb |
| [71 · Collection](71-collection-browser-requirements.md) | Objects and artifacts by material family |
| [72 · Tasawwuf](72-tasawwuf-browser-requirements.md) | Sufism: orders, masters, works, stations |
| [73 · Kalam](73-kalam-browser-requirements.md) | Theology and philosophy |
| [74 · Nisa](74-nisa-browser-requirements.md) | Women of Islam, grouped by role |
| [75 · Uhud](75-uhud-browser-requirements.md) | Covenants and diplomacy |
| [76 · Ma'ahid](76-maahid-browser-requirements.md) | Institutions of learning |
| [77 · Mawt](77-mawt-browser-requirements.md) | Tombs and resting places |
| [78 · Ulum](78-ulum-browser-requirements.md) | Sciences and scientists |
| [79 · Funun](79-funun-browser-requirements.md) | Arts and artists |
| [80 · A'yad](80-aayad-browser-requirements.md) | Festivals and occasions |
| [81 · Himam](81-himam-browser-requirements.md) | People of determination (disability in Islam's record) |
| [82 · Zakat](82-zakat-browser-requirements.md) | Zakat and charity |
| [83 · Itq](83-itq-browser-requirements.md) | Freeing the enslaved |
| [84 · Hukm](84-hukm-browser-requirements.md) | Governance |
| [85 · Atfal](85-atfal-browser-requirements.md) | Children in Islam |
| [86 · Masakin](86-masakin-browser-requirements.md) | The poor and the underdog |
| [87 · Mu'amalat](87-muamalat-browser-requirements.md) | Transactions and personal-status fiqh |
| [88 · Dukhul](88-dukhul-browser-requirements.md) | Entering Islam, and leaving it |
| [89 · Ma'adin](89-maadin-browser-requirements.md) | Metals, money and the wealthy |
| [91 · Tanmiya](91-tanmiya-browser-requirements.md) | The human-development movement in the Arab and Muslim world |

## Reading order

- **New developer:** executive deck → 01 → 02 → 04 → 05 → 10.
- **Reviewer or maintainer:** 02 → 05 → 06 → 08 → 107.
- **Funder or stakeholder:** 01 → 09 → roadmap in `docs/plan/06-roadmap.md`.
- **New orchestrator of the fleet:** 94 → 95 → 98 → 100 → 105 → 106.
- **Adding a browser:** `docs/site/browsers.md` → one spec from section 5 as a model.

## Canonical sources

When this set and the plan disagree, the plan wins — file an issue or fix
this set. Facts here were taken from `docs/plan/*`, `docs/status.md`,
`docs/scope.md`, `docs/language.md`, `docs/ai-change-gates.md`,
`docs/adr/*`, `package.json`, `.github/workflows/*` and the `data/` tree at
the time of writing; live counts are always in `docs/coverage.md` and
`api/v1/meta/coverage.json`.

- [111. The board game: Islam-o-polee](111-board-game-islam-o-polee.md): the printed game, its state at The Game Crafter, and the printed addresses that never change.
- [112. Islam-o-polee as a 3D digital game: analysis and plan](112-islam-o-polee-3d-digital-game-plan.md): the rules engine, the engine choice (Unity 6), the store-by-store plan, the first vertical slice and the separate game repository (a plan; nothing built or published).
- [115. The doors to the country museums](115-country-museum-doors.md): the banners, the group in the header menu and the footer links to the sister museums, their switches, and how to add one.
- [116. The doors to the museums of religions](116-religion-museum-doors.md): the one banner with four buttons, the group in the header menu and the footer links, and their switches.
