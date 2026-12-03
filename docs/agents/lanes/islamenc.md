# Lane `islamenc` — the encyclopedia cards of islamenc.com

Opened 2 December 2026 by Claude (claude-fable-5-2) on the founder's request of that day, in chat: "please set a lane on mac to harvest https://islamenc.com/ar/enc-cards".
Progress file: [`../../delegation/islamenc-progress.md`](../../delegation/islamenc-progress.md). Lane content reaches `main` through the packet pipeline ([`../pipeline.md`](../pipeline.md)); this document, the registration and the progress file are ordinary pull requests under [`../workflow.md`](../workflow.md).

## The source, as read on 2 December 2026 (from the raw pages, on the Mac)

- **Site**: موسوعة المحتوى الإسلامي (islamenc.com), section «الموسوعات» at `https://islamenc.com/ar/enc-cards`. Server-rendered pages (Astro), 112 interface languages.
- **Who publishes it**: not established. The About page (`/ar/about`, saved from the raw HTML) states a mission (collecting the material from accredited sources, reviewing and verifying it, then translating it), but names no organisation, country, person or specialist; the «أصدقاؤنا» block is empty in the served HTML; the contact page is a form. The structured data on each card names «موسوعة المحتوى الإسلامي» as publisher and the encyclopedia (for example «موسوعة الأعلام») as author, and records a `dateModified`. Treat the operator as not established.
- **Terms**: the footer says «جميع الحقوق محفوظة»; there is no licence or terms-of-use page, only the privacy policy (`/ar/privacy`).
- **robots.txt** (saved): everything allowed except `/*/search`, `/*?q=`, `/*/og-test` and `/*/share-test`; named welcome for answer engines and AI crawlers; no crawl delay; declares `https://islamenc.com/sitemap.xml`. `llms.txt` exists and describes the site (stable card URLs for citation).
- **Sitemap**: `/sitemap.xml` is an index of 142 shards (one Qur'an shard per language, plus pages, books and cards). `sitemap/cards-ar.xml` lists 2,761 URLs, of which exactly 2,756 are cards of the twelve encyclopedias (the other five are not cards); 2,756 is also the site's own total on the hub. The lane takes its card list from this sitemap.
- **Twelve encyclopedias** (hub count, sitemap count; the two agree for every set):

| Key | Encyclopedia | Cards | Listing |
|---|---|---|---|
| `enc/101` | Hadith | 1,078 | `/ar/enc/101` |
| `enc/102` | Questions and answers for Muslims | 399 | `/ar/enc/102` |
| `enc/103` | Places | 78 | `/ar/enc/103` |
| `enc/104` | The divine names | 104 | `/ar/enc/104` |
| `enc/105` | Islamic terms | 58 | `/ar/enc/105` |
| `enc/108` | Persons (scholars, narrators, authors) | 291 | `/ar/enc/108` |
| `enc/109` | Sects and religions | 58 | `/ar/enc/109` |
| `enc-cards/116` | Pulpit sermons | 70 | `/ar/enc-cards/116` |
| `enc-cards/110` | Questions and answers for non-Muslims | 202 | `/ar/enc-cards/110` |
| `enc-cards/113` | Da'wa publications dictionary (non-Muslims) | 35 | `/ar/enc-cards/113` |
| `enc-cards/114` | Da'wa topics dictionary (Muslims) | 231 | `/ar/enc-cards/114` |
| `enc-cards/115` | Da'wa content topics dictionary (non-Muslims) | 152 | `/ar/enc-cards/115` |

- **Pagination**: the `enc/*` listings paginate on the server with `?page=N`, eight cards a page (`enc/101` page 2 differs from page 1). The `enc-cards/*` listings do not: `?page=2` returns the same eight cards as page 1 (checked on `enc-cards/110`). The sitemap makes this irrelevant to completeness, so the script reads page 1 of each listing and every card by id; `--walk-listings` restores the walk.
- **A card** (read: `enc/108/card/10139`): the title, an optional «اسم الشهرة» line, a short body («نبذة مختصرة»), a «المراجع» line naming classical works with volume and page as plain text (also in the page's structured data as `citation`), previous and next, three related cards. The same card exists under other language prefixes; Arabic only is harvested. Card pages weigh about 200 KB each and answer in several seconds.
- The site renders honorific formulas in its own text; the museum does not copy them (the renderer adds them).

## Posture

- Layer `copyrighted-reference`, **facts only**: the museum states facts in its own words and cites the card; nothing verbatim beyond a 40-word quotation; raw pages stay in the harvest workspace and never enter git ([`../../sources-policy.md`](../../sources-policy.md) §2 to §4).
- Citation: `{cite:islamenc <n>/<card id>}`, for example `{cite:islamenc 108/10139}`; the reader opens `https://islamenc.com/ar/enc/108/card/10139`. The anchor column of `cards.tsv` holds it for every card.
- The site is a tertiary summary with an unnamed operator. Its value is the «المراجع» lines: they point to the primary works. Where the museum holds the work, read the cited page and cite the work as well; never cite a book from a card without reading the page (`AGENTS.md`).
- The site's translations in other languages are leads for labels at most. The museum's English and Urdu are its own.
- Qur'an text is never typed and never taken from this site. Hadith wording comes from the registered hadith sources, not from these cards.
- `enc/102` and `enc-cards/110` are answers and rulings, and opinion rulings are held for the founder: index them and log them, write no ruling in the museum's voice.
- `enc/109` (sects and religions) and the da'wa dictionaries: describe, never prescribe; attribute every judgment to the site; Sunni frame first; the hard block of [`../content-safety.md`](../content-safety.md) applies to every card.

## Score on the eight criteria (`../source-families.md`)

| Criterion | Finding |
|---|---|
| 1. Authority | Weak as it stands: no named organisation or specialists on the About page. The cards cite classical works. |
| 2. Citability | Strong: stable numeric card ids, one page a card. |
| 3. Terms in one line | All rights reserved, no licence or terms page: facts-only. |
| 4. Structure | Medium: regular URLs, server-rendered HTML; no API or dump seen; sitemap unverified. |
| 5. Coverage fit | Persons 291, places 78, concepts (terms 58, divine names 104), groups and religions 58, hadith 1,078, questions 601, sermons 70, topic dictionaries 418. How many map to records the museum already has is unknown until the match step. |
| 6. Corroboration value | Low to medium: summaries, useful mainly for their reference lines. |
| 7. Arabic-first value | Strong: Arabic originals. |
| 8. Longevity | Unknown: copyright line 2026, operator unnamed. Cite card id and site name; a Wayback capture of cited cards is worth proposing. |

The founder asked for this harvest directly, which is the authorisation to register the family. The weak first criterion is recorded in the `reliability_note`, not hidden.

## Stages

1. **Register** (one pull request, before any `{cite:}`): the entry in `scripts/harvest/sources.yaml`, `data/source/islamenc.yaml`, the row in `docs/attribution.md`, the entry in `docs/library/harvest-register.yaml`, the row in `source-families.md`, this document, the registry row in `lanes.md`, the progress file and the row in `docs/status.md`. Drafts of all of them are in the lane kit (below).
2. **Acquire** (on the Mac, never in git): `python3 scripts/harvest/islamenc/harvest_islamenc.py` (add `--max-requests 40` for a pilot). It reads robots.txt, reads the card sitemap, reads the hub and page 1 of each listing, then every card by id; it pauses 2.5 to 3.5 seconds between requests, stops on the first 403 or 429, never fetches a page twice, and writes `raw/ar/`, `sitemap/`, `manifest.jsonl`, `cards.tsv` and `REPORT.md` under `<harvest-root>/sources/islamenc/`. About 2,800 requests, about three hours at the observed rate of four seconds a request. `REPORT.md` sets the cards found against the site's counts; a shortfall is investigated, never papered over.
3. **Match**: for every row of `cards.tsv`, find the museum record it concerns (`git -C <main-checkout> show origin/main:<path>`, search by Arabic label and aliases). Write `matches.tsv` in the lane folder: card, museum id or `new`, confidence, note. Reuse, never duplicate.
4. **Draft packets** (`packets/drafting/islamenc-<set>-<n>/`, at most 25 entities): enrichment of existing records first, new records after, in the order below.
5. **Verify** (a different agent, against the saved card and the cited works), then the lander's train.

## Order of work

1. `enc/108` persons, then `enc/103` places: additive facts and the card as a source on existing records; new records only where the match step found none.
2. `enc/105` terms and `enc/104` divine names: concept records.
3. `enc/109` sects and religions: group and concept records, under the content-safety rules.
4. `enc/101` hadith: link cards to the hadith passages the museum already holds; the card is a pointer.
5. `enc-cards/116` sermons: hand the index to the `khutab-durus` lane.
6. `enc/102` and `enc-cards/110` questions: index only; held for the founder as opinion rulings.
7. `enc-cards/113`, `114`, `115` da'wa dictionaries: a topic index; lowest priority.

Other languages of the same cards are out of scope until the founder asks; the script takes `--lang`.

## Overlap warnings

- `prose-fill-*`, `prose-backfill*`, `prose-enrichment-100`: they own prose completeness. This lane adds sources and facts, and writes prose only for records it creates.
- `web-sources`: owns family registration in general; this family is registered by this lane on the founder's direct request, in the same form.
- `khutab-durus` (sermons), `fatwa` (answers and rulings), `tafsir`, the hadith lanes: hand them the relevant index and do not create parallel records.
- Before any download, look the item up in `docs/library/harvest-register.yaml` and claim it in `<harvest-root>/WORK-REGISTRY.md`; read `<harvest-root>/BOARD.md` before each unit of work.

## Where things live

- The acquire script: `scripts/harvest/islamenc/harvest_islamenc.py` (the original kit is in `~/islam-museum-harvest-local/sources/islamenc/`; the script writes to the microSD root by itself when the drive is mounted).
- Raw pages, manifest, card index, report: `<harvest-root>/sources/islamenc/`.

## Rules

`AGENTS.md`, [`../pipeline.md`](../pipeline.md), [`../workflow.md`](../workflow.md), [`../content-standards.md`](../content-standards.md), [`../publication-standard.md`](../publication-standard.md), [`../content-safety.md`](../content-safety.md), [`../source-families.md`](../source-families.md), [`../../sources-policy.md`](../../sources-policy.md).
