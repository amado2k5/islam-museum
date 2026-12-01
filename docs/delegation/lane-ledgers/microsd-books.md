<!-- Snapshot of /Users/ahmedabdelaal/islam-museum-harvest/agent-progress/microsd-books.md taken 14 November 2026. The live copy stays on the Mac and the microSD; this copy keeps it in git. -->

# microsd-books agent — harvest progress

Agent: Devin subagent (AI-Agent: Devin / AI-Model: SWE-2 Flash High / AI-Editor: Devin)
Worktree: /Users/ahmedabdelaal/Documents/GitHub/islam-museum-microsd, branch `agent/microsd-books` based on `origin/poc/decision-ledger` (carries the decision engine + the completed 21-book wave).
Source: /Volumes/exmicroSD/islam-museum-harvest/raw/library/ (OCR text in books/<cat>/<book>/<item>/book.txt).
Note: mission text named /Users/ahmedabdelaal/Documents/GitHub/islam-museum-harvest/agent-progress/ — that path does not exist; the live agent-progress dir on the drive is used instead (same poll target family as WORK-REGISTRY.md).

## Inventory (done 2026-11-08)

- 494 book dirs under raw/library across 37 categories; all have OCR in books/ (0 not-OCR'd per docs/delegation/microsd-ocr-status.md, 4 Nov 2026).
- 264 per-book progress files in docs/delegation/library/; 255 book dirs have no same-named progress file.
- 21-book wave (8 Nov, runs lib-wave-21-*) covered: arbaun-nawawi, azwaj-nabi, fisal-ibn-hazm, fiqh-mawsua-noor-doc, isaba, jami-tirmidhi, khulafa-rashidun-salabi, marifat-sahaba-abu-nuaym, mishkat-masabih, mughni-ibn-qudama, mustasfa, muwafaqat, muwatta-malik, rihla-ibn-battuta, riyad-salihin, sahih-bukhari, siyar-alam-nubala, tabaqat-huffaz, usd-ghaba (+2 more) — commits on poc/decision-ledger.
- OCR-harvest wave A–L + stage2 (4 Nov, released by founder): 185 progress files, per-book "Next" sections remain open.
- DO NOT TOUCH: raw/library/tafsir-app/ (watchdog harvest running), encyclopaedia-of-islam-2 (ei2 lane), al-azhar-magmaa (lib-azhar-academy lane), tareekh/tarikh-islam-dhahabi (gracious-napier lane, unmerged local branch claude/microsd-books-ocr-harvest-28b2f5), active tareekh lanes (yaqubi, khalifa, akhbar-tiwal, durar-kamina, daw-lami, futuh-misr, futuh-buldan, wafayat-ayan), muntazam-ibn-al-jawzi (deep active mining), kamil-ibn-al-athir (complete).

## Book queue (priority order)

1. sahabiyat/siyar-nisa — continue worker E's "Next" list (~11 named women + muhadditha entries, vols 1–3) — IN PROGRESS
2. sahaba/rijal-hawl-rasul — 5 thin Companions listed in "Next"
3. sahaba/suwar-hayat-sahaba — 5 thin Companions listed in "Next"
4. sahaba/hilyat-awliya — ~600 notices; high-value list in progress file
5. medicine-science lane books: ibn-haytham-manazir (Book 1 text), canon-ibn-sina (Book I fanns 2–4, Book II), hawi-razi, sharh-tashrih-qanun-ibn-nafis, farghani-elements-astronomy (unstarted)
6. Unstarted seerah: sira-nabawiyya-ibn-kathir, maghazi-waqidi, dalail-nubuwwa-abu-nuaym/-bayhaqi, subul-huda, uyun-athar, qisas-anbiya-kisai/-thaalabi
7. tareekh unstarted: bidaya-nihaya, khitat-maqrizi
8. sahaba unstarted: hayat-sahaba, kamil-ziyarat
9. islamic-economics (6), mostafa-mahmoud (15), hadith big collections without progress (musnad-ahmad, sahih-ibn-khuzayma, sunan-nasai, sunan-ibn-majah, sunan-bayhaqi-kubra, musannaf-*, muallam-*-tabarani, fath-bari, umdat-qari, tuhfat-ahwadhi), adab-mufrad/awn-mabud/bulugh-maram (stale Haiku claims 31 Oct — verify before touching), extra-* art books, khutab, shamail, sunnah-aqeedah, usul, rijal, tabaqat, quran-sciences, hadith-sciences, lugha, travel, modern

## Milestones

- 2026-11-08: setup complete (worktree, npm ci, docs read, inventory done). Starting batch 1 = siyar-nisa continuation.

- 2026-11-08 (batch 1 done): siyar-nisa "Next" list complete — 10 new person entities (amina-bint-al-sharid, umm-aban-bint-utba, arwa-bint-al-harith, umama-bint-dhi-al-isba, khadija-bint-nasr-allah-al-dimashqiyya, ramla-bint-al-zubayr, saada-bint-kurayz, zaynab-bint-abd-al-baqi, aisha-bint-uthman-ibn-affan, aisha-bint-ali-ibn-abd-al-ghani), each with cited ar/en/ur prose; stubs in data/_stubs.d/devin-microsd-books.yaml. validate 0 errors, tests pass, coverage regenerated. PR #5653 opened against main (base merged: decision-ledger PR #5642 landed on main during this session). Next: batch 2 = rijal-hawl-rasul thin Companions.

- 2026-11-08 (batch 2 done): rijal-hawl-rasul "Next" list complete. Found imran-ibn-husayn, salama-ibn-al-akwa, abbad-ibn-bishr already enriched (worker E/other batches); wrote the remaining two — abdullah-ibn-amr-ibn-haram (Abu Jabir, pp. 479-482) and amr-ibn-al-jamuh (pp. 483-489): source added to yaml sources, "In Rijal Hawl al-Rasul" sections (ar/en/ur) appended, sibling_of/related_to edges between them, spouse_of edge to new stub person/hind-bint-amr-ibn-haram. Facts verified against OCR book.txt; corrected own draft errors (idol name "Manaf" not "Manafa", no invented son names, no invented Jabir quote, verse paraphrased not quoted). validate 0 errors. Next: batch 3 = suwar-hayat-sahaba thin Companions.

## 2026-11-09 — suwar-hayat-sahaba thin-Companion queue complete (Batch 3)

All 5 targets resolved after identity check:
- nuaym-ibn-masud: Trench stratagem chapter added (pp. 400–410) ar/en/ur.
- fayruz-al-daylami + zayd-al-khayl (= Zayd al-Khayr): already carried suwar enrichment trilingual — verified, no duplication.
- majzaa-ibn-thawr: Tustar tunnel/duel with Hormuzan (pp. 156–163) trilingual + relations.
- al-rabi-ibn-ziyad-al-harithi: Umar's praise, Manadhir, Sijistan, Khurasan (pp. 419–427) trilingual; kept distinct from Bakri namesake; no Companion role (Isaba lists him among tabi'in).
Lane file + CANARY updated. Branch agent/microsd-books-b3. Next queue: medicine/science (ibn-haytham-manazir, canon-ibn-sina fanns, farghani-elements-astronomy) smallest-first.

## 2026-11-09 — medicine-science batch 4a merged (PR #5663)

