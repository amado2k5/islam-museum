# Lane `islamenc`: progress

Lane document: [`../agents/lanes/islamenc.md`](../agents/lanes/islamenc.md). Source: `https://islamenc.com/ar/enc-cards` (twelve encyclopedias, 2,756 Arabic entries by the site's counts on 2 December 2026).

## State

| Stage | State | Date | Note |
|---|---|---|---|
| Lane opened | done | 2026-12-02 | Founder's request in chat |
| Recon | done on the Mac from the raw pages | 2026-12-02 | "The source, as read" in the lane document corrected: operator not established, card sitemap lists all 2,756 cards, `enc-cards` listings do not paginate and need not |
| Register the family | this pull request | 2026-12-02 | Entries in the shared files; source record `source/islamenc`; script under `scripts/harvest/islamenc/` |
| Acquire | running | 2026-12-02 | Subagent `islamenc-harvest`; started 18:55 EST; resumable; state in `<harvest-root>/sources/islamenc/harvest.log` and `REPORT.md` |
| Match | not started | | |
| Packets | none | | |

## Next step

1. Let the acquire run finish (`python3 scripts/harvest/islamenc/harvest_islamenc.py` resumes where it stopped); read `REPORT.md`; update the harvest-register entry from it.
2. Extract title, body and reference line of every card into `cards.jsonl` (outside git) for matching.
3. Match, `enc/108` persons first, into `matches.tsv`; then packets of up to 25, enrichment before new records.

## Doubts and questions

- Operator of the site not established (About page names none). Until it is, the `reliability_note` says so.
- The `enc-cards` listings do not paginate on the server (`?page=2` repeats page 1, checked on `enc-cards/110`); the card sitemap lists every card, so no load-more request is needed.
- Other languages of the cards (English, Urdu and about a hundred more): out of scope until the founder says otherwise.
- `enc/102` and `enc-cards/110` (601 answers): opinion rulings are founder-held; index only.

## Log

- 2026-12-02 | Claude (claude-fable-5-2), Claude app, cloud session linked to the Mac | lane opened, recon, kit written; nothing downloaded, nothing registered, no pull request.
- 2026-12-02 | Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code | claimed, pilot, script fixed (cards-only sitemap, listing walk off by default), full acquire started, registration prepared.
