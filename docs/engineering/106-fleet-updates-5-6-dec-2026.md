# Fleet updates, lessons and new directions, night of 5 to 6 December 2026

Continues doc 105. Orchestrator (Claude, Mac) notes for whoever takes over. Figures are of the evening of 5 December 2026 (Mac local time) and are dated; re-read them from their source before you repeat them.

## 1. What changed in the fleet

- **Five A100 miners** (`vast10`, `vast12`, `vast13`, `vast14`, `vast15`) plus `mac1` (the Mac, own session). Rate about 190 windows an hour for the five; about 12 to 14 hours of work queued (the rest of al-A'lam, windows 2360 to 4375, was queued across the five).
- **Two more A100s rented for OCR (founder, 5 December 2026, in chat):** `vast16` (instance 64333743) and `vast17` (instance 64333758), each to OCR **two books at the same time**. This relaxes the earlier rule "A100s are mining only" for these two boxes only; the five miners stay mining only. When the OCR queue is finished they are the first boxes to be stopped or turned into miners (founder decides).
- **Shamela crawl on `vast11` now runs four browser sessions at once**, four different books (founder, 5 December 2026: "four books in four browser sessions"). This replaces the earlier rule of one page at a time per site; each session still keeps its 2.5 to 3.5 second pause, so the load on the site is four times higher. Any block, captcha or login wall still writes `/workspace/crawl/BLOCKED-<site>` and stops all four sessions. Watch for a block in the first hours.
- **Credit** about $85 at 21:40 with a burn of about $11 an hour before the two new A100s (about $13.5 an hour after). Tell the founder at $20.

## 2. How the new pieces work

- **Several crawl sessions per site.** `crawl_job.py` `Site` reads `/workspace/crawl/SESSIONS` (1 to 4, default 1) and takes the first free lock `shamela.lock`, `shamela-2.lock` ... `shamela-4.lock`. `vast_worker.py` makes every side worker claim an order with a flock `/workspace/crawl/claim-<order>.lock` (crawl and ocr orders), so two workers never take the same book. Start extra workers with the same command as the first (`WORKER_ONLY="crawl__shamela-,rawclean__shamela-"`); `miner_setup.sh` does it with `CRAWL_SHAMELA_SESSIONS=N`.
- **Two OCR workers on one box.** Two `vast_worker.py` processes, `WORKER_ONLY=ocr__,ocrclean__`, each with its own `GPU_LOCK=/workspace/gpu-a.lock` and `gpu-b.lock` (otherwise the one lock serialises them) and the same claim flock. The feeder's `WANT = 2` then fills both. Script: `ocr_workers.sh <name>` (scratchpad copy in the bridge `tools/` once committed). Not yet proven on a long book: check for out-of-memory in `worker-ocr-a.log` and `worker-ocr-b.log`; if two Qari jobs do not fit in 80 GB, run one.
- **Renting an A100 from the console** (founder says go first): `https://cloud.vast.ai/create/` with the filter `gpuModelNames=a100Pcie,a100Sxm`, 100 GB disk, price at most $2, template vastai/ollama; pick reliability 99 percent or higher. The instance list only shows the SSH details in the "SSH connection" dialog of each card (direct `ssh -p <port> root@<ip>` once the box is running, the proxy `ssh5.vast.ai` before that). The console API refuses the browser session (needs an API key), so ports are read from that dialog.
- **Bringing a box up:** `box_boot.sh <name>` creates the box's deploy key and prints it; the Mac adds it with `gh api repos/amado2k5/islam-museum-vast-bridge/keys -f title=deploy-<name> -f key=<pubkey> -F read_only=false`; then `ocr_a100.sh <name>` (clone, main-only refspec, identity hook, `ocr_setup.sh` with the frozen package list `ocr_freeze.txt`); then the OCR workers; then add the box to `SERVERS` in `ocr_feeder.py` and `vast_sync.py`.

## 3. Fixes

- `tools/miner_setup.sh`: a dedicated miner now restarts a running Ollama that lacks `OLLAMA_KEEP_ALIVE=-1` (read from `/proc/<pid>/environ`) with `OLLAMA_MAX_LOADED_MODELS=2 OLLAMA_KEEP_ALIVE=-1 OLLAMA_NUM_PARALLEL=1 OLLAMA_CONTEXT_LENGTH=16384`, and sets the main-only fetch refspec. The template box starts Ollama with none of these, and windows took 75 to 214 seconds instead of 40 to 100.
- `bridge_cleanup.py --apply` run every monitor cycle (rule R15).
- `vast_monitor.py` crashes with `KeyError: 'vast7'` when given the full box list (its counts table lacks the box): use `chk_idle.sh`-style checks until it is fixed. Open.

## 4. Lessons

1. **Estimate OCR time from the pages that need OCR, not the pages in the book.** `box_books.py queue` shows pages minus `ocr_pages`; the sender (`--skip-layer`) drops pages that already carry a text layer. Fi Zilal showed 4,745 pending and was 365 on sending; Sahih Muslim and Sahih al-Bukhari had nothing to OCR. A finish time of 8 hours became 6 once the real figures were used. Use `book_info(reg[book], True)` (`need_ocr`) for the real count, and the box's `out/` file count for progress (the bridge `progress` files do not exist while a book runs).
2. **Messages without `--needs-reply` were never read.** The laptop worker's two reports waited 10 hours. Read every file in `comms/to-claude/` each cycle, flag or not.
3. **A background watcher dies silently.** The idle watcher expires every 30 minutes; re-arm it each cycle.
4. **Check the box, not its heartbeat.** The crawl log showed "complete" while the next book was running; the real state is in `/workspace/books/<book>/index.tsv` (rows) against `meta.json` `pages_expected`.
5. **Shell traps:** `set -- $var` does not split in zsh (use `#!/bin/bash` scripts for loops over boxes); `sed -i` on macOS needs an empty suffix argument and a failed `sed` in an `&&` chain silently skips the commit; a heredoc given to `ssh` in a loop eats the loop's stdin (use `ssh -n`).
6. **A box that pushes constantly makes the bridge reject your push** ("cannot lock ref"): retry `pull --no-rebase -X theirs` then `push` a few times; never force.
7. **A worker re-execs onto new code after an order.** Env set at start survives the re-exec, so behaviour that must change for a running worker has to come from a file (`SESSIONS`) or from the code itself, not from a new environment variable.

## 5. Decisions taken on the founder's behalf (reversible)

- **Stale translations** (laptop worker, 5 December 2026, question in `comms/to-claude`): do not re-translate pages whose source changed since their translation while the miners are still editing; first finish held and rejected pages, then re-translate in the order person, place, event, concept, object, newest edit first, one language at a time, after mining pauses. The laptop was told in the reply of 21:24.
- `npm run validate` on main at `f554dc513ca`: 91,759 entities, 355,113 prose files, 0 errors, 8,159 warnings; extremism 0 errors; harvest register 1,234 entries 0 errors.

## 6. Next

- Bring `vast16` and `vast17` to OCR (clone, `ocr_setup`, two workers), add them to the feeder and sync lists, and check memory with two books.
- Ship the finished crawled Shamela books to the A100s as windows (nothing from the crawl is mined yet) and queue 14 more books on `vast11` as the four sessions drain.
- Refill `mac1`'s queue from its own session; fix `vast_monitor.py`.
- When OCR ends: register PR, then stop `vast16` and `vast17` or turn them into miners, destroy the A6000s per doc 100 section 6.

## 7. End-of-credit plan (founder, 6 December 2026: "plan that this is the last credit we will have")

Credit was $55 at about 00:15 on 6 December with 13 machines (seven A100, five A6000 OCR, vast11 crawl): a burn of about $12.5 an hour, so about 4.4 hours to zero and about 3.4 hours to a $12 floor. Every machine must have its work saved before the money ends, because a box that runs out of credit is stopped and its disk is lost. The thresholds below are read from the console credit, not from the clock; the hourly and half-hourly monitors check them.

| Credit | Action |
|---|---|
| $40 | No new rentals or experiments. Re-read what is open (OCR parts, mine queues, crawl). Tell the founder the plan is running. |
| $30 | The OCR feeder sends nothing new. Anything that cannot finish by $16 at its box's real rate (A6000 about 300 pages an hour, A100 about 230) is split across free boxes now or left for a later credit; its books stay pending in the register. Finished A6000s are destroyed as they finish (standing order). |
| $20 | Tell the founder at once (rule R7). Crawl: no new Shamela books on vast11; the four sessions finish their pages. |
| $16 | **Cut-off.** Stop queueing. On every miner: let the current window finish, then `git add`, commit and push the box's bridge folders, check `git log origin/main..HEAD` is empty. OCR boxes: a book that finished is received on the Mac; a book that did not is recorded as pending (its finished pages are not usable until the order ends, so a part still running at the cut-off is lost: this is why long books were split). vast11: pull the crawled pages to the Mac drive with `rsync` (`raw/shamela/crawl-<id>/`) before anything is destroyed. |
| $14 | Mac: `vast_sync.py sync`, `vast_mine_book.py ingest --push`, land the packets through the usual train (PRs merged by the lander), run the register PR for every received book, merge. |
| $12 | Destroy the boxes one at a time after the box's last push and the Mac's confirmation: A6000s first, then the A100s, vast11 last (only after its pages are on the drive). Remove each from the feeder, `vast_sync.py` and the idle watcher. Report the final state to the founder: windows mined, packets landed, books OCRed and still pending, pages crawled, money left. |

The boxes hold no clone of the museum repository: they push to the private bridge repository (straight to `main`, there is no pull request there), and the Mac raises and merges every museum pull request (packets by the lander, the register by a docs PR). "Commit, push, raise the pull request and merge" therefore means: each box pushes the bridge, the Mac ingests and merges.

Open risks at the time of writing: Dhakhira with Tarikh al-Hukama on vast8 (about 8 hours at 315 pages an hour), Sezgin on vast6 (about 5 hours) and Sunan Ibn Majah on vast5 (about 5 hours) cannot all finish before the cut-off at the current rate; Zad al-Masir was split into four parts on vast16, vast17, vast13 and vast15 (`--part K/N`, ids `zad-masir--pK`, about 3.6 hours) for that reason. If two of the three long books are not finished by $30, split them the same way on the free A100s.

**Final step, founder's instruction of 6 December 2026:** when the credit runs out, destroy every Vast machine, the entire set (all A100s, all A6000s and `vast11`), so that no storage or other charge follows later. This is the founder's explicit standing authorization for that last step only, and it overrides the earlier rules "never destroy A100s" and "vast11 is never destroyed". Order: each box pushes its bridge folders and the Mac confirms; `vast11`'s crawled pages are copied to the Mac drive first; then destroy (never stop: a stopped instance still bills for its disk), box by box, and finish by reading the console to confirm the instance list is empty and the credit no longer falls. If the credit reaches zero before the sequence is done, destroy in this order of least to most unsaved work: boxes with nothing unpushed, then miners, then OCR boxes mid-book, `vast11` last.

## 8. Outcome of the last credit (6 December 2026, about 04:00)

All Vast instances were destroyed in order (A6000 OCR boxes, then the OCR A100s, then the miners, `vast11` last), each after a final commit and push to the bridge and the Mac's confirmation; the console shows zero instances and $14.27 of credit was left unspent. What is saved and where:

- **OCR:** 158 of 164 sent books and parts received. Zad al-Masir was OCRed in four parts on four A100s (`--part K/N`). Not finished, with their pages stored on the drive and listed in `prose-gaps/vast-bridge/ocr_partial.json`: Tarikh Turath al-Arabi (Sezgin), Dhakhira, Sunan Ibn Majah, Tarikh al-Hukama, Muqaddima Ibn Khaldun. Every box committed its finished pages to the bridge every ten minutes (`ocr_checkpoint.sh`, page ranges in the commit message), the Mac stored them (`ocr_salvage.py`), and `box_books.py need_pages` skips stored pages, so a later OCR continues where it stopped.
- **Mining:** 46 packets ingested to `prose-gaps/vast/packets/drafting` and handed to DeepSeek to land; about 1,600 al-A'lam windows stay queued in the bridge, unmined.
- **Crawl:** 25 Shamela books are on the drive in `raw/shamela/crawl-<id>/` (not yet shipped for mining).

Lessons added: a Qari OCR of a book that already had a 3 December Tesseract text was discarded by `receive` ("never overwrite", fixed: the Qari pages are kept in `ocr-vast-qari/`); a result file can go missing while the branch is intact (rewrite it from the branch manifest); an OCR worker left on a miner re-ran finished books and blocked mining; a stale `pgrep -f` pattern matches its own ssh command.
