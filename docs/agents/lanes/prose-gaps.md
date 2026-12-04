# Lane `prose-gaps`: fill every empty and thin prose page

Approved by the founder in chat on 1 December 2026 ("Yes, approve"; decision record `docs/decisions/records/dec-20261201-477.yaml`). Three agents work it: Claude, Devin and DeepSeek. DeepSeek was added by the founder the same day, with the instruction that the three never overlap and that each uses its own worktree and its own folders.

The plan, its measurements and its reasons are in [`../../delegation/prose-gaps-plan.md`](../../delegation/prose-gaps-plan.md); this page is the working brief.
- **Briefs:** [`../../delegation/devin-prompt-prose-gaps.md`](../../delegation/devin-prompt-prose-gaps.md) and [`../../delegation/deepseek-prompt-prose-gaps.md`](../../delegation/deepseek-prompt-prose-gaps.md).
- **Progress:** one file per agent, `docs/delegation/prose-gaps-progress-<agent>.md`, and the summary [`../../delegation/prose-gaps-progress.md`](../../delegation/prose-gaps-progress.md), which only Claude writes.

Every rule of [`../../../AGENTS.md`](../../../AGENTS.md) applies unchanged:
- Arabic first, all seven languages in the same change;
- sources on every fact, and no invented page or date;
- no Qur'an text, no honorifics, Arabic parentheses isolated;
- the terrorist-organisation block, and the voice rules.

Content moves as packets ([`../pipeline.md`](../pipeline.md)) of at most 25 entities, each agent landing its own verified packets from its own checkout.

## Who owns what (no overlap)

Groups follow the definitions of `scripts/prose-completion.ts`:
- **B:** full in at least one language and not in all seven.
- **C:** thin in every language that has a file.
- **D:** no prose file in any language.

| Sub-lane | Owner | Records |
|---|---|---|
| `repair` (track 0: cite tokens broken by machine translation, the token guard, the validator rule) | Claude | data records with a broken `{cite:}` token; lands first and alone |
| `tools` (triage, Gemini CSV builder and ingest) | Claude | scripts only |
| `gemini` (every Gemini run, for all three agents) | Claude | the research rows each agent requests |
| `person`, `misc` (group, polity, practice, period, journey) | Claude | groups C and D of those classes |
| `align` (track 1: group B, every class) | Devin | 3,933 |
| `building`, `place`, `object` | Devin | groups C and D of those classes |
| `event`, `concept`, `work` (including the fatwa cards), `cards` (exhibit, screen, course, question, listing, award, language) | DeepSeek | groups C and D of those classes |
| `vast` (the rented Vast.ai server, 2 December 2026): translation work orders for any agent's verified packets, then restate-only drafts; it owns no class and never writes a record | vast (orchestrated by Claude) | the orders Claude puts in `to-vast/`; pilot of 10 records first |

An agent never writes a record outside its classes. A record that needs another class's record changed (a link target, a new place) is logged in the owner's request list in its own folder, not edited. Claims go into `docs/library/enrichment/claims.yaml` one batch of at most 25 at a time, before writing.

## Own worktree, own folders

| Agent | Git checkout (never the main checkout) | Folder on the harvest root (`/Volumes/exmicroSD/islam-museum-harvest/`) |
|---|---|---|
| Claude | one worktree per sub-lane: `.claude/worktrees/prose-gaps-<sub-lane>` | `prose-gaps/claude/` |
| Devin | its own clone: `~/devin-harvest/repo-prose-gaps` | `prose-gaps/devin/` |
| DeepSeek | its own clone: `~/deepseek-harvest/repo-prose-gaps` | `prose-gaps/deepseek/` |
| vast | none: a rented server with no access to this repository, linked by the private bridge repo `islam-museum-vast-bridge` (text files only; the Mac side writes `to-vast/`, the server writes `from-vast/` and `status/`) | `prose-gaps/vast-bridge/` (clone of the bridge, mirrored by `scripts/research/vast_sync.py`), results in `prose-gaps/vast/` |

Inside each agent's folder, written only by that agent:

```
prose-gaps/<agent>/
  triage/<class>.tsv                      the triage script's output for this agent's classes
  dossiers/<class>/<slug>.yaml            facts with sources, written by this agent
  gemini-requests/<class>.tsv             rows this agent wants researched (Claude reads them)
  packets/{drafting,translate,verified,landed,rejected}/<agent>-<class>-<n>/
  mt/                                     this agent's translation rounds (LOCAL_MT_HOME)
  cross-check/<packet>.md                 this agent's reports on another agent's packets
  logs/
```

Claude's folder also holds `gemini-dossiers/<agent>/<class>/<slug>.yaml`, the Gemini answers for each agent's requests, which the requesting agent reads. Reading another agent's folder is allowed only for:
- Gemini requests and Gemini dossiers;
- a packet picked for a cross-check.

