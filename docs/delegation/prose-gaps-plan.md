# Plan: fill every empty and thin prose page, without a human in the loop

_Proposal by Claude Code (Claude Opus 5.5), 1 December 2026, at the founder's request in chat. Status: **approved by the founder in chat on 1 December 2026** ("Yes, approve"), with the recommendations of section 7: card-only scope yes, Gemini in the founder's signed-in browser first, three Claude workers and Devin in parallel. Decision record `docs/decisions/records/dec-20261201-477.yaml`. Lane document `docs/agents/lanes/prose-gaps.md`; progress `docs/delegation/prose-gaps-progress.md` (summary) and one file per agent. Briefs: `docs/delegation/devin-prompt-prose-gaps.md`, `docs/delegation/deepseek-prompt-prose-gaps.md`. Risk label: `non-impacting` (prose is added to existing records; no record is created, removed or merged; record counts do not move). Nothing in this plan deploys anything._

## 1. Where we stand

Measured on `origin/main` at `9a8ffc44c4f` (1 December 2026) with the definitions of `scripts/prose-completion.ts`: a language is *full* when its prose file has at least 500 body characters and either two headings or 1,500 characters; *partial* when the file exists but is shorter; *empty* when there is no file.

40,797 entities sit in the prose classes. Grouped by what each one needs:

| Group | Records | What it needs |
|---|---|---|
| A. Full in all seven languages | 13,604 | nothing |
| B. Full in at least one language, thin or missing in others | 3,933 | **align**: lift the thin languages from the full one |
| C. Thin in every language that has a file | 8,268 | **expand** from sources |
| D. No prose file in any language | 14,992 | **research and write** from nothing |

The seven languages are already level with one another: every language has about 15,000 empty pages (Arabic 14,992, Indonesian 15,036). Translation is not the bottleneck. Writing the first language is.

**Group B.** The full language is English for 2,662 records, Arabic for 522 and another language for 749. The thin languages are Arabic (3,411), Urdu (2,121), Turkish (1,054), English (791), Spanish (545), Indonesian (438) and French (362). About 30 files per language are missing outright.

**Group C**, by longest file: under 200 characters 1,682; 200–499 5,043; 500–999 1,266; 1,000–1,499 277. By class: person 3,413, event 958, concept 916, place 859, object 485, work 327, exhibit 299, course 286, screen 241, question 173, group 109, listing 81, building 74, the rest under 15 each.

**Group D**, by class: building 5,376, work 2,649, event 2,424, person 2,411, place 1,736, concept 157, group 113, polity 105, others 21. Most were created by bulk runs: Wikidata-import waves (5,359 buildings, 2,316 events, 2,167 persons, 1,047 works), fatwa-website cards (1,355 works), and geo points made for people's birthplaces and battle sites (1,166 + 524 places). 12,764 carry a Wikidata id. 11,026 still carry the placeholder summary ("Draft card … its sources are not yet checked on the page"). The source they cite most is `source/tarikh-islam-hasan-ibrahim` (6,726 records), a general history that does not describe each mosque or battle.

**A defect found while measuring.** At least 16,605 `{cite:…}` tokens in 7,156 data records were broken by machine translation. The token's name, and often the source slug inside it, was translated: `{alıntı:Tabari-tarikh-abu-al-Fadl j.6 s.454}`, `{kaynak:Selabi-Umayyad-devlet-2020 …}`. They are all in `summary` fields (16,573) and exhibit `rooms` (32), split Urdu 6,549, Turkish 6,473, Spanish 3,184, Indonesian 396 and French 3. Prose `.md` files are clean. `npm run validate` does not catch it today.

## 2. Why the earlier programmes stalled on group D

