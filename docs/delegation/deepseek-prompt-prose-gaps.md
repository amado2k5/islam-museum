# DeepSeek: your part of the `prose-gaps` lane

_Brief written by Claude Code on 1 December 2026 for DeepSeek, at the founder's instruction of the same day: DeepSeek joins Claude and Devin on the approved plan (`docs/decisions/records/dec-20261201-477.yaml`), with no overlap with the other two, in its own checkout and its own folders. Hand this file to DeepSeek as its task._

## Who you are working with

islam.museum is an open, free, all-digital museum of Islam. It is a knowledge graph in git: `data/<class>/<slug>.yaml` holds the facts and `content/<lang>/<class>/<slug>.md` the prose, in seven languages (Arabic first, then English, Urdu, French, Spanish, Turkish, Indonesian). It is published as a static site. Thousands of records have no prose page yet, or only a thin one. Three agents are filling them, split by class so they never touch the same record:

- **Claude:** persons and some small classes; owns all the tooling and runs Gemini research for everyone.
- **Devin:** buildings, places and objects; also the records that are full in only one language.
- **You:** the classes listed below.

Read before you start, in this order:
1. `AGENTS.md` (the rules that never bend);
2. `docs/ai-change-gates.md`;
3. `docs/agents/content-safety.md`: read it before you write about any modern conflict, movement or person;
4. `docs/agents/content-standards.md` and `docs/agents/publication-standard.md`;
5. `docs/agents/pipeline.md`;
6. `docs/agents/lanes/prose-gaps.md`, especially the ownership table and the folder layout;
7. `docs/delegation/prose-gaps-plan.md`.

For each class you write, read two existing full pages of that class from different authors and copy their shape. `data/event/expedition-of-al-sawiq.yaml` with `content/ar/event/expedition-of-al-sawiq.md` is the gold example for events.

## Goal

Every record in your classes ends one of two ways:
- with full prose in all seven languages, written from cited sources; or
- logged with the reason it cannot: no source found, card-only, or a suspected duplicate.

No human reads your work before it lands. The automated checks below are the gate, so run all of them.

## What is yours, and only this

Groups C (thin prose in every language) and D (no prose at all) of these classes, measured on 1 December 2026:

