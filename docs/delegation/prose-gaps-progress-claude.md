# Lane `prose-gaps`: Claude's progress

Written by Claude only. Lane document: [`../agents/lanes/prose-gaps.md`](../agents/lanes/prose-gaps.md). One line per train: records landed, gaps closed, leads logged, pull request, resume point.

## Log

- **1 Dec 2026, repair:** 27,061 cite tokens restored in 9,000 records (es 3,860, fr 1,087, id 6,084, tr 9,403, ur 6,679); 117 strings and 13 records left for re-translation (list: `prose-gaps/claude/logs/cite-repair-left.tsv` on the harvest root); validator warning added; guard in the local-mt importers. Resume: re-translate the leftovers, then make the warning an error.
- **1 Dec 2026, pilot packet 1 (persons):** one Sonnet worker drafted 21 of 25 in about 15 minutes (17 full, 4 partial; 4 sent to Gemini; 368k tokens). Its dossiers were made from its own prose, so a verifier is rebuilding them from the sources with quotes; briefs now require quoted dossiers first and `scripts/research/quote_check.py`. Two duplicate pairs logged for the founder (Selim I, Ibn Baz). Resume: verify, translate, land packet 1.
- **1 Dec 2026, packet 2 (persons):** 19 records from Ibn Khallikan's Wafayat (one from al-A'lam), 168 quoted facts all passing the quote check, 15 full and 4 partial, about 13 minutes, 245k tokens. Notes for the brief: OpenITI `PageVnnPnnn` markers end a page; TDV-hinted rows need web access.
- claude-person-2: 19 person records enriched (ar, en) from Ibn Khallikan and al-Zirikli
- claude-person-1: 21 person records enriched (ar, en); 4 sent to Gemini
- claude-misc-1: 14 polity records enriched (ar, en) from EI2; 0 to Gemini
- claude-person-3: 17 person records enriched (ar, en) from al-Zirikli, Ibn al-Imad, Ibn al-Athir, al-Khatib, Ibn Hajar and the Zaydi Sirat al-Hadi; 8 records sent to Gemini; 9 TDV-only rows skipped
- claude-person-4: 11 person records enriched (ar, en) from al-Zirikli, Ibn al-Imad and Ibn Khallikan; 3 records sent to Gemini
- claude-misc-2: 10 records enriched (ar, en) from EI2 (6 polity, 4 group); 0 to Gemini
- claude-person-5: 21 person records enriched (ar, en) from al-Zirikli, Ibn al-Imad and Ibn Khallikan; 2 located entries skipped (already covered or mislocated)
