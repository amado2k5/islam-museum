# 96. The autonomous Vast miner: one A6000 that mines OCRed books on its own, under Claude's oversight

Plan written 5 December 2026 by Claude Code (orchestrator), at the founder's request: "set up a model on a single Vast machine to do mining completely on its own without Claude assistance, with Claude oversight as orchestrator, to assist the Claude mining on the Mac; once the process is set up, start a new A6000 for it." Status: plan approved by the request; implementation by a Sonnet agent in a worktree; the machine is rented only when the local tests and the pilot packet are ready (an idle A6000 costs about 0.5 USD an hour). It complements [doc 94](94-machines-private-bridge-and-lanes.md) and the handbook ([doc 95](95-orchestrator-handbook.md)).

## 1. What it is, and what it is not

- **Is:** one rented RTX A6000 (48 GB) running two local models through Ollama and one new worker job, `mine`, that takes an OCRed book (text windows shipped through the private bridge) and returns finished **packets**: dossiers with quote-checked facts, Arabic and English drafts built from those facts only, per-sentence checks by a second model, and a manifest. No Claude call is made for any record.
- **Is not:** a publisher. Nothing the box produces lands without the same independent verification as every other packet (Gemini and ChatGPT through `ext_verify.py`, section 5 of doc 95), and the lander is the only writer to `main`.
- **Assists** the Claude/Sonnet mining on the Mac; it takes the books and classes where the volume is large and the yield per page is predictable (biographical dictionaries, chronicles, geographies); Claude mining keeps the books that need judgment (borrowed or damaged scans, contested topics, modern figures).

## 2. The pipeline on the box (job `mine`)

