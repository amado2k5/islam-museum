# Proposal: Ask islam.museum, answers to questions in plain English

**Label: submission-impacting.** It adds a host and a public service, and amends the sentence "no semantic search service" of `docs/plan/03-architecture.md` section 13. No filed submission is edited here.

Status: **ordered by the founder in chat on 21 December 2026**; under `docs/ai-change-gates.md` that instruction is the approval for section 2. Nothing is deployed. Written by Claude Code (claude-opus-5-6).

## 1. What the founder asked for

A site, ask.islam.museum, where anyone can ask anything in English and be answered from everything in islam.museum, university.islam.museum and school.islam.museum, with the address of the card; far beyond the present search; no AI service at runtime and nothing to pay for one; examples in motion on its first page; use from ChatGPT, Claude and Devin, and as a public MCP server; and a banner on the museum's landing page right under the theory's.

## 2. Scope

| Paths | Intent |
|---|---|
| `ask/**` | The corpus, the index, the engine, the page, tests and evaluation |
| `workers/ask/**` | The host and its MCP server, the packer, the publisher, tests |
| `.github/workflows/ask-build.yml`, `ask-deploy.yml` | Its own build, and a deploy only the founder starts |
| `site/src/components/AskFront.astro`, `ask-front.css`, `site/src/lib/ask.ts`, `Landing.astro`, `i18n/*.yaml`, `scripts/ask-front.test.ts` | The banner, behind a switch that is off until the host is live |
| `workers/site/wrangler.production.toml` | The UAT address of the new host |
| `validate.yml`, `build.yml`, `scripts/school-front.test.ts`, `.claude/settings.json`, `.claude/launch.json` | Keep the website's CI apart, let Ask's build read the school's lessons, deny its publisher to agents, a local preview |
| `docs/adr/0004-*`, `docs/plan/03-architecture.md`, `docs/engineering/113-ask-islam-museum.md`, `docs/site/browsers.md`, `docs/status.md` | The decision, the amendment, the runbook, the registers |

Not touched: `data/`, `content/`, `schema/`, any other product's Worker, any submission.

## 3. Choices made, and what was turned down

- **Finding, not generating.** The engine shows the museum's own sentences, so it cannot invent an answer, costs nothing per question, and works offline from the index. It cannot reason across several pages or write a summary.
- **Hosted free AI was read and turned down** (21 December 2026). Cloudflare Workers AI gives 10,000 units a day and then fails or bills; the Gemini API's free limits are not promised; OpenRouter's free models have a daily cap. None can promise an answer to every visitor at no cost, and each would send visitors' questions to another company.
- **Neo4j AuraDB Free** stores 200,000 nodes and 400,000 relations; its page offers tools to build agents on the graph, and says nothing of free AI answers for the public. The museum already uses it for connections between records.
- **A model in the visitor's browser** (WebLLM) is free to run but needs a large download and a recent graphics chip. It could be added later as a choice, never as the base.

## 4. Exceptions the founder should know of

- **English only.** The page and its answers are in English, as he asked. This departs from the seven-language rule; the banner that leads there is in all seven.
- **AI-made text.** Most cards were drafted by AI and have not been read by a scholar. The page says so.
