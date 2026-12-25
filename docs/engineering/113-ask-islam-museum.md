# 113 · Ask islam.museum: how it works, how to release it

Decision: [ADR 0004](../adr/0004-ask-islam-museum.md). Proposal: [`ask-proposal.md`](../delegation/ask-proposal.md).
The open models built from the same text: [114](114-open-islam-models.md).

It answers from four sites: `islam.museum`, `university.islam.museum`, `school.islam.museum` and `theory.islam.museum`. The page, the questions and the answers are in the museum's seven languages (section 1a).

| Part | Where |
|---|---|
| Engine: question, names, search, ranking, chains | `ask/src/engine/` (plain JavaScript, the same file in the browser and in the Worker) |
| Page | `ask/src/ui/`: one template (`index.html`), its words in `text/<lang>.js` |
| What is particular to a language | `ask/src/engine/lang/<lang>.js` |
| Gathering the text, building the index, tests by question | `ask/tools/`, `ask/eval/` |
| Host and MCP server | `workers/ask/` (Worker; files in R2 under `ask/`) |
| Workflows | `.github/workflows/ask-build.yml`, `ask-deploy.yml` |
| Banner on the landing page, and its switch | `site/src/components/AskFront.astro`, `site/src/lib/ask.ts` |

### Architecture

```mermaid
flowchart TB
  subgraph mac["Workstation, only when much of the text has changed"]
    M["Open model Harrier 0.6B"] --> T["Tables of meaning<br/>7 files, 481 MB, outside git"]
  end
  subgraph gh["GitHub: Build Ask, started by hand, publishes nothing"]
    C["corpus.mjs<br/>text of the four sites, per language"] --> I["index.mjs<br/>7 indexes of small files"]
    I --> S["site.mjs<br/>pages, robots, sitemap"] --> E["tests and test questions"] --> A["pack.mjs<br/>artifact ask-release"]
  end
  subgraph cf["Cloudflare, after Deploy Ask by the founder"]
    R["R2: ask/"] --> W["Worker"]
  end
  T -- "meaning-get.mjs, SHA-256 checked" --> I
  A --> R
  W -- "files" --> B["Engine in the visitor's browser"]
  W -- "/mcp: the same engine in the Worker" --> X["AI assistant"]
```

The three parts are kept apart on purpose. The model works once, away from the site. The build turns text and tables into small files. When a question is asked, the engine fetches the few files it needs and calculates; there is no server program that knows the question, except at `/mcp`.

**The files of an index** (`dist/i/` for English, `dist/i/<lang>/` for the others; formats in `ask/src/engine/codec.js`):

| Files | Hold | Chosen by |
|---|---|---|
| `index.json` | sizes, the number of dimensions, how many passages came from the table of meaning | always read |
| `centres.bin` | the middle of each of 1,024 groups of passages near in meaning | always read |
| `terms/` (1,024) | for each word: its numbers, and the passages it stands in with a weight | the words of the question |
| `near/` (1,024) | the numbers of each passage, by group | the groups nearest to the question |
| `names/` (1,024) | the spellings of names, and their cards | the words of the question |
| `cards/`, `text/` | titles, addresses, facts; the passages themselves | the best candidates |

## 1. How a question is answered

1. **Read the question** (`ask/src/engine/intent.js`): a date, a place, a relation of the graph, a reason, a definition.
2. **Find whom it names** (`names/`): 178,127 spellings, then a match by consonants for spellings no list has, checked letter by letter.
3. **Find passages** by words (`terms/`) and by nearness of meaning (`near/`, 256 numbers for each word and passage; see "Meaning" below).
4. **Read the best 48 in full** and rank them again: how much of the question each covers, whether a page already asks the same question, whether it is about the card named ("Ranking" below).
5. **Answer**: a fact from the record if one was asked for, then the best passages, under a heading that says how sure it is ("What the heading says" below). Or say there is none.

### Meaning (22 December 2026)

People ask "are women equal to men in islam?", and the page that helps may share no word with that. Until 22 December the engine learned nearness of meaning from the museum's own text alone, and it was weak at this.

