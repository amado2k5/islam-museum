# 95. Orchestrator handbook: how to take over the prose-gaps orchestration from the first minute

**Restarting? Read [doc 100](100-orchestrator-bootstrap.md) first (the bootstrap with the latest box roles).** Written 5 December 2026 by Claude Code (orchestrator, claude-sonnet-5-5) at the founder's request, so that any agent from any vendor that is started as the orchestrator knows what to do. Everything dated here is the state on 5 December 2026; re-read the live source named beside it (status files, the console, the mailbox) before you act on a number. It complements [doc 92](92-prose-enrichment-operating-model.md) (the operating model and the lanes) and [doc 94](94-machines-private-bridge-and-lanes.md) (the machines, the private bridge, the mailbox); read those two first, then this.

## 0. Your job in one paragraph

The founder's headline goal is **zero empty Arabic prose pages** (about 14,600 were missing on 4 December: building, work, event, person, place, passage, concept, group, polity). You do not write most content yourself. You keep a fleet busy and correct: external lanes (Codex/ChatGPT, DeepSeek, Devin) draft packets, Sonnet subagents draft and mine, rented GPUs do OCR and drafting, a Windows laptop does all translation, Gemini and ChatGPT in the Mac browser verify, and **you** route work, verify or have verified, land trains, answer the mailbox, keep the Vast boxes from idling, and report. The founder is not a reviewer: no human reads AI-drafted content (founder, 5 December 2026), so the automated gates and the two outside verifiers are the quality bar.

## 1. First 30 minutes (do these in order)

