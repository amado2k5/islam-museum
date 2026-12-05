# Lane `enc-family`: progress and recon reports

Lane document: [`../agents/lanes/enc-family.md`](../agents/lanes/enc-family.md). Opened 4 December 2026 on the founder's instruction (HadeethEnc, TerminologyEnc, IslamHouse, QuranEnc; museum's seven languages only). Raw recon files (robots, home pages, API lists as fetched): `<harvest-root>/sources/enc-family/recon/<site>/` on the microSD. All reads on 4 Dec 2026 with the registered User-Agent, 3 seconds between requests, no 403 or 429 met.

## State

| Step | State | Resume point |
|---|---|---|
| 1 Recon, four sites | done 4 Dec 2026 (reports below) | |
| 2 Recon reports | done (this file) | |
| 3 Registration | done (PR 9431) | |
| 4 Acquire, HadeethEnc and TerminologyEnc | done 5 Dec 2026: HadeethEnc 3,581 Arabic hadith pages and the other six languages (counts per language below); TerminologyEnc 3,318 term pages (Arabic interface carries every translation) | rerun `acquire.py` only if the sites change |
| 5 Match, draft, verify, land | done for the two sites: 42 packets landed (9 HadeethEnc, 33 TerminologyEnc; PRs 9485 and 9487); held items below | see Final accounting |
| IslamHouse, QuranEnc | moved to the Vast machines (other orchestrator session) | not this lane |

## Final accounting for HadeethEnc and TerminologyEnc (5 Dec 2026)

Pages on disk against the sites' counts (HadeethEnc counts from the unchanged mirror's index; page counts include 7 category pages): ar 3,581 hadith of 3,582 (hadith 66363 is in the sitemap and answers 404), en 2,328 of 2,328, ur 2,220 of 2,220, fr 1,790 of 1,790, es 1,955 of 1,955, tr 2,150 of 2,150, id 2,260 of 2,260. TerminologyEnc: 3,318 term pages of 3,318 listed from the category pages (the home page counts 2,795 terms and 486 dictionary entries, 3,281); each page holds the museum-language translations of the term, blocks in other languages were cut at save time.

Enriched: 221 HadeethEnc-cited passage pages (topic classification) and 636 TerminologyEnc-matched records (title, classification, title translations). New records: 0. Landed: 42 packets.

Held, with reasons:
- HadeethEnc explanation, benefits and word meanings restated: a pilot with the local model (qwen3.5:27b) on hadith 1751 added claims the source does not make (an unsupported rule about relics, a wrong ranking), and the content is rulings (obligation, recommendation), which the museum voice describes and attributes; without a stronger model or a human read this would publish invented text. Held (`docs/decisions/inbox/enc-family-hadeethenc-restatement.yaml`).
- 52 HadeethEnc Arabic pages whose text differs from the mirror (37 differ in title and text, 15 in text only): list in `<harvest-root>/sources/enc-family/hadeethenc/differs-from-mirror.tsv`; the site is newer than the mirror (1.8.0, 14 Oct 2026); nothing was written from them.
- 1,987 TerminologyEnc terms with no matching record: 661 fiqh, 399 other, 313 creed, 269 persons (الأعلام), 109 virtues and manners, 93 Qur'anic sciences, 62 hadith sciences, 40 places, 18 da'wa, 15 sects and religions. A stub packet (`enc-family-terminologyenc-stubs-1`, 1,311 stubs) is drafted but held in `packets/drafting/`: `check:packet` cannot check a stubs-only packet, and ids made from English glosses ("reward", "horizon") are generic and ids are immutable, so a slug policy is needed first (`docs/decisions/inbox/enc-family-terminologyenc-stubs.yaml`). 623 of the terms have no English title.
- 193 terms matching more than one museum record (concept and practice twins) and 188 pairs the local judge doubted (homonyms such as ahkam and ihkam): not enriched.
- TerminologyEnc definitions (short and long, in six languages): not restated, same reason as the HadeethEnc explanations.
- Translations into other languages: not written here (laptop-only rule); HadeethEnc titles in other languages were not used.

## Report 1 — HadeethEnc.com