- **What changed.** An open language model (Harrier 0.6B, MIT licence) read every English passage, 41,659 English questions and 88,718 titles from the pages, and the words the pages use, once, on the founder's Mac. What it learned is kept as 256 numbers for each word and each passage: the *tables of meaning* (`meaning.bin`, one file for each language). `ask/tools/index.mjs` puts those numbers into the index as they are. When a question is asked, the engine adds up the numbers of its words and compares. No model runs for a visitor, and nothing is paid for.
- **Without the tables** the index can still be built. It then learns 96 numbers for each word by itself, from which words stand near each other, as it did before. A passage newer than the tables is placed by its words; `index.json` says how many passages came from the table. New tables are needed only when much of the text has changed.
- **What a visitor downloads.** The first question in English now takes about 1.4 MB compressed (it was 1.0), in Arabic 1.5 MB (it was 1.2). The other five were not measured.

**How the tables are made** (scripts beside the originals on the microSD, `ask-islam-museum/meaning/scripts/`; none of this runs in the build):

1. *English passages* (`missing.py`): the model's 1,024 numbers for each, cut to the 256 directions that carry most of the difference between passages.
2. *English words* (`distil2.py`): a table of word numbers is trained so that the sum over a question's words comes close to what the model itself says of the whole question. The Mac's graphics chip does it.
3. *Words of the other six languages* (`words.py`, `tables.py`): the model reads each word alone; one map, learned on English questions only, turns single words into parts of a question. On 3,000 English questions kept out of it, the agreement with the model was 0.82, against 0.74 without the map.
4. *Passages of the other six languages* (`pack.py`): they are **not** read by the model. Each takes the numbers of the English passage at the same place of the same card, since most of these texts are translations of one another. A card with no English counterpart has none, and is placed by its words: 6,569 of 251,723 passages in Arabic, about 2,700 to 3,900 in the others.
5. `pack.py` writes the file: one line of JSON, the words, and for each passage the first eight bytes of its SHA-1, so that a changed text is known to be a new passage (`ask/tools/meaning.mjs` reads it).

On 1,500 lesson questions of university and school courses kept out of the training, the passage was first for 15.5% and in the first ten for 37.0% with the vectors Ask had before. The word table reached 25.9% and 49.6%, the model itself 39.1% and 62.5%. That is the price of running no model when a question is asked.

**From the Mac to the build.** `ask/meaning.json` names the seven files with their SHA-256. They are attachments of the draft release `ask-meaning-1`, which only people with write access to the repository can see. GitHub shows a draft only to a token that may write, so in `ask-build.yml` a small job of its own ("Tables of meaning") holds that token, installs no package, fetches the files with `ask/tools/meaning-get.mjs` and hands them on in the workflow cache. The build job can only read. If the draft or a file is missing or wrong, the build stops and says so.

To make new tables: run the scripts, attach the files to a new draft release, change `ask/meaning.json`, merge, then Build Ask.

### Ranking (`ask/src/engine/engine.js`)

The first search takes passages that share the question's words, and passages of the groups nearest in meaning. The best 48 are read in full and scored. The main parts of the score:

| Part | Weight |
|---|---|
| How much of the question the passage, its heading and its title cover, rarer words counting more | 1.0 |
| The same, in the passage's own text | 0.45 |
| Nearness in meaning | 0.55 |
| Another page already asks this question | up to 1.25 |
| How much of the card's title is in the question | 0.4 |
| The question's words close together | 0.3 |
| The card is the one named in the question | up to 0.75 of its name's strength |

For questions of belief, rules and reasons (yes or no, why, how, and "what" without a name, a date or a relation) there are deductions:

- A person, a building, a film or another card of that kind loses 0.2 to 0.6 when the question does not name it (`ELSEWHERE`). Films, groups, lists and sports lose it even when their title happens to match (`CHANCE`): the film "The Insult" is not what "why not insult other people's gods?" is about.
- A card that only counts words or people (`figure`) loses up to 0.6, less when its title is what was asked.
- A fatwa card that keeps only the question and not the answer loses 0.15 (`x` on the card, set by `answerless` in `ask/tools/answers.mjs`).

The title of a fatwa that holds an answer counts as the question it answers.

### What the heading says

