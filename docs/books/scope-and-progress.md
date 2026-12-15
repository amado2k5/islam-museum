# Book publishing scope and progress

15 December 2026. Non-impacting documentation-only change under docs/books. Authorized by Ahmed in chat: keep the publishing log here, keep actual books out of the repository, extend to all courses, have Claude Duet evaluate and proofread each, correct and complete preparation, then publish through Amazon. English editions only. This records the approved scope; it does not change museum source data, licences, site, policies, submissions or deployment.

## Decisions

- Ahmed Abdel Aal is the named author; truthful AI assistance/generated-content disclosures. Supplied author avatar and biography; both project URLs in every book.
- Amazon paperback print on demand and Kindle; no ISBN Canada; free KDP ISBNs for paperbacks where eligible. Black-and-white interiors and colour covers. CA$29.99 selected for initial paperbacks; recheck each further volume against its actual print cost. Kindle CA$4.99 proposed based on approximately CA$5 request. No paid proofs, author copies or ads.
- Amazon-only book sales. Shopify is a referral catalogue with external edition links, not checkout or file delivery. Existing free web courses remain available. No KDP Select or unrestricted free-reading promises without checking eligibility. No public downloadable manuscripts.
- New-to-Islam, returning-to-learning and step-by-step discovery themes where accurate; advanced books retain prerequisites. Each title gets relevant metadata, not blanket beginner labels.
- Personal iPad review is optional and does not gate work. Complete preview PDFs include front cover, full interior, biography and back cover, outside the repo.

## Observed progress

- Initial drafts: ISL101 Vol 1 (466 interior pages), Vol 2 (454), QUR101 (650), plus two complete-course EPUBs. Three complete iPad PDFs created (468, 456 and 652 pages including covers). Initial EPUBCheck and PDF technical checks passed, but editorial/source checks remain open.
- One metadata-only first-paperback KDP draft saved. No files uploaded, ISBNs assigned, titles submitted or live ASIN links verified. Private account identifiers are deliberately excluded from this public log.
- Inventory: 102 units and 4,732 English lessons at 729985faa74bb0fd4cd5caeb4967157ceb862582. Remaining 100 units / 4,636 lessons extracted and rendered locally; English HTML production drafts prepared outside git. These are not final PDFs/EPUBs or reviewed books. Their source-review statements and lesson counts are specific to each course.
- Claude Duet received the initial manuscripts, EPUB text extraction, cover images and pricing. It returned ten concrete editorial leads. Its reported roughly 973 table rows include duplicates, style suggestions and possible extraction artefacts; these are not 973 independently verified factual errors. The 972-row correction CSV and separate coverage ledger were subsequently downloaded on 15 December; verification remains outstanding. It acknowledged that it had not checked factual claims against outside printed sources.
- Leads include unresolved citation keys, a sentence fragment, website-only wording, possible corrupted Arabic, a Pickthall 103:2 transcription issue, a foreword-location claim, a verse-count claim and an internal lesson inconsistency. Do not apply religious/source-text corrections on AI assertion alone.
- The expanded per-course Claude review requirement was sent in the existing task. No remaining-course book review is represented as complete.

## Rights evidence and limits

The root LICENSE-CONTENT.md separates CC BY-SA project prose, CC0 facts and third-party text rights. data/source/tanzil-translations.yaml and passage records label Pickthall English PD, while university/docs/research/rights-register.json flags translation-download terms. Copyright in the 1930 original must be distinguished from modern edits and digital distribution conditions. Repo labels alone do not close provenance checks.

A scan-linked transcription of Pickthall Quran 2:131 on Wikisource matches the displayed wording. This is a lead, not clearance of every passage. All displayed and inline quotations, their editions, territories and notices still require a documented decision. Gemini explicitly lacked live web/scan access; its response is not independent verification. Neither an AI review nor a disclaimer guarantees legality.

Evidence entry points: https://tanzil.net/trans/ ; https://tanzil.net/docs/Text_License ; https://commons.wikimedia.org/wiki/File:The_Meaning_of_the_Glorious_Koran_(1930).pdf ; https://archive.org/details/in.ernet.dli.2015.216140/

## Next steps