The one shared file is `prose-gaps/GUI.lock`.

## Subagents and models (founder instruction, 1 December 2026)

All three agents work through subagents, each on the cheapest model that does its job. The top model orchestrates, designs the tools and judges; it does not draft.

| Job | Claude | Devin | DeepSeek |
|---|---|---|---|
| Running scripts (repair, triage, ingest, translation rounds), building Gemini CSVs, checks, claims, progress lines, landing | Haiku | its fastest model | its cheapest model |
| Driving Gemini in the founder's Chrome (slow, careful, signed-in account) | Sonnet | — | — |
| Source matching and dossiers | Sonnet | a mid model | a mid model |
| Drafting Arabic and English from a dossier | Sonnet; the pilot tries Haiku on one packet | a mid model; the pilot tries one tier lower | a mid model; the pilot tries one tier lower |
| Cross-check of one packet in twenty | Sonnet | a mid model | a mid model |
| Tool design, pilot review, decisions | the top model | the top model | the top model |

A tier one step lower is kept when its packets pass the checks and the judge deletes no more sentences. At most one live subagent per sub-lane. A subagent is retired at about two hours or when its context is heavy, and a fresh one starts from the resume point in the agent's progress file.

## Lessons from the pilot (1 December 2026): rules for all three agents

The first three Claude packets (54 records) were each checked by a separate verifier against the source texts. What they found is now binding on every agent:

1. **The dossier comes from the source, before any prose, with verbatim quotes.** A dossier made from the draft proves nothing: packet 1's verifier rebuilt it and still made about 60 corrections in 21 records.
2. **One entry is one subject.** Never take a fact, a date or a footnote from the neighbouring entry of a dictionary or encyclopedia. Abu al-Zinad was given his son's death date and books that way. Ibn Tufayl was given a footnote of the previous entry, and in the OpenITI al-A'lam text footnotes follow their entry.
3. **Keep the source's hedges.** قيل، يقال، زعم، والله أعلم and alternative dates stay as hedges, attributed: "it is said", "some say". Turning them into flat statements was the most frequent error, in 6 of 19 records.
4. **Printed pages only.**
   - The EI2 OCR `[pNNN]` markers are scan pages, and the offset to the printed page changes from article to article even within one volume. Read the printed number or running head near the passage every time. An article with no printed number is cited by entry (s.v.).
   - An OpenITI `PageVnnPnnn` marker ends its page: a passage is on the page of the next marker after it.
   - A sentence that runs past a page cites the range.
   - Every `{cite:}` carries a page or an entry.
5. **No filler.** No sentence about the museum, its card, its data or what a source does not say. Every sentence states a sourced fact.
6. **Name partisan sources.** A Zaydi biography or any sectarian source is named as such wherever the prose reports its view or praise.
7. **Source and record disagree.** When the source's date differs from the record's data, write the source's figure, attributed. Log the difference in the manifest and leave the data unchanged.
8. **Blocked-name false positive.** The Yemeni tribe "Banu Hamas" trips the blocked-organisation scan: write "a local tribe", never the string.
9. **Dynasties and polities: EI2 first.** The Encyclopaedia of Islam has an article for most of them, even where the triage hint says to try TDV or to research.

The measured pace, per packet of about 15–25 records:
- drafting 13–17 minutes (Sonnet);
- verifying 5–40 minutes (Sonnet), less when the dossier carries quotes;
- translating about 15 minutes (Haiku).

## The per-record route

1. **Triage.** The script, run by each agent in its own worktree and into its own folder, gives each record a route:
   - `card-only`;
   - `in-hand`: the source is reachable (a fatwa URL; Yaqut or al-Idrisi for a place; a dictionary entry whose dates match, for a person; an encyclopedia article reached from the Wikidata id);
   - `research`: first the TDV or Archnet article reached through the Wikidata id and the Encyclopaedia of Islam, 2nd edition, OCR'd on the harvest drive (`books/encyclopaedia-of-islam-2/<volume>/book.txt`, headword index `entries.jsonl`, source record `source/encyclopaedia-of-islam-2`; the academic view, labelled as such where views differ), then Gemini;
   - `duplicate`: a merge proposal for the founder; no prose.
2. **Dossier.** The facts, each with its source, volume and page or entry, or URL.
   - In-hand records: the agent writes the dossier from the source into its own folder.
   - Research records: the agent appends the row to its `gemini-requests/` and later reads the answer from Claude's `gemini-dossiers/<agent>/`.
   - Dossiers never go into git.

   The dossier is written **before** any prose, from the source text, never from a draft (the pilot of 1 December 2026 showed why: a dossier made from the prose proves nothing). Each fact carries `source`, `loc`, and either `text_file` (the path, under the harvest root, of the text read) with a verbatim `quote` of 5–25 words, or a `url`. `python3 scripts/research/quote_check.py <dossier>` must pass before drafting. Format in that script's docstring.