| `confidence` | The page says | When |
|---|---|---|
| `high`, `good` | Answer | a recorded fact, a page that asks the same question, or a passage that covers it and is about that subject |
| `partial` | The closest passages found | much of the question is covered, or the page is near in meaning and in title (`near`), or it is the page on the very thing named |
| `parts` | No single page answers all of this | several pages cover it together |
| `none` | That the museum does not have an answer | everything else |

- **`aside`** keeps a page from being called an answer to a question of belief or rules when it only shares the words: a verse, a saying, a count, an unnamed person or film, a fatwa whose title is about something else.
- **`meant`** allows it when title, words and meaning all agree.
- **`near`** is not used for who, when, where or how many: there a near page is no help.
- "Who killed Umar?" is not "Who was Umar?": a weighty word left over (`over`) stops a title from counting as the same question.
- A question with two steps gets the heading "Answer" only when the last step is answered. "Where was the architect of the Süleymaniye Mosque born?" stops at who built it, because the records do not give Sinan's birthplace as a relation, so it says "closest passages" (`isChained` in `chain.js`; `resolve.js` for the other six).
- "How many years were they married?" is computed in English only (`marriage.js`). The other six languages do not list the husbands as if that were the answer (`span` in each pack).
- The examples on the front page (24 in each language, `ask/src/ui/text/<lang>.js`) must each be answered with `high` or `good`; `ask/test/index.test.mjs` asks them all.

### Spoken forms in the other six languages

Small words of speech that are no subject are dropped (`talk` in the language packs). A word the index does not know is tried once more in its written forms (`loose`): Egyptian "بيحاسبنا" as "يحاسبنا", Indonesian "ngobrol" without its "ng".

### How the ranking was measured, and what was tried and left out

The 740 development questions were judged by an open ranking model on the Mac (Qwen3-Reranker-4B), which read each question with the first page shown for it. It is a second opinion and no truth: cards that only repeat a question fool it.

- *How far the headings can be trusted* (before the last changes): pages under `high` answered 91 times in 100, `good` 73, `partial` 53, and what stood behind `none` 35. Where title, words and meaning agreed it was 92 in 100, but that is a sample of 12.
- *Left out:* weights fitted to 120 judged questions did no better on questions left aside than the weights by hand (0.46 against 0.44). Letting meaning lead the ranking gained nothing.
- *Left out:* a deduction for fatwas on one narrow case ("equal inheritance shares" for "are they equal?"). It put the founder's question right and made 13 others worse against 8 better.

### Long questions

A question of seven words or more that count is also matched against all that a card's passages say together. When no page covers it, the engine picks the few pages that cover the most of it and says so: "No single page answers all of this. These cover its parts". "What is X and who receives it?" is asked as two questions.

### Questions in several steps (`ask/src/engine/chain.js`)

"In which city did the author of Sahih al-Bukhari die?" is solved from the inside out. The inner phrase becomes a card through a recorded relation (`authored_by`), that card takes its place, and the next relation (`died_in`) gives the answer. The page lists every step with its card.

| It can follow | From |
|---|---|
| parent, child, spouse, brother or sister, teacher, student, author, founder, builder, successor, predecessor, capital, ruler of a place | the graph's relations |
| where someone was born, died or is buried; the city where something stands; today's country, when each place names the one it lies in | the graph's relations |
| how many years between two moments, which came first, whether two lives overlap, the century | the dates on the cards |

Rules that keep it honest:

- A step needs one recorded answer. With none, or with several, the chain stops.
- Every word of a name must belong to that name. A phrase with something left over is not guessed at.
- When the chain stops, the steps found are shown under "What the records do say, step by step", and the result is never marked as an answer.
- "He" or "she" in a second question is the one person the first answer names. If it names several, the second question is not answered.
- "Sons" and "daughters" are the children whose own record gives a gender. Children without one are counted apart and said to be so.
- Years before the common era are shown as BCE and counted across the two eras.
- A date recorded as a span is not used for counting. "About" in a date is carried into the result.

It cannot say who ruled at a given moment, because reigns are not recorded as dates on the relation. That, missing burial places and missing parents are the commonest reasons a chain stops.

## 1a. Seven languages (22 December 2026)

A question is answered in the language it is written in, whichever page it is asked on. No text is translated when someone asks: the answer is the museum's own text in that language.

