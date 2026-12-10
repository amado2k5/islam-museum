# 98. Islam in Numbers Browser — متصفح الإسلام في أرقام

_Requested by the founder on 8 December 2026; plan approved in chat the same day, with the
founder's two decisions: the numbers live in a **new `figure` class**, and the deep research
phase (browser research with Gemini and ChatGPT on the founder's Mac) runs **in parallel and
continuously** from the start. Lane: `numbers`._

## 1. What it is

A front door over the one graph at `/[lang]/numbers/` — «الإسلام في أرقام» / *Islam in
Numbers* — the one explorer that does not list entities but **figures**. Every card is one
number, set large, with what it counts, the era and place it belongs to, the source the number
is read from named beside it, and a link into the graph. Everything a visitor can ask "how
many, how much, how long, how tall, how often" about Islam lives here:

- the counts **of the Qur'an itself**: surahs, ayat, words, letters, unique words, the
  muqatta'at, the prostrations, the prophets named, the stories told, the oaths sworn, the
  days of creation, the women named, the months, the nights;
- the numbers **around the Qur'an through time**: the scribes of the revelation, the
  memorizers of the first century, the copies of the compilation, the manuscripts that
  survive, the print runs of the modern presses, the count of translations;
- the numbers **of the digital age**: documented print capacity of the King Fahd Complex,
  the great reciters of the last hundred years, view counts of the most-watched recitations —
  always as-at a stated date, never as a floating claim;
- the Prophet's life in numbers: the years of the revelation, the expeditions, the letters
  to the kings, the crowds at the conquest and the Farewell Pilgrimage — every figure with
  its narration variants shown, never ranked;
- Mecca, Medina and Jerusalem in numbers: dimensions, capacities, gates, minarets, the
  expansions and their costs;
- the umma in numbers: mosques in the world, populations, schools of learning, the books
  written about Islam;
- civilization in numbers: the treasuries of the khulafa, the armies, the cities, the
  scholars, the inventions;
- and the corner the founder asked for by name: **the strange, the exquisite, the numbers
  nobody expects** — how many angels are named, how many times Gabriel came, how many days a
  story spans, how many women judges and presidents in Muslim history, the lengths and
  heights and weights the sources state.

## 2. Why it is shaped this way

- **A number never stands without its source.** The publication standard applies in full:
  one source is enough for a figure to enter; a figure without a source does not exist.
  Never an invented or "rounded by the agent" number.
- **Describe, never prescribe — applied to numbers.** Where the sources count differently
  (the ayat count readings, the crowd at the conquest, the number of expeditions), the
  variants are all shown on the card, each cited and labelled, with no verdict — the
  `perspectives` discipline of the charter, in numeric form. Sectarian or contested counts
  are labelled before they are stated.
- **Volatile numbers are dated.** A YouTube view count or a print-run cumulative total is
  true only as-at a date; the record carries that date in EDTF and the card renders
  "as of <date>". Volatile figures are never stated as timeless facts.
- **Exact, enumerated, estimated.** Every record declares its nature: an exact count the
  text states, an enumeration made from a defined corpus (and which corpus), or an estimate
  by a named source. The visitor always knows which of the three they are reading.
- **The golden set is untouched.** Nothing existing changes shape; the class is additive.
  Counts of things already in the graph (`mosques`, `companions`, `battles`…) are computed
  at build time as *live graph counts* where meaningful — the explorer then doubles as a
  mirror of the museum's own coverage, which is stated as coverage, never as the world total.
- **Static, no runtime.** Everything is folded at build time; the page is complete HTML
  without JavaScript; the filter is progressive enhancement. Nothing calls a model or a
  server per visitor.

## 3. Data: the `figure` class

New class `figure`, records at `data/figure/<slug>.yaml`, schema `schema/figure.schema.json`,
registered wherever classes are registered (validator, build-graph, coverage, class enums,
the R2 publishing lists — see §6). Fields:

- `label`, `summary` — in all seven languages for new records per the language rule
  (the lane's packets state it when the founder's 2 December relaxation applies);
- `value` — the number, or `value_min` + `value_max` for a stated range;
- `unit` — a language block (verses, words, people, copies, dinars, mosques, metres…);
- `nature` — `exact` | `enumeration` | `estimate` (required);
- `counted` — what is counted: a language block, plus graph references `about: [class/slug]`
  so the figure links into the museum and the entity pages can one day show their figures;
- `scope` — optional time and place scope: EDTF `date` + Hijri string + calendar + precision
  per the date rules, and `places: [place/…]` references;
- `as_of` — EDTF date for volatile figures (required when the figure is volatile);
- `variants` — zero or more of `{value | value_min/value_max, unit, note (language block),
  sources: [source/…]}` for the counts where the sources differ;
- `tags` — `numbers-browser` plus one `numbers-<section>` tag;
- `sources`, `provenance` — as every record; `status.review: published` with provenance per
  the 15 November ruling.

Sections (the `<section>` of the tag, initial set — a lane can add one by the lanes rule):

| id | Arabic | what it gathers |
|---|---|---|
| `quran-text` | أرقام المصحف | counts of the text itself: surahs, ayat, words, letters, unique words, muqatta'at, prostrations, named prophets, stories, oaths, time-spans in the text |
| `quran-through-time` | القرآن عبر الزمن | scribes, memorizers, compilation copies, manuscripts, print runs, translation counts, the publishing houses |
| `quran-today` | القرآن اليوم | the digital and broadcast age: reciters, recordings, view counts as-at-date, apps, radio and TV hours |
| `prophet` | في عدد النبوة | the Prophet's life in numbers: revelation years, expeditions, letters, crowds, family — variants shown |
| `places` | الأمكنة في أرقام | Mecca, Medina, Jerusalem and the sacred and historic places: dimensions, capacities, expansions, costs |
| `umma` | الأمة في أرقام | the community today: mosques, populations, schools, conversions, the umma's distribution |
| `civilization` | الحضارة في أرقام | treasuries, armies, cities, scholars, books, inventions, the measures of the caliphates |
| `wonders` | عجائب الأرقام | the strange and the unexpected — the founder's corner: angels named, Gabriel's comings, the counts nobody asks for |
| `curated` | منتقاة | tagged figures outside the named sections |

## 4. Architecture

- `scripts/figures.ts` — the build-time fold: reads every `figure` record, validates the
  number/unit/nature coherence (a volatile figure without `as_of` fails validation; a
  variants block without sources fails), groups by section, computes the live graph counts
  for the coverage band, emits the API export.
- `site/src/lib/numbers.ts` — `numberItems()`: the one array the page, the whole-list filter
  index (`site/src/lib/browser-registry.ts`) and `/api/v1/numbers.json` all draw from.
- `site/src/components/sig/NumberPlate.astro` — the signature visual identity: figures set
  in large tabular numerals on carved-plate cards, each plate carrying the number, the
  counted thing, the era chip, the nature chip (exact/enumerated/estimated), the variants
  line where present, and the source line. No figurative imagery; ornament is geometric.
- `site/src/components/sig/NumbersTour.astro` — the landing's signature view: a band of the
  most striking figures of each section — "the counters" — sized so the numbers themselves
  are the design, with an abjad-numeral (حساب الجمّل) geometric ornament as the explorer's
  mark. Rendered statically; no animation required for meaning.
- `site/src/pages/[lang]/numbers/[...page].astro` — the route on the shared paged machinery
  (`site/src/lib/paged.ts`): the landing plus section pages, complete without JavaScript,
  `FullFilter` for the progressive-enhancement filter. Explore menu entry in
  `site/src/lib/nav.ts`; strings in `i18n/{ar,en,ur,fr,es,tr,id}.yaml` in the same commit.
- `/api/v1/numbers.json` — feature export, documented in `site/public/openapi/v1.json` and
  `llms.txt`.
- Home-page emblem: a card in the explorers grid with the abjad/abacus geometric emblem
  (SVG, no depiction), linking to `/[lang]/numbers/`, its strings in all seven languages.

## 5. The unique identity

Every explorer has its own face; this one's face is **the numeral itself**. Where Hisab is a
ledger and Dreams is a night journey, Numbers is a hall of counting: huge quiet numerals,
abjad values, counting beads and geometric star-grid ornament, sections divided by
"counting bands". Arabic-Indic digits (٠١٢٣…) and Western digits are both rendered correctly
per locale through the existing `num()` formatter. Nothing moves unless the visitor asks it
to; the design's richness is typographic, not scripted.

## 6. Files it touches (the full list, per the change gates)

New: `schema/figure.schema.json`, `data/figure/*.yaml`, `scripts/figures.ts`,
`site/src/lib/numbers.ts`, `site/src/components/sig/NumberPlate.astro`,
`site/src/components/sig/NumbersTour.astro`, `site/src/pages/[lang]/numbers/[...page].astro`,
`docs/agents/lanes/numbers.md`, the lane ledger.

Edited: class registration and validation machinery (`scripts/build-graph.ts`,
`scripts/validate*` or the class registry wherever classes are enumerated), coverage script,
`scripts/export-api.ts`, `site/public/openapi/v1.json`, `llms.txt` generation,
`site/src/lib/nav.ts`, `site/src/lib/browser-registry.ts`, the home-page explorers grid
(`site/src/components/Landing.astro` or wherever explorer cards live), all seven
`i18n/<lang>.yaml` files, the hosting-split lists (`workers/site/src/route.js`
`R2_DATA_DIRS`, `workers/r2-sync/batch/publish.mjs`, `run_worker_first` in
`workers/site/wrangler.production.toml`, the exclude list of the assets-only step in
`deploy-env.yml`) for the new `data/figure/` folder, `docs/status.md` and this plan's status
section.

Risk rating: **`non-impacting`** — additive content and one additive explorer; no licence,
privacy, governance or architecture change; submission counts are as-of-17-October and
stated to grow. The `data/figure` addition to the publishing lists is mechanical hosting
plumbing of the kind every new data folder requires, not an architecture change.

## 7. Phases

- **Phase 0 — this plan** (done when this file and the lane row land): the plan doc and the
  lane registry entry, founder review.
- **Phase 1 — the skeleton and the pilot**: schema, fold, page, emblem, i18n, API, and one
  sourced figure per section (9–12 records) proving the shape end to end in production.
- **Phase 2 — the core**: the firmly sourced canon, ~80–120 figures in batches of at most
  25 per commit: the Qur'an's structural counts (per the published counts of the mushaf
  scholarship, variants cited), the compilation history, the Prophet's life numbers, the
  Haramain dimensions, the King Fahd Complex published print figures, the great reciters.
- **Phase 3 — the continuous research lane** (runs in parallel from the start, per the
  founder's decision): browser research on the founder's Mac — Gemini, ChatGPT and the open
  web — compiling the long tail the founder enumerated: the top-1000 questions of number
  about Islam, the normal and the mysterious, the well-known and the never-asked. Every
  candidate number is only a lead until it carries a defined source; batches land as packets
  per the packet pipeline, at most 25 records each, each with its ledger entry. Volatile
  numbers carry `as_of`; contested numbers carry variants; a number that cannot be sourced
  is recorded in the lane's leads file, never padded.

## 8. Acceptance

Phase 1 is done when: `npm run validate` reports 0 errors, `npm test` passes,
`npm run build` passes, coverage is regenerated, the page renders in all seven languages
without JavaScript, every pilot figure shows its source on the card, the API export is
documented, and the home page carries the emblem. The WCAG 2.2 AA and no-JS bars of
`docs/site/README.md` apply in full.

## Status

- 8 December 2026 — requested by the founder in chat; plan approved with the decisions:
  new `figure` class; research in parallel and continuously. Phase 0 written.
- 8 December 2026 — Gate-chain note: a YAML octal trap (PyYAML emits zero-padded Hijri years
  like 0008 unquoted because they are not valid octal, yet the JS parser reads them as numbers,
  crashing the validator's Hijri sanity check) was fixed across all figure records; every Hijri
  value is a quoted string. Batch 4 (three records of the qurra' and the compilation history —
  the four collectors of Bukhari 5003, the seventy of Bi'r Ma'unah, the seventy of al-Yamama,
  verified verbatim against sunnah.com) is staged in `/tmp/numbers-batch4-staging/` and lands
  after the chain completes, since data/ must not change mid-build. The full gate chain —
  validate, then build, then the full test suite, then coverage regeneration — runs unattended
  in shell `gatechain2` with PASS markers in `/tmp/gate-*.log`; coverage commits after it passes.

- 8 December 2026 — Continuous research programme begun (founder's instruction, same day):
  research round 1 on the founder's Mac browser with Gemini produced ~60 sourced leads across
  all nine sections (compiled in `docs/delegation/numbers-leads.md`); ChatGPT not queried that
  round because its composer held another lane's unsent draft — the founder's tab-protection
  rule binds and the round is deferred. Three batches landed from the leads (commits in the lane
  history): batch 1 — seventeen Qur'an-internal counts each verified programmatically against
  the frozen Tanzil text before writing (the prophets' names: Musa 136, Ibrahim 69, Yusuf 27,
  Adam 25, Isa 25, Maryam 34; the 29 muqatta'at suras; the 11-letter longest word; al-Baqara 286
  and al-Kawthar 3; the six animal-named suras; the stated time-spans of the wonders band);
  batch 2 — eleven records of the Prophet's decade from Zad al-Ma'ad and the sira (27 ghazawat
  with the 25/29 variants, the nine combats, the ~60 saraya, Badr 314, Uhud 700, the martyrs'
  65/70, the 10,000 of the conquest, Hunayn's 12,000, Tabuk's 30,000 flagged as chroniclers'
  exaggeration, seven children, eleven wives); batch 3 — al-Bukhari's 2,602 with the repetition
  variants and his 600,000 sifted corpus, the 2012 Hajj peak of 3,161,573 on the official count,
  the mushaf's fifteen lines. Verification discipline proven in both directions: Nuh's count
  failed verification against the frozen text (33, not the popular 40+) and the 2020 COVID Hajj
  figure was dropped for irreconcilable sources — both stay leads, never padded. 46 figure
  records total. The full gate chain (validate → build → test → coverage) running at this
  entry's writing.

- 8 December 2026 — Phase 1 skeleton and pilot landed locally (commits `3898c6bdd11`,
  `54abbe7f17d`, `b8eaa7e7cd4`, `9754176ba4f`; not pushed): the `figure` class — schema,
  validation (`scripts/figures.ts` coherence rules: exactly one of value / value_min+max;
  a range needs both bounds; variants carry sources), registration across the build fold,
  browse and export machinery; the `/[lang]/numbers/` explorer (counters' band, counting
  bands, carved-plate cards, no-JS complete, filter as progressive enhancement);
  `/api/v1/numbers.json` documented in the OpenAPI description and llms.txt; nav and i18n
  in all seven languages in the same commit; a pilot of 14 sourced figures across all nine
  sections with 4 new source records (Farrin 2019 for the verse-count variants, Pew 2017,
  Arab News/KFQPC 2013, Wasserstein 2012). `npm run validate`: 0 errors. The hosting-split
  lists needed no change — verified: `R2_DATA_DIRS` covers dist output directories only, and
  entity data ships inside the compiled graph/API (the `api` prefix and language trees are
  already R2-served), so `data/figure/` has no static output of its own. Leads file:
  `docs/delegation/numbers-leads.md`. Open items: the home-page emblem touches
  `site/src/components/Landing.astro`, which carries another lane's uncommitted work —
  founder decision needed on sequencing; `npm run build` verification of the full site
  outstanding at this entry's writing; coverage regeneration and the continuous
  browser-research rounds (Gemini, ChatGPT, web) are the immediate next steps.

- 8 December 2026 (continued) — Research batches 1–5 landed locally (commits `6861da20f85`,
  `81f17f77aa7`, `eea5dd40300`, `58865262615`; batch 4 — the four Ansar collectors and the
  seventy martyrs of Bi'r Ma'unah and Yamama — remains staged in `/tmp/numbers-batch4-staging/`
  and lands after the build, per instruction). Batch 5: the angels the Qur'an names (two
  strictly — Gabriel three times, Michael once — verified against the frozen uthmani text with
  naive substring matching only after orthographic normalisation: مِيكَىٰلَ in 2:98, هَـٰرُوتَ
  وَمَـٰرُوتَ in 2:102 defeat naive matching), Gabriel's three occurrences, the codices Uthman
  sent (five on the famous count with the transmission's own variants: al-Dani's four,
  al-Sijistani's seven, Ibn al-Jazari's eight — the museum's own concept/masahif-al-amsar
  documents the dispute), and the fourteen prostration verses with the Shafi'i–Hanbali fifteen.
  Figure count: 50 records. Gate state: a stale `date.hijri.match` crash log turned out to be
  from the interrupted earlier chain — a YAML-parse scan of all 94,726 YAML files found no
  numeric Hijri values. One real validation error was found and fixed (hajj-pilgrims-2012 scope
  date status `documented` → `historical`, the schema's value); one error in the scan output
  belonged to another lane's untracked in-progress quote file, already fixed by its owner.
  A fresh standalone validate is running; the sequential validate → build → test → coverage
  chain starts only after it reports 0 errors. The browser workspace is still inaccessible
  ("workspace is not on screen"); the Gemini tab closure and the deferred ChatGPT round
  (composer occupied by another lane's unsent draft) remain pending.

- 8 December 2026 (validation outcome) — the fresh standalone validate finished: 94,648
  entities, **2 errors, both in another lane's untracked in-progress quote files**
  (`data/quote/khadija-allah-al-salam.yaml`, `data/quote/khadija-double-business-share.yaml` —
  typed honorifics, being actively written by the quotes lane right now; a second file appeared
  between two validate runs). **Zero errors in any figure, source or numbers-lane file.** The
  chain was NOT started because the monolithic `npm run validate` (no path filtering) cannot
  exit 0 while the quotes lane's untracked work-in-progress violates the honorifics rule —
  a cross-lane blocker this lane must not fix, revert or stash. Options for the founder/orchestrator:
  (a) wait for the quotes lane to finish and clean up, then start the chain; (b) accept a
  validate run whose only errors are untracked other-lane files as the gate for the chain;
  (c) add path filtering to validate. Batch 4 remains staged, batch 5 committed; 50 figure
  records in the tree.

- 8 December 2026 (chain launched) — the quotes lane finished fixing its files and the third
  standalone validate reported **0 errors** (94,648 entities; exit=0, `/tmp/val-standalone3.log`).
  The full sequential gate chain was then launched in background shell `gatechain` exactly as
  instructed — `npm run validate && npm run build && npm test && npm run coverage` — with logs
  at `/tmp/gate-validate.log`, `/tmp/gate-build.log`, `/tmp/gate-test.log`, `/tmp/gate-coverage.log`
  and PASS markers in `/tmp/gate-chain-status.txt`. Build is expected to take over an hour.
  Nothing under `data/` may be edited while the chain runs. When the chain completes: commit the
  regenerated coverage, land batch 4 from `/tmp/numbers-batch4-staging/` (quoting already verified:
  hijri years are quoted strings), revalidate, commit. The browser workspace remains inaccessible
  ("workspace is not on screen") — Gemini tab closure and the ChatGPT round still pending on it.

- 8 December 2026 (research continues during the chain) — while the gate chain runs, four
  further batches were verified and staged in `/tmp` (never touching `data/` mid-build):
  batch 6 — the mushaf counted upon itself, all programmatically reproducible over the frozen
  Tanzil text: 82,378 words and 330,923 letters (imla'i, without opening basmalas), with the
  classical counting transmissions of al-Dani's *al-Bayan* as variants (Ata' ibn Yasar's 77,439
  words; five chained letter-counts from 321,250 to 323,671) — the museum's letter count lands
  within two hundred of the Kuwaiti ministry's printed 330,733; the longest verse (al-Baqara 282,
  551 letters, 145 words) and the shortest (nine two-letter verses: Ta-Ha, Ya-Sin and the seven
  Ha-Mim openings) verified by enumeration; 14,877 distinct word-forms. Batch 7 — the wonders
  corner: the name Allah 2,704 times with the clitic-inclusive methodology (standalone 2,153;
  the popular 2,699 explicitly noted as methodologically irreproducible), 114 basmalas, the
  command 'say' 333 times, the address 'O you who believe' 89 times. Batch 8 — places: the
  Kaaba's height 12.95 m since Ibn al-Zubayr's rebuild with the historical variants (4.32
  Abraham's, 8.64 Quraysh's) and the longest wall 12.04 m, sourced to the official measurements
  via Saudipedia. Batch 9 — quran-today: KFQPC's 18m/year capacity as of 2018 with the 20m
  variant as of 2023, translations in 78 languages, cumulative 361m copies as of 2018. Batch 10 —
  seerah: the nine documented letters to the kings with Ibn Sa'd's six-envoys-of-one-day variant
  and Ibn Hisham's own 'I forgot' as testimony to the transmission. New source records staged:
  al-Bayan of al-Dani, the Sira of Ibn Hisham, two Saudipedia pages. All 21 staged files
  YAML-validated; they land after the chain completes. Also discovered this morning: the first
  chain attempt died silently when its background shell was killed at a session boundary — the
  chain now runs detached under `nohup` (`/tmp/gate-chain-runner.sh`) and survives sessions.

- 8 December 2026 (chain outcome: blocked cross-lane, diagnosis) — the detached chain ran
  validate PASS (08:24, 0 errors), the full astro build (78 minutes of page generation, all
  seven languages pagefind-indexed, check:site passed) and then **failed at check:weight
  (10:54)**: `/ar/event/hijra/` HTML 200.0+ KB against its 200 KB leveled-reading budget and
  `/ar/modern/` 170.3 KB against its 170 KB browser-home budget — margins of well under
  400 bytes each. Diagnosis, with measurements: check-weight counts raw index.html plus the
  /shell/*.js scripts (CSS is not counted). The failing pages belong to the education and
  modern browsers, not this lane; `/ar/modern/` was calibrated at 135 KB on 6 November and
  the hijra page at 169.2 KB on 12 November (when the founder raised its budget 160→200) —
  i.e. the shared chrome has grown ~30 KB in a month across all lanes. This lane's total
  contribution to every page is the numbers mega-menu item, measured at 234 bytes in the
  built HTML — and every nav item carries the same description-span markup, so it cannot be
  slimmed selectively. **Proof the failure is not this lane's: removing the item entirely
  (234 B) would still leave /ar/modern/ ≈ 73 bytes over budget.** The precedents in
  check-weight.ts itself: 25 October — shared chrome was slimmed so the original ceiling
  held; 12 November — the founder raised three budgets by decision after chrome growth.
  Neither remedy is within this lane's authority (never lower/raise a rule; never touch other
  lanes' areas): the chain is therefore parked, the lane awaits a founder decision or a
  chrome-slimming pass by the site lane. Everything needed to resume is in
  `/tmp/numbers-lane-handoff.txt`; batches 4, 6, 7, 8, 9, 10 (17 figure records, 4 source
  records) are staged YAML-valid in /tmp and land once the chain is green. NOTE: the first
  chain attempt also revealed that background shells die at session boundaries — any rerun
  must use `/tmp/gate-chain-runner.sh` under nohup.

- 8 December 2026 (batch 13 landed; lane clean; weight blocker re-confirmed) — the continuing
  worker re-established state: all staged batches (4, 6–12) had already landed; 98 figure
  records were in the tree. Batch 13 — begun by the previous worker as `/tmp/numbers-batch13-staging/gen13.py`
  and finished this session — landed as two commits (`02490dab3f5` eleven source records,
  `feda824b74a` twenty-four figure records): the measured present of the Haramain (Grand
  Mosque's thirteen 89-m minarets, ~3M capacity, 107k/h Mataf rate, ~1.5M m² and first-
  expansion results; the Prophet's Mosque's 250 canopies, 27 domes, ten minarets, ~400,500 m²;
  the 144,000 m² Aqsa compound per the Jerusalem Waqf's own page; the Dome of the Rock's
  20.44 m inner dome with Creswell's 20.20 m as variant), the umma's dated mosque counts
  (US 2,769 per ISPU 2020; Türkiye 89,817 per Diyanet end-2021), the Birmingham fragment's
  two folios (568–645 CE per the Cadbury FAQ), eight named-word enumerations each reproduced
  programmatically over the frozen Tanzil simple-clean text with clitic-inclusive counting
  (al-Qur'an 50, al-Rahman 160, al-qiyama 70, Ramadan 1, al-shams 30, al-qamar 25, al-layl 73,
  al-nahar 53 — standalone forms as variants), the five "seven heavens" phrases, and al-Sufi's
  1,018 stars (Ptolemy's 1,022 as variant). Independent verification this session: all eight
  word counts re-derived exactly (the layl total needed the two-clitic rule for وبالليل at
  37:138); ISPU, the Hashemite Fund and Museum With No Frontiers pages fetched and confirmed.
  Three repair commits followed (`9cfa2805582`, `2123edad9da`): the YAML octal trap again —
  unquoted `edtf: 0691/0964` crashed the pipeline test's full-repo validate — plus
  `scope.date.status: documented` outside the schema enum (now `historical`, the batch-3 fix)
  and Arabic-script parentheses in five Urdu summaries missing the U+2066/U+2069 isolates.
  Lesson recorded: gen-script YAML needs a post-generation pass for quoted date strings,
  enum values and parenthesis isolates before landing. Standalone `npm run validate` after
  the repairs: 94,970 entities, **3 errors, all in another lane's untracked in-progress
  source files** (`data/source/bidaya-nihaya-dar-al-ghad-1991.yaml`,
  `data/source/sira-nabwiyya-ibn-kathir-abd-al-wahid.yaml` — provenance.layer and a
  parenthesis isolate; left for their owner) — **zero errors in any numbers-lane file**.
  `npm test`: 34,153 passed, 1 failed — the repository-content validate test, failing only
  on those same two other-lane untracked files (my own three error classes were fixed and
  re-verified by the standalone validate). `npm run graph` + `npm run coverage` regenerated
  (`6de3024ace1`: 94,983 entities, 122 figures). `npm run check:weight` re-run on the
  existing dist: the same two cross-lane breaches stand — `/ar/event/hijra/` 200.0/200.0 KB
  and `/ar/modern/` 170.3/170.0 KB — the lane's 234-byte nav item cannot be the cause;
  the founder decision or a chrome-slimming pass is still the blocker. Figure count: 122
  records. The home-page emblem remains blocked on `Landing.astro`'s other-lane work.

- 9 December 2026 (batches 15–16 verified; browser round 4; PR 10101 pending at writing) — the continuing worker verified the in-flight tree rather than trusting it: every one of batch 15's twenty exact-form counts was recomputed from the frozen Tanzil simple-clean text with the batch-14 clitic rule (0 mismatches), and cite-check passed for all twenty. The home-page Islam in Numbers emblem was checked as a card-only geometric SVG diff and the `pages.numbers` interface keys were confirmed in all seven languages. A cross-lane blocker inherited from main — the malformed YAML of `data/source/nguyen-exegesis-muqattaat.yaml` — was repaired in its own small commit (`fbe2136a9e5`) by quoting the colon-bearing bibliographic scalars only; no fact or wording changed. Batch 15, the emblem and that repair were merged forward with current main and locally validated to exit 0. Browser round 4 was then completed in a fresh Gemini tab on the founder's Mac browser: Gemini, not signed in, returned twelve quantitative leads (Minaret of Jam, Kuwait Towers, Kairouan, Sultan Hasan, the Roda Nilometer, a Berlin Kufic gravestone, the Topkapı Scroll, al-Sufi's constellations, the Cairo Geniza, al-Biruni's measurement, Ottoman cash waqfs and Sinan mosque attributions); the tab was closed, and all twelve are recorded in `docs/delegation/numbers-leads.md` strictly as leads pending direct source verification. Batch 16 was written and independently verified: eight exact consecutive-phrase enumerations over the frozen Tanzil text — ya ayyuha al-nas 20; al-hamdu lillah 21 exactly / 23 with wa-; subhan Allah 5 exactly / 9 with wa- or fa-; the al-Rahman refrain 31; sirat mustaqim 23; ʿadhab alim 37 exactly / 46 with bi- or wa-; ghafur rahim 42; al-ʿAziz al-Hakim 29. Cite-check passed all eight; `npm run graph && npm run coverage` regenerated the report at 95,140 entities and 174 figure records; full `npm run validate` on the merged batch-16 tree exited 0. PR #10101 carries batches 15–16, the emblem, the YAML repair and these notes; at the time of this entry its GitHub checks are still running and it has not merged. The duplicate pre-merge batch-15 stash is deliberately retained at `stash@{0}` and the pre-commit backup remains at `/tmp/numbers-inflight-backup-20261209145001`.

- 10 December 2026 (batch 17 verified; round-4 leads exhausted; ChatGPT unavailable) — PR #10101 is now merged (`20efd73c48b9`), so the previous entry's pending state is closed. The continuing worker verified all twelve Gemini round-4 leads directly against their defining institutional or scholarly sources and wrote batch 17: twelve figure records (Minaret of Jam 65 m; Kuwait Towers 185 m; Kairouan minaret 32 m; Sultan Hasan footprint 7,906 m²; Roda nilometer pillar 10.50 m with the 16-cubit variant; Berlin I.4465 width 106 cm; Topkapı Scroll 114 catalogued drawings; al-Sufi 48 constellations; Cambridge Geniza 193,000 fragments; al-Biruni horizon dip 34 arcminutes; Bursa cash waqfs 1,559 stable-return cases; Sinan study 48 masonry domed mosques) plus seven newly registered source records, reusing the MWNF source family for the four MWNF monument/object records. Citation check: 12 pass, 0 fail. Important corrections are recorded in `docs/delegation/numbers-leads.md`: Cambridge's own figure is 193,000, not Gemini's rounded 190,000; Gemini's approximate al-Biruni radius was not reused, only the text's exact 0;34-degree dip was landed; Çizakça's article title scope 1555–1823 is distinct from the 1667–1805 evaluated profit/capital series. The branch was fast-forwarded/merged through origin/main `c99406027fb` before checks. Full `npm run validate` on the merged tree exited 0 (95,169 entities, 455,474 prose files, 0 errors); `npm run graph && npm run coverage` exited 0 and regenerated `docs/coverage.md` at 95,169 entities, 1,812 wanted stubs and **186 figure records**. A ChatGPT browser round was attempted through the Mac-browser control surface, but the workspace was not on screen (`browser_tab tabs` could not attach), so no ChatGPT tab was opened and no new leads were harvested. Local disk pressure interrupted the first graph run; only ignored generated caches and this lane's temporary PDFs/logs were removed, never tracked content. Push and PR creation follow this entry; the cross-lane `/ar/event/hijra/` and `/ar/modern/` weight-budget blocker remains a founder/site-lane decision, not caused by this lane.

- 10 December 2026 (batch 18 verified; 211 figures locally) — PR #10290 merged as `f3b339b1e17`, closing the previous entry's push state. The continuing worker synced forward through origin/main and wrote batch 18: twenty-five further Qur'an-internal exact-form enumerations over the frozen Tanzil simple-clean text, each carrying the standalone-only count as a cited variant: al-nabi 31 (30 standalone), al-nubuwwa 5 (2), al-hikma 18 (5), al-kufr 15 (11), al-fasad 6 (6), al-sidq 3 (1), al-qalb 1 (1), al-ihsan 3 (2), al-qital 8 (8), al-shahada 13 (2), al-fitna 8 (6), al-dalal 4 (3), al-salam 7 (5), al-arsh 20 (20), al-qalam 2 (0), al-riba 7 (7), al-khamr 3 (3), al-maysir 3 (0), al-bahr 32 (23), al-jibal 31 (24), al-anhar 43 (43), al-nujum 9 (6), al-hadid 3 (3), al-dhahab 2 (2), al-fidda 2 (0). Verification was threefold: generation from `data/work/quran-source/tanzil-simple-clean-v1.1.txt`; an independent token-membership recomputation (0 mismatches); and re-derivation from the frozen `text_search` fields of the 6,236 ayah passage records (82,826 tokens, 0 mismatches). `npm run cite-check` passed 25/25; full `npm run validate` exited 0 (95,194 entities, 455,474 prose files); `npm run graph && npm run coverage` exited 0 and regenerated `docs/coverage.md` at 95,194 entities, 1,812 wanted stubs and **211 figure records**. The browser control surface again reported "workspace is not on screen", so no Gemini/ChatGPT tab was opened; a short direct-web research round instead added verified leads on Zamzam, Hassan II Mosque, Cordoba and al-Jazari to the leads file. `npm test` then passed on the merged tree after the worktree's missing `site/node_modules` symlink was repaired (79 files, 34,173 passed, 2 skipped, 0 failed). PR #10307 merged as `3f272dfabe3`; the branch was fast-forwarded back to origin/main and the generated `.cache/graph.json` was deleted.

- 10 December 2026 (batch 19 verified; round-5 leads landed; 218 figures locally) — the continuing worker verified the four round-5 topic areas directly against their defining sources before writing anything. Batch 19: seven figure records and six new source records. Zamzam three ways, variants honestly carried: depth 30 m (Saudipedia Q&A, citing the General Authority and SPA) with the SGS research centre's 30.5 m as cited variant; diameter 1.5–2.5 m (Saudipedia) with the SGS internal 1.08–2.66 m as cited variant; pumping rate 11–18.5 L/s (Saudipedia article). Hassan II Mosque exactly as the founder's standard demands: the foundation's own two pages disagree with each other and with the tourism council, so the height card carries 200 m (FMH2 minaret page) with 210 m (Casablanca Regional Tourism Council) and 190.50 m above the prayer-hall level (FMH2 dimensional table) as cited variants, no verdict; plus capacity 25,000 inside / 80,000 outside (tourism council) and the 30 km qibla-directed laser from the 15.5 m jamour. al-Jazari's fifty devices were verified inside the full text of Hill's 1974 translation itself — the author's own introduction says the book comprises fifty specimens in six categories, and Hill's manuscript chronology gives completion in 1204 or 1206, both dates shown. Cordoba's 856 columns stay an open lead: the official pages found in round 5 do not expose the count in readable text. Corrections made after generation, before landing: the validator's one-section-tag rule forced single numbers-<section> tags on three records; book/jazari-ingenious-devices does not exist as an entity so the about-reference became person/al-jazari-engineer; Arabic-script parentheses in three source records were wrapped in U+2066/U+2069 isolates. Full `npm run validate` on the tree exited 0 (95,207 entities, 455,474 prose files, 0 errors); `npm run graph && npm run coverage` regenerated `docs/coverage.md` at **218 figure records**. The browser control surface remains unavailable to this lane, so verification was again direct-web (web_search/webfetch), no AI tabs. Push, PR #10318 and merge (`9833669428d`) completed this session; the generated `.cache/graph.json` was deleted after coverage. Figure count on main: 218 records.

- 10 December 2026 (batches 20–21 verified; 234 figures locally) — the continuing worker
  verified two small batches directly and merged forward through origin/main before the gate
  run. Batch 20, the seerah/early-community batch, landed twelve figure records and five new
  source records: the first Abyssinia migration as a no-verdict variants card — twelve men in
  al-Raheeq al-Makhtum as quoted by Islamweb, eleven in Dar al-Ifta's article, and ten in the
  close of Ibn Ishaq's first-named list in Ibn Hisham's al-Saqqa recension, which was checked
  directly («فكان هؤلاء العشرة أول من خرج»); four women in the first migration; eighty-three
  men in the second migration with Ibn Jarir's eighty-two as variant; eighteen women with
  nineteen as variant; six first Ansar converts with Musa ibn Uqba's eight as variant; twelve
  first-Aqaba delegates; and the Dar al-Ifta first-four-years article's attributed six-month
  accounting of forty-five Muslims, twenty-seven men, eighteen women, thirty-four well-off,
  eleven poor and sixteen tribes. The early-community cards explicitly say the article gives
  no detailed counting method, so the museum presents its account rather than a sira consensus.
  Batch 21, a small wonders-duration batch, landed four further records verified directly in
  the frozen Tanzil simple-clean text: Badr's angelic reinforcement as one variants card
  (1,000 in al-Anfal 9, 3,000 in Al Imran 124, and the conditional 5,000 marked angels of
  Al Imran 125, never summed or ranked), Moses' forty appointed nights composed of thirty plus
  ten, and Joseph's seven plentiful and seven hard years as separate exact spans. Corrected
  `npm run cite-check` invocation passed 16/16. Full `npm run validate` on the merged data tree
  exited 0: 95,228 entities, 455,474 prose files, 0 errors; the later same-session fast-forward
  through `e855884c4f9` touched university files, not `data/` or `content/`. `npm run graph &&
  npm run coverage` exited 0 and regenerated `docs/coverage.md` at 95,228 entities, 1,812
  wanted stubs and **234 figure records**; `.cache/graph.json` was deleted. The Cordoba
  856-column lead was checked again against official, academic and secondary pages and remains
  UNVERIFIED, so no Cordoba column-count record was written. Browser control remained
  unavailable, so verification was direct-web and direct-text rather than AI-browser leads.

- 10 December 2026 (batch 22 written and validated; 248 figures locally) — the continuing
  worker merged forward through origin/main and landed the verified GASTAT Hajj 1447/2026
  statistics as the present-day umma batch. One new source record,
  `source/gastat-hajj-statistics-2026`, defines the official publication: the Arabic press
  release of 26 May 2026 was read directly and the English PDF was checked for the detailed
  tables; the methodology is the Ministry of Interior's administrative records. Fourteen
  volatile figure records carry `as_of: 2026-05-26` and the 1447 AH / 2026 scope: total
  pilgrims 1,707,301; external 1,546,655; internal 160,646; men 893,396; women 813,905;
  165 external-pilgrim nationalities; air arrivals 1,485,729, road 54,429 and sea 6,497;
  Saudi internal pilgrims 111,715; non-Saudi resident internal pilgrims 48,931; Makkah Route
  beneficiaries 388,694; workforce serving pilgrims 441,049; volunteers 26,701. Cite-check
  passed 14/14. Full `npm run validate` exited 0: 95,243 entities, 455,474 prose files,
  0 errors. `npm run graph && npm run coverage` exited 0 and regenerated `docs/coverage.md`
  at 95,243 entities, 1,812 wanted stubs and **248 figure records**; `.cache/graph.json` was
  deleted after coverage. The browser control surface remained unavailable ("workspace is not
  on screen"), so verification was direct-web rather than a Gemini or ChatGPT round.

- 10 December 2026 (batch 23 written and validated; 254 figures locally) — the founder's
  civilization-measures item was taken first: six figure records now carry the transmitted army
  numbers of Qadisiyya and Yarmuk with their variants and no verdict. At Qadisiyya the Muslim
  army opens with al-Baladhuri's 9,000–10,000 and carries Khalifa ibn Khayyat's overlapping
  7,000–8,000, 6,000–7,000 and 8,000–9,000 transmissions plus al-Dinawari's about 20,000; the
  Sasanian army opens with al-Baladhuri's 120,000 and carries Khalifa's 60,000 reports plus the
  compressed 40,000 report immediately followed in the text by the seventy elephants; the elephants open with 30
  and carry the transmitted 70. At Yarmuk the Muslim army is al-Baladhuri's 24,000; the
  Byzantine army opens with his about 200,000 and carries Ibn Ishaq's 100,000 and Ibn
  al-Kalbi's 300,000 through Khalifa; the Byzantine dead are the transmitted about 70,000. The
  wording on every card says these are transmitted reports, not settled field counts. Direct
  verification used the museum's registered sources: the relevant Khalifa ibn Khayyat pages
  were checked in the archive.org OCR text of the registered scan, while the Baladhuri and
  Dinawari wordings were checked against digitized text renderings matching the passages already
  scan-read in the published event dossiers. Cite-check passed 6/6. The first full validate run
  exposed only the lane's own malformed Hijri intervals; the Hijri scope was corrected to the
  quoted approximate year `0015~` with `status: debated`, and the rerun exited 0: 95,249
  entities, 455,474 prose files, 0 errors. Browser control remained unavailable, so no new AI
  lead round was attempted. After PR #10389 merged, a closer parallel reading of Khalifa and
  al-Dhahabi caught that Khalid ibn Umayr's compressed 40,000 report belongs with the Sasanian
  side, not the Muslim card; the correction is being landed separately rather than rewriting the
  merged batch.

- 10 December 2026 (batch 24 written and validated; 270 figures locally) — the continuing
  worker merged forward through origin/main and landed the wonders-corner batch from the
  founder's programme: sixteen figure records of numbers stated in the Qur'an text itself,
  every one verified directly in the frozen Tanzil simple-clean text before writing. Abraham's
  four birds (al-Baqara 260); the twelve springs of Moses' people, stated identically in
  al-Baqara 60 and al-A'raf 160; the twelve tribes in the same verse of al-A'raf; the seven
  gates of Hell (al-Hijr 44); the nineteen guardians of the Fire (al-Muddaththir 30, with the
  card explicitly refusing to interpret the number beyond the verse); Jonah's people at one
  hundred thousand with the verse's own rider "or more" carried in the summary rather than as
  a pseudo-variant, since an unbounded variant cannot satisfy the value-pair rule; the
  ninety-nine ewes against one in David's parable (Sad 23); the eleven stars of Joseph's
  dream; the seventy chosen men of al-A'raf 155; the reported counts of the cave sleepers —
  the card carries no verdict, shows the transmitted sayings as the range three to seven with
  each of the three sayings (three, five, seven, the dog counted after) as cited variants, and
  quotes the verse's own close that God knows best their number; the grain that bears seven
  ears of a hundred grains, shown as seven hundred with the two stated components as variants;
  the four sacred months among the twelve of at-Tawba 36; Zechariah's sign of three days in
  Al Imran 41 with the three nights of Maryam 10 as cited variant; the ten complete days of
  the tamattu fast with the three and the seven as variants; the two full years of nursing;
  and the seven of the oft-repeated, with the card stating plainly that identifying the
  mathani is a chapter of exegesis the museum does not settle. Corrections after generation,
  before landing: the validator's value-pair rule forced the cave-sleepers card onto the
  value_min/value_max pair of the transmitted range and dropped Jonah's unbounded "or more"
  variant into the summary; one Arabic grammatical slip (هذا البطاق for هذه البطاقة) was fixed.
  Cite-check passed 16/16. Full `npm run validate` on the merged tree exited 0: 95,265+
  entities, 455,474 prose files, 0 errors. The browser control surface reported "workspace is
  not on screen" again, so no Gemini or ChatGPT lead round was possible this session and no
  new leads were harvested; the wonders-corner items that remain unwritten (Jonah's days in
  the fish per the exegetes, Talut's river-crossing count, Abraha's elephant or elephants, the
  ninety-nine names counting traditions, the measures of qirat and mithqal) all need classical
  or hadith sourcing beyond the Qur'an text and stay on the programme list.

- 10 December 2026 (batch 25 written; mosque counts beyond the US and Türkiye begun; 275
  figures locally) — the continuing worker took the founder's umma-today item in the same
  session. Direct verification, no AI-browser leads: the SIMAS statistics page of the
  Indonesian Ministry of Religious Affairs was fetched and read on 10 December 2026 —
  320,065 registered masjid, 396,370 mushalla, 716,435 total worship places across 38
  provinces, 266,032 mosques on waqf land, East Java the largest provincial count; the two
  GASTAT Services Statistics PDFs were downloaded and text-extracted locally, the 2024
  publication's key-indicators passage reading verbatim that mosques and grand mosques
  reached 78,094 and the 2023 publication that mosques reached 74,482. Three new source
  records (the SIMAS dataset and the two GASTAT publications) and five figure records: the
  four Indonesian cards volatile with as_of 2026-12-10 since the registry is continuously
  updated, and the Saudi card headed by the 2024 publication with the 2023 count as the
  cited earlier reading. The Saudi summary explicitly frames the two readings as successive
  publications, not a discrepancy. Cite-check passed 5/5. Egypt, Bangladesh, India and Iran
  remain open: the Egyptian minister's May 2025 parliamentary answer of about 160,000
  mosques including about 38,500 zawaya is on record in the press but awaits the written
  ministerial reply or a CAPMAS table read directly; leads are noted in
  docs/delegation/numbers-leads.md. The browser control surface remained unavailable.

- 10 December 2026 (batch 26 written; umma-today mosque counts for Egypt, Pakistan,
  Bangladesh and Iran, plus the first classical-sourced wonders card; 284 figures locally)
  — the continuing worker took the founder's umma-today items in the same session, all by
  direct verification without AI-browser leads. Egypt resolved properly: the CAPMAS annual
  bulletin of social services statistics 2023-2024 was downloaded from moss.gov.eg and its
  two mosque tables read visually page by page (the embedded Arabic extracts garbled, exactly
  as the batch-25 lead feared) — table 5: 79,531 government mosques, 37,877 government
  corners, 38,574 imams in 2024; table 6: 21,584 civil mosques, 17,276 civil corners, both
  tables footnoted "according to the Ministry of Awqaf". Landed as three cards: the labelled
  museum-summed 101,115 mosques, the summed 55,153 corners, and the 38,574 imams; the
  minister's spoken parliamentary answer of 15 May 2025 (~160,000 mosques including ~38,500
  zawaya, verbatim in al-Masry al-Youm) landed separately as two estimate cards, the summary
  noting the CAPMAS total of mosques and corners (156,268) sits close to it, no verdict.
  Pakistan: 600,403 mosques in the PBS Economic Census 2023 read verbatim off the Bureau's
  own page. Bangladesh: the Islamic Foundation's undated round estimate of more than 300,000
  as carried by Arab News 2021 (BBC 2016, Dhaka Tribune and DW 2020 concurring), honestly
  labelled as no census. Iran: 78,661 in the province table of the National Cultural
  Observatory's report no. 45 (summer 1402 SH / 2023), the Mosques Affairs Centre's 79,668
  and the Endowment Organization's ~85,000 as cited variants, the unbounded figures (>70k,
  >72k, >79k) and the February 2025 seminary figure of ~70,000 in the summary per the
  unbounded-variant rule — a documented-discrepancy card with no preferred figure. And the
  first classically-sourced wonders card: the ninety-nine names of the hadith of Abu Hurayra,
  the matn verified in the museum's own scan-checked passage record passage/muslim-2677
  (Sahih Muslim 2677), the card stating plainly that the sahih narration gives the count
  without listing the names and that the enumeration literature is a chapter the card does
  not settle. India stays open: no official count exists and the press figures are unsourced
  round numbers. Corrections after generation, before landing: YAML plain-scalar colons in
  the French, Spanish, Turkish and Indonesian summaries of several cards were replaced with
  dashes (the validator's YAML parse), and the wonders card's quotation marks were converted
  to Arabic guillemets. Cite-check passed 14/14. The browser control surface remained
  unavailable this session, so no Gemini or ChatGPT lead round was attempted.

- 10 December 2026 (batch 27 written; classical wonders, Prophetic measures and early Islamic
  weight standards; 296 figures locally) — the continuing worker took the remaining
  classical-wonders leads and the qirat/mithqal/mudd/saʿ measure leads in one batch, all by
  direct verification without AI-browser leads. Twelve figure records and four source records:
  Jonah's reported forty days in the fish with Qatada's three and Jaʿfar al-Sadiq's week as
  cited variants (`figure/jonah-fish-days`); Talut's explicit 313 faithful crossers in one
  al-Baraa transmission, with the inexact "three hundred and a few above ten" shown honestly
  as the bounded 313–319 transmission and al-Suddi's separate 4,000-crossers stage beside it
  (`figure/talut-faithful-crossers`); Abraha's one named elephant Mahmud with the transmitted
  eight- and twelve-elephant sayings beside it (`figure/abraha-elephants`); the agreed four
  Prophetic mudds in one Prophetic saʿ (`figure/prophetic-saa-mudds`); the majority saʿ
  capacity expressed exactly as sixteen thirds of a ritl with the Hanafi twenty-four thirds
  and Imami twenty-seven thirds as variants (`figure/prophetic-saa-ritl-thirds`); the three-
  school mudd as four thirds of a Baghdadi ritl with the Hanafi six thirds as variant
  (`figure/prophetic-mudd-ritl-thirds`); twenty qirats in the Iraqi mithqal against the
  twenty-four-part Mecca/Egypt/Syria ratio (`figure/iraq-qirats-per-mithqal`); the Baghdad
  qirat's 0.2125 g in the Abd al-Malik reform table with the inherited Byzantine siliqua
  0.1888 g, the Fâris qirat 0.1770833 g and the archaeological Egyptian glass-harruba average
  about 0.196 g as variants (`figure/abdulmalik-qirat-weight`); the 4.25 g shariʿi
  mithqal-dinar of Abd al-Malik's distinctively Islamic coinage (`figure/abdulmalik-mithqal-weight`);
  the funeral prayer's one qirat (`figure/funeral-prayer-qirat`), following the funeral through
  burial as two qirats (`figure/funeral-burial-qirats`), and the companionly mudd in the
  Uhud-of-gold hadith with the half-mudd stated in the same text (`figure/uhud-gold-mudd-measure`).
  New sources: `source/tdv-sa`, `source/tdv-mud`, `source/tdv-kirat` and `source/tdv-miskal`.
  Verification: Quran.com's tafsir API was re-read at the registered endpoint
  (`api.quran.com/api/v4/tafsirs/14/by_ayah/...` for Ibn Kathir, resource 15 for al-Tabari):
  37:142 and 37:144 for Jonah, 2:249 for Talut, 105:1 for Abraha. The hadith cards were checked
  against the museum's scan-checked passage records `passage/muslim-0945`,
  `passage/muslim-api-2196`, `passage/bukhari-api-47` and `passage/muslim-2540`. The TDV
  website returned an anti-bot shell to direct fetching, so the identical KÜRE `llms.txt`
  mirrors were read directly; the mirror's omission of the qirat HTML measurement tables was
  covered by indexed TDV table text, and that limitation is disclosed in the source record.
  Corrections after generation, before landing: an initial pseudo-variant of exactly 300 for
  Talut was removed because the sources say "three hundred and a few above ten", not 300; it
  became the bounded 313–319 inexact transmission. The mithqal-ratio card was corrected from
  Baghdad to Iraq where TDV's sentence is regional, while the 0.2125 g qirat remains Baghdad's
  own row in the reform table. Cite-check passed 12/12. Full `npm run validate` exited 0:
  95,303 entities, 455,474 prose files, 0 errors. `npm run graph && npm run coverage` exited 0
  and regenerated `docs/coverage.md` at 95,303 entities, 1,812 wanted stubs and **296 figure
  records**; `.cache/graph.json` was deleted after coverage. The browser control surface
  remained unavailable, so no Gemini or ChatGPT lead round was attempted.


- 10 December 2026 (batch 28 written; Graeco-Arabic translation movement, Baghdad bimaristan
  enumerations and Maqrizi's Cairo counts; 310 figures locally) — the continuing worker took
  the translation-movement and bimaristan leads from the open list, all verified directly in
  the sources without AI-browser leads. Fourteen figure records and five source records.
  Translation movement: Hunayn ibn Ishaq's Risala lists 129 works of Galen
  (`figure/hunayn-galen-works-listed`), of which he himself translated about a hundred into
  Arabic or Syriac (`figure/hunayn-galen-works-translated`, estimate after the sources' own
  "about"); and the complete Graeco-Arabic edition of Galen and Aristotle in the classical
  biobibliographical tradition ran to 74 volumes (`figure/graeco-arabic-galen-aristotle-edition-volumes`,
  from Gutas, Greek Thought, Arabic Culture). Cairo after Maqrizi (all from André Raymond's
  2003 MSR article on the Khitat): 110 monuments in the jamiʿ chapter
  (`figure/cairo-khitat-jami-chapter-monuments`), 73 buildings in the madrasa chapter
  (`figure/cairo-khitat-madrasa-chapter-buildings`), 93 Mamluk religious monuments enumerated
  in the Khitat altogether (`figure/cairo-khitat-mamluk-religious-monuments`), 122 in the
  corpus Raymond himself counted (`figure/cairo-mamluk-religious-monuments-raymond-corpus`),
  19 of the Khitat's religious monuments unmentioned in other chronicles
  (`figure/cairo-khitat-classified-monuments-unmentioned`) and 69 central mosques
  (`figure/cairo-central-mosques-maqrizi`). Baghdad and Damascus hospitals (all from Ahmad
  ʿIsa bey's 1939 Tarikh al-bimaristanat fi al-Islam, read in the digitised Arabic text, and
  Archnet): 24 physicians at the ʿAdudi bimaristan's founding enumeration in 372/982-983
  (`figure/adudi-bimaristan-founding-physicians`), 28 physicians after Amid al-Mulk al-Kunduri's
  restoration of 449/1057-1058 with 100 shops in the market at its gate whose rents sustained
  it (`figure/adudi-bimaristan-restoration-physicians` and `figure/adudi-bimaristan-market-shops`),
  and the Nur al-Din bimaristan's courtyard long side of 20 metres and entrance-chamber area
  of 5 square metres (`figure/nur-al-din-bimaristan-courtyard-long-side`,
  `figure/nur-al-din-bimaristan-entrance-chamber-area`). New sources: `source/ahmad-isa-tarikh-al-bimaristanat-1939`,
  `source/archnet-bimaristan-nur-al-din`, `source/bos-mcvaugh-shatzmiller-transmitting-text-2014`,
  `source/gutas-greek-thought-arabic-culture-1998` and `source/raymond-maqrizi-khitat-2003`.
  Verification: Ahmad ʿIsa's pages 188–190 were read in the digitised text at the NYU Arabic
  Collections Online scan mirrored at lib.efatwa.ir; the Bos/McVaugh/Shatzmiller ISAW volume
  was read in the NYU pdf; Raymond's MSR article is open access at the University of Chicago;
  Archnet's Nur al-Din page gives the measured dimensions. Corrections after generation,
  before landing: EDTF and Hijri year values were quoted strings throughout (the validator's
  octal trap), and two truncated Urdu summaries were rewritten. Cite-check passed 14/14.
  Full `npm run validate` exited 0: 95,322 entities, 455,474 prose files, 0 errors.

- 10 December 2026 — batch 29 (5 records + 1 source): the Fatimid Dar al-Hikma / Dar al-Ilm
  volume programme, a flagship wonders-and-civilization card. Mahmut Kaya's TDV İslâm
  Ansiklopedisi article DÂRÜLHİKME (1993, cilt VIII, ss. 537-538) relays al-Maqrizi's
  description of the library as unmatched in the Islamic lands: one million books at its
  beginning, rising to 1,600,000 after al-Hakim bi-Amr Allah gathered the books of Cairo's
  pavilions and endowed his own collections, among them 100,000 rare works of artistic value
  in calligraphy, binding and illumination, and 18,000 works of ancient science and philosophy.
  Landed as `figure/dar-al-hikma-cairo-volumes` (peak 1,600,000 with the initial million as a
  cited variant, shown as transmitted with no verdict), `figure/dar-al-hikma-cairo-rare-volumes`
  (100,000) and `figure/dar-al-hikma-cairo-ancient-science-volumes` (18,000). The 160,000-600,000
  named-scholar estimates circulating in the secondary press carry garbled names (the Ibn
  al-Tuwayr / Ibn Abi Tayy tradition) and were left as a lead until a scholarly source pins
  them. Also landed the two re-verified Nur al-Din bimaristan dimensions deferred from batch
  28: the courtyard pool's long side 8.5 m (7 × 8.5 m of carved stone) as
  `figure/nur-al-din-bimaristan-pool-long-side` and the east iwan's long side 8 m (8 × 7.5 m,
  the largest iwan, the physicians' lecture hall with its two built-in bookcases) as
  `figure/nur-al-din-bimaristan-east-iwan-long-side`, both from the Archnet record already
  registered, re-verified in its mirrored text. New source: `source/tdv-darulhikme` — TDV
  blocks direct automated fetching, so the identical article text was read in the
  search-indexed TDV text and the verbatim reproduction at sorularlaislamiyet.com which
  credits the same article, author, volume and pages; the source record discloses this.
  Full `npm run validate` exited 0 (95,328 entities, 455,478 prose files, 0 errors), graph
  and coverage regenerated, `npm test` green.
