# Rights and licence register - notes

Checked on 2026-12-09. Companion to `rights-register.json` (41 rows) in the same folder.

**This is a factual register of what each source's own pages said on the check date. It is not legal advice.** Terms change; every row should be re-read before anything is bundled, and the open questions below need a human or legal decision.

## How to read the register

- The project's own bundles are MIT (code), CC0 (data) and CC BY-SA 4.0 (prose). The three `compatible_with` answers say whether a source's material could be shipped *inside* each bundle. 'No' usually still allows shipping it beside the bundle, in a clearly separated third-party directory with its own notice, where the row's handling is `bundle-verbatim-with-notice`.
- 'Free to read' was never treated as a licence. A public-domain original was never treated as clearing a modern edition, translation, typesetting, recording or annotation.
- Evidence quotes are exact and under 15 words; everything else is paraphrase.
- Verification levels: `directly-fetched` = the terms page (or the publisher's own licence file / API record) was opened in this session. `search-snippet-only` = the live page could not be opened; in all three such rows the full text was read from an Internet Archive capture whose date is given in the row, and the row is deliberately down-graded. `not-verified` = nothing usable was read (no row ended in this state; individual unverified points are flagged inside rows).
- No accounts were created, no API keys requested, no terms accepted, no forms submitted and no data files or font packages downloaded.

## Counts

| Recommended handling | Rows |
|---|---|
| bundle-verbatim-with-notice | 11 |
| link-and-paraphrase | 22 |
| exclude-until-cleared | 8 |

| Verification | Rows |
|---|---|
| directly-fetched | 38 |
| search-snippet-only | 3 |
| not-verified | 0 |

## Summary table

| # | id | Resource | Licence (short) | Handling | Verification |
|---|---|---|---|---|---|
| 1 | `tanzil-quran-text` | Tanzil Quran text (Uthmani, Uthmani Minimal, Simple, Simple Plain, Simple Minimal, Simp... | custom terms (notice names 'Creative Commons Attribution 3.0' but adds Tanzil terms of use that forbid chan... | bundle-verbatim-with-notice | directly-fetched |
| 2 | `tanzil-translations` | Tanzil Quran translations (per-translator files listed at tanzil.net/trans) | custom terms (non-commercial only; no licence named; rights stay with each translator or publisher) | exclude-until-cleared | directly-fetched |
| 3 | `quranic-arabic-corpus-morphology` | Quranic Arabic Corpus - morphological annotation data, version 0.4 (download file) | custom terms (file header says 'GNU General Public License'; site links GPL v3 text; header adds verbatim-o... | exclude-until-cleared | directly-fetched |
| 4 | `quranic-arabic-corpus-treebank` | Quranic Arabic Corpus - syntactic treebank, ontology, dictionary and word-by-word pages... | custom terms (site-wide statement: 'GNU public license with terms of use'; no treebank-specific licence or ... | link-and-paraphrase | directly-fetched |
| 5 | `quran-foundation-content-api` | Quran Foundation (Quran.com) Content APIs - Quran text, translations, tafsir, recitatio... | custom terms (Quran Foundation Developer Terms of Service, last updated 2026-11-20; revocable, non-transfer... | exclude-until-cleared | directly-fetched |
| 6 | `quran-foundation-fonts-mushaf-images` | Quran Foundation - font files and Mushaf page images obtained through its APIs / docume... | custom terms (Developer Terms of Service, section 3.1 storage rules) | exclude-until-cleared | directly-fetched |
| 7 | `qul-tarteel-resources` | QUL - Quranic Universal Library data resources (scripts, translations, tafsir, recitati... | unknown | exclude-until-cleared | directly-fetched |
| 8 | `qul-tarteel-code` | QUL - Quranic Universal Library application source code (GitHub TarteelAI/quranic-unive... | MIT License (as detected by the GitHub licence API) | bundle-verbatim-with-notice | directly-fetched |
| 9 | `openiti-corpus` | OpenITI corpus of Islamicate texts (GitHub working repositories and Zenodo releases; la... | CC BY-NC-SA 4.0 | link-and-paraphrase | directly-fetched |
| 10 | `kitab-text-reuse-data` | KITAB project text-reuse (passim) alignment data - Zenodo dataset 'KITAB Text Reuse Dat... | CC BY-NC-SA 4.0 (licence field of Zenodo record 11501559, published 2024-06-05) | link-and-paraphrase | directly-fetched |
| 11 | `shamela-library` | al-Maktaba al-Shamela (shamela.ws) - online library of Arabic Islamic books | unknown | link-and-paraphrase | directly-fetched |
| 12 | `sunnah-com-website` | sunnah.com hadith collections (Arabic text, English and other translations, grading notes) | custom terms (About page, section 8 'Reproduction, Copying, Scraping') | link-and-paraphrase | directly-fetched |
| 13 | `sunnah-com-api` | sunnah.com API (api.sunnah.com) and offline data dump | unknown | exclude-until-cleared | directly-fetched |
| 14 | `dorar-hadith-api` | Dorar.net (al-Durar al-Saniyyah) Hadith Encyclopedia and encyclopedias API | custom terms (API Terms of Use); website footer reserves all rights | exclude-until-cleared | directly-fetched |
| 15 | `hadeethenc` | HadeethEnc.com - Encyclopedia of Translated Prophetic Hadiths (Arabic text, explanation... | custom terms (stated in the API documentation overview; no standard open licence named) | bundle-verbatim-with-notice | directly-fetched |
| 16 | `qatar-digital-library` | Qatar Digital Library (QDL) - digitised archives, manuscripts, maps, articles | custom terms with per-item labels (items marked 'Public Domain' or under a Creative Commons licence; Crown-... | link-and-paraphrase | search-snippet-only |
| 17 | `arabic-collections-online` | Arabic Collections Online (ACO) - scanned out-of-copyright Arabic printed books | none stated (NYU says it believes all displayed materials are in the public domain; no licence or rights-st... | link-and-paraphrase | directly-fetched |
| 18 | `gallica-bnf` | Gallica - digital library of the Bibliotheque nationale de France and partners | custom terms (French public-information reuse rules: free non-commercial reuse with source credit; paid lic... | link-and-paraphrase | search-snippet-only |
| 19 | `smithsonian-open-access` | Smithsonian Open Access - CC0-designated images, 3D models and collection data | CC0 (Creative Commons Zero) for items carrying the CC0 designation only; other items are 'usage conditions ... | bundle-verbatim-with-notice | search-snippet-only |
| 20 | `met-open-access` | The Metropolitan Museum of Art Open Access - images of public-domain artworks (OA icon)... | CC0 (Creative Commons Zero) for images of works the Museum believes are public domain (OA icon) and for sel... | bundle-verbatim-with-notice | directly-fetched |
| 21 | `corpus-coranicum` | Corpus Coranicum - manuscripts, variant readings, intertexts (TUK) and commentary on th... | custom terms (imprint says all rights reserved and, in the same sentence, licensed under Creative Commons A... | link-and-paraphrase | directly-fetched |
| 22 | `museum-with-no-frontiers` | Museum With No Frontiers (MWNF) - Discover Islamic Art and related virtual museum content | custom terms (all rights reserved; limited non-commercial personal/educational/scientific use under Austria... | link-and-paraphrase | directly-fetched |
| 23 | `font-amiri` | Amiri (Arabic Naskh typeface) | SIL Open Font License 1.1 | bundle-verbatim-with-notice | directly-fetched |
| 24 | `font-noto-naskh-arabic` | Noto Naskh Arabic | SIL Open Font License 1.1 | bundle-verbatim-with-notice | directly-fetched |
| 25 | `font-scheherazade-new` | Scheherazade New | SIL Open Font License 1.1 with Reserved Font Names 'Scheherazade' and 'SIL' | bundle-verbatim-with-notice | directly-fetched |
| 26 | `font-kfgqpc-uthmanic-hafs` | KFGQPC Uthmanic Script HAFS (King Fahd Complex Hafs font, current download v3.0) | unknown | exclude-until-cleared | directly-fetched |
| 27 | `std-1edtech-qti` | 1EdTech Question & Test Interoperability (QTI) specification - conformance and naming | custom terms (1EdTech specification licence: royalty-free licence to implement; all rights reserved in the ... | link-and-paraphrase | directly-fetched |
| 28 | `std-xapi` | Experience API (xAPI) specification - conformance and naming | Apache License 2.0 for the xAPI 1.0.3 specification repository (GitHub licence detection); licence of the I... | link-and-paraphrase | directly-fetched |
| 29 | `std-iiif` | IIIF (International Image Interoperability Framework) API specifications - conformance ... | Creative Commons Attribution (stated as 'CC-BY'; version not given on the pages read) | link-and-paraphrase | directly-fetched |
| 30 | `std-tei` | TEI (Text Encoding Initiative) P5 Guidelines - conformance and naming | Dual: Creative Commons Attribution 3.0 Unported or BSD 2-Clause, at the user's choice | link-and-paraphrase | directly-fetched |
| 31 | `std-schema-org-course` | schema.org vocabulary (Course and related types) - conformance and naming | Creative Commons Attribution-ShareAlike 3.0 for the schemas; sponsors apply the W3C royalty-free patent policy | link-and-paraphrase | directly-fetched |
| 32 | `text-nawawi-forty-hadith` | al-Arba'un al-Nawawiyya (al-Nawawi's Forty Hadith) - Yahya ibn Sharaf al-Nawawi, d. 676... | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0676N... | bundle-verbatim-with-notice | directly-fetched |
| 33 | `text-nawawi-riyad-al-salihin` | Riyad al-Salihin - Yahya ibn Sharaf al-Nawawi, d. 676 AH / 1277 CE | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0676N... | link-and-paraphrase | directly-fetched |
| 34 | `text-ibn-ajurrum-ajurrumiyya` | al-Muqaddima al-Ajurrumiyya - Muhammad ibn Muhammad Ibn Ajurrum al-Sanhaji, d. 723 AH /... | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0723I... | link-and-paraphrase | directly-fetched |
| 35 | `text-juwayni-waraqat` | al-Waraqat fi usul al-fiqh - Imam al-Haramayn Abu al-Ma'ali al-Juwayni, d. 478 AH / 108... | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0478I... | link-and-paraphrase | directly-fetched |
| 36 | `text-tahawi-aqida` | al-'Aqida al-Tahawiyya - Abu Ja'far al-Tahawi, d. 321 AH / 933 CE | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0321T... | bundle-verbatim-with-notice | directly-fetched |
| 37 | `text-ibn-hajar-nukhbat-al-fikar` | Nukhbat al-Fikar fi mustalah ahl al-athar - Ibn Hajar al-'Asqalani, d. 852 AH / 1449 CE | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0852I... | bundle-verbatim-with-notice | directly-fetched |
| 38 | `text-abu-shuja-matn` | Matn Abi Shuja' (al-Ghaya wa-l-Taqrib / Ghayat al-Ikhtisar) - Abu Shuja' Ahmad ibn al-H... | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0593I... | link-and-paraphrase | directly-fetched |
| 39 | `text-quduri-mukhtasar` | Mukhtasar al-Quduri - Abu al-Husayn Ahmad al-Quduri, d. 428 AH / 1037 CE | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0428A... | link-and-paraphrase | directly-fetched |
| 40 | `text-ibn-abi-zayd-risala` | al-Risala - Ibn Abi Zayd al-Qayrawani, d. 386 AH / 996 CE | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0386I... | link-and-paraphrase | directly-fetched |
| 41 | `text-ibn-qudama-umdat-al-fiqh` | 'Umdat al-Fiqh - Muwaffaq al-Din Ibn Qudama al-Maqdisi, d. 620 AH / 1223 CE | Original Arabic text: public domain by age (no licence needed). Digital witnesses: OpenITI corpus URI 0620I... | link-and-paraphrase | directly-fetched |

## Findings that forbid or limit bundling or modification

- **Tanzil Quran text** - verbatim copies only. The notice names CC BY 3.0 but says changing the text is not allowed, and requires source credit, a link to tanzil.net and the notice block with the text. It cannot go inside the MIT, CC0 or CC BY-SA bundles; ship it as a separate, noticed third-party file.
- **Tanzil translations** - non-commercial only; any other use needs the translator's or publisher's permission; the listing may not be redistributed.
- **Quranic Arabic Corpus morphology** - header says GPL *and* 'changing it is not allowed'; FAQ adds non-commercial research use and citation; download is e-mail gated. Contradictory, so excluded until the rights holder clarifies.
- **Quran Foundation / Quran.com API** - no redistribution; putting content or raw API data in a public repository is expressly redistribution; cache limit one week unless kept through Content Sync and re-synced every seven days; a site generated once is an unauthorised build-time bundle; Quran text may not be modified; registration and OAuth credentials required. Not usable for an offline static bundle.
- **QUL (Tarteel)** - sampled resource pages show 'Licence: Not yet confirmed'; downloads need an account. The MIT licence covers the code only.
- **OpenITI and KITAB text-reuse data** - CC BY-NC-SA 4.0: non-commercial and share-alike, so incompatible with all three project bundles.
- **sunnah.com** - no scraping and no mass reproduction of books or collections; individual hadith or selections for teaching are permitted; translators are not identified. API needs a key; no API data terms found.
- **Dorar.net API** - no bulk storage, no republication, 24-48 hour cache limit, key must stay server-side, wording may not be altered, hadith must be shown with its grading. Not usable in a static app.
- **HadeethEnc** - offline storage and redistribution allowed with credit and text integrity; no meaning-altering modification; translations must stay free. Custom terms, not an open licence.
- **King Fahd Complex Hafs font** - no licence on the publisher's pages; all rights reserved in the footer; a third-party licence database records a notice forbidding reproduction or modification without written approval. Not OFL on any evidence seen.
- **Scheherazade New** - OFL 1.1 with reserved names 'Scheherazade' and 'SIL': a modified build must be renamed.
- **Qatar Digital Library, Gallica, MWNF** - commercial reuse needs consent or a paid licence (QDL, Gallica) or is prohibited (MWNF); MWNF also forbids redistribution and reserves text-and-data mining. None can be passed on under CC0 or CC BY-SA.
- **1EdTech QTI** - no right to modify or republish specification documents, and use of 1EdTech trademarks or specification names in connection with an implementation is reserved to Contributing Members with prior written approval. Do not claim QTI compliance or certification.

## Unresolved questions for a human or legal decision

1. Tanzil: which governs, the named CC BY 3.0 licence or the stricter no-change terms? Do exercise derivatives (word-level splits, cloze gaps, removed diacritics, re-tokenised JSON, transliteration) count as 'changing' the text? Must the notice block appear in every derived data file? Someone must tick 'I agree with Terms of Use' to download - who accepts on the project's behalf?
2. Quranic Arabic Corpus: can morphology-derived exercises be shipped at all, given GPL + no-change + non-commercial wording? If GPL applies, does it reach the app or the data export? Written permission from the rights holder looks necessary. Is a free, open project that others may reuse commercially 'non-commercial'?
3. Quran Foundation: is there any route for an offline, open-source, static app (no server to hold a client secret, public repository, build-time data)? If not, the API can only be linked to, and Quran text must come from another source.
4. QUL: obtain confirmed per-resource licences (especially King Fahd Complex scripts, layouts and fonts, and each translation) before using anything.
5. King Fahd Complex fonts: obtain the licence text shipped with the font or written permission; ask specifically about web embedding, WOFF2 conversion and subsetting.
6. OFL fonts: does the build pipeline's subsetting or conversion create a 'Modified Version' of Scheherazade New that must drop the reserved name? Confirm against SIL's OFL FAQ (not read in this session).
7. OpenITI / KITAB: does the project want a fourth, separately labelled BY-NC-SA bundle, or to avoid NC material entirely?
8. Hadith translations: no hadith translation source found here is under an open licence. HadeethEnc permits offline redistribution on custom terms - is a 'third-party terms' bundle acceptable, and is trimming a hadith for a quiz item a meaning-altering modification?
9. Classical texts: for each text, which printed edition lies behind the Wikisource or OpenITI transcription, and does its vocalisation or tahqiq carry rights in the relevant jurisdictions? Is a fresh transcription from an out-of-copyright printing (for example an Arabic Collections Online scan) the cleaner route to a CC0 text?
10. Abu Shuja' al-Isfahani's death date is disputed in the sources read (593 AH vs. about 488 or 500 AH); decide how the app states it.
11. Museum and library images: Qatar Digital Library and Gallica allow non-commercial reuse at most without consent; the project's open licences allow downstream commercial reuse. Decide whether to link only.
12. Corpus Coranicum: ask BBAW what the 'CC BY 3.0' sentence in the imprint covers, given the same imprint reserves all rights.
13. Standards wording: agree a safe phrase for QTI (non-member), xAPI (ADL conformance pages unread) and IIIF (no endorsement). TEI and schema.org look unproblematic.
14. The three archive-derived rows (Qatar Digital Library, Gallica, Smithsonian) and the Smithsonian Terms of Use need a live re-check by a person in a normal browser.

## Fetch failures and workarounds

| Target | What happened | What was done instead |
|---|---|---|
| https://developer.quran.com/ | DNS: host does not resolve | Read https://api-docs.quran.foundation/ (developer portal), its Connected Apps guide and Developer Terms |
| https://www.qdl.qa/en and /en/copyright-ethical-terms-reuse | HTTP 403, bot challenge page, for every request | Read Internet Archive captures: terms page 2026-11-22, image-options (IIIF) page 2026-06-16; row down-graded |
| https://gallica.bnf.fr/edit/und/conditions-dutilisation-des-contenus-de-gallica | HTTP 403, bot challenge page | Read Internet Archive capture of 2026-12-06; row down-graded |
| https://www.si.edu/openaccess, /openaccess/faq, /termsofuse | HTTP 403 'request verification' | Read Internet Archive capture of the FAQ (2026-11-16); Terms of Use NOT read (archive capture empty); row down-graded |
| https://corpuscoranicum.de/ (all pages) | JavaScript-only shell, no text in HTML | Read imprint, FAQ and tools text from the site's own content endpoint at api.corpuscoranicum.de |
| https://www.museumwnf.org/about/legal-notice | JavaScript-only shell | Read the legal notice from the site's own content endpoint (/api/legal_notice) |
| https://hadeethenc.com/api-docs/ | Redirects to a JavaScript documentation viewer | Read the same documentation as JSON from the viewer's collection endpoint |
| https://adlnet.gov/projects/xapi/ | Connection refused / timed out (two tools) | Nothing - ADL conformance and adopter rules for xAPI are NOT verified |
| https://sunnah.stoplight.io/docs/api/ | HTTP 404 | Nothing - sunnah.com API documentation NOT read |
| https://fonts.qurancomplex.gov.sa/ and /wp02/en/?p=19 | Redirects to the new qurancomplex.gov.sa site (trial launch); old article URL 404 | Read new fonts index and Hafs font page, plus archive captures of the old site (2024-09-15, 2026-02-08); no licence text on any; font ZIP not downloaded |
| Internet Archive CDX index | Temporarily offline | Could not list other archived pages of the old King Fahd Complex font site |
| https://tei-c.org/guidelines/access/ (and a sub-path) | HTTP 404 (wrong address guessed) | Found and read https://tei-c.org/guidelines/licensing-and-citation/ |
| https://iiif.io/get-started/iiif-logo-usage/ | HTTP 404 (wrong address guessed) | IIIF logo / trademark policy NOT read; licence note on the disclaimer page read instead |
| https://qul.tarteel.ai/resources/quran-script/qpc-hafs-word-by-word | HTTP 404 (wrong slug guessed) | Sampled three other resource pages |
| Wikipedia REST API and Wikidata API | HTTP 429 rate limiting | Wikidata answered later for seven authors; dates otherwise from the islam.museum graph and OpenITI author URIs |
| GitHub licence API for sunnah-com/api and OpenITI/RELEASE | 'Not Found' - no licence file detected | Recorded as no detectable licence |
| https://kitab-project.org/ (home, data, corpus pages) | Opened, but no licence statement anywhere | Licence taken from the Zenodo record of the data set |

## Things not checked

- No data file, font package or PDF was downloaded, so licence texts shipped only inside downloads (Tanzil file headers, the Quranic Arabic Corpus file, King Fahd Complex font ZIPs) were seen only where the publisher also prints them on a web page.
- Per-item licences in Qatar Digital Library, Smithsonian and Met collections were not sampled; check each object's own mark.
- Only 3 of 547 QUL resources were sampled.
- For the ten classical texts, only the existence of the OpenITI folder and the Wikisource page was confirmed - not completeness, source edition or textual quality.
- General licence-compatibility statements (CC BY into CC BY-SA, CC BY-SA 3.0 into 4.0, OFL bundling) are standard readings, flagged where used; the Creative Commons compatibility pages and the OFL FAQ were not re-read in this session.
- Author death dates come from the islam.museum knowledge graph, OpenITI author URIs and Wikidata; where they disagree the row says so.