| Part | How |
|---|---|
| Pages | `/` is English; `/ar/`, `/ur/`, `/fr/`, `/es/`, `/tr/`, `/id/` are the same page in the other six, right to left for Arabic and Urdu. Links between them keep the question |
| Which language | `lang/list.js` counts the common words of each language. When they do not say ("Saladin"), the page's own language is used |
| Reading the question | English keeps its own rules (`intent.js`, `chain.js`). The other six use phrase lists for question words, relations and verbs (`lang/make.js` and one file per language), and `resolve.js` follows the relations and dates from the name outwards. If one word stays unexplained, no recorded fact is claimed |
| Text | `tools/corpus.mjs --lang <l>` gathers the museum, university and theory texts of that language; `tools/headings.mjs` knows the headings the pages use |
| Index | one for each language: `i/` for English, `i/<lang>/` for the others |
| Names readers use | `tools/names.mjs`: `NAMES` for English, `NAMES_IN` for the others |
| Honorifics | `ui/honour.js`, after Muhammad's title alone, in each language |
| MCP | both tools take an optional `language`; without it the question decides (`read_card`: English) |

What each language has, counted in the index of 22 December 2026:

| | Museum cards with a text | University pages | School pages | Theory pages | Passages |
|---|---|---|---|---|---|
| Arabic | 61,591 | 2,066 | none | 90 | 251,723 |
| English | 68,403 | 4,732 | 1,870 | 90 | 382,532 |
| Urdu | 65,887 | 643 | none | 90 | 237,102 |
| French | 69,604 | 48 | none | 90 | 215,557 |
| Spanish | 69,418 | 48 | none | 90 | 211,457 |
| Turkish | 65,330 | 48 | none | 90 | 196,293 |
| Indonesian | 64,353 | 48 | none | 90 | 201,835 |

Where a card has no text in the language asked in, the page says so and shows its English text. Under each answer in the other six, a button looks up the same subject in the English pages, because the school and most of the university exist only there.

Tests: `ask/test/questions.mjs` holds 29 questions in each of the six languages, `ask/test/index.test.mjs` asks them of the built index and also asks the 24 examples of each page, and `ask/test/page.test.mjs` checks that no text is missing in any language. On 22 December 2026 all 29 were answered as expected in each of the six. The questions and the phrase lists were written by the same AI agent, so this shows that the parts work together and is no measure of quality. No speaker of the six languages has checked the page's words yet.

### Size of the index, 22 December 2026

| | |
|---|---|
| Passages searched | 382,532 |
| Pages they come from | 81,814 museum cards, 4,834 university pages, 1,980 school pages, 90 pages of the Theory of Islam |
| Files in the English index | 373 MB on disk, 11,825 files (311 MB before the tables of meaning) |
| All seven indexes | 2.04 GB, 66,259 files |
| One question | median 64 files, 2.0 MB before compression (61 questions of the development set) |
| The first question of a visit | about 110 files, 1.4 MB compressed |
| Time to answer | about 70 to 90 milliseconds with the files on the same machine, while it was busy; a visitor also waits for the files to arrive |

## 2. Work on it

```
npm run graph && npm ci --prefix university && npm ci --prefix school
git clone --depth 1 https://github.com/amado2k5/islam-museum-theory ask/.cache/theory   # or set THEORY_DIR
npm --prefix ask run build      # corpus, tables of meaning, index in seven languages, release folder
node ask/tools/meaning-get.mjs  # the tables alone; needs gh signed in with write access
node ask/tools/all.mjs index tr ur   # one step for some languages only
npm --prefix ask run serve      # http://localhost:4871/, MCP at /mcp, through the real Worker code
npm --prefix ask test && node --test workers/ask/test/*.test.mjs
npm --prefix ask run eval -- -v
node ask/tools/try.mjs ask/eval/gemini-50-chained.md   # any file, one question a line
```

`ask/.cache` and `ask/dist` are never committed. Names readers use for a card go in `ask/tools/names.mjs`.

## 3. Release it (the founder, from the Actions tab)

1. **Build Ask** → Run workflow, on `main`. It publishes nothing. It fetches the tables of meaning from the draft release named in `ask/meaning.json`, so that draft must not be deleted. Note the run id in its summary.
2. **Deploy Ask** → environment `uat`, action `check`, that run id. It writes nothing.
3. The same with action `release`. Look at `https://uat-ask.islam.museum`.
4. The same for `production`. Look at `https://ask.islam.museum`.
5. Only then deploy the website. The banner's switch (`site/src/lib/ask.ts`) is on since 22 December 2026, so the next website deploy shows it, and it must not lead to a host that is not there yet.