- **Operator and family**: HadeethEnc.com, "Encyclopedia of Translated Prophetic Hadiths"; the site, QuranEnc and TerminologyEnc link to each other, and the GitHub hub README names IslamHouse.com, QuranEnc.com and HadeethEnc.com as one API family published by the IslamHouse team (contact admin@islamhouse.com). Its home page claims 50+ languages, 40+ thousand translated hadith, 5+ million API calls a month.
- **Terms** (home page, "Terms and Policies", read 4 Dec 2026, same seven conditions as 2 Dec): content may be downloaded and republished with no modification, addition or deletion, the publisher and source named, the version number mentioned, the version information kept, notes sent to the source, updates followed, no unsuitable advertisements. Downloading implies acceptance. The museum republishes nothing: it cites `{cite:hadeethenc <id> v<version>}` and writes facts in its own words.
- **robots.txt**: `Disallow: /*ajax` and `/*/export/`; `Content-Signal: ai-train=yes, search=yes, ai-input=yes`; sitemap index of per-language browse sitemaps. No crawl delay.
- **API**: documented in Postman (`api-docs` redirects to documenter.getpostman.com/view/5211979/TVev3j7q); `/api/v1/languages` answers without a key (72 languages).
- **Counts per language** (index of the unchanged mirror, Arabic 1.8.0 of 14 Oct 2026): ar 3,582 (v1.8.0), en 2,328 (1.25.0), ur 2,220 (1.36.0), id 2,260 (1.22.0), tr 2,150 (1.71.0), es 1,955 (1.23.0), fr 1,790 (1.17.0). The 65 other languages hold 54,211 hadith in all and are not read.
- **Overlap**: the Arabic edition is already on disk (72 files at `sources/github/Younes12345698/hadeethenc-mirror/data/v1/hadeeths/`), so no site request is needed for the content. `gh-harvest` already matched HadeethEnc hadith to museum hadith passages by wording (`gh-harvest/tables/he_text_matches.tsv`), drafted `gh-harvest-hadith-prose-1` to `-4`, and registered `source/hadeethenc`. The sister cards of islamenc.com cover the same hadith topics but carry no grade or reference. Hadith wording still comes from the registered hadith collections.
- **Verdict**: clear terms; proceed from the mirror, facts and own words. Open: the Sahih Muslim numbering question held by `gh-harvest`.

## Report 2 — TerminologyEnc.com

- **Operator**: not named on its own pages (About describes the project; a footer link goes to a waqf page); linked to HadeethEnc.com and QuranEnc.com on the home page: treated as the same family, not established.
- **Terms**: none found (no terms page, no licence, no sitemap: `/sitemap.xml` 404). `robots.txt`: `Disallow: /assets/` and `/*ajax`. No API seen (home page, category page, no link). Server-rendered pages: `/en/browse/category/<id>` lists terms with the Arabic term, a short definition and "Translated into" the languages available; `/en/browse/term/<id>` is the term page.
- **Counts** (home page): main categories — Qur'an and its sciences 62, hadith and its sciences 42, creed 445, jurisprudence and its principles 1,325, virtues and manners 280, da'wa and hisba 58, seerah and history 5, other 578 (2,795 terms in all); dictionaries — beautiful names of God 98, sects 60, places 182, persons 146 (486). The language bar shows ar, fr, es, tr, ur, id, bs, ru, zh (English is reachable at /en/). A term page lists up to 17 translation languages (English, French, Spanish, Turkish, Urdu, Indonesian, Bosnian, Russian, Portuguese, Bengali, Chinese, Persian, Tagalog, Malayalam, Telugu and Thai). Per-language counts of the seven museum languages are not published; they will be counted at acquire time from the term pages.
- **Overlap**: the museum's concept, place, person and divine-name records (and the islamenc sets 104, 105, 108, 103, 109) cover the same ground; the value here is label equivalents in the seven languages and short definitions to check concept summaries.
- **Verdict**: terms unknown, so facts only. About 3,300 term pages plus category pages: at 2.5 s a request, about 2.5 hours. Registered as `source/terminologyenc`. Question: the operator's terms (a Contact form exists); proposed to ask nothing and keep facts only.

## Report 3 — IslamHouse.com

