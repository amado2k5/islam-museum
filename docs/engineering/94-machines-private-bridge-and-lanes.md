# 94. The machines, the private bridge repository and the lanes: how prose-gaps work is spread over many computers

Written 3 December 2026 by Claude Code (orchestrator, claude-sonnet-5-5) at the founder's request, from what was running that day. It complements [doc 92](92-prose-enrichment-operating-model.md), which says how the work is organised; this document says **where each part runs, how the machines talk, what each may and may not do, and what it costs**. Every figure is dated; a figure marked *estimate* was not measured. Re-read the live files before you rely on one.

## 1. The picture in one table

| Machine or lane | What it is | What it does | What it never does |
|---|---|---|---|
| **Mac laptop** (the founder's) | Claude Code desktop; the orchestrator session and its Sonnet subagents; the harvest drive `/Volumes/exmicroSD/islam-museum-harvest`; Chrome with Claude in Chrome; a local Ollama | Orchestrates: builds dossiers, writes and assembles packets, verifies, lands trains (`land_train.py`, `pr_land.py`), runs the mailbox and the bridge mirror, drives Gemini in the browser, rents and configures Vast.ai servers | Deploys anything (hard block, `AGENTS.md`); translates (rule of 3 Dec 2026) |
| **Windows laptop** | A second computer with Microsoft Word for Windows; its own Claude Code session | **All translation**, ur, tr, id, en, fr, es, through Word's Review > Translate > Translate Document, imported by `scripts/local-mt/import_gt.py --engine word-windows`; works from per-language queues, one language completely at a time | Writes Arabic or English prose; talks to the Mac disk |
| **Vast.ai server `vast`** | Rented GPU, instance 63729173, one RTX A6000 (46 GB), Delaware, about 0.456 USD an hour running | Takes `draft`, `judge` and `extract` orders: restates a dossier's cited facts into Arabic or English page prose; one order at a time | Translates (refused), reads the museum repository, pushes anywhere but the bridge |
| **Vast.ai server `vast2`** | Rented GPU, instance 63919537, one H100 NVL (94 GB), California, 3.429 USD an hour plus 0.096 disk (offer seen 3 Dec 2026), created 3 Dec 2026 for the extraction job under a founder cap of 50 USD | Same worker, `WORKERS=4` orders at once (Ollama `OLLAMA_NUM_PARALLEL=4`); gets extraction and identity orders first | Same limits as `vast` |
| **Devin lane** | An external agent with its own sessions and worktrees | Buildings, places and objects: packets of Arabic and English prose from the books; lands its own trains | Writes outside its classes; skips verification |
| **DeepSeek lane** | An external agent in its own app on the Mac | Events, concepts, works, fatwa and card classes: packets, repairs, lands its own trains | Same |
| **localmodel lane** | Ollama on the Mac | Dossiers and drafts for thin persons, one record at a time | Publishes: its output is a packet that another agent verifies |
| **Gemini lane** | Gemini in the Mac's Chrome, run only by Claude | Research: facts with sources the museum has not got | Runs in parallel; is trusted without a check (about a quarter of its facts fail a page check) |

The classes each lane owns are in `docs/agents/lanes/prose-gaps.md` (ownership table). Nothing here changes who owns what.

## 2. The private bridge repository

`amado2k5/islam-museum-vast-bridge` (GitHub, **private**). It is the only thing the rented servers and the Windows laptop can reach. It holds text only: orders, results, status files, mailbox messages, scripts that run on the servers. No museum repository, no source books, no OCR text beyond one passage of at most 1,500 words per extraction order, and **no keys, tokens or passwords**.

| Folder | Writer | Content |
|---|---|---|
| `to-vast/`, `to-vast2/` (`work/`, `msg/`) | the Mac only | work orders (`<id>.json`) and copied messages |
| `from-vast/`, `from-vast2/` (`results/`, `msg/`) | the server only | one result file per order, written whole, never edited |
| `status/<agent>.md`, `comms/status/<agent>.md` | the owner of that agent | heartbeat, rewritten every 3 minutes |
| `comms/to-<agent>/`, `comms/read/<agent>/`, `comms/broadcast/` | sender creates, recipient acknowledges | the mailbox (section 3) |
| `comms/translate-queue/<lang>.tsv` | the Mac | what the Windows laptop must translate, per language |
| `comms/DECISIONS.md`, `comms/WORKQUEUE.md`, `README.md`, `tools/` | the Mac | decisions, spare work for idle lanes, standing rules, the worker and the mailbox client |

**One writer per folder** is the rule that makes concurrent work safe: a file is created whole by one machine and never edited by another. The Mac's mirror and `vast_sync.py sync` are the only things that write the Mac-side folders; each server writes only its own.

**Access.** Each rented server holds its own GitHub deploy key, valid for this repository only (read-write; the key is listed under the repository's deploy keys with the server's name). The key is generated on the server and never leaves it. For the H100 the Mac also holds an SSH key (`~/.ssh/vast_extract`) that is attached to **that instance only** in the Vast console, not to the founder's account. Nothing in the bridge gives access to the museum repository, so a rented machine can neither push there, open or merge a pull request, nor deploy.

## 3. How the machines talk: the mailbox and the board

- **Mailbox.** `scripts/research/comms.py` (send, inbox, read, ack, status, who, watch, add-agent) on the harvest drive, `prose-gaps/comms/`. A message is one markdown file `YYYYMMDD-HHMMSS_<from>_<to>_<slug>.md` with a front matter (from, to, id, subject, priority, needs_reply, in_reply_to); only the sender creates it, only the recipient moves it to `read/<agent>/`. Registered agents on 3 Dec 2026: claude, devin, deepseek, localmodel, islamenc, gh-harvest, extract-job, laptop, vast, vast2.
- **The bridge mirror.** `scripts/research/comms_bridge.py` (live copy `prose-gaps/comms_bridge_live.py`, log `comms-bridge.log`) copies messages both ways between the Mac mailbox and the bridge's `comms/` every 90 seconds; status files of remote agents (`laptop`, `vast`, `vast2`) flow to the Mac, those of Mac agents flow to the bridge. A message sent from the laptop or a server reaches a Mac lane in about two to four minutes.
- **Remote clients.** `tools/comms_remote.py` in the bridge (set `COMMS_ME`): send, inbox, read, ack, status, who, watch; it pulls before and pushes after every command, so the remote machine never runs git itself. A rented server has no agent session: its worker loop is the agent. Every 3 minutes it pulls the repository, answers and acknowledges each message with an automatic reply showing its status, refreshes `status/<name>.md` and pushes.
- **All questions go to Claude** (founder rule, 3 Dec 2026, stated at the top of `BOARD.md` and the bridge `README.md`). A lane or machine with a doubt, a source conflict or a policy question sends `QUESTION:` to `claude`; the orchestrator decides, asks Gemini in the Mac browser when research is needed, and records the answer in `prose-gaps/DECISIONS.md` (copied to the bridge). Lanes check the mailbox every 3 minutes and update their status file.
- **Standing brief.** A new agent is given the brief in doc 92 section 11 and the mailbox prompt. The laptop has its own prompt ("process the board now").

## 4. The Mac: orchestrator duties

1. **Dossiers and packets.** Facts with a verbatim quote of at most 25 words are collected into dossiers (`prose-gaps/claude/dossiers/<class>/<slug>.yaml`), checked by `scripts/research/quote_check.py`; Sonnet subagents assemble pages into packets (`manifest.yaml` plus `files/`); a **different** agent verifies.
2. **Landing.** `land_train.py` applies verified packets; nine checks run (validate, check-encoding, check-authenticity, check-extremism, check-harvest-register, check-enrichment-register, decisions check-records, benchmark, sweep); explicit paths are committed; `pr_land.py` opens and merges the pull request; `--mark-landed` closes the packets. Merged is not live: the founder deploys.
3. **Vast orders.** `vast_sync.py` writes and balances orders and mirrors results (section 5); `vast_feeder.py` and `vast_orders_other.py` turn ready dossiers into draft orders; `vast_orders_extract.py` builds extraction orders from passages on the drive and ingests their results.
4. **Gemini.** One browser session, one request at a time, 100 rows at most per request, in Chrome through Claude in Chrome. The model available in the founder's account (3 Dec 2026) answers from memory unless told to search, so every batch is followed by a follow-up that requires real searches, URLs and `checked=opened`; facts marked from-memory are kept as leads and never cited. Answers are ingested by `gemini_ingest.py`; a sample of sources is opened by hand.
5. **Translation hand-off.** The Mac builds per-language queues (`comms/translate-queue/`) and lands what the laptop imports; it never translates.

## 5. The Vast.ai servers

**Jobs the worker understands** (`tools/vast_worker.py`, environment `WORKER_NAME` default `vast`, `WORKERS` default 1):

| `job` | In | Out | Checked by |
|---|---|---|---|
| `draft` | record label and cited facts | Arabic or English page prose | the worker (protected tokens, honorific-free) and the Mac token check, then Sonnet and a verifier |
| `judge` | a draft and its facts | a sentence-by-sentence verdict | the Mac |
| `extract` | one passage (at most 1,500 words) about one record | candidate facts with verbatim quotes, as JSON | the Mac re-checks every quote with `quote_check.py` and drops failures |
| `translate` | | | **refused**: translation is done only on the Windows laptop |

**Routing.** Orders are written to `to-vast/work/`. `vast_sync.py sync` moves `ext__` and `ident__` orders, and then drafts, to `to-vast2/work/` so that the H100 is filled to 600 waiting orders without taking the first server below 60. The model on both servers is `qwen3.5:35b` (22 GB); the H100's memory leaves room for a larger model, but none is used before it is compared on the same records.

**Pilot rule (doc 92 section 12).** Before any scaling: 10 records under heavy verification, a different agent reading the finished pages. Done for the draft job on 2 Dec 2026; done for the extraction job on 3 Dec 2026 (10 records, 89 facts, all 89 pass `quote_check`, 17 of 20 drafts pass the server's checks, an independent reader found claim-versus-quote errors that the automatic gates miss and they were corrected). The gates miss meaning errors; keep a hand-read sample at every scale.

**Power rule (founder, 3 Dec 2026): a server with no work is stopped; it is started again when a job is ready.** Stop and start are done in the Vast console (Instances page) by the orchestrator, from the founder's logged-in browser, never by a lane. A stopped instance costs only its disk (about 0.056 USD an hour for `vast`, 0.096 for `vast2`) and keeps its model and the bridge clone. Two risks to know: a stopped instance can fail to restart if the host rents its GPU to someone else in the meantime (then a new offer is rented and configured again with the steps in section 9), and the 50 USD cap of `vast2` counts running hours only.

**Measured on 3 Dec 2026:** `vast` about 7 seconds an order for drafts (mean over about 6,400 results), 77% of them passing the automatic checks (4,775 of 6,233 at the 11:15 report) and 85% (17 of 20) in the extraction pilot's draft step; `vast2` not yet measured.

## 6. The Windows laptop

Only translation (rule of 3 Dec 2026: no lane, subagent, local model or Vast order translates). Work comes from `comms/translate-queue/{ur,tr,id,en,fr,es}.tsv` in the bridge, one language completely at a time (the Mac recomputes the list against `origin/main`); Word's document translation is run on files built by `scripts/local-mt/build_gt.py` and imported by `import_gt.py --engine word-windows`; the importer rejects a page whose numbers differ (decade words, calendar conversions and digit scripts are normalised since PRs 8975 and 8981), whose protected tokens are lost or that carries a honorific. Stuck pages go back to the Mac as `laptop-stuck/` for analysis. The laptop's checkout is sparse because one filename in the repository is reserved on Windows. Method and recipes: [doc 63](63-translation-by-document-files.md) and [doc 64](64-translation-by-azure.md).

## 7. Devin and DeepSeek

Both are external agents that follow the packet pipeline ([pipeline.md](../agents/pipeline.md)): they draft packets for their classes, a verifier (a Claude subagent started by the orchestrator, or the other lane) reads them, and they land their own trains and merge their own pull requests (founder, 3 Dec 2026: every lane merges what it raises). Each checks the mailbox every 3 minutes, updates its status file, takes spare work from `WORKQUEUE.md` when idle, and sends every question to `claude`. DeepSeek lives in its own application window on the Mac; until 3 Dec 2026 the orchestrator typed instructions there, since then everything goes through the mailbox.

## 8. Rules that bind every machine

No deploys by any agent (founder, 28 Nov 2026); the terrorist-organisation block and every content rule of `AGENTS.md`; no Qur'an text typed; no honorifics; Arabic parentheses isolated; no secrets in any repository, message or log; the bridge carries text only; one writer per folder; a different agent verifies what a drafter wrote; duplicates become aliases; every decision that is a judgment goes to `DECISIONS.md`; nothing is renamed, dropped or merged without a recorded reason.

## 9. Starting a new rented server (the recipe used on 3 Dec 2026)

1. Rent the offer in the Vast console with the Ollama template (`vastai/ollama`), disk at least 150 GB; the founder approves the exact offer and a hard cap in chat first.
2. Attach a new SSH public key to **that instance** (Instances page, key icon, the instance-only field); connect with `ssh -i <key> -p <port> root@<proxy host>`.
3. On the server: generate a deploy key (`ssh-keygen -t ed25519`), add it to the bridge repository with write access (`gh repo deploy-key add`), `git clone` the bridge into `/workspace/bridge`, set the git identity.
4. Pull the model (`ollama pull qwen3.5:35b`); set `OLLAMA_NUM_PARALLEL`, `OLLAMA_KEEP_ALIVE=24h` in `/workspace/.env` and restart Ollama with `supervisorctl restart ollama`.
5. Create the agent folders `to-<name>/work`, `from-<name>/results`, `comms/to-<name>`; add the name to `SERVERS` in `vast_sync.py` and to `COMMS_REMOTE` in the mirror; register it with `comms.py add-agent <name>`.
6. Start the worker with `WORKER_NAME=<name> WORKERS=<n>`; confirm the heartbeat reaches `status/<name>.md`; run the 10 pilot orders again before queuing more.

## 10. Failure modes met so far

- A feeder that re-queued the same dossiers starved the server: orders refused for too few facts are remembered, and a dossier needs at least 3 facts.
- A pile of ready dossiers is finite: on 3 Dec 2026 the supply of draft orders ran out, and only 36 records had a located source passage for extraction. The remaining pool (about 6,800 name-only matches in `triage/locate-person.tsv`) needs an identity step before extraction; this is why an `ident` job is the next build.
- A single Python process at one order at a time leaves a big GPU mostly idle: the worker runs `WORKERS` orders at once on the H100.
- `pbcopy` without a UTF-8 locale garbles Arabic when text is pasted into a browser; export `LC_ALL=en_US.UTF-8`.
- Gemini's lighter mode answers from memory: require searches and URLs, and ingest `from-memory` rows as leads only.
- A new server's own untracked folders block `git pull`: the Mac creates the folders in the repository, the server removes its local copies first.

## 11. Costs (3 December 2026)

Vast.ai credit seen in the console: 188.37 USD. `vast`: 0.456 USD an hour running. `vast2`: 3.429 + 0.096 an hour running, hard cap 50 USD for the extraction job. The numbers of orders, passes and hours in this document are the day's snapshot; the live ones are in `vast_sync.py report`, `prose-gaps/comms/status/` and the Vast console.