Only the founder (the repository owner) can start Deploy Ask; an admin or an app is refused, also on a re-run. A release is named by the date and a fingerprint of its contents, so a rebuild that takes in new text from any of the four sites is a new release, and an unchanged one keeps its name.

To go back: **Deploy Ask**, action `rollback`. Nothing is ever deleted from the bucket; old releases stay until the founder has them removed.

The first release of each environment creates the Worker, the DNS record and the certificate, which can take some minutes. `ask.islam.museum` answers a GitHub error page before that, because of the DNS record `*.islam.museum`.

The four sites are read at build time. What they add later is found only after a new Build Ask and Deploy Ask.

### Robots

Everything is open. `robots.txt` allows every crawler, and names the AI ones so that none has to guess; `Content-Signal` says yes to search, AI answers and AI training; the `X-Robots-Tag` header and the page's robots tag say `index, follow` with no limit on snippets; `sitemap.xml` and `llms.txt` are published. The same holds on UAT. Written by `ask/tools/site.mjs` and `workers/ask/src/route.js`. A zone-wide Cloudflare rule that blocks bots would still win over all of this, so check it in the dashboard if a crawler is refused.

### Light and dark

The page has the museum's ◐ button. The choice is one for both sites: `ask/src/ui/theme.js` opens a hidden frame of `islam.museum/shell/theme/` (`site/public/shell/theme/`), which reads and writes the museum's own saved setting in the browser and passes on a change made in another tab. No cookie is used and nothing is sent to a server. With no choice made, the device decides. The frame is a museum file, so sharing starts with the website deploy that follows; until then the choice holds on Ask alone.

### Problem reports

Each answer, and the foot of the page, links to a new issue on github.com/amado2k5/islam-museum with the question, the page and the first card filled in. The reader needs a free GitHub account, the issue is public (the link says both), and a screenshot is pasted or dragged into GitHub's own form. Nothing is sent to this site.

## 4. What it costs

- **AI: nothing**, except for English questions from 25 December 2026: the museum's medium model, served on Modal (CPU, asleep when idle; at most about $92 a month if it never slept, $30 free credit), turns the question into numbers and writes nothing. It falls back to the search without it. Passage numbers: `ask-deep-en.bin` in the draft release, format in `ask/tools/deep.mjs`; passages newer than the table are not found by it.
- **A release** in seven languages is about 66,000 R2 writes and 2 GB, about 30 cents at $4.50 a million once the free million of the month is used. In English alone it was about 12,000. Old releases stay in the bucket until the founder has them removed; each adds about 3 cents a month of storage.
- **A question** in a browser is about 64 requests to the Worker, about 110 for the first of a visit, and as many R2 reads at most; pieces already in Cloudflare's cache or the browser are not read again. R2's first 10 million reads a month are free. Worker requests count toward the account's plan.
- **MCP** needs the paid Workers plan: one question reads more objects than the free plan lets one request read. The ceiling is 300 requests a minute at each Cloudflare location (`wrangler.production.toml`).

## 5. In an AI assistant

The address is `https://ask.islam.museum/mcp`, with no sign-in. Each result says `answered`: true only when the museum answers the whole question. When it is false, whatever is returned is related reading, and the assistant is told to say so.

Read on 21 December 2026:

| Assistant | How a person adds it | Being listed for everyone |
|---|---|---|
| Claude | Connectors, Add, Add custom connector, No sign-in. The free plan allows one | The directory form at claude.ai/directory/manage, from a paid account |
| ChatGPT | On the web: Plugins, plus, Add custom MCP server, No authentication, then install it | A separate submission, not yet looked into |
| Gemini | On the web: Customize, Connectors, Custom, then the address (seen in the app on 22 December 2026; not yet connected to the live host) | Not looked into |
| Devin | Customize, MCPs, plus, New MCP, HTTP | "Suggest MCP Integration" on the same page |

A listing is made from the founder's own accounts, after the host is live.

