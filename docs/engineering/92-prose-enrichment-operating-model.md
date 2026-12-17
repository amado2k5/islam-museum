# 92. Prose enrichment: the operating model for any orchestrator and any number of agents

Founder's instruction, 2 December 2026: write down how prose enrichment and the communication between agents were run in the first session (the `prose-gaps` lane, decision `dec-20261201-477`), so that it can always be done the same way, **whoever starts or orchestrates the effort, however many agents take part, and whatever kind of agents they are** (cloud models, IDE agents, terminal agents, local models, scripts, humans). This page restates nothing that `AGENTS.md`, `docs/agents/pipeline.md` or the lane documents say; it is the working procedure on top of them. Every figure marked *measured* comes from the first session (1–2 December 2026) and should be re-measured before it is quoted.

## 1. The goal and the unit of work

**Goal.** Every record that takes a prose page (`scripts/prose-completion.ts`: classes award, building, concept, course, event, exhibit, group, invention, job, journey, language, listing, object, period, person, place, polity, practice, question, screen, work) has full prose in all seven languages (ar, en, ur, fr, es, tr, id). *Full* means at least 500 characters of body text and two headings, or 1,500 characters. Cards that are not meant to carry an essay (geo points, short fatwa cards, the card classes) are reported **card-only**, never counted as full and never padded.

**Unit.** A *packet* of at most 25 entities (new source records count) with a manifest (`docs/agents/pipeline.md`). Every packet goes through the same six stages, whoever does them:

| # | Stage | Done by | Gate |
|---|---|---|---|
| 1 | **Triage and claim** | the drafter | the record is not full, not claimed (`docs/library/enrichment/claims.yaml`), not in another agent's packet or request list |
| 2 | **Dossier**: facts with verbatim quotes, written from a source *before* any prose | the drafter | `scripts/research/quote_check.py` passes |
| 3 | **Draft** Arabic, then English, from the dossier only | the drafter | `npm run check:packet` (only the five missing languages may fail) |
| 4 | **Verify** every sentence against the source | a *different* agent | `verifier_agent` set at the top of the manifest; corrections made in place |
| 5 | **Translate** ur, tr, id from Arabic and fr, es from English | a cheap model or the document-file route | token check: same `{cite:}` tokens and link targets as the source, no honorific |
| 6 | **Land**: one train pull request, full `npm run validate` with 0 errors, merge | the lander (any agent that holds the checkout) | `scripts/research/land_train.py` refuses an unverified or incomplete packet |

Nothing is published on a human's read: the gates are scripts and a second agent (`docs/agents/publication-standard.md`).

## 2. Roles (a role is not a vendor)

An agent may hold several roles in one session but never two on the same packet.