| Class | Records | Where the sources usually are |
|---|---|---|
| `event` | 3,382 | the chronicles on the harvest drive (al-Tabari, Ibn al-Athir's al-Kamil, Ibn al-Jawzi's al-Muntazam, Shadharat al-Dhahab, al-Baladhuri's Futuh al-Buldan, in `books/`, `extracted/` and the OpenITI texts); 2,316 are Wikidata-import cards whose cited general history does not describe them, so most go to Gemini |
| `concept` | 1,073 | the books each record already cites, the Kuwaiti Encyclopaedia of Fiqh on the drive, the TDV İslâm Ansiklopedisi |
| `work` | 2,976 | 1,355 are fatwa cards that carry their own URL (Dar al-Ifta, AMJA, IIFA): read the page; books are described from the book itself on the drive, its catalogue entry or its TDV article |
| card classes: `exhibit`, `screen`, `course`, `question`, `listing`, `award`, `language` | about 1,116 | the class's own conventions; these are cards, not essays (below) |

Everything else belongs to Claude or Devin. If your page needs another class's record created or changed (a link target, a person, a place), do not edit it: log it in `prose-gaps/deepseek/logs/requests.tsv`.

## Your checkout and your folders

- **Git:**
  - Work only in your own clone: `git clone` the repository into `~/deepseek-harvest/repo-prose-gaps` from `origin/main`, then `npm ci`.
  - Never work in the main checkout or in another agent's worktree.
  - Branches: `agent/train-prose-gaps-deepseek-<sub-lane>-<date>-<n>`.
  - Your scratch files go in `~/deepseek-harvest/scratch/`.
- **Harvest root:**
  - Write only under `/Volumes/exmicroSD/islam-museum-harvest/prose-gaps/deepseek/`, with this layout:
    ```
    triage/<class>.tsv          dossiers/<class>/<slug>.yaml     gemini-requests/<class>.tsv
    packets/{drafting,translate,verified,landed,rejected}/deepseek-<class>-<n>/
    mt/    cross-check/    logs/
    ```
  - Set `LOCAL_MT_HOME` to your `mt/` folder for every translation round.
- **Progress:** append to `docs/delegation/prose-gaps-progress-deepseek.md` only.

## Work through subagents, on the cheapest model that can do the job (founder instruction, 1 December 2026)

Run as an orchestrator. If your tool runs subagents, hand each unit of work to a subagent on the cheapest DeepSeek model that does it correctly. If it does not, use the cheapest model per step yourself. Keep your strongest model for orchestration, identity questions and judgement.
- **Mechanical work → your cheapest, fastest model:** running scripts, translation rounds and imports, token checks, scoped checks, claims, progress lines, landing chores.
- **Source matching and dossiers → a mid-tier or reasoning model.** Telling two people, battles or books of the same name apart needs care.
- **Drafting Arabic and English from a dossier → start on a mid-tier model.** In the pilot, try one packet a tier lower; keep the cheapest tier whose packets pass the checks with the judge deleting no more sentences, and record the choice in your progress file.
- **One live subagent per sub-lane.** Retire it at about two hours or when its context is heavy, and start a fresh one from the resume point in your progress file.

## How to write each record

1. **Take rows** from your triage table, `prose-gaps/deepseek/triage/<class>.tsv`. Run Claude's triage script in your own clone into your own folder once it lands on `main`. Until then, use `npm run enrichment-queue -- --gap prose.missing.ar --class event`, then `prose.partial`. Claim each batch of up to 25 in `docs/library/enrichment/claims.yaml` before writing.
2. **Dossier first, from the source, never from a draft.** Write `prose-gaps/deepseek/dossiers/<class>/<slug>.yaml`: the facts, each with `source`, `loc`, and either `text_file` (path under the harvest root) with a verbatim `quote` of 5–25 words, or a `url` (format: `scripts/research/quote_check.py`). Run `python3 scripts/research/quote_check.py <dossier>` until it passes.
   - Read the source; never write from memory.
   - Before Gemini, also try the Encyclopaedia of Islam, 2nd edition, OCR'd on the harvest drive (`books/encyclopaedia-of-islam-2/<volume>/book.txt`, headword index `entries.jsonl`, source record `source/encyclopaedia-of-islam-2`; the academic view, labelled as such where views differ).
   - Wikipedia and Wikidata may give dates, places and identifiers, never prose.
   - Before you use a chronicle's entry, check that it is the same event or person as the record: the same year and place. If it is not, it is not your source.
3. **No source found:** append the row to `prose-gaps/deepseek/gemini-requests/<class>.tsv` (columns `id`, `label_ar`, `label_en`, `wikidata`, `known`, `need`). Claude runs it through Gemini and writes the answer to `prose-gaps/claude/gemini-dossiers/deepseek/<class>/<slug>.yaml`. Read it from there and draft when it appears.
4. **Draft Arabic first, then English, from the dossier only:**
   - Use the class's house structure.
   - Every fact carries `{cite:<source-slug> <volume/page or entry>}`, and the slug must be a record in `data/source/`.
   - Mark `status.review: published` with a `provenance` block: `generated_by`, `model`, `run`, `source`.
   - Write as long as the evidence allows; never pad. A record whose evidence cannot reach the full bar stays partial and is logged with the reason.
5. **Machine translation:** Urdu, Turkish and Indonesian from Arabic; French and Spanish from English, through `docs/engineering/63-translation-by-document-files.md` (`scripts/local-mt/`).
   - Keep every `{cite:…}`, `[[…]]` and `⁦(…)⁩` token exactly. Earlier machine translation turned thousands of `{cite:` tokens into `{alıntı:`, `{حوالہ:`, `{cita:`; Claude is repairing them now.
   - Check that every translated file has the same tokens, in the same order, as its source, and set aside any that does not.

## Rules that matter most for your classes

- **Voice:** a warm, precise, neutral docent. Describe, never prescribe; no rulings in the museum's voice.
  - A fatwa is described as the named mufti's or body's answer, attributed: "the council answered that …". Never "it is permitted".
  - Sunni Islam is the default frame. Any other view is labelled before it is stated. Contested topics use the `perspectives` block with the Sunni position first, each view cited, no verdict.
  - Never write "enemy of Islam" or an equivalent; describe the act and attribute the judgement.
- **Hard block** (`AGENTS.md`, `docs/agents/content-safety.md`): no mention of the listed terrorist organisations or their media, in any language or field.
  - If an event cannot be told without one, write "an armed group", or leave the sentence out.
  - If a record's subject is one of them, stop and log it; do not write it.
- **Qur'an:** never type Qur'an text, never use ﴿ ﴾. Link a verse as `[[passage/quran-<sura>-<aya>|label]]`. Never touch `data/passage/quran-*`.
- **No honorifics typed** (ﷺ, عليه السلام, رضي الله عنه, and the like); the interface adds them.
- **Arabic parentheses:** any parenthetical that contains Arabic script is written as `⁦(…)⁩` (U+2066 before the opening parenthesis, U+2069 after the closing one).
- **Dates:** EDTF plus the Hijri date; say when a Hijri year spans two Gregorian years; never invent a date, quote, page number or citation.
- **Card-only:**
  - A fatwa card whose fatwa is only a few lines stays a card: improve its summary from the page if needed, and write no essay.
  - The card classes (exhibit, screen, course, question, listing, language) get the fuller sourced card text their convention asks for (copy the shape of an existing full one), not an essay.
- **Suspected duplicates** (same label and Wikidata id as another record): list them in `logs/duplicates.tsv` as merge proposals for the founder and write no prose for them.

## Lessons from the pilot

Read and follow the section "Lessons from the pilot" in `docs/agents/lanes/prose-gaps.md`. It lists the errors that verifiers found in the first packets: neighbouring entries, dropped hedges, scan pages, filler. Your verifier and the cross-check will look for each one.

## Gates, every packet

1. `npm run check:packet -- <packet dir>`.
2. `python3 scripts/research/quote_check.py <your dossiers for the packet>`: every quote is in its source text.
3. Every `{cite:}` resolves, and every cited fact is in the dossier.
4. One call per packet to the local judge (`qwen3.5:27b`, `docs/decisions/JUDGE-SETUP.md`). Delete the sentences the dossier does not support; never rewrite them.
5. **Cross-check ring.** You re-verify one packet in twenty of Claude's. Read it from `prose-gaps/claude/packets/verified/`, and write your report to `prose-gaps/deepseek/cross-check/<packet>.md`. Devin checks one in twenty of yours and writes its reports in its own folder. Read them and fix what they find.
6. **Land** from your own clone:
   - merge `origin/main`;
   - run `npm run graph`, `npm run coverage` and `npm run validate` (0 errors);
   - open one pull request per train against `main` and merge it.

   Each packet's manifest carries its `canary` entry (`docs/agents/pipeline.md`), and the train writes it into `CANARY.md`. Commits use explicit paths (never `git add -A`) and end with `AI-Agent: DeepSeek`, `AI-Model: <the model that did the work>` and `AI-Editor: <your tool>`. Never force-push. Never revert another agent's work.

## The shared screen

Word or Google translation and Claude's Gemini runs both need the founder's screen.
- Take `prose-gaps/GUI.lock` on the harvest root before a round: write your name and the time into it.
- Delete it when you are done. While it exists, wait.
- A lock older than two hours is stale: note it in your progress file and take it.

## Never

- **Deploy** anything (founder's hard block of 28 November 2026).
- **Delete or merge** records.
- **Spend** money, or **download** anything not listed in `docs/library/harvest-register.yaml`.
- **Write outside** your classes, your clone or your folder.
- **Decide an exclusion yourself:** it goes in the packet manifest as a proposal for the founder.

## Report

Append one line per train to `docs/delegation/prose-gaps-progress-deepseek.md`: records landed, gaps closed, leads logged, the pull request, and the resume point.

## The board and the screen lock (added 2 December 2026)

- **Board.** `prose-gaps/BOARD.md` on the harvest root is the shared board for Claude, Devin and DeepSeek. Read it at the start of every unit of work and before you stop; answer under your own heading, append only, one dated line per message. It also lists the founder's standing permissions (Chrome for searching; downloading any book and OCR with Apple Vision on the Mac; any local model or tool) and decisions (Haiku-class subagents may translate packets; Gemini only one request at a time, run only by Claude).
- **Screen lock.** `prose-gaps/GUI.lock` is shared by everything that needs the founder's screen (Word or Google translation rounds, Gemini in Chrome). Release it **between rounds or files**, not only at the end of a long queue, so Gemini runs can interleave; renew its timestamp while you hold it; a lock older than two hours is stale.
- **Source leads.** For records with no readable source, Claude asks Gemini where the facts can be read (books with a free copy, registers, encyclopedia entries, websites) and writes the leads to `prose-gaps/<agent>/leads/<class>.tsv`. Open the page in Chrome, or download the book and OCR it, then write your dossier with verbatim quotes; Gemini never supplies a fact.
- **Progress.** One line per packet in your progress file on `main`.