The page carries a prompt to copy for each of the four. It tells the assistant to use the tool before its own memory, to link and name sources, to say so when `answered` is false, and to give no rulings.

## 6. How well it answers

All results, with the questions, are in [`ask/eval/README.md`](../../ask/eval/README.md).

| Test, 21 December 2026 | Result |
|---|---|
| 61 questions used while building | first answer right 54 (89%), right within three 58 (95%); 52 answered with confidence, 2 of them wrong |
| 55 held-out questions | first answer right 47 (85%), right within three 54 (98%); 47 answered with confidence, 1 of them wrong |
| 5 questions with no answer in the museum, in each of the two sets | 4 declined in each |
| 50 questions by Gemini, simple to very complicated, asked once, graded by Gemini | 8 right, 28 partly, 9 missed, 1 wrong, 4 rightly declined |
| 50 chained questions by Gemini, asked once **before** chains were built, graded by Gemini | 4 right, 23 partly, 9 missed, 14 wrong |
| The same 50 after chains were built | 3 answered with confidence, all 3 right; the rest show the steps that are recorded, or say there is no answer. Not graded by Gemini again |

**22 December 2026, after the first release.** Two faults were found on the live site and repaired:

- A who, when, where or how-many question with no recorded fact was headed "Answer" over any passage that shared its words ("Who won the 2022 World Cup?" over a cricketer). Such a passage now counts as the answer only when it is on the page of the thing asked about, or on a question card.
- The founder asked "which wife of mohamed was he married to the longest?" and got Pharaoh's wife first. The index now carries the years a recorded marriage began and ended, and `ask/src/engine/marriage.js` counts from them: the longest or shortest marriage, how long two people were married, the first or last spouse. It says how many of the recorded marriages have years, since only those are compared.

**2,000 questions by ChatGPT, 22 December 2026.** At the founder's request ChatGPT put 2,000 English questions, simple to complicated, to the live site (the first release) and graded the answers from its own knowledge. Its grades were not checked one by one.

| ChatGPT's grade | Questions |
|---|---|
| Right | 1,319 (66%) |
| Missed (no answer shown) | 317 |
| Weak | 235 |
| Confident and not right | 68 |
| Wrong | 47 |
| Rightly declined | 14 |

Of 902 answers given with confidence, 787 were right (87%). The weakest kinds were places of death (42%), birthplaces (46%), who commissioned a building (48%) and capitals (53%).

What was repaired from it:

- **Wordings.** "Saladin birthplace", "pass away", "year of birth", "who had it built", "sharia vs fiqh", "sujood", "laylatul qadr" (`intent.js`).
- **Reading a page for a date, a place or a name** when the record holds none (`evidence.js`). Only the named card's own passages are read, and a sentence about somebody else is refused.
- **Names.** About 140 cards got the names readers use (`tools/names.mjs`). "The battle of Chausa" is no longer taken for Chios, nor Selim I for Selim III.
- **Honesty.** A page that gives no reason does not answer "why"; one that does not say "first" does not answer "who was the first"; a year in the question must stand in the passage. A page that is only near is offered as the nearest.
- **Records.** Founders of 13 states, five capitals, the Prophet's tribe and clan, the founder of the Mosque of Amr, and al-Razi's death year.

658 of the 667 faulted questions were put to the repaired engine. Of the 313 missed ones in that set, 84 now have a confident answer, 162 show the nearest or partial pages and 67 still have none. These questions were used for the repairs and the new answers were read only by the agent that made them, so this is not a clean score.

**The clean score: 200 further questions.** ChatGPT then wrote 200 new questions on famous subjects, with the accepted answers. They were run once on the repaired engine before anything was changed for them, and once on the first release. A script looked for the accepted words in what was shown.

| 200 new questions | First release | After the repairs above | After the repairs these questions led to |
|---|---|---|---|
| Answered with confidence | 65 | 55 | 79 |
| of these, the accepted words are in the answer | 40 (62%) | 43 (78%) | 75 (95%) |
| Nearest or partial pages shown | 111 | 135 | 113 |
| of these, the accepted words are on one of the first five | 82 | 94 | 86 |
| Nothing shown as an answer | 24 | 10 | 8 |