- **Operator**: Da'wa and Community Awareness Society, al-Rabwah, Riyadh (per `source/islamhouse`, registered 2 Dec 2026 by the founder's ruling). Contact admin@islamhouse.com.
- **Terms** (hub README on GitHub, `IslamHouse-API/multilingual-quran-hadith-islamic-content-database-api-hub`): downloading, republishing, printing, offline storage and use in apps, search, indexing, RAG and AI assistants allowed without permission if the original text is not altered, the source (and author, translator or publisher) is cited, version information kept, updates followed, and corrections sent to the source; a summary or rewrite is "your own independent work" and must not be presented as an edition issued by the platform (suggested wording: "prepared using material published on IslamHouse.com"). No new ISBN, no exclusive rights. Per-item terms vary by publisher.
- **robots.txt**: `Allow: /`; `Content-Signal: search=yes, ai-train=no, use=reference`; a list of named AI training crawlers disallowed (ClaudeBot, anthropic-ai, GPTBot, CCBot and others) and an express reservation under Article 4 of EU Directive 2019/790. This asks for a founder decision (`docs/decisions/inbox/enc-family-islamhouse-ai-signals.yaml`); the proposed reading is reference use through the documented API only, no training.
- **API v3** (`https://api3.islamhouse.com/v3/<key>/<endpoint>`, documented in Postman at developers.islamhouse.com; the key is published on that page as free to use and is not stored in git): categories (tree, sub-categories, category items by type and language, source languages), authors, items (get-item, translations, related, tree), `get-available-languages`, `latestupdated`. A category call answers (checked on category 397053 in Arabic: 308 items, 98 audios, 95 articles). The github clones `IslamHouse-API` (30 repos, documentation) and `islamhouse-dev` (API docs) hold no data.
- **Sitemap**: `/sitemap.xml` lists 132 per-language shards (`wsitemap/<code>-1.xml`, updated 7 Oct 2026). The shards of the seven museum languages list (sampled URLs, not the full catalogue): ar 465, en 8,577, ur 3,002, fr 2,057, es 1,497, tr 1,208, id 2,067 pages — by type, for en: 2,883 books, 2,242 articles, 1,775 videos, 1,231 audios, 163 Qur'an pages, 116 posters, 105 fatwas. The API's counts per language will replace these at acquire time. The 125 other language shards are not read.
- **Content safety**: da'wa material at large scale, fatwas (attribute to the named mufti or body), polemic against other religions and groups; every item is judged against the hard block; audio and video are catalogue facts only.
- **Overlap**: `source/islamhouse` and `source/islamhouse-about` are registered; `gh-harvest` read only documentation; the museum library lane may take books through the library pipeline; `khutab-durus` (sermons), `fatwa`.
- **Verdict**: terms usable for facts and own-words summaries; catalogue first (authors, publishers, books and their languages), one API reading at a time, held on the founder's reading of the AI signals.

## Report 4 — QuranEnc.com