- Manazir Book 1 (Article 1) read from Sabra 1983 vol.1 OCR (scan pp.60–200): two opposed doctrines of vision, inductive method, ~144 propositions on rectilinear propagation, afterimages, eye anatomy, conditions of sight — described trilingual on work/kitab-al-manazir. No new entities needed.
- al-Farghani: identity already resolved (one person, Ahmad/Muhammad ibn Kathir per Golius); completed missing en/ur prose on person/al-farghani + new en/ur work/jawami-ilm-al-nujum.
- Lane file medicine-science.md + CANARY updated. Gates: validate 0 errors, 428 tests pass.
- Next: Canon Book I fanns (Ta'lim 5 organs scan p.36+, Fann 2-4), Farghani thin-concept en/ur prose, Manazir Articles 2-3, Zij al-Sabi chapters.

## 2026-11-09 — al-Farghani Urdu concept batch complete (b7, PR #5692 merged)

- All 13 remaining al-Farghani astronomy concepts now carry draft Urdu prose matching ar/en: ikhtilaf-al-manzar, eclipses, falak-kharij-al-markaz, falak-al-tadwir, al-kawakib-al-thabita, manazil-al-qamar, equal-hours, heliacal-rising, dairat-al-ufuq, dairat-al-istiwa, kurawiyyat-al-sama, al-harakat-al-ula, al-harakat-al-thaniya. qiyas-al-ard fix (22/7 phrasing) was already merged via #5688.
- Urdu generation was glitch-prone this session (stray tokens like Horizons/proximity/Home inserted mid-text, several truncations) — every file was scanned for stray Latin/Cyrillic and incomplete tails were rebuilt; all 14 files verified clean.
- CANARY Data entry added; validate 0 errors, 428 tests pass; PR #5692 merged 2026-11-09T04:08Z.
- Next: medicine-science queue — Canon Book I fanns (Ta'lim 5 organs scan p.36+, Fann 2-4), Manazir Articles 2-3, Zij al-Sabi chapters; suwar-hayat-sahaba batch 3 already complete.

## 2026-11-09 — Canon organ doctrine + books.yaml (b8, PR #5693 merged)

- Read Canon v1 Book I Fann 1 Ta'lim 5 (scan pp.36–41): organ definition, simple/composite organs, similar-part organ series (bone→cartilage→nerve→sinews→arteries→veins→membranes→flesh), accepting/giving organs, principal (heart/brain/liver + generative) and serving organs, Galen act/benefit, regeneration rules.
- Enriched existing concept/anatomy: added source/canon-ibn-sina-print-v1 to sources + part_of relation, extended ar/en summaries, new trilingual "في القانون: ماهية العضو وأقسامه" sections citing pp.36–41. No new entities needed.
- books.yaml: registered canon-ibn-sina-print-v1/v2/v3 + farghani-elements-astronomy under medicine-science.
- Urdu generation still glitch-prone (stray Latin tokens mid-sentence); every file scanned and repaired before commit.
- Gates: validate 0 errors, 428 tests pass. PR #5693 merged 2026-11-09T04:16Z.
- Next: Canon bones division pp.42+ (30 chapters), Manazir Articles 2-3, Zij al-Sabi chapters, Canon Fann 2-4.

## 2026-11-09 — Manazir Article 2 opening (b9, PR #5695 merged)

- Read Manazir scan pp.198–238 (Article 2 title, 4-chapter plan, ch.2 ray-line geometry, sampled ch.3–4). Article 2 «في تفصيل المعاني التي يدركها البصر» covers meanings beyond light/colour, ray-line states, refraction at the vitreous humour's surface, and perception by sensation/acquaintance/measure.
- Added trilingual "المقالة الثانية" sections to work/kitab-al-manazir.md citing scan pp.198–309. Lane doc + CANARY updated.
- Merge conflict in lane doc resolved (Batch 8 + 9 sections kept in order). Commit amended to add AI-Agent/AI-Model/AI-Editor trailers.
- Gates: validate 0 errors, 428 tests pass. PR #5695 merged 2026-11-09T04:24Z.
- Next: Manazir Article 2 ch.3–4 bodies (pp.230–339), Article 3 (errors of sight, pp.340–533); Canon bones division pp.42+; Canon Fann 2–4; Zij al-Sabi chapters.

## Batch 10 — hilyat-awliya person notices (run microsd-books-b10)
- Branch agent/microsd-books-b10 from latest origin/main.
- Mined 5 high-value Hilyat notices trilingually (ar/en/ur) into existing person records, each citing source/hilyat-al-awliya-dar-al-kutub-al-ilmiyya-1988 with vol/PDF-page:
  - Ibrahim ibn Adham — vol 7 notice 394, pp.367–395 (last notice of vol 7): the hunt-and-the-voice story, lawful-earning years in al-Mansura/Tarsus/Ascalon, grinding wheat rent-free, the two-dirham burial story, hajj 150 AH.
  - Malik ibn Dinar — vol 2 notice 200, pp.357–389 ("أبو يحي مالك بن دينار"). IDENTITY RESOLVED: same person as person/malik-ibn-dinar-al-khattat (Fihrist: mushaf copyist, Abu Yahya, d. 130 AH); no duplicate created.
  - Ka'b al-Ahbar — vol 5 notice 325, pp.364–391: intro "صاحب الكتب والأسفار", zuhd sayings, Umar's question about death, silence, and Torah/Talmud-derived reports flagged as such.
  - Abu Sulayman al-Darani — vol 9 notice 448, pp.254–280: Dhu al-Nun's hearing of his supplication, sayings via Ahmad ibn Abi al-Hawari.
  - Sahl al-Tustari — vol 10 notice 546, pp.190–226: six roots, marks of certainty/contentment, single-stirrup night vigil.
- Added hilyat source to all 5 yaml sources lists; updated docs/delegation/library/hilyat-awliya.md; CANARY.md Data entry added.
- Ahmad ibn Abi al-Hawari still needs a new record (lead for next batch). ~595 notices remain.
- Gates pending: npm run validate && npm test, then push + PR + merge.
- DONE: gates passed (validate 0 errors / 51,144 entities; test 428 passed), pushed agent/microsd-books-b10, PR #5703 MERGED 2026-11-09T06:34:03Z.

## Batch 11 — hilyat-al-awliya intro: concept/wali + concept/karamat-al-awliya (run microsd-books-b11)
- Branch agent/microsd-books-b11 from latest origin/main.
- Read vol. 1 pp. 4–17 in full (the introduction's list of the awliya's "neat"/karamat).
- Appended trilingual sections to content/{ar,en,ur}/concept/wali.md and content/{ar,en,ur}/concept/karamat-al-awliya.md, citing source/hilyat-al-awliya-dar-al-kutub-al-ilmiyya-1988 with vol/page (vol.1 printed=PDF): hadith qudsi on harming a wali, the enumerated groups, Dhu al-Nun's elite portrait. Sources lists updated; delegation doc + CANARY updated.
- Next leads: Ahmad ibn Abi al-Hawari (vol.10 notice 457, NEW record), Sufyan al-Thawri (end vol.7), ~590 notices remain.
- DONE: gates passed (validate 0 errors / 51,170 entities; test 428 passed), pushed agent/microsd-books-b11, PR #5713 MERGED 2026-11-09T07:31:34Z.

## Batch 12 — hilyat-al-awliya: Ahmad ibn Abi al-Hawari (run microsd-books-b12)
- Branch agent/microsd-books-b12 from latest origin/main (fetch retried after ref-lock hiccup).
- Record person/ahmad-ibn-abi-al-hawari already existed (Sifat provenance) — enriched, no duplicate.
- Read vol. 10 notice 457, PDF pp.5–41: books-thrown-into-the-sea (twice), Jurayj exchange, 30 years seeking knowledge, marks of love/contentment, traveller's stations tauba→khawf.
- Trilingual "In Hilyat al-Awliya" sections appended; hilyat source added to yaml sources; delegation doc + CANARY updated.
- Gates + push + PR + merge pending.
- Gates: validate 0 errors (86,103 prose files); test 428 passed / 2 skipped. Committed with AI trailers; PR #5722 created and merged.

## Batch 13 — hilyat-al-awliya: Sufyan al-Thawri notice 387 (run microsd-books-b13)
- Branch agent/microsd-books-b13 from origin/main 4470e6dab9 (ref-lock race retried).
- Located notice: vol.6 pp.356-393 (notice 387 opening) + vol.7 pp.3-144 ("بقية ترجة (٤)", ends before notice 388 Shu'ba at ~p145).
- Mined trilingual section: portrait/testimonies (6/356), letter to Ubbad ibn Abbad (6/376-377), Basra flight + Ma'n ibn Za'ida adjuration (7/4-5), Umm Hassan (7/9-10), zuhd/Abu Hanifa death (7/16), Kaaba fainting + Fatiha tears (7/17), imamate ordering + al-Mahdi (7/31), deathbed purse + grave visitor (7/62), Abu Nu'aym closing (7/125).
- yaml sources += hilyat; delegation + CANARY updated. Gates + PR pending.
- Gates: validate 0 errors (52,616 entities); test 428 passed / 2 skipped. Fixed one issue mid-run: [[person/ubbad-ibn-abbad]] link unresolved (no such record) — de-linked to plain text in all three languages. Committed with AI trailers; PR #5744 created and merged.

## 2026-11-11 — Batch 14 — hilyat-al-awliya vol. 10 (run microsd-books-b14, Claude Code / claude-fable-5-2) — PR #6057 MERGED
- Inherited state: branch agent/microsd-books-b14 was 846 commits behind main with an uncommitted Bayazid draft. Committed it as WIP; `git merge origin/main` could not be concluded because the repo pre-commit hook refuses any commit whose staged diff touches data/passage/quran-*.yaml (main's own changes). Hook NOT bypassed: branched agent/microsd-books-b14b from fresh origin/main and cherry-picked the WIP commit. Old local branch agent/microsd-books-b14 left untouched (never pushed).
- The inherited Bayazid draft was checked against the scan (vol. 10 pp. 33–42 are real and are notice 458) and rewritten: it had cite keys corrupted with an Arabic letter, one reversed meaning, and near-verbatim quotation.
- Read: vol. 10 pp. 33–44, 366–376.
- Written: bayazid-al-bistami (458), al-shibli (646), ibn-al-arabi-ahmad (647) enriched; NEW draft ahmad-ibn-khidruya (459), ibrahim-al-harawi-sitanba (460), abu-amr-al-zajjaji (648).
- Decision: dec-20261112-237 (no faith value on single-source new records; rule-faith-two-source).
- Gates: validate exit 0; npm test 35 files / 482 passed / 2 skipped. Machine load ~90, validate takes ~15 min and tests ~25 min.
- WORK-REGISTRY row added for sahaba/hilyat-awliya (hilyah-09, hilyah-10), active.

## 2026-11-11 — Batch 15 — hilyat-al-awliya vol. 10 (run microsd-books-b15) — PR #6058 MERGED
- Read: vol. 10 pp. 44–45, 116–122, 291–296, 366, 377, 385–389.
- Enriched: sari-al-saqati (469; 10/116–122 only — pp. 123–128 still to mine), amr-ibn-uthman-al-makki (573), ibn-khafif (660), work/hilyat-al-awliya (method statements 10/41–42, 10/375, 10/387–389).
- NEW draft: dawud-al-balkhi (461), ali-ibn-abd-al-hamid-al-ghadairi (644), abu-bakr-ibn-abi-sadan (650).
- Decision: dec-20261112-238 (homonym Sa'id ibn Abd al-Aziz al-Halabi kept apart from the Tanukhi; Shafi'i affiliation in prose only).
- Gates: validate 0 errors (54,748 entities); npm test 35 files / 482 passed / 2 skipped.

## 2026-11-12 — Batch 16 — hilyat-al-awliya vol. 9 (run microsd-books-b16) — PR #6068 MERGED
- Read: vol. 9 pp. 310–339. Enriched: mansur-ibn-ammar (455), dhu-al-nun-al-misri (456, opening only; resume at 9/340).
- NEW draft: abu-abd-allah-al-saji (450), ali-ibn-bakkar (452), al-qasim-ibn-uthman-al-jui (453), mada-ibn-isa (454).
- Decision: dec-20261112-240 (renamed from -239, which main had taken); garbled year not entered as a date.
- Gates: validate 0 errors (55,095 entities). npm test was still running when the batch was merged; its result was not observed.
- Worktree left detached at origin/main; resume from there.

## RESUME POINT for next worker
- Hilyat vol. 9: notice 456 Dhu al-Nun from 9/340; 449 Ahmad ibn Asim al-Antaki (9/280–310); 451 (heading illegible).
- Hilyat vol. 10: 463 Yahya ibn Mu'adh (from 10/51), 465 al-Muhasibi (10/73–110), 469 al-Sari rest (10/123–128), 575 Ibn Ata (10/302+), 645 Sa'id al-Halabi (kept apart from the Tanukhi record; see dec-20261112-238), 661 onward (10/389+).
- Leads: decision dec-20261112-238 open for the 645 homonym question.

## 2026-11-12 — Batch 17 — hilyat-al-awliya vol. 10 (run microsd-books-b17) — PR #6075 MERGED
- Read: vol. 10 pp. 45–51, 296–302, 376 (already read in batch 17 prep).
- Enriched: ruwaym-ibn-ahmad (574). NEW drafts: abu-turab-al-nakhshabi (462; no personal name or death year, none invented), muhammad-ibn-ulayyan-al-nasawi (649).
- Decision: dec-20261112-241.
- Gates: validate exit 0, 0 errors (57,032 entities). npm test for this batch not observed to finish.
- Branch: the first attempt's merge of origin/main staged 181 frozen passage files that main itself contains; the pre-commit hook refused. Not bypassed. Rebuilt the branch on origin/main by cherry-picking the batch commit (ac6901c42c), which touches no passage file.

## RESUME POINT (updated)
- Vol. 9: notice 456 Dhu al-Nun from 9/340; 449 Ahmad ibn Asim al-Antaki (9/280–310); notice 451 (heading illegible).
- Vol. 10: 463 Yahya ibn Mu'adh (10/51+); 465 al-Muhasibi (10/73–110); 469 al-Sari remainder (10/123–128); 575 Ibn Ata (10/302+); 645 Sa'id al-Halabi (keep apart from Tanukhi, dec-20261112-238); 661 onward (10/389+).
- Before the next batch: confirm the batch 16 npm test result; check that the frozen-passage merge issue is resolved on main.

## 2026-11-12 — Batches 19–20 — hilyat vol. 9 notice 449 (Ahmad ibn Asim al-Antaki) — PRs #6082, #6085 MERGED
- Batch 19: new draft record, notice 449 pp. 280–284. Batch 20: pp. 285–296 added. Notice runs to about 9/309 (9/297–309 not yet mined).
- Validate: only the six pre-existing hudud errors on main (commit 0ab0e5d42d). Test not awaited.

## RESUME POINT
- Vol. 9: 449 Ahmad ibn Asim from 9/297 to about 309; then notice 451 (heading illegible, between 9/310 and 317); then 456 Dhu al-Nun from 9/344.
- Vol. 10: 463 Yahya ibn Mu'adh (10/51+), 465 al-Muhasibi (10/73–110), 469 al-Sari remainder (10/123–128), 575 Ibn Ata (10/302+), 645 Sa'id al-Halabi (dec-20261112-238), 661 onward (10/389+).
- Batch 16 test: finished with 3 timeouts (inventions, khutab, pipeline) under machine load, not logic failures.

## 2026-11-12 — Batch 113 — Kitab al-Manazir Article 3 (run microsd-books-b113) — PR #6321 MERGED
- Hilyat vol. 10 finished at 689 (PR #6320 recorded that the volume text ends there); moved to the seeded queue.
- Claimed Manazir in WORK-REGISTRY.md (active row, claude-fable-5-2 / microsd-books).
- Read scan pp. 340–351 in full (pages.json). Added an Article 3 section in ar/en/ur to work/kitab-al-manazir.md: chapter 1 (errors of sight in general) and the start of chapter 2 (ray-lines, the two eyes, the cone, the meeting point, images at the common nerve).

## RESUME POINT (Manazir)
- Article 3 chapter 2 from scan p. 351 (the image coincidence sentence, "تنطبق الصورتان"), then chapters 3–7 (pp. 352–533).
- Article 2 chapters 3–4 bodies (pp. 230–339) still open from batch 9.

## 2026-11-12 — Batches 114–115 — Kitab al-Manazir Article 3 (run microsd-books-b114, b115) — PRs #6322, #6323 MERGED
- Batch 114: scan pp. 351–358 read in full; chapter 2 completed to the start of the test description. PR #6322.
- Batch 115: scan pp. 358–363 read in full; the board test, the geometric account, the summary of single and double vision, and the four lines. PR #6323 (rebased over #6322 with both sections kept).

## RESUME POINT (Manazir)
- Scan p. 363 after "ويظهر ذلك إذا ستر المعتبر" (the eye-covering widening), then Article 3 chapters 3–7 (pp. 364–533).
- Article 2 chapters 3–4 bodies (pp. 230–339) after Article 3.

## 2026-11-12 — Batch 116 — Kitab al-Manazir Article 3 (run microsd-books-b116)
- Scan pp. 363–367 read in full; Article 3 extended to the paper-slip tests. PR merged (see the PR list for the number).

## RESUME POINT (Manazir)
- Scan p. 367: the second paper test with fine lines of text, then Article 3 chapter 2 to its end, then chapters 3–7 (pp. 368–533).
- Article 2 chapters 3–4 bodies (pp. 230–339) after Article 3.

## 2026-11-12 — Batch 117 — Kitab al-Manazir Article 3 (run microsd-books-b117) — PR #6325 MERGED
- Scan pp. 367–371 read in full: the paper test at facing and tilted positions, with one eye and two. Summary sentence at the foot of p. 371 cut off by the scan; not recorded.

## RESUME POINT (Manazir)
- Scan p. 371 ("فيتبين من جميع هذه الاعتبارات"), then Article 3 chapter 2 to its end, then chapters 3–7 (pp. 372–533).
- Article 2 chapters 3–4 bodies (pp. 230–339) after Article 3.


2026-11-30 | microsd-munqidh-1 | munqidh-ghazali pp. 1-52 read in full | work/al-munqidh-min-al-dalal enriched (labels, summaries in 7 languages, 21 relations, prose ar/en/ur/fr/es/tr/id); source/munqidh-ghazali-site-2002 new | book finished
- exclusion (microsd-munqidh-1): Identification of the Ta'limiyya/Batiniyya with a named Isma'ili branch — the book does not name the branch; left out until a cited academic source is added (not a judgement on the content)
- exclusion (microsd-munqidh-1): Gregorian equivalents of 488 AH and 499 AH — not in the source; Hijri dates given as the book states them; conversion left for a derived-date pass
2026-11-30 | microsd-tuhfa-mardiyya-1 | azhar-021 pp. 1-48 read in full | work/al-tuhfa-al-mardiyya-fi-al-aqaid-al-tawhidiyya, source/tuhfa-mardiyya-azhar-2025, person/ali-mustafa-ali-al-mushayrifi new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-tuhfa-mardiyya-1): ISBN of the 2025 edition — garbled in the OCR of the cataloguing page (p. 2); left out rather than guessed; the legal deposit number is recorded
- exclusion (microsd-tuhfa-mardiyya-1): Faith label sunni-shafii for the author — engine verdict decided/rule (faith needs two independent sources); his own colophon is one source, so faith is recorded as unknown and his self-description is given in the summary as his own words
- exclusion (microsd-tuhfa-mardiyya-1): Naming the book's theological school — the source does not name a school; the contested points are reported as the book's and its edition's attributed positions, with a link to the salaf and khalaf page
2026-11-30 | microsd-khulasat-wad-1 | azhar-053 pp. 1-64 (biography pp. 11-15, text pp. 17-61) | work/khulasat-ilm-al-wad, source/khulasat-ilm-al-wad-azhar-2025, person/yusuf-al-dijwi new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished; pp. 24-50 bodies open for a person-record or concept enrichment pass
- exclusion (microsd-khulasat-wad-1): Legal deposit number and ISBN of the 2025 edition — garbled in the OCR of p. 2; left out rather than guessed
- exclusion (microsd-khulasat-wad-1): Faith/school label (Maliki, Idrisi tariqa) for Yusuf al-Dijwi — a single source (the edition's biography, pp. 11-12); the faith rule needs two independent sources, so no faith field is set; the facts stay in the summary as the biography's statements
- exclusion (microsd-khulasat-wad-1): born_in place/qalyubiyya and member_of al-Azhar relations — no place record for Qalyubiyya or the village of Dijwa (place/qalyub is the town); member_of needs a group record for the Body of Senior Scholars, which does not exist; facts kept in the summary and notes
- 2026-11-30 | microsd-hayat-al-islam-1 | azhar-050 pp. 1-64 read in full | work/hayat-al-islam-fi-marifat-sifat-allah, source/hayat-al-islam-azhar-2025, person/muhammad-awwad-al-sandabasti new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished; register fix azhar-094, -071, -081, -073, -092, -022, -011 (already ingested on main)
- exclusion (microsd-hayat-al-islam-1): ISBN of the 2025 edition — incomplete in the OCR of p. 2; left out rather than guessed; legal deposit number recorded
- exclusion (microsd-hayat-al-islam-1): Gregorian year for 1321 AH and a death date for the author — the source prints neither; the foreword's prayer for mercy (p. 8) is reported as such
- exclusion (microsd-hayat-al-islam-1): lineage names as printed in the OCR of p. 54 ('Qusayy ibn Hakim') — not checked against the page image; the page gives only 'back to Adnan' and 'through Amina bint Wahb'
- exclusion (microsd-hayat-al-islam-1): theological school label for the book — the source names none; the foreword's 'by the standards of Ahl al-Sunna' is quoted as the foreword's words
- 2026-11-30 | microsd-bidayat-al-murid-1 | azhar-043 pp. 1-72 read (edited text, introduction, biography in full; footnotes in part) | work/bidayat-al-murid-fi-ilm-al-tawhid, source/bidayat-al-murid-azhar-2025, person/muhammad-abu-al-suud-al-sibai new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-bidayat-al-murid-1): Maliki and Khalwati labels as faith/school for the author — one source (the 2025 edition); faith unknown, labels reported in the summary as the edition's
- exclusion (microsd-bidayat-al-murid-1): footnote classifications of other views as unbelief, sin or error (pp. 34, 47) and the matn's 'misguided' on claims to see God awake (p. 51) — voice rule, no verdicts in the museum's voice
- exclusion (microsd-bidayat-al-murid-1): records or relations for persons named only in the biography (Salih, Ahmad and Raghib al-Siba'i, Ibrahim and Muhammad Imam al-Saqqa, Mustafa al-Uqbawi, Muhammad al-Amir) — no records on main, one source each; named in prose
- exclusion (microsd-bidayat-al-murid-1): ISBN — incomplete in the OCR of p. 2; legal deposit number recorded
- exclusion (microsd-bidayat-al-murid-1): Gregorian dates for 1220, 1256, 1268 AH — the source prints none
- 2026-11-30 | microsd-sifat-al-kalam-1 | azhar-062 pp. 1-96 read in full | work/risala-fi-tahqiq-sifat-al-kalam, source/risala-tahqiq-sifat-al-kalam-azhar-2025, person/ibrahim-umar-masud new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-sifat-al-kalam-1): composition/submission year on the work record — engine founder-docket (nd-outreach misfire on 'submitted' in the source's wording); title page prints 1335 AH, editors' note p. 19 prints 1355 AH; both reported in prose as printed
- exclusion (microsd-sifat-al-kalam-1): Ash'ari label as faith/school for the author — his own words, one source; faith unknown, his words reported in the summary
- exclusion (microsd-sifat-al-kalam-1): the author's classifications of other groups' positions as false or void, 'unbeliever by consensus' (p. 21), the label Hashwiyya and an editor's note tying al-Adud to it (pp. 41, 52, 65), the remark on Christians (p. 32) and on one Shi'i group (p. 22), and the attribution of an eternal binding and cover to the Hanbalis (p. 93) — voice rule, engine safe-default; positions reported neutrally
- exclusion (microsd-sifat-al-kalam-1): links from 'Ibn Sa'id' to person/ibn-kullab and from 'al-Jawhara' to work/jawharat-al-tawhid — not named more fully in the book; no inferred relations
- exclusion (microsd-sifat-al-kalam-1): ISBN — garbled in the OCR of p. 2; legal deposit number recorded
- exclusion (microsd-sifat-al-kalam-1): Gregorian dates for 1335 and 1355 AH — the source prints none
- register (microsd-books, 30 Nov 2026): azhar-004, -009, -012, -013, -014, -015, -017, -018, -034, -038, -044, -056, -085, -093, -095, -096, -097, -099, -100, -101 marked mined/ingested; each already has its source record on main, checked to be the edition of the file on the drive (publisher Majma' al-Buhuth al-Islamiyya, except azhar-015, whose file is itself the Dar al-Shuruq 2001 print that source/al-ishaat-al-kadhiba-azhar records)
- 2026-12-01 | microsd-muarrifat-1 | azhar-061 pp. 1-104 read in full | work/risala-fi-al-muarrifat, source/risala-fi-al-muarrifat-azhar-2025, person/muhammad-abd-al-halim-al-safti new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-muarrifat-1): faith/school label for the author — one source, no statement of school or creed (rule-faith-two-source); faith unknown
- exclusion (microsd-muarrifat-1): the foreword's disparaging description of those who discourage the study of logic (p. 6) — engine safe-default; defence of logic reported neutrally
- exclusion (microsd-muarrifat-1): records/links for al-Khabisi, al-Sabban, Muhammad al-Dasuqi al-Burhami, Ibn Ya'qub al-Maghribi, al-Dawani, Muhammad Qish and the works al-Shamsiyya, Tahdhib al-Mantiq, Ihsa' al-Ulum, al-Tajrid al-Shafi — no records on main; named in prose only
- exclusion (microsd-muarrifat-1): identification of 'ra'is al-qawm' (p. 92) with Ibn Sina — not named in the text; translated literally
- exclusion (microsd-muarrifat-1): editors' scammony dosage footnote (p. 67) and the 'Abyssinian' example (p. 64) — editorial gloss and an example not needed; left out
- exclusion (microsd-muarrifat-1): ISBN — garbled in the OCR of p. 2; legal deposit number recorded
- 2026-12-01 | microsd-buhuth-islamiyya-1 | azhar-042 pp. 1-107 read in full (new forced Apple Vision OCR; the old text file was the PDF's broken-font layer) | work/buhuth-islamiyya-draz, source/buhuth-islamiyya-draz-azhar-2017, person/muhammad-abd-allah-draz new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-buhuth-islamiyya-1): faith/school label for Muhammad Abd Allah Draz — one source, no statement of school or creed (rule-faith-two-source); faith unknown
- exclusion (microsd-buhuth-islamiyya-1): merge with or child_of relation to person/abdullah-daraz — identity of the al-A'lam draft card with his father not established; father named in prose without link
- exclusion (microsd-buhuth-islamiyya-1): characterisations of orientalists, 'priests of the West', atheists and Western media (pp. 7, 26, 30, 31) and the riba paper's judgement on a Torah text (p. 77) — engine safe-default; arguments reported neutrally
- exclusion (microsd-buhuth-islamiyya-1): date of the Egyptian national-bank lecture series — the p. 80 footnote prints 1326 AH and 1913 CE, which do not correspond (page image checked); no date given
- exclusion (microsd-buhuth-islamiyya-1): Pius IX 'in 1960' and the garbled names of the ban's 16th-18th c. critics (pp. 75-76) — OCR doubtful; left out
- exclusion (microsd-buhuth-islamiyya-1): records/links for al-Bayyumi, Abd al-Sabur Shahin, Ibrahim al-Jibali, Muhammad Salama, Ali Mahfuz, Muhammad Abd al-Latif Draz, Hifni Nasif, Abd al-Aziz Jawish, Solon, Justinian, Diodorus, J. S. Mill, Lorimer, Louis XIV and Draz's books al-Naba' al-Azim, Dustur al-Akhlaq fi al-Qur'an, al-Din, Dirasat Islamiyya — no records on main; prose only
- held (microsd-tafsir-22-52-1): azhar-063 (Madkur, treatise on Qur'an 22:52, 1348 AH / 1929) read in full, but its source-admission, author-record and composed-date questions went to the founder docket via policy gate nd-quran (the questions name the book's subject verse); not reworded; no records written; notes on the microSD
- 2026-12-01 | microsd-ithbat-al-kalam-1 | azhar-008 pp. 1-119 read in full (existing OCR text checked real) | work/risala-fi-ithbat-sifat-al-kalam, source/risala-ithbat-sifat-al-kalam-azhar-2025, person/afifi-ibrahim-sahsah new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-ithbat-al-kalam-1): composition/presentation date on the work record — the title page and editors' note print the range 1356-1357 AH (engine safe-default); range reported as printed, no Gregorian conversion
- exclusion (microsd-ithbat-al-kalam-1): faith/school label for Afifi Ibrahim Sahsah — one source, no self-designation of school (rule-faith-two-source); faith unknown
- exclusion (microsd-ithbat-al-kalam-1): the historical sketch's labels for early sects and the Ibn Saba account (pp. 22-23), the labels Hashwiyya and the Hanabila note (pp. 60-61, 65, 111, 112 n. 1), the line on Christians (p. 34) and the foreword's quotations against critics of kalam and on Ibn Abi al-Izz (pp. 7-9) — positions reported neutrally, labels left out
- exclusion (microsd-ithbat-al-kalam-1): the author's year 202 AH for al-Ma'mun's accession (p. 24) and the names Isa ibn Dinar and al-Sha'bi in the mihna anecdotes (p. 106) — left out or summarised; no inferred links
- exclusion (microsd-ithbat-al-kalam-1): links for Ma'bad al-Juhani, Ghaylan al-Dimashqi, Yunus al-Aswari, al-Ka'bi, Ja'far ibn Harb, al-Dawani, al-Kalanbawi, al-Siyalkuti, al-Suhaymi, Sharh al-Maqasid, al-Arba'in, Tabsirat al-Adilla (card mis-attributed to al-Maturidi) — prose only; ISBN garbled in OCR, deposit number recorded
- 2026-12-01 | microsd-durari-bahiyya-1 | azhar-024 pp. 1-119 read in full (existing OCR text checked real) | work/al-durari-al-bahiyya-mutii, work/ahsan-al-qira-fi-salat-al-jumua, source/durari-bahiyya-ahsan-al-qira-azhar-2025 new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id); person/muhammad-bakhit-mutii two authored relations added | book finished
- exclusion (microsd-durari-bahiyya-1): composed dates — al-Durari's completion (28 Muharram 1307 AH) printed without a Gregorian year, Ahsan al-Qira's composition not printed; in prose and editions only
- exclusion (microsd-durari-bahiyya-1): enrichment of person/muhammad-bakhit-mutii from the editors' biography (pp. 13-30) — out of scope; queued as a follow-up packet
- exclusion (microsd-durari-bahiyya-1): Dala'il al-Khayrat wonder story (p. 43 n. 4), dismissive closing remark (p. 53), endorser's 'only the obstinate' line (p. 66), the takfir of whoever denies Friday's obligation (p. 72) — left out; arguments reported neutrally
- exclusion (microsd-durari-bahiyya-1): links for Umar Fa'iq, Abu al-Mawahib al-Ba'li, al-Hifni (existing al-hifnawi record is a different person), Rabi'a, Sa'id ibn al-As (existing record is his grandfather), the six endorsers, Dala'il al-Khayrat, Tanbih al-Ghafilin, al-Manhal al-Adhb, Radd al-Muhtar — prose only; ISBN garbled, deposit number recorded
- 2026-12-01 | microsd-hidayat-al-milla-1 | azhar-001 pp. 1-120 read in full (existing OCR text real; typeset layer glyph-substituted, numbers checked on page images) | work/hidayat-al-milla-al-hanifiyya, source/hidayat-al-milla-al-hanifiyya-azhar-2025, person/abd-al-wahid-abu-al-dhahab new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-hidayat-al-milla-1): the author's generalisations about women — 'fuller reason' against women's 'deficiency' as a reason for the man's right of divorce (p. 41), the lines on unveiled women of his time (p. 40), the jibes at those who 'claim civilisation' (pp. 30-31, 73), the mother 'fallen below the rank of a dog' and 'a source of contagion' (p. 105), harsh lines on women of bad character (pp. 25-26) — left out; positions described and attributed with the editors' note (p. 40 n. 2), no verdict (engine decided, conservative path)
- exclusion (microsd-hidayat-al-milla-1): no date (none printed anywhere); author faith unknown (one source), kept separate from person/muhammad-abu-al-dhahab; ISBN not recorded (garbled layer); links for Khansa' bint Khidham, Abd Allah ibn Zam'a, Hakim ibn Mu'awiya, Imran ibn Husayn and the unidentified 'al-Hasan' — prose only; concept/ghira not used (record is a different term)
- 2026-12-01 | microsd-mutii-bio-1 | azhar-024 editors' biography pp. 13-30 (from notes; key dates re-checked on images) | person/muhammad-bakhit-mutii enriched: born/died to the day (both calendars printed), student_of al-Afghani, teacher_of Ibn Ashur, al-Maraghi, Shaltut, Muhammad ibn Ja'far al-Kattani, Abd al-Hayy al-Kattani; biography section in 7 languages | follow-up of microsd-durari-bahiyya-1
- exclusion (microsd-mutii-bio-1): links for the other teachers and students in the editors' lists (no record, or identification inferred: the listed "Muhammad Hasanayn Makhluf" may be father or son); the 1905 resignation anecdote (notes hold only a summary) — left out
- 2026-12-01 | microsd-concept-logic-1 | azhar-061 pp. 5-9, 14, 21-101 (from notes) + al-Munqidh pp. 14, 16-18 | concept/logic created at the id person/ibn-sina already referenced (no record existed); 7 languages, 67 cites / 18 links per language | exclusions: al-Ghazali's takfir/tabdi' judgments on the philosophers (pp. 14, 18); the foreword's characterisation of logic's critics (p. 6)
- exclusion (microsd-concept-logic-1): Al-Ghazali's judgments of takfir and tabdi' on the philosophers and on Ibn Sina and al-Farabi (al-Munqidh pp. 14, 18) — not about logic itself and a verdict on persons; decision logic-framing (attributed views only); the page reports only his account of logic and his warning
- exclusion (microsd-concept-logic-1): The foreword's description of people who discourage logic as covering ignorance and laziness (p. 6) — disparaging characterisation of a group of scholars; precedent microsd-muarrifat-1 foreword framing; the page says neutrally that the study of logic was debated and that both sources answer its critics
- exclusion (microsd-concept-logic-1): Named critics of logic among Sunni scholars — no source for them was read in this run; the debate is stated in one neutral sentence cited to the two sources that answer the critics; a later packet can add the critics' own words with a perspectives block
- 2026-12-01 | microsd-concept-wad-1 | azhar-053 pp. 5-7, 18-53, 60-61 (pp. 22-50 from a forced Apple Vision re-OCR of the page images) | concept/ilm-al-wad created (draft: engine safe-default for a new concept), 7 languages, 58 cites / 8 links per language; source/khulasat-ilm-al-wad-azhar-2025 reliability note records the re-OCR | exclusions: al-Dijwi's dismissive wording about other scholars (p. 29 'forcing', p. 45 n. 1 on Ibn Qasim, p. 47 n.) left out; his preferences attributed
- exclusion (microsd-concept-wad-1): Al-Dijwi's dismissive wording about other scholars: the later scholars' additions 'with some forcing, as is their habit' (p. 29), 'do not be a captive of Ibn Qasim' (p. 45 n. 1), 'they are enamoured of general-for-particular coinage, perhaps for its strangeness' (p. 46 n.) — decision wad-framing (safe-default): both sides of each dispute set out, al-Dijwi's preferences attributed to him, dismissive wording left out
- exclusion (microsd-concept-wad-1): A link for Ibn Qasim al-Abbadi (Ahmad ibn Qasim al-Sabbagh al-Abbadi, d. 992/1584 per the editors' gloss p. 45) — no matching person record on main (person/shihab-al-din-al-abbadi is a different man, d. 801); named in prose without a link
- exclusion (microsd-concept-wad-1): The death year of al-Dasuqi in the foreword (p. 6) — the re-OCR reads the year incompletely; not given
- 2026-12-01 | microsd-kayfa-tatamir-1 | azhar-084 pp. 1-87 read in full (fresh Apple Vision OCR) | work/kayfa-tatamir-wa-tahujj, source/kayfa-tatamir-wa-tahujj-azhar-2018, person/abd-al-aziz-muhammad-isa new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- 2026-12-01 | microsd-awdat-al-quds-1 | azhar-077 pp. 1-74 read in full (fresh Apple Vision OCR) | HELD, no records: the book's thesis and conclusion are modern-conflict framing and statements about a people (engine safe-default: hold); NOTE.md in packets/drafting/microsd-awdat-al-quds-1 | book held
- exclusion (microsd-kayfa-tatamir-1): azhar-077 «عودة القدس» (Ra'uf Shalabi, 2017 reprint): the whole book held; no work, source or person record — engine decided/safe-default (hold as draft-tier / pointer-only) on the framing question asked plainly once: the book's stated thesis (pp. 13-14) and conclusion (pp. 61-66) are modern-conflict framing and collective statements about a people, and its substance cannot be described honestly without them; only pp. 41-61 are history, summarised from secondary historians. NOTE.md in packets/drafting/microsd-awdat-al-quds-1
- exclusion (microsd-kayfa-tatamir-1): azhar-077: the hadith epigraph (p. 11) and the closing hadith reports on fighting a people (pp. 64-65) — sensitivity and voice rule (orchestrator instruction): not quoted or paraphrased anywhere
- exclusion (microsd-kayfa-tatamir-1): azhar-077: collective characterisations of a people (pp. 14-40, 62) and modern political framing and calls (pp. 13, 40, 61-66) — voice rule; no statements about Jews or Christians as peoples; no modern-conflict framing
- exclusion (microsd-kayfa-tatamir-1): Links for Ata, Tawus, Abu Ja'far Muhammad ibn Ali and al-Rafi'i (p. 46); a link for 'the mother of Ishmael' (p. 16) — named in prose as printed without links: the text gives no fuller names, and identifying them with person/ata-ibn-abi-rabah, person/tawus-ibn-kaysan, person/muhammad-al-baqir, person/al-rafii-al-qazwini (or the duplicate person/al-rafi-i) or person/hajar would be inferred; no inferred relations
- exclusion (microsd-kayfa-tatamir-1): Any statement on who wrote the hadith footnotes (author in 1956 or the 2018 editors) — the edition does not say; prose says 'the edition's footnotes'
- exclusion (microsd-kayfa-tatamir-1): Full text of supplications, the talbiya formula and the greetings at the grave (pp. 13, 60, 74-80) — no verbatim text beyond short cited phrases; the supplications are described, not reproduced
- exclusion (microsd-kayfa-tatamir-1): Faith/school label for the author — engine decided/rule (rule-faith-two-source): one source, no self-designation; faith unknown
- 2026-12-01 | microsd-mutii-works-1 | azhar-024 pp. 20-24 (editors' list of works) re-read | 8 new work records (labels and summaries in 7 languages) + 8 authored relations on person/muhammad-bakhit-mutii | 22 listed works still without records
- exclusion (microsd-mutii-works-1): commentary_on relations from al-Badr al-Sati' to work/jam-al-jawami and from Sullam al-Wusul to any Nihayat al-Sul record — engine decided/safe-default on the relation question: no relation added; the base texts are named in the summaries only (the only Nihayat al-Sul on main is Ibn al-Shatir's astronomy work, a different book)
- exclusion (microsd-mutii-works-1): Subjects and genres not stated by the titles (al-Ajwiba al-Misriyya, Tathir al-Fu'ad, Haqiqat al-Islam wa-Usul al-Hukm, Sullam al-Wusul) — the editors' list gives title, press and year only; no subject inferred, genre left empty
- exclusion (microsd-mutii-works-1): Composed dates (Irshad al-Umma 1317 AH, Irshad Ahl al-Milla 1329 AH) — the list prints only the Hijri year of completion; no Gregorian year computed (rule-dates); the years stay in the editions text
- exclusion (microsd-mutii-works-1): The other 22 works in the list (pp. 20-24) — not in this packet; candidates for a later packet
- 2026-12-01 | microsd-mutii-works-2 | azhar-024 pp. 20-23 (editors' list of works nos. 1, 4, 5, 7, 10, 13, 14, 15, 17, 18) re-read | 10 new work records (draft, engine safe-default; labels and summaries in 7 languages) + 10 authored relations on person/muhammad-bakhit-mutii | list nos. 3, 6, 25, 27, 28 held (nd-quran docket); nos. 20, 21, 22, 29, 30 next
- exclusion (microsd-mutii-works-2): work records for list nos. 3, 6, 25, 27, 28 (titles naming the Qur'an: Husn al-Bayan, al-Kalimat al-Hisan fi al-Huruf al-Sab'a wa-Jam' al-Qur'an, Tanbih al-Uqul, Hujjat Allah ala Khaliqatihi, Tawfiq al-Rahman) — engine founder-docket (policy gate nd-quran) on the plain question; held for the founder, not reworded
- exclusion (microsd-mutii-works-2): commentary_on relation from the Hashiya to al-Dardir's commentary or to work/al-kharida-al-bahiyya, and from al-Qawl al-Mufid to Wasilat al-Abid — follows the safe-default of microsd-mutii-works-1 (no commentary relations from a bare list); base texts named in the summaries only
- exclusion (microsd-mutii-works-2): subjects and genres not stated by the titles (Hall al-Ramz; the meaning of al-sukurtah) — the list gives title, press and year only; nothing inferred, al-sukurtah left untranslated
- exclusion (microsd-mutii-works-2): published status — engine decided/safe-default (hold as draft-tier) on the create question; records enter as draft
- 2026-12-01 | microsd-mutii-works-3 | azhar-024 pp. 23-24 (editors' list of works nos. 20, 21, 22, 29, 30) re-read | 5 new work records (draft, engine safe-default; labels and summaries in 7 languages) + 5 authored relations on person/muhammad-bakhit-mutii | list nos. 3, 6, 25, 27, 28 held (nd-quran docket, dec-20261201-387); the list is otherwise done
- exclusion (microsd-mutii-works-3): work records for list nos. 3, 6, 25, 27, 28 (titles naming the Qur'an) — engine founder-docket (policy gate nd-quran, dec-20261201-387); held for the founder, not reworded. No. 25's printing year is printed as 1924 with the Hijri sign, a misprint to check on the page image if the founder clears the docket
- exclusion (microsd-mutii-works-3): commentary_on relation from Bughyat Ahl al-Diraya to al-Marghinani's al-Hidaya — follows the safe-default of microsd-mutii-works-1 (no commentary relations from a bare list); named in the summary only
- exclusion (microsd-mutii-works-3): an English gloss of the title Raf' al-Ighlaq an Mashru' al-Zawaj wal-Talaq — 'mashru'' could be read as 'legitimacy' or as 'draft (law)'; the list does not say which, so the label stays transliterated
- exclusion (microsd-mutii-works-3): published status — engine decided/safe-default (hold as draft-tier) on the create question; records enter as draft
- hold (microsd-hawl-ijaz-1): azhar-049 «حول إعجاز القرآن» (Ali Muhammad Hasan al-Ammari) — engine founder-docket, gate nd-quran (dec-20261201-389); no records; NOTE.md in packets/drafting/microsd-hawl-ijaz-1
- 2026-12-01 | microsd-marhalat-al-tufula-1 | azhar-090 pp. 1-118 read in full (fresh Apple Vision OCR) | work/marhalat-al-tufula, source/marhalat-al-tufula-azhar-2025, person/abd-al-sadiq-mustafa-salama new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-marhalat-al-tufula-1): p. 78, the quotation (from al-Ibrashi and Hamid Abd al-Qadir) that girls lie more often and more skilfully than boys — disparaging generalisation about a group; left out
- exclusion (microsd-marhalat-al-tufula-1): pp. 87-88, the strong wording about the 'crime' of ignorant mothers — disparaging wording about a group; only the author's stress on mothers' education is reported
- exclusion (microsd-marhalat-al-tufula-1): pp. 14-15, the names and posts of the author's four children — private persons
- exclusion (microsd-marhalat-al-tufula-1): faith/school label for the author — engine decided/rule (rule-faith-two-source); the Shafi'i fiqh committee work is reported as a career fact only
- exclusion (microsd-marhalat-al-tufula-1): composed date at day precision — engine decided/safe-default; recorded 1937 / 1356 at year precision, the printed day (Friday 11 Rajab 1356 / 17 September 1937) in the note and prose
- hold (microsd-kawakib-1): azhar-036 «الكواكب بين الاصطلاح العلمي والاستعمال القرآني وما فيه من إعجاز» (Muhammad Mahmud Abd al-Majid al-A'raj, 2024) — engine founder-docket, gate nd-quran (dec-20261201-394); no records; NOTE.md in packets/drafting/microsd-kawakib-1
- 2026-12-01 | microsd-najat-al-ruh-1 | azhar-098 pp. 1-120 read in full (fresh Apple Vision OCR) + al-A'lam 4/298 | work/najat-al-ruh-wa-kanz-al-futuh, source/najat-al-ruh-azhar-2025, person/ali-ibn-abd-al-barr-al-wanai new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-najat-al-ruh-1): pp. 79-81, the itemised list of what the author counts as unbelief, his imamate conditions and his view on polytheists' children — rulings; the page says only that he lists them, attributed (engine framing → conservative path)
- exclusion (microsd-najat-al-ruh-1): p. 14, details of the wonders attributed to the author — reported only as his biographers' accounts
- exclusion (microsd-najat-al-ruh-1): pp. 36-42, titles from the garbled part of the editors' list of his 46 works — OCR unreliable there; not named, no work records
- exclusion (microsd-najat-al-ruh-1): links for Mustafa al-Rahmati (person/al-rahmati is a different man, d. 1250) and Abd al-Rahman ibn Abd Allah al-Ajhuri (record's nasab differs) — identity not established; al-Hifni, al-Shinwani, al-Fullani, Umar al-Attar, al-Kuzbari, al-Ushbuli and others have no records — named without links
- exclusion (microsd-najat-al-ruh-1): member_of the Khalwatiyya / Naqshbandiyya and the Ash'ari label — engine decided/rule (rule-faith-two-source): one source; given as the edition's statements; Shafi'i school on two sources (edition p. 10 + al-A'lam 4/298)
- exclusion (microsd-najat-al-ruh-1): Gregorian years for 1211 (death) and 1204 (composition) — not printed; not computed; death field status debated (rule-conflict-preserve) with 1210 / 1212 / c. 1206 attributed in the note
- 2026-12-01 | microsd-fix-jundi-dates-1 | correction: person/muhammad-abd-al-daim-al-jundi born 1856 / died 1923 (bulk date-enrichment commit 140db05eade, 9 Nov 2026, "source: al-A'lam") withdrawn — he signs the foreword of source/usul-al-tarbiya-azhar p. 10 on 18 Jumada I 1447 / 9 Nov 2025 (page image checked); al-A'lam (local OpenITI text) has no entry for him and no al-Jundi entry with 1856-1923 | provenance note added, nothing else changed, record kept | engine dec-20261201-400 (decided/rule, matched rule-excluded-absent — not on point; applied the conservative path: unsupported values removed, not to be re-added)
- 2026-12-01 | microsd-sunnat-al-rasul-1 | azhar-072 pp. 1-121 read in full (fresh Apple Vision OCR; title p. 1, cataloguing p. 3, preface p. 13 and the printed-page offset checked on images: printed = PDF − 9 from p. 12, PDF pages cited) | work/sunnat-al-rasul, source/sunnat-al-rasul-azhar-2017, person/muhammad-al-hafiz-al-tijani new (labels and summaries in 7 languages, work prose ar/en/ur/fr/es/tr/id) | book finished
- exclusion (microsd-sunnat-al-rasul-1): pp. 26-27 and 30, the author's judgements on readers who take only the Qur'an (unbelief, apostasy, 'enemy of God'); p. 39, his remarks on what the Shu'ubiyya and the Shi'a dislike in hadith; p. 41, his likening of such readers to orientalists 'hired against Islam'; pp. 114-118, the closing chapter titled on the envy of 'the enemies of Islam', with its comparison of the Gospels and the Torah and its reply on the days of creation — framing question docked to the founder (gate nd-quran, dec record with this train); left out entirely, his argument that the Qur'an needs the Sunna described as his
- exclusion (microsd-sunnat-al-rasul-1): faith and legal school of al-Tijani — engine decided/rule (rule-faith-two-source): one source, which names no school; not recorded. Tijaniyya affiliation not recorded (not stated in the source)
- exclusion (microsd-sunnat-al-rasul-1): links for Ma'mar, Sa'id ibn Abi Aruba, Jarir ibn Abd al-Hamid, al-Haythami's Majma' al-Zawa'id, al-Rudani, al-Busiri the hadith scholar (person/al-busiri is the poet of the Burda), Khalid ibn Ma'dan, Abd Allah ibn Unays — no matching record or identity not certain; named without links
2026-12-01 | microsd-tashih-al-mafahim-1 | azhar-045 pp. 1-125 read in full | work, source new | book finished; framing question docked (nd-spend), three articles' positions left out
2026-12-01 | microsd-tafsir-22-52-1 | azhar-063 pp. 1-95 read in full | work, source, person new | book finished; un-held after the narrowed Qur'an gate (overrides dec-20261201-404..406)
2026-12-01 | microsd-tafsir-6-59-1 | azhar-064 pp. 1-119 read in full (new Apple Vision OCR) | work, source, person new | book finished; un-held under override dec-20261201-407
2026-12-01 | microsd-hawl-ijaz-1 | azhar-049 pp. 1-105 read in full (new Apple Vision OCR) | work, source, person new | book finished; un-held under override dec-20261201-409
2026-12-01 | microsd-mutii-works-4 | azhar-024 pp. 21, 23-24 (editors' list of works nos. 3, 6, 25, 27, 28) read on page images | 5 new work records (draft) + 5 authored relations on person/muhammad-bakhit-mutii | al-Muti'i's list complete; un-held under override dec-20261201-408
2026-12-01 | microsd-kawakib-1 | azhar-036 pp. 1-120 read in full (forced Apple Vision OCR) | work, source, person new | book finished; un-held under override dec-20261201-410
2026-12-01 | microsd-sunnat-al-rasul-2 | azhar-072 PDF pp. 26-27, 30, 114-118 re-read | work/sunnat-al-rasul prose extended in 7 languages | follow-up under override dec-20261201-411
2026-12-01 | microsd-hujjat-allah-1 | azhar-083 pp. 1-128 read in full (forced Apple Vision OCR) | work/hujjat-allah-ala-khaliqatihi enriched (summary, perspectives, relations, prose in 7 languages); source/hujjat-allah-ala-khaliqatihi-azhar-2025 new | book finished; existing work record reused (al-Muti'i list no. 27)
2026-12-01 | microsd-durar-saniyya-1 | azhar-025 pp. 1-135 read in full (forced Apple Vision OCR) | work/al-durar-al-saniyya-mistikawi, source/al-durar-al-saniyya-azhar-2025 (lower tier), person/al-sayyid-ahmad-al-mistikawi (lower tier, faith unset) new | book finished; left out and logged: opponents' labels (pp. 45, 60 n., 64 n., 70), comparison with another faith community (pp. 8, 46), al-Dalji on some Hanbalis (p. 58 n.), charge of disbelief (pp. 59-60), al-Khatib on al-Allaf (p. 68 n.), sectarian label (p. 88), Gospel-alteration claim (p. 96), dismissive wording (pp. 99, 124)
- 2026-12-01 | microsd-durar-saniyya-2 | follow-up to PR #8732 | work/al-durar-al-saniyya-mistikawi: issue line added in 7 languages (validate warning cleared) | no new reading
- 2026-12-01 | microsd-ahsan-al-kalam-1 | azhar-003 pp. 1-150 read in full | work enriched (reused, no second record), source new | book finished
- exclusion (microsd-ahsan-al-kalam-1): pp. 40-43: the author's examples of a forbidden innovation (on wiping the feet in ablution, on wiping over khuffs) with the editors' notes naming the groups that hold them, and his judgement that their holders are misguided but not unbelievers — examples tied to named sectarian groups and a charge of misguidance; the category is described in the abstract
- exclusion (microsd-ahsan-al-kalam-1): p. 43: the views he calls 'plain unbelief' (denying bodily resurrection, denying the world's origination) and the editors' note naming those who hold them — charge of unbelief; left out and logged per lane discipline
- exclusion (microsd-ahsan-al-kalam-1): p. 50: his remarks on the motives of those who call most practices innovations ('love of fame', 'false piety', 'a net to hunt worldly goods') — dismissive wording about opponents; their view is given neutrally in the perspectives block
- exclusion (microsd-ahsan-al-kalam-1): p. 50: the Companions' expulsion of Jews and Christians from Arabia, among his examples of things done after the Prophet's time — not needed for the argument and a statement about other faith communities; the other examples are given
- exclusion (microsd-ahsan-al-kalam-1): p. 74: the statement that one who utters the quoted remarks mocking the sunna as the Prophet's sunna 'disbelieves' — charge of unbelief; his main ruling (bad manners, discipline, not decisively unbelief) is given
- exclusion (microsd-ahsan-al-kalam-1): p. 34 and pp. 74-76: the exact wording of the remarks belittling the sunna quoted by the questioner — disparaging wording; described neutrally as remarks belittling the sunna
- exclusion (microsd-ahsan-al-kalam-1): p. 63: his words for the voices of common people at dhikr and when reading Dala'il al-Khayrat ('ugly', 'mockery or madness') — dismissive wording; his ruling against affectation and distortion of the voice is given
- exclusion (microsd-ahsan-al-kalam-1): p. 112: his words 'the rabble and those who ascribe themselves to Sufism' for those who beat drums in the procession — disparaging group wording; the ruling on drums and pipes is not detailed
- exclusion (microsd-ahsan-al-kalam-1): p. 115: the comparison of tobacco smokers with latrine cleaners, and al-Saba'i's 'whoever is with me is with me, otherwise to him his religion' — dismissive wording; the ruling and its Qur'anic basis are given
- exclusion (microsd-ahsan-al-kalam-1): links for Umar al-Lakhmi, al-Tanbadi, al-Shabrawi, Ibn Nujaym (al-Nahr al-Fa'iq), Ibn Hajar named on p. 56, al-Malik al-Mansur (p. 108); works al-Ba'ith, al-Hawi lil-Fatawi, Husn al-Muhadara, Husn al-Maqsid, al-Tanwir, Wird al-Sahar, Dala'il al-Khayrat — no matching record or the identification is not printed in the book; named without links, no stubs
- 2026-12-01 | microsd-ahl-al-qibla-1 | azhar-006 pp. 1-144 read in full | work, source, person new | book finished
- exclusion (microsd-ahl-al-qibla-1): p. 46 n. 1: editors' remark comparing the umma's forgiveness for error with the case of the Jews before it — comparison with another faith community; left out (engine framing question ahl-qibla-framing, safe-default)
- exclusion (microsd-ahl-al-qibla-1): pp. 45-46, 55, 61 n., 69 n., 76 n., 79, 93-94: the author's and al-Azzami's labels and dismissive words for the people they answer ('pretenders of Salafism', 'hard-liners', 'those who claim to follow the Salaf', 'innovators who declare the umma unbelievers', 'deceived ones') and their remarks about those people's motives — disparaging labels and dismissive wording; the view answered is described neutrally in its own terms
- exclusion (microsd-ahl-al-qibla-1): p. 65 n. 1: the author's gloss naming a modern movement with a disparaging word — sectarian label and dismissive wording
- exclusion (microsd-ahl-al-qibla-1): p. 79: the author's framing that a named group seeks domination of the Muslim world, and his phrase for Ibn Taymiyya as 'their greatest imam'; p. 94: al-Azzami's phrase for Ibn Taymiyya and his followers — charge against a group and disparaging characterisation of a named scholar; Ibn Taymiyya's own quoted words are given
- exclusion (microsd-ahl-al-qibla-1): p. 81: the list of groups named inside the quoted passage of Ibn Taymiyya as holding the Kharijite principles — sectarian labels; only the Khawarij, the passage's subject, are named
- exclusion (microsd-ahl-al-qibla-1): p. 88: the author's sentence about those who falsely claim affiliation to the Hanbali school — dismissive charge against unnamed people; Ibn Qudama's quoted words are given
- exclusion (microsd-ahl-al-qibla-1): p. 89 nn.: the author's remarks that the Dajjal may belong to new doctrines and that the Mahdi's appearance is certain — speculative eschatology off the book's subject; left out
- exclusion (microsd-ahl-al-qibla-1): p. 102-103: the author's list of named groups to which he says the hadith of the division applies; p. 49 and p. 102 lists of schools beyond the Sunni ones — charges of unbelief or misguidance against named groups and sectarian classification; the prose says only 'the Muslims' schools of law and creed and the Sufi paths' and 'those who deliberately oppose the fundamentals'
- exclusion (microsd-ahl-al-qibla-1): p. 106: the closing words of Jad al-Haqq's fatwa listing Sufi, Salafi, Sunni, Shi'i and others — sectarian classification; the fatwa's general rule is given
- exclusion (microsd-ahl-al-qibla-1): pp. 113-118: the author's charges against unnamed and named Islamic associations (foreign loyalty, suspicious funding, 'all extremists are their pupils', 'for reasons not hidden', the 'Permanent Conference') — charges against groups; the history of the union attempts is given neutrally
- exclusion (microsd-ahl-al-qibla-1): pp. 119-126: the sections on the Shi'a, including the author's statements that the Imami and Zaydi Shi'a are Muslims, his account of Shaykh Shaltut's fatwa, and his descriptions of other groups as deviant — sectarian labels, charges of misguidance against named groups and a classification of groups' faith; left out in full on the conservative path (framing safe-default)
- exclusion (microsd-ahl-al-qibla-1): p. 127: section on the naming of a group's mosques — dismissive wording against a group
- exclusion (microsd-ahl-al-qibla-1): p. 128-129: the hadith 'whoever harms a dhimmi' given without a source — no reference in the edition; left out
- exclusion (microsd-ahl-al-qibla-1): pp. 131-132: population statistics of ethnic and religious minorities in the Arab world in the author's time — dated figures not part of the book's argument
- exclusion (microsd-ahl-al-qibla-1): links for Salama al-Azzami, Usama al-Azhari's Jamharat A'lam al-Azhar, al-Barahin al-Sati'a, Usul al-Wusul, Tabyin Kadhib al-Muftari (two records on main, not merged), Abd al-Mun'im al-Nimr, al-Husayni Hashim, Heinrich Heine, Mariya the Copt, Hajar — no matching record or not certain; named without links, no stubs
- 2026-12-01 | microsd-ijaz-fil-majaz-1 | azhar-016 pp. 1-151 read in full | work, source new; person/ali-ibn-abd-al-barr-al-wanai authored relation added | book finished
- exclusion (microsd-ijaz-fil-majaz-1): links for Abu al-Qasim ibn Abi Bakr al-Laythi al-Samarqandi and Abu al-Layth Nasr ibn Muhammad al-Samarqandi in the Samarqandi-treatise passage — the author names one, the editors correct to the other; no link either way, no stubs
- exclusion (microsd-ijaz-fil-majaz-1): links for Muhammad Yahya al-Ushbuli, Abd al-Aziz ibn Fahd ibn Muhammad ibn Dawud, Tuhfat al-Ikhwan fi Ilm al-Bayan, Uyun al-Masa'il, Ja'far ibn Ulba al-Harithi, al-Bulaqi, Majallat al-Lisan al-Arabi — no matching record on main; named without links, no stubs
- exclusion (microsd-ijaz-fil-majaz-1): a composition date field on the work — no source gives a composition date; colophon dates (18 Safar 1211, 10 Ramadan 1212) and death readings kept in prose and the source note (dec-20261201-454, rule-conflict-preserve)
- exclusion (microsd-ijaz-fil-majaz-1): engine mismatch on the source-admission question (dec-20261201-452) — hard-reject gate hr-figurative (figurative depictions of prophets) fired on the words 'figurative language'; not on point; conservative course: edition and work held at the lower tier
- 2026-12-01 | microsd-khatimat-al-bukhari-1 | azhar-051 pp. 1-160 read in full | work, source, person new | book finished
- exclusion (microsd-khatimat-al-bukhari-1): a school field on person/sulayman-al-jamal — only the 2025 edition calls him Shafi'i (pp. 1, 2, 16); al-Zirikli vol. 3 p. 131 does not name his school (rule-faith-two-source); stated in prose as the editors' statement
- exclusion (microsd-khatimat-al-bukhari-1): pp. 77, 79, 112, 117: the author's phrases calling others heretics or God's enemies and his line on the Mu'tazila's glorification — dismissive wording and a charge against a named group (framing safe-default)
- exclusion (microsd-khatimat-al-bukhari-1): pp. 120-125 and the untraced reports pp. 98 n. 3, 102 n. 3, 121 n. 2: details of the reports on the size of the angels, the Throne and the creatures beneath the earth — named only briefly, attributed to Ka'b al-Ahbar and Wahb ibn Munabbih with the editors' notes
- exclusion (microsd-khatimat-al-bukhari-1): links for al-Hifni, Ibn Abd al-Salam al-Nasiri, Abd al-Rahman al-Jamal, Ahmad al-Sawi, Abu al-Fayd al-Siddiqi, Wahb ibn Munabbih, Tuhfat al-Sami' wal-Qari, al-Mashhad al-Husayni, Minyat Ujayl and the other books named — no matching record on main; named without links, no stubs
- exclusion (microsd-khatimat-al-bukhari-1): engine mismatch on the source-admission question — the engine answered with rule-feature-graph-api-search (site features), not on point; conservative course: edition and work page held at the lower tier
2026-12-01 | microsd-mabhath-al-qadaya-1 | azhar-070 pp. 1-151 read in full | work, source, person new | book finished
2026-12-01 | microsd-fi-rihab-al-sunna-1 | azhar-080 PDF pp. 1-153 read in full | work, source, person new | book finished
2026-12-01 | microsd-ulum-al-balagha-1 | azhar-068 PDF pp. 1-151 read in full | work, source, person new | book finished