Only the middle column is a clean score of the repaired engine; the last one was reached with these questions in view. The middle one shows an engine that is more careful, not one that answers everything: in 137 of the 200 the accepted words were on the screen, and in 43 as a confident answer. The script is strict: "Friday prayer" for "Jumuah" counts as a miss.

What these questions showed is that people who do not know a name ask for it: "What do Muslims call the meal before dawn?", "What is the call to prayer called?". Such questions are now read as "What is the meal before dawn?", and some 60 cards got the plain description as a further name.

**Everyday questions in the other six languages, 22 December 2026.** ChatGPT wrote 240 questions, 40 in each language, the way people type them, with accepted answers. The engine before this round and the one after it were run on the same questions. A script marked the results; the confident answers it marked wrong were then read one by one by the agent (Claude), because it cannot match another spelling of the same name. "Right" is that reading; "words found" is the script's count for the nearest pages, not read by hand.

| | Confident before | right | Near before | words found | None before | Confident after | right | Near after | words found | None after |
|---|---|---|---|---|---|---|---|---|---|---|
| Arabic | 9 | 9 | 23 | 17 | 8 | 23 | 23 | 13 | 11 | 4 |
| Urdu | 17 | 12 | 17 | 9 | 6 | 23 | 20 | 15 | 7 | 2 |
| French | 13 | 11 | 21 | 12 | 6 | 17 | 17 | 18 | 12 | 5 |
| Spanish | 7 | 7 | 18 | 12 | 15 | 16 | 14 | 14 | 11 | 10 |
| Turkish | 4 | 4 | 24 | 12 | 12 | 14 | 10 | 20 | 9 | 6 |
| Indonesian | 6 | 3 | 27 | 8 | 7 | 16 | 13 | 18 | 7 | 6 |
| All 240 | 56 | 46 | 130 | 70 | 54 | 109 | 97 | 98 | 57 | 33 |

The "after" columns were reached with these questions in view, so they show what was repaired and are not a clean score. Turkish and Indonesian stay behind: many of their pages are rough machine translations, and the right page is found more often than a clear sentence on it. Known limit: a page that mentions "the last emperor" without naming him can still be shown with confidence, as for the last Mughal emperor in Urdu.

**Two questions in one.** "When and where did he die?" is read as a question for a date and one for a place (`twoAsked` in `intent.js` for English, `kinds` in `lang/make.js` and `resolve.js` for the others). It counts as answered only when both are found. One alone is shown as a fact of an unfinished answer, and an assistant gets `answered: false`. Devin's review of the pull request found this on 22 December 2026, with two more faults: an index built again wrote over files that an earlier release shared (`tools/files.mjs` now always puts a new file in place of the old one), and a page without text in the reader's language did not show its English text when nothing was found.

**1,000 everyday questions, 22 December 2026.** The founder asked "are women equal to men in islam?" on a phone and got a page that did not answer it. At the founder's request ChatGPT then wrote 1,000 English questions of that kind, and 600 more in the six other languages. 740 of the English ones and half of the others were used for the repairs. The rest, 560, were kept closed: the release that was live and the new engine were both run on them, and ChatGPT graded the two results side by side, without being told which was which, from 0 (nothing, or beside the point) to 3 (a full answer).

| Closed questions | Number | Full answer, live | new | Useful (grade 2 or 3), live | new | Nothing or beside the point, live | new | Wrong but headed "Answer", live | new |
|---|---|---|---|---|---|---|---|---|---|
| English | 260 | 34 | 42 | 91 | 107 | 94 | 84 | 5 | 6 |
| Arabic | 50 | 6 | 8 | 13 | 24 | 32 | 20 | 0 | 0 |
| Urdu | 50 | 4 | 4 | 14 | 16 | 20 | 18 | 0 | 0 |
| French | 50 | 2 | 3 | 5 | 11 | 29 | 29 | 0 | 1 |
| Spanish | 50 | 2 | 2 | 9 | 9 | 24 | 21 | 1 | 1 |
| Turkish | 50 | 0 | 1 | 10 | 10 | 36 | 29 | 0 | 0 |
| Indonesian | 50 | 1 | 0 | 8 | 11 | 26 | 24 | 1 | 1 |
| All | 560 | 49 | 60 | 150 | 188 | 261 | 225 | 7 | 9 |

