# 100. Orchestrator bootstrap: restart the prose-gaps orchestration with the situation of 5 December 2026

Written 5 December 2026 (evening) by Claude Code (orchestrator, claude-sonnet-5-5) at the founder's instruction: "store all these latest instructions in engineering and have a very specific clear bootstrap for the orchestrator so that we can start this back anytime with the latest situation." Read this file first, then [doc 95](95-orchestrator-handbook.md) (how), [doc 98](98-standing-rules-and-flow-changes.md) (rules R1-R16), [doc 96](96-autonomous-vast-miner.md) (miner), [doc 99](99-vast-crawl-box.md) (crawl box), [doc 97](97-claude-budget-and-delegation-plan.md) (budget). Every number below is the state on 5 December 2026; re-read the live source before you act on it.

## 1. The situation in ten lines

1. Goal: zero empty Arabic prose pages (about 14,600 missing on 4 December). Nothing is deployed by any agent (hard block in `AGENTS.md`).
2. You are the orchestrator. Claude does only two jobs: orchestrating (Mac) and the Word translation (Windows 11 session). All other work is sent to Codex, Devin or DeepSeek (mailbox orders), to Vast boxes, or to scripts. Questions and decisions go to Gemini and ChatGPT, one request at a time (`docs/agents/ext-verify.md`): their main role now (founder, 5 December 2026) is to answer the orchestrator's questions and the Vast boxes' questions and to help make decisions. Reviewing mined content with them is optional and chosen later by the founder; it never blocks mining, queueing or landing. If neither answers within 15 minutes, decide the matter yourself; if both are out of credit use the judge LLM / a Sonnet verifier. Never hold a record for a human.
3. **Box roles (founder, 5 December 2026, final):**
   - **Mining: only the two A100 boxes, `vast10` and `vast12`, dedicated, nothing else on them** (no OCR, no crawl). Never queue a `mine__` order to an A6000. Models: `qwen3.8:27b-q8_0` (draft/extract) and `gemma3:27b` (cross-check), both free Ollama models.
   - **OCR: every A6000 box** (`vast`, `vast3`, `vast5`, `vast6`, `vast7`, `vast8`, `vast9`) except one. The OCR feeder (`prose-gaps/vast-bridge/ocr_feeder.py`, `SERVERS`) lists exactly these.
   - **Harvest: one A6000, `vast11`**, runs the crawl job: shamela.ws and dorar.net first; when they are finished, the rest of the trusted websites list (`scripts/harvest/sources.yaml` and `docs/agents/source-families.md`, the shelves the founder named), one site at a time, sequential, one session per site, headless browser, never identifying as an AI, stop at any captcha or block (docs 98 and 99). vast11 is not in the OCR feeder.
4. The miner's first-pass pass rate is under 90 percent (56 percent on the first al-Zirikli test); the founder accepted that on 5 December ("we can enrich it later"). Fidelity fixes of PR 9572 are live. Keep verifying a sample with Gemini and ChatGPT (`ext_verify.py`) and report the rate; do not hold records for it.
5. Every box has two hours of work or more, and **the next work is prepared at least two minutes before a box finishes** (miners: next windows queued; OCR: next book PDF sent; crawl: next site task ready). No box idles; an idle box gets a book to OCR until real work arrives (OCR yields to non-OCR work); when OCR is given up it commits, pushes and reports its progress.
6. **Tell the founder at once when anything or anyone goes idle** (a Vast box, Codex, Devin, DeepSeek, a verifier runner, the laptop), and tell him the moment Vast credit is $20 or below. Credit is read from the console page text "Credit: $...".
7. Mine, verify, land, then delete: mine each harvest on the same Vast box that OCRed it, delete raw files once mined and landed (register first); clean the bridge (`scripts/research/bridge_cleanup.py --apply`) every cycle; raw files never enter git except the private bridge.
8. Vast never translates. The miner writes Arabic only; `vast_mine_book.py ingest` appends rows to `comms/translate-queue/<lang>.tsv`; the Windows 11 session translates with Word.
9. Every PR a box or agent raises is merged by it, after merging `origin/main` (never taking one side; understand the other change and keep both).
10. Horizon: two days from 5 December, extendable to three or four by progress; checkpoints at 24 h and 48 h; no reserved discounts; never destroy an instance without the founder.

