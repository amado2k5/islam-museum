# 98. Standing rules and flow changes (living log)

Kept by the orchestrator. Newest entries last within a day; each entry gives the rule, who ruled and when, and where it applies. A rule here binds every agent from every vendor until the founder changes it; where it differs from an older document, this log is the later word and the older document is updated when its owner next edits it. The handbook ([doc 95](95-orchestrator-handbook.md)) says how to run the orchestration; this log says what changed and why.

## 5 December 2026 (founder, in chat)

| # | Rule | Applies to |
|---|---|---|
| R1 | **No human reads AI-drafted content.** Verification is by two outside verifiers, Gemini and ChatGPT, one request at a time in the Mac browser, through `scripts/research/ext_verify.py` and `docs/agents/ext-verify.md`. The local judge and the Sonnet verifier return only when both services are out of credit or unreachable. | every lane, every packet |
| R2 | **Any question about a record is asked of ChatGPT or Gemini at once; the record is never held.** Judge LLM only if neither answers. | identity doubts, date differences, thin sources |
| R3 | **Mine each harvest directly, then delete its raw files once mined and landed**, after the harvest register entry records it (mining state, ranges mined, sha256 index, restore URL). A book whose mining is partial keeps its text. | website harvests, OCRed books, PDFs when the founder confirms |
| R4 | **An OCRed book is mined on the same Vast box that OCRed it** (the text is already there; nothing is shipped). The box keeps its OCR text until the book carries a `MINED` marker. The three dedicated miner boxes mine texts that are not OCRed on a box (website harvests, OpenITI, the Mac's books), shipped as windows. | Vast boxes, doc 96 |
| R5 | **No Vast box translates or drafts in another language.** Miners write Arabic only, record the translation debt in the manifest, and the orchestrator queues the translation for the Windows 11 Word session (all translation is Word, in that session). | miners, OCR boxes, harvest box |
| R6 | **Every Vast box holds at least two hours of work and is refilled when down to about 30 minutes**; OCR boxes always have the next book sent before they finish; miners get two hours of windows, then another two before the first batch ends. The two extra miners (three in total) are rented only after the first miner is verified producing (first-pass at least 90 percent with both outside verifiers, no fabricated claim). | doc 95 section 3.5, doc 96 |
| R7 | **Credit alert:** tell the founder the moment the Vast credit is 20 USD or below; the console shows it ("Credit: $..."), read it at every monitor cycle. | orchestrator |
| R8 | **Claude does two jobs only: orchestrating (Mac) and Word translation (Windows 11 laptop).** Everything else moves off Claude tokens: mining on Vast, a harvest box set up after the three miners, a token-free verification runner, unattended landing. No new routine Sonnet or Haiku subagent once the replacements work; running subagents wrap up, commit, push, raise and merge pull requests, write a handoff, and stop. Plan: [doc 97](97-claude-budget-and-delegation-plan.md). | orchestrator |
| R9 | **Dorar harvest rulings** (answers to the three questions of the Dorar handoff): (1) a bulk fetch is approved, by browser, never by the API; (2) use only the browser, and do not announce an AI identity; (3) fetching from a datacenter box is allowed only by browsing, and sequentially: one session at a time per website, never simultaneous sessions to the same site. The site's `ai-train=no` and rights reservation are recorded in `raw/dorar/HANDOFF.md`. | the harvest box, the Mac browser |
| R10 | **Stopping rules for every harvest stay absolute** (they are not a way round the site): stop at the first 403, 429, captcha or login wall; never retry, never solve a captcha, never log in, never work round a block; title screen for blocked organisations and for non-Sunni partisan works; raw text only on the microSD or the box, never in git. | all harvesters |
| R11 | **Prompts for external agents (Codex, DeepSeek, Devin) keep them busy for at least three hours**: a queue large enough that they do not stop to ask; classes do not overlap (Codex persons, DeepSeek events/works/concepts, Devin buildings/places/objects). Devin does no translation. | orchestrator briefs |
| R12 | **The enc-family session (islamenc) is stopped**: commit, stop, hand off everything in flight; its work is delegated to the Vast miners. | islamenc |
| R13 | **Every Vast side merges any pull request it raises** (the box workers, the miners, the harvest box and the sessions that drive them): a pull request is never left open. The Vast servers hold a deploy key for the private bridge repository only; they push to the bridge and never open pull requests on the museum repository. Anything a Vast-driven session raises on the museum repository is merged by that session once the gates pass, as `AGENTS.md` already requires of every agent. | Vast boxes, Vast-driven sessions |
| R14 | **Whenever you merge a pull request, check for conflicts and resolve them by understanding the other side's change and keeping both**; never overwrite or exclude another agent's change. Read both versions, find out what the other change does and why, and write the resolution that carries both. Do not resolve a conflict by taking one side wholesale (`git merge -X ours`, `-X theirs`, `git checkout --ours/--theirs`, or deleting the other side's lines), except in a file with a single writer by design (the bridge's status and heartbeat files, where one machine owns each file). Fetch `origin/main` first, merge it into your branch (never rebase a shared branch), re-run the gates after resolving. Example today: the miner pull request and the handbook both added a section 3.4; both were kept and the second renumbered 3.5. | every agent, every merge |
| R15 | **Keep the bridge repository clean: delete finished and mined work from it** (founder, 5 December 2026). `scripts/research/bridge_cleanup.py` (dry run by default, `--apply` to delete, commit and push) removes an order and its result once the result is mirrored on the Mac and, for OCR, the book is received, and for mining, the packet is ingested; orders with no result and results younger than 6 hours stay. Run it every Vast monitor cycle. The first run on 5 December removed about 22,600 files. | the orchestrator, every cycle |
| R16 | **An idle Vast box OCRs a book** (founder, 5 December 2026): any box that goes idle at any time for any reason is given a book to OCR until it gets more work; the OCR yields to real work (mining, crawling, drafting) at the next page batch and resumes afterwards. The box needs the OCR environment (`ocr_setup.sh`), a place in the OCR feeder's `SERVERS`, and the OCR job's yield-to-mine behaviour (doc 96). | the orchestrator at each monitor cycle |

Earlier rules that still stand and were restated today: translations only on the Windows laptop (3 December); no agent deploys anything (28 November); ask Google/Gemini before the founder (2 December); repair defects in passing (2 December); one language first, translate last (2 December); the terrorist-organisation hard block and the other hard limits of `AGENTS.md`.

## The flow, before and after

**Before (4 December):** Sonnet and Haiku subagents on the Mac drafted, mined, harvested, fetched and verified; a Sonnet verifier read every packet; a Sonnet lander ran the gates; Vast boxes did OCR, transcription and drafts; translation by Word on the laptop and by drafts in English/Arabic mixed into packets; questions about a record waited for the orchestrator.

**After (5 December, target state when the build is finished):**

1. **Harvest:** books by OCR on a Vast box; websites by a headless browser on the harvest box (or the Mac browser where the founder says), sequential, one session per site.
2. **Mine:** the same box mines its own OCRed book; the three miners mine other texts; Arabic only, with the two-model cross-check and the deterministic gates; packets come back text-only through the bridge.
3. **Verify:** Gemini then ChatGPT, one request at a time, through a token-free runner on the Mac; items carry a `source_ref` (work, author, volume, page) so attributions can be checked; flagged items get the smallest source-confirmed fix and are re-asked or dropped.
4. **Land:** `land_train.py` unattended, the same gates (validate 0 errors, tests, registers), one pull request, merge.
5. **Register and delete:** the harvest register entry is updated in the same pull request, then the batch's raw files go.
6. **Translate:** the orchestrator queues the pages (Arabic source) in `comms/translate-queue/<lang>.tsv`; the Windows 11 Claude session translates with Word, imports and checks by script (the importer no longer learns an English or copied heading, PR 9511).
7. **Orchestrate:** one-line monitor replies, short status reports, the mailbox, decisions; no routine subagent.

## What changed in the tools on 5 December

- `scripts/research/ext_verify.py`: the external-verifier route (PR 9510); `source_ref` column and chunked re-asks (9521); `decide` reads re-ask answers (9538). First live run: 104 sentences, 34 passed on the first ask because the verifiers could not see the attribution, 79 after the source references were added.
- `scripts/local-mt/import_gt.py` `heading_map` (9511); `scripts/research/comms_bridge.py` pulls by merge (9502).
- The autonomous miner: `scripts/research/vast_mine_book.py`, bridge tools `mine_job.py`, `gpu_lock.py`, `miner_setup.sh` (PR 9537); the Arabic-only change follows.
- OCR: six boxes, the feeder lists all of them (`ocr_feeder.py`), flat-layout PDFs are accepted, the heartbeat shows the true state.
- Handbook (95), miner plan (96), delegation plan (97).

## Pending work in this log's scope

The token-free verification runner; the harvest box; unattended landing; the Arabic-only miner change and its translation-queue rows; the two extra miners after the pilot; the 25 flagged sentences of the 21-person packet; verification of the Dorar (24 concepts) and Rihla (19 entities) packets; the founder's top-up when Vast credit reaches 20 USD.