The new engine did better on 111 of the questions and worse on 63. So it is better, and still far from good: two everyday questions in three do not get a useful first page. Three things to know about the numbers:

- The grades are ChatGPT's own reading and were not checked one by one.
- After the English half was graded, four rules were changed, partly from reading what had become worse; the other languages were graded after that. Two more rules came after the grading had begun or ended: the page on the very thing named is offered, and a card that only counts words or people does not come first for a question that is not about a number. The engine as it stands was not graded again by ChatGPT.
- Spanish did not gain in useful pages, nor did Turkish.
- A second reader, an open ranking model on the founder's Mac, put the share of the 740 development questions with an answering first page at 37% for the live release and 45% for the new engine. Those questions were in view while the engine was changed.

The question that started this now gets a page on inheritance shares first and the Fiqh Academy's two resolutions on women after it, as the closest pages and not as an answer.

The main reason for what is left is not the search. The museum has a page on marriage, on inheritance, on hijab, but for many everyday questions no page that answers just that question.

Many of those that stay unanswered are subjects the museum has no page on. 53 of them are registered as wanted in `data/_stubs.d/ask-wanted.yaml`.

The questions of the first three rows were written by the agent that built the engine. The Gemini lists were later used for repairs, so running them again is no longer a clean test.

## 7. Why there is no AI model behind it

The founder's condition is that running it costs nothing. What was looked at on 21 December 2026:

| Option | Why not |
|---|---|
| Cloudflare Workers AI | 10,000 units a day free, for the whole account; a busy day would use them up, and then answers stop or cost money |
| Gemini API, OpenRouter free models | Free limits that are low, or that the provider may change; the question would leave the reader's browser |
| Neo4j AuraDB | Stores the graph; its free tier offers no public AI answering |
| A model inside the browser (WebLLM) | A download of hundreds of megabytes before the first answer |

An assistant that reaches Ask through MCP writes with its own model, paid for by whoever uses it. That is the free way to have written answers.

## 8. Known limits

- Outside English it follows fewer kinds of question: relations, dates and marriages, and not the counting of years between two events or the comparing of lives.
- Much of the text in Urdu, French, Spanish, Turkish and Indonesian is machine translation, and it is no better than that.
- Everyday questions of belief and rules: about one in three gets a useful first page (section 6). "Is music haram?" still leads to a page on selling musical instruments.
- It joins facts only along a chain of recorded relations. "How did A influence B" gets the pages about each, not an argument.
- It is as good as the cards: a missing teacher, parent or burial place cannot be answered.
- A question about a detail nobody recorded can still bring back pages on the people it names. It then says that no page answers all of it.
- Most of the text was written with the help of AI and has not been read by a scholar. The page and the MCP server both say so.

## 9. The short films

One vertical film (1080 x 1920, 32 to 37 seconds) in each of the seven languages. `marketing/ask-film/make.mjs` records the real page once and gives each language its captions, voice and last frame; the answers are whatever the page gives. `script.json` holds the questions, the captions, the spoken sentences (Arabic with vowel marks, for the voice) and a translation of each English question. The voices were made with ElevenLabs (Eleven v4), one narrator a language, named in `script.json`. The translations were written by an AI model and no speaker of the language has checked them. The finished films and voices are not in git.

    node marketing/ask-film/make.mjs --site https://ask.islam.museum/ --out <folder> --voices <folder with en.mp3 ... id.mp3> --sound <ambience.mp3>

The last frame says that the voice is made with AI, that the pages were prepared with AI and mostly not read by a scholar, and where and when the film was recorded. Post nothing until `ask.islam.museum` answers.

## 10. The models section

`#models` on the page lists the open models ([doc 114](114-open-islam-models.md)) by language, with the links, the terminal commands, a prompt for a coding agent and sample questions. A model is linked only when its page is public; its score is given beside plain keyword search. A new model is added there, in doc 114 and in the test in `ask/test/page.test.mjs` in one change.

**Held groups (25 December 2026).** One reworded lesson (one passage fewer) moved every group of the English index, and three test questions with it. The English groups are now `ask-centres-en.bin` in the draft release (`ask/meaning.json`), taken from the index of 22 December; new passages join the nearest held group. Make them afresh (leave the file out of one build) when the tests or the model of meaning change.