1. Read `AGENTS.md`, `docs/ai-change-gates.md`, `docs/agents/README.md`, `docs/agents/pipeline.md`, `docs/agents/ext-verify.md`, docs 92 and 94, and the memory index of the project if your tool has one.
2. Mount check: `ls /Volumes/exmicroSD` must work (the harvest drive; all raw material, packets and the bridge clone live there). If a plain `ls` hangs, the drive or reader has stalled: ask the founder to reseat it or reboot; do not issue more commands that touch it.
3. One worktree of your own (never the main checkout, never another agent's): `git worktree add -b agent/<name> .claude/worktrees/<name> origin/main`. Merge, never rebase. Commit explicit paths; trailers `AI-Agent:`, `AI-Model:`, `AI-Editor:`; CANARY entry in the same commit; pull requests only (main takes no pushes); you merge your own pull requests after fetching and merging `origin/main`.
4. Read the mailbox and the board: `python3 scripts/research/comms.py inbox --me claude` (use your own agent name if the founder gave you one; add it with `comms.py add-agent`), `comms.py who` (every agent's status and how old it is), and `/Volumes/exmicroSD/islam-museum-harvest/prose-gaps/BOARD.md` (append only).
5. See the fleet: `python3 scripts/research/vast_sync.py sync` then `vast_sync.py report`; `python3 scripts/research/vast_monitor.py --running <names of the boxes the console shows running>` (it syncs, counts waiting orders, prints JSON advice per server); `gh pr list --state open`; `git log origin/main -5`; packet counts per lane: `ls prose-gaps/<lane>/packets/{drafting,verified,translate,landed}`.
6. Start the two recurring duties (section 2) and tell the founder in one short message what you found.

## 2. The two recurring prompts the founder sends

- **VAST IDLE MONITOR** (about every 10 minutes). Reply with ONE line: time, orders waiting per box, any start or stop done. Procedure: read the Vast console in the Mac browser (see 3.2), run `vast_monitor.py`, follow its advice (`STOP` only if a box truly has no work and nothing assigned; read the box's real job first, a harvest or OCR can show low GPU), restart a worker if its heartbeat is older than 20 minutes while it has work (founder, 5 December 2026: 20, not 10). Never rent an instance. Never delete one. The H100 (`vast2`) was destroyed on 4 December on the founder's instruction.
- **15-MINUTE STATUS REPORT** (prose-gaps + vast), under 170 words: (1) Vast: state, GPU use, orders waiting, results, check pass rate, seconds per order, cost; (2) what Claude, Devin, DeepSeek and localmodel each do now; (3) PRs merged or open and what landed; (4) decisions needed from the founder. Say plainly what you could not check. Report only what a command or the console showed you.

## 3. The Vast boxes (state of 5 December 2026)

### 3.1 What runs where

Six rented RTX A6000 boxes (`vast`, `vast3`, `vast5`, `vast6`, `vast7`, `vast8`; instance ids in the console: 63729173, 64095131, 64095494, 64128580, 64166864, 64166877), about 0.46 to 0.57 USD an hour each, credit about 125 USD on 5 December. Roles at that time:

- **OCR of books** on all six: the OCR feeder (below) sends one book to a box at a time, two per box. Arabic books use the Qari engine, other languages Tesseract; only pages without a usable text layer are OCRed.
- `vast` also holds old research orders that need no GPU; `vast6` also ran the IslamHouse harvest (`enc_harvest.py`; QuranEnc finished).
- Assabile download and transcription orders were finished on 5 December.
- Draft orders ran out: every Codex person dossier already has orders or results; more needs new dossiers.

Order files are `<id>.json` under `to-<box>/work/` in the private bridge; results appear under `from-<box>/results/`. "Waiting" in `vast_monitor.py` can include old alternate drafts (`zzalt__...`) that nobody processes: count real work yourself from the folders when the number looks wrong.

### 3.2 Reading and logging into a box

- Open the founder's logged-in Vast console in the Mac browser (`https://cloud.vast.ai/instances/`). From that tab, `fetch('https://cloud.vast.ai/api/v1/instances/', {credentials:'include'})` returns, per instance: `actual_status`, `gpu_util`, `public_ipaddr`, `ports['22/tcp']` (the direct ssh port) and `ssh_host`/`ssh_port` (the proxy). **The direct address works; the proxy often closes the connection.**
- `ssh -i ~/.ssh/vast_extract -o IdentitiesOnly=yes -p <direct port> root@<public ip>`. In zsh keep the options in an array (`K=(-i ... )`; `ssh "${K[@]}" ...`) and use `ssh -n` inside `while read` loops; plain word-splitting breaks them.
- Workers: `/workspace/bridge/tools/vast_worker.py`. `WORKER_ONLY=a__,b__` limits a worker to those order prefixes; `WORKER_SKIP=` excludes prefixes; a worker with neither takes drafts, extraction and identity orders. A box can run two workers (one per kind). A box whose only worker is filtered to Assabile ignores draft orders (this idled five boxes for hours on 5 December).
- OCR environment on a box: copy `/workspace/ocr_setup.sh` and `/tmp/ocr_freeze.txt` from a working OCR box (`vast7` was the first), run `bash /workspace/ocr_setup.sh` (about 10 minutes: tesseract, poppler, a venv with torch 2.14.1 cu126, the Qari model), then start `WORKER_NAME=<box> WORKERS=1 WORKER_ONLY=ocr__,ocrclean__ OCR_PYTHON=/workspace/ocr/venv/bin/python setsid nohup python3 /workspace/bridge/tools/vast_worker.py >> /workspace/worker-ocr.log 2>&1 < /dev/null &`.

### 3.3 The OCR feeder (Mac side)

`<harvest>/prose-gaps/vast-bridge/ocr_feeder.py` keeps each listed box supplied: `SERVERS = [...]` at the top lists the boxes; queue `ocr_need.txt` (the Sunni-screened books still to OCR), exclusions `ocr_exclude.txt`, state `ocr_feeder_state.json` (so a restart continues), log `ocr_feeder.log`; stop it with a file named `STOP-OCR-FEEDER`. It sends with `box_books.py send <id> --skip-layer`, receives finished OCR (`box_books.py receive`, sha256 checked) and deletes the remote branches. A PDF found flat under `raw/library/<category>/` is accepted (fixed 5 December). After a Mac restart the feeder and the comms watcher are not running: restart both. When a box becomes idle, add it to `SERVERS` and restart the feeder; OCR is the standing work for any idle box.

### 3.4 The autonomous miner (doc 96; founder's split of 5 December 2026)

Job `mine` (`tools/mine_job.py` in the private bridge) mines OCRed text on a Vast box, in ARABIC ONLY (all translation is Word on the Windows laptop, founder rule of 5 December 2026), with two local models (Qwen3.5 35B extracts, links and drafts; Gemma 3 27B cross-checks every sentence) and returns packets for the outside verifiers. No Claude call is made for any record. **(a) A book OCRed on a box is mined on that box**, from `/workspace/books/<book>`: `vast_mine_book.py queue <book>` (default box from `ocr_feeder_state.json`) writes one order; the box cuts the windows, measures the printed-page offset, mines under `/workspace/gpu.lock` (OCR and mining never run together; a pending mine order of a book goes before the next OCR), unloads the models after each batch, continues with its own follow-up orders and writes `<book_dir>/MINED` plus `mine-ranges.json`. The worker holds back `ocrclean__<book>` until `MINED` exists (escape: a file `MINE-SKIP` in the book folder), so the OCR text stays on the box until mined. **(b) Texts that are not OCRed on a box** (Dorar, Shamela, OpenITI, Mac texts) are cut by `prepare` and shipped window by window with `queue <book> --box <miner>` to the dedicated miners. Everything else is the same: `ingest` copies packets to `prose-gaps/vast/packets/drafting/` (never to `main`) after a Mac re-gate; `ext_verify.py` (section 5) verifies them; run `vast_mine_book.py firstpass <packet>` after the FIRST `ext_verify.py decide` so the auto-stop rule (last five packets under 90 percent first-pass) can read it; `report` prints the funnel; `questions <book>` writes the identity questions for Gemini and ChatGPT; a file `STOP-MINER` in `prose-gaps/vast/mine/` stops all queueing. `ingest` also appends one translation row per page per language to `comms/translate-queue/<lang>.tsv` (ur, tr, id, en from the Arabic page; fr and es are held in `translation-pending.tsv` until the English page is on `main`, then released by `translation-release`); push them with `ingest --push`. Pilot rule applies: about 10 records, heavy verification, scale only at 90 percent and no fabricated claim. Commands: `prose-gaps/vast-bridge/MINER-SETUP.md`.
### 3.6 The harvest + mine box (doc 99; founder's rulings of 5 December 2026)

One A6000 (`MINER_MODE=crawl`) fetches Shamela books and Dorar sections with a headless Chromium (browser only, one page at a time per site, 2.5 to 3.5 s, stop at the first 403, 429, captcha, login wall or challenge, never retry, title screen first) and mines them on the same box with the `mine` job. Mac side: `python3 scripts/research/vast_crawl.py queue <shamela|dorar> --rows N --box <name> --push`, `status`, then, once `vast_mine_book.py ingest` has taken the packets, `landed <book> --push` (the raw pages are deleted on the box only after that). A block on a site is reported to the founder at once; nothing is queued for it until he touches `crawl/UNBLOCKED-<site>`. Full rules and layout: [doc 99](99-vast-crawl-box.md).

### 3.5 The queue rule (founder, 5 December 2026)

Every Vast box holds at least **two hours of work at all times**; refill it when it is down to about 30 minutes, before it dries out. At each monitor cycle estimate each box's remaining hours (orders waiting times the mean seconds per order; for OCR the pages left divided by the pages per minute the box has achieved) and top it up. OCR boxes: the feeder sends the next book as soon as fewer than two are open on a box, so one book is always waiting behind the one running; keep the feeder running, and prepare the PDFs of the next books ahead of need (check `raw/library/<category>/` has them; a missing PDF fails the send). Miners (doc 96): queue windows for two hours, then another two hours before the first batch ends. When the founder has said to scale (three miners once the first is verified producing), re-read the console credit before each rental and tell him when the runway falls under 24 hours (about 107 USD at 2.95 USD an hour for six boxes on 5 December 2026).

## 4. The packet pipeline in practice (see `docs/agents/pipeline.md`)

Drafter writes `packets/drafting/<id>/` (manifest + files); a **different** agent verifies; only the lander writes to `main`. Per lane the folders are `prose-gaps/<lane>/packets/{drafting,verified,translate,landed}` (the claude lane also keeps `dossiers/`, `triage/`, `logs/`, `briefs/`). Landing: `scripts/research/land_train.py <packet dirs>` on a branch from `origin/main`, then the full gates (`npm run validate` must report 0 errors; if it runs out of memory set `npm_config_node_options=--max-old-space-size=16384`, `NODE_OPTIONS` is ignored), `npm test`, registers, one pull request, merge, then `land_train.py --mark-landed <dirs> <PR>`. Pitfalls met: landing a packet twice overwrote files (never put an already-landed packet in a train; check `packets/landed/`); `git add -u` also stages a working `CANARY.md` you meant to keep separate; `docs/coverage.md` is regenerated, never hand-edited.

**Pilot rule:** a new lane or a new drafter starts with a heavy-verified pilot of about 10 records before anything scales. It paid off twice on 5 December: a pilot of the old Vast "bookmine" dossiers found that half described a namesake (so the other dossiers were identity-screened first, 21 of 83 usable), and the first DeepSeek batch showed the card-only packets were poor while fatwa and tafsir pages were faithful.

**Identity first.** A quote proves a passage exists, not whose entry it is. Before drafting from any dossier built by name matching: compare the entry headword and dates with the record, list duplicates (an alias or a record that already has prose), and keep only matches.

## 5. Verification: Gemini and ChatGPT first (founder, 5 December 2026)

Full runbook: `docs/agents/ext-verify.md`, tool `scripts/research/ext_verify.py` (build, record, decide, reask). Summary: one-line requests of at most 6,000 characters (an Arabic sentence plus only the minimal source sentence), asked of Gemini then ChatGPT, one request at a time, each in a fresh chat in a tab of your own; answers are JSON lists saved verbatim; an item passes only if both say supported, no wrong names/dates/numbers, no ruling in the museum's voice. **Any question about a record goes straight to ChatGPT or Gemini; the record is not held.** The local judge and the Sonnet verifier are used only when both services are out of credit or unreachable. Never sign in, never solve a CAPTCHA. Both services were signed in on the founder's Chrome on 5 December and answered in about 20 seconds.

## 6. Harvesting websites through the Mac browser (dorar.net, shamela.ws, turath.io, later others)

- **Instruction, not assumption.** The founder's instruction (5 December 2026): browse the public website in the Mac browser and take what any public visitor sees; no API; skip any book already held. Read the site's `robots.txt`, terms and content signals first and report them. Stop at the first 403, 429, captcha or login wall; never retry or work around. A site's reservation of rights (dorar.net: `ai-train=no`, all rights reserved; turath.io: the reader text is reachable only through `/api/`, which its robots.txt disallows, so no text was taken) is reported to the founder; do not decide it silently. shamela.ws robots.txt welcomes crawlers.
- **Split the job.** A Sonnet agent does reconnaissance, the gap analysis (titles and authors against the harvest register, the work registry and the drive, including other harvests' indexes), the Sunni-or-neutral and blocked-organisation screening and the priority order, and writes `raw/<site>/fetch-plan.tsv` plus `fetch-notes.md`. A **Haiku** agent then runs the mechanical fetch from that plan. Do not let a weaker model make safety judgments; give it the exact stop conditions and the title screen.
- **Challenge check on visible text and status only.** Cloudflare puts `/cdn-cgi/challenge-platform/scripts/jsd/main.js` in the HTML of every page; matching the HTML for "challenge" stops a run for nothing (it did, on shamela.ws).
- **Getting pages to disk.** `javascript_tool` returns only about 1,000 characters and filters results containing `?`, `=`, `&`. A POST to a local server and a clipboard write hang on browser permission prompts. The working route: collect a book in `window.__x`, trigger one downloaded blob per book into `~/Downloads`, move it into `raw/<site>/<category>/<id>-<slug>/`, write `meta.json` (sha256) and an `index.tsv` row. **The founder must allow automatic downloads for each site** in Chrome: `chrome://settings/content/automaticDownloads`, add the site under "Allowed to automatically download multiple files" (done for dorar.net and shamela.ws). Agents never click permission prompts.
- **Tab discipline.** Every agent creates its own tab and uses only it; never touch another agent's tab or the founder's. One request at a time, 2.5 to 3.5 seconds apart, a background tab is slower (throttling). Close tabs you opened.
- Raw harvests live on the microSD under `raw/<site>/`, never in git; register the claim in `WORK-REGISTRY.md` (append only) before downloading and the harvest register entry in the same pull request as any state change.

## 7. Mine, verify, land, then delete (founder, 5 December 2026)

Mine each harvest directly so the raw files can be deleted: per batch of at most 25 entities: dossier with quote-checked facts (quotes stay on the drive, at most 40 words and never in git) -> prose in the museum's own words cited to the source with entry or page -> verification (section 5) -> landing (section 4) -> update the harvest register (mining state, ranges mined, sha256 index, restore URL) -> **only then** delete that batch's raw files, keeping `index.tsv` and `meta.json`. Never delete before the mined pages are on `main`. The deletion gate for library books and OCR zips in `docs/library/README.md` still applies unless the founder rules otherwise for a specific item. The first pilot is the Dorar creed encyclopaedia (`claude-dorar-aqeeda-1`).

**Books OCRed on Vast follow the same rule (founder, 5 December 2026: "any book that is harvested on Vast, mine it right away, then delete it once mined").** When the feeder has received a book (`box_books.py receive`), queue its mining at once instead of letting it wait: the book-mining orders (`scripts/research/vast_orders_bookmine.py`, results in `from-<box>/results`) or a Sonnet mining agent following `docs/agents/mining-sources.md` and the class guides in `docs/agents/categories/`. The chain per book is the same: dossiers with quote-checked facts -> packets of at most 25 entities -> Gemini and ChatGPT verification -> landing -> the harvest register entry (mining state, ranges mined, `ocr_archive`, sha256 and restore URL such as the archive.org item) updated in the same pull request -> then delete the book's local files (the source PDF, `pages-png/`, `book.txt`, `pages.json`, the OCR output) and keep only the register entry and `meta.json`. "Mined" means the whole book has been read for entities, or the register records which ranges were mined and that the rest was judged not worth mining; never delete a book whose mining is `in_progress`. Trade-off to tell the founder when it matters: the OCR text cost GPU time and cannot be re-read cheaply, so a book whose mining is partial keeps its text until the rest is mined. Count the delete in the harvest register before the files go, so nothing is OCRed twice.

## 8. The agent roster and cost rules

| Who | Gets | Notes |
|---|---|---|
| **Codex / ChatGPT** | Person dossiers by batch via the bridge (`to-codex/work`, `from-codex/results`, `codex_bridge.py`) | Stops at context or credit limits and leaves a handoff note; restart it with the next batch. Its dossiers are leads: identity screen before drafting. |
| **DeepSeek** | Events, works, concepts, cards | Quality differs by kind (section 4); send it the verifier's defect patterns after every batch. |
| **Devin** | Buildings, places, objects (drafting only; no translation) | Had no quota on 4 December, back on 5 December. |
| **Sonnet subagents** (`model: sonnet`) | Drafting, mining, verification fallback, landing trains, reconnaissance | Pass `model` on every spawn; hand mechanical work to Haiku. |
| **Haiku subagents** | Mechanical fetching and the browser verification loop | Only with exact steps and stop conditions. |
| **Windows laptop** | All translation (Word document translation) via the bridge, including the seven-language debt of every mined packet (queue rows written by `vast_mine_book.py ingest`; no Vast box translates) | Ask it, never translate elsewhere (founder, 3 December). It reports counts; answer its questions in the mailbox (it asked about `heading_map` on 5 December; fix merged as PR 9511). |
| **islamenc session** | Encyclopedia of Translated Hadiths/Terms mining (`enc-family`) | Talks to you through the mailbox; sends verification requests with `verification/items.tsv`. |

Founder preferences recorded in memory: one subagent at a time unless he asks for parallel work; cheapest capable model; slow browsing on logged-in accounts; Gemini one request at a time; prompts for external agents must keep them busy for at least three hours with a queue large enough that they never stop to ask.

## 9. Standing rules that bite orchestrators (all in `AGENTS.md`)

No agent deploys anything (the founder starts every deploy). Translations only on the Windows laptop. Terrorist-organisation hard block; Qur'an text only from Tanzil; no honorifics typed; Arabic parentheses isolated; no reserved file names; seven languages for new records (relaxed 2 December: a packet may land in Arabic and English with the translations as the final bulk stage, the lander reports the debt). Public claims must be true: re-read figures from their source and date them. Record every judgment in the decision ledger. Never delete a record or an instance without the rule that allows it; an exclusion is a proposal for the founder.

## 10. Traps we hit (so you do not)

- **Git on the bridge clone.** Every script that pulls the bridge must use `git pull --no-rebase -X theirs --no-edit origin main`. A rebase left the Mac's bridge clone stuck mid-rebase repeatedly, which made every heartbeat look stale and lost Codex messages. If it happens: `git rebase --abort; git reset --hard origin/main` in `<harvest>/prose-gaps/vast-bridge/bridge`. The stale copy `prose-gaps/comms_bridge_live.py` still rebases: do not run it; run `scripts/research/comms_bridge.py watch`.
- **Everything started from a shell dies with the Mac.** After a reboot restart the OCR feeder and the comms watcher; `/tmp` is cleared.
- **The microSD can stall** and wedge every shell command (5 December, about three hours). Symptom: even `echo` times out. Fix is physical (reseat) or a reboot.
- **Orders without their audio** on another box fail; move an order together with the files it needs.
- **A balance step that sends work to a destroyed box** (`vast2` marked paused, not destroyed, in `vast-route.json`) sends orders into the void; check the route file.
- **A filtered worker hides work** (3.2); "GPU 0 percent" with orders waiting means look at the worker's environment, not at the orders.
- **grep is ugrep** on the Mac (bounded repeats fail); verify a "not mentioned" claim with Python.
- **Heavy checks in a chain.** Never pipe a gate through `tail` before a commit in an `&&` chain.

## 11. Where things are

- Harvest drive: `/Volumes/exmicroSD/islam-museum-harvest/` (`raw/`, `books/`, `prose-gaps/<lane>/`, `prose-gaps/comms/`, `prose-gaps/vast-bridge/`, `WORK-REGISTRY.md`, `packets/`).
- Private bridge: `amado2k5/islam-museum-vast-bridge` (text only; deploy keys on the boxes).
- Scripts: `scripts/research/` (`comms.py`, `comms_bridge.py`, `vast_sync.py`, `vast_monitor.py`, `codex_bridge.py`, `land_train.py`, `ext_verify.py`, `quote_check.py`, `gemini_ingest.py`), `scripts/local-mt/` (the Word-translation importer).
- Briefs: `prose-gaps/claude/briefs/`, `docs/delegation/{codex,deepseek,devin}-prompt-prose-gaps.md`.
- Live state: `docs/status.md`, `docs/coverage.md`, `comms.py who`, the Vast console.

## 12. Before you stop

Leave nothing uncommitted or unpushed; no agent of yours running unattended without a note on the board; the OCR feeder and watcher running (or say so); a handoff message in the mailbox for whoever resumes (what is in flight, what is waiting on the founder, the exact next command).
