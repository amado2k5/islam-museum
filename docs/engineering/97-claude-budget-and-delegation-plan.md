# 97. Claude's two jobs, and where everything else goes

Plan written 5 December 2026 by Claude Code (orchestrator, claude-sonnet-5-5) at the founder's instruction: "I want Claude to be dedicated to two things so that we do not burn out the remaining Claude tokens: the orchestrator, and the Windows 11 translation using Microsoft Word. For anything else, plan to delegate that work (for example the Shamela and other sites' harvesting and mining) to another new Vast box that we can set up once we are done with the three miners." It builds on [doc 95](95-orchestrator-handbook.md) (the orchestrator's duties) and [doc 96](96-autonomous-vast-miner.md) (the autonomous miner).

## 1. The end state

| Claude does | Nothing else uses Claude tokens |
|---|---|
| **1. Orchestrating** (the Mac session): the monitor and status duties, the mailbox, routing work, deciding, landing, reporting. Short commands and small reads only. | Drafting, mining, harvesting, fetching, verifying, OCR, landing mechanics, reconnaissance |
| **2. Translating** (the Windows 11 laptop session): Word document translation of the seven-language backlog, import and checks by script, including the translation debt of everything the Vast miners produce (the miners write Arabic only; `vast_mine_book.py ingest` queues the rows in `comms/translate-queue/`; no Vast box translates). | |

Claude subagents (Sonnet, Haiku) are no longer started for routine work. They stay available only for a one-off that no cheaper route can do, announced to the founder first.

## 2. Where each kind of work moves

| Work today (Claude tokens) | New home | Cost of the new home |
|---|---|---|
| Mining books OCRed on a Vast box | The same box, job `mine` (founder, 5 Dec: the text is already there) | GPU time already rented |
| Mining other texts (Dorar, Shamela, Turath metadata, OpenITI on the Mac) | The three dedicated miner boxes (doc 96), text shipped as windows | 3 x about 0.5 USD an hour |
| Harvesting Shamela and the other sites (Haiku fetch agents in the Mac browser) | **A harvest box** (one more A6000, set up after the miners): a headless Chromium on the box fetches public pages with the same pacing and stop rules, and mines what it harvested on the same box | about 0.5 USD an hour, no tokens |
| Verification runs through Gemini and ChatGPT (a Haiku agent typing into the browser) | A token-free runner on the Mac: `scripts/research/ext_verify_runner.py` drives the founder's signed-in Chrome with AppleScript and JavaScript-from-Apple-Events (no model in the loop); it types each request, waits, reads the answer, records it with `ext_verify.py` | none (the services' own credits) |
| Landing trains (a Sonnet agent running the gates) | `land_train.py` made unattended: the same gates, one command, a log; Claude only reads the result and the pull request | none |
| Drafting persons, places, buildings, events, works, concepts | Codex/ChatGPT, DeepSeek and Devin (their own quotas), plus the Vast miners | their own |
| Identity screens, reconnaissance, gap analysis | The miners' link step (doc 96) and deterministic scripts; anything ambiguous goes to ChatGPT/Gemini through the runner | none |

## 3. Build order

1. **Miner pilot** (in progress): the `mine` job and `vast_mine_book.py`, then one A6000 miner, 10 records under heavy verification. Gate: first-pass at least 90 percent with both outside verifiers, no fabricated claim.
2. **Two more miners** (three in total), 2 hours of queued work each, refilled before they dry out (doc 95 section 3.4).
3. **The harvest box.** Setup: Playwright and Chromium on the A6000 image, the existing `harvest` job of `vast_worker.py` (a real browser loads a page), per-site fetch plans from `raw/<site>/fetch-plan.tsv` (already written for Dorar and Shamela), the title screen (blocked organisations; Twelver, Zaydi, Ismaili, Ibadi, Ahmadiyya, Baha'i partisan books), 2.5 to 3.5 seconds per page, stop on 403, 429, a captcha or a login wall, resumable, raw text kept on the box until mined, then mined there by the `mine` job and packets returned text-only through the bridge. **Built 5 December 2026: [doc 99](99-vast-crawl-box.md) (`crawl` job, `vast_crawl.py`); the founder ruled on Dorar in R9 of doc 98 (browser only, sequential, no AI identity) and turath.io stays out.** Sites that disallow crawlers for the `*` agent or carry a reservation of rights (dorar.net, turath.io) are reported to the founder first and stay on the Mac browser only if he says so. Shamela's robots.txt welcomes crawlers.
4. **The token-free verification runner** (`ext_verify_runner.py`), tested on the 21-person packet (104 items, already asked once by hand).
5. **Unattended landing:** `land_train.py --auto` with the gates, a dry run, then one live train.
6. **Cut-over:** from the day items 1 to 5 work, the Mac session starts no Sonnet or Haiku subagent for routine work; this document is then the rule, and the handbook's section 8 roster is updated.

Until then, work already running on subagents (the Dorar and Shamela Haiku fetches, the Dorar mining pilot, the 21-person verification) finishes, and no new routine subagent is started unless the founder asks.

## 4. Orchestrator discipline (to keep the Claude budget small)

- Prefer one command per question; never read long files or logs into the conversation (use `head`, `tail`, `wc`, counts).
- Reports are short (the 15-minute report stays under 170 words; the monitor reply is one line).
- Every recurring check is a script that prints one line (`vast_monitor.py`, `ocr_feeder.log`, `comms.py who`); no agent is spawned to run a script.
- Questions about a record go to ChatGPT and Gemini, not to Claude (founder, 5 December).
- The founder is told when an external quota is the bottleneck, not worked around with Claude.

## 5. Risks

- Harvesting from a datacenter address can be blocked where the Mac's address is not: the harvest box stops at the first block and reports; it never retries or changes identity.
- Apple Events JavaScript in Chrome must be enabled (View, Developer, Allow JavaScript from Apple Events); the founder does this once. Gemini and ChatGPT may change their pages; the runner fails loudly and the hand route in `docs/agents/ext-verify.md` remains.
- A 35B local model mines with lower yield than Claude (doc 96, section 6); the gates and the outside verifiers, not the model, carry the quality.
- Credit: about 2.95 USD an hour for six boxes; each extra box adds about 0.5. The founder tops up when told at 20 USD.