- **Operator and terms**: the site names the Rowwad Translation Center and the Rabwah Da'wa Association among the translators' publishers; its seven re-publication conditions (home page, "Terms and Policies", read 4 Dec 2026) are the same as HadeethEnc's: no modification, addition or deletion; name publisher and source; mention the version; keep the transcript information; notify the source of notes; follow updates; no unsuitable advertisements. They are not an open licence.
- **robots.txt**: `Disallow: /*ajax`; no sitemap (404). The home page lists the translations; the API (`/api/v1/translations/list`, `/api/v1/translation/sura/<key>/<n>`, `/api/v1/translation/aya/<key>/<sura>/<aya>`, docs at `/en/home/api`) needs no key (the examples use `api_key`).
- **Counts** (list call, 78 sets, 15 of them in the museum's languages): en 3 (Rowwad 1.0.21, Noor/Saheeh 1.1.2, Hilali and Khan 1.1.3), fr 2 (Rachid Maach 1.0.3, Noor 1.0.0), es 3 (Garcia 1.0.2, Noor Spain 1.0.1, Noor Latin America 1.0.1), tr 3 (Rowwad 1.0.4, Shaaban 1.1.0, Ozek and others 1.0.0), id 3 (Sabiq 1.1.3, Ministry of Religious Affairs 1.0.1, Complex 1.0.1), ur 1 (Junagarhi 1.1.3); 63 sets in 52 other languages. Arabic tafsir sets (Al-Muyassar, Al-Mukhtasar, Ibn Saadi and others; six on the home page) sit under "Explanations", not in the translations list.
- **Overlap**: already registered (`source/quranenc-translations`, authenticity ledger T3); four translations (French Rachid Maach, Spanish Garcia, Turkish Rowwad, Indonesian Affairs) are already republished verbatim as third-party content in `site/src/data/quran-translations/` under `docs/data/quran-translations.md`. No English or Urdu translation is displayed yet.
- **Verdict**: last in the order. Facts about translations and tafsir sets only unless the founder rules otherwise (`docs/decisions/inbox/enc-family-quranenc-scope.yaml`); the Qur'an text is never typed or taken from here; Tanzil only.

## Open questions

1. IslamHouse AI signals (inbox item above).
2. QuranEnc scope beyond the four displayed translations (inbox item above).
3. TerminologyEnc operator and terms: not found; facts only meanwhile.
4. Coordination with `gh-harvest` for the HadeethEnc packets (its worker's packets `gh-harvest-hadith-prose-1` to `-4` are not touched by this lane).

## Log

- 2026-12-04 | Claude (claude-sonnet-5-5), Claude Code, coordinator `enc-family` | recon of all four sites, reports, registration prepared; no acquire, no packet.

- 2026-12-04 | Claude (claude-sonnet-5-5), coordinator `enc-family` | founder's instruction relayed by the orchestrator (pages, no API, ai-train signal not a blocker; recorded in `docs/decisions/inbox/enc-family-islamhouse-ai-signals.yaml`). Chrome as transport failed: a page script's POST to a local receiver on 127.0.0.1 stays pending (Chrome's local-network permission, which only the user can grant), so the acquire script reads the same public HTML pages itself (`scripts/harvest/enc-family/acquire.py`: museum User-Agent, robots.txt paths respected, 2.5 to 3.5 s, stop on 403, 429 or challenge). If the founder wants Chrome as transport, grant the local-network permission for the four sites in Chrome and say so.

- 2026-12-04 | Claude (claude-sonnet-5-5), coordinator `enc-family` | HadeethEnc Arabic complete on disk (3,581 pages; the sitemap's hadith 66363 answers 404); site text and title identical to the mirror's for 3,529 of 3,581, 52 differ (ids in `sources/enc-family/hadeethenc/crosscheck-ar.txt` on the microSD); English, then ur, fr, es, tr, id downloading (about 14 hours in all). TerminologyEnc: 3,317 term pages listed from the category pages, reading seven languages from the same id list (about 23,000 pages). gh-harvest already matched every HadeethEnc hadith to museum passages and landed 375 pages citing it, so a HadeethEnc packet adds only what those pages lack. Not started: IslamHouse, QuranEnc.

- 2026-12-04 night | Claude (claude-sonnet-5-5), coordinator `enc-family` | founder's change relayed by the orchestrator: this lane now handles only HadeethEnc and TerminologyEnc. IslamHouse and QuranEnc moved to the Vast machines (other orchestrator session); nothing of them is acquired or prepared here, and their recon, register entries and decision-inbox items stay as they are.

- 2026-12-05 | Claude (claude-sonnet-5-5), coordinator `enc-family` | mining. HadeethEnc: packets `enc-family-hadeethenc-1` to `-9` verified (221 passage pages that cite a HadeethEnc hadith gain the Encyclopedia's topic classification; every sentence re-found on the saved site page). gh-harvest had already matched all 3,582 hadith (871 number-matched, 691 of them fail its 0.6 matn-overlap gate and stay unlinked); the site's Arabic text and title equal the mirror's for 3,529 of 3,581 pages. TerminologyEnc: each term page carries all translations whatever the interface language, so only the Arabic pages were kept (3,318, other-language blocks cut at save time, the redundant en and ur copies deleted) and the other-language reads stopped; parsed to `terms.jsonl`; 1,331 terms match a museum record by title; packets `enc-family-terminologyenc-1` to `-33` verified: 636 records gain the entry's title, classification and title translations (the local judge qwen3.5:27b dropped 188 pairs it doubted; 1,987 terms unmatched, definitions not yet restated). Scripts: `scripts/harvest/enc-family/`. HadeethEnc ur/fr/es/tr/id page reads continue; no packet needs them.

- 2026-12-05 | Claude (claude-sonnet-5-5), coordinator `enc-family` | final pass for HadeethEnc and TerminologyEnc: accounting above; nothing more can honestly be mined from these two sites without a stronger drafting model or a human read, except the stub packet once a slug policy exists.
