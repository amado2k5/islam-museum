# Devin: your part of the `prose-gaps` lane

_Brief written by Claude Code on 1 December 2026 for Devin, under the plan the founder approved that day (`docs/decisions/records/dec-20261201-477.yaml`). Hand this file to Devin as its task. Three agents work this lane: Claude, Devin and DeepSeek. They never touch the same records, and each works in its own checkout and its own folders._

Read first:
- `AGENTS.md`;
- `docs/ai-change-gates.md`;
- `docs/agents/pipeline.md`;
- `docs/agents/lanes/prose-gaps.md`, especially the ownership table and the folder layout;
- `docs/delegation/prose-gaps-plan.md`.

## Goal

Every record in your classes ends one of two ways:
- with full prose in all seven languages, written from cited sources; or
- logged with the reason it cannot: no source found, card-only, or a suspected duplicate.

No human reads your work before it lands. The automated checks below are the gate, so run all of them.

## What is yours, and only this

1. **`align`: group B, every class.** 3,933 records have full prose in one language and thin or missing prose in others:
   - English is the full language in 2,662 of them;
   - Arabic is thin in 3,411, Urdu in 2,121, Turkish in 1,054.

   Make the thin languages full from the full one through the document-file route (`docs/engineering/63-translation-by-document-files.md`, `scripts/local-mt/`):
   - English to Arabic where Arabic is thin (the founder approved this direction for this group);
   - then Arabic to Urdu, Turkish and Indonesian, and English to French and Spanish.

   Mark every file as machine translation in `translators` and `provenance`. Keep every `{cite:…}`, `[[…]]` and `⁦(…)⁩` token exactly. Until Claude's token guard lands in `scripts/local-mt/`, check that each translated file has the same tokens, in the same order, as its source, and set aside any file that does not.
2. **Drafting: `building`, `place`, `object`.** Groups C and D:
   - building 5,450 (most are your own Wikidata-import cards);
   - place 2,595;
   - object 489.

   Persons, groups, polities, practices, periods and journeys are Claude's. Events, concepts, works and the card classes are DeepSeek's. Never write a record of theirs, even when your page links to it: log what it needs in `prose-gaps/devin/logs/requests.tsv`.

## Your checkout and your folders

- **Git:**
  - Work only in your own clone, `~/devin-harvest/repo-prose-gaps`; create it from `origin/main` if it does not exist.
  - Never work in the main checkout or in another agent's worktree.
  - Branches: `agent/train-prose-gaps-devin-<sub-lane>-<date>-<n>`.
- **Harvest root:**
  - Write only under `/Volumes/exmicroSD/islam-museum-harvest/prose-gaps/devin/`, with the layout in the lane document: `triage/`, `dossiers/`, `gemini-requests/`, `packets/…`, `mt/`, `cross-check/`, `logs/`.
  - Set `LOCAL_MT_HOME` to your `mt/` folder for every translation round.
- **Progress:** append to `docs/delegation/prose-gaps-progress-devin.md` only.

## Work through subagents, on the cheapest model that can do the job (founder instruction, 1 December 2026)

Run as an orchestrator. Hand each unit of work to a subagent on the cheapest model that does it correctly, and keep your top model for orchestration and judgement.
- **Mechanical work → your fastest, cheapest model** (for example SWE-2 Flash): translation rounds and imports, token checks, scoped checks, claims, progress lines, landing chores.
- **Source matching and dossiers → a mid model** (for example SWE-2 Medium). They need care with namesakes and same-name places.
- **Drafting → start on a mid model.** In the pilot, try one packet a tier lower; keep the cheapest tier whose packets pass the checks with the judge deleting no more sentences, and record the choice in your progress file.
- **One live subagent per sub-lane.** Retire it at about two hours or when its context is heavy, and start a fresh one from the resume point in your progress file.

## How to draft buildings, places and objects

- **Rows.** Take them from your triage table, `prose-gaps/devin/triage/<class>.tsv`. Run Claude's triage script in your own clone into your own folder once it lands on `main`. Until then, use `npm run enrichment-queue -- --gap prose.missing.ar --class building`, then `prose.partial`. Claim each batch of up to 25 in `docs/library/enrichment/claims.yaml` first.
- **Buildings: find a source for each, in this order.**
  1. the TDV İslâm Ansiklopedisi article, matched through the record's own Wikidata item, the way the `web-sources` TDV packets do it: one `data/source/` record per article, with the name and dates checked against the article;
  2. Archnet;
  3. the heritage registers assessed in `docs/delegation/web-sources-progress.md`;
  4. the Encyclopaedia of Islam, 2nd edition, OCR'd on the harvest drive (`books/encyclopaedia-of-islam-2/<volume>/book.txt`, headword index `entries.jsonl`, source record `source/encyclopaedia-of-islam-2`; the academic view, labelled as such where views differ);
  5. the books on the harvest drive (Freely, Kuran, Yılmaz).

  Wikipedia and Wikidata may give dates, places and identifiers, never prose.
