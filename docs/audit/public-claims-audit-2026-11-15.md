# Public claims audit, 15 November 2026: ledger

What the museum's own records support being said about it in public, set against a draft award entry and against the
repository's public documents. Written on the founder's instruction of 15 November 2026 (in chat): document the
findings in the repository, and have every agent keep its public statements honest, true and current, check these
findings, and check again after whatever changes next. The standing rule is in `AGENTS.md` ("Truth in every public
claim"). This ledger is where that rule is kept up to date.

Auditor: Claude (model `claude-fable-5-2`), in a Claude app session at the founder's request. It is one agent's
reading. Section 6 says what it could not check, and section 7 records a correction the auditor had to make to its
own first pass.

## How to use this ledger

- **Before you write or edit anything public** (an award entry, a dossier, a letter, a post, a film script, the
  README, `HOW_IT_WAS_BUILT.md`, the site's About, Method, Support, Press or Backstage text): read section 4, re-run
  the script, and use today's figures with their date.
- **Check the findings yourself.** Run `python3 scripts/report/claims_audit.py`, open the evidence paths, and where a
  row here is wrong, correct it in place with the evidence and add a dated line to section 8.
- **After a change that moves a figure or a claim listed here** (new records, a promotion of review states, a new
  language for a feature, a cost, a shop, a submission): re-run the script, update sections 1 and 4, and move the
  affected rows between "open" and "closed", in the same pull request as the change.
- **Do not fix what is outside your task.** Rows in sections 2 and 3 are reports. The files they name are changed by
  their owners under `docs/ai-change-gates.md` sections 1 to 3; the outreach files in its no-go registry were read for
  this audit and not edited.

Status words used below: **CONTRADICTED** (the record says otherwise), **OVERSTATED**, **UNDERSTATED**, **STALE** (true
once, not on the audit date), **UNVERIFIED** (the auditor could not find the evidence; it may exist), **SUPPORTED**.

## 1. The measured state

Measured at `6106c1e42f9 2026-11-24` by `python3 scripts/report/claims_audit.py`. Counts are pattern matches over `data/`.

| Measure | Count | Share |
|---|---|---|
| Record files under `data/` (content + source) | 88,981 | |
| Source (bibliography) records | 12,145 | 13.6% of all |
| ... of type book, chapter, manuscript or thesis | 894 | 7.4% of sources |
| ... Wikipedia or Wikidata pages | 7,704 | 63.4% of sources |
| Content records (everything but sources) | 76,836 | |
| Content records in review state `draft` | 58,336 | 75.9% |
| Content records in review state `published` | 18,409 | 24.0% |
| Content records in any other review state, or none | 91 | 0.1% |
| Content records whose `generated_by` is AI-named | 70,368 | 91.6% |
| Content records whose `generated_by` is script-made | 6,377 | 8.3% |
| Content records whose `generated_by` is no tag | 91 | 0.1% |
| `published` content records whose `generated_by` is AI-named | 18,409 | 100.0% of published |
| Grounding: cites at least one book source | 49,873 | 64.9% |
| Grounding: other sources only (text editions online, datasets, websites, catalogues) | 11,414 | 14.9% |
| Grounding: preliminary card (sources not yet checked on the page) | 11,253 | 14.6% |
| Grounding: Wikipedia or Wikidata only | 4,274 | 5.6% |
| Grounding: no source record cited | 22 | 0.0% |
| Grand Tour stops (`tour/grand-tour.yaml`) | 40 | |
| Grand Tour languages (`TOUR_LANGS`) | ar, en | |
| Education Explorer: subject courses / lessons | 65 / 361 | |

| Content records by class | Count |
|---|---|
| passage | 35,318 |
| person | 12,160 |
| building | 5,794 |
| event | 5,672 |
| concept | 5,024 |
| work | 4,155 |
| place | 3,964 |
| media | 895 |
| course | 645 |
| object | 556 |
| group | 547 |
| question | 329 |
| exhibit | 319 |
| screen | 315 |
| polity | 233 |
| job | 209 |
| invention | 200 |
| listing | 185 |
| practice | 171 |
| journey | 51 |
| award | 33 |
| sport | 17 |
| dataset | 16 |
| language | 15 |
| period | 13 |

| Most-cited source records | Type | Content records citing it |
|---|---|---|
| `source/hadith-api-fawazahmed0` | web | 12,426 |
| `source/wikidata` | webpage (wiki) | 8,845 |
| `source/tarikh-islam-hasan-ibrahim` | book | 6,876 |
| `source/tanzil-quran` | webpage | 6,660 |
| `source/tanzil-translations` | webpage | 6,231 |
| `source/al-aalam` | book | 3,752 |
| `source/sahih-al-bukhari` | book | 3,302 |
| `source/muwatta-maruf-1997` | book | 2,986 |
| `source/sahih-muslim` | book | 2,579 |
| `source/tarikh-khulafa-minhaj-1434` | book | 2,228 |
| `source/sunan-abi-dawud` | book | 1,915 |
| `source/jami-al-tirmidhi` | book | 1,875 |
| `source/sunan-al-nasai` | book | 1,871 |
| `source/shadharat-dhahab` | book | 1,690 |
| `source/sunan-ibn-majah` | book | 1,594 |

Read from the live site on 15 November 2026 (about 09:30 Toronto time), as page text, with scripts not run:

| Measure | Value | Read from |
|---|---|---|
| Records with a page of their own, drafts included, stubs excluded | 63,078 | `https://api.islam.museum/api/v1/meta/counts.json` (`entities`) |
| Record pages printed on the Arabic homepage | 194,832 | `https://islam.museum/` (definition: `site/src/lib/numbers.ts`, records and stubs times three languages) |
| Zenodo deposit | version `v2026.11.15`, one archive of 451.4 MB, licence CC0 on the record | `https://doi.org/10.5281/zenodo.23692511` |
| Gift shop | a live Shopify storefront with eight collections and no products | `https://islam-museum.myshopify.com/` (`SHOP` in `site/src/lib/links.ts`) |
| `/ur/grand-tour/` | does not load | consistent with `TOUR_LANGS` above |

Prose files on the measured tree: 32,839 Arabic, 32,643 English, 32,629 Urdu (`content/<lang>/`).

Three things in that table matter for every public sentence:

1. **AI wrote the records.** 88.2% of content records carry a `generated_by` that names an AI agent or model; the
   other 11.8% name a script (the Qur'an text loaded from Tanzil is the bulk of them). Every one of the 9,882 content
   records in review state `published` names an AI agent. No field on a record says that a human read took place; the
   only field about it is `status.ai_unread`, set on 16 records.
2. **Four content records in five are drafts**, and the site says so on the page (`status.draft_note` in
   `i18n/en.yaml`).
3. **One content record in five is a preliminary card.** 11,264 records state in their own text that their sources
   are not yet checked on the page. 11,215 of them came from the Wikidata import runs, and they cite a general work
   as a placeholder (`source/tarikh-islam-hasan-ibrahim` on 6,769 of them, `source/al-aalam` on 2,950).
   The UNESCO dossier already says of these cards that a citation which does not support the record is a placeholder,
   not a source (`docs/outreach/unesco-nomination-dossier.md` A.5, which counts about 6,840 for the import waves of
   19 to 21 October and marks the question open for the founder's decision).

### 18 November 2026: French release bibliography

Measured at `38531b1982` on the French release work with `python3 scripts/report/claims_audit.py`.
These are checkout counts, not live-site figures. The Kazimirski registration adds one book source and no content records.

| Measure | Count | Share |
|---|---|---|
| Record files under `data/` (content + source) | 81,028 | |
| Source (bibliography) records | 10,737 | 13.3% of all |
| ... of type book, chapter, manuscript or thesis | 806 | 7.5% of sources |
| ... Wikipedia or Wikidata pages | 7,521 | 70.0% of sources |

## 2. The draft award entry

The founder asked for a review of his draft entry to the Museums + Heritage Awards 2027 (Best Digital Experience –
Global; editable on the awards portal until 29 January 2027). The draft is not in this repository; its claims are
summarised here so the corrections are on record. The fuller review, with replacement text, went to the founder
directly.

| # | The draft said | Status | What the record shows | Evidence |
|---|---|---|---|---|
| 1 | AI is used at two mechanical stages only (OCR and assisted extraction), never to create content; the graph was harvested by the founder personally | **CONTRADICTED** | AI agents research, draft, translate and check the records; the founder writes the rules, rules on doubtful cases, merges and deploys | Section 1; `HOW_IT_WAS_BUILT.md`; `i18n/en.yaml` `support.why_body`, `disclaimer.gathering_2`, `status.draft_note`; `docs/verification/README.md` |
| 2 | Every fact carries a citation to a verified published book, taken from scans in open repositories | **CONTRADICTED** | 54.6% of content records cite at least one book source; 20.8% are preliminary cards; 16.8% rest on other sources (the Tanzil text, a hadith API, datasets, websites, catalogues); 7.7% on Wikipedia or Wikidata alone. 74.2% of source records are Wikipedia or Wikidata pages. `AGENTS.md` itself admits Wikipedia and Wikidata as sources for entity facts | Section 1; `i18n/en.yaml` `disclaimer.gathering_1`; `AGENTS.md` (Sources) |
| 3 | 58,128 sourced entries across some 116,000 pages | **STALE**, and "sourced" is **OVERSTATED** | 58,128 was the build of 12 November. The live figure on 15 November is 63,078. On the measured tree the same count holds 9,469 source records and 11,264 preliminary cards. Page counts in use: 194,832 record pages (homepage), 202,253 pages built (review of 12 to 13 November) | Section 1; `docs/engineering/45-build-deploy-review.md` section 2; `site/src/lib/numbers.ts` |
| 4 | Complete English and Urdu editions | **OVERSTATED** | Prose exists in all three languages in near-equal file counts, but the Grand Tour, the entry's flagship, is built for Arabic and English only | `site/src/lib/grand-tour.ts` (`TOUR_LANGS`); `docs/fable-run/PROGRESS.md` (rules of the run) |
| 5 | "Eleven weeks into its first year" | **CONTRADICTED** by the calendar | From 11 October 2026: 5.0 weeks on 15 November, 7.1 on 30 November (early deadline), 15.7 on 29 January 2027 (final deadline) | Date arithmetic |
| 6 | A full rebuild was cut from over three hours to under one, so the museum can be republished daily | **OVERSTATED** | Page rendering fell from 3 h 6 min to 43 min; the whole build from about 3 h 34 min to 1 h 22 min. The comparison was production on the old code against UAT on the new code. Production deploys are manual and the founder's alone; no workflow runs on a schedule | `docs/engineering/45-build-deploy-review.md` sections 1 and 2; `.github/workflows/deploy.yml` |
| 7 | Entire cash spend to date roughly CA$1,700 to 2,700 | **UNDERSTATED** against the site | The Support page gives running costs of roughly CA$1,900 in one recent month, about CA$900 of it AI assistants, with about CA$730 of overages in October and early November on top | `i18n/en.yaml` `support.why_body`. The true total is the founder's to state |
| 8 | Sells nothing; income none, by design | **OVERSTATED** | The landing page carries a gift-shop carousel linking to a live storefront. It lists no products. The storefront says purchases support "the Islam Museum Foundation"; the UNESCO dossier states that no legal entity is claimed | `site/src/components/GiftShop.astro`; `site/src/lib/links.ts`; section 1; `docs/outreach/unesco-nomination-dossier.md` (line beginning "What the dossier deliberately does not claim") |
| 9 | The collection is compiled from public-domain and openly held sources | **CONTRADICTED** | Any source may be read, copyrighted or not, and rewritten in the museum's own words with a citation | `docs/sources-policy.md`; `AGENTS.md` (Licences) |
| 10 | Where no image can be licensed the museum generates a visualisation from its own knowledge graph | **OVERSTATED** in wording | The site's own label is "AI-generated illustration" | `i18n/en.yaml` `art.badge`, `art.disclaimer` |
| 11 | H-Net distributed the announcement to H-Mideast-Medieval subscribers | **UNVERIFIED** | The register shows the three H-Net submissions waiting for review on 13 November. **Update, 15 November, second pass: SUPPORTED.** An H-Net Commons notification of 14 November carried the announcement (read in the founder's mailbox with his permission; the network's name was not re-read) | `docs/outreach/marketing-and-outreach-register-2026.md` |
| 12 | Tranco rank 1,179,447 on 14 November | **UNVERIFIED** | The log in the repository ends at 1,259,190 for the list of 13 November. Tranco was not queried for this audit | `docs/status.md` |
| 13 | A school founder used the lessons with his students; a youth league confirmed interest; universities "from Dublin to Seiyun" replied with plans | **UNVERIFIED** | None of these replies is in the register as read on 15 November. They may sit in correspondence that is not in git. **Update, 15 November, second pass:** the youth league's interest is SUPPORTED (International Islamic Youth League, emails of 14 and 15 November, read with the founder's permission); the other two remain unverified | `docs/outreach/marketing-and-outreach-register-2026.md` |
| 14 | Lesson sections cite the underlying records page by page | **UNVERIFIED** | Course units carry the official expectation codes; the page-by-page claim was not checked | `data/course/` |
| 15 | The museum began as an idea in August 2025 | **UNVERIFIED** | The UNESCO dossier dates the prototype to September 2025. The two can both be true; say them the same way everywhere | `docs/outreach/unesco-nomination-dossier.md` |

**SUPPORTED** in the draft, and safe to repeat with a date: 40 Grand Tour stops across fourteen centuries and nine
wings; every tour room reachable with JavaScript off (`docs/fable-run/NUMBERS.md`, 40 of 40 in Arabic and in English,
measured on the branch on 11 November); the completion room; 65 Ontario courses and 361 lessons, labelled as drafts;
the Kids' Wing with Hudhud; 300 guided pathways (drafted trails); data CC0, prose CC BY-SA 4.0, code MIT; a public
static API; the Zenodo DOI; the OMNI Television segment of 30 October; the Digital Public Goods application under
review; Library and Archives Canada's acceptance of 4 November; no accounts, advertising, cookies or tracking (no
analytics or advertising code was found in `site/src`, `site/public/shell` or `workers`).

**Understated** in the draft: the accessibility work (WCAG 2.2 AA baseline, a public statement in three languages
marked self-assessed and partially conformant, a Lighthouse accessibility score of 100 enforced on sampled pages in
`validate.yml`, alt text on the gallery illustrations: `docs/plan/23-accessibility.md`, `lighthouserc.json`).

## 3. Open items in the repository's own public text

Found while checking the draft. None is fixed by this audit.

| # | Where | What does not match | Status |
|---|---|---|---|
| R1 | `docs/ai-change-gates.md` section 6, first bullet | Says AI output enters as `published` and no review gates publication. `AGENTS.md` and `docs/agents/publication-standard.md` (founder ruling, 8 November 2026) say it enters as `draft` until a human read. Two binding documents disagree | Open |
| R2 | `status.review: published` across `data/` | The publication standard defines `published` as content a human has read. All 9,882 published content records name an AI agent in `generated_by`, and no field records a human read. Until one does, no public text may say or imply that published records were reviewed by a person | Open |
| R3 | `HOW_IT_WAS_BUILT.md` | "47,000+ sourced records, ~89,000 pages", "23 days", "Toronto": true on the day it was written, stale now, and "sourced" has the caveat of section 1, point 3 | Open |
| R4 | `docs/verification/README.md` | "58,128 sourced entries ... live count": the live count has moved, and the same caveat applies | Open |
| R5 | `README.md`; `i18n/en.yaml` `foundation.purpose_3` | Say a gift shop is planned and that until it opens there is no shop, while the landing page links to a live storefront | Open |
| R6 | The storefront's wording | Names "the Islam Museum Foundation" as the beneficiary; the UNESCO dossier says the museum claims no legal entity | Open, founder's decision |
| R7 | Preliminary cards | 11,264 on the measured tree against about 6,840 recorded for 19 to 21 October in the UNESCO dossier (A.5), still marked open there. Any "every record cites its sources" sentence needs this caveat until the cards are sourced, flagged out of the count or removed | Open, founder's decision |
| R8 | The Grand Tour | No Urdu edition, while `AGENTS.md` asks for Arabic, English and Urdu on every new page. The run that built it was told not to build Urdu (`docs/fable-run/PROGRESS.md`) | Open |
| R9 | Search | The canon-first test found the canon record first for 2 of 50 fixed queries on production on 11 November; on 12 November "Muhammad" still returned an object first. Not re-measured for this audit | Open (`docs/fable-run/VERIFICATION.md`, `docs/verification/README.md`) |
| R10 | Footer pages | "Museum Trustees" says the names will be published as the board is formed. A reader of a one-person project meets a board page with no board | Open, founder's decision |
| R11 | `docs/outreach/unesco-nomination-dossier.md` A.1 (a reserved file, not edited) | Says candidates for UNESCO prizes may be nominated only by a Member State through its National Commission or by an NGO in official partnership. The Statutes of the UNESCO–Sharjah Prize (224 EX/9.II, Annex I, Article 6.2) also admit foundations in official partnership, former laureates, eminent personalities, and persons and civil society organisations working in the field; UNESCO's nomination form lists the same nominator types | Open. Proposed replacement: `docs/outreach/unesco-2027/master-dossier.md` |
| R12 | The same file, Parts B and C | "No record is marked reviewed until a person has checked it"; "Human review is the museum's largest cost and its next priority". 9,902 content records are `published`, none is recorded as human-read, and the publication rule of 15 November requires no human read | Open |
| R13 | The same file, Part C section 2 | "A date without two sources is flagged". One source is enough for any fact, dated or not | Open |
| R14 | The same file, Annex A | "Domain registered 19 September 2025". The public registration record for islam.museum gives 11 October 2026 | Open |
| R15 | `docs/outreach/ngo-nomination-package.md` | "The legal entity is in formation" (none exists and no filing has been made); ICDE membership "EUR 200 a year for an individual" (not in ICDE's reply of 21 October, which speaks of institutions and organisations); the founder's telephone number printed in three letters in a public repository | Open, founder's decision |
| R16 | Outreach letters sent 21 October to 14 November (not in git) | "sourced entries", "every entry carries its citations", "cited, structured records". One content record in five is a preliminary card | Open. Wording for future letters: `docs/outreach/unesco-2027/claims-corrections.md` section E |
| R17 | Letter to the Muslim World League, 8 November (not in git) | Calls the League an organisation in official partnership with UNESCO (it is not on UNESCO's NGO list of August 2025; the October 2026 list could not be read), and says the British Library is in contact about linking the museum to its catalogue (no evidence on file) | Open, UNVERIFIED |
| R18 | Support page, the LaunchGood line; `i18n/en.yaml` `diff_structure` | "The first open digital Islamic museum" (an unverifiable superlative); "over 42,000 entries and some 86,000 pages" (stale) | Open |
| R19 | The Zenodo record | Its licence field says CC0 for an archive of the whole repository, which includes the CC BY-SA 4.0 prose and the MIT code | Open, the founder's to correct on Zenodo |
| R20 | `scripts/report/claims_audit.py` | The script reports two content records as having no review state and no maker. Both, `data/journey/cairo-to-qus-jubayr.yaml` and `data/journey/qus-to-aydhab-jubayr-desert.yaml`, are labelled `draft` and name an AI tool; their files are written with quoted keys, which the script's pattern does not match. Every breakdown the script prints therefore sums to two fewer than its total, and a text that copies the figures inherits the gap (the UNESCO draft dossier did) | Open. Until the script or the two files are changed, add the two to the draft count and to the AI-named count |
| R21 | The graph service's index (`https://api.islam.museum/v1/graph/`, `documentation.guide`) and its MCP server (`websiteUrl`) | Both name `https://islam.museum/en/developers/` as the service's guide. That page describes the static API only: on 5 December 2026 (01:17 UTC) it named no `/v1/graph` address, the workbench or the MCP endpoint. The service's own index, the OpenAPI file and `llms.txt` do describe it | Open. New text on that page needs all seven languages |
| R22 | The texts that give the live graph's size: the Developers page's new paragraph (`developers.livegraph_1` in the seven `i18n/*.yaml`; on `main` since 5 December, not on the live site yet), the LinkedIn post and its notes in `docs/strategy/OUTREACH_AND_NEO4J_SHOWCASE.md`, the film (`marketing/neo4j-film/compositions/scale.html` and its README), `marketing/graph-launch/README.md`, and the guides and design notes that repeat it | "93,517 nodes and 130,565 relationships". True of the load of 3 December 2026. The founder synced production on 5 December 2026 at 18:42 UTC (run 47554820681): `https://api.islam.museum/v1/graph/health` read 95,118 nodes and 131,759 relationships on 6 December at 02:10 UTC, and the count moves with every sync. The Developers paragraph gives the figure with no date, and would reach the live site already behind | **Updated 6 December 2026** at the founder's word ("Yes, update them"), from `/v1/graph/health` and `/v1/graph/shape` read at 13:17 UTC (95,118 nodes, 131,759 relationships, 78 relation types, commit `6de036ee3929`): the Developers paragraph in the seven languages (numerals only), the post and its notes, the film (captured again from the live site, the counts line spoken again, 66 s) and its README. Left as dated records: runbook 93's line of 3 December (a line of 6 December added beside it), ADR 0003, the schema and workbench guides, `marketing/graph-launch/README.md`, the UAT test script. Still open in kind: the Developers sentence carries no date, so it is behind again after the next sync; the steps to refresh it are in `docs/engineering/107-build-sync-deploy-guide.md`, section 17. The live site shows 93,517 until a build started after this change is deployed **Updated 7 December 2026**: a routine accuracy-and-consistency pass refreshed the Developers paragraph again from the live service (97,133 nodes, 136,684 relationships, 79 relation types, graph commit `d3ee4b500457`, synced 7 December 2026 at 11:35 UTC), and the paragraph now carries its read date and says the counts move with every sync; the same change dated the schema type counts and the job-class count on that page, stated the pages figure's basis (a page for every entry and every stub) in the homepage statistics line, and corrected the Foundation and Support pages and the README, which still described the gift shop as a future plan. The Urdu interface texts are the founder's to update; the new Foundation goal sentence stands in `i18n/ur.yaml` in English, pending his translation. |

## 4. What is true to say today

The reference for any public text. Unless dated separately, "today" is 15 November 2026 on the tree named in
section 1; re-read each source before you reuse a line.

| Topic | True to say | Re-read from |
|---|---|---|
| Who built it | One person, the founder, directing AI agents under written rules. He sets the rules, rules on doubtful cases, merges and deploys | `HOW_IT_WAS_BUILT.md`, `AGENTS.md` |
| What AI does | Research, drafting, translation and cross-checking of records at build time; illustrations, labelled as AI-generated; films and narration. Nothing on the published site calls a model | `i18n/en.yaml` `support.why_body`, `disclaimer.gathering_2`; ADR 0002 |
| Sources | Published books, the Qur'an text from Tanzil, hadith collections, museum and library catalogues, Wikipedia and Wikidata for entity facts, and registered websites. Every record names source records; about one content record in five is a preliminary card whose sources are not yet checked | Section 1; `i18n/en.yaml` `disclaimer.gathering_1` |
| French Qur'an (18 November 2026, release checkout) | Kazimirski's edition is registered as a book source, but no French verse text has been imported | Section 1; `docs/delegation/french-progress.md` |
| Review | About four content records in five are drafts, labelled on the page as written with AI help and not yet read by a human editor. The corpus is not human-reviewed, and the UNESCO dossier already declines to claim that it is | Section 1; `docs/outreach/unesco-nomination-dossier.md` |
| Scale | The live `entities` figure with its date, and what it includes: source records, drafts and preliminary cards | `/api/v1/meta/counts.json`; this script |
| Languages | Arabic first, with English and Urdu prose. The Grand Tour is in Arabic and English | `content/`, `site/src/lib/grand-tour.ts` |
| Cost and income | The founder's own totals to date. The Support page's monthly figures are the public reference. No grant or sponsorship is recorded. Donations are invited. A storefront exists with no products | `i18n/en.yaml` `support.why_body`; the founder |
| Licences and preservation | Data CC0, prose CC BY-SA 4.0, code MIT; a Zenodo DOI; Library and Archives Canada has taken the site into its preservation scope and proposed a test crawl | `LICENSE-CONTENT.md`; `docs/outreach/marketing-and-outreach-register-2026.md` |
| Accessibility | Built to a WCAG 2.2 AA baseline, self-assessed and partially conformant, with a public statement | `docs/plan/23-accessibility.md` |
| Outcomes | What the outreach register records, with dates. There is no user study and no measured classroom use on record | `docs/outreach/marketing-and-outreach-register-2026.md` |

## 5. Gates for this change

The audit environment had no installed dependencies and no package registry access, so `npm run validate`,
`npm test` and `npm run build` were **not run** locally. The pull request relies on the Validate workflow. This is
written here because a check that was not run is not reported as passed.

## 6. What this audit could not check

- Counts are pattern matches over the YAML, not a parse of the graph. They agree with the site's own figures to within
  the difference between a clone made at 10:05 and a deploy made earlier.
- The live site was read as page text. Its scripts, search and maps were not run, and its pages were not seen rendered,
  except through the screenshots committed on 11 November under `docs/fable-run/vision/shots/`.
- The Tranco ranks, the H-Net publication, the educators' replies, the founder's spend and hours, and the awards
  portal's word limits were not verified.
- The draft entry's text is on the awards portal, not in git. Section 2 summarises it from the copy the founder
  supplied on 15 November.

## 7. The auditor's own correction

The first pass of this audit, given to the founder earlier the same day, said that about three content records in
four cite at least one book. That count treated the placeholder citations on preliminary cards as book citations.
The corrected figure is 54.6%, with 20.8% preliminary cards, as in section 1. The first pass also wrote "most records
are still drafts" without saying that the published records are AI-written too and are not shown to be human-read
(row R2). Both corrections were sent to the founder. They are recorded here because the rule binds the auditor as
much as anyone.

## 8. Change log

Append a dated line for every re-run, correction or closed row. Never rewrite an earlier line.

- 2026-11-15: first edition, measured at `8d478cd72` (Claude, `claude-fable-5-2`, at the founder's request).
- 2026-11-15, second pass: script re-run at `034002e2da` (63,773 record files; 54,278 content records, 81.8% draft and 18.2% published; 11,264 preliminary cards; live `entities` 63,078, unchanged). Rows 11 and 13 of section 2 updated in place from the founder's correspondence, read with his permission. Rows R11 to R19 added to section 3 from the UNESCO–Sharjah review; the evidence and the proposed wording are in `docs/outreach/unesco-2027/`. Sections 1 and 4 not rewritten: no figure moved by more than the day's growth. None of the new rows is fixed (Claude, `claude-fable-5-2`, in a Claude Code session, at the founder's request).
- 2026-11-15, third pass: script re-run at `63475724ce` (64,374 record files; 54,823 content records, of which 44,469 draft and 10,354 published once the two records of row R20 are counted; 48,446 AI-named and 6,377 script-made; 11,260 preliminary cards, 20.5%; 55.1% cite a book; live `entities` 63,078, unchanged; API build stamp 14 November 2026, 23:02 Toronto). Row R20 added. The home page's page count was traced to its definition in `site/src/lib/numbers.ts`: (63,078 records + 1,866 stubs) × 3 languages = 194,832. Its two pathway figures were traced as well: 300 `exhibit/path-*` records and 12 curriculum lessons; the "298" in the UNESCO package was a count of one record kind and is corrected there. The Support page's CA$730 sentence and the fifteen letters of 2 November to critics were checked first-hand and stand. The Executive Board's approval of the Prize's Statutes (224 EX/Decision 9.II) was read; that item is no longer unverified. Sections 1 and 4 not rewritten. Detail in `docs/outreach/unesco-2027/claims-corrections.md`, section F (Claude, `claude-fable-5-2`, in a Claude Code session, at the founder's request).
- 2026-11-18: script re-run at `38531b1982` (Devin). Sections 1 and 4 record the French release bibliography after adding Kazimirski. No passage records changed and no live counts were measured.
- 2026-11-18: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after the Ulama Browser 210-book batches (categories 1–11): drafts 79.9% of content records (the "four in five" line in section 4 still holds), published 19.9%, Wikipedia or Wikidata pages 68.2% of sources. The prose figures in section 1 (15 November) are not re-measured here. (Devin, run ulama-books210-cat11a)
- 2026-11-18: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after part 2 of category 11 of the 210-book list. (Devin, run ulama-books210-cat11b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after part 1 of category 12 of the 210-book list. (Devin, run ulama-books210-cat12a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after part 2 of category 12 of the 210-book list. (Devin, run ulama-books210-cat12b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 1 of the 210-book list. (Devin, run ulama-books210-art1a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 2 of the 210-book list. (Devin, run ulama-books210-art1b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 3 of the 210-book list. (Devin, run ulama-books210-art1c)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 4 of the 210-book list. (Devin, run ulama-books210-art2a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 5 of the 210-book list. (Devin, run ulama-books210-art2b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 6 of the 210-book list. (Devin, run ulama-books210-art2c)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 7 of the 210-book list. (Devin, run ulama-books210-art3a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 8 of the 210-book list. (Devin, run ulama-books210-art3b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 9 of the 210-book list. (Devin, run ulama-books210-art3c)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 10 of the 210-book list. (Devin, run ulama-books210-art4a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 11 of the 210-book list. (Devin, run ulama-books210-art4b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 12 of the 210-book list. (Devin, run ulama-books210-art4c)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 13 of the 210-book list. (Devin, run ulama-books210-art5a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 14 of the 210-book list. (Devin, run ulama-books210-art5b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 15 of the 210-book list. (Devin, run ulama-books210-art5c)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 16 of the 210-book list. (Devin, run ulama-books210-art6a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 17 of the 210-book list. (Devin, run ulama-books210-art6b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 18 of the 210-book list. (Devin, run ulama-books210-art7a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 19 of the 210-book list. (Devin, run ulama-books210-art7b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 20 of the 210-book list. (Devin, run ulama-books210-art7c)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 21 of the 210-book list. (Devin, run ulama-books210-art7d)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 22 of the 210-book list. (Devin, run ulama-books210-art8a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 23 of the 210-book list. (Devin, run ulama-books210-art8b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 24 of the 210-book list. (Devin, run ulama-books210-art8c)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 25 of the 210-book list. (Devin, run ulama-books210-art8d)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 26 of the 210-book list. (Devin, run ulama-books210-art9a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 27 of the 210-book list. (Devin, run ulama-books210-art9b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 28 of the 210-book list. (Devin, run ulama-books210-art10a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 29 of the 210-book list. (Devin, run ulama-books210-art10b)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 30 of the 210-book list. (Devin, run ulama-books210-art11a)
- 2026-11-24: section 1 measure and by-class tables re-measured with `python3 scripts/report/claims_audit.py` after article batch 31 of the 210-book list. (Devin, run ulama-books210-art11b)
- 2026-12-03: script re-run at `5d4b6e11946` for the texts written about the graph service (`docs/architecture/COMPETITIVE_LANDSCAPE_AND_BREAKTHROUGH_DESIGN.md`, `docs/strategy/OUTREACH_AND_NEO4J_SHOWCASE.md`, `docs/guides/`, the `views` and `workbench` strings): 91,636 record files; 78,585 content records, 76.1% draft and 23.8% published, 91.8% AI-named; 11,153 preliminary cards (14.2%); 63.7% cite a book; live `entities` 89,380 on that day. The graph service and its pages were not live (`api.islam.museum/v1/graph/health` and `/en/graph/workbench/` answered 404), and those texts say so. The brief they were written from asked for "the world's first", "54,000+ entities", "hallucination-free" and "sub-150 ms"; none is made (the first document's section 4 gives the reason for each). Sections 1 and 4 not rewritten. (Claude Code, `claude-fable-5-2`, at the founder's request)
- 2026-12-03: script re-run at `3811afd65e8` for two more texts about the graph service, the narrated film `marketing/neo4j-film/` and the LinkedIn post in `docs/strategy/OUTREACH_AND_NEO4J_SHOWCASE.md` section 7.1: 91,633 record files; 78,581 content records, 76.0% draft and 23.8% published, 91.8% AI-named; 11,107 preliminary cards (14.1%); 63.8% cite a book. Graph counts read from the local service's `/v1/graph/health` (93,517 nodes, 130,565 relationships, commit `84d77a90f5b`) and `/v1/graph/shape`. The service and its pages were still not live that day (the same two addresses answered 404): the film says it was recorded from a local build, and the post, which says "live", is marked in its section as not to be posted before the addresses answer. The film's line that AI agents and robots need facts they can trace is its own opinion and claims no robot integration; its README says so. Sections 1 and 4 not rewritten. (Claude Code, `claude-fable-5-2`, at the founder's request)
- 2026-12-04: script re-run at `dd64a5884e0` for the narrated film `marketing/neo4j-film/`, captured again that day from the live site: 91,783 record files; 78,717 content records, 76.1% draft and 23.8% published, 91.8% AI-named; 11,106 preliminary cards (14.1%); 63.8% cite a book; live `entities` 91,634. The graph service answered in production that day (`https://api.islam.museum/v1/graph/health`, 20:04 UTC: 93,517 nodes, 130,565 relationships, graph commit `84d77a90f5b`, the load of 3 December, not synced since), and the workbench and the views answered on the live site in Arabic and English; the other five languages were still uploading in the same deploy. The film's end card now says "Recorded from the live site, 4 December 2026"; its figures were read again from the live pages and the live service and are unchanged, because the database was. A fault of the 3 December cut was found in the comparison and is recorded in the film's README (its whole-graph scene opened about a second out of place; the agent's frame review had missed it). The LinkedIn post of `docs/strategy/OUTREACH_AND_NEO4J_SHOWCASE.md` section 7.1 was not changed and has not been posted; of that file's gate (section 1) two lines are ticked with their evidence and the rest are open, among them the UAT release, the timed requests, seven days of the keep-alive and the seven-language check. `docs/status.md` no longer says "nothing is live". Sections 1 and 4 not rewritten. (Claude Code, `claude-fable-5-2`, at the founder's request)
- 2026-12-04, 22:10 UTC: the deploy named in the line above finished at 22:07 UTC with every part succeeded, so the workbench and the views are published in all seven languages; `docs/status.md` and the gate of `docs/strategy/OUTREACH_AND_NEO4J_SHOWCASE.md` say so. Checked by script on the live site: 112 page loads (eight pages, seven languages, a desktop size and an emulated phone's size), none with a console error, a failed request to the service or sideways overflow. The views' interface text is English in five of the seven languages, and both files say so. `/v1/graph/health` unchanged (93,517 nodes, 130,565 relationships, the load of 3 December); no figure moved, so the script was not run again. Sections 1 and 4 not rewritten. (Claude Code, `claude-fable-5-2`, at the founder's request)
- 2026-12-05, 01:20 UTC (the night of 4 December for the founder, who approved it that evening with "Yes, add them"): the graph query service is now described in two public files, `llms.txt` (a section "Graph query service") and the OpenAPI file (thirteen paths tagged `graph-service`), and record pages gain two links to the workbench. On `main`; none of it is on the live site until the founder's next build and deploy, and the outreach gate's line for these files stays unticked until then. What the two files claim, and what each was checked against: live in production (`/v1/graph/` and `/v1/graph/health` answered 200; one example call for each of the nine query endpoints answered 200 in the hour before 01:20 UTC, and `tools/list` and one `tools/call` of the MCP endpoint answered); read-only, fixed queries, no AI model, no query language accepted (the Worker's code); seven languages with Arabic the default, every parameter, range, default and closed list, the four export formats, 60 requests a minute with cached answers not counted (read from the Worker's code by `scripts/graph-service-listed.test.ts`, which fails when a description departs from it); every answer names its commit, which can be older than the static files (`graph.commit`; on that night `84d77a90f5b`, the load of 3 December, `heartbeat.last_write` still 3 December 12:39 UTC). Neither file states a count of records or relations, so no figure of section 1 is used and the script was not re-run. Not on UAT: `https://uat-api.islam.museum/v1/graph/health` and `https://uat.islam.museum/en/graph/workbench/` answered 404. In the same change ten documents that still said the service was "not deployed" or "not live" were brought to this state (`docs/adr/0003-graph-query-service.md`, `docs/engineering/93-neo4j-graph-api.md`, `docs/developers/GRAPH_SCHEMA_AND_INGESTION.md`, `docs/developers/MULTI_HOP_API_AND_MCP_GUIDE.md`, the four guides under `docs/guides/`, `docs/site/browsers.md`, `docs/architecture/COMPETITIVE_LANDSCAPE_AND_BREAKTHROUGH_DESIGN.md`, the last by a dated note under its own statement); they were missed when the status page was updated on 4 December. One mismatch found and not fixed here is open item R21: the developers page that the service names as its guide does not describe it. (Claude Code, claude-fable-5-2)
- 2026-12-06, 02:10 UTC: item R22 added. Found while writing the founder's build, sync and deploy guide (`docs/engineering/107-build-sync-deploy-guide.md`): the production graph database was synced on 5 December at 18:42 UTC and holds 95,118 nodes and 131,759 relationships (`/v1/graph/health`, read at 02:10 UTC), so every text that says 93,517 and 130,565 describes the load of 3 December. The live Developers page did not carry the figure at that hour (the paragraph is on `main`, not deployed). Nothing was reworded; no figure of section 1 moved and the script was not re-run. The guide itself gives each count with its date and address, and says which steps have never been run (the UAT deploy by the experimental workflow, a UAT sync in Actions, a UAT graph API release). (Claude Code, claude-fable-5-2)
- 2026-12-06, 13:17 UTC: item R22 acted on. Counts read again (unchanged since 02:10 UTC: no sync or deploy between) and written into the Developers paragraph (seven languages), the outreach post and notes, and the film, which was captured again from the live site; `claims_audit.py` re-run at `a11e36b4e18` for the film's end card (76.5% of content records in review state draft, 90.2% AI-named). Not checked: whether the LinkedIn post has been published with the older figures; that text is the founder's to edit.
- 2026-12-07: item R22 acted on again, in a routine accuracy-and-consistency pass over the museum's public pages. Counts read from the live service at execution time (`/v1/graph/health`: 97,133 nodes, 136,684 relationships, graph commit `d3ee4b500457`, synced 11:35 UTC; `/v1/graph/shape`: 93,833 records, 1,844 stubs, 26 classes, 134,177 relations of 79 types in the written direction; the dataset release's edges file: 134,625 connections of the same 79 types — the projection deduplicates parallel edges and adds the perspective links, so the two connection counts need not match). The Developers paragraph now carries its read date; the schema paragraph's type counts and the job-class count (209) are dated the same day; the worked example was regenerated from the live coverage file (93,112 entities, 1,844 stubs); copy-pasteable curl examples for one record and for the MCP endpoint were added. The homepage statistics line now says the pages figure counts one page for every entry and every stub. The Foundation and Support pages and the README no longer describe the gift shop as a plan: it is open at shop.islam.museum. The Foundation page gains an explicit sentence that the museum issues no fatwas and holds no religious authority of its own, also added to the README; the Foundation licence sentence no longer says "without limit" and now points at the licences stated there, and the third-party-media carve-out (LICENSE-CONTENT.md) is stated on the Foundation and Developers pages. The Zenodo note on the Developers page now says the DOI resolves to the newest archived snapshot while the page describes the living build. Urdu interface texts are unchanged except the new goal sentence, which stands in English pending the founder's translation. No figure of section 1 was re-measured for this change and the script was not re-run. (Muse, Muse Spark)
- 2026-12-09: DIVE's promotional film made, in English and Arabic (`docs/gaming/dive/promo-film-2026-12-09.md`); not published. Its narration says "We believe it's the first of its kind": the founder's words for it, kept as the museum's belief and not stated as fact, as row R18 asks of a superlative no one has verified (no search was made for other underwater museums that run in a browser). It names no place of DIVE's that is not built, calls the court "in the manner of" the Alhambra's palaces, and says on its closing card that DIVE is an early preview, that the voice is AI-generated and that it was filmed frame by frame. It invites people to islam.museum while DIVE is not deployed, so it is not to be published before DIVE is. It uses no figure of section 1; `claims_audit.py` was not re-run. (Claude, `claude-fable-5-2`)
- 2026-12-09: the "Dive in" banner on the landing page is switched on (`DIVE_IS_LIVE = true` in `site/src/components/Landing.astro`), on the founder's word that it show with the website's next build and production deploy; on `main`, not on the live site until that deploy. What it says, in seven languages (`dive:` in `i18n/*.yaml`): "A new immersive experience", "Dive in.", "Discover a world of Islamic history beneath the surface.", and a note that it is an early preview with unfinished parts, opens on dive.islam.museum and needs a recent desktop browser with WebGPU. Checked that day by single requests from one machine: `https://dive.islam.museum/` answered HTTP 200 with DIVE's page (which carries `noindex`); `/media/front/banner-1600.webp`, `/media/front/banner-2560.webp`, `/media/dive/models/_info.json` and one of the reef's photographs answered HTTP 404, so DIVE's media pack was not on the production address and DIVE opened there without its reef (the banner then shows its drawn sea). What DIVE holds today is one stretch of reef with one court, an astrolabe, a hoard of coins and the records met there (`docs/gaming/dive/README.md`); "a world of Islamic history" is the banner's invitation, and the note beside it is what keeps it honest, so the note is not to be shortened while DIVE is a prototype. Not checked: the banner on a deployed page (none exists yet), and DIVE on any device other than this one.
- 2026-12-09: DIVE's release notes of this day (`CANARY.md`, block v3.4.0, shown on the site's changelog page at the founder's next deploy) and its records (`docs/gaming/dive/graphics-levels.md`, `review-2026-12-09-chatgpt.md` section 7) state figures for DIVE's frame times, graphics levels and what each level fetches. Every one was read from the tools' reports kept in `docs/gaming/evidence/dive/levels/` (`levels.json` and `pacing/*/recording.json`, taken 9 December 2026) and is said to be of one machine, a MacBook Pro with an M4 Max, with other work running on it; no other machine, browser or hand-held device has run DIVE, and the notes say so. They say that Extreme does not hold sixty frames a second on that machine, that Low is lighter to fetch and not yet to draw, and that the second outside review did not approve DIVE to widen. The page's new sentence for a failed start (seven languages, `gaming/games/dive/i18n/*.json`, `start_failed`) says DIVE "is made for a recent desktop browser with WebGPU, such as Chrome or Edge": DIVE has been run in Chrome only; Edge is named because it shares Chrome's engine and was not tried. None of this is live: DIVE's host gets it with the founder's next DIVE deploy. It uses no figure of section 1; `claims_audit.py` was not re-run. (Claude, `claude-fable-5-2`)
- 2026-12-09 (evening): DIVE's further release notes in block v3.4.0 (the loading screen, the start in slices, a lost graphics device, the hidden tab, the far coral) state triangle counts, frame rates and start times read from the reports in `docs/gaming/evidence/dive/levels/far-shape/` and `docs/gaming/evidence/dive/browser-safety/`, all on one machine (an M4 Max) and said so; the gain in frames from the far coral is stated as smaller than the runs' own spread at Extreme. The earlier entry on the reef's buffers was corrected the same evening: the page marks the buffers for sending, and what reaches the graphics chip was not observed (the fourth outside review's point), so it no longer says they are sent. The hidden-tab check is a simulation and is called one.
- 2026-12-09, evening: DIVE's release note "DIVE no longer sends the whole reef to the graphics chip in every frame" (`CANARY.md`, block v3.4.0, Fixed) and `docs/gaming/dive/graphics-levels.md` section 9 give new frame times for DIVE, each read from the reports in `docs/gaming/evidence/dive/levels/after-buffers/` (taken 9 December 2026), again of the one machine with other work running on it (load between about 10 and 20). The frame times of the line above and of the release notes it names are of the code before that change and stay true of it; the new note says so rather than rewriting them. What each level fetches and draws is unchanged, and so is the statement that Extreme drawn whole does not hold sixty frames a second on that machine. No other machine has run DIVE. None of it is live until the founder's next DIVE deploy. It uses no figure of section 1; `claims_audit.py` was not re-run. (Claude, `claude-fable-5-2`, finished on `claude-opus-5-5`)
- 2026-12-19: new public claims from the board game Islam-o-polee. (1) Its page (`/islam-o-polee/`, seven languages) says every purchase "supports islam.museum and its foundation" (founder's instruction of that day, in chat) and links the sentence to the site's Foundation page. **Open for the founder, same family as R6:** `GOVERNANCE.md` says no legal entity exists (21 October 2026), so a buyer may read "its foundation" as a registered body. About US$6 of each copy at the current price goes to the museum's designer account at The Game Crafter; no copy is on sale yet. (2) Item 8 ("sells nothing") changes when the game goes on sale. (3) The film posted on 19 December to YouTube and Instagram says preordering is coming soon, that the family and voices are AI-generated and that no printed copy exists.
- 2026-12-19: the gift shop (shop.islam.museum) lists Islam-o-polee as "Coming Soon" at C$168.99 (US$116.99 at the Bank of Canada rate of 18 December), not buyable. Its description says the pictures are computer renders, no printed copy exists, each copy supports islam.museum and (founder's instruction of that day) "This sale, and every sale in our shop, helps support and sustain islam.museum and keep it operational." The museum now has a product page beside the storefront wording of R5/R6; the founder has not stated the shop's income figures.
- 2026-12-19: the board game's how-to-play film is public on YouTube (`https://youtu.be/iFRWUjGAjfc`). Its description says preordering will be available soon, that the voice is AI-generated, that the pictures are renders of the print files and that no printed copy has arrived.