| Step | What happens | Gate (deterministic unless stated) |
|---|---|---|
| A. Window | The Mac cuts `book.txt` into windows at entry boundaries (dictionary headwords, annal headings, chapter titles; fallback: 600-word windows on paragraph breaks) and writes `windows/<book>/<n>.txt` with the printed page range and a content hash | the Mac computes the printed page of each window (offset tool, doc 95 section 4); a window with unreadable OCR is flagged, not sent |
| B. Extract | Model 1 (Qwen3.5 35B, the model already used on the boxes) lists the entities the window is about (name, class, dates, place, relations) and for each fact a claim and a verbatim quote of 5 to 25 words | `quote_check` against the window text; no honorific, no Qur'an text, no blocked-organisation term, no number in a claim that is not in its quote (the existing `vast_orders_extract.gate()` rules) |
| C. Link | The box holds a compact index of the museum (`museum-index.tsv`: id, class, labels ar/en, aliases, dates, one-line summary) refreshed from `origin/main` by the Mac. Model 1 proposes `match <id>` / `new` / `ambiguous` using name, lineage and dates; identity needs a positive feature beyond the name (the worker's existing rule) | `ambiguous`, or a match whose death or birth year differs by more than 2 years, is never drafted: it goes to a `questions.tsv` that the Mac sends to ChatGPT/Gemini (standing rule: ask the verifiers, do not hold the record) |
| D. Draft | Model 1 restates the surviving facts in Arabic and English in the museum's voice, citing only fact ids (the existing `draft` job shape), with the book's printed page in each cite | token checks (every cite id and number used, no extra), no rulings in the museum's voice (a verb-pattern deny list), Arabic parentheses isolation |
| E. Cross-check | Model 2 (a different family, Gemma 3 27B, both models fit in 48 GB: about 22 plus 17 GB) judges every drafted sentence against its fact quotes: JSON `supported`, `unsupported_claims`, `wrong_names_dates_numbers`, `rules_in_the_museum_voice` (the same schema as the outside verifiers) | only sentences that both pass are kept; a failing sentence is **dropped, never rewritten**; an entity left with fewer than 2 sentences is dropped |
| F. Packet | The box assembles packets of at most 25 entities in the packet layout (`manifest.yaml`, `files/`, `verification/items.tsv` built from the surviving sentences and their quotes) and writes them text-only to `from-<box>/packets/<id>/` on the bridge | manifest records model names, run id, counts at every step and every drop with its reason |

The Mac side (`scripts/research/vast_mine_book.py`): `prepare <book>` (windows, museum index, page offsets), `queue <book>` (orders for the box), `ingest` (pull packets into `prose-gaps/vast/packets/drafting/`, never into `main`), `report` (funnel counts and drop reasons), `questions` (what must be asked of ChatGPT/Gemini).

## 3. Oversight by Claude (the orchestrator)

1. **Pilot rule.** The first book is mined for about 10 records, then verified heavily (Gemini and ChatGPT on every sentence, plus a Sonnet read of 3 packets against the page images). Scale only if the first-pass outside-verifier pass rate is at least 90 percent and no fault is a fabricated claim. Otherwise tighten the gates, not the verification.
2. **Every packet is verified independently** by the outside route before it lands; the box's own cross-check reduces what reaches that route, it never replaces it.
3. **Auto-stop.** The Mac stops queueing for the box when the last five packets' first-pass pass rate falls under 90 percent, when a drop reason spikes, or when the file `STOP-MINER` exists. The founder's hard limits are enforced deterministically and are never delegated to either model.
4. **Weekly shape check by Claude:** the funnel (windows -> entities -> linked -> drafted -> cross-checked -> verified -> landed), the top drop reasons, the identity-question rate, and 10 random landed sentences re-read against their pages. Defect patterns go back into the prompts and the deny lists, as was done for DeepSeek.
5. **Questions go outward.** Identity questions and doubtful facts are sent to ChatGPT and Gemini at once; the local judge is used only if both are unreachable (standing founder rule of 5 December).

## 4. What to build (for the implementation agent)

1. `tools/mine_job.py` in the bridge repository (run by `vast_worker.py` for orders with `"job": "mine"`), reusing the extract, ident and draft functions already in `vast_worker.py`, with Model 2 as a second Ollama call; deterministic gates imported from `scripts/research/vast_orders_extract.py` (copy the gate functions into the bridge tools: the box has no checkout of the museum repository).
2. `scripts/research/vast_mine_book.py` (Mac side) with `prepare`, `queue`, `ingest`, `report`, `questions`; windows and the museum index are text files on the bridge, nothing but text ever leaves the Mac.
3. `scripts/research/test_vast_mine.py`: unit tests for windowing, page offsets, the gates, the funnel counts and the drop reasons, run with canned model outputs (no GPU).
4. A runbook section in doc 95 and the lane document, the canary entry, the harvest-register fields (`mining.state`, `mining.ranges_mined`, `mining.miner: vast-autonomous`).
5. Box setup script `tools/miner_setup.sh`: pull the two models (`ollama pull qwen3.5:35b gemma3:27b`), start the Ollama service with two models resident, start `vast_worker.py` with `WORKER_ONLY=mine__`, start the heartbeat.

## 5. Renting the machine (founder's request; cost)

When the local tests pass and a dry run on canned outputs produces a valid packet: rent one A6000 (same offer class as the existing boxes: about 0.46 to 0.57 USD an hour, direct ssh, 100 GB disk, the `vastai/ollama` template), run `miner_setup.sh`, queue the pilot book. Credit was about 125 USD on 5 December 2026 with six boxes running (about 3 USD an hour): re-read the balance in the console before renting, and stop any box that has no work. Never delete an instance; never exceed the cap the founder set.

## 6. Honest limits

A 35B local model reads Arabic dictionary entries well but links identities worse than Claude: expect a lower yield and many `ambiguous` outcomes; that is the design (they go to the outside verifiers or are dropped), not a failure. Quality is enforced by gates, a different-family second model and the outside verifiers, not by trusting the box. The funnel numbers from the pilot, not this plan, say whether the route is worth scaling.

## 7. Design change of 5 December 2026 (founder): mine where the book was OCRed

Implemented in the bridge (`tools/mine_job.py`, `tools/gpu_lock.py`, `tools/miner_setup.sh`; small hooks in `vast_worker.py` and `ocr_job.py`) and in `scripts/research/vast_mine_book.py` with its tests (`scripts/research/test_vast_mine.py`, 31 tests with canned model outputs).

- **Two routes, one job.** (a) A book OCRed on a Vast box is mined on that box, by every OCR box, after its OCR finishes: the order names `book_dir` (`/workspace/books/<book>`, where `ocr_job.py` leaves `out/<pdf stem>/NNNN.txt`, completed from the PDF's own text layer with `pdftotext`) and the box cuts the windows itself (entry boundaries, fallback 600 words) and measures the printed-page offset from bare page numbers (5 votes and half agreement; otherwise the scan page is cited as `scan p.`). (b) The three dedicated miners (rented later) mine texts that are not OCRed on a box, shipped as windows through the bridge as in section 2. Same gates, same packets.
- **The OCR text is kept until mined.** `ocrclean__<book>` is held back by the worker's order filter until `<book_dir>/MINED` exists (written when the whole book is mined, or when `mine-ranges.json` records the unmined windows, for example under `--limit-windows`); a cleanup order whose mine order has not arrived yet waits a 20-minute grace; `MINE-SKIP` in the folder releases it. Disk on the box stays occupied meanwhile.
- **GPU memory.** The Qari OCR engine and the two Ollama models (about 22 and 17 GB) do not fit together in 48 GB. `/workspace/gpu.lock` (flock, released by the kernel if the holder dies) is held by the OCR engine run and by every mine batch; the OCR job first waits while a local-book mine order is pending on its box; the worker puts `mine__` orders before `ocr` orders; the mine job unloads both models when a batch ends.
- **Index.** The museum index (`museum-index.tsv.gz`, `index` command) and the hashed Qur'an word runs are sent once per box and refreshed; the box builds a shortlist of candidates for each window from them. Records that are not thin (an Arabic or English page of 1,500 bytes or more) are recognised as candidates but never drafted. Entities that the book treats and the museum lacks (`new`) are only listed (`new_candidates`), not drafted: a new record needs seven-language labels and a slug, which is the lander's work.
- **Mac.** `queue <book>` defaults to the box in `ocr_feeder_state.json`; `queue_after_ocr(book)` is the one call the OCR feeder makes after `box_books.py receive`.
