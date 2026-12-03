# Lane `islamenc`: progress

Lane document: [`../agents/lanes/islamenc.md`](../agents/lanes/islamenc.md). Source: `https://islamenc.com/ar/enc-cards` (twelve encyclopedias, 2,756 Arabic entries by the site's counts on 2 December 2026).

## State

| Stage | State | Date | Note |
|---|---|---|---|
| Lane opened | done | 2026-12-02 | Founder's request in chat |
| Recon | done on the Mac | 2026-12-02 | Operator not established; the card sitemap lists all 2,756 cards |
| Register the family | done | 2026-12-02 | Pull request 8887 |
| Acquire | running | 2026-12-02 | `scripts/harvest/islamenc/harvest_islamenc.py`, resumable, persons first; `enc/108` complete (291 of 291); the rest in lane order; state in `<harvest-root>/sources/islamenc/harvest.log` and `REPORT.md` |
| Match | `enc/108` done | 2026-12-02 | `matches.tsv`: 225 matched, 66 unresolved (slug lookup under way); other sets as they arrive |
| Packets | `islamenc-108-1` to `-8` drafted (about 160 persons) | 2026-12-02 | Additive: `source/islamenc` plus one Arabic section per person; verifiers assigned by the coordinator; `-6-sensitive` holds the persons whose card judgments are attributed in the sentence |

## Next step

1. Resolve the 66 unresolved `enc/108` cards by slug lookup; new records get full ar, en and ur drafts with a provenance block.
2. A second sensitive packet (al-Hallaj, Ibn Muljam, Ibn Abi Du'ad, Abu Hatim al-Ismaili, the Tawwabun) with attributed wording.
3. Match and draft the next sets as they finish on disk, in the lane order (`enc/103` places, `105`, `104`, `109`, `101`, `enc-cards/116`); `enc/102` and `enc-cards/110` are index only.
4. When the acquire run ends, read `REPORT.md` and record cards on disk against the site's counts in the harvest register.
5. Seven existing records could not take the card section because their text already contains an ellipsis (`check:packet` refuses it): `juwayriya-bint-al-harith`, `sufyan-al-thawri`, `umm-sulaym`, `abu-bakr`, `al-mughira-ibn-shuba`, `ibn-taymiyya`, `umar-ibn-abd-al-aziz`; a small cleanup packet would unlock them.

## Doubts and questions

- Operator of the site not established (About page names none). Until it is, the `reliability_note` says so.
- The `enc-cards` listings do not paginate on the server (`?page=2` repeats page 1, checked on `enc-cards/110`); the card sitemap lists every card, so no load-more request is needed.
- Other languages of the cards (English, Urdu and about a hundred more): out of scope until the founder says otherwise.
- `enc/102` and `enc-cards/110` (601 answers): opinion rulings are founder-held; index only.

## Log

- 2026-12-02 | Claude (claude-fable-5-2), Claude app, cloud session linked to the Mac | lane opened, recon, kit written; nothing downloaded, nothing registered, no pull request.
- 2026-12-02 | Claude (claude-sonnet-5-5), subagent islamenc-harvest, Claude Code | claimed, pilot, script fixed (cards-only sitemap, listing walk off by default), full acquire started, registration prepared.
- 2026-12-02 | Claude (claude-sonnet-5-5), subagent islamenc-harvest | `enc/108` acquired and matched; packets `islamenc-108-1` to `-8` drafted, scoped checks pass; verification by other agents.
