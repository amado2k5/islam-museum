# Lane `enc-family` — HadeethEnc, TerminologyEnc, IslamHouse and QuranEnc

Opened 4 December 2026 by Claude (claude-sonnet-5-5) on the founder's instruction of that day, relayed by the orchestrator session: harvest and mine https://hadeethenc.com/en/home, https://terminologyenc.com/en/home, https://islamhouse.com/en and https://quranenc.com/en/home, **keeping only the museum's seven languages** (Arabic, English, Urdu, French, Spanish, Turkish, Indonesian). Content in any other language is discarded at acquire time and never saved. Progress file and the per-site recon reports: [`../../delegation/enc-family-progress.md`](../../delegation/enc-family-progress.md). Lane content reaches `main` through the packet pipeline ([`../pipeline.md`](../pipeline.md)); this document and the registration are ordinary pull requests under [`../workflow.md`](../workflow.md).

The four sites are one family: encyclopedias published for the da'wa library IslamHouse.com (Da'wa and Community Awareness Society, al-Rabwah, Riyadh; the family's own links and README say so, and `s.islamenc.com` lists the four). The sister lane [`islamenc`](islamenc.md) (islamenc.com cards) is finished and is the model for this one.

## Order of work (one site at a time)

1. **HadeethEnc** — `source/hadeethenc`, lane `gh-harvest` already registered it and holds the 72 language files of the unchanged mirror on the microSD. This lane reads the seven museum languages from that mirror, never from the site, and continues the work of `gh-harvest` (matching and packets) with its coordinator's agreement; nothing already drafted there is redone.
2. **TerminologyEnc** — new family, registered by this lane (`source/terminologyenc`).
3. **IslamHouse** — `source/islamhouse`, API v3 catalogue first.
4. **QuranEnc** — last. `source/quranenc-translations` exists; only translation and tafsir metadata and facts are in scope. The text of a translation is third-party content with its own licence and the four displayed translations are already republished under the site's conditions; anything beyond them waits on `docs/decisions/inbox/enc-family-quranenc-scope.yaml`. Qur'an text comes from Tanzil alone.

## Hard constraints

- **HadeethEnc's terms** (and the same seven conditions on QuranEnc): no modification, addition or deletion of its content; name the source; keep the version number. The museum therefore republishes none of it: it cites `{cite:hadeethenc <id> v<version>}` and states facts and its own explanations in its own words, nothing verbatim beyond a 40-word quotation.
- **Seven languages only.** Acquire scripts filter by language code before saving; a file, page or API object in any other language is never written to disk. Counts of the other languages are recorded (as numbers) in the recon reports, nothing more.
- **Politeness.** Registered User-Agent `islam-museum-harvest/0.1 (https://github.com/amado2k5/islam-museum)`, at least 2.5 seconds between requests, stop on the first 403 or 429 and report, never work around a block, prefer a documented API or the public mirror over page scraping, resumable, raw files only under `<harvest-root>/sources/enc-family/` (never git).
- **IslamHouse robots.txt** states `Content-Signal: search=yes, ai-train=no, use=reference` and disallows named AI training crawlers; the lane reads only the documented public API and sitemaps, uses nothing for training, and puts the question to the founder in `docs/decisions/inbox/enc-family-islamhouse-ai-signals.yaml`.
- **Content safety.** IslamHouse is large and holds da'wa material: every item is judged against [`../content-safety.md`](../content-safety.md); fatwas are attributed to the named mufti or body, never voiced; opinion rulings are indexed and held for the founder; nothing from or about a blocked organisation.
- Facts only, honorifics never typed, no ellipses, Arabic parentheticals isolated, no deploys, exclusions are proposals, never delete or overwrite others' work.

## Stages (per site)

1. Recon (robots, sitemap, terms, API, counts per language, overlaps) written to the progress file.
2. Register (source record, harvest-register entry, source-families row, attribution row).
3. Acquire to `<harvest-root>/sources/enc-family/<site>/`, seven languages only.
4. Match to museum records; `matches.tsv` in the lane folder.
5. Draft packets of at most 25 entities in `<harvest-root>/packets/drafting/enc-family-<site>-<topic>-<n>/`, run `npm run check:packet -- <dir>`; a different agent verifies; the lander lands. This lane never opens a pull request for lane content.

## Where things live

- Raw reads and recon files: `/Volumes/exmicroSD/islam-museum-harvest/sources/enc-family/` (`recon/<site>/` holds robots, home pages and API lists as read on 4 Dec 2026).
- HadeethEnc mirror: `<harvest-root>/sources/github/Younes12345698/hadeethenc-mirror/`; IslamHouse API clones: `sources/github/IslamHouse-API/`, `sources/github/islamhouse-dev/`.

## Overlap warnings

`gh-harvest` (HadeethEnc packets `gh-harvest-hadith-prose-*`, external-id proposal), `islamenc` (the same persons, terms and hadith, other source), `khutab-durus`, `fatwa`, `tafsir`, the hadith lanes, `prose-fill-*` (own prose completeness), and the Quran-translation site work (`docs/data/quran-translations.md`). Claim in `<harvest-root>/WORK-REGISTRY.md` and read `BOARD.md` before each unit.

## Rules

`AGENTS.md`, [`../pipeline.md`](../pipeline.md), [`../workflow.md`](../workflow.md), [`../content-standards.md`](../content-standards.md), [`../publication-standard.md`](../publication-standard.md), [`../content-safety.md`](../content-safety.md), [`../source-families.md`](../source-families.md), [`../../sources-policy.md`](../../sources-policy.md).