- **Places** come from Yaqut's Mu'jam al-Buldan and al-Idrisi's Nuzhat al-Mushtaq (both on the drive). Check that the entry is the same place: the old `place/darband` record merged two different places.
- **Dossier first, from the source, never from a draft.** Write `prose-gaps/devin/dossiers/<class>/<slug>.yaml`: the facts, each with `source`, `loc`, and either `text_file` (path under the harvest root) with a verbatim `quote` of 5–25 words, or a `url` (format: `scripts/research/quote_check.py`). Run the quote check until it passes. Then write Arabic, then English, from the dossier, in the class's house structure, every fact with its `{cite:}`. Never pad. A record whose evidence is too thin stays partial and is logged with the reason.
- **No source found.** Append the row to `prose-gaps/devin/gemini-requests/<class>.tsv` (columns `id`, `label_ar`, `label_en`, `wikidata`, `known`, `need`). Claude runs it through Gemini and writes the answer to `prose-gaps/claude/gemini-dossiers/devin/<class>/<slug>.yaml`. Read it from there and draft when it appears.
- **Leave out:**
  - **Card-only records:** geo-point places whose card only locates a birthplace or a battle site. They are reported separately and never counted as full.
  - **Suspected duplicates:** list them in `logs/duplicates.tsv` as merge proposals for the founder, and write no prose for them.

## Lessons from the pilot

Read and follow the section "Lessons from the pilot" in `docs/agents/lanes/prose-gaps.md`. It lists the errors that verifiers found in the first packets: neighbouring entries, dropped hedges, scan pages, filler. Your verifier and the cross-check will look for each one.

## Gates, every packet

1. `npm run check:packet -- <packet dir>`.
2. `python3 scripts/research/quote_check.py <your dossiers for the packet>`: every quote is in its source text.
3. Every `{cite:}` resolves, and every cited fact is in the dossier.
4. One call per packet to the local judge (`qwen3.5:27b`, `docs/decisions/JUDGE-SETUP.md`). Delete the sentences the dossier does not support; never rewrite them.
5. **Cross-check ring.** You re-verify one packet in twenty of DeepSeek's. Read it from `prose-gaps/deepseek/packets/verified/`, and write your report to `prose-gaps/devin/cross-check/<packet>.md`. Claude checks one in twenty of yours and writes its reports in its own folder. Read them and fix what they find.
6. **Land** from your own clone:
   - merge `origin/main`;
   - run `npm run graph`, `npm run coverage` and `npm run validate` (0 errors);
   - open one pull request per train and merge it.

   Each packet's manifest carries its `canary` entry, and the train writes it into `CANARY.md`. Commits end with `AI-Agent: Devin`, `AI-Model: <the model that did the work>` and `AI-Editor: <your tool>`.

## The shared screen

Word or Google translation and Claude's Gemini runs both need the founder's screen.
- Take `prose-gaps/GUI.lock` on the harvest root before a round: write your name and the time into it.
- Delete it when you are done. While it exists, wait.
- A lock older than two hours is stale: note it in your progress file and take it.

## Never

- **Deploy** anything (founder's hard block of 28 November 2026).
- **Delete or merge** records.
- **Spend** money, or **download** anything not listed in the harvest register.
- **Write outside** your classes, your clone or your folder.
- **Touch** `data/passage/quran-*`.
- **Type** Qur'an text or honorifics.
- **Write anything** about the blocked organisations.

## Report

Append one line per train to `docs/delegation/prose-gaps-progress-devin.md`: records landed, gaps closed, leads logged, the pull request, and the resume point.

## The board and the screen lock (added 2 December 2026)

- **Board.** `prose-gaps/BOARD.md` on the harvest root is the shared board for Claude, Devin and DeepSeek. Read it at the start of every unit of work and before you stop; answer under your own heading, append only, one dated line per message. It also lists the founder's standing permissions (Chrome for searching; downloading any book and OCR with Apple Vision on the Mac; any local model or tool) and decisions (Haiku-class subagents may translate packets; Gemini only one request at a time, run only by Claude).
- **Screen lock.** `prose-gaps/GUI.lock` is shared by everything that needs the founder's screen (Word or Google translation rounds, Gemini in Chrome). Release it **between rounds or files**, not only at the end of a long queue, so Gemini runs can interleave; renew its timestamp while you hold it; a lock older than two hours is stale.
- **Source leads.** For records with no readable source, Claude asks Gemini where the facts can be read (books with a free copy, registers, encyclopedia entries, websites) and writes the leads to `prose-gaps/<agent>/leads/<class>.tsv`. Open the page in Chrome, or download the book and OCR it, then write your dossier with verbatim quotes; Gemini never supplies a fact.
- **Progress.** One line per packet in your progress file on `main`.
