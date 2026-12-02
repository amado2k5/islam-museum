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
- claude-misc-3: 14 records enriched (ar, en) from EI2 (7 polity, 7 group); 0 to Gemini
- claude-misc-4: 19 records enriched (ar, en) from EI2 (10 polity, 9 group); 0 to Gemini
- claude-misc-5: 9 records enriched (ar, en) from EI2 (8 polity, 1 group); 2 sent to Gemini (polity/justanid-dynasty, group/deobandiyya)
- claude-person-6: 25 person records enriched (ar, en) from al-Zirikli, Ibn al-Imad and Ibn Khallikan; 4 located rows skipped (2 already covered, 1 namesake, 1 neighbouring entry)
- claude-person-7: 25 person records enriched (ar, en) from al-Zirikli, Ibn al-Imad and Ibn Khallikan; 14 new pages; 7 placeholder summaries replaced
- claude-person-g1: 9 person records enriched (ar, en) from Gemini dossiers; 14 new source records; cited by entry (no page opened by the worker)
- claude-person-g2: 4 person records enriched (ar, en) from Gemini dossiers; 8 new source records; wagdy-ghoneim partial; cited by entry
- claude-person-8: 25 existing person pages enriched (ar, en) from al-Zirikli, Ibn al-Imad and Ibn Khallikan; 2 placeholder summaries replaced; 2 outdated notes removed
- claude-person-g2b: person/wagdy-ghoneim published on the founder's decision (Gemini batch 20261201-claude-person-001, verified against the cited pages)
- claude-person-g3: 10 person records (Sokoto sultans) enriched (ar, en) from Gemini dossiers; 13 new source records (two dropped by the verifier: AllAfrica paywalled, Cambridge chapter abstract only); cited by entry (no page opened by the worker)
- claude-person-g4: 13 person records enriched (ar, en) from Gemini dossiers and al-A'lam; 11 new source records; web sources cited by entry (no page opened by the worker); 8 placeholder summaries replaced
- claude-person-g5: 2 person records enriched (ar, en) from Gemini dossiers; 6 new source records; cited by entry (no page opened by the worker)
- claude-person-g6: 6 person records enriched (ar, en); 10 new source records; Gemini facts cited by entry, al-A'lam facts by volume and page
- claude-person-g7: 9 person records enriched (ar, en); 10 new source records; Gemini facts cited by entry, al-A'lam fact by volume and page
- claude-person-g8: 9 person records enriched (ar, en); 13 new source records; Gemini facts cited by entry, Wafayat and al-A'lam facts by volume and page
- claude-person-g9: 9 person records enriched (ar, en); 12 new source records; Gemini facts cited by entry or section, never by page
- claude-person-g10: 10 person records enriched (ar, en); 13 new source records; Gemini facts cited by entry or section, never by page
- claude-person-g11: 6 person records enriched (ar, en); 14 new source records; Gemini facts cited by entry or section, never by page
- claude-person-web-1: 6 person records enriched (ar, en) from TDV articles read on the web; 0 new source records
- claude-person-9: 24 existing person pages enriched (ar, en) from al-Zirikli, al-A'lam; 1 placeholder summary replaced; 5 outdated notes removed (dawud-ibn-yazid, al-hasan-ibn-sahl, al-mufaddal, abd-al-rahman-al-sufi, amin-al-khuli)
- claude-misc-6: 12 records enriched (ar, en) from EI2 (5 polity, 5 group, 2 practice); 10 placeholder summaries replaced; none sent to Gemini
- claude-person-10: 11 existing person pages enriched (ar, en) from Ibn Khallikan, al-Zirikli and Ibn al-Imad; no placeholder summaries; no older notes removed
- claude-person-11: 12 existing person pages enriched (ar, en) from Ibn Khallikan and Ibn al-Imad; no placeholder summaries; 6 outdated notes removed (usama, al-jawaliqi, abd-al-aziz-al-daraki, abdallah-ibn-abd-al-hakam, al-harith-ibn-miskin; al-azdi's note kept in reduced form for his works); verified by a second agent against the OpenITI texts, 17 corrections
- claude-person-12: 16 existing person pages enriched (ar, en) from Ibn Khallikan and al-Zirikli; 1 summary replaced (dalaj-ibn-ahmad, previously described him as an amir); 3 outdated notes removed (tuways, abu-ayyub-al-muryani, and the wrong teacher and grandfather statements of al-iraqi-al-khatib and al-yazidi-muhammad corrected); dossiers quote-checked, 156 of 156 facts pass
- claude-person-13: 22 existing person pages enriched (ar, en) from Ibn Khallikan's Wafayat al-A'yan; 1 summary replaced (al-azjani-nasih-al-din-ahmad, previously a thin one-line card); outdated 'needs a second source' notes removed on 10 pages; 2 duplicates logged (muhammad-ibn-abi-al-qasim-ibn-al-anbari, al-jurayri-al-maafa-ibn-zakariyya) with no prose written for them; a third (ibn-khafaja-ibrahim, same man as ibn-khafaja) found and removed by the verifier; dossiers quote-checked, 243 of 243 facts pass
- claude-misc-7: 12 records enriched (ar, en) from EI2 (2 polity, 10 group); 3 placeholder summaries replaced; none sent to Gemini
- claude-person-14: 22 existing person pages enriched (ar, en) from al-Zirikli's al-A'lam (16), Ibn al-Imad's Shadharat al-Dhahab (12) and Ibn Khallikan's Wafayat al-A'yan (2), several records from two or three books; 4 placeholder summaries replaced (najm-al-din-al-tufi, ibn-al-wardi, ibn-abd-al-zahir, ibn-al-khashshab-abd-allah); outdated 'needs a second source' notes removed on 9 pages; 1 duplicate logged (abd-al-masih-ibn-buqayla = abd-al-masih-ibn-amr) with no prose written; dossiers quote-checked, all facts pass
- claude-person-15: 19 existing person pages enriched (ar, en) from al-Zirikli's al-A'lam (18) and Ibn al-Imad's Shadharat al-Dhahab (1); dossiers quote-checked, 119 of 119 facts pass; 4 located rows rejected on identity (ali-al-razi-hanafi, raghib-al-khalidi, muhammad-ibn-ahmad-ibn-al-walid-al-karkhi, harun-ibn-al-munajjim) and not written; no duplicates found
- claude-person-16: 17 existing person pages enriched (ar, en) from al-Zirikli's al-A'lam (16) and Ibn al-Imad's Shadharat al-Dhahab (1); dossiers quote-checked, 79 of 79 facts pass; 1 located row (abd-al-haqq-al-ishbili) is the same man as person/ibn-al-kharrat of claude-person-15 and was not written; no new duplicates logged
- claude-person-17: 20 existing person pages enriched (ar, en) from al-Zirikli's al-A'lam (12), Ibn al-Imad's Shadharat al-Dhahab (7) and Ibn Khallikan's Wafayat al-A'yan (4), ibn-al-qaisarani and ibn-al-maghribi-al-wazir from two books; no placeholder summaries replaced (all 20 summaries were already real); differing dates and names between the new sources and the earlier paragraphs written attributed in an 'Differences between the accounts' section on 9 pages; 2 duplicates logged (taqi-al-din-al-fasi = al-fasi-muhammad-ibn-ahmad; ibn-al-qaysarani-muhammad = ibn-al-qaisarani) with no further prose; dossiers quote-checked, all facts pass
- claude-vast-1: 20 existing person pages enriched (ar, en) from al-Zirikli's al-A'lam (14), Ibn al-Imad's Shadharat al-Dhahab (4) and Ibn Khallikan's Wafayat al-A'yan (2) starting from the rented server's qwen3.5:35b drafts (prompt v2, ready-both list); server sentences kept/fixed/deleted: ar 117/52/1, en 136/30/2, 36 entry facts left out by the server; 2 summaries replaced (abu-hatim-ahmad-al-razi, musa-ibn-abd-al-malik-al-isbahani); 'needs a second source' note removed on 1 page (al-jabari); 9 candidates from the list skipped because their pages already carry the whole entry; dossiers quote-checked
