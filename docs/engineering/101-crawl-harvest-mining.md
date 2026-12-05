# 101. Mining the crawled harvest (Shamela, Dorar, later sites) on the A100 miners

Design, written 5 December 2026 by Claude Code (orchestrator, claude-sonnet-5-5) at the founder's instruction ("start designing how the mining for crawling harvest would work"). Status: **design, not built**. It changes doc [99](99-vast-crawl-box.md) in one respect: the crawl box no longer mines what it fetched. Founder's rules it rests on (5 December 2026): mining runs only on the A100 miners (vast10, vast12, vast13, vast14, vast15); the A6000 `vast11` harvests; verification by Gemini/ChatGPT is optional; Vast boxes never translate; mine, then delete the raw files; a box is never idle and its next work is prepared ahead.

## 1. The problem

Doc 99 has the crawl box fetch a book and mine it on the same box, with the raw pages never leaving the box. Two rules have moved: no A6000 mines, and the Mac must be able to re-check every quote against the book text before anything lands (for a crawled book today the Mac holds no copy, so the quote check stands "on the box only"). Rates also differ by a factor of five: the crawl fetches one page every 2.5 to 3.5 s, about 1,100 pages an hour, while five A100s mine about 240 windows an hour in total (about 48 each).

## 2. The flow (the box fetches; the Mac routes; the A100s mine)