Verify and resolve the downloaded Claude correction table findings; finish quotation provenance checks; correct common production defects; prepare each remaining course's paginated volumes, covers and Kindle package; send each to Claude for full evaluation/proofreading; apply verified findings; run technical and visual checks and Amazon previews. Submit only cleared editions under the founder's authorization. Track Amazon-provided identifiers separately from verified live listing URLs and provide the populated Muse handoff after identifiers exist. Amazon review and any account title limits can constrain the release schedule.

No actual book, manuscript, full extracted text, portrait or cover is included in docs/books. This checkpoint is local until repository validation and PR integration complete.

## Review artifact checkpoint

Downloaded Claude’s 972-row correction CSV and coverage CSV. Actual severity counts: 102 must-fix rows, 482 should-fix rows, 388 optional rows. These are reviewer classifications, not verified defects; earlier summary counts referred to different subsets. The complete files remain outside git because they contain manuscript excerpts. Claude’s recommendation is no-go for the five initial editions until substantive findings and rights steps are resolved. The review used extracted text, not full rendered-page inspection.

## Source correction scope — 15 December 2026

The founder explicitly expanded this task in chat: “if these errors also reflect on the unversity website itself then please also fix those issues in the original website”. Approved scope now includes verified defects in university course lessons and their renderer, associated regression tests and this log. Risk: non-impacting wording/rendering corrections; no licence, frozen Quran passage, governance, hosting or submission-claim changes. Book-only formatting remains outside the course source. The English source corrections create translation follow-up debt where older translations exist; those are not silently represented as updated.

First source batch: ISL101 11.2 incomplete Nizari-branch sentence (Daftary, IIS, The Mediaeval Ismailis of the Iranian Lands); QUR101 8.1/8.2 inaccurate foreword-location claim and cross-reference (Pickthall 1930 Translator’s Foreword); QUR101 11.2 three-to-seven verse range (the lesson itself includes sura 107 with seven verses); QUR101 8.2 line-wrapped 1937 misparsed as an ordered list; missing citation context in structured lesson blocks.

Evidence: https://www.iis.ac.uk/scholarly-contributions/the-mediaeval-ismailis-of-the-iranian-lands/ ; https://en.wikisource.org/wiki/The_Meaning_of_the_Glorious_Koran_(1930)/Translator%27s_Foreword . The first sentence of the foreword describes the work’s aim; the cited statement about translation occurs in the second paragraph.

ETH101 and ARB101 complete interior drafts were sent to separate Claude Duet proofreading tasks on 15 December. Both tasks visibly started. They have no final covers yet; PDF ingestion converted them to text, so their review does not establish rendered-page quality.

Additional verified navigation fixes in the same batch: QUR101 11.1 now points forward to 11.2 instead of implying that its sura 109 reading already occurred; ISL101 11.3/11.4 use explicit sura:verse references where three full verses were unintentionally expanded within English sentences. Frozen Quran text is unchanged.

Rendered inspection of the two tables requested by Claude (ISL101 Vol 1 p302 and QUR101 p446) confirms that the empty corner cell is present and headers align. The apparent missing-cell defect is an extraction artifact for those pages; all 221 original HTML tables also have matching column counts. This does not substitute for final Kindle Previewer inspection.

Shared Arabic source corrections: seven existing hadith passage records (Bukhari 2, 1943, 2680, 7180, 1289, 4969; Ibn Majah 224) remove verified formula-removal remnants only, checked against their numbered Arabic texts on Sunnah.com. Original attribution and ordinary punctuation/asides are retained; each provenance source note identifies Codex/GPT-6 and the verification URL. No frozen Quran record, licence, label, summary or relation changes. These fixes are within the founder’s request to correct book errors at their original website source.

Further source verification: al-Dani’s digital text under Surat al-Samad (112) explicitly records five verses in the Makkan/Syrian counts and four in the others: https://khzanah.com/books/5542/text/ar/18 . QUR101 3.3 now scopes its invalid-reference exercise to the Kufan count and explains the alternative. Al-Jalalayn’s Arabic at https://quran.com/ar/1:4/tafsirs/ar-tafsir-jalalayn distinguishes its initial King reading from the Owner reading it then glosses. QUR101 10.4 updates the course paraphrase, explanation, answer and card consistently and distinguishes course English glosses from the quoted translation. These are digital-source checks, not a claim to have inspected a printed edition.

