# Engineering documentation — islam.museum

This directory is the **engineering view** of the project: what the system
must do, how it is built, tested, deployed and paid for, and how to extend it.
It complements — and never restates — the product plan in
[`docs/plan/`](../plan/00-README.md), which remains the source of truth for
vision, content model, editorial policy and roadmap.

Founded and owned by [Ahmed Abdel Aal](https://www.linkedin.com/in/ahmadit2017/),
a Canadian of Egyptian origin, resident in Oakville, Ontario (`@amado2k5`).

| Doc | Contents | Audience |
|---|---|---|
| [01 · Business requirements](01-business-requirements.md) | Vision, stakeholders, functional and non-functional requirements, scope, success metrics | Everyone |
| [02 · Architecture](02-architecture.md) | System context, containers, hosting, the graph-in-git pattern, key decisions | Developers, reviewers |
| [03 · Design](03-design.md) | Content model, pipeline design, site design, i18n/RTL, licensing | Developers, content authors |
| [04 · Implementation](04-implementation.md) | High-level module map, detailed flows (validate → graph → derive → build → deploy), conventions | Developers |
| [05 · Testing](05-testing.md) | Validator, vitest suites, Lighthouse CI, review gates, per-change commands | Developers, reviewers |
| [06 · Deployment](06-deployment.md) | CI/CD to Cloudflare Pages + R2, secrets, rollback, checklist | Maintainers, ops |
| [07 · Performance](07-performance.md) | Budgets, lazy islands, Pagefind chunks, media strategy | Developers |
| [08 · Security](08-security.md) | Threat model, supply chain, secrets, licensing enforcement, privacy, content integrity | Maintainers, reviewers |
| [09 · Cost analysis](09-cost-analysis.md) | Free-tier inventory, harvest-side costs, scale scenarios, $0/month runtime | Founder, funders |
| [10 · Extensibility](10-extensibility.md) | Adding classes, languages, islands, predicates, harvest lanes; the delegation model | Contributors |
| [11 · Assessment](11-assessment.md) | Scorecard vs world-class knowledge projects: ratings, justifications, gaps, priorities | Founder, reviewers, funders |
| [12 · AI ecosystem](12-ai-ecosystem.md) | The agent workforce: who the agents are, governance framework, executable guardrails, the image pipeline, remaining gaps | Everyone — the project's signature document |
| [13 · Clone as template](13-clone-as-template.md) | Reusing the repo for any knowledge-graph museum: what transfers, what to replace, clone procedure, ready-to-paste master prompt | Founders of new projects |
| [14 · Local development](14-local-development.md) | Run the whole museum offline on a laptop — no Cloudflare, R2, accounts or secrets; commands, offline feature table, troubleshooting | Developers |
| [15 · Release notes and versioning](15-release-notes-and-versioning.md) | The canary workflow: every change appends its entry, how the version is bumped | Everyone |
| [92 · Prose enrichment operating model](92-prose-enrichment-operating-model.md) | How prose is filled at scale by any orchestrator and any number of agents of any kind: roles, class ownership, packet stages and gates, the markdown mailbox, the shared-screen lock, Gemini and local-model research, quality rules, cold-start checklist | Orchestrators, every agent, founder |
| [93 · The Neo4j projection and the graph API](93-neo4j-graph-api.md) | Runbook of the graph query service: what is in the database, the sync and its guards, the two environments, credentials, going live, staying alive, the API, the workbench and the views | Founder, maintainers |
| [107 · Build, sync and deploy: the founder's guide](107-build-sync-deploy-guide.md) | One path through every founder-started step, for production and UAT: the build, the two site deploys, the Neo4j sync, the graph API release; inputs, measured times, checks, failures, credentials, going back | Founder, maintainers |
| [94 · The machines, the private bridge repository and the lanes](94-machines-private-bridge-and-lanes.md) | Where prose-gaps work runs: Mac orchestrator, Windows laptop (translation only), the two Vast.ai servers, Devin, DeepSeek, localmodel and Gemini; the private bridge repository, the mailbox and its mirror, access keys, the stop-when-idle rule, the recipe for a new server | Orchestrators, every agent, founder |
| [Authenticity](authenticity.md) | The authenticity ledger and its check | Developers, reviewers |
| [Browsers and explorers](../site/browsers.md) | The register of every browser and explorer: routes, status, what each has and will have, its API export and search exposure; the graph, API and search rule | Everyone |
| [16 · Deploy churn proposal](16-deploy-churn-proposal.md) | Why a deploy re-uploads ~180k files to R2, measurements, prior art, and the phased proposal (awaiting the founder's decision) | Founder, maintainers, ops |
| [45 · Build and deploy review](45-build-deploy-review.md) | The November 2026 review of the stack, CI, build and deploy: measurements before and after, what was changed and why, the Cloudflare and GitHub limits it was checked against, and what is left open | Founder, maintainers, ops |
| [48 · Lane operations](48-lane-operations.md) | How the content lanes run day to day: roles and models, the board, slices and queues, drafting and checking, the lander's train, hotfixes to main, registers and deletion gate, GEMINI batches, the check-in routine, and the open rulings. Links the packet mechanics in `docs/agents/pipeline.md` | Founder, orchestrator, lane workers |
| [53 · Scholarly record](53-scholarly-record.md) | Zenodo archiving of the dataset, the concept-DOI citation policy and where it is implemented, the description paper and its two-way DataCite relations, ORCID, and which indexes carry the dataset (verified 16 November 2026) | Everyone |
| [65 · Podcast pipeline](65-podcast-pipeline.md) | How the museum's children's podcasts are made: ElevenLabs voices, scripts from the museum's own records, the picture-book videos, the pre-publish QA gate and the defects it caught, and the RSS feed, R2 routing and directory distribution | Everyone, maintainers |
| [66 · Arabic Language Browser: requirements](66-arabic-language-browser-requirements.md) | The founder's original request of 21 November 2026 in his words, the requirements read out of it and the production acceptance tests for `/[lang]/arabiyya/` and `/api/v1/arabiyya.json`, for later checking by an AI agent |
| [Diagrams](diagrams.md) | All Mermaid diagrams in one place | Everyone |
| [Executive deck](../presentation/executive-deck.md) | Marp slide deck for developers | New joiners |
| [19 · Education Browser requirements](19-education-browser-requirements.md) | The School Syllabus Browser spec: student flow, connection cards, trilingual rule, and a production verification checklist any agent can run | Everyone, QA agents |
| [45 · The Fable 5.2 run and the build/deploy speed work](45-fable-5-2-improvements.md) | The engineering record of November 2026: what the Fable 5.2 run changed in the application (11 of 13 statements GREEN, 2 NOT GREEN), the independent before/after production tests, and the measured build/deploy speed work trialled on UAT and brought to main (PR #6343, PR #6496) | Everyone, maintainers |

## Reading order

- **New developer:** executive deck → 01 → 02 → 04 → 05 → 10.
- **Reviewer / maintainer:** 02 → 05 → 06 → 08.
- **Funder / stakeholder:** 01 → 09 → roadmap in `docs/plan/06-roadmap.md`.

## Canonical sources

When this set and the plan disagree, the plan wins — file an issue or fix
this set. Facts here were taken from `docs/plan/*`, `docs/status.md`,
`docs/scope.md`, `docs/language.md`, `docs/ai-change-gates.md`,
`docs/adr/*`, `package.json`, `.github/workflows/*` and the `data/` tree at
the time of writing; live counts are always in `docs/coverage.md` and
`api/v1/meta/coverage.json`.
