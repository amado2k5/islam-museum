# gh-harvest progress

Lane `gh-harvest`, opened 2 December 2026 on the founder's request, worker: Claude subagent `gh-harvest` (claude-sonnet-5-5). Lane document: [`../agents/lanes/gh-harvest.md`](../agents/lanes/gh-harvest.md). Harvest workspace: `<harvest-root>/sources/github/<owner>/<repo>` (clones), `<harvest-root>/gh-harvest/` (inventory, scripts, tables, terms, provenance; none of it in git). Packets: `packets/drafting/gh-harvest-<topic>-<n>/`.

## State on 2 December 2026

| Step | State |
|---|---|
| 1 Claim | done: `WORK-REGISTRY.md`, `BOARD.md` Claims, `docs/library/harvest-register.yaml` (`web-hadeethenc`, four `gh-*` dataset entries) |
| 2 Inventory and clone | done: 7 repos of Younes12345698 (the account has exactly 7), 30 of IslamHouse-API, 2 of islamhouse-dev, the demo AbdelatefElshafei/Islamenc-Demo; 1.3 GB on the microSD; every repo has an `inventory/*.md` under `gh-harvest/` |
| 3 Provenance and overlap | done: `gh-harvest/provenance.md` |
| 4 Terms | done: `gh-harvest/terms.md`; HadeethEnc's seven conditions confirmed on hadeethenc.com itself (English home page, 2 Dec 2026) |
| 5 Registration | this pull request: `source/hadeethenc` only; nothing else is cited |
| 6 Match | HadeethEnc hadith to museum hadith passages: `gh-harvest/tables/he_text_matches.tsv` (wording match, 4-gram overlap) and `he_to_passages.tsv` (by cited number) |
| 7 Packets | `gh-harvest-hadith-prose-1` drafted on the harvest root: 16 Bukhari passages with no page text now have Arabic, English and Urdu prose from the matching HadeethEnc hadith; fr, es, tr and id wait for the final translation stage (founder, 2 Dec 2026: one language per packet is enough); `gh-harvest-hadith-prose-2` (12 passages, Arabic), `-3` (6 passages) and `-4` (8 Abu Dawud and Ibn Majah passages, each with the grades of the named scholars cited to `source/hadith-api-fawazahmed0`) drafted; 1 and 2 are with two verifiers, 3 and 4 wait for one; all need this registration merged first and a verifier who is not this worker |
| 8 Verify and land | not started |

## What the repositories hold (short; the long form is in the inventories)

- `Younes12345698/hadeethenc-mirror`: unchanged copy of HadeethEnc.com, 72 languages, Arabic edition 1.8.0 (14 Oct 2026), 3,582 hadith with explanation, word meanings, benefits, grade, takhrij, reference lines and 493 categories. The one substantive source. Registered.
- `Younes12345698/hadith-books-data`: a copy of `fawazahmed0/hadith-api` (already registered as `source/hadith-api-fawazahmed0`) pinned at df57907b; the museum already holds hadith passages from the upstream. New to the museum: the grade-by-named-scholar table for Abu Dawud, Tirmidhi, Nasai, Ibn Majah and the Muwatta.
- `adhkar-audio-data` (397 mp3 of Hisn al-Muslim, a copy of rn0x/Adhkar-json), `nearby-places-data` (OSM tiles, ODbL), `pro-muslim-mushaf` (604 SVG pages, King Fahd Complex art converted by Quran.ws), `pro-muslim-models` (README of a speech model): nothing is ingested.
- `pro-muslim-questions`: all rights reserved, use in datasets and AI forbidden. Only the index and field names were read. Not used.
- `IslamHouse-API` (a user account, not an organisation): 30 repos, all documentation (LICENSE and README), no data; the hub README states the publisher's content terms. `islamhouse-dev`: API documentation of HadeethEnc API v1 (2022) and the IslamHouse API.
- `Islamenc-Demo`: no licence, nothing ingested; its code shows islamenc.com's content comes from an API at icadb.com.

## Open questions (terms and others)

1. HadeethEnc's terms speak of translations; whether they bind the Arabic explanation is not stated. Read cautiously: they do. The museum republishes none of it.
2. IslamHouse's own terms page was not read; only the hub README's statement.
3. `Younes12345698` and the owners named in the other repos (Mohammed Latief for Pro Muslim, mohammedfaiez63-byte as the committer) may be one person; nothing in the files establishes it, and nothing is asserted.
4. The local clone of `pro-muslim-questions` is a bulk copy its owner's notice forbids; deletion proposed (`docs/decisions/inbox/gh-harvest-pro-muslim-questions-clone.yaml`).
5. An external-id key `hadeethenc` (pattern digits, URL `https://hadeethenc.com/ar/browse/hadith/{id}`) would let a passage carry the id; it needs a schema change and is a proposal only (`docs/decisions/inbox/gh-harvest-external-id-hadeethenc.yaml`).
6. Numbering: the Sahih Muslim numbers printed in HadeethEnc's reference lines do not agree with the numbers of `source/hadith-api-fawazahmed0` that the museum's `muslim-api-*` passages use (HadeethEnc 4801 cites Muslim 2699, "he who relieves a believer", but `passage/muslim-api-2699` is a different report); links are therefore made by wording, never by number alone.

## Next step

Packets 3 and 4 need a verifier who is not this worker (1 and 2 are being verified; do not touch). Then: (a) the grade sentence for the passages of packets 2 and 3 that are Sunan passages, once those land; (b) more passages from `gh-harvest/tables/he_text_matches.tsv` (about 100 of the 141 at 0.8 or more are still unwritten; skip Sahih Muslim by number, skip ruling-heavy ones unless the schools can be given); (c) the Sahih Muslim numbering question is with the orchestrator for Gemini; (d) once it is answered, link Muslim passages; (e) the `hadeethenc` external-id key is merged (PR 8893). Done 2 Dec: pro-muslim-questions clone deleted. Resume point: `gh-harvest/matches.tsv`.

## State on 4 December 2026

All 696 verified `gh-harvest-hadith-prose-*` packets are on `main`: 237 were already there identical (landed through the prose-gaps trains 46 to 48 and only left in `verified/`), 459 landed on 4 Dec 2026 in two trains (pull requests 9436 and 9447; validate 0 errors each), after 124 passages that had gained an islamenc section on `main` were union-merged with the packet's Arabic section. `packets/verified/` holds no gh-harvest packet; `drafting/` none. Remaining, all optional: translation of the Arabic hadith pages into the other six languages (final bulk stage); Sahih Muslim linking once the numbering question is answered; HadeethEnc packets continue in the `enc-family` lane (`docs/agents/lanes/enc-family.md`).

