<!-- Snapshot of /Users/ahmedabdelaal/islam-museum-harvest/agent-progress/web-sources.md taken 14 November 2026. The live copy stays on the Mac and the microSD; this copy keeps it in git. -->


## 2026-11-08 ~16:55 EST — lane opened, Tier-1 registered

- Lane registered + committed (855354b22c): lane doc, lanes.md row, status.md row, progress file.
- 7 decision questions filed; engine: 4 decided (all via rule-language-ar-first FALSE POSITIVE on "Arabic" in assessment text), 3 founder-docket (unesco/whc legit; archnet+vam were gate false-positives, reworded and re-decided).
- Wrote 6 override records dec-201..206 adopting the assessments: **all six Tier-1 facts-only**. UNESCO WHC stays founder-docket (dec-198).
- Registered 6 families: sources.yaml + 5 new data/source entities + enriched existing source/vam-collection + attribution.md + source-families.md. Commit c7e6550a22.
- Repaired sources.yaml parse breakage (orphan khutab-durus block + bad scalars) — pre-existing on base branch.
- NEXT: pilot-enrich ~10 records per family (V&A API + TEI fiches first — live channels).

## 2026-11-08 ~17:10 EST — first pilot batch committed

- V&A pilot: 8 object records enriched (made_in: Damascus x3, Konya x2, Samarqand x2, Rayy x1) + provenance blocks added (cite-check 8/8). Commit 80d0f23ca2.
- Skipped non-matches documented (Hashim painter ≠ Mir Hashim; empire-level places have no entities).
- Running npm run validate now; then push + PR.
- NEXT: TEI fiches, Archnet/Wayback, Khalili/Qatar HTML, then Tier-2 families.

## 2026-11-08 ~17:15 EST — PR #5654 OPEN

- Branch agent/web-sources pushed (5 commits). PR https://github.com/amado2k5/islam-museum/pull/5654 → base poc/decision-ledger.
- validate 0 errors; tests 428 pass (1 flaky cache race, passes standalone).
- Checks pending: build, shell-impact, test, Devin Review, CF Pages. Merge only when green.
- NEXT SESSION: Tier-2 families + remaining pilots. See docs/delegation/web-sources-progress.md for full state.

## 2026-11-08 ~17:45 EST — Tier-2 registered, PR to main next