The prose-fill programme (3 November 2026) and its lanes worked **source-first**: open a book that is on the drive, find the entries it covers, write those. That writes well where a dictionary covers its subjects one by one (al-A'lam, Shadharat, Wafayat). It stalls on records whose cited source never discusses them. The lane progress files show this: the Goodwin and Duha al-Islam building rows, the Tarikh al-Islam tail and the false name matches in al-A'lam all ended as logged leads. The bottleneck is **finding a source for each entity**, not writing capacity.

## 3. The strategy: research first, entity first, one pipeline

Turn it around. For every gap record, first find the source that covers it. That is done by a script where it can be, and by Gemini where it cannot. Then a writer drafts from a ready **dossier** of cited facts and never searches. Machine translation does five of the seven languages.

```
triage ──► locate source ──► dossier ──► draft ar+en ──► MT ur/fr/es/tr/id ──► automated verify ──► land
 (script)   (script; Gemini     (facts +     (Sonnet / Devin)   (Word / Google,        (scripts + local     (lane self-lands,
             for the rest)       citations)                      doc-63 route)           judge + sampling)    validate 0)
```

### Stage 0: triage (script, once, then nightly)

For every record in groups B–D, the triage script writes one row: class, inbound links, importance, the cited sources, the external ids, and a **route**:

- **card-only (proposed, founder decision 1).** Some records are not meant to be essays: geo points made for a birthplace (`place/13th-arrondissement-of-paris`, summary "Region in France."), fatwa cards whose fatwa is two lines long, and the card classes (exhibit, screen, course, question, listing, language). Writing 500 characters for these would be padding. They are reported on their own line as "card, no essay expected" and never counted as full. Nothing is deleted.
- **source in hand.** The source is already reachable. The fatwa card carries its URL. The place is in Yaqut's Mu'jam al-Buldan or al-Idrisi, both on the drive. The person has an al-A'lam, Shadharat or Wafayat entry whose dates match (identity gate below). The Wikidata id leads to an article in a registered encyclopedia family (TDV İslâm Ansiklopedisi, Archnet, Encyclopaedia Iranica, EI2).
- **research.** Nothing found. The record goes to the Gemini queue.
- **duplicate suspect.** The label and Wikidata id match another record. It is listed for the founder as a merge proposal and gets no prose (merging is `submission-impacting`).

Rows are ranked by inbound links, then importance, so the most-linked pages come first. Within a lane, rows that share a source are batched together, so a worker loads a book or a family once for 25 records.

### Stage 1: Gemini research (for the `research` route)

The pipeline gives Gemini a CSV and asks for a CSV back. There is no free text to parse.

**In:** `gemini-in-<class>-<nnn>.csv`, 25 rows (one packet's worth):
`id, label_ar, label_en, wikidata, known (what the card already says: dates, place, kind), cited (sources the record cites now), need (the class's house sections, e.g. for a building: patron, date AH and CE, architect, plan and materials, inscriptions, later history, present use), hint (optional: a TDV or Archnet title to try)`.

**Out:** `gemini-out-<class>-<nnn>.csv`, one row per fact:
`id, section, fact_en (own words, at most 60 words), source_author, source_title, edition_or_year, volume, page_or_entry, url, accessed, quote (original language, at most 25 words, optional), confidence (high|medium|low), checked (opened|from-memory)`.
It also has one `STATUS` row per entity: `FOUND | PARTIAL | NOT_FOUND | IDENTITY_UNCLEAR`, with a note on how namesakes were told apart.

The prompt reuses the honesty rules already used in `docs/delegation/gemini/batch-2-3-prompt.md`: UNVERIFIED beats a guess; never reconstruct a page, date or URL; name the namesake; Sunni frame by default, with any other view labelled; no honorifics; no Qur'an text, only sura and aya numbers; Hijri and Gregorian dates. Characters (persons) get extra fields: full name and nasab, kunya, birth and death (AH and CE), teachers, students, offices and works. Any other detail a lane needs is one more column.

**Ingest** (script): it checks the columns and rejects any row without a source. It maps each source to an existing `data/source/` record or drafts a new one into the packet. It fetches every `url` fact and confirms the fact is on the page. It writes the dossier to the microSD, under the requesting agent's name in Claude's folder (`prose-gaps/claude/gemini-dossiers/<agent>/<class>/<slug>.yaml`), never into git (`docs/sources-policy.md`). Following the founder's rule of 21 November 2026, every source Gemini gives is kept. A fact marked `opened` is cited as given. A page Gemini cites that cannot be checked is cited as the work and its entry (*s.v.* the headword), not as an unchecked page number, and the record says so (`docs/agents/publication-standard.md`). A fact marked `from-memory` stays in the dossier and goes back into the next Gemini batch for confirmation. It is not cited until then. `NOT_FOUND` entities are logged once as leads with the reason, and are not retried every run.

**Who presses the button (founder decision 2).** There are two routes with no human step:
- **(a) Claude in Chrome drives gemini.google.com in the founder's signed-in browser.** It uploads the CSV, waits, and downloads the result, one batch at a time, slowly (the logged-in-account rule). Cost: nothing extra. Limit: Deep Research's daily quota on the founder's plan, which I have not measured.
- **(b) The Gemini API with search grounding, under a hard spend cap the founder sets.** It is faster and scriptable from the triage queue. Cost: per call, the founder's money.

Recommendation: start with (a) in the pilot, measure the batches per day it sustains, and move to (b) only if (a) is the rate limiter.

### Stage 2: draft (Arabic first, English beside it)

The worker reads the dossier and the class's house structure (gold example `content/ar/event/expedition-of-al-sawiq.md`). It writes Arabic, then English, both from the same facts, every sentence carrying its `{cite:}`. The page is as long as the evidence allows and never padded. A record whose dossier cannot reach the full bar stays partial and is logged with the reason. English is written by the model, not machine-translated, because French and Spanish are translated from it (`docs/language.md` pivots).

### Stage 3: machine translation (no model, no tokens)

Urdu, Turkish and Indonesian are translated from Arabic, French and Spanish from English, through the Word or Google document route of `docs/engineering/63-translation-by-document-files.md` (about 1.1 million words a round in about two minutes, `scripts/local-mt/`). Drafted packets wait in their owner's `packets/translate/` folder. Each agent runs a round over its own waiting packets a few times a day. **Token guard** (new, and the fix for the defect in section 1): before translation every `{cite:…}`, `[[…]]` and `⁦(…)⁩` is replaced by an opaque placeholder and restored afterwards. A file whose token count differs from its source is rejected and re-queued.

### Stage 4: automated verification (replaces the human reader)

1. `npm run check:packet` (exists): shape, links, honorifics, Qur'an markers, Arabic parentheses, the terrorist-organisation scan.
2. Cite check: every `{cite:}` resolves, and every cited fact is in the dossier.
3. Grounding judge: the local judge (`qwen3.5:27b`, one call per packet, as in the unattended lanes of 30 November) compares each sentence with the dossier. Unsupported sentences are deleted, never rewritten.
4. Identity gate for persons: the source entry's death year must match the record's (±1 Hijri year spanning two Gregorian years). Otherwise the record goes back to research with `IDENTITY_UNCLEAR`. This would have caught every false name match in the persons lane log.
5. Cross-vendor sampling: one packet in twenty from each side is re-verified by the other vendor (Claude checks Devin's, Devin checks Claude's). Systematic errors surface without a human.

### Stage 5: land

Each lane lands its own verified packets from its own checkout, as the unattended lanes have done since 30 November: merge `origin/main`, graph, coverage, `npm run validate` with 0 errors, one pull request per train, merged. The canary entry comes from the packet manifest. Merged is not live; deploys stay the founder's.

## 4. Tracks, in order of value per hour

| # | Track | Records | Route |
|---|---|---|---|
| 0 | **Repair** the broken cite tokens (rebuild each translated summary's tokens from the Arabic or English summary, in order; re-translate where the counts differ), then add the token guard and a validator rule so it cannot recur | 7,156 records | script; lands **first and alone**, because it touches records in every class |
| 1 | **Align** group B: translate the full language into the thin ones (mostly English to Arabic, then Arabic and English to the rest) | 3,933 | MT, verified by script |
| 2 | **Source in hand** from groups C and D: fatwa cards from their URLs, places from Yaqut and al-Idrisi, persons from the dictionaries with the identity gate, records whose Wikidata id leads to TDV, Archnet, Iranica or EI2 | measured by triage | draft directly |
| 3 | **Research** for the rest: Gemini batches, then draft | measured by triage | Gemini, then draft |
| 4 | **Expand** group C with a second source from the same locator | 8,268 less card-only | draft |

Tracks 2–4 run together, ranked by inbound links, so the most-visited empty pages close first.

## 5. Splitting the work between Claude, Devin and DeepSeek

The founder added DeepSeek as a third agent on 1 December 2026 and asked that the three never overlap and that each work in its own worktree and its own folders. The split is by class and track, so no record is worked by two agents. Groups B, C and D do not overlap, and each agent claims its rows in `docs/library/enrichment/claims.yaml`, one batch at a time, before writing them.

| Owner | Takes | Roughly |
|---|---|---|
| **Claude** (orchestrator on the top model; subagents on Sonnet and Haiku) | Track 0 (repair script, token guard, validator rule); the triage script; the Gemini CSV builder, every Gemini run (for all three agents) and the ingest; drafting for **person** and the small classes **group, polity, practice, period, journey** | about 6,200 records in groups C and D, plus all the tooling and the Gemini runs |
| **Devin** (subagents on its cheapest capable models) | Track 1, the alignment of group B across all classes; drafting for **building, place, object** | about 8,500 records in groups C and D, plus the 3,933 in group B |
| **DeepSeek** (subagents on its cheapest capable models) | Drafting for **event, concept, work** (including the fatwa cards) and the **card classes** (exhibit, screen, course, question, listing, award, language) | about 8,550 records in groups C and D |

Why this cut:
- **Claude.** Persons need the hardest judgement: telling namesakes apart in the Arabic dictionaries on the drive. Claude also owns all the tooling and the Gemini runs.
- **Devin.** Buildings and places draw on register-like sources (TDV, Archnet, heritage registers, Yaqut, al-Idrisi), and Devin created most of those cards.
- **DeepSeek.** Events, concepts and works draw on the chronicles and books on the drive, and the fatwa cards carry their own URL.

**Shared rules.**
- **Subagents on the cheapest capable model, all three agents (founder instruction, 1 December 2026).** The top model orchestrates, designs and judges. Every unit of work goes to a subagent on the cheapest model that does it correctly. The pilot tests each drafting tier one step lower. The table is in `docs/agents/lanes/prose-gaps.md`.
- **Own worktree, own folders, all three agents (founder instruction, 1 December 2026).**
  - **Git checkouts.** Each Claude sub-lane works in its own git worktree, Devin in its own clone (`~/devin-harvest/repo-prose-gaps`), DeepSeek in its own clone (`~/deepseek-harvest/repo-prose-gaps`). Nobody works in the main checkout.
  - **Harvest folders.** On the harvest root each agent has its own folder, written only by its owner: `prose-gaps/claude/`, `prose-gaps/devin/`, `prose-gaps/deepseek/`, each holding its triage tables, dossiers, Gemini requests, packets, cross-check reports and logs. Reading another agent's folder is allowed only where the lane document says so (Gemini requests and Gemini dossiers, and packets picked for a cross-check). The one shared file is the screen lock.
- **Tooling has one owner (Claude).** The other two agents start on day 1 with what already exists (local translation tools, encyclopedia source families, the books on the drive) and run the triage script in their own worktree, into their own folder, once it lands.
- **Each agent translates its own packets.** Each runs its own translation rounds into its own folder.
- **One screen lock.** Gemini in Chrome and Word or Google translation both need the founder's screen. They take turns through `prose-gaps/GUI.lock` and never run at once. `word_auto.sh` fails if another app comes to the front.
- **Cross-checks in a ring.** Claude re-verifies one packet in twenty of Devin's, Devin one in twenty of DeepSeek's, DeepSeek one in twenty of Claude's. The checker reads the packet, writes its report into its own `cross-check/` folder, and the owner fixes what it finds.
- **Landing.** Each agent lands its own trains from its own checkout, on branch `agent/train-prose-gaps-<agent>-<sub-lane>-<date>-<n>`, merging `origin/main` first. Each writes only its own progress file (`docs/delegation/prose-gaps-progress-<agent>.md`).
- **Parallel workers.** The founder's preference since 18 November 2026 is one agent at a time. Under this plan he approved three Claude workers in parallel with Devin and DeepSeek (decision 3).

## 6. Pilot, then the rate

There are no honest rates yet, so the first two days are a pilot of 100 records:
- Devin: 25 buildings through TDV or Archnet, and 25 places through Yaqut.
- Claude: 25 persons through al-A'lam with the identity gate, and 25 persons or events through one Gemini batch.

The pilot measures:
- records landed per worker-hour;
- the judge's deletion rate;
- the share of Gemini rows that are usable;
- Gemini batches per day on route (a);
- tokens per record.

Planning assumption only, to be replaced by the pilot's numbers: at 10–25 records per worker-hour and six workers for 16 hours a day, tracks 2–4 (about 20,000–23,000 records, depending on how many card-only scoping removes) take roughly one to four weeks. Track 1 takes days. The likely rate limiter is Gemini's throughput for the research route, which is why decision 2 matters.

## 7. What the founder decides

1. **Card-only scope:** approve the rule that geo-point places, short fatwa cards and the card classes are reported as "card, no essay expected" instead of partial or empty (reported separately, never counted as full, nothing deleted).
2. **Gemini route:** browser automation of the founder's signed-in Gemini (no cost, quota unknown), or the API under a spend cap he sets.
3. **Parallel lanes:** three Claude workers plus Devin at once, instead of one agent at a time (approved; DeepSeek added by the founder the same day).
4. **Approve the plan**, which makes the lanes below standing lanes under `docs/ai-change-gates.md` section 1.

## 8. Files this plan touches once approved

- **New scripts:** `scripts/research/triage.py`, `scripts/research/gemini_build.py`, `scripts/research/gemini_ingest.py`, `scripts/repair/cite_tokens.py`.
- **Token guard** in `scripts/local-mt/` (build and import).
- **A validator rule** in `scripts/validate.ts` (a `{word:` token that is not `{cite:` in any language).
- **Lane rows** in `docs/agents/lanes.md` (one `prose-gaps` row) and `docs/status.md`.
- **Briefs:** `docs/delegation/devin-prompt-prose-gaps.md` and `docs/delegation/deepseek-prompt-prose-gaps.md`.
- **Progress files:** `docs/delegation/prose-gaps-progress-<agent>.md`.
- **Claims** in `docs/library/enrichment/claims.yaml`.
- **Prose:** `content/<lang>/<class>/*.md` and the lane records' `sources` and `status` in `data/<class>/*.yaml`.
- **Records:** `CANARY.md` and `docs/coverage.md` with every train.

Dossiers, Gemini files and the triage tables stay on the microSD under `prose-gaps/<agent>/`, out of git.