## Validation checkpoint — 15 December 2026

The first source-correction batch includes nine English lessons, seven shared hadith records and the structured-block citation renderer. All 48 lessons in each initial course pass lesson checks. Root validation completes with zero errors (8,341 existing warnings); coverage was regenerated with no resulting diff. University tests initially passed 236 of 238 checks; the two failed fault-injection checks detected real source/hash changes made while the suite was running. Source edits are now frozen while those two tests are rerun; the tests and approval rules were not weakened. The full root suite passed (84 files, 34,328 tests; two existing conditional skips). Both university fault-injection tests passed on rerun with stable source hashes. The final university release build passed: 33,917 pages, all 4,732 lessons and all 102 course units; 33,950 published-build files and zero missing canaries. This is a local build, not a live deployment.

Updated local review editions incorporate the first correction batch: 466 and 454 interior pages for ISL101, 648 for QUR101. Complete iPad PDFs include front cover, entire interior/biography and back cover (468, 456 and 650 pages). Both rebuilt EPUBs pass EPUBCheck with zero errors or warnings. Visual inspection confirms the author-page running header now says About the author. These are still review drafts: recitation, translation-witness and further rights checks are not closed.

Claude returned a coordinated 26-row Pickthall correction map, kept outside git with the manuscripts. Independent visual checks of the 1930 scan now also confirm 3:2 on printed page 67, 2:253 on page 58 and 20:8 on page 318. Book quotations and dependent exercises must be revised together; frozen website Quran records remain unchanged. Claude’s legal recommendations are leads, not legal clearance or newly imposed approval requirements.

The second source batch corrects three recitation examples in QUR101 6.1/6.4. Text-only model answers identify what the written text can and cannot establish; they no longer assert long vowels at the ends of sura 112 or al-fajr, or a nasal merger before lam. Al-Jamzuri’s primary rule is cited in 6.1. The explicitly fictional sura 103 sample now illustrates pauses and pitch without claiming a nonexistent lengthening mark. No actual recording is claimed to have been heard. These changes were checked against the displayed Arabic and https://usul.ai/t/tuhfat-atfal.

The second batch passes QUR101’s 48 lesson checks, all six citation regression cases and another complete university release build (33,917 pages; 33,950 files; zero missing canaries). The root suite remains applicable: this follow-up changes university lesson prose and documentation only, with no further root data or code changes.

ARB101’s separate Claude review returned 537 rows, including 36 reviewer-labelled must-fix items. Its full CSV and coverage ledger are stored outside git; verification is pending. The website already randomizes choice options in its client, so the reported correct-answer-first issue belongs to the static book export. ETH101 review remains in progress.

## Founder update and ARB101 batch

On 15 December the founder instructed: “please complete all the remaining steps now. we do not need claude duet for checking and verifying and we can use its services later.” No further Claude request is needed or authorized before the previously specified 14:12 Toronto limit. Existing reviewer findings are evidence leads; verification continues independently. The founder also instructed: “for the repo do not wait on any build/ci/test”. Repository CI/build/test completion is therefore no longer a task blocker; this overrides the local wait gate for this work. Book content, rights and Amazon-preview checks remain separate.

PR #11630 merged as f1426352a98cbc9ad1ecf921e2192e32fc7d52ff. No production deployment was started.

The next ARB101 source batch corrects ten lessons: an omitted ra in the description of a word, the four joining groups in al-islam, one waw counted as two, six letters counted as five, two hamzas counted as three, five syllables counted as three, two feminine endings counted as three, incorrect emphatic-letter transliteration, and an invented grammar example assigned to the Prophet. The example now uses a teacher and is explicitly labelled constructed. The plural farḍ/furūḍ is checked against Salmone’s 1889 dictionary (https://arabiclexicon.hawramani.com/فرض/); farīḍa/farāʾiḍ is distinguished, and the masāʾil pattern and corresponding exercise are corrected. All 48 ARB101 lessons passed the lesson checker before the founder’s no-wait instruction. Other ARB101 findings remain under review; this is not a claim that the book is ready.