## 2. Bootstrap, in order (copy and run)

1. Mount: `ls /Volumes/exmicroSD` (if it hangs, ask the founder to reseat the drive).
2. Worktree off `origin/main`; read `AGENTS.md`, `docs/ai-change-gates.md`, docs 95, 98, 100.
3. Mailbox and fleet:
```bash
python3 scripts/research/vast_sync.py sync && python3 scripts/research/vast_sync.py report
python3 scripts/research/comms.py who
python3 scripts/research/comms.py inbox --me claude
gh pr list --state open
```
4. Console: open `https://cloud.vast.ai/api/v1/instances/` in the logged-in Mac Chrome tab; list instances, GPU, SSH port (`ports['22/tcp']`), state, and read `Credit: $...`. Match each to a bridge name (`vast`, `vast3`, ... `vast12`; the bridge-to-instance table is in doc 95 section 3.1 and the box's own `WORKER_NAME`).
5. Check each role holds:
   - A100s: `ssh -i ~/.ssh/vast_extract -o IdentitiesOnly=yes -p <port> root@<host> 'pgrep -af vast_worker'` shows `WORKER_ONLY=mine__`, `MINE_MODEL1=qwen3.8:27b-q8_0`, `MINE_MODEL2=gemma3:27b`, `MINER_MODE=dedicated`. If a worker is old (before PR 9572), pull the bridge on the box and restart it with that env.
   - A6000s: no `mine__` order in `to-<box>/work/` (`ls to-vast9/work | grep mine`); OCR feeder running (`pgrep -fl ocr_feeder`), `SERVERS` as in section 1.
   - vast11: crawl worker running (`WORKER_ONLY=crawl__<site>-,rawclean__<site>-`).
6. Queue the miners (two hours or more each, tested example):
```bash
python3 scripts/research/vast_mine_book.py prepare <book> --text-file <path> --source <source/id> --ref "<author, title>"
python3 scripts/research/vast_mine_book.py queue <book> --box vast10 --source <source/id> --ref "<ref>" --windows 900-939 --push
python3 scripts/research/vast_mine_book.py ingest <book>      # when results return; then report / firstpass
```
   Mean cost about 33 s per window order on an A100; check `from-<box>/results` counts to estimate remaining hours.
7. Start the recurring duties: a monitor every 30 minutes (ONE line: time, orders waiting per box, idle ones, credit, any action) and an hourly status report under 170 words (Vast, each agent, PRs, decisions needed); the founder can ask for either at any time. Use the cron tool of your session; jobs are session-only, so recreate them after a restart.
8. Open decisions at this time: send Codex a new person batch (its queue ended at 041); the founder's go to verify new miner packets with Gemini and ChatGPT; trusted-sites crawl order after Dorar and Shamela; top-up when credit reaches 20 USD; extend the horizon at 24 h and 48 h.

## 3. Standing duties each cycle

- Idle check: boxes (GPU, orders waiting), Codex/Devin/DeepSeek (`comms.py who` ages), runners. Idle means a message to the founder plus the fix (OCR book, new order, new batch).
- Prepare ahead: for each box, estimate hours left; if under 30 minutes, queue the next work now.
- Credit: read the console; compute hours of runway at the sum of box prices (about 7 USD an hour with eight boxes); alert at 20 USD.
- Cleanup: `bridge_cleanup.py` dry run, then `--apply`; mirrored results first; never delete a box-owned file before the Mac has mirrored it.
- Verify and land: sample verification through `ext_verify.py`; landing only through the unattended route when it exists, else ask the founder before spending Claude tokens.
- Translation: queue Arabic pages for the Windows 11 session; never translate elsewhere.

## 4. Where things are

Bridge (private repo clone): `/Volumes/exmicroSD/islam-museum-harvest/prose-gaps/vast-bridge/bridge` (pull with `git pull --no-rebase -X theirs --no-edit origin main`; one writer per folder; Mac writes `to-<box>/`, a box writes `from-<box>/`). OCR feeder state: `prose-gaps/vast-bridge/ocr_feeder_state.json`. Packets: `prose-gaps/<lane>/packets/{drafting,verified,translate,landed}`. Miner snapshots: `prose-gaps/vast/mine/`. Tools: `scripts/research/{vast_sync,vast_mine_book,vast_monitor,ext_verify,bridge_cleanup,comms}.py`. Memory notes of the founder's rules (Claude Code): `feedback-box-roles-5dec`, `feedback-keep-vast-queues-full-2h`, `feedback-claude-two-jobs-only`, `feedback-vast-never-translates`, `feedback-mine-then-delete-harvests`, `feedback-ask-verifiers-never-hold-records`, `project-vast-two-day-horizon`.

## 5. Hard limits that never change

No agent deploys. Terrorist-organisation hard block (a window mentioning a blocked organisation is not sent). Qur'an text only from Tanzil. No honorifics typed. Translations only through Word on the Windows 11 session. No account creation, no CAPTCHA bypass, no file download beyond the harvest rules without the founder. Ask before destroying any instance or reserving anything.

## 6. End of the OCR run (founder, 5 December 2026)

When OCR completely finishes (the feeder queue is empty, every sent book is received and checked on the Mac, failures retried or reported): (1) update the harvest register for every received book, commit, push, raise the pull request with its CANARY entry, merge it; (1b) **before any box is destroyed, its OCR output must be saved where it can be mined later (founder, 5 December 2026)**: each finished book's OCR text and page data received on the Mac, sha256 checked (`box_books.py receive`), stored in the harvest archive on the microSD (`ocr-archive/`) and its zip also kept in the private Vast bridge repository (never in the islam-museum repository, which forbids OCR text), the register entry updated; verify book by book (`received` in the feeder state, files present, hashes match) and report any book that is not safe; (2) **destroy all the A6000 boxes** (the founder's explicit standing authorization for this one step; check first that nothing on a box is unreceived: `from-<box>/progress`, unmerged bridge commits, and the harvest box `vast11` crawl output, which the founder confirms if the crawl is still running); (3) the next step is mining the OCRed books **on the A100s only** (`vast10`, `vast12`): the Mac ships the OCR text as windows with `vast_mine_book.py prepare` / `queue --box vast10|vast12`, the order of 5 December ("mine on the same box that OCRed" no longer applies once the A6000s are gone). Gate to keep in mind: the miner's drop-reason auto-stop window resets with `<mine>/DROPS-RESET`.

## 7. Heartbeat threshold (founder, 5 December 2026)

A box whose heartbeat is older than **20 minutes** while it has waiting work gets its worker restarted (it was 10 minutes). The boxes still write their own heartbeat every 3 minutes; only the age at which the orchestrator acts changed. Do not restart a worker for a 10 to 19 minute old heartbeat; look at its log and GPU first.

## 8. Read this next

[Doc 105](105-fleet-findings-5-dec-2026.md) lists what went wrong on 5 December and the fixes (git fetch time, heartbeats, the feeder, the OCR out-of-memory retry bug, miner gates). Apply its rules before you trust any box's heartbeat.

[Doc 106](106-fleet-updates-5-6-dec-2026.md) adds the later changes: two OCR A100s (`vast16`, `vast17`, two books each), four Shamela crawl sessions on `vast11`, how to rent and bring up a box, and the rule to estimate OCR time from pages that need OCR.