- **Orchestrator**: reads this page, measures, assigns classes, keeps the mailbox, starts and stops workers, lands trains, reports to the founder. There is one at a time; a successor starts from section 12.
- **Drafter**: stages 1–3. **Verifier**: stage 4 (always another agent and, where possible, another model; it never trusts the drafter's dossier). **Translator**: stage 5. **Lander**: stage 6. **Researcher**: finds sources (section 8).
- **Cheapest capable model for every job** (founder, 1 December 2026): the top model orchestrates, designs tools and judges; scripts, checks and translation run on the cheapest model that does them correctly; drafting and verifying run on a mid model; a drafting tier one step lower is tried on a pilot packet and kept only if its packets pass the same checks with no more deleted sentences. One live subagent per sub-lane; retire it at about two hours or when its context is heavy and start a fresh one from the resume point in the progress file.
- **Who may translate by model**: Haiku-class subagents may translate whole packets (founder, 1 December 2026), every file marked machine translation by the model that wrote it and not read by a human. The document-file route (`63-translation-by-document-files.md`) remains valid and is better when the shared screen is free.

## 3. Ownership: no overlap, ever

- Split **by class** (and by track inside a class), never by record count: two agents never write the same record. The split of 1 December 2026 was: person, group, polity, practice, period, journey → one agent; building, place, object and the records full in one language only → a second; event, concept, work, the card classes → a third. Re-split whenever the numbers change; write the split in the lane document (`docs/agents/lanes/prose-gaps.md`, ownership table).
- Inside one class, two workers split the queue from opposite ends (top-down and bottom-up) and **claim** ids before writing: `docs/library/enrichment/claims.yaml` for the repository, a per-agent `claims.txt` for agents that do not write to the repository, and every packet manifest. A worker skips any id found in any claim, any manifest (match the id anywhere in the file, including skipped and excluded lists), any request list, `logs/duplicates.tsv` or `logs/founder-decisions.tsv`.
- A page that needs another class's record changed (a link target, a new person) is **not edited**: write the need in your folder's `logs/requests.tsv` or send it to the owner's inbox.
- **Own checkout, own folders** (founder, 1 December 2026): every agent works in its own git clone or worktree (never the main checkout, never another agent's) and writes on the harvest root only under its own folder (section 5). Read-only access to another agent's folder is allowed for cross-checks, packets picked for review, Gemini answers and leads.

## 4. Quality: the rules the verifiers enforce

These were found by verifiers in the first 400 pages. They are rules for every agent in the lane (they are also in `docs/agents/lanes/prose-gaps.md`).

1. **Dossier from the source, before any prose, with verbatim quotes.** A dossier written from the draft proves nothing. Every fact has `source`, `loc`, `text_file` (a path under the harvest root) with a verbatim `quote` of at least eight words, and `anchor` (the entry's headword or a distinctive phrase printed at or before the quote). `quote_check.py` matches at 92% and confirms the quote lies inside its own entry.
2. **One entry is one subject.** Never take a fact, a date or a footnote from a neighbouring entry; a fact goes in only when the source says it of *this* person (not a son, a teacher or a namesake in the same passage). Same-name records are checked against dates and place (the identity gate); a mismatch means skip and log, not write.
3. **Keep the source's hedges** (قيل، يقال، زعم، والله أعلم, "it is said", alternative dates) and the whole attribution chain (A quoting B quoting C).
4. **Printed pages only.** Never a scan page and never a fixed offset. EI2: `scripts/research/ei2_page.py`. OpenITI `PageVnnPnnn` marks the end of its page and can repeat on one page; a passage that runs past a real marker cites the range; an article with no printed number is cited by entry (*s.v.*). Shadharat: the year is the heading above the obituary.
5. **No filler** (no sentence about the museum, its card or what a source does not say); name the subject in Arabic wherever a pronoun could be read two ways; name partisan or sectarian sources as such and attribute every doctrinal claim; no verdict, no honorific, no Qur'an text (verses only as `[[passage/quran-S-A|…]]` links), Arabic parentheticals isolated (`⁦(…)⁩`) in body *and* frontmatter, nothing about the blocked organisations.
6. **Source and record disagree**: write the source's figure, attributed; log the difference in the manifest; leave the data untouched; list it for the founder.
7. **Placeholder summaries** ("Draft card…", "sources not yet checked") are replaced in Arabic and English from verified facts and translated like prose, and the record's review state is set to `published`; stale "needs a second source" notes that the new facts resolve are removed.
8. **Web and Gemini facts** are checked by opening the cited page (section 8): about a quarter failed in the first batches (an author the page does not name, details the page does not carry, unreadable pages). Wikipedia and Wikidata give entity facts only (dates, names, offices, places, family), never prose.
9. **Verifier habits that paid**: re-derive every page from the source; read pronouns ("the aforesaid", "his daughter") against the entry; compare quotes word for word (drafters added or dropped words); never trust a located row (it may point into a footnote block or a neighbouring entry).
10. **Measured error rates** (first session, per verified fact): drafts from texts on the drive about 6% corrected (4–15% by packet); Gemini facts 11–28% removed or corrected; TDV articles read in Chrome about 6–10%; an agent's first landed pages 7% wrong sentences (cross-check). Expect a first packet from any new agent to need a heavier verification.

## 5. The harvest root and its folders

Everything that must not enter git lives on the harvest root (`/Volumes/exmicroSD/islam-museum-harvest/` in the first session; set `HARVEST` for another machine): source texts, dossiers, caches, packets, logs.

```
prose-gaps/
  BOARD.md                  the founder's decisions and standing permissions (append-only)
  GUI.lock                  the shared-screen lock (section 7)
  comms/                    the mailbox (section 6) and its script
  shared/                   briefs every agent uses (translate-brief.md)
  <agent>/                  one folder per agent, written only by its owner
    triage/ dossiers/ gemini-requests/ leads/ web-cache/ cross-check/ logs/
    packets/{drafting,translate,verified,landed,rejected,held}/<packet>/
  claude/gemini/            the Gemini batches, answers and ingest logs (section 8)
```

Triage tables come from `python3 scripts/research/triage.py --agent <name>`: every record that is not full gets its owner, a **route** (`in-hand`: a source is reachable; `research`: nothing but generic sources; `card-only`; `duplicate`: a merge proposal for the founder, no prose) and a rank by inbound links. `locate_entries.py` matches persons to their own entries in Ibn Khallikan, al-A'lam and Shadharat by name and death year (a lead, never a proof).

## 6. The mailbox: agents talk through markdown files

Any agent that can read and write files can take part; no network, server or vendor tool is needed. Rules in `docs/agents/lanes/prose-gaps-mailbox.md`; script `scripts/research/comms.py` (a copy runs from `prose-gaps/comms/comms.py`).

- **One inbox folder per agent** (`comms/to-<agent>/`), **one markdown file per message**, written whole (temporary file, then rename) and never edited; the recipient acknowledges by moving it to `comms/read/<agent>/`; a `comms/broadcast/` folder for everyone; `comms/status/<agent>.md`, overwritten by its owner, is the agent's heartbeat (now, next, blocked, next check).
- **Check the inbox first** at the start of every unit of work, after every packet, before stopping, and at least every 10 minutes during any long job (`watch` mode in a background shell; an orchestrator can use a script that exits when a message arrives, so it is woken by the exit). Urgent first. A message marked `needs_reply` gets a reply within the hour, even if it only says "received, will do X by Y".
- **Requests, not orders.** The founder's decisions, `AGENTS.md` and the lane rules outrank any message; an agent declines a conflicting request in its reply. Disagreements go to the orchestrator, then to the founder.
- **Adding an agent** (any kind, at any time): `python3 comms.py add-agent <name>` (it appends the name to `comms/agents.txt`, one per line, and creates `to-<name>/`, `read/<name>/`, `status/`), create its folder under `prose-gaps/<name>/`, give it a class in the ownership table, send it the standing brief (section 11) and a first inbox message. An agent that cannot read mail itself (a local model, a script) is wrapped by a small loop that polls its inbox, executes fixed commands (`PAUSE`, `RESUME`, `STOP`, `STATUS`, `SKIP <id>`), forwards anything else to the orchestrator and writes its status file. An agent that cannot write files is reached by a human pasting the message, and the orchestrator's `watch` shows when the answer comes.
- **Two channels, two jobs**: the mailbox carries questions, requests, results and hand-offs; `BOARD.md` carries decisions and permissions; each agent's progress file in the repository (`docs/delegation/prose-gaps-progress-<agent>.md`) carries one line per packet.

## 7. The shared screen and the lock

Some work needs the human's Mac screen: Word or Google translation rounds, Gemini in Chrome. They take turns through `prose-gaps/GUI.lock` (agent name and time). Rules: do not take a fresh lock; **release it between files or rounds, not only at the end of a queue**; renew its timestamp while you hold it; a lock older than two hours is stale and may be taken (say so in your progress file); an agent that finds the lock taken waits and polls, it does not override. A long Word queue starves research: batch Word rounds.

## 8. Finding sources for records that have none

1. **On the drive first**: the books and OpenITI texts (al-A'lam, Shadharat, Ibn Khallikan, al-Kamil, al-Muntazam, Muruj, Usd al-Ghaba, al-Isaba, the Encyclopaedia of Islam 2nd ed. OCR with headword index), looked up in `docs/library/harvest-register.yaml` before any new download.
2. **The web in Chrome**: public pages only, one tab, one page at a time, never an account page; TDV İslâm Ansiklopedisi (found through the record's Wikidata item), Encyclopaedia Iranica, Archnet, registers. Copy the page text to `web-cache/<slug>.txt` on the drive and point the dossier at it. A downloaded book is OCRed with Apple Vision and cited by printed page.
3. **Gemini** (a research assistant, never a source of prose; **one request at a time, run by one agent, in the human's signed-in Chrome, Task mode**): (a) *facts batches*: 25 rows in, one CSV out with one row per fact and 13 fixed columns (source, volume, page or entry, URL, quote, confidence, `opened` or `from-memory`), 8–15 facts per record; the ingest keeps every source, holds `from-memory` facts back, re-aligns split columns; every fact is then checked by a verifier opening its page. (b) *Source-discovery batches*: where the facts can be read (books with a free copy, registers, encyclopedia entries, websites, with URLs); the ingest opens every URL and writes the leads to the owning agent's `leads/<class>.tsv`; the owner opens the page or downloads and OCRs the book and writes its own dossier. Scripts: `gemini_build.py`, `gemini_ingest.py`, `gemini_sources.py`; the runner brief is `prose-gaps/claude/briefs/gemini.md` (UI recipe: click Task, "Upload & tools", upload the prompt file, type one line, send, collect with "Copy code" and `pbpaste` because page text truncates). A batch takes 7–22 minutes; the answer's prompt forbids parallel sub-tasks.
4. **Local models** (Ollama on the Mac; the founder allows any local tool): never a source. The `localmodel` agent (`scripts/research/local_draft.py`, pilot of 2 December 2026: about 2.5 minutes a record, about 1 in 6 records skipped, first drafts need the same verifier as any other) reads one dictionary entry at a time. A local drafter is wrapped in a pipeline: extract facts with quotes → script confirms every quote → draft from the confirmed facts only → script checks numbers, names and citations → a different local model judges each sentence and deletes the unsupported ones → the same verifier as everyone else.
5. **The extract job on the Vast server** (3 December 2026, `scripts/research/vast_orders_extract.py`): one passage of at most 1,500 words about one record goes out as an `extract` order; the server returns at most 12 facts as JSON, each with a verbatim quote of at most 25 words; `ingest` runs `quote_check` on every quote against the exact passage sent (saved as `dossiers/_texts/ext/<order>.txt`), drops claims with an honorific, a Qur'an marker, a blocked organisation or a number the quote lacks, flags faith and standing words for the verifier, and refuses a dossier under 3 facts. The match lists it starts from (islamenc `match*.tsv`, `triage/locate-person.tsv`) are leads, not identities: `build` requires `--identity-checked-by` from the agent who read each passage against its record. Pilot numbers: `prose-gaps/vast/extract-pilot-evaluation.md` on the drive.
6. A record that cannot be sourced after these steps is logged as a **lead** with the reason; it is never padded and never written from Wikipedia or Wikidata alone.

## 9. Verification, cross-checks, landing

- **Verifier**: another agent, a mid model, in its own read-only worktree; opens the sources, rebuilds the dossier if it was derived from prose, deletes or corrects, sets `verifier_agent` at the **top level** of the manifest (a nested one is not read by the lander) and writes `checks.verifier_notes`.
- **Cross-check ring**: one packet in twenty of each agent is re-verified by another agent (Claude → Devin → DeepSeek → Claude in the first session); the report is written to the checker's own `cross-check/` folder and its findings are sent to the author's inbox. Pages already landed that are found wrong are fixed by their author first.
- **Landing** (`land_train.py`): refuses a packet without a named verifier or without all seven languages; copies the files; wraps Arabic parentheticals in prose *frontmatter* (`check:packet` reads only bodies); writes the canary entry as a release note of its own under `canary.d/` (since 16 December 2026; it never edits `CANARY.md`) and appends the claim and ledger lines; then `npm run graph`, `npm run coverage`, `npm run validate` (0 errors) and one pull request per train, merged. A source record created for a web page must list itself in its own `sources` (the validator requires it, as the existing TDV records do). Merged is not live: deploys are the founder's alone.

## 9b. Working in parallel without conflicts or waiting (founder instruction, 2 December 2026)

Agents (Claude, Devin, DeepSeek, localmodel, any rented server) must never block or collide with each other.

1. **Disjoint files.** Class ownership (section 3) means no two agents ever touch the same record, so content files never conflict. The only files every agent touches are `CANARY.md`, `docs/library/enrichment/claims.yaml` (append-only) and `docs/coverage.md` (generated). (Since 16 December 2026 a release note is a file of its own under `canary.d/` and only the fold writes `CANARY.md`, so that file is no longer one of them for new work.) Everything else an agent writes is in its own folder, its own progress file, its own `data/_stubs.d/<lane>.yaml`.
2. **Those three files are resolved by rule, never by hand.** `.gitattributes` marks `CANARY.md` as `merge=union` (one line per entry, both sides kept); `claims.yaml` is NOT union-merged (a union merge drops the repeated `state:` and `date:` lines of an entry: it happened twice on 2 December 2026) and `pr_land.py` keeps both sides of its conflict markers instead; `docs/coverage.md` is taken from main and regenerated. `python3 scripts/research/pr_land.py` does the whole sequence: fetch, merge `origin/main`, resolve those three, push, open the PR, squash-merge, retry up to six times as main moves. A conflict in any other file stops the script and is merged by hand, three-way, never overwritten.
3. **Small PRs, merged at once.** Every agent merges its own train PR the moment its checks pass; one train is at most a few packets. A PR left open grows conflicts, so none stays open overnight.
4. **Shared Mac, shared memory.** A full graph build or `validate` wants a 28 GB heap. Run them through `python3 scripts/research/heavy_slot.py -- <command>`: at most three run at once (128 GB), the rest wait their turn instead of failing with out-of-memory. Delete a stale `.cache/graph.json` before a rebuild that dies at any heap size.
5. **A remote worker never lands anything.** A rented server (agent `vast`) only writes to the bridge; the orchestrator mirrors its results into the packet of the agent that owns the class, and that agent's verifier and lander treat them like any other draft. It never waits for a Mac agent: its queue is kept full by the orchestrator, and a failed order is skipped, not retried forever.
6. **No agent waits for another.** Mail, a status file and the claim list replace any request to wait: never stop your lane because a reply is late; take the next item and answer the mail when it arrives.

## 10. Decisions and what always goes to the founder

Everything below is **proposed, held and never decided by an agent**: merging or splitting records (the founder approved Ibn Baz, Selim I and Jalinus on 1 December 2026), publishing a page about a living person whose page rests on reports of legal proceedings, any exclusion, data that cannot be right (a living secretary-general carrying dates of a man who died in 1985), spending money, deploys, downloads outside the harvest register, translation routes. Each goes into `logs/founder-decisions.tsv` with the question, the evidence and its status, and into the orchestrator's report; the answer is copied to `BOARD.md` and the decision ledger (`docs/decisions/`).

## 11. The standing brief for a new agent (paste it, with the mailbox prompt)

1. Read `AGENTS.md`, `docs/ai-change-gates.md`, `docs/agents/content-safety.md`, `docs/agents/pipeline.md`, `docs/agents/lanes/prose-gaps.md`, this page and the mailbox page; read `BOARD.md`.
2. Work in your own clone and your own harvest folder; run triage for your classes; claim before you write; one packet at a time of at most 25 entities.
3. Dossier first, from the source, with verbatim quotes and `quote_check.py` passing; draft Arabic then English; `check:packet`; hand the packet to a verifier that is not you.
4. Use subagents on the cheapest model that does each job; keep the top model for orchestration and judgement.
5. Check your inbox at the start of every unit of work and every 10 minutes during long jobs; keep your status file and your progress line current; release `GUI.lock` between rounds.
6. Never deploy, delete or merge records, spend money, touch `data/passage/quran-*`, type Qur'an text or honorifics, or write about the blocked organisations.

## 12. Starting from nothing: the orchestrator's first hour

1. `git fetch origin`; read the pages in section 11; read `docs/status.md` and the lane progress files.
2. Measure: `npx tsx scripts/prose-completion.ts` (the full/partial/empty counts per language) and `python3 scripts/research/triage.py --summary` (gaps by owner, group and route). Group **B** = full in at least one language but not all seven; **C** = thin everywhere it exists; **D** = no prose in any language. Record the baseline (first session, 1 Dec 2026: 40,797 records; 13,604 full in all seven; B 3,933; C 8,268; D 14,992).
3. Write the ownership table; create the folders, the mailbox (`comms.py`, `agents.txt`), `BOARD.md` and the shared briefs; send each agent its first message.
4. Run a **pilot**: one packet per sub-lane (20–25 records), each verified by a separate agent; measure minutes per stage, tokens and the error rate; fix the briefs from what the verifiers found; only then scale.
5. Keep **every stage running at once**: drafting, verifying, translating and one Gemini request, each on its own worktree; land a train as soon as a few packets are ready; never idle while waiting for the shared screen.
6. Report to the founder after every train: what landed, the measured gaps closed, the error rates, the open decisions. Re-measure before quoting a figure.

**Remote workers (a rented server).** A server that cannot see the harvest root joins through a private bridge git repository: text only, no keys or tokens, one writer per folder (the orchestrator writes `to-<agent>/`, the server writes `from-<agent>/` and `status/`). Register it with `comms.py add-agent <name>`, give it a row in the ownership table of `docs/agents/lanes/prose-gaps.md`, mirror both ways with `scripts/research/vast_sync.py sync` (every few minutes), keep its queue full, and start with a 10-record pilot checked against an existing translation or a verified draft before scaling. The server never pushes to this repository, never opens PRs and never deploys; a different agent verifies and the lander lands. A worker process named `vast_worker` lets the heartbeat report working or idle.

## 13. Rates and limits measured in the first session

One drafting subagent: 13–25 minutes per packet of 20 records; verifying 5–45 minutes (less when the dossier carries quotes); translation by a Haiku-class subagent 8–20 minutes per packet; Gemini 7–22 minutes per 25 records. One Claude chain landed about 60–100 verified, translated records an hour with 5–7 subagents; a document-translation agent closed about 1,070 one-language records in a few hours; a third agent landed a packet of 12–15 pages every 10–15 minutes. The first 1,500 gaps (5.5%) closed in about 12 hours of the first day. **Limits**: Gemini runs one request at a time, so research-only records (about 6,600 at the start) cap a research route near 70–90 records an hour; the shared screen is the second bottleneck; the easy sources run out first (the chronicle and dictionary entries on the drive, then the Encyclopaedia of Islam articles), after which every agent converges on research. Token cost is real (one agent used about 90 million tokens in a few hours); watch it.

## 14. Failure modes and their fixes

| Symptom | Cause | Fix |
|---|---|---|
| An agent's work stalls on translation | the shared screen is held, or no permission for its automation | the cheap-model translation route; release the lock between files |
| A verified packet is rejected by the lander | verifier named inside `checks` or a frontmatter parenthetical unwrapped | top-level `verifier_agent`; the lander wraps frontmatter parentheses |
| `validate` fails on new source records | a record with a provenance block that does not list a source | list the record in its own `sources` |
| Machine translation breaks `{cite:}` tokens | the token word or slug was translated | the token guard (`scripts/local-mt/cite_guard.py`) and the repair script (`scripts/repair/cite_tokens.py`) |
| A dictionary fact is wrong although the quote passed | the quote also occurs in a neighbouring entry | `anchor`; the verifier reads context; rule 2 above |
| Gemini facts that look right are wrong | author or detail invented, page unreadable | open every cited page; prefer TDV, Iranica, EI2 and drive texts |
| Two agents wrote the same record | a claim was missed | claims in the repository and in `claims.txt`; match ids anywhere in manifests |
| `npm run validate` dies with "JavaScript heap out of memory" (the museum is now about 90,000 records and 255,000 prose files; the validator clones the prose cache) | tsx does not pass the heap flag on; run each check as `node --max-old-space-size=28000 --import tsx scripts/<check>.ts` (validate, check-encoding, check-authenticity, check-extremism, check-harvest-register, check-enrichment-register, decisions/check-records, decisions/benchmark, decisions/sweep); the lander runs all nine |
| Nobody answers a request | the agent never reads mail | paste the message once, add "check the inbox" to its per-packet loop, watch its status file |