1. **Crawl (vast11).** Unchanged: one page at a time per site, stop at the first block, title screen, the `NNNN.txt` layout under `/workspace/books/<site>-<id>/out/`. New: the job does **not** write local mine orders (`crawl_job.py` flag `CRAWL_NO_MINE=1`, set in `miner_setup.sh` for `MINER_MODE=crawl`; the vast11 mine worker is already stopped).
2. **Cut windows on the box (CPU only).** After every chunk of fetched pages the job cuts closed windows with `mine_job.cut_windows` (the same code the Mac uses, preset pinned on page 1, last window of a growing book held back) and writes them as **window files** `from-vast11/windows/<book>/w<NNNNN>.json` in the private bridge (text, `page_starts`, `loc_style`, source, source_ref, preset). One writer: vast11 writes only `from-vast11/`. Raw `NNNN.txt` pages stay on the box.
3. **Mirror to the Mac (the quote check comes back).** `vast_sync.py` already pulls the bridge; a new `vast_crawl.py mirror <book>` copies the window files into the harvest drive under `raw/<site>/<id>/windows/` (the place the book's text belongs on the Mac) and builds the one text file the ingest re-gate reads (`quote_check.found` against the concatenated windows). The "box only" caveat in doc 99 disappears: crawled books get the same Mac re-gate as OCR books.
4. **Ship to the miners (the Mac only).** `vast_crawl.py ship <book> --boxes vast10,vast12,vast13,vast14,vast15` turns each mirrored window into the usual `mine__<book>-w<N>` order in the chosen miner's `to-<box>/work/` (round-robin, equal shares, refilled whenever a miner holds under 30 minutes of work: the queue rule). Orders carry `crawled: true`, `source`, `source_ref`, `loc_style`, `window`, `final` (set on the last window once the crawl reports `CRAWLED`). The miners already hold the museum index and run the identical `mine_job.process_window` (entities, relations, prose for thin records, new stubs), so nothing about mining changes.
5. **Ingest and land.** Results come back as always (`vast_sync.py sync`, `vast_mine_book.py ingest`): re-gate on the Mac against the mirrored text, relations validated against `schema/predicates.yaml`, translation-queue rows appended, packets copied to `prose-gaps/vast/packets/drafting`, landed by the lander train. Verification with Gemini/ChatGPT is optional and never blocks.
6. **Delete (mine then delete).** When every packet of the book is ingested, `vast_crawl.py landed <book>` writes `rawclean__<book>` for vast11 (raw pages deleted from the box); `bridge_cleanup.py --apply` removes the window files and finished orders from the bridge; the mirrored windows on the drive are kept until the harvest register entry says mined and landed, then deleted (register first, `docs/library/README.md` deletion gate).

## 3. Flow control (the crawl must not outrun the miners)

Miners are the bottleneck (about 240 windows an hour in total against about 1,100 pages an hour fetched). The unit is **windows shipped but not yet resulted**:

- The crawl pauses when the book's unmined backlog (windows cut minus windows with a result) reaches the cap, which is no longer a per-box 200 but **two hours of fleet capacity (about 500 windows)** across all books; one global counter, computed on the Mac from the bridge (`vast_crawl.py status`) and written to `to-vast11/crawl-budget.json`, which the job reads every poll (30 s).
- The Mac ships windows oldest book first, so a book finishes before the next begins and its raw pages can be deleted early (disk on vast11 is 100 GB, 45 GB free at the time of writing).
- At the measured rate the five miners need about 3 hours per 700 windows; a 500-page book is about two hours of fleet time. The crawl is therefore mostly paused, which is correct: it is gentler on the sites too.

## 4. Choosing what to crawl (value first)

Plan order today is `raw/<site>/fetch-plan.tsv`. Replace it by a score computed on the Mac (cheap, no model): number of museum records that the book's title or author already matches (the museum index), classes with missing prose (building, place, concept, work), and exclusion of what is already held (the skip lists). Highest score first; the title screen and the founder's holds (tafseer, feqhia, hadith search) stay. Dorar sections ship the same way, one section per book id.

## 5. Failure and idempotence

- Order ids are stable (`mine__<site>-<id>-w<N>`): shipping twice is a no-op; a miner that already has a result for the id skips it.
- A block, STOP-CRAWL, a network error: the crawl stops at the next page; closed windows already cut still ship; nothing is deleted; re-queueing resumes from `index.tsv`.
- A miner that goes down: its unshipped share is re-routed at the next cycle (orders without a result and a heartbeat older than 10 minutes move to another miner, as `vast_sync.py` already does for `vast2`).
- Bridge size: window files and orders are deleted by cleanup after ingest, but git history keeps every blob. The bridge repository is private and can be recreated from the live tree when it grows (checked at 1 GB; rotate by cloning to a fresh repository and updating the deploy keys).

## 6. What to build (in this order)

1. `crawl_job.py`: `CRAWL_NO_MINE`, window cutting into `from-vast11/windows/<book>/`, read `crawl-budget.json` instead of the local backlog.
2. `vast_crawl.py`: `mirror`, `ship`, the global budget writer, the score-based queue; `landed` unchanged.
3. `vast_mine_book.py ingest`: use the mirrored text for the crawled-book re-gate (drop the "box only" branch).
4. `bridge_cleanup.py`: delete shipped window files once their results are ingested.
5. Offline tests in `scripts/research/test_vast_mine.py` and a dry run on one small book (about 30 pages) end to end, then Shamela book 1603 (already crawling) as the first real run.

Open questions (decide with the founder): whether the Dorar answers sections are worth mining before the books (they are short, high-signal for concepts); how many pages of one book may be on vast11's disk before the crawl pauses (default 5,000).

## 7. Status, 5 December 2026 (evening): the first version is running

The founder asked for the crawled pages to be shipped to the A100s. Built the same evening in its simplest form (no change to the crawl box): the three finished Shamela books (3,083 pages) were pulled from vast11 to the drive with `rsync` over SSH (`raw/shamela/crawl-<id>/out/`), joined into one `book.txt` with `===== [pN] =====` markers (Shamela reader page numbers), registered in the harvest register (`books:shamela-crawl-20261205`), given source records (`data/source/<slug>-shamela-<id>.yaml`), cut with `vast_mine_book.py prepare ... --offset 0 --loc-style "reader page {p}"` (new option: facts cite "reader page N") and queued to the A100 miners with `queue --box <name> --windows a-b`, five boxes, 1,413 windows. The Mac holds the book text, so the ingest re-gate checks every quote against it. Still to build from section 6: the crawl job cutting windows by itself, `vast_crawl.py mirror` and `ship`, the global flow-control budget and the score-based queue; until then each finished crawl is shipped by hand with the steps above. A bug found on the way: fully vocalised texts (Shamela hadith books) were flagged unreadable because vowel marks counted as noise; `ocr_ok` now ignores them.