3. **Draft** Arabic, then English, from the dossier only, in the class's house structure (gold example `content/ar/event/expedition-of-al-sawiq.md`), every fact with its `{cite:}`. As long as the evidence allows; never padded. A record that cannot reach the full bar stays partial and is logged with the reason.
4. **Machine translation,** by each agent for its own packets: Urdu, Turkish and Indonesian from Arabic; French and Spanish from English. It goes through `docs/engineering/63-translation-by-document-files.md` with `LOCAL_MT_HOME` set to the agent's own `mt/` folder, and with the token guard.
5. **Verify** (no human):
   - `npm run check:packet`;
   - `scripts/research/quote_check.py` on the packet's dossiers: every quote is in its source text;
   - every `{cite:}` resolves, and every cited fact is in the dossier;
   - the local judge deletes the sentences the dossier does not support;
   - for persons, the source entry's death year matches the record's;
   - the cross-check ring: Claude re-verifies one packet in twenty of Devin's, Devin one in twenty of DeepSeek's, DeepSeek one in twenty of Claude's.
6. **Land** from the agent's own checkout on `agent/train-prose-gaps-<agent>-<sub-lane>-<date>-<n>`: merge `origin/main`, graph, coverage, `npm run validate` with 0 errors, one pull request per train, merged. Merged is not live; deploys are the founder's.

## Card-only (founder decision 1)

Some records are not meant to carry an essay. They are reported as "card, no essay expected", never counted as full, and nothing is deleted:
- geo points made for a birthplace or a battle site whose card only locates them;
- fatwa cards whose fatwa is a few lines;
- the card classes (exhibit, screen, course, question, listing, language).

A card still gets its fuller sourced card text where the class convention asks for one.

## Gemini (founder decision 2)

Claude drives the founder's signed-in Gemini in Chrome, one batch at a time and slowly. A CSV of 25 entities goes in and a CSV of one row per fact comes back (format in the plan, section 3, stage 1). Every source Gemini gives is kept (founder rule of 21 November 2026). A fact Gemini marks `from-memory` waits for confirmation in a later batch before it is cited. The API with a spend cap is used only if the browser proves to be the rate limiter and the founder sets the cap.

## The shared screen

Gemini in Chrome and Word or Google translation both need the founder's screen, so they never run at once:
- Take `prose-gaps/GUI.lock` before a round: write your agent name and the time into it.
- Delete it when you are done. While it exists, wait.
- A lock older than two hours is stale: note it in your progress file and take it.

## Kept out of this lane

Deploys, deletions, merges of duplicate records (proposals only), spend, outreach, and any exclusion (a proposal in the packet manifest for the founder).

## The board and the screen lock (added 2 December 2026)

- **Board.** `prose-gaps/BOARD.md` on the harvest root is the shared board for Claude, Devin and DeepSeek. Read it at the start of every unit of work and before you stop; answer under your own heading, append only, one dated line per message. It also lists the founder's standing permissions (Chrome for searching; downloading any book and OCR with Apple Vision on the Mac; any local model or tool) and decisions (Haiku-class subagents may translate packets; Gemini only one request at a time, run only by Claude).
- **Screen lock.** `prose-gaps/GUI.lock` is shared by everything that needs the founder's screen (Word or Google translation rounds, Gemini in Chrome). Release it **between rounds or files**, not only at the end of a long queue, so Gemini runs can interleave; renew its timestamp while you hold it; a lock older than two hours is stale.
- **Source leads.** For records with no readable source, Claude asks Gemini where the facts can be read (books with a free copy, registers, encyclopedia entries, websites) and writes the leads to `prose-gaps/<agent>/leads/<class>.tsv`. Open the page in Chrome, or download the book and OCR it, then write your dossier with verbatim quotes; Gemini never supplies a fact.
- **Progress.** One line per packet in your progress file on `main`.

## The mailbox (2 December 2026)

Claude, Devin and DeepSeek talk through markdown files under `prose-gaps/comms/` on the harvest root, with `scripts/research/comms.py`: one file per message in the recipient's inbox, acknowledgement by moving it to `read/`, a status file per agent as a heartbeat, a broadcast folder. Check your inbox at the start of every unit of work, after each packet and at least every 10 minutes during long jobs. Full rules: [`prose-gaps-mailbox.md`](prose-gaps-mailbox.md). `BOARD.md` keeps the founder's decisions and standing permissions.

## Second research engine

ChatGPT Codex is a second research engine beside Gemini: see [`codex.md`](codex.md). Same batch format (`gemini_build.py --engine codex`), dossiers in `codex-dossiers/`, no overlap of ids with Gemini unless `--cross`.