- New branch agent/web-sources-tier2 off merged main (PR #5654 merged as 914b38c2e6).
- 7 Tier-2 families assessed live; decisions dec-207..213 engine → dec-214..220 overrides (rule-source-families false-positive, third class).
- Registered: APD, Princeton Geniza, Manar al-Athar, QDL (Tier 1 facts-only); HMML, MWNF, Qantara (Tier 2 facts-only); Zeno → Tier-3 pointer. Commit bc65aae92a.
- Pilots for new families need scripted sessions (APD POST, Qantara POST, Manar JS) — documented in delegation progress file.
- Running validate → push → PR to main → self-merge (CI waived per founder).

## 2026-11-08 (pilots session)

- PR #5656 merged → main @ 9ea00077f4. New branch `agent/web-sources-pilots` off origin/main.
- TEI fiches now GET-able: `EpigraphyDisplay.aspx?id=<n>&pan=1&st=&sc=5`. Created 4 object entities for the 132 AH tiraz silk fragments (V&A London f.47, Brooklyn f.9321, Whitworth f.11979, Moscow f.11980) + trilingual stubs, related_to edges, draft status. Fixed ur-paren validation errors. CANARY + progress updated. Gates re-running.
- Pushed `agent/web-sources-pilots`, opened PR #5657 → main. Gates: validate chain green, vitest 428 pass / 2 skip. Awaiting checks.

## 2026-11-08 (p2 session) — resumed on agent/web-sources-p2 off main@df149f8f89

- PR #5657 merged → main @ 8b596d3098. Fresh branch agent/web-sources-p2.
- Duplicate-source review CLOSED: data/source/vam-collections.yaml never existed in git — only name mentions in dec-200/206 records, inbox file and progress docs. Single canonical entity is source/vam-collection (cited by all object records). No merge needed.
- Next: TEI fiche batch #2 via pan=1 fix; APD/Qantara POST pilots; Archnet Wayback; Khalili/Qatar HTML.

## 2026-11-08 (p2 cont.) — TEI building batch done

- Cracked TEI enumeration: ids 1-800 = core monuments; parsed all rows + ~40 detail pages. Enriched 15 buildings (dome-of-the-rock got its needed 2nd source via 72H foundation inscription f.9). Skipped uncertain IDs (Umariyya≠Nuri, Taif mausoleum≠mosque). Leads: Cizre Ulu Camii entity, Gaza mosque mapping, ids 800+ unswept. CANARY+progress updated; gates next.

## 2026-11-08 — TEI batch #2 (fiches 800–1600) DONE, uncommitted on agent/web-sources-p2

- 801 fiche rows swept; 44 new building enrichments + 5 fiche-list extensions (total 64 TEI-linked buildings). `tei` pattern registered in schema/external-id-patterns.yaml.
- Next after commit/PR: remaining unswept TEI id space (~1601–52000, mostly regional), APD/Qantara POST pilots, Archnet Wayback, Khalili/Qatar HTML, explore-list families.

## 2026-11-08 (p3) — Archnet pilot DONE pending commit; TEI 1601-4800 sweeping

- Branch agent/web-sources-p3 off main@8ffd7d6b25. Archnet via Wayback: 30 buildings enriched (source/archnet + external_ids.archnet). Fixed nested-sources insertion bug + 2 dup lines. CANARY+progress updated.
- vam-collections dedupe CLOSED (no such entity; only source/vam-collection, 191 citations).
- TEI sweep 1601-4800 in progress (~25%). After: match fiches → enrich; then APD/Qantara POST, Khalili/Qatar HTML, explore-list.
- Flag: al-ashraf-barsbay-complex vs khanqah-mausoleum-of-sultan-barsbay possible duplicate entity.

## 2026-11-08 (p3 cont.) — APD pilot DONE (4 enrichments), Archnet batch pending commit

- APD cracked via show_new.jsp POST (content/origplaceid fields). Enriched place/al-fustat, building/qasr-al-hayr-al-gharbi (Hisham letter fragment!), place/mecca, person/ahmad-ibn-tulun — all {cite:apd <inv>} facts-only.
- Pending in tree: 30 Archnet enrichments + 4 APD enrichments + CANARY/progress. Gates next.
- TEI sweep 1601-4800 at ~63%.

## 2026-11-08 — PR #5661 MERGED (Archnet 30 + APD 4)
- All APD anchors re-verified live (P.Vind.inv. A.Ch. 36581/10354, P.SchlumbergerQasr, P.Lond.inv. Syriac Mss. BM Add 12137, P.Michael.inv. B 937/B 327/CQ 37).
- tour/halls.yaml mecca mirror fixed. validate 0 err, tests 428+2skip.
- V&A dedup formally closed: no plural entity exists; decision-record text immutable.
- TEI sweep 1601-4800 ~87% and running.

## 2026-11-08 (p3 cont.) — TEI batch 3 done: 23 entities, sweep continues 4801-8800
- 3200 fiches harvested (1601-4800). 22 buildings + maqam-ibrahim enriched; ~90 false candidates rejected with reasons logged in delegation progress.
- Qantara: do_id record pages live; search broken. Khalili/Qatar HTML + explore-list still pending.

## 2026-11-08 (p3 cont.) — EAMENA registered (dec-222) + commit for TEI batch 3
- TEI fiches 4801-8800 sweep still running (~1.2k/4k at last check); fiches-1601-4800 matching already applied: 23 entities.
- EAMENA explore-list verdict: REGISTERED. ~383k MENA heritage-place records, Oxford/Leicester/Durham + Getty/WMF ARCHES; CC BY 4.0 per open-access policy (attribution posture); public tier withholds coordinates/zoom/condition — no coordinate claims without research access. decision dec-20261108-222 (manual override of engine false-positive dec-20261108-221, same 'Arabic' substring class as dec-190). sources.yaml + data/source/eamena.yaml + attribution.md + source-families.md Tier-1 row. Pilot of 10 records is next.
- Explore-list: Papyri.info reachable (Greek/Latin-focused — APD already covers Arabic papyri; deprioritised). Chester Beatty: no public catalogue/API found — deferred. AlFehrest already Tier-3 per dec-190.
- Qantara: document pages live via do_id; search POST returns empty chrome (broken). Khalili/Qatar verified reachable but ZERO corpus-object matches — enrichment deferred; leads logged.
- Gates: validate 51134 entities 0 errors; tests 428 pass / 2 skip.

## 2026-11-08 (p3 cont.) — TEI batch 4 rolling + EAMENA verdict
- PRs #5664 (TEI batch3 23 entities + EAMENA registration), #5665 (batch4 partial +3), #5666 (EAMENA channel verification), #5667 (+2), #5668 (+8 fiches/4 entities), #5669 (+minaret-of-masud-iii) ALL MERGED.
- TEI 4801-8800 sweep ~77% at handoff; match5.py pipeline re-run per increment; ~15 legit enrichments total this range so far; false-positive classes documented (namesake cities, movable objects, proximity-only, moved inscriptions).
- EAMENA: REGISTERED (dec-222, CC BY 4.0) but anonymous harvest channel verified CLOSED — all API/export forms return []; pilot deferred pending research access or working public query.
- Khalili/Qatar: reachable but ZERO corpus-object matches — deferred, leads logged.
- Qantara: document pages live via do_id; search broken.
- Chester Beatty: no public catalogue — deferred. Papyri.info deprioritised (Greek/Latin focus).

## 2026-11-09 (p4 session) — TEI ranges 4801-8800 COMPLETE + 8801-12800 sweeping
- PRs #5670-5674 merged. TEI 4801-8800 done (4000 fiches, ~24 verified enrichments total in range). New sweep 8801-12800 running (PID 24630, ~28% at last check).
- Batch-5 highlights: Mu'ayyad Shaykh mosque +7 fiches; Taynal +5; Zaytuna +6 total; Alhambra +3; Salahiyya madrasa, Hanabila +4, Qarawiyyin +4, Bab al-Futuh, Dar al-Arqam +2, Salih Tala'i, Pir-i Bakran, Minaret of Masud III.
- DEDUP: melik-gazi-turbesi merged into melikgazi-tomb via aliases (same Niksar türbe). Hassan cluster verified 3 distinct entities (Rabat unfinished / 1196 heritage / Casablanca 1993) — no merge.
- Rejected classes keep growing: namesake cities, quarter-name proximity (Atabey Gazi, Gazi Alemşah), movable objects, moved inscriptions.
- Leads logged: Damascus "Mosquée Hassan" unidentified; Marrakesh Kutubiyya mosque has no building entity (only minbar object); Sinjar Iraq mosque vs Bangladesh entity.

## 2026-11-09 (p4 cont.) — PRs #5670-5677 merged; TEI 8801-12800 ~55%
- Enrichments this range so far: muayyad +7, qarawiyyin +4, uc-serefeli +2, hanabila +1, dastur-khan +1, achut-bibi +1, firuz-aga +1 = 17 fiches/8 entities. All verified per-fiche; ~20 false candidates rejected with classes documented.
- Sweep PID 24630 at ~2050/4000. match6.py runs per increment against fiches-8801-12800.jsonl.
- Queue after TEI: remaining explore-list is exhausted (EAMENA deferred-channel, Chester Beatty no-catalogue, Papyri deprioritised, AlFehrest Tier-3). Next frontier: TEI ranges 12801+ and possibly new families per source-families.md "onboard next" list.

## 2026-11-09 (p5 session) — TEI 8801-12800 COMPLETE + 12801-16800 sweeping
- PRs #5681-5685 merged. Range 8801-12800 done (4000 fiches); range totals now: 1-4800 (5200), 4801-8800 (4000), 8801-12800 (4000) = ~13.2k fiches swept.
- 12801-16800 running PID 21396 (~1600/4000 at handoff). match7.py for this range.
- New-entity leads accumulating: Gawriyya madrasa-mausoleum Cairo (6+ fiches), Kutubiyya mosque Marrakesh, Damascus "Mosquée Hassan".
- Dup-pair checks: melik-gazi MERGED; iskender-pasha pair VERIFIED DISTINCT (Istanbul vs Diyarbakir); abdulvehhab-gazi pair logged.
- All false-positive classes documented per batch in docs/delegation/web-sources-progress.md.

## 2026-11-09 p6 — PR #5690 MERGED: new entities from TEI leads

- **NEW building/madrasa-al-ghawri** (draft): Cairo complex between al-Moski and Bab Zuwayla; 8 TEI fiches (12112–12118, 13542/13566/13573); inscriptions 1503–1517 CE identify Sultan al-Ashraf Qansuh al-Ghawri's foundation.
- **NEW building/kutubiyya-mosque** (draft): Almohad mosque Marrakesh; fiches 9431, 9433, 9434.
- building/masjid-al-haram +17611 (Ḥiǧr Ismā'īl restoration 1516–17), +17646 (gate al-'Abbāsī testimony 1576–77) — both Meccan Ḥaram records; rejected matcher hits sultan-ismail-mosque and el-abbasi-mosque as false positives.
- object/maqam-ibrahim +17616 (Maqām Ibrāhīm restoration 1509–10).
- object/minbar-kutubiyya +7946 (minbar fabricated in Cordoba).
- Damascus Mosquée Hassan (fiche 7961): single unidentified record — NOT created, kept as lead.
- TEI 16801–20800 sweep in progress (~900/4000 at merge time).

## 2026-11-09 p7 — PR #5694 MERGED: 7 new TEI entities, range 16801-20800 complete

- building/shah-i-zinda (Samarkand necropolis): 80 TEI fiches — richest single entity yet
- building/po-i-kalyan (Bukhara): 5 fiches | building/vabkent-minaret: 2 | building/turabek-khanym-mausoleum: 2 | building/mausoleum-of-najm-al-din-kubra: 3 | building/mausoleum-of-sultan-tekesh: 2 | building/ulu-cami-cizre: 3
- object/maqam-ibrahim +17726
- Abdulvehhab Gazi pair resolved as 3 distinct tombs (Wikidata coords: Bayburt/Bolvadin/Elmalı)
- TEI coverage now complete through 20800; next sweep 20801-24800 running (pid 80419)

## 2026-11-09 p8 — PR #5696 MERGED: TEI 20801+ partial (4 enrichments)

- aslam-al-silahdar-mosque +21240 | sayyida-nafisa-mosque +21401 | yakutiye-madrasa +22218 | mama-hatun-turbesi-tercan +22226
- Rejected: humayun-tomb, tomb-of-mahmud x2. Sweep ~1900/4000.

## 2026-11-09 p9 — PR #5697 MERGED: TEI 20801-24800 COMPLETE

- 9 enrichments + NEW hammam-darwaza-mosque-jaunpur; rich rejects documented (masjid-ibn-ladin Jeddah-vs-Kot, hazrat-sultan Kitob-vs-India, humayun-tomb x7, mahmud x4)
- TEI coverage through 24800; next sweep 24801-28800 running (~1000/4000)

## 2026-11-09 p10 — PR #5698 MERGED: TEI 24801-28800 COMPLETE

- ennejma-ezzahra +41, great-mosque-cordoba +9, alcazar-of-the-caliphs +5 (al-Andalus)
- quwwat-ul-islam +24851, ghiyath-tughluq tomb +25247, humayun-tomb +25438
- imam-al-bahir +26502, al-imam-muhsin +27024, mustansiriyya +26575
- alhambra +7 architectural (50 Objet deferred); NEW mahmud-gawan-madrasa; masud-iii +24849, muhafiz-khan +25407
- Rejects documented; leads logged: Aljaferia Zaragoza, Alcazaba Malaga/Almeria, Kushk-Mahal, Shah-i-Mardan Marot, Muchchandipalli Calicut, Sehwan Marwandi, Hathazari
- TEI through 28800; next sweep 28801-32800 running (~1000/4000)

## 2026-11-09 p11 — PR #5699 MERGED: TEI 28801-32800 COMPLETE

- 15 enrichments: alhambra +6, uc-serefeli +2, selimiye +1, kubadabad-palace +3, hanabila +1, cinili-kosk +1, ahi-evran +1, arap-baba-mescidi +1, tomb-of-dev-ali +1, al-firdaws-madrasa +1 (Aleppo!), yivli-minare +2, hamza-bey-turbesi +1
- ~100 namesakes rejected (Bab al-Nasr Aleppo/Damascus vs Cairo; Maqam Ibrahim Aleppo vs Mecca; Sidi Ansari Aleppo-region vs Tunis; Ahmad al-Badawi Damascus vs Tanta; Tankiziyya Damascus vs Jerusalem; Mahmud/Mehmed/Selcuk Hatun tombs-vs-mosques)
- Leads logged for new entities: Sehzade Mahmud Turbesi Muradiye Bursa, Gulbahar Hatun + Selcuk Hatun mescidi Edirne, Mashhad Sa'd al-Ansari Aleppo region, Zawiya Ahmad al-Badawi Damascus, Sofular Camii Yambol, Hamza Bey Cami Stara Zagora
- Next sweep: 32801-36800 running

## 2026-11-09 p12 — PR #5700 MERGED: TEI 32801-36800 COMPLETE

- 12 enrichments: suleymaniye +32831, yivli-minare +3 more, alhambra +33808, cifte-minareli +2, torumtay +32844
- turbe drafts: seyh-bedreddin +32808, seyh-tennuri +32928, seyyid-serif +32836, seyyid-battal-gazi +33444
- parizad-madrasa +36001 (Mashhad), diri-baba +36162 (Maragha), imamzadeh-abbas-sari +36297,36301
- ~30 rejects documented; next sweep 36801-40800 running (~1300/4000)

## 2026-11-09 p13 — PR #5701 MERGED: TEI 36801-40800 COMPLETE (thin range)

- 3 enrichments: bab-zuwayla +38857, sayyida-nafisa-mosque +39651,39653 (Cairo shrine, not Baghdad bimaristan), alhambra +40515
- ~20 rejects documented (Masud III palace-vs-minaret, Gawhar Shad vs Jam Ghurid, Turkmenistan Luqman mausoleum vs Levant fort, Tobolsk finds, Skopje namesakes)
- TEI coverage through fiche 40800; next sweep 40801-44800 running (~1500/4000)
- Remaining to ~52000: ~11200 fiches ≈ 3 ranges (40801-44800, 44801-48800, 48801-52000+)

## 2026-11-09 p14 — PR #5704 MERGED: TEI 40801-44800 COMPLETE + 6 new entities

- alhambra +49 palace fiches (Partal/Mexuar/Comares/Lions/Infantas/San Francisco)
- NEW: gulbahar-hatun-mescidi, selcuk-hatun-mescidi (Edirne), sehzade-mahmud-turbesi-bursa, mashhad-sad-al-ansari (Aleppo region, 6 fiches), zawiya-ahmad-al-badawi-damascus, sofular-cami-yambol
- old-mosque-stara-zagora +31898; maqam-ibrahim +43022 (Mecca); +8 more enrichments
- ~60 Istanbul namesakes rejected; next sweep 44801-48800 running (~1700/4000)

## 2026-11-09 p15 — PR #5705 MERGED: TEI 44801-48800 COMPLETE (thin)

- qarawiyyin +7 (sahn pavilion, Bab al-Ward dome, khatib hall, Bab al-Shammain lustres); guzelce-hasan-bey +45061
- ~12 rejects; next sweep 48801-52800 running (~1400/4000) — covers ~52000 target

## 2026-11-09 p16 — PR #5708 MERGED: TEI 48801-52800 COMPLETE — ~52000 milestone

- sehzade-mosque +49226, madrasa-of-al-nasir-muhammad +50259, madrasa-al-ghawri +50914,50915
- ~12 rejects; TEI coverage now fiches 1-52800
- PROBE: catalogue continues past 52800 (fiches exist at 53000/54000/55000/56000/60000) — real id space larger than ~52k estimate
- NEXT: sweep 52801-56800 launched in background

## 2026-11-09 p17b — Nomisma.org REGISTERED Tier 2 (dec-20261109-224)

- Engine fired rule-language-ar-first false positive on "Arabic" in assessment text (dec-223) → manual override dec-224, same class as dec-190/204
- Registered: data/source/nomisma.yaml, scripts/harvest/sources.yaml entry (layer: by), docs/attribution.md row, source-families.md Tier 2 row + explore-list update
- Pilot pending: SPARQL harvest script to be written; first pilot targets mint→place / issuer→person corroboration (only 2 kind:coin objects exist — duranir-andalusiyya, umm-hajara-hoard)
- Remaining numismatics explore candidates: ANS MANTIS, Tübingen Sylloge Nummorum Arabicorum, Fitzwilliam + Ashmolean online collections
- TEI sweep 56801-60800 running (~1839/4000 at registration time)

## 2026-11-09 p18 — Nomisma registered (PR #5719 MERGED) + TEI 56801-60800 COMPLETE

- Nomisma.org Tier 2 registered (dec-20261109-224 override of engine false-positive dec-223); pilot queued
- TEI 56801-60800: alhambra +3 only; ~4 rejects documented
- HORIZON: real TEI records end at fiche 61517 — final sweep 60801-61517 running

## 2026-11-09 p19 — TEI CATALOGUE EXHAUSTED (fiche 61517) + Nomisma pilot 10 places

- 60801-61517: 717 fiches, 0 candidates — catalogue tail is empty of matching inscriptions
- **TEI SWEEP COMPLETE: fiches 1-61517 all harvested+matched+verified**
- Nomisma pilot: 10 place records (damascus,cairo,baghdad,kufa,samarra,isfahan,nishapur,merv,qazvin,rayy) gained external_ids.nomisma + source/nomisma; mint defs verified per-record
- Nomisma SPARQL: GET /query?query=..., SPARQL 1.0 (Orbeon, no property paths), ~2000 mints
- Next: expand Nomisma pilot (more mint↔place pairs + issuer→person/polity); other explore families pending

## 2026-11-09 p20 — Nomisma pilot EXPANDED to 73 mint↔place links

- +63 places (19+44 verified): full Islamicate mint map — al-Andalus (cordoba,seville,granada,marrakesh,almeria,malaga,palermo,tunis,qayrawan,ceuta), Egypt (al-fustat,cairo), Levant (damascus,aleppo,jerusalem,tarsus,sur,ammon? no—amman), Iraq (baghdad,kufa,samarra,wasit,hilla,surraq,amid,mayyafariqin,ramhurmuz,sinjar,harran,hims,al-basrah,al-rafiqah), Iran/CAsia (isfahan,nishapur,rayy,qazvin,merv,marw,bukhara,samarqand?—no: samarquand not applied? CHECK,herat,shiraz,tabriz,yazd,ardabil,kirman,fasa,hamadhan,qumm,istakhr,gilan? no), Anatolia/Balkans (bursa,edirne,istanbul,izmir,tiflis,khilat), Arabia (mecca,medina? no—mecca only,muscat,aden,sanaa,zaranj,ghazna,kabul,delhi,agra,samarqand?,balkh,al-shash,mardin,petra)
- Note: place/samarqand existed but nm:samarqand not applied? — VERIFY before next batch; place/sana'a applied via slug "sana'a"
- Rejected ~30 name/kind mismatches documented in delegation ledger

## 2026-11-09 p21 — Nomisma ISSUER PASS COMPLETE (polities+persons+coins)

- Authority→polity: 16 files already carried nomisma external_ids from prior session (uncommitted) — verified present
- Person→issuer: 59 person records linked after per-concept skos:definition verification (SPARQL 1.0; canonical URI http://nomisma.org/id/<slug> — https returns zero triples)
  - Abbasid: al-mansur, al-amin, al-mutazz, al-muttaqi, al-nasir-billah, al-zahir-billah
  - Fatimid/Ubaydid: ubayd-allah-al-mahdi → al-qaim-fatimid → al-muizz → al-mansur-ubaydi → al-adid, al-amir, al-mustansir, al-mustali, al-zafir (9)
  - Ayyubid: al-malik-al-aziz-uthman, al-adil-ii, al-malik-al-adil-ayyub (Adil I), al-malik-al-adil-salamish, al-malik-al-kamil, al-malik-al-salih-ismail, turanshah (7)
  - Tulunid/Ikhshidid: ahmad-ibn-tulun, muhammad-ibn-tughj-al-ikhshid (2)
  - Cordoba Umayyads: abd-al-rahman-ii, abd-al-rahman-iii-al-nasir, hisham-i, al-hakam-i, al-mustansir-hakam (Hakam II), sulayman×2 dup pair (6 files)
  - Others: masud-ibn-mahmud, muhammad-tapar, masud-ibn-muhammad-saljuqi, ahmad-ibn-uways, al-nasir-muhammad-ibn-qalawun, al-malik-al-mansur-ali-ibn-aybak (6)
  - Mamluk: qutuz, faraj-ibn-barquq, jaqmaq-al-zahiri, al-ashraf-inal, al-mansur-fakhr-al-din-uthman (5)
  - Moroccan: hassan-i-of-morocco (1)
  - Ottoman: bayazid-i-yildirim, murad-iii/iv-uthmani, ahmad-iii-uthmani, mustafa-i/iii-uthmani, abd-al-hamid-i/ii-uthmani, abd-al-aziz-uthmani, abd-al-majid-i-uthmani, mehmed-ii, mehmed-iii-uthmani, muhammad-v-rashad, uthman-ii-uthmani (Osman II), bayazid-ii (14)
- Coin objects: duranir-andalusiyya + umm-hajara-hoard got denomination/issuer ids — kind:coin census = 2 records total, type pass DONE
- REJECTED by def-check: al-hasan-al-a'sam (Mamluk Yusuf≠Qarmati), muhammad_iv+muhammad_iii (Morocco≠Hafsid), al-'aziz-uthman-ibn-yusuf→ayyubid not fatimid, murad_iii→ottoman not bey, al-hafiz_b_al-hasan→Morocco not Fatimid, abd_al-rahman_ibn_hisham/ibn_yazid→Morocco/official not Cordoba
- NO FILE for: al-Saffah, Hisham II, Tumanbay (def garbled), Ayyubid-Egypt al-Mansur, Mamluk Ali II, Kayqubad II, Mamluk al-Mansur Abu Bakr, Shihab al-Din Ahmad, Marinid Abu al-Hasan, Zaydan, ghiyath_al-din_mas'ud_ii
- DUPLICATE FLAGGED: sulayman-al-mustain-cordoba ≡ sulayman-al-mustain-andalusi (same person, same nomi id on both pending merge ruling)
- Gates + PR next; then explore-list: ANS MANTIS, Tubingen Sylloge, Fitzwilliam/Ashmolean, ms catalogues, iDAI.gazetteer, Walters, muslimscholars.info

## 2026-11-09 p22 — ANS MANTIS REGISTERED Tier 1 facts-only (PR #5726 MERGED)

- ~98k coin objects, 60,672 Islamic-department records; ODbL data + PDM images; NUDS/RDF/JSON-LD/Atom APIs; records carry nomisma URIs matching our external_ids
- dec-225 engine false-positive: 'nomination' inside 'denominations' → override dec-226 Tier-1 ruling (4th substring specimen)
- Registered: data/source/ans-mantis.yaml + registry + attribution + Tier-1 row + CANARY
- Pilot next: bounded coins of already-linked rulers; ODbL share-alike review before bulk ingest
- Continue explore: Tübingen Sylloge, Fitzwilliam/Ashmolean, ms catalogues, iDAI.gazetteer, Walters, muslimscholars.info

## 2026-11-09 p23 — Explore-list: Tübingen DEFERRED, Fitzwilliam/Ashmolean probing

- Tübingen MK-TUE-FINT (SNAT online catalogue): authority excellent but site BROKEN (u-017-s126 host dead, fint-ikmk PHP fatal, Wayback 429) + only ~444 objects online; real corpus = copyrighted Wasmuth print vols → DEFERRED, revisit when live
- Fitzwilliam: main site live, robots.txt open, links data.fitzmuseum.cam.ac.uk/api — API host times out (000) → DEFERRED pending API reachability
- Ashmolean: /collection 404 on guessed path — needs real search URL + licence check → deferred with Fitzwilliam
- Next: manuscript catalogues beyond QDL/HMML, iDAI.gazetteer, Walters (Wayback/API-key), muslimscholars.info; then MANTIS pilot on coins of already-linked rulers

## 2026-11-09 p23 (cont.) — Walters probe + PR #5727 merged

- Walters Art Museum API (thewalters.org/api/v1): Cloudflare managed challenge on every request incl. robots.txt → DEFERRED, same class as Zeno/Archnet live-block; revisit via Wayback snapshots or founder contact, never bypass the challenge
- PR #5727 (scout-round ledger + canary) MERGED into main as f2bc249e5f; local main fast-forwarded; tree clean
- Next session: append the Walters line to docs/delegation/web-sources-progress.md with the next substantive PR; continue explore list — muslimscholars.info, iDAI.gazetteer, BnF Gallica, Chester Beatty, Leiden manuscripts; then MANTIS object pilot on coins of already-linked rulers
- muslimscholars.info probed: frameset-era site by Arees Institute, "All contents copyright", no API/structured access, single-institute authority → REJECTED as citation source; the Itqan narrator DB (MIT, ~115k rijal profiles) already covers the rijal cross-reference need far better
- State: main at f2bc249e5f, tree clean, all gates green. Uncommitted-to-repo: the Walters deferral line (carry into next PR's delegation-ledger append)

## 2026-11-09 p24 — iDAI.gazetteer ONBOARDED Tier 2 + 12-city pilot (branch agent/web-sources-p24)

- Coin-object Nomisma verification done: both kind:coin records' comma-joined nomisma ids decompose to verified concepts (dirham, umayyads_spain, umayyads, abbasids); no changes needed. nomisma pattern stays unregistered (sulayman dup pair would error).
- iDAI.gazetteer assessed → Tier 2: DAI place gazetteer, CC-BY 4.0, JSON API, ~25-lang names incl. Arabic, owl:sameAs→Pleiades/geonames. Decision dec-20261109-228 override (engine docked dec-227 on literal 'robots.txt' — 5th substring false-positive).
- Registered full package: source entity, harvest registry, attribution, source-families Tier-2 row, external-id-patterns `idai`, CANARY, delegation ledger.
- Pilot: 12 cities linked (damascus 2280221, aleppo 2280212, cairo 2042858, cordoba 2361201, fez 2118497, istanbul 2285315, qayrawan 2042772, marrakesh 2110784, mecca 2283160, medina 2043268, tunis 2042783, baghdad 2769425).
- Deferred re-probes all still down (Tübingen 000, Fitzwilliam API 000, Walters 403 CF).
- Next: more iDAI place batches; BnF Gallica, Chester Beatty, Leiden, Princeton/Cambridge MSS, Papyri.info.

## 2026-11-09 p25 — iDAI batch 2 MERGED (PR #5746): 34 cities total linked

- 22 more verified links: antioch 2283111, balkh 2410924, basra 2771817, bursa 2283204 (Prusa), constantine 2042624, edirne 2283001, granada 2359867, herat 2379586, jerusalem 2090049, khiva 2733465 (Chiwa), konya 2283197, kufa 2733318, malaga 2359874, murcia 2361205, nishapur 2368554, palermo 2359599, samarqand 2042967, samarra 2283182, seville 2361218, tlemcen 2764518, tus 2110058, valencia 2361215
- Wasit SKIPPED: iDAI admin-unit at [45.82,32.52] vs record's flagged-approx [46.30] — ~50km apart, needs coordinate reconciliation first
- No-match cities: bukhara, merv, rayy, qum(m), ghazna, zaranj, hamadhan, istakhr, abiward, algiers — gazetteer coverage thinner for some regions/modern names
- Gates green both PRs; local main current. Next: batch 3 candidates (nasa, balkh-province handled?, remaining Maghreb cities — oran/fes-variants, plus smaller Andalusi towns); or pivot to next source family (BnF Gallica, Chester Beatty, Leiden, Princeton/Cambridge MSS, Papyri.info); re-probe Tübingen/Fitzwilliam/Walters

## 2026-11-11 p27 — iDAI batch 3 (PR #6064 MERGED, merge commit 6116ab73d8): 59 cities linked; lane handed over

- +25 verified idai links: annaba 2110071, bejaia 2123033, biskra 2110421, oujda 2765527, setif 2096154, sfax 2042776, sousse 2042779, gabes 2099425, wahran 2092359 (Oran), t-touan 2770734, almeria 2359875, cartagena 2365651, tulaytula 2074550 (Toledo), tortosa 2359868, ubeda 2099325, ucl-s 2756492, isfahan 2089954, shiraz 2109666, tabriz 2109526, hamadan 2043471, tustar 2750078, urmia 2733746, aden 2287356, zabid 2043303, tayma 2281940. All populated-place, <=1.2 km, doc/<id>.json read.
- Not linked: asilah (entry = ancient Zilil), casablanca (no types), algiers/abu-dhabi (no city entry), sabzevar/khenchela/tabarqa/sidirokastro (two gazetteer entries each), place/fes + place/harat (ids already on fez/herat; idai key unique). No hit: bukhara, merv, rayy, qumm, ghazna, hamadhan, tashkent, tirmidh, sijilmasa, muscat, taif, hail, yanbu, doha, kuwait-city, qafsa, Arabic-spelled Andalusi slugs (sarqusta, shatiba, tarraqona...).
- GeoNames id mismatch seen (ours vs iDAI), NOT changed: sfax, sousse, gabes, tortosa, ubeda, ucl-s.
- BATCH 4 READY (doc-verified 11 Nov, not applied): miliana 2765865, nafta 2771890, ceuta 2042679, ibiza 2359879, messina 2299105, cefalu 2178796, trapani 2178811, tudela 2756485, sari 2379573, tehran 2096795, mashhad 2110061, maragha 2733333, ardakan 2110655, kabul 2090085, kandahar 2783275, khorramshahr 2749824, shibam 2751839, tabuk 2043287, radaa 2752099, jeddah 2751578, riyadh 2784883, dhi-as-sufal 2773916.
- NOMISMA MINT BATCH READY (25, each concept .jsonld read: nmo:Mint, Arabic label, coords; NOT applied): mukalla<-al-mukalla, taraz<-taraz, tulaytula<-tulaytulah, akka<-acre, ramla<-al-ramlah, khoy<-khoy, tustar<-tustar_min_al-ahwaz, sijilmasa<-sijilmasah, rabat<-rabat, constantine<-constantine_algeria, amol<-amol, tashkent<-tashkent (7.4 km, inside city), bukhara<-bukhara, tirmidh<-termez, tehran<-tehran, mashhad<-mashhad, kashan<-kashan, jayy<-jayy, rasht<-dar_al-marz_rasht, jannaba<-jannaba, sari<-sari, al-ahwaz<-ahwaz, murshidabad<-murshidabad, burhanpur<-burhanpur, belgrade<-belgrade. Rejected: madinat_al-zahra (definition garbled: a Gaza municipality), qarqisiyah (13.4 km), ra's_al-ayn (12.6 km), andarabah (definition garbled), qaysariyah->sariya (name false positive), ancient-site mints (ctesiphon, alexandreia_egypt, trebizond...), duplicate place records (ishbiliya, madinat-gharn-ah, harat, qazwin, sur-lubnan, rafiqa, al-meriyya). Later: ankara, serres. Noted, not changed: place/sijilmasa label.ar reads «مجلماسة» (Nomisma: سجلماسة).
- Sulayman dup pair: engine DRY-RUN answers rule-duplicate-alias (merge into richer, alias). Not written, not applied: ai-change-gates §3 labels merging/removing records submission-impacting (founder sign-off). Proposal: cordoba record canonical. Inbox draft: /tmp/claude-501/laneB/web-sulayman-al-mustain-duplicate-merge.yaml (temp; recreate if gone).
- Papyri.info ASSESSED, not registered: live site behind Anubis bot challenge (never bypass); data repo github.com/papyri/idp.data is CC BY 3.0 (README), layout DDbDP/<n>/<TM>.xml + HGV_meta_EpiDoc/HGV<n>/<TM>.xml. Proposed Tier 2 facts-only, anchor ddb-hybrid id. Pilot fact read: TM 19103 = sb;6;9576, Greek-Arabic receipt of emir "Abdella" for 65 sheep, 25 Apr 643, Herakleopolis? (cert low) -> place/ahnas. Engine dry-run false-positives: nd-review-status on the word 'verified'; without it rule-source-families fires on 'source family' -> needs kind: override. Drafts in /tmp/claude-501/laneB/ (papyri-info.yaml, web-papyri-info-onboarding.yaml).
- Probes 11 Nov: Gallica 403 Cloudflare; CUDL 403 CloudFront; Princeton dpul/catalog 000; Fihrist bot challenge; Chester Beatty viewer 200 (Goobi; robots disallows search/OAI; no licence line on home); Leiden 200 (Crawl-delay 10; terms not found on home). Re-probes: Tübingen fint-ikmk still PHP fatal, u-017-s126 000; Fitzwilliam data API 000; Walters 403 challenge.
- Env notes: fresh worktree needs `npm ci` at root AND `npm --prefix site ci`, and `npm run graph` before `npm run coverage`/`npm test`. With machine load ~90, validate ~15 min, tests ~13 min; main moves ~25 commits meanwhile, expect CANARY/coverage.md conflicts (coverage: take theirs, regenerate).
- Resume: worktree islam-museum-web is clean on agent/web-sources-p28 at origin/main. Next = apply iDAI batch 4 (22 ids above), then Nomisma mint batch, then dup-pair decision + Papyri.info registration.
2026-11-15 | c3-viaf-1 | 15 VIAF links confirmed by name and year. Skipped: hasan-ibn-ali (no matching cluster found); mahmud-khattab-al-subki (VIAF 1858-1933, card 1857 per al-Zirikli: unresolved conflict); six cards with no birth or death date to confirm against (ali-ibn-muhammad-ibn-ubaydallah-al-abbasi, abu-ishaq-al-shirazi, muhammad-ibn-sulayman-al-kufi, al-hakim-al-nisaburi, al-baghdadi-abd-al-qahir-ibn-tahir, al-nuwayri); khalid-ibn-said-ibn-al-as and musaylima not searched (early figures, no authored work expected).
EXCLUSION (proposal for the founder): hasan-ibn-ali, mahmud-khattab-al-subki and six undated cards - no VIAF cluster matched, or a date conflict, or no date on the card; left unlinked, listed for the founder or a later pass
2026-11-15 | c3-viaf-2 | 3 VIAF links confirmed: abu-dawud-al-sijistani (268705676, 817-889), nizam-al-mulk (46772622, 1018-1092), ibn-al-mulaqqin (90050738, 1323-1401); musaylima NOT linked (verifier: Wikidata Q558967 lists VIAF 3281231, which conflicts with cluster 29146573724938100170 that rests on a death year only; held for the founder). Not linked: khalid-ibn-said-ibn-al-as (VIAF heading 'ت. 14 هـ.' vs card 13 AH / 634 CE: date conflict, listed for the founder); mahmud-khattab-al-subki (VIAF 1858-1933 vs card 1857: unresolved conflict, unchanged from c3-viaf-1).
EXCLUSION (proposal for the founder): khalid-ibn-said-ibn-al-as, mahmud-khattab-al-subki - date conflict between VIAF heading and card; left unlinked, listed for the founder
2026-11-15 | c3-viaf-3 | 1 VIAF link confirmed: musaylima (3281231, heading ca. 7th century; name مسلمة بن حبيب agrees with the cluster and Wikidata P1559). Resolves the c3-viaf-2 hold: cluster 29146573724938100170 is not linked (Wikidata Q558967 names 3281231). Abu Dawud (268705676, 817-889) and Nizam al-Mulk (46772622, 1018-1092) cluster pages re-read the same day: names and dates unchanged.
2026-11-15 | c3-viaf-4 | 9 VIAF links confirmed by name and dates (cluster heading read in Chrome): abd-al-razzaq-al-sanani 90054173 (744-827); al-hakim-al-nisaburi 67891470 (933-1014); abu-kamil-shuja-ibn-aslam 5318491 (ca. 850-930); al-kulayni 60393215 (d. 941); al-qadi-iyyad 100258069 (1083-1149); al-qurtubi 67271375 (1214-1273); al-shawkani 10652621 (1760-1834 = 1173-1250 AH); burhan-al-din-al-marghinani 6339279 (1117-1197); muhammad-al-ghazali-modern 110015800 (1917-1996).
2026-11-15 | c3-viaf-4 | held, not linked: al-nuwayri (Wikidata P214 2593041 heading 1278-1322/32 vs Wikidata 1279-1333; P214 79124695 returned no record); al-baghdadi-abd-al-qahir-ibn-tahir (27356820, name only, no dates in cluster); al-jahiz (11070, heading birth 776 vs card 767); hasan-ibn-ali (125394708, heading 0624-0670 vs card 0625-0670); ibn-atiyah-al-andalusi (81960837, heading 1088-1147/48 vs Wikidata death 1146; card dates not checked).
2026-11-15 | c3-viaf-4 | no VIAF id on the Wikidata item: abdullah-ibn-unays, aban-ibn-said-ibn-al-as, hatib-ibn-abi-baltaa, malik-al-ashtar, mustafa-hosny. No Wikidata id on the card and no VIAF search run: abu-ishaq-al-shirazi, ali-ibn-muhammad-ibn-ubaydallah-al-abbasi, amr-ibn-al-ahtam, farwa-ibn-musayk, ibn-al-abbar, ibn-qadi-shuhba, ibn-sayyid-al-nas, muhammad-ibn-sulayman-al-kufi.
EXCLUSION (proposal for the founder): al-nuwayri, al-baghdadi-abd-al-qahir-ibn-tahir, al-jahiz, hasan-ibn-ali, ibn-atiyah-al-andalusi - VIAF cluster read but dates disagree with the card, or the cluster carries no dates; left unlinked for the founder or a later check
2026-11-30 | web-openiti-1 | abd-al-haqq-dihlawi -> 1052CabdHaqqDihlawi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/lamaat-al-tanqih-sharh-mishkat 1052CabdHaqqDihlawi.LumcatTanqih
2026-11-30 | web-openiti-1 | abdullah-ibn-ahmad-ibn-hanbal -> 0290IbnAhmadIbnHanbal (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-sunnah-ibn-hanbal 0290IbnAhmadIbnHanbal.Sunna
2026-11-30 | web-openiti-1 | abu-ishaq-al-shatibi -> 0790IbnMusaGharnatiShatibi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-muwafaqat 0790IbnMusaGharnatiShatibi.Muwafaqat
2026-11-30 | web-openiti-1 | abu-ishaq-al-shirazi -> 0476AbuIshaqShirazi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-luma-fi-usul-al-fiqh 0476AbuIshaqShirazi.LumacFiUsulFiqh; work/al-muhadhdhab-fiqh-shafii 0476AbuIshaqShirazi.MuhadhdhabFiFiqh; work/tabaqat-fuqaha 0476AbuIshaqShirazi.TabaqatFuqaha; work/al-tanbih-fi-al-fiqh-al-shafii 0476AbuIshaqShirazi.TanbihFiFiqhShafici
2026-11-30 | web-openiti-1 | abu-nuaym-al-asbahani-ahmad -> 0430AbuNucaymIsbahani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/marifat-al-sahaba-abi-nuaym 0430AbuNucaymIsbahani.MacrifatSahaba
2026-11-30 | web-openiti-1 | abu-sulayman-al-khattabi -> 0388AbuSulaymanKhattabi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/maalim-al-sunan 0388AbuSulaymanKhattabi.MacalimSunan
2026-11-30 | web-openiti-1 | abu-ubayd-al-qasim-ibn-sallam -> 0224QasimIbnSallam (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-amthal-al-saira 0224QasimIbnSallam.Amthal
2026-11-30 | web-openiti-1 | abu-yala-al-farra -> 0458AbuYaclaIbnFarra (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-ahkam-al-sultaniyya-abu-yala 0458AbuYaclaIbnFarra.AhkamSultaniyya
2026-11-30 | web-openiti-1 | ahmad-al-hashimi -> 1362AhmadHashimi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/jawahir-al-balagha 1362AhmadHashimi.JawahirBalagha; work/mizan-al-dhahab 1362AhmadHashimi.MizanDhahab
2026-11-30 | web-openiti-1 | al-ashari -> 0324Ashcari (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-ibana-ashari 0324Ashcari.Ibana; work/maqalat-islamiyyin 0324Ashcari.MaqalatIslamiyyin
2026-11-30 | web-openiti-2 | al-baghdadi-abd-al-qahir-ibn-tahir -> 0429IbnTahirBaghdadi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-farq-bayna-al-firaq 0429IbnTahirBaghdadi.FarqBaynaFiraq
2026-11-30 | web-openiti-2 | al-baladhuri -> 0279Baladhuri (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/ansab-al-ashraf 0279Baladhuri.AnsabAshraf; work/futuh-buldan 0279Baladhuri.FutuhBuldan
2026-11-30 | web-openiti-2 | al-baqillani -> 0403AbuBakrBaqillani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/ijaz-al-quran-baqillani 0403AbuBakrBaqillani.IcjazQuran; work/al-insaf-baqillani 0403AbuBakrBaqillani.Insaf
2026-11-30 | web-openiti-2 | al-battani -> 0317IbnJabirBattani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-zij-al-sabi 0317IbnJabirBattani.Zij
2026-11-30 | web-openiti-2 | al-baydawi-abd-allah-ibn-umar -> 0685NasirDinBaydawi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/anwar-al-tanzil 0685NasirDinBaydawi.AnwarTanzil
2026-11-30 | web-openiti-2 | al-bazzar-abu-bakr-ahmad-ibn-amr -> 0292AbuBakrBazzar (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/musnad-al-bazzar 0292AbuBakrBazzar.BahrZakhkhar
2026-11-30 | web-openiti-2 | al-bukhari -> 0256Bukhari (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-tarikh-al-kabir 0256Bukhari.TarikhKabir
2026-11-30 | web-openiti-2 | al-dhahabi -> 0748Dhahabi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/mizan-al-itidal 0748Dhahabi.MizanIctidal; work/siyar-alam-nubala 0748Dhahabi.SiyarAclamNubala; work/tarikh-islam-dhahabi 0748Dhahabi.TarikhIslam
2026-11-30 | web-openiti-2 | al-ghazali-abu-hamid -> 0505Ghazali (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-iqtisad-fil-itiqad 0505Ghazali.Iqtisad
2026-11-30 | web-openiti-2 | al-hakim-al-nisaburi -> 0405HakimNaysaburi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-mustadrak-ala-al-sahihayn 0405HakimNaysaburi.Mustadrak
2026-11-30 | web-openiti-3 | al-hamdani -> 0334IbnHaikHamdani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-iklil-hamdani 0334IbnHaikHamdani.Iklil; work/sifat-jazirat-al-arab 0334IbnHaikHamdani.SifatJaziratCarab
2026-11-30 | web-openiti-3 | al-idrisi-muhammad-ibn-abd-allah -> 0560SharifIdrisi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/nuzhat-al-mushtaq 0560SharifIdrisi.NuzhatMushtaq
2026-11-30 | web-openiti-3 | al-jassas -> 0370IbnCaliJassas (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/ahkam-al-quran-jassas 0370IbnCaliJassas.AhkamQuran
2026-11-30 | web-openiti-3 | al-kulayni -> 0329IbnYacqubKulayni (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-kafi 0329IbnYacqubKulayni.Kafi
2026-11-30 | web-openiti-3 | al-lalakai -> 0418HibatAllahLalikai (year + title match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-3 | al-maqrizi -> 0845Maqrizi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/imta-al-asma-maqrizi 0845Maqrizi.ImtacAsmac
2026-11-30 | web-openiti-3 | al-nawawi -> 0676Nawawi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/arbaun-nawawi 0676Nawawi.ArbacunaNawawiyya
2026-11-30 | web-openiti-3 | al-nuwayri -> 0733Nuwayri (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/nihayat-al-arab-fi-funun-al-adab 0733Nuwayri.NihayatArab
2026-11-30 | web-openiti-3 | al-safadi -> 0764Safadi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-wafi-bil-wafayat 0764Safadi.WafiBiWafayat
2026-11-30 | web-openiti-3 | al-sakhawi -> 0902Sakhawi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-daw-al-lami 0902Sakhawi.DawLamic; work/fath-al-mughith 0902Sakhawi.FathMughith; work/al-jawahir-wa-al-durar 0902Sakhawi.JawahirWaDurar
2026-11-30 | web-openiti-3 | al-sirafi -> 0368AbuSacidSirafi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/sharh-kitab-sibawayh-al-sirafi 0368AbuSacidSirafi.SharhKitabSibawayhi
2026-11-30 | web-openiti-4 | al-tabarani -> 0360Tabarani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-mujam-al-saghir 0360Tabarani.MucjamSaghir
2026-11-30 | web-openiti-4 | al-wahidi -> 0468IbnAhmadWahidiNaysaburi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-4 | al-zamakhshari -> 0538JarAllahZamakhshari (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/asas-al-balagha 0538JarAllahZamakhshari.AsasBalagha; work/al-mufassal-fi-sanat-al-irab 0538JarAllahZamakhshari.MufassalFiSuncatIcrab
2026-11-30 | web-openiti-4 | ali-al-qari -> 1014MullaCaliQari (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/jam-wasail-shamail 1014MullaCaliQari.JamcWasail; work/mirqat-al-mafatih 1014MullaCaliQari.MirqatMafatih
2026-11-30 | web-openiti-4 | badr-al-din-al-damamini -> 0827BadrDinDamaminiMakhzumi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-uyun-al-ghamiza 0827BadrDinDamaminiMakhzumi.CuyunGhamiza
2026-11-30 | web-openiti-4 | burhan-al-din-al-marghinani -> 0593BurhanDinFarghaniMarghinani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/bidayat-al-mubtadi 0593BurhanDinFarghaniMarghinani.Bidaya; work/al-hidayah-marghinani 0593BurhanDinFarghaniMarghinani.HidayaFiSharhBidaya
2026-11-30 | web-openiti-4 | ibn-abd-al-hakam -> 0257IbnCabdHakam (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/futuh-misr 0257IbnCabdHakam.FutuhMisr
2026-11-30 | web-openiti-4 | ibn-abidin -> 1252IbnCabidinDimashqi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/radd-al-muhtar 1252IbnCabidinDimashqi.RaddMukhtar
2026-11-30 | web-openiti-4 | ibn-al-athir-al-jazri -> 0606IbnAthirMajdDin (year + title match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-4 | ibn-al-athir-izz-al-din -> 0630IbnAthirCizzDin (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-kamil-fi-al-tarikh 0630IbnAthirCizzDin.Kamil
2026-11-30 | web-openiti-4 | ibn-al-mulaqqin -> 0804IbnMulaqqin (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-badr-al-munir 0804IbnMulaqqin.BadrMunir
2026-11-30 | web-openiti-5 | ibn-al-nafis -> 0687IbnNafis (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/sharh-tashrih-al-qanun 0687IbnNafis.SharhTashrihQanun
2026-11-30 | web-openiti-5 | ibn-al-salah -> 0643IbnSalahShahrazuri (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/adab-al-mufti-wal-mustafti 0643IbnSalahShahrazuri.AdabMuftiWaMustafti; work/siyanat-sahih-muslim 0643IbnSalahShahrazuri.SiyanatSahihMuslim; work/tabaqat-al-fuqaha-al-shafiiyya 0643IbnSalahShahrazuri.TabaqatFuqaha
2026-11-30 | web-openiti-5 | ibn-al-tiqtaqa -> 0709IbnTiqtaqa (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-fakhri-adab-sultaniyya 0709IbnTiqtaqa.FakhriFiAdab
2026-11-30 | web-openiti-5 | ibn-atiyah-al-andalusi -> 0541IbnCatiyyaAndalusi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/tafsir-ibn-atiyya 0541IbnCatiyyaAndalusi.MuharrarWajiz
2026-11-30 | web-openiti-5 | ibn-batta-al-ukbari-ubayd-allah -> 0387IbnBattaCukbari (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/ibana-al-kubra-ibn-batta 0387IbnBattaCukbari.IbanaKubra
2026-11-30 | web-openiti-5 | ibn-hajar-al-asqalani -> 0852IbnHajarCasqalani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-isaba-fi-tamyiz-al-sahaba 0852IbnHajarCasqalani.IsabaFiTamyiz; work/raf-al-isr-qudat-misr 0852IbnHajarCasqalani.RafcIsr
2026-11-30 | web-openiti-5 | ibn-hazm -> 0456IbnHazm (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-ihkam-fi-usul-al-ahkam 0456IbnHazm.IhkamFiUsulAhkam; work/tawq-al-hamama 0456IbnHazm.TawqHamama
2026-11-30 | web-openiti-5 | ibn-ishaq -> 0151IbnIshaq (year + title match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-5 | ibn-majah -> 0273IbnMaja (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/sunan-ibn-majah 0273IbnMaja.Sunan
2026-11-30 | web-openiti-5 | al-sakkaki -> 0626IbnMuhammadKhwarazmiSakkaki (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/miftah-al-ulum 0626IbnMuhammadKhwarazmiSakkaki.MiftahCulum
2026-11-30 | web-openiti-5 | ibn-aqil-baha-al-din -> 0769IbnCaqilBahaDinMisri (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/sharh-ibn-aqil 0769IbnCaqilBahaDinMisri.SharhCalaAlfiyya
2026-11-30 | web-openiti-6 | ibn-qayyim-al-jawziyya -> 0751IbnQayyimJawziyya (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/ilam-al-muwaqqiin 0751IbnQayyimJawziyya.AclamMuwaqqicin; work/badai-al-fawaid 0751IbnQayyimJawziyya.BadaicFawaid; work/madarij-al-salikin 0751IbnQayyimJawziyya.MadarijSalikin; work/tuhfat-al-mawdud 0751IbnQayyimJawziyya.TuhfatMawdud
2026-11-30 | web-openiti-6 | ibn-rajab -> 0795IbnRajabHanbali (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/fath-al-bari-ibn-rajab 0795IbnRajabHanbali.FathBariFiSharhSahihBukhari; work/jami-ulum-hikam 0795IbnRajabHanbali.JamicCulumWaHikam; work/lataif-al-maarif 0795IbnRajabHanbali.LataifMacarif
2026-11-30 | web-openiti-6 | ibn-sayyid-al-nas -> 0734IbnSayyidNas (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/uyun-al-athar 0734IbnSayyidNas.CuyunAthar
2026-11-30 | web-openiti-6 | ibn-tufayl -> 0581IbnTufayl (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/hayy-ibn-yaqzan 0581IbnTufayl.HayyIbnYaqzan
2026-11-30 | web-openiti-6 | ibn-usfur-al-ishbili -> 0669IbnCusfurHadramiIshbili (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-mumti-fi-al-tasrif 0669IbnCusfurHadramiIshbili.MumticKabirFiTasrif
2026-11-30 | web-openiti-6 | jamal-al-din-al-mizzi -> 0742Mizzi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/tahdhib-al-kamal 0742Mizzi.TahdhibKamal; work/tuhfat-al-ashraf 0742Mizzi.TuhfatAshraf
2026-11-30 | web-openiti-6 | khalifa-ibn-khayyat -> 0240IbnKhayyatCusfuri (year + title match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-6 | mahmud-al-alusi -> 1270ShihabDinAlusi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/ruh-al-maani 1270ShihabDinAlusi.RuhMacani
2026-11-30 | web-openiti-6 | muhammad-ibn-ismail-al-sanani -> 1182IbnIsmacilSancani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/subul-al-salam 1182IbnIsmacilSancani.SubulSalam
2026-11-30 | web-openiti-7 | muhammad-ibn-sad -> 0230IbnSacd (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-tabaqat-al-kubra-ibn-sad 0230IbnSacd.TabaqatKubra
2026-11-30 | web-openiti-7 | muhibb-al-din-al-tabari -> 0694MuhibbDinTabari (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-riyad-al-nadira 0694MuhibbDinTabari.RiyadNadira
2026-11-30 | web-openiti-7 | mujir-al-din-al-ulaymi -> 0927Culaymi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-uns-al-jalil 0927Culaymi.UnsJalil
2026-11-30 | web-openiti-7 | muslim-ibn-al-hajjaj -> 0261Muslim (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/sahih-muslim 0261Muslim.Sahih
2026-11-30 | web-openiti-7 | taj-al-din-al-subki -> 0771TajDinSubki (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/tabaqat-al-shafiiyya-al-kubra 0771TajDinSubki.TabaqatShaficiyyaKubra
2026-11-30 | web-openiti-7 | yaqut-al-hamawi -> 0626YaqutHamawi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/mujam-al-buldan 0626YaqutHamawi.MucjamBuldan
2026-11-30 | web-openiti-7 | ibn-al-hajib -> 0646IbnCumarIbnHajibKurdi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-kafiya-ibn-al-hajib 0646IbnCumarIbnHajibKurdi.KafiyaFiCilmNahw; work/al-shafiya-fi-ilm-al-tasrif 0646IbnCumarIbnHajibKurdi.ShafiyaFiCilmTasrif
2026-11-30 | web-openiti-7 | ibn-jinni -> 0392IbnJinniMawsili (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/kitab-al-arud-ibn-jinni 0392IbnJinniMawsili.Carud
2026-11-30 | web-openiti-7 | ibn-faris -> 0395IbnFarisQazwini (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-sahibi-fi-fiqh-al-lugha 0395IbnFarisQazwini.Sahibi
2026-11-30 | web-openiti-7 | abd-al-qahir-al-jurjani -> 0471CabdQahirJurjani (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/asrar-al-balagha 0471CabdQahirJurjani.AsrarBalagha; work/dalail-al-ijaz-al-jurjani 0471CabdQahirJurjani.DalailIcjaz
2026-11-30 | web-openiti-7 | rashid-al-din-hamadani -> 0718RashidDinTabib (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/jami-al-tawarikh 0718RashidDinTabib.JamicTawarikh; work/miftah-al-tafasir 0718RashidDinTabib.MiftahTafasir
2026-11-30 | web-openiti-9 | abu-hayyan-al-gharnati -> 0745AbuHayyanGharnati (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/irtishaf-al-darab 0745AbuHayyanGharnati.Irtishaf
2026-11-30 | web-openiti-9 | ahmad-amin -> 1373AhmadAmin (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/duha-al-islam 1373AhmadAmin.DuhaIslam; work/fajr-al-islam 1373AhmadAmin.FajrIslam
2026-11-30 | web-openiti-9 | al-allama-al-hilli -> 0726CallamaHilli (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/minhaj-al-karamah 0726CallamaHilli.MinhajKarama
2026-11-30 | web-openiti-9 | amr-ibn-kulthum -> 0001CamrIbnKulthum (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/muallaqat-amr-ibn-kulthum 0001CamrIbnKulthum.Mucallaqa
2026-11-30 | web-openiti-9 | ibn-abi-asim -> 0287IbnAbiCasim (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/kitab-al-sunna-ibn-abi-asim 0287IbnAbiCasim.Sunna
2026-11-30 | web-openiti-9 | ibn-al-haytham -> 0430IbnHaytham (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/kitab-al-manazir 0430IbnHaytham.Manazir
2026-11-30 | web-openiti-9 | muhammad-ibn-abd-al-hadi-al-sindi -> 1138IbnCabdHadiNurDinSindi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/hashiyat-sindi-nasai 1138IbnCabdHadiNurDinSindi.HashiyaCalaNasai
2026-11-30 | web-openiti-9 | sibawayh -> 0180Sibawayhi (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/kitab-sibawayh 0180Sibawayhi.KitabSibawayhi
2026-11-30 | web-openiti-9 | jalal-al-din-al-qazwini -> 0739JalalDinQazwini (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/al-idah-fi-ulum-al-balagha 0739JalalDinQazwini.IdahFiCulumBalagha
2026-11-30 | web-openiti-9 | rashid-rida -> 1354RashidRida (year + title match, OpenITI_metadata_2025-1-9.tsv); works: work/tafsir-al-manar 1354RashidRida.Manar
2026-11-30 | web-openiti-10 | abdullah-al-nadim -> 1314CabdAllahNadim (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | abu-al-fath-al-karajki -> 0449AbuFathKarajiki (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | abu-yala-al-mawsili -> 0307AbuYaclaMawsili (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | abul-fadl-bayhaqi -> 0470AbuFadlBayhaqi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | ahmed-lutfi-al-sayyid -> 1382AhmadLutfiSayyid (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | al-samhudi -> 0911Samhudi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | ala-al-dawla-al-simnani -> 0736CalaDawlaSimnani (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | awhadi -> 0738AwhadiMaraghi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | ibn-arafa -> 0803IbnCarafaWarghami (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | ishaq-ibn-rahwayh -> 0238IbnRahawayh (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | jalal-al-din-rumi -> 0672JalalDinRumi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | khaythama-ibn-sulayman-al-atrabulusi -> 0343IbnSulaymanAtrabulusi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | muhammad-hayat-al-sindi -> 1163MuhammadHayatSindi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | muhammad-ibn-sirin -> 0110IbnSirin (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | muhammad-mahdi-al-naraqi -> 1209MuhammadMahdiNaraqi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | najm-al-din-al-katibi -> 0675NajmDinKatibiQazwini (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | nur-al-din-al-sabuni -> 0580NurDinSabuni (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | qazi-said-qumi -> 1107QadiSacidQummi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-openiti-10 | siraj-al-din-al-urmawi -> 0682SirajDinUrmawi (strict rule: name + year match, OpenITI_metadata_2025-1-9.tsv); works: none
2026-11-30 | web-wikidata-dates-1 | abd-al-aziz-ibn-musa born 0685~ julian year <- Wikidata Q307133 P569 rev 2564390425 refs P248=Q2720582
2026-11-30 | web-wikidata-dates-1 | abd-al-haqq-ii-marinid born 1419 julian year <- Wikidata Q307564 P569 rev 2553831453 refs P248=Q46002746, P248=Q106060198
2026-11-30 | web-wikidata-dates-1 | abd-al-qadir-gadikzade died 1773 gregorian year <- Wikidata Q136192504 P570 rev 2462223877 refs P854=https://islamansiklopedisi.org.tr/gedikzade-abdulkadir
2026-11-30 | web-wikidata-dates-1 | abd-al-qadir-gadikzade born 1727 gregorian year <- Wikidata Q136192504 P569 rev 2462223877 refs P854=https://islamansiklopedisi.org.tr/gedikzade-abdulkadir
2026-11-30 | web-wikidata-dates-1 | abd-al-rahim-al-burai born 1368 julian year <- Wikidata Q12184381 P569 rev 2533513986 refs P854=https://yemen-press.net/article7263.html
2026-11-30 | web-wikidata-dates-1 | abd-al-rahman-abu-muhammad-al-alawi died 1414 (0817 AH, refine-date qualifier) julian year <- Wikidata Q141270542 P570 rev 2559516110 refs P854=https://tarajm.com/people/98994
2026-11-30 | web-wikidata-dates-1 | abd-al-rahman-al-adhrai died 1465-04 julian month <- Wikidata Q124662407 P570 rev 2569737160 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-1 | abd-al-rahman-ibn-mahdi born 0752 gregorian year <- Wikidata Q12222770 P569 rev 2557430978 refs P248=Q4115217, P854=http://dx.doi.org/10.1163/1875-9831_isla_SIM_0067
2026-11-30 | web-wikidata-dates-1 | abd-al-rahman-ibn-muhammad-ibn-fahd-al-sadhan died 2022-06-16 (1443-11-17 AH, derived) gregorian day <- Wikidata Q141441230 P570 rev 2559519447 refs P854=https://www.alriyadh.com/1956791
2026-11-30 | web-wikidata-dates-1 | abd-al-razzaq-al-sanani born 0744 (0126 AH, refine-date qualifier) julian year <- Wikidata Q8084038 P569 rev 2560188566 refs P248=Q188915, P854=http://uli.nli.org.il/F/?func=find-b&local_base=NLX10&find_code=UID&request=987007277426605171, P248=Q47757534, P248=Q18912790, P854=https://id.loc.gov/authorities/n88179879
2026-11-30 | web-wikidata-dates-1 | abd-al-salam-al-laqani born 1563 julian year <- Wikidata Q60565006 P569 rev 2573167346 refs P248=Q105488572
2026-11-30 | web-wikidata-dates-1 | abd-allah-ibn-al-mubarak born 0736 gregorian year <- Wikidata Q4666111 P569 rev 2554164752 refs P248=Q36578, P248=Q101207543
2026-11-30 | web-wikidata-dates-1 | abu-al-baqa-al-kafawi born 1619 gregorian year <- Wikidata Q28713555 P569 rev 2572976295 refs P854=https://islamansiklopedisi.org.tr/ebul-beka-el-kefevi, P248=Q54919
2026-11-30 | web-wikidata-dates-1 | abu-al-muzaffar-al-samani born 1035 julian year <- Wikidata Q12177831 P569 rev 2572143176 refs P248=Q36578
2026-11-30 | web-wikidata-dates-1 | abu-al-qasim-al-ansari born 1040~ julian year <- Wikidata Q28714637 P569 rev 2563533360 refs P248=Q109453654, P854=https://referenceworks.brillonline.com/entries/christian-muslim-relations-i/abu-l-qasim-al-ansari-COM_25893
2026-11-30 | web-wikidata-dates-1 | abu-ali-al-farisi born 0901 gregorian year <- Wikidata Q12178297 P569 rev 2538634350 refs P248=Q36578
2026-11-30 | web-wikidata-dates-1 | abu-bakr-al-khallal born 0848 gregorian year <- Wikidata Q12177861 P569 rev 2564958018 refs P248=Q36578
2026-11-30 | web-wikidata-dates-1 | abu-firas-al-hamdani died 0968 (0357 AH, refine-date qualifier) gregorian year <- Wikidata Q481409 P570 rev 2576184577 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-1 | abu-hafs-umar-al-alawi died 1304-07-17 (0703-12-13 AH, derived) julian day <- Wikidata Q141260613 P570 rev 2539591419 refs P248=Q139900531
2026-11-30 | web-wikidata-dates-1 | abu-hatim-muhammad-al-razi born 0811 gregorian year <- Wikidata Q4670207 P569 rev 2572621329 refs P248=Q60909659
2026-11-30 | web-wikidata-dates-1 | abu-inan-faris born 1329 julian year <- Wikidata Q336990 P569 rev 2474729437 refs P248=Q46002746, P248=Q106060198, P248=Q3294867, P248=Q36578
2026-11-30 | web-wikidata-dates-1 | abu-ishaq-al-qurtubi died 0863 (0249 AH, refine-date qualifier) julian year <- Wikidata Q130397392 P570 rev 2512944138 refs P248=Q122197128
2026-11-30 | web-wikidata-dates-1 | abu-jafar-al-khazin died 0971~ julian year <- Wikidata Q2991000 P570 rev 2566775874 refs P248=Q547473, P248=Q28970153
2026-11-30 | web-wikidata-dates-1 | abu-jafar-al-khazin born 0900~ julian year <- Wikidata Q2991000 P569 rev 2566775874 refs P248=Q547473
2026-11-30 | web-wikidata-dates-1 | abu-l-faraj-al-isfahani born 0897 (0284 AH, refine-date qualifier) julian year <- Wikidata Q335599 P569 rev 2564816564 refs P248=Q113504685, P248=Q4239850, P248=Q28960636, P248=Q26236389, P248=Q84635000
2026-11-30 | web-wikidata-dates-1 | abu-nasr-al-azdi died 0967-10-15 (0356-11-03 AH, derived) gregorian day <- Wikidata Q125099625 P570 rev 2466203363 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-1 | abu-nasr-al-azdi born 0917 (0305 AH, refine-date qualifier) gregorian year <- Wikidata Q125099625 P569 rev 2466203363 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-1 | abu-shuja-al-isfahani born 1042 gregorian year <- Wikidata Q3603851 P569 rev 2571735606 refs P248=Q54919
2026-11-30 | web-wikidata-dates-2 | abu-sulayman-al-sijistani born 0912~ julian year <- Wikidata Q3303997 P569 rev 2547290758 refs P248=Q113869358
2026-11-30 | web-wikidata-dates-2 | abu-talib-al-zaynabi died 1118-06-10 (0512-02-18 AH, derived) julian day <- Wikidata Q125098306 P570 rev 2442549657 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-2 | abu-talib-al-zaynabi born 1029 (0420 AH, refine-date qualifier) gregorian year <- Wikidata Q125098306 P569 rev 2442549657 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-2 | abu-yahya-ibn-abd-al-haqq born 1207 julian year <- Wikidata Q335461 P569 rev 2553831450 refs P248=Q106060198, P248=Q46002746
2026-11-30 | web-wikidata-dates-2 | abu-zakariya-al-hafsi born 1203 gregorian year <- Wikidata Q29480 P569 rev 2564841508 refs P248=Q36578
2026-11-30 | web-wikidata-dates-2 | afzal-khan-shirazi born 1570~ julian year <- Wikidata Q98399069 P569 rev 2530797984 refs P854=https://www.iranicaonline.org/articles/afzal-khan-title-of-molla-sokrallah-sirazi-mughal-court-official-ca
2026-11-30 | web-wikidata-dates-2 | aga-yusuf-pasha born 1652 gregorian year <- Wikidata Q3555450 P569 rev 2568044963 refs P248=Q58357743
2026-11-30 | web-wikidata-dates-2 | ahmad-ibn-hasan-al-nahwi died 1769 gregorian year <- Wikidata Q56707627 P570 rev 2544691963 refs P248=Q111309344
2026-11-30 | web-wikidata-dates-2 | ahmad-ibn-muhammad-al-zakari born 1836 gregorian year <- Wikidata Q130297829 P569 rev 2533161611 refs P854=https://shamela.ws/book/13846/1390#p1
2026-11-30 | web-wikidata-dates-2 | ahmad-ibn-qasim-al-buni born 1653 (1063 AH, refine-date qualifier) gregorian year <- Wikidata Q16119152 P569 rev 2574441391 refs P248=Q113504685, P854=https://islamansiklopedisi.org.tr/buni-ahmed-b-kasim
2026-11-30 | web-wikidata-dates-2 | ahmad-ibn-umar-ibn-surayj born 0863~ (0249 AH, refine-date qualifier) julian year <- Wikidata Q6535970 P569 rev 2572206453 refs P854=https://books.google.fr/books?id=jLFHch63Zq8C&pg=PA88
2026-11-30 | web-wikidata-dates-2 | ahmad-ii-uthmani born 1643-02-25 (1052-12-06 AH, derived) gregorian day <- Wikidata Q199660 P569 rev 2565439404 refs P248=Q3407324, P248=Q1789619
2026-11-30 | web-wikidata-dates-2 | ahmad-monshi-qomi died 1606 gregorian year <- Wikidata Q5954332 P570 rev 2573226186 refs P248=Q13219454
2026-11-30 | web-wikidata-dates-2 | ahmed-kashfi-efendi died 1747 gregorian year <- Wikidata Q136198256 P570 rev 2462223917 refs P854=https://islamansiklopedisi.org.tr/ahmed-kesfi-efendi
2026-11-30 | web-wikidata-dates-2 | ahmed-kashfi-efendi born 1683 gregorian year <- Wikidata Q136198256 P569 rev 2462223917 refs P854=https://islamansiklopedisi.org.tr/ahmed-kesfi-efendi
2026-11-30 | web-wikidata-dates-2 | ahmed-munir-baha-al-din died 1769-05 gregorian month <- Wikidata Q136332175 P570 rev 2490404978 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-2 | ahmed-pasha-egir died 1747 gregorian year <- Wikidata Q136332176 P570 rev 2530800944 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-2 | ahmed-wafqi-efendi died 1748 gregorian year <- Wikidata Q136332182 P570 rev 2490403540 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-2 | aisha-al-bauniyya born 1455 gregorian year <- Wikidata Q12222083 P569 rev 2533515577 refs P248=Q36578
2026-11-30 | web-wikidata-dates-2 | al-baghdadi-abd-al-qahir-ibn-tahir born 0961~ (0350 AH, refine-date qualifier) julian year <- Wikidata Q557366 P569 rev 2561149184 refs P248=Q1139550
2026-11-30 | web-wikidata-dates-2 | al-bandarmahwi died 1758 (1172 AH, refine-date qualifier) gregorian year <- Wikidata Q12184232 P570 rev 2533226259 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-2 | al-battani born 0858~ julian year <- Wikidata Q11079 P569 rev 2557808094 refs P854=https://books.google.cat/books?id=VUWno1sOwnUC&pg=PA78, P854=https://books.google.cat/books?id=N3l4Rngj4B0C&pg=PA38
2026-11-30 | web-wikidata-dates-2 | al-bundari died 1245 gregorian year <- Wikidata Q5949576 P570 rev 2567624634 refs P248=Q36578
2026-11-30 | web-wikidata-dates-2 | al-bundari born 1190 gregorian year <- Wikidata Q5949576 P569 rev 2567624634 refs P248=Q36578
2026-11-30 | web-wikidata-dates-2 | al-buqai-ibrahim died 1480 (0885 AH, refine-date qualifier) julian year <- Wikidata Q12198099 P570 rev 2567993127 refs P248=Q1798125, P248=Q113504685
2026-11-30 | web-wikidata-dates-2 | al-fazari born 0746 julian year <- Wikidata Q584679 P569 rev 2567767039 refs P248=Q36578
2026-11-30 | web-wikidata-dates-2 | al-hadi-yahya-al-rassi born 0859 gregorian year <- Wikidata Q2745413 P569 rev 2548793938 refs P248=Q3294867
2026-11-30 | web-wikidata-dates-2 | al-hasan-al-basri born 0642 gregorian year <- Wikidata Q293500 P569 rev 2567332291 refs P248=Q1165538, P248=Q1340194, P248=Q36578, P248=Q237227, P248=Q1139550
2026-11-30 | web-wikidata-dates-3 | al-hasan-ibn-husayn-al-tuluni born 1432 (0836 AH, refine-date qualifier) gregorian year <- Wikidata Q113723321 P569 rev 2556643794 refs P248=Q113504685, P854=https://islamansiklopedisi.org.tr/hasan-et-tuluni, P248=Q36578, P248=Q108895273
2026-11-30 | web-wikidata-dates-3 | al-hawshabi died 1922 (1340 AH, refine-date qualifier) gregorian year <- Wikidata Q125098819 P570 rev 2556028359 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-husayn-ibn-ali-al-maghribi born 0980 (0370 AH, refine-date qualifier) julian year <- Wikidata Q11903945 P569 rev 2521443044 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-jarmuzi died 1667-06-20 (1077-12-27 AH, derived) gregorian day <- Wikidata Q12185495 P570 rev 2544515607 refs P854=https://islamansiklopedisi.org.tr/
2026-11-30 | web-wikidata-dates-3 | al-jarmuzi born 1595 gregorian year <- Wikidata Q12185495 P569 rev 2544515607 refs P854=https://islamansiklopedisi.org.tr/
2026-11-30 | web-wikidata-dates-3 | al-juwayni-1246 died 1322 (0722 AH, refine-date qualifier) julian year <- Wikidata Q124821453 P570 rev 2556024934 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-juwayni-1246 born 1246 (0644 AH, refine-date qualifier) julian year <- Wikidata Q124821453 P569 rev 2556024934 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-manla-al-kurdi died 1667 (1077 AH, refine-date qualifier) gregorian year <- Wikidata Q130300560 P570 rev 2556650592 refs P854=https://shamela.ws/book/13846/1395#p1
2026-11-30 | web-wikidata-dates-3 | al-mudliji died 1356 (0757 AH, refine-date qualifier) gregorian year <- Wikidata Q12178760 P570 rev 2574009087 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-mudliji born 1292 (0691 AH, refine-date qualifier) gregorian year <- Wikidata Q12178760 P569 rev 2574009087 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-mutamid-ibn-abbad born 1040 julian year <- Wikidata Q299578 P569 rev 2559566731 refs P248=Q19938912, P248=Q24326922
2026-11-30 | web-wikidata-dates-3 | al-nayrizi born 0865~ julian year <- Wikidata Q2988556 P569 rev 2572648471 refs P248=Q547473, P248=Q3462918
2026-11-30 | web-wikidata-dates-3 | al-qaffal-al-marwazi born 0939 gregorian year <- Wikidata Q25453545 P569 rev 2533239907 refs P248=Q54919
2026-11-30 | web-wikidata-dates-3 | al-salt-ibn-malik died 0889 gregorian year <- Wikidata Q22930879 P570 rev 2568457481 refs P248=Q36578
2026-11-30 | web-wikidata-dates-3 | al-sari-al-raffa died 0976 (0366 AH, refine-date qualifier) gregorian year <- Wikidata Q12188361 P570 rev 2560159436 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-shammari died 1775 (1189 AH, refine-date qualifier) gregorian year <- Wikidata Q124832024 P570 rev 2556025009 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-silafi born 1085 gregorian year <- Wikidata Q12178070 P569 rev 2567825784 refs P248=Q19938912, P248=Q54919
2026-11-30 | web-wikidata-dates-3 | al-suhayli born 1114 gregorian year <- Wikidata Q4703267 P569 rev 2574334652 refs P248=Q101207543
2026-11-30 | web-wikidata-dates-3 | al-unqari died 1953-10-12 (1373-02-04 AH, derived) gregorian day <- Wikidata Q125098648 P570 rev 2556027673 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-unqari born 1873 (1290 AH, refine-date qualifier) gregorian year <- Wikidata Q125098648 P569 rev 2556027673 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | al-walwalji died 1145 (0540 AH, refine-date qualifier) gregorian year <- Wikidata Q31303103 P570 rev 2535515918 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | ala-al-din-al-samarqandi born 1095 gregorian year <- Wikidata Q31303123 P569 rev 2574279640 refs P248=Q3294867, P248=Q36578, P248=Q47757534
2026-11-30 | web-wikidata-dates-3 | ala-al-din-fanari died 1497 gregorian year <- Wikidata Q136148937 P570 rev 2462227456 refs P854=https://islamansiklopedisi.org.tr/fenari-alaeddin
2026-11-30 | web-wikidata-dates-3 | ali-ibn-al-mugrab-al-uyuni born 1176 gregorian year <- Wikidata Q4725311 P569 rev 2575800180 refs P248=Q101207543, P248=Q60909659
2026-11-30 | web-wikidata-dates-3 | ali-ibn-hammud-al-nasir born 0965 (0354 AH, refine-date qualifier) gregorian year <- Wikidata Q1273086 P569 rev 2532175368 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | ali-ibn-tirad-al-zaynabi born 1070 (0462 AH, refine-date qualifier) gregorian year <- Wikidata Q11905018 P569 rev 2562714629 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-3 | ali-ibn-yunus-al-munajjim born 0950~ julian year <- Wikidata Q459921 P569 rev 2568007095 refs P248=Q746368
2026-11-30 | web-wikidata-dates-3 | ali-munshi died 1733 gregorian year <- Wikidata Q136148953 P570 rev 2462227465 refs P854=https://islamansiklopedisi.org.tr/ali-munsi
2026-11-30 | web-wikidata-dates-3 | ali-riza-pasha born 1860 gregorian year <- Wikidata Q1388930 P569 rev 2562649731 refs P248=Q3294867
2026-11-30 | web-wikidata-dates-4 | ali-shirughani died 1714 gregorian year <- Wikidata Q136333729 P570 rev 2490393799 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-4 | aloys-musil born 1868-06-30 (1285-03-09 AH, derived) gregorian day <- Wikidata Q695730 P569 rev 2564162549 refs P248=Q130368343, P854=https://tritius.kmol.cz/authority/741515, P248=Q13550863, P248=Q101207543, P248=Q107456632, P248=Q237227, P248=Q115101618, P854=https://www.enkm.cz/alois-musil, P248=Q19938912, P248=Q125023568, P854=https://aleph.vkol.cz/F/?func=find-c&ccl_term=sys=000001114&local_base=svk04
2026-11-30 | web-wikidata-dates-4 | altunjuzade died 1524 gregorian year <- Wikidata Q136148959 P570 rev 2462227467 refs P854=https://islamansiklopedisi.org.tr/altuncuzade
2026-11-30 | web-wikidata-dates-4 | altunjuzade born 1451 gregorian year <- Wikidata Q136148959 P569 rev 2462227467 refs P854=https://islamansiklopedisi.org.tr/altuncuzade
2026-11-30 | web-wikidata-dates-4 | amalric-i born 1136 julian year <- Wikidata Q311808 P569 rev 2575723991 refs P248=Q746368, P248=Q136450325, P248=Q5375741
2026-11-30 | web-wikidata-dates-4 | amin-al-din-al-abhari born 1286 gregorian year <- Wikidata Q136333639 P569 rev 2490398954 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-4 | amjazada-koprulu-husayn-pasha born 1644 gregorian year <- Wikidata Q460204 P569 rev 2562650899 refs P248=Q36578
2026-11-30 | web-wikidata-dates-4 | amr-ibn-said-ibn-al-as born 0624 (0003 AH, refine-date qualifier) gregorian year <- Wikidata Q22688930 P569 rev 2522103679 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-4 | aqujili died 1669 (1080 AH, refine-date qualifier) gregorian year <- Wikidata Q124772464 P570 rev 2492321673 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-4 | ashrafzade-ahmed-diya-al-din died 1784 gregorian year <- Wikidata Q136169321 P570 rev 2528272345 refs P854=https://islamansiklopedisi.org.tr/esrefzade-ahmed-ziyaeddin
2026-11-30 | web-wikidata-dates-4 | ashrafzade-ahmed-diya-al-din born 1748 gregorian year <- Wikidata Q136169321 P569 rev 2528272345 refs P854=https://islamansiklopedisi.org.tr/esrefzade-ahmed-ziyaeddin
2026-11-30 | web-wikidata-dates-4 | aswad-darwish-ali died 1614 gregorian year <- Wikidata Q136148934 P570 rev 2462227445 refs P854=https://islamansiklopedisi.org.tr/dervis-ali-esved
2026-11-30 | web-wikidata-dates-4 | ayas-aga died 1487 gregorian year <- Wikidata Q136126013 P570 rev 2462227705 refs P854=https://islamansiklopedisi.org.tr/ayas-aga
2026-11-30 | web-wikidata-dates-4 | ayuplu-hasan-pasha died 1724-02 gregorian month <- Wikidata Q136108995 P570 rev 2462226655 refs P854=https://islamansiklopedisi.org.tr/hasan-pasa-eyuplu
2026-11-30 | web-wikidata-dates-4 | ayuplu-hasan-pasha born 1657 gregorian year <- Wikidata Q136108995 P569 rev 2462226655 refs P854=https://islamansiklopedisi.org.tr/hasan-pasa-eyuplu
2026-11-30 | web-wikidata-dates-4 | ayyubizade-mustafa died 1707-07-06 (1119-04-05 AH, derived) gregorian day <- Wikidata Q136359187 P570 rev 2490369980 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-4 | ayyubizade-mustafa born 1651 gregorian year <- Wikidata Q136359187 P569 rev 2490369980 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-4 | ayyubzade-mehmed died 1716-06-06 (1128-06-15 AH, derived) gregorian day <- Wikidata Q136359186 P570 rev 2490370459 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-4 | baba-naqqash died 1475 gregorian year <- Wikidata Q136128787 P570 rev 2462227750 refs P854=https://islamansiklopedisi.org.tr/baba-nakkas
2026-11-30 | web-wikidata-dates-4 | badre-alam-merathi born 1898 gregorian year <- Wikidata Q97224771 P569 rev 2574608314 refs P248=Q36578
2026-11-30 | web-wikidata-dates-4 | balim-sultan born 1457 gregorian year <- Wikidata Q4853232 P569 rev 2509944794 refs P854=https://islamansiklopedisi.org.tr/balim-sultan
2026-11-30 | web-wikidata-dates-4 | baltaji-mehmed-pasha born 1662 gregorian year <- Wikidata Q805549 P569 rev 2562649861 refs P248=Q18785969
2026-11-30 | web-wikidata-dates-4 | bandirmali-hamit-efendi died 1726 gregorian year <- Wikidata Q135512398 P570 rev 2462223330 refs P854=https://islamansiklopedisi.org.tr/bandirmali-hamid-efendi
2026-11-30 | web-wikidata-dates-4 | barghash-ibn-said-al-busaidi born 1837 gregorian year <- Wikidata Q703018 P569 rev 2571786176 refs P248=Q18785969
2026-11-30 | web-wikidata-dates-4 | bayazid-khalifa died 1516 gregorian year <- Wikidata Q136128805 P570 rev 2462227755 refs P854=https://islamansiklopedisi.org.tr/bayezid-halife
2026-11-30 | web-wikidata-dates-4 | bedri-mehmed-efendi died 1655-01 gregorian month <- Wikidata Q136099499 P570 rev 2462226312 refs P854=https://islamansiklopedisi.org.tr/bedri-mehmed-efendi
2026-11-30 | web-wikidata-dates-4 | bekayi died 1595-01-13 (1003-05-02 AH, derived) gregorian day <- Wikidata Q135679268 P570 rev 2571138667 refs P854=https://islamansiklopedisi.org.tr/bekayi
2026-11-30 | web-wikidata-dates-4 | bekayi born 1500 gregorian year <- Wikidata Q135679268 P569 rev 2571138667 refs P854=https://islamansiklopedisi.org.tr/bekayi
2026-11-30 | web-wikidata-dates-4 | bolevi-isa-efendi died 1715-09-21 (1127-09-22 AH, derived) gregorian day <- Wikidata Q135512302 P570 rev 2462223315 refs P854=https://islamansiklopedisi.org.tr/bolevi-isa-efendi
2026-11-30 | web-wikidata-dates-4 | bolevi-isa-efendi born 1637 gregorian year <- Wikidata Q135512302 P569 rev 2462223315 refs P854=https://islamansiklopedisi.org.tr/bolevi-isa-efendi
2026-11-30 | web-wikidata-dates-4 | bostan-celebi born 1498 gregorian year <- Wikidata Q136121748 P569 rev 2480610490 refs P854=https://islamansiklopedisi.org.tr/bostan-celebi
2026-11-30 | web-wikidata-dates-5 | bunyamin-ayashi died 1520 gregorian year <- Wikidata Q136333631 P570 rev 2490399771 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-5 | catalsakal-mustafa-efendi died 1709-09-12 (1121-07-07 AH, derived) gregorian day <- Wikidata Q136093642 P570 rev 2462226114 refs P854=https://islamansiklopedisi.org.tr/mustafa-efendi-catalsakal
2026-11-30 | web-wikidata-dates-5 | cavuszade-cemalettin born 1870-12-28 (1287-10-04 AH, derived) gregorian day <- Wikidata Q1262170 P569 rev 2521446332 refs P248=Q19938912, P854=https://islamansiklopedisi.org.tr/mehmed-cemaleddin-causevic
2026-11-30 | web-wikidata-dates-5 | chalak-ahmed-efendi died 1711 gregorian year <- Wikidata Q136126061 P570 rev 2462227719 refs P854=https://islamansiklopedisi.org.tr/ahmed-efendi-calak
2026-11-30 | web-wikidata-dates-5 | chalak-ahmed-efendi born 1641 gregorian year <- Wikidata Q136126061 P569 rev 2462227719 refs P854=https://islamansiklopedisi.org.tr/ahmed-efendi-calak
2026-11-30 | web-wikidata-dates-5 | comlekcizade-receb-celebi died 1692 gregorian year <- Wikidata Q136099448 P570 rev 2462226282 refs P854=https://islamansiklopedisi.org.tr/receb-celebi-comlekcizade
2026-11-30 | web-wikidata-dates-5 | corlulu-zarifi died 1604~ gregorian year <- Wikidata Q136099374 P570 rev 2462226183 refs P854=https://islamansiklopedisi.org.tr/zarifi-corlulu
2026-11-30 | web-wikidata-dates-5 | corlulu-zarifi born 1558 gregorian year <- Wikidata Q136099374 P569 rev 2462226183 refs P854=https://islamansiklopedisi.org.tr/zarifi-corlulu
2026-11-30 | web-wikidata-dates-5 | damadzade-ahmed-efendi born 1665 gregorian year <- Wikidata Q116615933 P569 rev 2462151890 refs P854=https://islamansiklopedisi.org.tr/damadzade-ahmed-efendi
2026-11-30 | web-wikidata-dates-5 | darwish-ahmed died 1715 gregorian year <- Wikidata Q136198263 P570 rev 2462223922 refs P854=https://islamansiklopedisi.org.tr/dervis-ahmed
2026-11-30 | web-wikidata-dates-5 | darwish-mehmed died 1566 gregorian year <- Wikidata Q136126184 P570 rev 2462227734 refs P854=https://islamansiklopedisi.org.tr/dervis-mehmed
2026-11-30 | web-wikidata-dates-5 | darwish-mehmed born 1520 gregorian year <- Wikidata Q136126184 P569 rev 2462227734 refs P854=https://islamansiklopedisi.org.tr/dervis-mehmed
2026-11-30 | web-wikidata-dates-5 | darwish-shams-al-din died 1513 gregorian year <- Wikidata Q136168765 P570 rev 2462228672 refs P854=https://islamansiklopedisi.org.tr/dervis-semseddin
2026-11-30 | web-wikidata-dates-5 | davud-i-qarsi died 1765-08 gregorian month <- Wikidata Q136109274 P570 rev 2462226721 refs P854=https://islamansiklopedisi.org.tr/davud-i-karsi
2026-11-30 | web-wikidata-dates-5 | durmushzade-ahmed-efendi born 1665 gregorian year <- Wikidata Q136126063 P569 rev 2462227717 refs P854=https://islamansiklopedisi.org.tr/ahmed-efendi-durmuszade
2026-11-30 | web-wikidata-dates-5 | dursun-bey died 1491~ gregorian year <- Wikidata Q136147667 P570 rev 2462227391 refs P854=https://islamansiklopedisi.org.tr/dursun-bey
2026-11-30 | web-wikidata-dates-5 | dursun-bey born 1426 gregorian year <- Wikidata Q136147667 P569 rev 2462227391 refs P854=https://islamansiklopedisi.org.tr/dursun-bey
2026-11-30 | web-wikidata-dates-5 | ebezade-mustafa-efendi died 1710 gregorian year <- Wikidata Q136099431 P570 rev 2462226247 refs P854=https://islamansiklopedisi.org.tr/mustafa-efendi-ebezade
2026-11-30 | web-wikidata-dates-5 | eginli-numan-efendi died 1755-01-18 (1168-04-04 AH, derived) gregorian day <- Wikidata Q136121739 P570 rev 2462227675 refs P854=https://islamansiklopedisi.org.tr/numan-efendi-eginli
2026-11-30 | web-wikidata-dates-5 | emin-hilmi-efendi born 1831 gregorian year <- Wikidata Q130316179 P569 rev 2536826647 refs P854=https://islamansiklopedisi.org.tr/emin-hilmi-efendi
2026-11-30 | web-wikidata-dates-5 | enis-mevlevi died 1746 gregorian year <- Wikidata Q136101528 P570 rev 2462226562 refs P854=https://islamansiklopedisi.org.tr/enis-mevlevi
2026-11-30 | web-wikidata-dates-5 | eshrefzade-izzeddin-efendi died 1740-11-03 (1153-08-13 AH, derived) gregorian day <- Wikidata Q135670307 P570 rev 2462224731 refs P854=https://islamansiklopedisi.org.tr/izzeddin-efendi-esrefzade
2026-11-30 | web-wikidata-dates-5 | eshrefzade-izzeddin-efendi born 1672 gregorian year <- Wikidata Q135670307 P569 rev 2462224731 refs P854=https://islamansiklopedisi.org.tr/izzeddin-efendi-esrefzade
2026-11-30 | web-wikidata-dates-5 | evliya-celebi died 1682 gregorian year <- Wikidata Q202308 P570 rev 2574633603 refs P248=Q36578, P248=Q29861311, P854=https://islamansiklopedisi.org.tr/evliya-celebi, P248=Q101552639, P248=Q101552642, P248=Q105192847, P248=Q746368, P248=Q18029622
2026-11-30 | web-wikidata-dates-5 | fakhr-al-mulk-ibn-khalaf born 0965 (0354 AH, refine-date qualifier) gregorian year <- Wikidata Q5431565 P569 rev 2533542600 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-5 | fakhr-i-jahan-khanum died 1858 gregorian year <- Wikidata Q5801372 P570 rev 2470237983 refs P854=https://digitalorientalist.com/2020/12/11/fingernail-art-three-dimensional-calligraphy-and-drawing-in-19th-century/
2026-11-30 | web-wikidata-dates-5 | fasih-ahmed-dede died 1669 gregorian year <- Wikidata Q136198274 P570 rev 2462223933 refs P854=https://islamansiklopedisi.org.tr/fasih-ahmed-dede
2026-11-30 | web-wikidata-dates-5 | ferdi died 1709-01-13 (1120-11-02 AH, derived) gregorian day <- Wikidata Q135679420 P570 rev 2554129293 refs P854=https://islamansiklopedisi.org.tr/ferdi
2026-11-30 | web-wikidata-dates-5 | feyzullah-efendi-sani died 1745-03-04 (1158-01-30 AH, derived) gregorian day <- Wikidata Q116615866 P570 rev 2462151877 refs P854=https://islamansiklopedisi.org.tr/mustafa-efendi-feyzullahefendizade
2026-11-30 | web-wikidata-dates-5 | feyzullah-efendi-sani born 1679 gregorian year <- Wikidata Q116615866 P569 rev 2462151877 refs P854=https://islamansiklopedisi.org.tr/mustafa-efendi-feyzullahefendizade
2026-11-30 | web-wikidata-dates-5 | firdevsi-i-rumi born 1453 gregorian year <- Wikidata Q1418706 P569 rev 2572975738 refs P248=Q36578
2026-12-01 | web-wikidata-dates-fix-1 | al-jarmuzi born/died and al-walwalji died reverted (Wikidata item is a namesake; QID lead for review); abu-jafar-al-khazin died 971~ marked debated beside the summary's c. 1010
2026-11-30 | web-wikidata-dates-6 | fitnat-hanim born 1725 gregorian year <- Wikidata Q5455458 P569 rev 2567788941 refs P248=Q22811588
2026-11-30 | web-wikidata-dates-6 | ghazzi-ahmed-efendi died 1738-01-27 (1150-10-06 AH, derived) gregorian day <- Wikidata Q136198265 P570 rev 2462223929 refs P854=https://islamansiklopedisi.org.tr/gazzi-ahmed-efendi
2026-11-30 | web-wikidata-dates-6 | ghazzi-ahmed-efendi born 1644 gregorian year <- Wikidata Q136198265 P569 rev 2462223929 refs P854=https://islamansiklopedisi.org.tr/gazzi-ahmed-efendi
2026-11-30 | web-wikidata-dates-6 | haci-ilbey died 1363 julian year <- Wikidata Q5637431 P570 rev 2490866631 refs P854=http://www.biolex.ios-regensburg.de/BioLexViewview.php?ID=922
2026-11-30 | web-wikidata-dates-6 | hadim-gurcu-mehmed-pasha born 1536 julian year <- Wikidata Q3820151 P569 rev 2562752165 refs P248=Q58357743
2026-11-30 | web-wikidata-dates-6 | hamad-ibn-thuwayni born 1857 gregorian year <- Wikidata Q561747 P569 rev 2554056411 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-6 | hamidizade-jalili born 1488 gregorian year <- Wikidata Q136099406 P569 rev 2462226218 refs P854=https://islamansiklopedisi.org.tr/celili-hamidizade
2026-11-30 | web-wikidata-dates-6 | hammuda-pasha-egir died 1782-05-31 (1196-06-18 AH, derived) gregorian day <- Wikidata Q136141315 P570 rev 2462227380 refs P854=https://islamansiklopedisi.org.tr/hammude-pasa
2026-11-30 | web-wikidata-dates-6 | hammuda-pasha-egir born 1759-12-09 (1173-04-18 AH, derived) gregorian day <- Wikidata Q136141315 P569 rev 2462227380 refs P854=https://islamansiklopedisi.org.tr/hammude-pasa
2026-11-30 | web-wikidata-dates-6 | hamza-ibn-turgut-aydini died 1571-07 gregorian month <- Wikidata Q136121531 P570 rev 2462227583 refs P854=https://islamansiklopedisi.org.tr/hamza-b-turgut-aydini
2026-11-30 | web-wikidata-dates-6 | hasan-i-sabbah born 1037 (0428 AH, refine-date qualifier) julian year <- Wikidata Q124745907 P569 rev 2553822131 refs P248=Q113504685, P248=Q1139550, P854=http://www.iranicaonline.org/articles/hasan-sabbah, P854=https://web.archive.org/web/20240516003231/https://www.aljazeera.net/encyclopedia/2024/3/16/%D8%AD%D8%B3%D9%86-%D8%A7%D9%84%D8%B5%D8%A8%D8%A7%D8%AD-%D8%B2%D8%B9%D9%8A%D9%85-%D8%B7%D8%A7%D8%A6%D9%81%D8%A9-%D8%A7%D9%84%D8%AD%D8%B4%D8%A7%D8%B4%D9%8A%D9%86
2026-11-30 | web-wikidata-dates-6 | hasanbeyzade-ahmed-pasha born 1575 gregorian year <- Wikidata Q136174895 P569 rev 2462228722 refs P854=https://islamansiklopedisi.org.tr/hasanbeyzade-ahmed-pasa
2026-11-30 | web-wikidata-dates-6 | hashimi-amir-osman-efendi born 1513 gregorian year <- Wikidata Q136108996 P569 rev 2462226659 refs P854=https://islamansiklopedisi.org.tr/hasimi-emir-osman-efendi
2026-11-30 | web-wikidata-dates-6 | hayali-yi-evvel died 1524 gregorian year <- Wikidata Q136099381 P570 rev 2509113597 refs P854=https://islamansiklopedisi.org.tr/hayali-i-evvel
2026-11-30 | web-wikidata-dates-6 | haydar-al-amuli born 1320 (0720 AH, refine-date qualifier) julian year <- Wikidata Q3128841 P569 rev 2572975538 refs P248=Q1139550
2026-11-30 | web-wikidata-dates-6 | henry-corbin born 1903-04-14 (1321-01-16 AH, derived) gregorian day <- Wikidata Q467015 P569 rev 2557919072 refs P248=Q19938912, P248=Q100324112, P248=Q746368, P248=Q504063, P248=Q101207543, P248=Q29861311
2026-11-30 | web-wikidata-dates-6 | hisham-ibn-al-kalbi born 0737 gregorian year <- Wikidata Q716228 P569 rev 2574805558 refs P248=Q101207543
2026-11-30 | web-wikidata-dates-6 | hisim-ali-celebi died 1584 gregorian year <- Wikidata Q136121816 P570 rev 2462227699 refs P854=https://islamansiklopedisi.org.tr/ali-celebi-hisim
2026-11-30 | web-wikidata-dates-6 | hisim-ali-celebi born 1527 gregorian year <- Wikidata Q136121816 P569 rev 2462227699 refs P854=https://islamansiklopedisi.org.tr/ali-celebi-hisim
2026-11-30 | web-wikidata-dates-6 | hocazade-mehmed-enveri died 1695 gregorian year <- Wikidata Q136093634 P570 rev 2462225142 refs P854=https://islamansiklopedisi.org.tr/mehmed-enveri-hocazade
2026-11-30 | web-wikidata-dates-6 | hunnad-ibn-al-sari born 0769 (0152 AH, refine-date qualifier) gregorian year <- Wikidata Q12250101 P569 rev 2565187299 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-6 | husam-al-din-bursawi died 1632 gregorian year <- Wikidata Q136355229 P570 rev 2490377019 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-6 | husamzade-mustafa-efendi died 1488 gregorian year <- Wikidata Q135468734 P570 rev 2462229904 refs P854=https://islamansiklopedisi.org.tr/husamzade-mustafa-efendi
2026-11-30 | web-wikidata-dates-6 | ibn-abd-al-razzaq-efendi died 1726 (1138 AH, refine-date qualifier) gregorian year <- Wikidata Q124747799 P570 rev 2462190759 refs P854=https://islamansiklopedisi.org.tr/ibn-abdurrezzak, P248=Q113504685
2026-11-30 | web-wikidata-dates-6 | ibn-abi-al-isba born 1198 julian year <- Wikidata Q27665721 P569 rev 2533235039 refs P854=https://al-maktaba.org/author/808
2026-11-30 | web-wikidata-dates-6 | ibn-al-banna born 1256-12-29 (0654-12-10 AH, derived) julian day <- Wikidata Q293608 P569 rev 2567946405 refs P248=Q547473
2026-11-30 | web-wikidata-dates-6 | ibn-al-haj-al-billifiqi born 1281 julian year <- Wikidata Q108758330 P569 rev 2533319282 refs P248=Q36578
2026-11-30 | web-wikidata-dates-6 | ibn-al-mudhhib died 1052 (0444 AH, refine-date qualifier) gregorian year <- Wikidata Q124745923 P570 rev 2441027159 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-7 | ibn-al-mutaqqina died 1181 gregorian year <- Wikidata Q16126369 P570 rev 2566473683 refs P248=Q54919, P248=Q101207543
2026-11-30 | web-wikidata-dates-7 | ibn-al-mutaqqina born 1104 gregorian year <- Wikidata Q16126369 P569 rev 2566473683 refs P248=Q54919, P248=Q101207543
2026-11-30 | web-wikidata-dates-7 | ibn-al-sarraj born 0875 julian year <- Wikidata Q26849011 P569 rev 2535304335 refs P248=Q113869358
2026-11-30 | web-wikidata-dates-7 | ibn-al-tilmidh born 1073~ (0465 AH, refine-date qualifier) gregorian year <- Wikidata Q2843364 P569 rev 2573006543 refs P248=Q13550863, P248=Q113504685
2026-11-30 | web-wikidata-dates-7 | ibn-amir-al-shami born 0630 (0008 AH, refine-date qualifier) gregorian year <- Wikidata Q5671436 P569 rev 2562406177 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-7 | ibn-bajja born 1095~ julian year <- Wikidata Q11362 P569 rev 2575292045 refs P248=Q36578
2026-11-30 | web-wikidata-dates-7 | ibn-bassam born 1058 gregorian year <- Wikidata Q1400251 P569 rev 2554051948 refs P248=Q36578
2026-11-30 | web-wikidata-dates-7 | ibn-dawud-al-hilli died 1340 gregorian year <- Wikidata Q28100701 P570 rev 2517554871 refs P248=Q54919
2026-11-30 | web-wikidata-dates-7 | ibn-dawud-al-hilli born 1249 gregorian year <- Wikidata Q28100701 P569 rev 2517554871 refs P248=Q54919
2026-11-30 | web-wikidata-dates-7 | ibn-faraj-historian died 1602 (1010 AH, refine-date qualifier) gregorian year <- Wikidata Q129394030 P570 rev 2533518608 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-7 | ibn-furak born 0941~ julian year <- Wikidata Q12177901 P569 rev 2569997588 refs P248=Q23833686
2026-11-30 | web-wikidata-dates-7 | ibn-hibban born 0883 gregorian year <- Wikidata Q4794354 P569 rev 2572734123 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-7 | ibn-ishaq born 0704 gregorian year <- Wikidata Q334847 P569 rev 2569958007 refs P248=Q13550863, P248=Q19938912
2026-11-30 | web-wikidata-dates-7 | ibn-jan died 1672 (1083 AH, refine-date qualifier) gregorian year <- Wikidata Q124832067 P570 rev 2462188817 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-7 | ibn-kamal-pasha born 1469-05-15 (0873-11-03 AH, derived) julian day <- Wikidata Q449254 P569 rev 2567270292 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-7 | ibn-kannan born 1663 gregorian year <- Wikidata Q29360046 P569 rev 2533308841 refs P854=https://islamansiklopedisi.org.tr/ibn-kennan
2026-11-30 | web-wikidata-dates-7 | ibn-khallad-al-basri died 0933~ julian year <- Wikidata Q111630441 P570 rev 2462202869 refs P854=https://www.google.fr/books/edition/Histoire_de_la_philosophie_en_Islam/I0ANAAAAIAAJ?hl=fr&gbpv=1&dq=badawi+histoire+de+la+philosophie+en+islam&printsec=frontcover
2026-11-30 | web-wikidata-dates-7 | ibn-majah born 0824 (0209 AH, refine-date qualifier) julian year <- Wikidata Q381469 P569 rev 2571580152 refs P248=Q80217221, P248=Q101207543, P248=Q36578
2026-11-30 | web-wikidata-dates-7 | ibn-malik-al-jayyani born 1204 (0600 AH, refine-date qualifier) julian year <- Wikidata Q716704 P569 rev 2565604137 refs P248=Q101207543, P248=Q36578
2026-11-30 | web-wikidata-dates-7 | ibn-nujaym born 1520 (0926 AH, refine-date qualifier) gregorian year <- Wikidata Q25539411 P569 rev 2573105524 refs P248=Q36578
2026-11-30 | web-wikidata-dates-7 | ibn-qani-al-baghwi died 0929 (0317 AH, refine-date qualifier) julian year <- Wikidata Q12177806 P570 rev 2565196225 refs P248=Q12194101
2026-11-30 | web-wikidata-dates-7 | ibn-qani-al-baghwi born 0829 (0214 AH, refine-date qualifier) julian year <- Wikidata Q12177806 P569 rev 2565196225 refs P248=Q12194101
2026-11-30 | web-wikidata-dates-7 | ibn-rushd-al-jadd born 1058-12 julian month <- Wikidata Q3147456 P569 rev 2490510017 refs P248=Q3294867, P248=Q36578
2026-11-30 | web-wikidata-dates-7 | ibn-sabin born 1217 gregorian year <- Wikidata Q2719051 P569 rev 2571537350 refs P248=Q101207543, P248=Q96071920, P854=http://www.pdcnet.org/collection/show?id=islamicphil_2012_0008_0094_0109&file_type=pdf
2026-11-30 | web-wikidata-dates-7 | ibn-samun born 0912 (0300 AH, refine-date qualifier) gregorian year <- Wikidata Q97224321 P569 rev 2574608605 refs P248=Q36578, P248=Q113504685
2026-11-30 | web-wikidata-dates-7 | ibn-wakil-al-aqlishi died 1154-11-11 (0549-09-03 AH, derived) julian day <- Wikidata Q55997606 P570 rev 2533163242 refs P248=Q60909659
2026-11-30 | web-wikidata-dates-8 | ibrahim-al-harbi born 0814 (0198 AH, refine-date qualifier) julian year <- Wikidata Q6532342 P569 rev 2539565897 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-8 | ibrahim-al-jazri died 1309 (0709 AH, refine-date qualifier) julian year <- Wikidata Q12181565 P570 rev 2512613771 refs P248=Q122197128
2026-11-30 | web-wikidata-dates-8 | ibrahim-bej died 1571-06-09 (0979-01-05 AH, derived) gregorian day <- Wikidata Q11710904 P570 rev 2574220432 refs P854=https://www.ipsb.nina.gov.pl/a/biografia/joachim-strasz-hodrowaz-ur-pocz-xvi-w-zm-1571-dragoman-osmanski
2026-11-30 | web-wikidata-dates-8 | ibrahim-bey born 1735 gregorian year <- Wikidata Q2637668 P569 rev 2554168904 refs P248=Q46002746
2026-11-30 | web-wikidata-dates-8 | ibrahim-efendi-poet died 1655-03-01 (1065-04-22 AH, derived) gregorian day <- Wikidata Q6073533 P570 rev 2490417233 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-8 | ibrahim-efendi-poet born 1591 gregorian year <- Wikidata Q6073533 P569 rev 2490417233 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-8 | ibrahim-i-uthmani born 1615-11-05 (1024-10-13 AH, derived) gregorian day <- Wikidata Q168776 P569 rev 2565405839 refs P248=Q237227
2026-11-30 | web-wikidata-dates-8 | ibrahim-ibn-al-ashtar born 0642 (0021 AH, refine-date qualifier) julian year <- Wikidata Q11926382 P569 rev 2438940085 refs P854=https://web.archive.org/web/20181013174625/http://mzarat.net/%D8%A7%D8%A8%D8%B1%D8%A7%D9%87%D9%8A%D9%85-%D8%A8%D9%86-%D9%85%D8%A7%D9%84%D9%83-%D8%A7%D9%84%D8%A7%D8%B4%D8%AA%D8%B1_1250.htm
2026-11-30 | web-wikidata-dates-8 | ibrahim-ibn-ayyash-al-basri died 0996 julian year <- Wikidata Q111659732 P570 rev 2542229362 refs P854=https://books.google.fr/books?id=UCoEAzqezJgC&pg=PA45&lpg=PA45&dq=al-zubair+ibn+abd+al-wahid+al-Asadabadi&source=bl&ots=fyZhRRKjk5&sig=ACfU3U3Pvj-8iz6VKew11gSooekMVqCJ6w&hl=fr&sa=X&ved=2ahUKEwjKi6m_yaD3AhUJyoUKHZYZB2QQ6AF6BAgiEAM#v=onepage&q=al-zubair%20ibn%20abd%20al-wahid%20al-Asadabadi&f=false
2026-11-30 | web-wikidata-dates-8 | ibrahim-ibn-hamdan-al-taghlibi died 0921 julian year <- Wikidata Q28713373 P570 rev 2455588242 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-8 | imam-darvish-ali died 1715 gregorian year <- Wikidata Q135451564 P570 rev 2462221332 refs P854=https://islamansiklopedisi.org.tr/dervis-ali-imam
2026-11-30 | web-wikidata-dates-8 | imam-mehmed-efendi died 1728-09 gregorian month <- Wikidata Q116615927 P570 rev 2462151885 refs P854=https://islamansiklopedisi.org.tr/mehmed-efendi-imam-i-sultani
2026-11-30 | web-wikidata-dates-8 | ismail-belig died 1729-04-22 (1141-09-23 AH, derived) gregorian day <- Wikidata Q135512282 P570 rev 2462222750 refs P854=https://islamansiklopedisi.org.tr/belig-ismail
2026-11-30 | web-wikidata-dates-8 | ismail-belig born 1668-06-10 (1078-12-29 AH, derived) gregorian day <- Wikidata Q135512282 P569 rev 2462222750 refs P854=https://islamansiklopedisi.org.tr/belig-ismail
2026-11-30 | web-wikidata-dates-8 | ismail-i-safavi died 1524-05-23 (0930-07-09 AH, derived) gregorian day <- Wikidata Q214559 P570 rev 2567618018 refs P248=Q5375741, P248=Q3407324, P248=Q2664168
2026-11-30 | web-wikidata-dates-8 | ismail-i-safavi born 1487-07-17 (0892-07-16 AH, derived) gregorian day <- Wikidata Q214559 P569 rev 2567618018 refs P248=Q5375741, P248=Q3407324, P248=Q2664168, P248=Q1789619
2026-11-30 | web-wikidata-dates-8 | ismail-ibn-ibrahim-ibn-abd-al-samad died 1404-02-05 (0806-07-23 AH, derived) julian day <- Wikidata Q141270709 P570 rev 2559516120 refs P248=Q125914513
2026-11-30 | web-wikidata-dates-8 | ismail-zuhdu died 1731 gregorian year <- Wikidata Q135512267 P570 rev 2527287927 refs P854=https://islamansiklopedisi.org.tr/ismail-zuhdu-eski
2026-11-30 | web-wikidata-dates-8 | ismet-mehmed-efendi died 1747 gregorian year <- Wikidata Q135670215 P570 rev 2527288993 refs P854=https://islamansiklopedisi.org.tr/ismet-mehmed-efendi
2026-11-30 | web-wikidata-dates-8 | ispirizade-ahmed-efendi died 1730-10-13 (1143-03-30 AH, derived) gregorian day <- Wikidata Q135512279 P570 rev 2462222745 refs P854=https://islamansiklopedisi.org.tr/ispirizade-ahmed-efendi
2026-11-30 | web-wikidata-dates-8 | ivaz-efendi born 1498 gregorian year <- Wikidata Q135670279 P569 rev 2462224727 refs P854=https://islamansiklopedisi.org.tr/ivaz-efendi
2026-11-30 | web-wikidata-dates-8 | izz-al-din-aybak born 1205 julian year <- Wikidata Q327441 P569 rev 2561337790 refs P854=https://historica.fandom.com/wiki/Aybak
2026-11-30 | web-wikidata-dates-8 | izzet-ali-pasha died 1734 gregorian year <- Wikidata Q136099557 P570 rev 2462226332 refs P854=https://islamansiklopedisi.org.tr/izzet-ali-pasa
2026-11-30 | web-wikidata-dates-8 | izzet-ali-pasha born 1692 gregorian year <- Wikidata Q136099557 P569 rev 2462226332 refs P854=https://islamansiklopedisi.org.tr/izzet-ali-pasa
2026-11-30 | web-wikidata-dates-8 | izzeti-mehmed-efendi died 1681-10-26 (1092-10-13 AH, derived) gregorian day <- Wikidata Q136099558 P570 rev 2462226328 refs P854=https://islamansiklopedisi.org.tr/izzeti-mehmed-efendi
2026-11-30 | web-wikidata-dates-8 | izzeti-mehmed-efendi born 1629 gregorian year <- Wikidata Q136099558 P569 rev 2462226328 refs P854=https://islamansiklopedisi.org.tr/izzeti-mehmed-efendi
2026-11-30 | web-wikidata-dates-8 | jafer-bey-admiral died 1520 gregorian year <- Wikidata Q136108982 P570 rev 2462226636 refs P854=https://islamansiklopedisi.org.tr/cafer-bey
2026-11-30 | web-wikidata-dates-8 | jalalzade-muhyiddin-amasi died 1581 gregorian year <- Wikidata Q136093815 P570 rev 2462226126 refs P854=https://islamansiklopedisi.org.tr/celalzade-muhyiddin-amasi
2026-11-30 | web-wikidata-dates-8 | jamal-al-din-al-masri born 1160 julian year <- Wikidata Q22933910 P569 rev 2554050787 refs P248=Q122197128
2026-11-30 | web-wikidata-dates-8 | jamal-al-din-ushshaqi died 1751 gregorian year <- Wikidata Q136355475 P570 rev 2501483682 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-9 | jamal-halwati died 1494 gregorian year <- Wikidata Q6052983 P570 rev 2522108883 refs P854=https://islamansiklopedisi.org.tr/cemal-i-halveti
2026-11-30 | web-wikidata-dates-9 | jamali-poet died 1481 gregorian year <- Wikidata Q136101779 P570 rev 2469258444 refs P854=https://islamansiklopedisi.org.tr/cemali
2026-11-30 | web-wikidata-dates-9 | jamali-poet born 1412 gregorian year <- Wikidata Q136101779 P569 rev 2469258444 refs P854=https://islamansiklopedisi.org.tr/cemali
2026-11-30 | web-wikidata-dates-9 | jildeki died 1561 gregorian year <- Wikidata Q136109228 P570 rev 2462226687 refs P854=https://islamansiklopedisi.org.tr/cildeki
2026-11-30 | web-wikidata-dates-9 | jizyadarzade-ahmed-baha-al-din died 1794-04-02 (1208-09-01 AH, derived) gregorian day <- Wikidata Q136198299 P570 rev 2462223944 refs P854=https://islamansiklopedisi.org.tr/cizyedarzade-ahmed-bahaeddin
2026-11-30 | web-wikidata-dates-9 | jizyadarzade-ahmed-baha-al-din born 1741 gregorian year <- Wikidata Q136198299 P569 rev 2462223944 refs P854=https://islamansiklopedisi.org.tr/cizyedarzade-ahmed-bahaeddin
2026-11-30 | web-wikidata-dates-9 | judar-pasha born 1562 julian year <- Wikidata Q2474917 P569 rev 2550477643 refs P248=Q100743334, P854=https://www.dipalme.org/Servicios/IEA/edba.nsf/xlecturabiografias.xsp?ref=542
2026-11-30 | web-wikidata-dates-9 | junaid-qadri died 1581 julian year <- Wikidata Q134155682 P570 rev 2512561784 refs P854=https://archive.org/details/SocioCulturalHistoryOfSubahOfAllahabadUnderTheMughals/page/n201/mode/1up?q=Junaid
2026-11-30 | web-wikidata-dates-9 | kaab-ibn-malik born 0600 gregorian year <- Wikidata Q12234969 P569 rev 2533360851 refs P248=Q36578
2026-11-30 | web-wikidata-dates-9 | kamal-ahmed-dede born 1527 gregorian year <- Wikidata Q136198302 P569 rev 2462223950 refs P854=https://islamansiklopedisi.org.tr/kemal-ahmed-dede
2026-11-30 | web-wikidata-dates-9 | kamal-al-din-al-ghazzi died 1799 gregorian year <- Wikidata Q105356914 P570 rev 2523064654 refs P248=Q47757534
2026-11-30 | web-wikidata-dates-9 | karaoglan-mustafa-efendi died 1717 gregorian year <- Wikidata Q136093623 P570 rev 2462225136 refs P854=https://islamansiklopedisi.org.tr/mustafa-efendi-karaoglan
2026-11-30 | web-wikidata-dates-9 | katibzade-mehmed-refi born 1680 gregorian year <- Wikidata Q135264083 P569 rev 2462222402 refs P854=https://islamansiklopedisi.org.tr/katibzade-mehmed-refi
2026-11-30 | web-wikidata-dates-9 | kayserili-mehmed-aga died 1742 gregorian year <- Wikidata Q128756684 P570 rev 2462197576 refs P854=https://islamansiklopedisi.org.tr/mehmed-aga-kayserili
2026-11-30 | web-wikidata-dates-9 | kaysunizade-hekimbashi born 1497 gregorian year <- Wikidata Q134975376 P569 rev 2462219744 refs P854=https://islamansiklopedisi.org.tr/kaysunizade
2026-11-30 | web-wikidata-dates-9 | kazabadi died 1750-04-03 (1163-04-25 AH, derived) gregorian day <- Wikidata Q135468712 P570 rev 2462229900 refs P854=https://islamansiklopedisi.org.tr/kazabadi
2026-11-30 | web-wikidata-dates-9 | khalifezade-tahir-efendi died 1774 gregorian year <- Wikidata Q136099413 P570 rev 2462226231 refs P854=https://islamansiklopedisi.org.tr/tahir-efendi-halifezade
2026-11-30 | web-wikidata-dates-9 | khalili-poet born 1407 julian year <- Wikidata Q19918101 P569 rev 2571288926 refs P248=Q36578
2026-11-30 | web-wikidata-dates-9 | khatib-i-ayasofya died 1575 gregorian year <- Wikidata Q135468752 P570 rev 2462229909 refs P854=https://islamansiklopedisi.org.tr/hatib-i-ayasofya
2026-11-30 | web-wikidata-dates-9 | khatib-uthmani died 1378 gregorian year <- Wikidata Q136121623 P570 rev 2462227603 refs P854=https://islamansiklopedisi.org.tr/osmani-hatib
2026-11-30 | web-wikidata-dates-9 | khatib-uthmani born 1317 gregorian year <- Wikidata Q136121623 P569 rev 2462227603 refs P854=https://islamansiklopedisi.org.tr/osmani-hatib
2026-11-30 | web-wikidata-dates-9 | khatiboghlu died 1435~ gregorian year <- Wikidata Q136198314 P570 rev 2462223962 refs P854=https://islamansiklopedisi.org.tr/hatiboglu
2026-11-30 | web-wikidata-dates-9 | khatiboghlu born 1375 gregorian year <- Wikidata Q136198314 P569 rev 2462223962 refs P854=https://islamansiklopedisi.org.tr/hatiboglu
2026-11-30 | web-wikidata-dates-9 | khatibzade-muhyiddin-mehmed died 1534-05-15 (0940-10-21 AH, derived) gregorian day <- Wikidata Q135468892 P570 rev 2462229929 refs P854=https://islamansiklopedisi.org.tr/muhyiddin-mehmed-hatibzade
2026-11-30 | web-wikidata-dates-9 | khayali-gulshani born 1485 gregorian year <- Wikidata Q136359146 P569 rev 2490373373 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-9 | kirmasti died 1514 gregorian year <- Wikidata Q135468724 P570 rev 2572237092 refs P854=https://islamansiklopedisi.org.tr/kirmasti
2026-11-30 | web-wikidata-dates-9 | koca-yusuf-pasha born 1730 gregorian year <- Wikidata Q6424690 P569 rev 2562752086 refs P248=Q58357743
2026-11-30 | web-wikidata-dates-9 | kogacizade-mehmed-efendi died 1617 gregorian year <- Wikidata Q136099418 P570 rev 2462226235 refs P854=https://islamansiklopedisi.org.tr/mehmed-efendi-kogacizade
2026-11-30 | web-wikidata-dates-9 | kurd-efendi born 1525 gregorian year <- Wikidata Q136354144 P569 rev 2490379509 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-10 | kurshunjuzade-ahmed-efendi born 1622 gregorian year <- Wikidata Q136126039 P569 rev 2527287755 refs P854=https://islamansiklopedisi.org.tr/ahmed-efendi-kursuncuzade
2026-11-30 | web-wikidata-dates-10 | laali-ahmed-celebi died 1563 gregorian year <- Wikidata Q136198304 P570 rev 2462223957 refs P854=https://islamansiklopedisi.org.tr/leali-ahmed-celebi
2026-11-30 | web-wikidata-dates-10 | lalezari died 1789-12-20 (1204-04-02 AH, derived) gregorian day <- Wikidata Q135468853 P570 rev 2462229917 refs P854=https://islamansiklopedisi.org.tr/lalezari
2026-11-30 | web-wikidata-dates-10 | madyan-al-qusuni born 1562 julian year <- Wikidata Q105338234 P569 rev 2533353654 refs P854=http://shiaonlinelibrary.com/%D8%A7%D9%84%D9%83%D8%AA%D8%A8/3402_%D8%A7%D9%84%D8%A3%D8%B9%D9%84%D8%A7%D9%85-%D8%AE%D9%8A%D8%B1-%D8%A7%D9%84%D8%AF%D9%8A%D9%86-%D8%A7%D9%84%D8%B2%D8%B1%D9%83%D9%84%D9%8A-%D8%AC-%D9%A7/%D8%A7%D9%84%D8%B5%D9%81%D8%AD%D8%A9_197
2026-11-30 | web-wikidata-dates-10 | mahfi-ramadan-efendi born 1542 gregorian year <- Wikidata Q136198313 P569 rev 2462223965 refs P854=https://islamansiklopedisi.org.tr/ramazan-efendi-mahfi
2026-11-30 | web-wikidata-dates-10 | mahmud-ibn-sulayman-al-kafawi born 1520 julian year <- Wikidata Q116272458 P569 rev 2568872589 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-10 | manyasoglu-mahmud died 1451 gregorian year <- Wikidata Q118957881 P570 rev 2462167266 refs P854=https://islamansiklopedisi.org.tr/
2026-11-30 | web-wikidata-dates-10 | manyasoglu-mahmud born 1421 gregorian year <- Wikidata Q118957881 P569 rev 2462167266 refs P854=https://islamansiklopedisi.org.tr/
2026-11-30 | web-wikidata-dates-10 | mari-al-karmi born 1580 julian year <- Wikidata Q25451884 P569 rev 2571540767 refs P854=https://alkindi.ideo-cairo.org/agent/11940
2026-11-30 | web-wikidata-dates-10 | markazzade-ahmed-efendi died 1556 gregorian year <- Wikidata Q136333945 P570 rev 2490390691 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-10 | meali born 1490 gregorian year <- Wikidata Q135472253 P569 rev 2573712118 refs P854=https://islamansiklopedisi.org.tr/meali
2026-11-30 | web-wikidata-dates-10 | mehmed-emin-belig died 1761 gregorian year <- Wikidata Q136099500 P570 rev 2462226317 refs P854=https://islamansiklopedisi.org.tr/belig-mehmed-emin
2026-11-30 | web-wikidata-dates-10 | mehmed-tului-efendi died 1757 gregorian year <- Wikidata Q136099453 P570 rev 2462226288 refs P854=https://islamansiklopedisi.org.tr/mehmed-tului-efendi
2026-11-30 | web-wikidata-dates-10 | mehmed-tului-efendi born 1689 gregorian year <- Wikidata Q136099453 P569 rev 2462226288 refs P854=https://islamansiklopedisi.org.tr/mehmed-tului-efendi
2026-11-30 | web-wikidata-dates-10 | mehmed-zeyni-efendi died 1751-10-20 (1164-11-30 AH, derived) gregorian day <- Wikidata Q135458483 P570 rev 2389530984 refs P854=https://islamansiklopedisi.org.tr/mehmed-zeyni-efendi
2026-11-30 | web-wikidata-dates-10 | mehmed-zeyni-efendi born 1667-11-06 (1078-05-19 AH, derived) gregorian day <- Wikidata Q135458483 P569 rev 2389530984 refs P854=https://islamansiklopedisi.org.tr/mehmed-zeyni-efendi
2026-11-30 | web-wikidata-dates-10 | melihi died 1512 gregorian year <- Wikidata Q116742643 P570 rev 2462153404 refs P854=https://islamansiklopedisi.org.tr/melihi
2026-11-30 | web-wikidata-dates-10 | mirza-bashir-al-din-mahmud born 1889-01-12 (1306-05-10 AH, derived) gregorian day <- Wikidata Q1147544 P569 rev 2576095130 refs P248=Q19938912, P248=Q36578
2026-11-30 | web-wikidata-dates-10 | molla-arif-ali died 1361 gregorian year <- Wikidata Q136148930 P570 rev 2462227437 refs P854=https://islamansiklopedisi.org.tr/arif-ali-molla
2026-11-30 | web-wikidata-dates-10 | molla-jafer-celebi died 1570-08 gregorian month <- Wikidata Q136121429 P570 rev 2462227576 refs P854=https://islamansiklopedisi.org.tr/cafer-celebi-molla
2026-11-30 | web-wikidata-dates-10 | molla-jafer-celebi born 1481 gregorian year <- Wikidata Q136121429 P569 rev 2462227576 refs P854=https://islamansiklopedisi.org.tr/cafer-celebi-molla
2026-11-30 | web-wikidata-dates-10 | molla-zeyrek died 1498 gregorian year <- Wikidata Q135468891 P570 rev 2561216945 refs P854=https://islamansiklopedisi.org.tr/molla-zeyrek
2026-11-30 | web-wikidata-dates-10 | montgomery-watt born 1909-03-14 (1327-02-22 AH, derived) gregorian day <- Wikidata Q471167 P569 rev 2524805974 refs P248=Q36578, P248=Q101207543, P248=Q237227
2026-11-30 | web-wikidata-dates-10 | moshe-cordovero born 1522 julian year <- Wikidata Q733598 P569 rev 2568222067 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-10 | muhammad-al-bakri-siddiqi born 1524-10-12 (0930-12-03 AH, derived) gregorian day <- Wikidata Q125494508 P569 rev 2565480960 refs P248=Q36578
2026-11-30 | web-wikidata-dates-10 | muhammad-al-sadr born 1943-03-23 (1362-03-17 AH, derived) gregorian day <- Wikidata Q659184 P569 rev 2567173728 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-10 | muhammad-hamidullah born 1908-02-19 (1326-01-17 AH, derived) gregorian day <- Wikidata Q981811 P569 rev 2554057941 refs P248=Q36578, P248=Q101207543, P248=Q19938912
2026-11-30 | web-wikidata-dates-10 | muhammad-ibn-mahmud-al-shirwani died 1451 gregorian year <- Wikidata Q135458558 P570 rev 2572311572 refs P854=https://islamansiklopedisi.org.tr/sirvani-muhammed-b-mahmud
2026-11-30 | web-wikidata-dates-10 | muhammad-ibn-najah died 1282 (0681 AH, refine-date qualifier) julian year <- Wikidata Q141260536 P570 rev 2539586317 refs P248=Q139900531
2026-11-30 | web-wikidata-dates-11 | muhammad-ibn-yahya-al-dhuhli died 0872 (0258 AH, refine-date qualifier) julian year <- Wikidata Q5897714 P570 rev 2558219293 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-11 | muhammad-ibn-yahya-al-dhuhli born 0788 (0172 AH, refine-date qualifier) julian year <- Wikidata Q5897714 P569 rev 2558219293 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-11 | muhammad-qutb born 1919-04-26 (1337-07-26 AH, derived) gregorian day <- Wikidata Q2614690 P569 rev 2576015438 refs P248=Q101207543, P248=Q36578
2026-11-30 | web-wikidata-dates-11 | muhdhab-al-din-al-rumi died 1225 julian year <- Wikidata Q60160909 P570 rev 2533404409 refs P854=http://islamport.com/w/trj/Web/1004/2517.htm
2026-11-30 | web-wikidata-dates-11 | muhyi-al-din-al-maghribi born 1220~ julian year <- Wikidata Q2474377 P569 rev 2569188390 refs P248=Q547473
2026-11-30 | web-wikidata-dates-11 | munsi died 1592-10-08 (1001-01-01 AH, derived) gregorian day <- Wikidata Q136121732 P570 rev 2428598066 refs P854=https://islamansiklopedisi.org.tr/munsi
2026-11-30 | web-wikidata-dates-11 | murad-ii-uthmani born 1404-06 julian month <- Wikidata Q131394 P569 rev 2574370054 refs P248=Q746368, P248=Q5375741, P854=https://www.britannica.com/biography/Murad-II
2026-11-30 | web-wikidata-dates-11 | mustafa-i-uthmani died 1639-01-20 (1048-09-15 AH, derived) gregorian day <- Wikidata Q174798 P570 rev 2576027247 refs P248=Q36578
2026-11-30 | web-wikidata-dates-11 | mustafa-ibn-ali-al-muwaqqit born 1505~ gregorian year <- Wikidata Q136121795 P569 rev 2462227695 refs P854=https://islamansiklopedisi.org.tr/mustafa-b-ali-el-muvakkit
2026-11-30 | web-wikidata-dates-11 | mustafa-iii-uthmani born 1717-01-28 (1129-02-14 AH, derived) gregorian day <- Wikidata Q199484 P569 rev 2575555713 refs P248=Q5375741, P248=Q1789619, P248=Q2664168, P248=Q237227
2026-11-30 | web-wikidata-dates-11 | mustafa-sami-bey died 1734-03 gregorian month <- Wikidata Q136099831 P570 rev 2462226392 refs P854=https://islamansiklopedisi.org.tr/mustafa-sami-bey
2026-11-30 | web-wikidata-dates-11 | mustain-billah-banjar died 1638 gregorian year <- Wikidata Q19752264 P570 rev 2297230074 refs P854=https://www.kompas.com/stori/read/2021/05/11/141137979/raja-raja-kesultanan-banjar?page=all#page2
2026-11-30 | web-wikidata-dates-11 | muterjim-rushdi-pasha born 1811-02-01 (1226-01-07 AH, derived) gregorian day <- Wikidata Q3658437 P569 rev 2562649442 refs P854=https://islamansiklopedisi.org.tr/mutercim-rusdu-pasa
2026-11-30 | web-wikidata-dates-11 | nasir-al-din-al-tusi born 1201-02-18 (0597-05-12 AH, derived) julian day <- Wikidata Q302835 P569 rev 2574174861 refs P248=Q547473, P248=Q113504685
2026-11-30 | web-wikidata-dates-11 | nazim-mustafa-efendi died 1696-08-01 (1108-01-02 AH, derived) gregorian day <- Wikidata Q136093606 P570 rev 2462225111 refs P854=https://islamansiklopedisi.org.tr/nazim-mustafa-efendi
2026-11-30 | web-wikidata-dates-11 | nazim-mustafa-efendi born 1600 gregorian year <- Wikidata Q136093606 P569 rev 2462225111 refs P854=https://islamansiklopedisi.org.tr/nazim-mustafa-efendi
2026-11-30 | web-wikidata-dates-11 | nazira-ibrahim-efendi died 1774 gregorian year <- Wikidata Q136193866 P570 rev 2462223890 refs P854=https://islamansiklopedisi.org.tr/nazira-ibrahim-efendi
2026-11-30 | web-wikidata-dates-11 | nazira-ibrahim-efendi born 1693 gregorian year <- Wikidata Q136193866 P569 rev 2462223890 refs P854=https://islamansiklopedisi.org.tr/nazira-ibrahim-efendi
2026-11-30 | web-wikidata-dates-11 | niksari-hasan-pasha died 1424 gregorian year <- Wikidata Q136121464 P570 rev 2462227580 refs P854=https://islamansiklopedisi.org.tr/hasan-pasa-niksari
2026-11-30 | web-wikidata-dates-11 | niksari-hasan-pasha born 1349 gregorian year <- Wikidata Q136121464 P569 rev 2462227580 refs P854=https://islamansiklopedisi.org.tr/hasan-pasa-niksari
2026-11-30 | web-wikidata-dates-11 | nusayba-bint-kab died 0634~ (0013 AH, refine-date qualifier) julian year <- Wikidata Q4115264 P570 rev 2573703318 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-11 | omer-faik-efendi born 1855 gregorian year <- Wikidata Q104793212 P569 rev 2389530241 refs P854=https://islamansiklopedisi.org.tr/faik-efendi-omer
2026-11-30 | web-wikidata-dates-11 | pan-zhiwan born 1849 gregorian year <- Wikidata Q13668252 P569 rev 2307134506 refs P248=Q13407958
2026-11-30 | web-wikidata-dates-11 | pirizade-ibrahim died 1688-08-14 (1099-10-16 AH, derived) gregorian day <- Wikidata Q136330851 P570 rev 2490415515 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-11 | pirizade-ibrahim born 1613 gregorian year <- Wikidata Q136330851 P569 rev 2490415515 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-11 | qadi-askar-mehmed-emin-efendi died 1782-10-24 (1196-11-17 AH, derived) gregorian day <- Wikidata Q136168859 P570 rev 2570636512 refs P854=https://islamansiklopedisi.org.tr/mehmed-emin-efendi-kazasker
2026-11-30 | web-wikidata-dates-11 | qadi-askar-mehmed-emin-efendi born 1728-03-27 (1140-08-15 AH, derived) gregorian day <- Wikidata Q136168859 P569 rev 2570636512 refs P248=Q36578
2026-11-30 | web-wikidata-dates-11 | qarabash-wali born 1611 gregorian year <- Wikidata Q136359169 P569 rev 2490372357 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-11 | qazzaz-hasan-celebi died 1720 gregorian year <- Wikidata Q136099438 P570 rev 2462226257 refs P854=https://islamansiklopedisi.org.tr/hasan-celebi-kazzaz
2026-11-30 | web-wikidata-dates-11 | rajab-al-bursi born 1342 gregorian year <- Wikidata Q7285581 P569 rev 2566409324 refs P248=Q36578
2026-11-30 | web-wikidata-dates-11 | ramazan-ibn-ismail died 1680 gregorian year <- Wikidata Q135512319 P570 rev 2506174606 refs P854=https://islamansiklopedisi.org.tr/ramazan-b-ismail
2026-11-30 | web-wikidata-dates-12 | ramiz-historian died 1788-06-13 (1202-09-09 AH, derived) gregorian day <- Wikidata Q135311867 P570 rev 2555196892 refs P854=https://islamansiklopedisi.org.tr/ramiz
2026-11-30 | web-wikidata-dates-12 | ramiz-historian born 1735 gregorian year <- Wikidata Q135311867 P569 rev 2555196892 refs P854=https://islamansiklopedisi.org.tr/ramiz
2026-11-30 | web-wikidata-dates-12 | rashid-al-din-sinan born 1130 gregorian year <- Wikidata Q124746531 P569 rev 2575052247 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-12 | revani born 1475 gregorian year <- Wikidata Q2146751 P569 rev 2550870762 refs P248=Q36578
2026-11-30 | web-wikidata-dates-12 | ridai-mahmud-baba-efendi died 1579-08 gregorian month <- Wikidata Q136109292 P570 rev 2462227343 refs P854=https://islamansiklopedisi.org.tr/rizai-mahmud-baba-efendi
2026-11-30 | web-wikidata-dates-12 | ruhi-celebi died 1522 gregorian year <- Wikidata Q136332151 P570 rev 2490406594 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-12 | rusheni-omer-dede born 1407 gregorian year <- Wikidata Q6043644 P569 rev 2422418876 refs P854=https://islamansiklopedisi.org.tr/dede-omer-ruseni
2026-11-30 | web-wikidata-dates-12 | sabanzade-mehmed-efendi died 1708 gregorian year <- Wikidata Q135468867 P570 rev 2462229920 refs P854=https://islamansiklopedisi.org.tr/mehmed-efendi-sabanzade
2026-11-30 | web-wikidata-dates-12 | sabit-alauddin-uzicanin born 1650 gregorian year <- Wikidata Q12746860 P569 rev 2572513803 refs P248=Q3294867
2026-11-30 | web-wikidata-dates-12 | sachal-sarmast born 1739 gregorian year <- Wikidata Q732446 P569 rev 2569077019 refs P248=Q36578
2026-11-30 | web-wikidata-dates-12 | sadi-yi-jem died 1482-09-01 (0887-07-08 AH, derived) gregorian day <- Wikidata Q136099409 P570 rev 2462226225 refs P854=https://islamansiklopedisi.org.tr/sadi-i-cem
2026-11-30 | web-wikidata-dates-12 | sadid-al-din-al-kashghari born 1232~ julian year <- Wikidata Q12215635 P569 rev 2556914376 refs P854=https://id.loc.gov/authorities/names/nr93009196.html
2026-11-30 | web-wikidata-dates-12 | safi-al-din-al-urmawi born 1216~ gregorian year <- Wikidata Q980179 P569 rev 2553994039 refs P854=http://www.setar.info/index.php?limitstart=6&, P248=Q36578, P854=http://www.academia.edu/8447879/Arabian_and_Turkish_tuning_systems
2026-11-30 | web-wikidata-dates-12 | sahl-ibn-sad-al-saidi died 0710 (0091 AH, refine-date qualifier) gregorian year <- Wikidata Q7399677 P570 rev 2564449355 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-12 | said-ibn-abi-aruba born 0689 gregorian year <- Wikidata Q2228675 P569 rev 2534213884 refs P248=Q36578
2026-11-30 | web-wikidata-dates-12 | said-ibn-jubayr born 0665 gregorian year <- Wikidata Q1842675 P569 rev 2573159085 refs P248=Q101207543
2026-11-30 | web-wikidata-dates-12 | saidullah-banjar died 1660 gregorian year <- Wikidata Q10975742 P570 rev 2306840647 refs P854=https://www.kompas.com/stori/read/2021/04/14/135847779/kesultanan-banjar-sejarah-sistem-pemerintahan-dan-masa-kejayaan?page=all
2026-11-30 | web-wikidata-dates-12 | salah-al-din-al-usaqi born 1717 gregorian year <- Wikidata Q113827947 P569 rev 2574071880 refs P248=Q36578
2026-11-30 | web-wikidata-dates-12 | salih-al-buhuti died 1709 (1121 AH, refine-date qualifier) gregorian year <- Wikidata Q124746658 P570 rev 2474828987 refs P248=Q113504685
2026-11-30 | web-wikidata-dates-12 | salim-al-naqqash born 1850 gregorian year <- Wikidata Q16119744 P569 rev 2573074846 refs P248=Q36578
2026-11-30 | web-wikidata-dates-12 | salim-poet born 1688-04 gregorian month <- Wikidata Q136108977 P569 rev 2576483501 refs P854=https://islamansiklopedisi.org.tr/salim
2026-11-30 | web-wikidata-dates-12 | sani-hasan-uskudari died 1732 gregorian year <- Wikidata Q135264097 P570 rev 2462222416 refs P854=https://islamansiklopedisi.org.tr/hasan-uskudari-sani
2026-11-30 | web-wikidata-dates-12 | sarigorez-nur-al-din-efendi died 1522 gregorian year <- Wikidata Q136109299 P570 rev 2462227347 refs P854=https://islamansiklopedisi.org.tr/sarigorez-nureddin-efendi
2026-11-30 | web-wikidata-dates-12 | sariya-al-rifai died 2025-01-06 (1446-07-06 AH, derived) gregorian day <- Wikidata Q22688212 P570 rev 2526756482 refs P854=https://www.syria.tv/%D9%88%D9%81%D8%A7%D8%A9-%D8%A7%D9%84%D8%B4%D9%8A%D8%AE-%D8%B3%D8%A7%D8%B1%D9%8A%D8%A9-%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A-%D9%81%D9%8A-%D8%A5%D8%B3%D8%B7%D9%86%D8%A8%D9%88%D9%84-%D8%B9%D9%86-%D8%B9%D9%85%D8%B1-77-%D8%B9%D8%A7%D9%85%D8%A7%D9%8B
2026-11-30 | web-wikidata-dates-12 | sayyid-ali-sultan died 1402 gregorian year <- Wikidata Q6042953 P570 rev 2518648596 refs P248=Q1201876, P248=Q60909659
2026-11-30 | web-wikidata-dates-12 | sayyid-ali-sultan born 1310 gregorian year <- Wikidata Q6042953 P569 rev 2518648596 refs P248=Q1201876, P248=Q60909659
2026-11-30 | web-wikidata-dates-13 | sayyid-mehmed-rida died 1672 gregorian year <- Wikidata Q136168912 P570 rev 2462228675 refs P854=https://islamansiklopedisi.org.tr/riza-seyyid-mehmed
2026-11-30 | web-wikidata-dates-13 | sayyid-nizamoghlu died 1601-07 gregorian month <- Wikidata Q136359173 P570 rev 2490371858 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-13 | sehabi died 1564 gregorian year <- Wikidata Q136099397 P570 rev 2462226212 refs P854=https://islamansiklopedisi.org.tr/sehabi
2026-11-30 | web-wikidata-dates-13 | sehabi born 1509 gregorian year <- Wikidata Q136099397 P569 rev 2462226212 refs P854=https://islamansiklopedisi.org.tr/sehabi
2026-11-30 | web-wikidata-dates-13 | sehdi-osman-efendi died 1770-02-13 (1183-10-17 AH, derived) gregorian day <- Wikidata Q136093577 P570 rev 2462225088 refs P854=https://islamansiklopedisi.org.tr/sehdi-osman-efendi
2026-11-30 | web-wikidata-dates-13 | semiz-ali-pasha born 1513~ gregorian year <- Wikidata Q4893443 P569 rev 2574041793 refs P854=https://islamansiklopedisi.org.tr/semiz-ali-pasa
2026-11-30 | web-wikidata-dates-13 | serifzade-mehmet-ataullah-efendi born 1759 gregorian year <- Wikidata Q6097466 P569 rev 2490905866 refs P248=Q36578
2026-11-30 | web-wikidata-dates-13 | seyyid-ebubekir-dede died 1775-08-30 (1189-07-03 AH, derived) gregorian day <- Wikidata Q136093535 P570 rev 2462225069 refs P854=https://islamansiklopedisi.org.tr/seyyid-ebubekir-dede
2026-11-30 | web-wikidata-dates-13 | seyyid-ebubekir-dede born 1705 gregorian year <- Wikidata Q136093535 P569 rev 2462225069 refs P854=https://islamansiklopedisi.org.tr/seyyid-ebubekir-dede
2026-11-30 | web-wikidata-dates-13 | seyyid-hasan-pasha born 1679 gregorian year <- Wikidata Q1584086 P569 rev 2562649663 refs P248=Q3294867
2026-11-30 | web-wikidata-dates-13 | seyyid-nuh died 1714 gregorian year <- Wikidata Q136099451 P570 rev 2462226279 refs P854=https://islamansiklopedisi.org.tr/seyyid-nuh
2026-11-30 | web-wikidata-dates-13 | seyyid-vehbi born 1674 gregorian year <- Wikidata Q2275955 P569 rev 2509730853 refs P248=Q19938912, P248=Q36578
2026-11-30 | web-wikidata-dates-13 | shams-al-din-al-tatai born 1451 gregorian year <- Wikidata Q30081492 P569 rev 2545193068 refs P854=https://islamansiklopedisi.org.tr/tetai
2026-11-30 | web-wikidata-dates-13 | sharaf-al-din-al-ansari died 1681 gregorian year <- Wikidata Q28936372 P570 rev 2533199518 refs P854=https://al-maktaba.org/book/12286/2407, P854=http://shiaonlinelibrary.com/%D8%A7%D9%84%D9%83%D8%AA%D8%A8/3411_%D9%85%D8%B9%D8%AC%D9%85-%D8%A7%D9%84%D9%85%D8%A4%D9%84%D9%81%D9%8A%D9%86-%D8%B9%D9%85%D8%B1-%D9%83%D8%AD%D8%A7%D9%84%D8%A9-%D8%AC-%D9%A4/%D8%A7%D9%84%D8%B5%D9%81%D8%AD%D8%A9_294
2026-11-30 | web-wikidata-dates-13 | shaykh-bedreddin died 1416-12-18 (0819-10-18 AH, derived) gregorian day <- Wikidata Q1372236 P570 rev 2538348596 refs P854=https://www.biolex.ios-regensburg.de/BioLexViewview.php?ID=546
2026-11-30 | web-wikidata-dates-13 | shaykh-haji-khalifa died 1489 gregorian year <- Wikidata Q136359163 P570 rev 2490372880 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-13 | sherif-abdel-azim born 1964 gregorian year <- Wikidata Q1110962 P569 rev 2534209198 refs P248=Q106982540
2026-11-30 | web-wikidata-dates-13 | shihab-al-din-al-qalyubi born 1580 julian year <- Wikidata Q16123954 P569 rev 2566472580 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-13 | shiva-ahmed-celebi died 1711 gregorian year <- Wikidata Q136126057 P570 rev 2462227716 refs P854=https://islamansiklopedisi.org.tr/ahmed-celebi-sive
2026-11-30 | web-wikidata-dates-13 | sinan-efendi-scholar died 1578-04-20 (0986-02-02 AH, derived) gregorian day <- Wikidata Q130375024 P570 rev 2462204045 refs P854=https://islamansiklopedisi.org.tr/sinan-efendi
2026-11-30 | web-wikidata-dates-13 | sinan-efendi-scholar born 1488 gregorian year <- Wikidata Q130375024 P569 rev 2462204045 refs P854=https://islamansiklopedisi.org.tr/sinan-efendi
2026-11-30 | web-wikidata-dates-13 | sinan-ibn-thabit born 0880~ julian year <- Wikidata Q1881341 P569 rev 2574123658 refs P248=Q547473
2026-11-30 | web-wikidata-dates-13 | sokollu-mehmed-pasha born 1505~ julian year <- Wikidata Q298419 P569 rev 2575509985 refs P248=Q18912790
2026-11-30 | web-wikidata-dates-13 | sonni-ali-ber born 1464 gregorian year <- Wikidata Q945436 P569 rev 2562991432 refs P248=Q1340194
2026-11-30 | web-wikidata-dates-13 | subhizade-feyzi born 1674 gregorian year <- Wikidata Q136099379 P569 rev 2462226188 refs P854=https://islamansiklopedisi.org.tr/feyzi-subhizade
2026-11-30 | web-wikidata-dates-13 | subijavi died 1748 gregorian year <- Wikidata Q136129608 P570 rev 2462227767 refs P854=https://islamansiklopedisi.org.tr/sobicevi
2026-11-30 | web-wikidata-dates-13 | sulayman-baqirghani born 1091 julian year <- Wikidata Q4076179 P569 rev 2570717957 refs P248=Q36578
2026-11-30 | web-wikidata-dates-13 | suleyman-celebi born 1351 gregorian year <- Wikidata Q637541 P569 rev 2568221203 refs P248=Q1798125, P854=https://libris.kb.se/katalogisering/97mqzvzt4th6v4v, P854=https://islamansiklopedisi.org.tr/suleyman-celebi-dede
2026-11-30 | web-wikidata-dates-14 | suleyman-zati died 1761-12-19 (1175-05-22 AH, derived) gregorian day <- Wikidata Q136101775 P570 rev 2462226580 refs P854=https://islamansiklopedisi.org.tr/suleyman-zati
2026-11-30 | web-wikidata-dates-14 | suleyman-zati born 1684 gregorian year <- Wikidata Q136101775 P569 rev 2462226580 refs P854=https://islamansiklopedisi.org.tr/suleyman-zati
2026-11-30 | web-wikidata-dates-14 | sutcuzade-isa-efendi died 1637 gregorian year <- Wikidata Q135512243 P570 rev 2462222737 refs P854=https://islamansiklopedisi.org.tr/isa-efendi-sutcuzade
2026-11-30 | web-wikidata-dates-14 | taha-abd-al-baqi-surur born 1897 gregorian year <- Wikidata Q100259832 P569 rev 2574630764 refs P248=Q36578
2026-11-30 | web-wikidata-dates-14 | tahira-qurrat-al-ayn born 1817~ gregorian year <- Wikidata Q255221 P569 rev 2571598808 refs P248=Q62101826, P248=Q62100481, P248=Q62100940, P248=Q1350003, P248=Q62099888
2026-11-30 | web-wikidata-dates-14 | tarafa-ibn-al-abd born 0543~ gregorian year <- Wikidata Q1047131 P569 rev 2574065215 refs P248=Q19938912
2026-11-30 | web-wikidata-dates-14 | tarhoncu-ahmed-pasha born 1592 gregorian year <- Wikidata Q7685991 P569 rev 2562626393 refs P854=https://islamansiklopedisi.org.tr/tarhuncu-ahmed-pasa
2026-11-30 | web-wikidata-dates-14 | tarsusi-mehmed-efendi died 1732 gregorian year <- Wikidata Q136109301 P570 rev 2462227352 refs P854=https://islamansiklopedisi.org.tr/tarsusi-mehmed-efendi
2026-11-30 | web-wikidata-dates-14 | tophaneli-mahmud-nuri died 1669 gregorian year <- Wikidata Q135264081 P570 rev 2462222403 refs P854=https://islamansiklopedisi.org.tr/mahmud-nuri-tophaneli
2026-11-30 | web-wikidata-dates-14 | tophaneli-mahmud-nuri born 1589 gregorian year <- Wikidata Q135264081 P569 rev 2462222403 refs P854=https://islamansiklopedisi.org.tr/mahmud-nuri-tophaneli
2026-11-30 | web-wikidata-dates-14 | tunuslu-husayn-pasha died 1739-05-25 (1152-02-16 AH, derived) gregorian day <- Wikidata Q136333578 P570 rev 2490401217 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-14 | tunuslu-husayn-pasha born 1705-07-12 (1117-03-20 AH, derived) gregorian day <- Wikidata Q136333578 P569 rev 2490401217 refs P248=Q21527102
2026-11-30 | web-wikidata-dates-14 | ubaydallah-ibn-ahmad-sahib-al-ard died 0993 julian year <- Wikidata Q69785396 P570 rev 2471374545 refs P854=https://freepages.rootsweb.com/~naqobatulasyrof/family/main/des/d11.htm#i15
2026-11-30 | web-wikidata-dates-14 | uchunju-darwish-ali died 1786 gregorian year <- Wikidata Q136148936 P570 rev 2527289236 refs P854=https://islamansiklopedisi.org.tr/dervis-ali-ucuncu
2026-11-30 | web-wikidata-dates-14 | uchunju-darwish-ali born 1724 gregorian year <- Wikidata Q136148936 P569 rev 2527289236 refs P854=https://islamansiklopedisi.org.tr/dervis-ali-ucuncu
2026-11-30 | web-wikidata-dates-14 | urfi-mahmud-aga died 1778 gregorian year <- Wikidata Q136126067 P570 rev 2462227721 refs P854=https://islamansiklopedisi.org.tr/orfi-mahmud-aga
2026-11-30 | web-wikidata-dates-14 | urfi-mahmud-aga born 1704 gregorian year <- Wikidata Q136126067 P569 rev 2462227721 refs P854=https://islamansiklopedisi.org.tr/orfi-mahmud-aga
2026-11-30 | web-wikidata-dates-14 | uryani-osman-efendi died 1755 gregorian year <- Wikidata Q136121675 P570 rev 2462227655 refs P854=https://islamansiklopedisi.org.tr/uryani-osman-efendi
2026-11-30 | web-wikidata-dates-14 | usshakizade-ibrahim-hasib died 1724 gregorian year <- Wikidata Q113775557 P570 rev 2572333541 refs P248=Q36578
2026-11-30 | web-wikidata-dates-14 | usshakizade-ibrahim-hasib born 1664 gregorian year <- Wikidata Q113775557 P569 rev 2572333541 refs P248=Q36578
2026-11-30 | web-wikidata-dates-14 | vahyi died 1718-07-20 (1130-08-21 AH, derived) gregorian day <- Wikidata Q136099405 P570 rev 2462226222 refs P854=https://islamansiklopedisi.org.tr/vahyi
2026-11-30 | web-wikidata-dates-14 | vahyi born 1660-05 gregorian month <- Wikidata Q136099405 P569 rev 2462226222 refs P854=https://islamansiklopedisi.org.tr/vahyi
2026-11-30 | web-wikidata-dates-14 | valihi died 1588 gregorian year <- Wikidata Q135264061 P570 rev 2462222396 refs P854=https://islamansiklopedisi.org.tr/valihi
2026-11-30 | web-wikidata-dates-14 | vani-mehmed-efendi born 1592 gregorian year <- Wikidata Q124432996 P569 rev 2462187852 refs P854=https://islamansiklopedisi.org.tr/mehmed-efendi-vani
2026-11-30 | web-wikidata-dates-14 | vehbi-osman-celebi died 1680 gregorian year <- Wikidata Q136093596 P570 rev 2462225095 refs P854=https://islamansiklopedisi.org.tr/vehbi-osman-celebi
2026-11-30 | web-wikidata-dates-14 | vujudi died 1612 gregorian year <- Wikidata Q135458539 P570 rev 2462221412 refs P854=https://islamansiklopedisi.org.tr/vucudi
2026-11-30 | web-wikidata-dates-14 | vusuli-celebi born 1523 gregorian year <- Wikidata Q135518859 P569 rev 2462223379 refs P854=https://islamansiklopedisi.org.tr/vusuli-celebi
2026-11-30 | web-wikidata-dates-14 | yahya-ibn-adi born 0893 gregorian year <- Wikidata Q3571334 P569 rev 2533408782 refs P248=Q19938912, P248=Q101207543, P248=Q60909659, P248=Q84353965, P248=Q96071920
2026-11-30 | web-wikidata-dates-14 | yahya-ibn-al-husayn-ibn-al-qasim died 1687 (1099 AH, refine-date qualifier) gregorian year <- Wikidata Q141150165 P570 rev 2563907739 refs P854=https://www.ibnalarabi.com/tarajim/tarjamat.php?id=7417
2026-11-30 | web-wikidata-dates-14 | yahya-ibn-al-husayn-ibn-al-qasim born 1626 (1035 AH, refine-date qualifier) gregorian year <- Wikidata Q141150165 P569 rev 2563907739 refs P854=https://www.ibnalarabi.com/tarajim/tarjamat.php?id=7417
2026-11-30 | web-wikidata-dates-14 | yakubzade-mehmed-efendi died 1666-11-15 (1077-05-17 AH, derived) gregorian day <- Wikidata Q136093621 P570 rev 2462225137 refs P854=https://islamansiklopedisi.org.tr/mehmed-efendi-yakubzade
2026-11-30 | web-wikidata-dates-14 | yaqub-al-mansur-al-muwahhidi born 1160 julian year <- Wikidata Q455739 P569 rev 2532504918 refs P248=Q50358336, P248=Q41705771
2026-11-30 | web-wikidata-dates-15 | yesari-mehmed-esad born 1735~ gregorian year <- Wikidata Q6809541 P569 rev 2520991609 refs P854=https://islamansiklopedisi.org.tr/yesari-mehmed-esad
2026-11-30 | web-wikidata-dates-15 | yusuf-al-shirbini born 1591 gregorian year <- Wikidata Q22933452 P569 rev 2574193957 refs P248=Q47757534
2026-11-30 | web-wikidata-dates-15 | yusuf-dede-efendi born 1605 gregorian year <- Wikidata Q136093627 P569 rev 2462225139 refs P854=https://islamansiklopedisi.org.tr/yusuf-dede-efendi
2026-11-30 | web-wikidata-dates-15 | yusuf-kamil-pasha born 1808 gregorian year <- Wikidata Q8061969 P569 rev 2567230377 refs P248=Q3294867
2026-11-30 | web-wikidata-dates-15 | zaynab-bint-khuzayma born 0595 julian year <- Wikidata Q144394 P569 rev 2569963057 refs P248=Q1074931
2026-11-30 | web-wikidata-dates-15 | zaynab-bint-radi-al-din-al-amiri born 1504 gregorian year <- Wikidata Q134081006 P569 rev 2357648350 refs P248=Q115886021
2026-12-01 | web-tdv-1 | fazlur-rahman-malik <- TDV 'FAZLURRAHMAN' (Alparslan Açıkgenç, vol. 12, https://islamansiklopedisi.org.tr/fazlurrahman); identity: heading FAZLURRAHMAN فضل الرحمن (1919-1988); our label فضل الرحمن ملك 1919–1988; sources += source/tdv-fazlurrahman; born 1919 -> 1919-09-21 (hijri 1337-12-25 derived); died 1988 -> 1988-07-26 (hijri 1408-12-11 derived)
2026-12-01 | web-tdv-1 | mohammed-arkoun <- TDV 'ARKOUN, Muhammed' (Fethi Ahmet Polat, supplement vol. 1, https://islamansiklopedisi.org.tr/arkoun-muhammed); identity: heading ARKOUN, Muhammed محمّد أركون (1928-2010); our label محمد أركون 1928–2010; sources += source/tdv-arkoun-muhammed; born 1928 cited (same year); died 2010 -> 2010-09-14 (hijri 1431-10-05 derived); died_in place/casablanca
2026-12-01 | web-tdv-1 | muhammad-abid-al-jabri <- TDV 'CÂBİRÎ, Muhammed Âbid' (Muhammed Coşkun, supplement vol. 1, https://islamansiklopedisi.org.tr/cabiri-muhammed-abid); identity: heading CÂBİRÎ, Muhammed Âbid محمّد عابد الجابري (1936-2010); our label محمد عابد الجابري 1935–2010 (death year agrees); sources += source/tdv-cabiri-muhammed-abid; born 1935 kept; TDV reading 27 December 1936 at Figuig noted; died 2010 -> 2010-05-03 (hijri 1431-05-19 derived); born_in place/figuig; died_in place/casablanca
2026-12-01 | web-tdv-1 | ismail-raji-al-faruqi <- TDV 'FÂRÛKĪ, İsmâil Râcî' (İlhan Kutluer, vol. 12, https://islamansiklopedisi.org.tr/faruki-ismail-raci); identity: heading FÂRÛKĪ, İsmâil Râcî إسماعيل راجي الفاروقي (1921-1986); our label إسماعيل راجي الفاروقي 1921–1986; sources += source/tdv-faruki-ismail-raci; born 1921 -> 1921-01-21 (hijri 1339-05-11 derived); died 1986 -> 1986-05-27 (hijri 1406-09-18 derived); born_in place/yafa
2026-12-01 | web-tdv-1 | elmalili-hamdi-yazir <- TDV 'ELMALILI MUHAMMED HAMDİ' (Yusuf Şevki Yavuz, vol. 11, https://islamansiklopedisi.org.tr/elmalili-muhammed-hamdi); identity: heading ELMALILI MUHAMMED HAMDİ (1878-1942), author of Hak Dini Kur'an Dili; our label محمد حمدي يازر 1878–1942, the same tafsir in our summary; sources += source/tdv-elmalili-muhammed-hamdi; born 1878 cited (same year); died 1942 -> 1942-05-27 (hijri 1361-05-11 derived)
2026-12-01 | web-tdv-1 | abd-al-hayy-al-kattani <- TDV 'KETTÂNÎ, Muhammed Abdülhay' (Ahmet Özel, vol. 25, https://islamansiklopedisi.org.tr/kettani-muhammed-abdulhay); identity: heading KETTÂNÎ, Muhammed Abdülhay محمد عبد الحيّ الكتّاني (1886-1962); our label عبد الحي الكتاني, died 1962 (agrees); Fihris al-faharis named in both; sources += source/tdv-kettani-muhammed-abdulhay; born 1884 kept; TDV reading 1303 AH (1886) noted; died 1962 -> 1962-09-28 (hijri 1382-04-28 derived); died_in place/paris
2026-12-01 | web-tdv-1 | muhammad-ibn-jafar-al-kattani <- TDV 'KETTÂNÎ, Muhammed b. Ca‘fer' (Ahmet Özel, vol. 25, https://islamansiklopedisi.org.tr/kettani-muhammed-b-cafer); identity: heading KETTÂNÎ, Muhammed b. Ca'fer محمد بن جعفر الكتّاني (1857-1927); our label محمد بن جعفر الكتاني 1857–1927; sources += source/tdv-kettani-muhammed-b-cafer; born 1857 cited (same year); died 1927 -> 1927-03-21 (hijri 1345-09-17 derived)
2026-12-01 | web-tdv-1 | abd-al-aziz-ibn-baz <- TDV 'ABDÜLAZÎZ b. BÂZ' (Ertuğrul Boynukalın, supplement vol. 1, https://islamansiklopedisi.org.tr/abdulaziz-b-baz); identity: heading ABDÜLAZÎZ b. BÂZ عبد العزيز بن باز (1912-1999); our label عبد العزيز بن باز 1912–1999; sources += source/tdv-abdulaziz-b-baz; born 1912 -> 1912-11-22 (hijri 1330-12-12 derived); died 1999 -> 1999-05-13 (hijri 1420-01-27 derived); born_in place/riyadh
2026-12-01 | web-tdv-2 | anwar-shah-kashmiri <- TDV 'KEŞMÎRÎ' (Abdulhamit Birışık and Khalid Zafarullah Daudi, vol. 25, https://islamansiklopedisi.org.tr/kesmiri); identity: heading KEŞMÎRÎ كشميرى Muhammed Enver Şâh Hüseynî Keşmîrî (1875-1933); our label أنور شاه الكشميري 1875–1933; sources += source/tdv-kesmiri; born 1875 -> 1875-11-26 (hijri 1292-10-27 derived); died 1933 -> 1933-05-28 (hijri 1352-02-03 derived)
2026-12-01 | web-tdv-2 | jawad-ali <- TDV 'CEVÂD ALİ' (Mustafa Fayda, vol. 7, https://islamansiklopedisi.org.tr/cevad-ali); identity: heading CEVÂD ALİ جواد علي (1907-1987), Iraqi historian; our label جواد علي 1907–1987; al-Mufassal named in both; sources += source/tdv-cevad-ali; born 1907 cited (same year); died 1987 -> 1987-09-26 (hijri 1408-02-02 derived); born_in place/kadhimiya; died_in place/baghdad
2026-12-01 | web-tdv-2 | nasr-hamid-abu-zayd <- TDV 'EBÛ ZEYD, Nasr Hâmid' (Mehmet Emin Maşalı, supplement vol. 1, https://islamansiklopedisi.org.tr/ebu-zeyd-nasr-hamid); identity: heading EBÛ ZEYD, Nasr Hâmid نصر حامد أبو زيد (1943-2010); our label نصر حامد أبو زيد 1943–2010; sources += source/tdv-ebu-zeyd-nasr-hamid; born 1943 -> 1943-07-10 (hijri 1362-07-07 derived); died 2010 -> 2010-07-05 (hijri 1431-07-23 derived); died_in place/cairo
2026-12-01 | web-tdv-2 | mahmoud-darwish <- TDV 'MAHMÛD DERVÎŞ' (Şükran Fazlıoğlu, supplement vol. 2, https://islamansiklopedisi.org.tr/mahmud-dervis); identity: heading MAHMÛD DERVÎŞ محمود درويش (1941-2008), Palestinian poet; our label محمود درويش 1941–2008; sources += source/tdv-mahmud-dervis; born 1941 -> 1941-03-13 (hijri 1360-02-14 derived); died 2008 -> 2008-08-09 (hijri 1429-08-06 derived)
2026-12-01 | web-tdv-2 | malek-bennabi <- TDV 'MÂLİK b. NEBÎ' (Saîd Murâd, vol. 27, https://islamansiklopedisi.org.tr/malik-b-nebi); identity: heading MÂLİK b. NEBÎ مالك بن نبي (1905-1973), Algerian thinker; our label مالك بن نبي 1905–1973; sources += source/tdv-malik-b-nebi; born 1905 -> 1905-01-28 (hijri 1322-11-22 derived); died 1973 -> 1973-10-31 (hijri 1393-10-04 derived); born_in place/constantine
2026-12-01 | web-tdv-2 | ihsan-abbas <- TDV 'İHSAN ABBAS' (Galip Yavuz, supplement vol. 1, https://islamansiklopedisi.org.tr/ihsan-abbas); identity: heading İHSAN ABBAS إحسان عبّاس (1920-2003); our label إحسان عباس 1920–2003; sources += source/tdv-ihsan-abbas; born 1920 cited (same year); died 2003 -> 2003-07-29 (hijri 1424-05-29 derived); died_in place/amman
2026-12-01 | web-tdv-2 | mahmoud-abu-rayya <- TDV 'EBÛ REYYE' (Nûreddîn Itr and M. Yaşar Kandemir, vol. 10, https://islamansiklopedisi.org.tr/ebu-reyye); identity: heading EBÛ REYYE أبو ريّة (1889-1970), Egyptian writer; our label محمود أبو رية 1889–1970; Adwa' 'ala al-sunna al-Muhammadiyya named in both; sources += source/tdv-ebu-reyye; born 1889 -> 1889-12-15 (hijri 1307-04-21 derived); died 1970 -> 1970-12-11 (hijri 1390-10-12 derived)
2026-12-01 | web-tdv-2 | zaynab-al-ghazali <- TDV 'GAZZÂLÎ, Zeyneb' (Hatice Toksöz, supplement vol. 1, https://islamansiklopedisi.org.tr/gazzali-zeyneb); identity: heading GAZZÂLÎ, Zeyneb زينب الغزّالي (1917-2005); our label زينب الغزالي 1917–2005; sources += source/tdv-gazzali-zeyneb; born 1917 -> 1917-01-02 (hijri 1335-03-08 derived); died 2005 -> 2005-08-03 (hijri 1426-06-27 derived)
2026-12-01 | web-tdv-3 | ali-shariati <- TDV 'ŞERÎATÎ, Ali' (Necdet Subaşı, vol. 38, https://islamansiklopedisi.org.tr/seriati-ali); identity: heading ŞERÎATÎ, Ali على شريعتى (1933-1977), Iranian thinker; our label علي شريعتي 1933–1977; sources += source/tdv-seriati-ali; born 1933 -> 1933-11-24 (hijri 1352-08-06 derived); died 1977 -> 1977-06-19 (hijri 1397-07-02 derived); died_in place/london; buried_in place/damascus
2026-12-01 | web-tdv-3 | muhammad-baqir-al-sadr <- TDV 'SADR, Muhammed Bâkır' (Mehmet Toprak, vol. 35, https://islamansiklopedisi.org.tr/sadr-muhammed-bakir); identity: heading SADR, Muhammed Bâkır محمّد باقر الصدر (1935-1980), Iraqi Shi'i scholar; our label محمد باقر الصدر 1935–1980; sources += source/tdv-sadr-muhammed-bakir; born 1935 -> 1935-03-01 (hijri 1353-11-25 derived); died 1980 cited (same year); born_in place/kadhimiya
2026-12-01 | web-tdv-3 | maruf-al-rusafi <- TDV 'MA‘RÛF er-RUSÂFÎ' (Erol Ayyıldız, vol. 28, https://islamansiklopedisi.org.tr/maruf-er-rusafi); identity: heading MA'RÛF er-RUSÂFÎ معروف الرصافي (1875-1945), Iraqi poet; our label معروف الرصافي 1875–1945; sources += source/tdv-maruf-er-rusafi; born 1875 cited (same year); died 1945 cited (same year); born_in place/baghdad
2026-12-01 | web-tdv-3 | subhi-al-salih <- TDV 'SUBHÎ es-SÂLİH' (İbrahim Hatiboğlu, vol. 37, https://islamansiklopedisi.org.tr/subhi-es-salih); identity: heading SUBHÎ es-SÂLİH صبحي الصالح (1926-1986), Lebanese scholar; our label صبحي الصالح 1926–1986; sources += source/tdv-subhi-es-salih; born 1926 cited (same year); died 1986 -> 1986-10-07 (hijri 1407-02-02 derived)
2026-12-01 | web-tdv-3 | mustafa-lutfi-al-manfaluti <- TDV 'MENFELÛTÎ, Mustafa Lutfî' (İsmail Durmuş, vol. 29, https://islamansiklopedisi.org.tr/menfeluti-mustafa-lutfi); identity: heading MENFELÛTÎ, Mustafa Lutfî مصطفى لطفي المنفلوطي (1876-1924); our label مصطفى لطفي المنفلوطي 1876–1924; sources += source/tdv-menfeluti-mustafa-lutfi; born 1876 cited (same year); died 1924 -> 1924-07-12 (hijri 1342-12-09 derived); born_in place/manfalut; died_in place/cairo
2026-12-01 | web-tdv-3 | abul-hasan-ali-nadwi <- TDV 'NEDVÎ, Ebü’l-Hasan' (Abdulhamit Birışık, vol. 32, https://islamansiklopedisi.org.tr/nedvi-ebul-hasan); identity: heading NEDVÎ, Ebü'l-Hasan أبو الحسن الندوي (1914-1999), Indian scholar; our label أبو الحسن الندوي 1914–1999; sources += source/tdv-nedvi-ebul-hasan; born 1914 -> 1914-11-24 (hijri 1333-01-06 from article); died 1999 -> 1999-12-31 (hijri 1420-09-23 from article)
2026-12-01 | web-tdv-3 | muhammad-nasiruddin-al-albani <- TDV 'NÂSIRÜDDİN el-ELBÂNÎ' (İbrahim Hatiboğlu, vol. 32, https://islamansiklopedisi.org.tr/nasiruddin-el-elbani); identity: heading NÂSIRÜDDİN el-ELBÂNÎ ناصر الدين الألباني (1914-1999), hadith scholar; our label محمد ناصر الدين الألباني 1914–1999; sources += source/tdv-nasiruddin-el-elbani; born 1914 cited (same year); died 1999 -> 1999-10-02 (hijri 1420-06-21 derived); born_in place/shkodra; died_in place/amman
2026-12-01 | web-tdv-3 | khalil-ahmad-saharanpuri <- TDV 'SEHÂRENPÛRÎ, Halîl Ahmed' (Mehmet Özşenel, vol. 36, https://islamansiklopedisi.org.tr/seharenpuri-halil-ahmed); identity: heading SEHÂRENPÛRÎ, Halîl Ahmed خليل أحمد السهارنپوري (1852-1927); our label خليل أحمد السهارنفوري 1852–1927; Badhl al-majhud named in both; sources += source/tdv-seharenpuri-halil-ahmed; born 1852 -> 1852-12 (hijri 1269-02 from article); died 1927 -> 1927-10-12 (hijri 1346-04-15 from article); born_in place/nanauta; died_in place/medina
2026-12-01 | web-tdv-4 | hashim-al-baghdadi <- TDV 'HÂŞİM MUHAMMED el-BAĞDÂDÎ' (Yûsuf Zennûn, vol. 16, https://islamansiklopedisi.org.tr/hasim-muhammed-el-bagdadi); identity: heading HÂŞİM MUHAMMED el-BAĞDÂDÎ هاشم محمد البغدادي (1917-1973), calligrapher; our label هاشم البغدادي 1917–1973; sources += source/tdv-hasim-muhammed-el-bagdadi; born 1917 cited (same year); died 1973 -> 1973-04-30 (hijri 1393-03-27 derived); born_in place/baghdad; buried_in place/baghdad
2026-12-01 | web-tdv-4 | abduh-al-rajihi <- TDV 'RÂCİHÎ, Abduh' (Ömer İshakoğlu, supplement vol. 2, https://islamansiklopedisi.org.tr/racihi-abduh); identity: heading RÂCİHÎ, Abduh عبده الراجحي (1937-2010), Egyptian linguist; our label عبده الراجحي, died 2010 (agrees); al-Tatbiq al-sarfi named in both; sources += source/tdv-racihi-abduh; born added 1937 (year, from article heading); died 2010 -> 2010-04-26 (hijri 1431-05-12 derived); died_in place/alexandria
2026-12-01 | web-tdv-4 | ali-al-jarim <- TDV 'CÂRİM, Ali' (İsmail Durmuş, supplement vol. 1, https://islamansiklopedisi.org.tr/carim-ali); identity: heading CÂRİM, Ali علي الجارم (1881-1949); our label علي الجارم, died 1949 (agrees); al-Balagha al-wadiha named in both; sources += source/tdv-carim-ali; born added 1881 (year, from article heading); died 1949 -> 1949-02-08 (hijri 1368-04-09 derived); born_in place/rashid
2026-12-01 | web-tdv-4 | abd-al-aziz-al-duri <- TDV 'DÛRÎ, Abdülazîz' (Cengiz Tomar, supplement vol. 1, https://islamansiklopedisi.org.tr/duri-abdulaziz); identity: heading DÛRÎ, Abdülazîz عبد العزيز الدوري (1919-2010), Iraqi historian; our label عبد العزيز الدوري 1919–2010; sources += source/tdv-duri-abdulaziz; born 1919 cited (same year); died 2010 -> 2010-11-19 (hijri 1431-12-12 derived); died_in place/amman
2026-12-01 | web-tdv-4 | habib-al-rahman-al-azami <- TDV 'A‘ZAMÎ, Habîbürrahman' (Mehmet Özşenel, supplement vol. 1, https://islamansiklopedisi.org.tr/azami-habiburrahman); identity: heading A'ZAMÎ, Habîbürrahman حبيب الرحمن الأعظمى (1901-1992), Indian hadith scholar; our label حبيب الرحمن الأعظمي 1901–1992; sources += source/tdv-azami-habiburrahman; born 1901 cited (same year); died 1992 -> 1992-03-15 (hijri 1412-09-11 derived); born_in place/mau
2026-12-01 | web-tdv-5 | malik-ibn-anas <- TDV 'MÂLİK b. ENES' (Ahmet Özel, vol. 27, https://islamansiklopedisi.org.tr/malik-b-enes); identity: own QID Q312299 carries TDV id malik-b-enes; heading MÂLİK b. ENES مالك بن أنس (ö. 179/795), imam of the Maliki school; our label مالك بن أنس, died 795 / 179 AH (agrees); sources += source/tdv-malik-b-enes; born 0711~ kept; article's reading noted; died 0795~ cited (article agrees); died_in place/medina cited; buried_in place/al-baqi cited
2026-12-01 | web-tdv-5 | aisha <- TDV 'ÂİŞE' (Mustafa Fayda, vol. 2, https://islamansiklopedisi.org.tr/aise); identity: own QID Q4730963 carries TDV id aise; heading ÂİŞE عائشة, Âişe bint Ebî Bekr es-Sıddîk (ö. 58/678), daughter of Abu Bakr and wife of the Prophet; our label عائشة بنت أبي بكر, died 678 / 58 AH (agrees); sources += source/tdv-aise; born 0613~ kept; article's reading noted; died 0678-07 cited (article agrees); born_in place/mecca cited; died_in place/medina cited
2026-12-01 | web-tdv-5 | heraclius <- TDV 'HERAKLEİOS' (Işın Demirkent, vol. 17, https://islamansiklopedisi.org.tr/herakleios); identity: own QID Q41852 carries TDV id herakleios; heading HERAKLEİOS, Byzantine emperor (610-641); article: born 575, died 11 February 641; our label هرقل / Heraclius, born 575, died 641-02-11 (agrees); sources += source/tdv-herakleios; born 0575~ cited (article agrees); died 0641-02-11 cited (article agrees)
2026-12-01 | web-tdv-5 | sulayman-al-qanuni <- TDV 'SÜLEYMAN I' (Feridun Emecen and Coşkun Ak, vol. 38, https://islamansiklopedisi.org.tr/suleyman-i); identity: own QID Q8474 carries TDV id suleyman-i; heading SÜLEYMAN I سليمان (ö. 974/1566), Ottoman sultan known as Kanuni (1520-1566); our label سليمان القانوني, died 1566 / 974 AH (agrees); sources += source/tdv-suleyman-i; born 1494~ kept; article's reading noted; died 1566 cited (article agrees); born_in place/trabzon cited; died_in place/szigetv-r cited
2026-12-01 | web-tdv-5 | qadi-abd-al-jabbar <- TDV 'KĀDÎ ABDÜLCEBBÂR' (Metin Yurdagür, İlyas Çelebi, Tahsin Görgün and Mustafa Sinanoğlu, vol. 24, https://islamansiklopedisi.org.tr/kadi-abdulcebbar); identity: own QID Q3773706 carries TDV id kadi-abdulcebbar; heading KĀDÎ ABDÜLCEBBÂR القاضي عبد الجبّار, Abdülcebbâr b. Ahmed el-Hemedânî (ö. 415/1025), Basran Mu'tazili theologian and Shafi'i jurist; our label القاضي عبد الجبار, died 1025 (agrees); sources += source/tdv-kadi-abdulcebbar; born 935~ kept; article's reading noted; died hijri 0415 added (as printed); died 1025 cited (article agrees); died_in place/rayy cited; buried_in place/rayy
2026-12-01 | web-tdv-5 | abdullah-ibn-abbas <- TDV 'ABDULLAH b. ABBAS' (İsmail Lütfi Çakan and Muhammed Eroğlu, vol. 1, https://islamansiklopedisi.org.tr/abdullah-b-abbas); identity: own QID Q423600 carries TDV id abdullah-b-abbas; heading ABDULLAH b. ABBAS عبد الله بن العبّاس (ö. 68/687-88), Companion and authority in tafsir and fiqh; our label عبد الله بن عباس, died 688 (agrees); sources += source/tdv-abdullah-b-abbas; born 0619~ cited (article agrees); died hijri 0068 added (as printed); died 0688~ cited (article agrees); born_in place/mecca cited; died_in place/taif cited
2026-12-01 | web-tdv-5 | yahya-ibn-yahya-al-laythi <- TDV 'YAHYÂ b. YAHYÂ el-LEYSÎ' (Ali Hakan Çavuşoğlu, vol. 43, https://islamansiklopedisi.org.tr/yahya-b-yahya-el-leysi); identity: own QID Q8046936 carries TDV id yahya-b-yahya-el-leysi; heading YAHYÂ b. YAHYÂ el-LEYSÎ يحيى بن يحيى الليثي (ö. 234/849), Andalusian Maliki jurist, transmitter of al-Muwatta'; our label يحيى بن يحيى الليثي, died 234 AH (agrees); sources += source/tdv-yahya-b-yahya-el-leysi; born 0152 kept; article's reading noted; died edtf 0849 added (as printed); died 0234 cited (article agrees)
2026-12-01 | web-tdv-5 | abu-sufyan-ibn-harb <- TDV 'EBÛ SÜFYÂN' (İrfan Aycan, vol. 10, https://islamansiklopedisi.org.tr/ebu-sufyan) [existing source record reused]; identity: own QID Q335430 carries TDV id ebu-sufyan; heading EBÛ SÜFYÂN أبو سفيان, Sahr b. Harb (ö. 31/651-52), Qurayshi chief and Companion; our label أبو سفيان بن حرب, died 654 / 34 AH debated (the article lists 34 among the reported years); sources += source/tdv-ebu-sufyan; born 0560~ kept; article's reading noted; died 0654 kept; article's reading noted; born_in place/mecca cited; died_in place/medina
2026-12-01 | web-tdv-5 | zayd-ibn-aslam <- TDV 'ZEYD b. ESLEM' (Muhammed Fatih Kesler, vol. 44, https://islamansiklopedisi.org.tr/zeyd-b-eslem); identity: own QID Q6760236 carries TDV id zeyd-b-eslem; heading ZEYD b. ESLEM زيد بن أسلم (ö. 136/754), Successor scholar; our label زيد بن أسلم, died 753 (within one year; 136 AH runs from July 753 to June 754); sources += source/tdv-zeyd-b-eslem; died 0753 kept; article's reading noted
2026-12-01 | web-tdv-5 | hisham-ibn-urwa <- TDV 'HİŞÂM b. URVE' (M. Yaşar Kandemir, vol. 18, https://islamansiklopedisi.org.tr/hisam-b-urve); identity: own QID Q3785847 carries TDV id hisam-b-urve; heading HİŞÂM b. URVE هشام بن عروة (ö. 146/763), hadith-narrating Successor; our label هشام بن عروة, died 763 / 146 AH (agrees); sources += source/tdv-hisam-b-urve; born added 0680-10 / 0061-01 AH (month, from the article); died 0763~ cited (article agrees); born_in place/medina cited; died_in place/baghdad cited
2026-12-01 | web-tdv-6 | mehmed-iv-uthmani <- TDV 'MEHMED IV' (Abdülkadir Özcan, vol. 28, https://islamansiklopedisi.org.tr/mehmed-iv); identity: own QID Q170514 carries TDV id mehmed-iv; heading MEHMED IV محمد (ö. 1104/1693), Ottoman sultan (1648-1687); our label محمد الرابع, born 1642 / 1051 AH (article: 30 Ramadan 1051 / 2 January 1642, agrees); sources += source/tdv-mehmed-iv; born 1642~ cited (article agrees); died added 1693-01-06 / 1104-04-28 AH (day, from the article); born_in place/constantinople cited; died_in place/edirne cited; buried_in place/istanbul cited
2026-12-01 | web-tdv-6 | abu-jahl <- TDV 'EBÛ CEHİL' (Mehmet Ali Kapar, vol. 10, https://islamansiklopedisi.org.tr/ebu-cehil); identity: own QID Q334995 carries TDV id ebu-cehil; heading EBÛ CEHİL أبو جهل, Amr b. Hişâm el-Mahzûmî (ö. 2/624); our label أبو جهل, died 624 / 2 AH at Badr (agrees); sources += source/tdv-ebu-cehil; born 0570~ cited (article agrees); died 0624-03-13 cited (article agrees); born_in place/mecca cited; died_in place/badr cited
2026-12-01 | web-tdv-6 | khalid-ibn-al-walid <- TDV 'HÂLİD b. VELÎD' (Mustafa Fayda, vol. 15, https://islamansiklopedisi.org.tr/halid-b-velid); identity: own QID Q26918 carries TDV id halid-b-velid; heading HÂLİD b. VELÎD خالد بن الوليد (ö. 21/642), commander given the title Sayf Allah; our label خالد بن الوليد, died 642 / 21 AH (agrees); sources += source/tdv-halid-b-velid; born 0585~ cited (article agrees); died 0642 cited (article agrees); born_in place/mecca cited; died_in place/homs cited
2026-12-01 | web-tdv-6 | abdullah-ibn-masud <- TDV 'ABDULLAH b. MES‘ÛD' (İsmail Cerrahoğlu, vol. 1, https://islamansiklopedisi.org.tr/abdullah-b-mesud); identity: own QID Q423557 carries TDV id abdullah-b-mesud; heading ABDULLAH b. MES'ÛD عبد الله بن مسعود (ö. 32/652-53), early Muslim, founder of the Kufan schools of tafsir and fiqh; our label عبد الله بن مسعود, died 653 / 32 AH (agrees); sources += source/tdv-abdullah-b-mesud; died 0653~ cited (article agrees); died_in place/medina cited; buried_in place/al-baqi
2026-12-01 | web-tdv-6 | muhammad-mutawalli-al-shaarawi <- TDV 'ŞA‘RÂVÎ' (Hilal Görgün, vol. 38, https://islamansiklopedisi.org.tr/saravi); identity: own QID Q4164538 carries TDV id saravi; heading ŞA'RÂVÎ الشعراوي (1911-1998), Egyptian scholar; article: born 15 April 1911, died 17 June 1998; our label محمد متولي الشعراوي, born 1911-04-15, died 1998-06-17 (agrees); sources += source/tdv-saravi; born 1911-04-15 cited (article agrees); died 1998-06-17 cited (article agrees); died_in place/cairo
2026-12-01 | web-tdv-6 | amr-ibn-al-as <- TDV 'AMR b. ÂS' (Ahmet Önkal, vol. 3, https://islamansiklopedisi.org.tr/amr-b-as); identity: own QID Q314781 carries TDV id amr-b-as; heading AMR b. ÂS عمرو بن العاص (ö. 43/664), Companion, conqueror of Egypt; our label عمرو بن العاص, died 663 (within one year; 43 AH runs from April 663 to April 664); sources += source/tdv-amr-b-as; died hijri 0043 added (as printed); died 0663~ cited (article agrees); born_in place/mecca cited; died_in place/misr cited
2026-12-01 | web-tdv-6 | murad-iii-uthmani <- TDV 'MURAD III' (Bekir Kütükoğlu, vol. 31, https://islamansiklopedisi.org.tr/murad-iii); identity: own QID Q159934 carries TDV id murad-iii; heading MURAD III مراد (ö. 1003/1595), Ottoman sultan (1574-1595); our label مراد الثالث, died 1595-01-16 (article 17 January 1595, same year); sources += source/tdv-murad-iii; born added 1546-07-04 / 0953-05-05 AH (day, from the article); died 1595-01-16 kept; article's reading noted; buried_in building/hagia-sophia
2026-12-01 | web-tdv-6 | utba-ibn-rabia <- TDV 'UTBE b. REBÎA' (Adnan Demircan, vol. 42, https://islamansiklopedisi.org.tr/utbe-b-rebia); identity: own QID Q3457432 carries TDV id utbe-b-rebia; heading UTBE b. REBÎA عتبة بن ربيعة (ö. 2/624), a leader of the Meccan polytheists; our label عتبة بن ربيعة, died 624 / 2 AH at Badr (agrees); sources += source/tdv-utbe-b-rebia; died 0624-03-13 cited (article agrees); died_in place/badr cited
2026-12-01 | web-tdv-6 | saad-ibn-abi-waqqas <- TDV 'SA‘D b. EBÛ VAKKĀS' (İbrahim Hatiboğlu, volume not shown on the web page, https://islamansiklopedisi.org.tr/sad-b-ebu-vakkas); identity: own QID Q380184 carries TDV id sad-b-ebu-vakkas; heading SA'D b. EBÛ VAKKĀS سعد بن أبي وقّاص (ö. 55/675), Companion among the ten promised Paradise, commander; our label سعد بن أبي وقاص, died 674 (within one year; 55 AH runs from November 674 to November 675); sources += source/tdv-sad-b-ebu-vakkas; born 0595~ kept; article's reading noted; died hijri 0055 added (as printed); died 0674~ cited (article agrees); born_in place/mecca cited; buried_in place/al-baqi
2026-12-01 | web-tdv-6 | abu-talib <- TDV 'EBÛ TÂLİB' (Ethem Ruhi Fığlalı, vol. 10, https://islamansiklopedisi.org.tr/ebu-talib); identity: own QID Q297913 carries TDV id ebu-talib; heading EBÛ TÂLİB أبو طالب, Abdümenâf b. Abdilmuttalib (ö. 620), the Prophet's uncle; our label أبو طالب بن عبد المطلب, died 619 (within one year); sources += source/tdv-ebu-talib; born 0535~ cited (article agrees); died 0619~ cited (article agrees); died_in place/mecca cited
2026-12-01 | web-tdv-7 | bilal-ibn-rabah <- TDV 'BİLÂL-i HABEŞÎ' (Mustafa Fayda, vol. 6, https://islamansiklopedisi.org.tr/bilal-i-habesi); identity: own QID Q493136 carries TDV id bilal-i-habesi; heading BİLÂL-i HABEŞÎ بلال الحبشي, Bilâl b. Rebâh (ö. 20/641), the Prophet's first muezzin; our label بلال بن رباح, died 640 / 20 AH (Hijri year agrees); sources += source/tdv-bilal-i-habesi; born 0580~ cited (article agrees); died 0640 cited (article agrees); buried_in place/bab-al-saghir-cemetery cited
2026-12-01 | web-tdv-7 | abd-al-hamid-ii-uthmani <- TDV 'ABDÜLHAMİD II' (Cevdet Küçük, vol. 1, https://islamansiklopedisi.org.tr/abdulhamid-ii); identity: own QID Q134817 carries TDV id abdulhamid-ii; heading ABDÜLHAMİD II عبد الحميد (1842-1918), Ottoman sultan (1876-1909); our label عبد الحميد الثاني, born 1842, died 1918 (agree); sources += source/tdv-abdulhamid-ii; born 1842 -> 1842-09-21 (day; hijri 1258-08-15 derived); born 1842 cited (article agrees); died 1918 -> 1918-02-10 (day; hijri 1336-04-28 derived); died 1918 cited (article agrees)
2026-12-01 | web-tdv-7 | murad-iv-uthmani <- TDV 'MURAD IV' (Ziya Yılmazer and Nuri Özcan, vol. 31, https://islamansiklopedisi.org.tr/murad-iv); identity: own QID Q174762 carries TDV id murad-iv; heading MURAD IV مراد (ö. 1049/1640), Ottoman sultan (1623-1640); our label مراد الرابع, born 1612, died 1640 (agree); sources += source/tdv-murad-iv; born 1612 -> 1612-07-27 (day; hijri 1021-05-28 as printed); born 1612 cited (article agrees); died 1640 -> 1640-02-08 (day; hijri 1049-10-15 as printed); died 1640 cited (article agrees)
2026-12-01 | web-tdv-7 | abu-ubayda-ibn-al-jarrah <- TDV 'EBÛ UBEYDE b. CERRÂH' (Ahmet Önkal, vol. 10, https://islamansiklopedisi.org.tr/ebu-ubeyde-b-cerrah); identity: own QID Q747731 carries TDV id ebu-ubeyde-b-cerrah; heading EBÛ UBEYDE b. CERRÂH أبو عبيدة بن الجرّاح (ö. 18/639), commander among the ten promised Paradise; our label أبو عبيدة بن الجراح, died 639 / 18 AH (agrees); sources += source/tdv-ebu-ubeyde-b-cerrah; born 0583~ cited (article agrees); died 0639 cited (article agrees); born_in place/mecca cited
2026-12-01 | web-tdv-7 | zubayr-ibn-al-awwam <- TDV 'ZÜBEYR b. AVVÂM' (Mehmet Efendioğlu, vol. 44, https://islamansiklopedisi.org.tr/zubeyr-b-avvam); identity: own QID Q293565 carries TDV id zubeyr-b-avvam; heading ZÜBEYR b. AVVÂM الزبير بن العوّام (ö. 36/656), early Muslim among the ten promised Paradise; our label الزبير بن العوام, died 656 / 36 AH (agrees); sources += source/tdv-zubeyr-b-avvam; born 0594~ cited (article agrees); died 0656-12 cited (article agrees); born_in place/mecca cited
2026-12-01 | web-tdv-7 | abu-dharr-al-ghifari <- TDV 'EBÛ ZER el-GIFÂRÎ' (Abdullah Aydınlı, vol. 10, https://islamansiklopedisi.org.tr/ebu-zer-el-gifari); identity: own QID Q1029610 carries TDV id ebu-zer-el-gifari; heading EBÛ ZER el-GIFÂRÎ أبو ذرّ الغفاري, Cündeb b. Cünâde (ö. 32/653); our label أبو ذر الغفاري, died 652 / 32 AH (Hijri year agrees); sources += source/tdv-ebu-zer-el-gifari; died 0652 kept; article's reading noted; died_in place/al-rabadha cited
2026-12-01 | web-tdv-7 | hamza <- TDV 'HAMZA' (Hüseyin Algül, vol. 15, https://islamansiklopedisi.org.tr/hamza); identity: own QID Q770033 carries TDV id hamza; heading HAMZA حمزة, Hamza b. Abdilmuttalib (ö. 3/625), the Prophet's uncle, martyr of Uhud; our label حمزة بن عبد المطلب, died 625 / 3 AH (agrees); sources += source/tdv-hamza; born 0568~ kept; article's reading noted; died 0625-03 cited (article agrees); born_in place/mecca cited
2026-12-01 | web-tdv-7 | ibn-qayyim-al-jawziyya <- TDV 'İBN KAYYİM el-CEVZİYYE' (H. Yunus Apaydın and Yusuf Şevki Yavuz, vol. 20, https://islamansiklopedisi.org.tr/ibn-kayyim-el-cevziyye); identity: own QID Q119679 carries TDV id ibn-kayyim-el-cevziyye; heading İBN KAYYİM el-CEVZİYYE ابن قيّم الجوزيّة (ö. 751/1350), Hanbali scholar; article: born 7 Safar 691 (29 January 1292), died 13 Rajab 751 (16 September 1350); our label ابن قيم الجوزية, same days; sources += source/tdv-ibn-kayyim-el-cevziyye; born 1292-01-29 cited (article agrees); died 1350-09-16~ cited (article agrees); born_in place/damascus cited; died_in place/damascus cited; buried_in place/bab-al-saghir-cemetery cited
2026-12-01 | web-tdv-7 | zayd-ibn-thabit <- TDV 'ZEYD b. SÂBİT' (Bünyamin Erul, volume not shown on the web page, https://islamansiklopedisi.org.tr/zeyd-b-sabit); identity: own QID Q144302 carries TDV id zeyd-b-sabit; heading ZEYD b. SÂBİT زيد بن ثابت (ö. 45/665 [?]), Companion; our label زيد بن ثابت, died 665 / 45 AH (agrees, but the heading marks the date uncertain); sources += source/tdv-zeyd-b-sabit; born 0611~ cited (article agrees); died 0665 kept; article's reading noted; born_in place/medina cited
2026-12-01 | web-tdv-7 | abbas-ibn-abd-al-muttalib <- TDV 'ABBAS' (the DİA editors, vol. 1, https://islamansiklopedisi.org.tr/abbas--sahabi); identity: own QID Q293599 carries TDV id abbas--sahabi; heading ABBAS العبّاس, el-Abbâs b. Abdilmuttalib (ö. 32/653), the Prophet's uncle; our label العباس بن عبد المطلب, died 653 (agrees; our Hijri 33~ differs by one); sources += source/tdv-abbas-sahabi; born 0568~ cited (article agrees); died 0653~ cited (article agrees); died_in place/medina cited
2026-12-01 | web-tdv-8 | abd-al-majid-i-uthmani <- TDV 'ABDÜLMECİD' (Cevdet Küçük, vol. 1, https://islamansiklopedisi.org.tr/abdulmecid); identity: own QID Q174772 carries TDV id abdulmecid; heading ABDÜLMECİD عبد المجيد (1823-1861), Ottoman sultan (1839-1861); our label عبد المجيد الأول, born 1823, died 1861 (agree); sources += source/tdv-abdulmecid; born 1823 -> 1823-04-25 (day; hijri 1238-08-13 derived); born 1823 cited (article agrees); died 1861 -> 1861-06-25 (day; hijri 1277-12-16 derived); died 1861 cited (article agrees); born_in place/istanbul
2026-12-01 | web-tdv-8 | jafar-ibn-abi-talib <- TDV 'CA‘FER b. EBÛ TÂLİB' (Ahmet Önkal, vol. 6, https://islamansiklopedisi.org.tr/cafer-b-ebu-talib); identity: own QID Q1147498 carries TDV id cafer-b-ebu-talib; heading CA'FER b. EBÛ TÂLİB جعفر بن أبي طالب (ö. 8/629), the Prophet's cousin, a commander at Mu'ta; our label جعفر بن أبي طالب, died 629 / 8 AH (agrees); sources += source/tdv-cafer-b-ebu-talib; born 0590~ cited (article agrees); died 0629-09 cited (article agrees); born_in place/mecca cited; died_in place/mutah cited
2026-12-01 | web-tdv-8 | ibn-kathir <- TDV 'İBN KESÎR, Ebü’l-Fidâ' (Abdülkerim Özaydın, vol. 20, https://islamansiklopedisi.org.tr/ibn-kesir-ebul-fida); identity: own QID Q369690 carries TDV id ibn-kesir-ebul-fida; heading İBN KESÎR, Ebü'l-Fidâ أبو الفداء ابن كثير (ö. 774/1373), historian, exegete, hadith scholar and Shafi'i jurist; our label ابن كثير, died 1373 / 774 AH (agrees); sources += source/tdv-ibn-kesir-ebul-fida; born 1302~ cited (article agrees); died 1373-02 cited (article agrees); born_in place/busra cited; died_in place/damascus cited
2026-12-01 | web-tdv-8 | al-ghazali-abu-hamid <- TDV 'GAZZÂLÎ' (Mustafa Çağrıcı, M. Sait Özervarlı, İbrahim Kâfi Dönmez, Süleyman Uludağ and H. Bekir Karlığa, vol. 13, https://islamansiklopedisi.org.tr/gazzali); identity: own QID Q9546 carries TDV id gazzali; heading GAZZÂLÎ الغزّالي, Ebû Hâmid Muhammed b. Muhammed el-Gazzâlî et-Tûsî (ö. 505/1111); our label أبو حامد الغزالي, born 1058, died 1111 / 505 AH (agree); sources += source/tdv-gazzali; born hijri 0450 added (as printed); born 1058 cited (article agrees); died 1111~ cited (article agrees); born_in place/tus cited; buried_in place/tus
2026-12-01 | web-tdv-8 | selim-ii-uthmani <- TDV 'SELİM II' (Feridun Emecen, vol. 36, https://islamansiklopedisi.org.tr/selim-ii); identity: own QID Q161872 carries TDV id selim-ii; heading SELİM II سليم (ö. 982/1574), Ottoman sultan (1566-1574); our label سليم الثاني, born 1524, died 1574 / 982 AH (agree); sources += source/tdv-selim-ii; born 1524~ -> 1524-05-30 (day; hijri 0930-07-26 as printed); born 1524~ cited (article agrees); died 1574-12-15~ kept; article's reading noted; born_in place/istanbul cited
2026-12-01 | web-tdv-8 | abd-al-muttalib <- TDV 'ABDÜLMUTTALİB' (H. Ahmet Sezikli, vol. 1, https://islamansiklopedisi.org.tr/abdulmuttalib); identity: own QID Q380479 carries TDV id abdulmuttalib; heading ABDÜLMUTTALİB عبد المطّلب, Abdülmuttalib b. Hâşim (ö. 577), the Prophet's grandfather; our label عبد المطلب بن هاشم, died 578 (within one year); sources += source/tdv-abdulmuttalib; died 0578~ cited (article agrees); born_in place/medina cited; died_in place/mecca cited; buried_in place/jannat-al-mualla
2026-12-01 | web-tdv-8 | muadh-ibn-jabal <- TDV 'MUÂZ b. CEBEL' (M. Yaşar Kandemir, vol. 30, https://islamansiklopedisi.org.tr/muaz-b-cebel); identity: own QID Q1147464 carries TDV id muaz-b-cebel; heading MUÂZ b. CEBEL معاذ بن جبل (ö. 18/639), Companion; our label معاذ بن جبل, died 639 / 18 AH (agrees); sources += source/tdv-muaz-b-cebel; born 0603~ cited (article agrees); died 0639 cited (article agrees); born_in place/medina cited
2026-12-01 | web-tdv-8 | hafsa <- TDV 'HAFSA' (M. Yaşar Kandemir, vol. 15, https://islamansiklopedisi.org.tr/hafsa); identity: own QID Q263791 carries TDV id hafsa; heading HAFSA حفصة, Hafsa bint Ömer (ö. 45/665 [?]), daughter of Umar and wife of the Prophet; our label حفصة بنت عمر, died 665 / 45 AH (agrees, but the heading marks the date uncertain); sources += source/tdv-hafsa; born 0605~ cited (article agrees); died 0665 kept; article's reading noted; born_in place/mecca cited
2026-12-01 | web-tdv-8 | al-suyuti <- TDV 'SÜYÛTÎ' (Halit Özkan, M. Suat Mertoğlu, Sedat Şensoy and Salih Sabri Yavuz, vol. 38, https://islamansiklopedisi.org.tr/suyuti); identity: own QID Q468432 carries TDV id suyuti; heading SÜYÛTÎ السيوطي, Celâlüddîn Abdurrahmân b. Ebî Bekr (ö. 911/1505); our label جلال الدين السيوطي, born 1445 / 849 AH, died 1505 / 911 AH (agree); sources += source/tdv-suyuti; born 1445~ -> 1445-10-03 (day; hijri 0849-07-01 as printed); born 1445~ cited (article agrees); died 1505~ -> 1505-10-18 (day; hijri 0911-05-19 as printed); died 1505~ cited (article agrees); born_in place/cairo cited; died_in place/cairo
2026-12-01 | web-tdv-8 | al-dhahabi <- TDV 'ZEHEBÎ' (Tayyar Altıkulaç, vol. 44, https://islamansiklopedisi.org.tr/zehebi); identity: own QID Q293554 carries TDV id zehebi; heading ZEHEBÎ الذهبي, Şemsüddîn Muhammed b. Ahmed (ö. 748/1348), hadith master, historian and Qur'an-reading scholar; our label شمس الدين الذهبي, died 3 Dhu al-Qa'da 748 / 4 February 1348 (same day); sources += source/tdv-zehebi; born 1274-10-05~ kept; article's reading noted; died 1348-02-04 cited (article agrees); born_in place/damascus cited; died_in place/damascus
2026-12-01 | web-tdv-8 | fix forward: sulayman-al-qanuni, abu-sufyan-ibn-harb, khalid-ibn-al-walid, abdullah-ibn-masud — full stop added between the earlier date note and the TDV reading appended in web-tdv-5/6 (text only, no value changed)
2026-12-01 | web-tdv-9 | sad-ibn-muadh <- TDV 'SA‘D b. MUÂZ' (Mehmet Efendioğlu, volume not shown on the web page, https://islamansiklopedisi.org.tr/sad-b-muaz); identity: own QID Q2002479 carries TDV id sad-b-muaz; heading SA'D b. MUÂZ سعد بن معاذ, Ebû Amr Sa'd b. Muâz el-Ensârî el-Evsî (ö. 5/627), a leader of the Ansar and Companion; our label سعد بن معاذ, died 627 / 5 AH (agrees); sources += source/tdv-sad-b-muaz; born added 0590 (year, from the article); died 0627~ cited (article agrees); born_in place/medina cited; buried_in place/al-baqi
2026-12-01 | web-tdv-9 | al-daraqutni <- TDV 'DÂREKUTNÎ' (İsmail Lütfi Çakan, vol. 8, https://islamansiklopedisi.org.tr/darekutni); identity: own QID Q3607438 carries TDV id darekutni; heading DÂREKUTNÎ الدارقطني, Ebü'l-Hasen Alî b. Ömer ed-Dârekutnî (ö. 385/995), hadith master and Qur'an-reading scholar; our label الدارقطني, born 918 / 306 AH, died 995 / 385 AH (agree); sources += source/tdv-darekutni; born 0918-11~ cited (article agrees); died 0995-11-08~ kept; article's reading noted; born_in place/baghdad cited; died_in place/baghdad cited
2026-12-01 | web-tdv-9 | ahmad-i-uthmani <- TDV 'AHMED I' (Mücteba İlgürel, vol. 2, https://islamansiklopedisi.org.tr/ahmed-i); identity: own QID Q114749 carries TDV id ahmed-i; heading AHMED I أحمد (ö. 1026/1617), Ottoman sultan (1603-1617); our label أحمد الأول, born 1590 / 998 AH, died 1617 / 1026 AH (agree); sources += source/tdv-ahmed-i; born 1590 cited (article agrees); died 1617 cited (article agrees); born_in place/manisa
2026-12-01 | web-tdv-9 | husayn-ibn-ali <- TDV 'HÜSEYİN' (Ethem Ruhi Fığlalı and İlyas Üzüm, vol. 18, https://islamansiklopedisi.org.tr/huseyin); identity: own QID Q112128 carries TDV id huseyin; heading HÜSEYİN الحسين, Ebû Abdillâh el-Hüseyn b. Alî b. Ebî Tâlib (ö. 61/680), the Prophet's grandson, younger son of Fatima and Ali; our label الحسين بن علي, born January 626 / 4 AH, died 10 Muharram 61 / 10 October 680 (agree); sources += source/tdv-huseyin; born 0626-01~ kept; article's reading noted; died 0680-10-10 cited (article agrees); born_in place/medina cited; died_in place/karbala cited
2026-12-01 | web-tdv-9 | sulayman-ii-uthmani <- TDV 'SÜLEYMAN II' (Abdülkadir Özcan, vol. 38, https://islamansiklopedisi.org.tr/suleyman-ii); identity: own QID Q172061 carries TDV id suleyman-ii; heading SÜLEYMAN II سليمان (ö. 1102/1691), Ottoman sultan (1687-1691); our label سليمان الثاني, born 1642 / 1052 AH (agrees); no death date held; sources += source/tdv-suleyman-ii; born 1642~ cited (article agrees); died added 1691-06-22 / 1102-09-25 AH (day, from the article)
2026-12-01 | web-tdv-9 | muhammad-ibn-sirin <- TDV 'İBN SÎRÎN' (Ahmet Yücel, vol. 20, https://islamansiklopedisi.org.tr/ibn-sirin); identity: own QID Q2620027 carries TDV id ibn-sirin; heading İBN SÎRÎN ابن سيرين, Ebû Bekr Muhammed b. Sîrîn el-Basrî (ö. 110/729), Successor, hadith and fiqh scholar known for dream interpretation; our label محمد بن سيرين, died 110 AH (agrees); sources += source/tdv-ibn-sirin; born added 0654 / 0034 AH (year, from the article); died 0728~ kept; article's reading noted; born_in place/basra
2026-12-01 | web-tdv-9 | sufyan-al-thawri <- TDV 'SÜFYÂN es-SEVRÎ' (Recep Özdirek, Ali Hakan Çavuşoğlu and Abdurrezzak Tek, vol. 38, https://islamansiklopedisi.org.tr/sufyan-es-sevri); identity: own QID Q205788 carries TDV id sufyan-es-sevri; heading SÜFYÂN es-SEVRÎ سفيان الثوري, Ebû Abdillâh Süfyân b. Saîd b. Mesrûk es-Sevrî el-Kûfî (ö. 161/778), imam of the fiqh school named after him, exegete, hadith scholar and ascetic; our label سفيان الثوري, born 96 AH, died 778 / 161 AH (agree); sources += source/tdv-sufyan-es-sevri; born 0715~ kept; article's reading noted; died 0778~ cited (article agrees); died_in place/basra
2026-12-01 | web-tdv-9 | al-qurtubi <- TDV 'KURTUBÎ, Muhammed b. Ahmed' (Tayyar Altıkulaç, vol. 26, https://islamansiklopedisi.org.tr/kurtubi-muhammed-b-ahmed); identity: own QID Q1151805 carries TDV id kurtubi-muhammed-b-ahmed; heading KURTUBÎ, Muhammed b. Ahmed محمد بن أحمد القرطبي, Ebû Abdillâh Muhammed b. Ahmed b. Ebî Bekr b. Ferh el-Kurtubî (ö. 671/1273), author of al-Jami' li-ahkam al-Qur'an; our label القرطبي صاحب الجامع لأحكام القرآن, died 9 Shawwal 671 / 29 April 1273 (same day); sources += source/tdv-kurtubi-muhammed-b-ahmed; died 1273-04-29 cited (article agrees); born_in place/cordoba cited; died_in place/munyat-ibn-al-khasib cited
2026-12-01 | web-tdv-9 | al-miqdad-ibn-amr <- TDV 'MİKDÂD b. AMR' (Mustafa Ertürk, vol. 30, https://islamansiklopedisi.org.tr/mikdad-b-amr); identity: own QID Q1112728 carries TDV id mikdad-b-amr; heading MİKDÂD b. AMR المقداد بن عمرو, Ebû Ma'bed el-Mikdâd b. Amr el-Kindî el-Behrânî (ö. 33/653), Companion; our label المقداد بن عمرو, died 33 AH (agrees); sources += source/tdv-mikdad-b-amr; died 0654~ kept; article's reading noted; died_in place/al-jurf cited; buried_in place/al-baqi
2026-12-01 | web-tdv-9 | shah-jahan-mughal <- TDV 'ŞAH CİHAN' (Azmi Özcan, vol. 38, https://islamansiklopedisi.org.tr/sah-cihan); identity: own QID Q83672 carries TDV id sah-cihan; heading ŞAH CİHAN شاه جهان (ö. 1076/1666), Mughal ruler (1628-1658); our label شاهجهان, born 1592, died 1666 (agree); sources += source/tdv-sah-cihan; born 1592 -> 1592-01-05 (day; hijri 1000-03-20 as printed); born 1592 cited (article agrees); died 1666 -> 1666-01-22 (day; hijri 1076-07-16 as printed); died 1666 cited (article agrees); born_in place/lahore; buried_in building/taj-mahal
2026-12-01 | web-tdv-10 | mustafa-ii-uthmani <- TDV 'MUSTAFA II' (Abdülkadir Özcan, vol. 31, https://islamansiklopedisi.org.tr/mustafa-ii); identity: own QID Q199659 carries TDV id mustafa-ii; heading MUSTAFA II مصطفى (ö. 1115/1703), Ottoman sultan (1695-1703); our label مصطفى الثاني, born 1664 / 1074 AH, died 1703 / 1115 AH (agree); sources += source/tdv-mustafa-ii; born 1664~ cited (article agrees); died 1703 cited (article agrees); born_in place/edirne cited
2026-12-01 | web-tdv-10 | suhayl-ibn-amr <- TDV 'SÜHEYL b. AMR' (Bünyamin Erul, vol. 38, https://islamansiklopedisi.org.tr/suheyl-b-amr); identity: own QID Q1440361 carries TDV id suheyl-b-amr; heading SÜHEYL b. AMR سهيل بن عمرو, Ebû Yezîd Süheyl b. Amr el-Âmirî el-Kureşî (ö. 18/639), who signed the Hudaybiya treaty for Quraysh before accepting Islam, Companion; our label سهيل بن عمرو, died 18 AH (agrees); sources += source/tdv-suheyl-b-amr; died 0638 kept; article's reading noted
2026-12-01 | web-tdv-10 | abu-dawud-al-sijistani <- TDV 'EBÛ DÂVÛD es-SİCİSTÂNÎ' (M. Yaşar Kandemir, vol. 10, https://islamansiklopedisi.org.tr/ebu-davud-es-sicistani); identity: own QID Q336558 carries TDV id ebu-davud-es-sicistani; heading EBÛ DÂVÛD es-SİCİSTÂNÎ أبو داود السجستاني, Süleymân b. el-Eş'as es-Sicistânî (ö. 275/889), author of the Sunan among the Six Books, hadith scholar; our label أبو داود السجستاني, born 202 AH, died 16 Shawwal 275 (agree); sources += source/tdv-ebu-davud-es-sicistani; born 0817~ cited (article agrees); died 0889-02-19~ kept; article's reading noted; born_in place/sijistan cited; died_in place/basra cited
2026-12-01 | web-tdv-10 | al-baqillani <- TDV 'BÂKILLÂNÎ' (Şerafettin Gölcük, vol. 4, https://islamansiklopedisi.org.tr/bakillani); identity: own QID Q2608002 carries TDV id bakillani; heading BÂKILLÂNÎ الباقلّاني, Ebû Bekr el-Kādî Muhammed b. et-Tayyib el-Basrî el-Bâkıllânî (ö. 403/1013), Ash'ari theologian and Maliki jurist; our label أبو بكر الباقلاني, died 23 Dhu al-Qa'da 403 / 5 June 1013 (same day); sources += source/tdv-bakillani; died 1013-06-05 cited (article agrees); died_in place/baghdad cited
2026-12-01 | web-tdv-10 | khalid-ibn-said-ibn-al-as <- TDV 'HÂLİD b. SAÎD' (M. Yaşar Kandemir, vol. 15, https://islamansiklopedisi.org.tr/halid-b-said); identity: own QID Q1110702 carries TDV id halid-b-said; heading HÂLİD b. SAÎD خالد بن سعيد, Ebû Saîd Hâlid b. Saîd b. el-Âs el-Kureşî el-Ümevî (ö. 14/635 [?]), one of the first Muslims and a scribe of the Prophet; our label خالد بن سعيد بن العاص, died 13 AH debated (the heading marks its own date uncertain); sources += source/tdv-halid-b-said; died 0634 kept; article's reading noted
2026-12-01 | web-tdv-10 | uqba-ibn-abi-muayt <- TDV 'UKBE b. EBÛ MUAYT' (İsmail Yiğit, vol. 42, https://islamansiklopedisi.org.tr/ukbe-b-ebu-muayt); identity: own QID Q4120630 carries TDV id ukbe-b-ebu-muayt; heading UKBE b. EBÛ MUAYT عقبة بن أبي معيط, Ebü'l-Velîd Ukbe b. Ebî Muayt el-Ümevî (ö. 2/624); our label عقبة بن أبي معيط, died March 624 (agrees); sources += source/tdv-ukbe-b-ebu-muayt; died 0624-03 cited (article agrees)
2026-12-01 | web-tdv-10 | al-mutasim <- TDV 'MU‘TASIM-BİLLÂH' (Casim Avcı, vol. 31, https://islamansiklopedisi.org.tr/mutasim-billah); identity: own QID Q284550 carries TDV id mutasim-billah; heading MU'TASIM-BİLLÂH المعتصم بالله, Ebû İshâk Muhammed b. Hârûn er-Reşîd (ö. 227/842), Abbasid caliph (833-842); our label المعتصم بالله, born 796, died 842 (agree); sources += source/tdv-mutasim-billah; born hijri 0180 added (as printed); born 796 cited (article agrees); died hijri 0227 added (as printed); died 842 cited (article agrees); born_in place/baghdad; died_in place/samarra
2026-12-01 | web-tdv-10 | tughril-beg <- TDV 'TUĞRUL BEY' (Faruk Sümer, vol. 41, https://islamansiklopedisi.org.tr/tugrul-bey); identity: own QID Q144565 carries TDV id tugrul-bey; heading TUĞRUL BEY, Rüknüddîn Ebû Tâlib Tuğrul Bey Muhammed b. Mîkâîl b. Selçuk (ö. 455/1063), first ruler of the Great Seljuq state (1040-1063); our label طغرل بك, died 1063 / 455 AH (agrees); sources += source/tdv-tugrul-bey; born 0993~ kept; article's reading noted; died 1063~ -> 1063-09-04 (day; hijri 0455-09-08 as printed); died 1063~ cited (article agrees); born_in place/jand
2026-12-01 | web-tdv-10 | ibrahim-i-uthmani <- TDV 'İBRÂHİM' (Feridun Emecen, vol. 21, https://islamansiklopedisi.org.tr/ibrahim--padisah); identity: own QID Q168776 carries TDV id ibrahim--padisah; heading İBRÂHİM إبراهيم (ö. 1058/1648), Ottoman sultan (1640-1648); our label إبراهيم الأول, born 1615, died 1648 / 1058 AH (agree); sources += source/tdv-ibrahim-padisah; born 1615-11-05 kept; article's reading noted; died 1648 cited (article agrees)
2026-12-01 | web-tdv-10 | taqi-al-din-al-subki <- TDV 'SÜBKÎ, Takıyyüddin' (Bilal Aybakan, vol. 38, https://islamansiklopedisi.org.tr/subki-takiyyuddin); identity: own QID Q12202948 carries TDV id subki-takiyyuddin; heading SÜBKÎ, Takıyyüddin تقيّ الدين السبكي, Ebü'l-Hasen Takıyyüddîn Alî b. Abdilkâfî es-Sübkî (ö. 756/1355), Shafi'i scholar and mujtahid; our label تقي الدين السبكي, born 683 AH, died 3 Jumada al-Akhira 756 (agree); sources += source/tdv-subki-takiyyuddin; born 1284-04-11~ kept; article's reading noted; died 1355-06-16~ kept; article's reading noted; died_in place/cairo cited
2026-12-01 | web-tdv-11 | murad-ii-uthmani <- TDV 'MURAD II' (Halil İnalcık, vol. 31, https://islamansiklopedisi.org.tr/murad-ii); identity: own QID Q131394 carries TDV id murad-ii; heading MURAD II مراد (ö. 855/1451), Ottoman sultan (1421-1444, 1446-1451); our label مراد الثاني, born June 1404, died 1451 / 855 AH (agree); sources += source/tdv-murad-ii; born hijri 0806-12 added (as printed); born 1404-06 cited (article agrees); died 1451 -> 1451-02-03 (day; hijri 0855-01-01 as printed); died 1451 cited (article agrees); born_in place/amasya
2026-12-01 | web-tdv-11 | murad-v-uthmani <- TDV 'MURAD V' (Cevdet Küçük, vol. 31, https://islamansiklopedisi.org.tr/murad-v); identity: own QID Q199827 carries TDV id murad-v; heading MURAD V مراد (1840-1904), Ottoman sultan (1876); our label مراد الخامس, born 1840 / 25 Rajab 1256, died 1904 (agree); sources += source/tdv-murad-v; born 1840 cited (article agrees); died 1904~ cited (article agrees); buried_in building/new-mosque-istanbul cited
2026-12-01 | web-tdv-11 | al-malik-al-adil-ayyub <- TDV 'el-MELİKÜ’l-ÂDİL I' (Ramazan Şeşen, vol. 29, https://islamansiklopedisi.org.tr/el-melikul-adil-i); identity: own QID Q285133 carries TDV id el-melikul-adil-i; heading el-MELİKÜ'l-ÂDİL I الملك العادل, Ebû Bekr Seyfüddîn Muhammed b. Eyyûb b. Şâdî (ö. 615/1218), Ayyubid ruler (1200-1218); our label الملك العادل سيف الدين أبو بكر بن أيوب, born 1145 / 540 AH, died 7 Jumada al-Akhira 615 (agree); sources += source/tdv-el-melikul-adil-i; born 1145~ cited (article agrees); died 1218-08-20~ kept; article's reading noted; buried_in place/damascus cited
2026-12-01 | web-tdv-11 | al-sakhawi <- TDV 'SEHÂVÎ, Şemseddin' (Cengiz Tomar, vol. 36, https://islamansiklopedisi.org.tr/sehavi-semseddin); identity: own QID Q4120128 carries TDV id sehavi-semseddin; heading SEHÂVÎ, Şemseddin شمس الدين السخاوي, Ebü'l-Hayr Muhammed b. Abdirrahmân es-Sehâvî (ö. 902/1497), hadith scholar and historian; our label الحافظ شمس الدين السخاوي, born Rabi' al-Awwal 831, died Sha'ban 902 (agree); sources += source/tdv-sehavi-semseddin; born 1427/1428 cited (article agrees); died 1497-05-01~ kept; article's reading noted; born_in place/cairo cited; died_in place/medina cited
2026-12-01 | web-tdv-11 | ibn-asakir <- TDV 'İBN ASÂKİR, Ebü’l-Kāsım' (Mustafa Sabri Küçükaşcı and Cengiz Tomar, vol. 19, https://islamansiklopedisi.org.tr/ibn-asakir-ebul-kasim); identity: own QID Q565665 carries TDV id ibn-asakir-ebul-kasim; heading İBN ASÂKİR, Ebü'l-Kāsım أبو القاسم ابن عساكر, Alî b. el-Hasen ed-Dımaşkī eş-Şâfiî (ö. 571/1176), hadith master and historian known for Tarikh madinat Dimashq; our label ابن عساكر, born 499 AH, died 11 Rajab 571 / 25 January 1176 (same day); sources += source/tdv-ibn-asakir-ebul-kasim; born 1105~ cited (article agrees); died 1176-01-25 cited (article agrees); born_in place/damascus cited; buried_in place/bab-al-saghir-cemetery
2026-12-01 | web-tdv-11 | al-allama-al-hilli <- TDV 'HİLLÎ, İbnü’l-Mutahhar' (Mustafa Öz, vol. 18, https://islamansiklopedisi.org.tr/hilli-ibnul-mutahhar); identity: own QID Q290506 carries TDV id hilli-ibnul-mutahhar; heading HİLLÎ, İbnü'l-Mutahhar ابن المطهّر الحلّي, Cemâlüddîn el-Hasen b. Yûsuf İbnü'l-Mutahhar el-Hillî (ö. 726/1325), Shi'i scholar; our label العلامة الحلي, born 1250, died 1325 (agree); sources += source/tdv-hilli-ibnul-mutahhar; born hijri 0648 added (as printed); born 1250 cited (article agrees); died hijri 0726 added (as printed); died 1325 cited (article agrees); born_in place/hilla; died_in place/hilla; buried_in place/najaf
2026-12-01 | web-tdv-11 | yaqut-al-hamawi <- TDV 'YÂKŪT el-HAMEVÎ' (Casim Avcı, vol. 43, https://islamansiklopedisi.org.tr/yakut-el-hamevi); identity: own QID Q316364 carries TDV id yakut-el-hamevi; heading YÂKŪT el-HAMEVÎ ياقوت الحموي, Şihâbüddîn Yâkūt b. Abdillâh el-Hamevî er-Rûmî (ö. 626/1229), geographer, historian and man of letters known for Mu'jam al-buldan and Mu'jam al-udaba'; our label ياقوت الحموي, born 575 AH, died 20 Ramadan 626 / 12 August 1229 (same day); sources += source/tdv-yakut-el-hamevi; born 1179~ kept; article's reading noted; died 1229-08-12 cited (article agrees); born_in place/anatolia cited; died_in place/aleppo cited
2026-12-01 | web-tdv-11 | abdullah-ibn-abd-al-muttalib <- TDV 'ABDULLAH' (Bekir Topaloğlu, vol. 1, https://islamansiklopedisi.org.tr/abdullah); identity: own QID Q34408 carries TDV id abdullah; heading ABDULLAH عبد الله, Abdullāh b. Abdilmuttalib (ö. 569), the Prophet's father; our label عبد الله بن عبد المطلب, died about 570 (within one year); sources += source/tdv-abdullah; died 0570~ kept; article's reading noted; died_in place/medina cited
2026-12-01 | web-tdv-11 | ibn-fadl-allah-al-umari <- TDV 'İBN FAZLULLAH el-ÖMERÎ' (Abdülazîz el-Alevî, vol. 19, https://islamansiklopedisi.org.tr/ibn-fazlullah-el-omeri); identity: own QID Q2658869 carries TDV id ibn-fazlullah-el-omeri; heading İBN FAZLULLAH el-ÖMERÎ ابن فضل الله العمري, Şihâbüddîn Ahmed b. Yahyâ el-Ömerî (ö. 749/1349), Mamluk statesman, scholar of history and geography, man of letters; our label ابن فضل الله العمري, born 3 Shawwal 700, died 9 Dhu al-Hijja 749 (agree); sources += source/tdv-ibn-fazlullah-el-omeri; born 1301-06-12 kept; article's reading noted; died 1349-03-01 kept; article's reading noted; born_in place/damascus cited; died_in place/damascus cited
2026-12-01 | web-tdv-11 | jahangir-mughal <- TDV 'CİHANGİR' (Enver Konukçu, vol. 7, https://islamansiklopedisi.org.tr/cihangir); identity: own QID Q83653 carries TDV id cihangir; heading CİHANGİR, Ebü'l-Muzaffer Nûreddîn Muhammed Cihângîr b. Ekber (ö. 1037/1627), Mughal ruler (1605-1627); our label جهانكير, born 1569, died 1627 (agree); sources += source/tdv-cihangir; born 1569 cited (article agrees); died 1627 -> 1627-11-07 (day; hijri 1037-02-27 as printed); died 1627 cited (article agrees); born_in place/fatehpur-sikri cited; buried_in building/jahangir-tomb cited
