# Gemini's review of Islamic Studies 10 (is-g10), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google; the mode shown was "Hydrogen"), in the founder's own Chrome.
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course printed as three PDF parts (111, 110 and 119 pages, 340 in all; same text as the 336-page file, never committed), sent one after another in the one chat. It said it read all 340 pages.
- The request is in `review-log.json` (`request`).
- Below is what the reviewer answered, as the page gave it. Honorific signs and Arabic script are replaced by a marker. Link labels of web pages it consulted may appear as stray lines.

---
## Part 1

Part 1 Pre-Publication Review: is-g10-part1.pdf (Pages 1–111)
Pages read in full: 111 of 111.
Course status: Not approved for publication.
I have reviewed every page of Part 1 (Course page, For parents and teachers, Unit 1, Unit 2, and Unit 3 through Lesson 12). Note that some findings below identify text-layer scrambling in the Arabic PDF extraction (specifically on pages 108), which should be verified in the source HTML/YAML and rendered page images before publication.
Severity Summary (Part 1)
Severity Count
Critical 0
High 1
Medium 5
Low 6
Total 12
Findings
G-H01 — High
Location: Unit 3, Lesson 12: A verse, a measurement and a decision (is-g10.u3.l12, l12.yaml, PDF p. 108), Qur'an 16:43 and 17:36 Arabic text blocks.
What is wrong: The Arabic text for both Qur'an 16:43 and 17:36 is severely scrambled/garbled in the PDF extraction:
16:43 renders as: [Arabic text] 17:36 renders as: [Arabic text] Evidence: Compare against the clean Tanzil Uthmani rendering of 17:36 used earlier in Unit 1 (pp. 11, 25, 31): [Arabic text] . In Lesson 12, the script has inverted character ordering and broken ligatures/diacritics. If this is only a PDF font-encoding artifact, it still breaks screen readers, copy-paste, and text-based verification; if it originates from the rendered HTML/YAML, learners are being shown corrupted Qur'an text.
Proposed fix: Inspect the source YAML (l12.yaml) and rendered page images immediately. Ensure both verses use the exact, unmodified Tanzil Uthmani UTF-8 string used in Unit 1, and regenerate the PDF with proper Arabic shaping/BiDi font embedding.
G-M01 — Medium
Location: Unit 2, Lesson 5: Arguing about belief (is-g10.u2.15, l05.yaml, PDF p. 55), Step 2 of 4.
What is wrong: "The museum's records, following the historian Ahmad Amin, say that kalam arose in the early Abbasid period out of the study of creed. They name causes from inside the Muslim community and causes from outside it. This lesson lists two inner ones."
Evidence: Dating the rise of kalam to the "early Abbasid period" is an oversimplification/historical inaccuracy. While systematic Abbasid-era kalam matured in the late 8th–9th centuries, proto-theological kalam debates (e.g., Qadariyya, Murji'a, early Mu'tazila, and Khariji/Shi'i polemics on iman and free will) began in the late Umayyad period. Additionally, stating "This lesson does not list [the outer causes], so do not guess what they were" is pedagogically frustrating for Grade 10 learners (ages 15–16) and unnecessarily secretive.
Proposed fix: Revise to state that kalam began taking shape during the Umayyad period and flourished/systematized in the early Abbasid period. Either briefly name the outer causes (e.g., encounters with Christian, Jewish, and Greek philosophical arguments) or simply omit the teasing reference to unlisted outer causes.
G-M02 — Medium
Location: Unit 2, Lesson 5: Arguing about belief (is-g10.u2.15, l05.yaml, PDF p. 55), Step 2 of 4.
What is wrong: "The records report that some Sunnis and Hanbalis regarded rational argument about creed as a blameworthy innovation. Say 'some': this is not a claim about all of them."
Evidence: Saying "some Sunnis and Hanbalis" treats Hanbalis as though they are separate from Sunnis rather than one of the four mainstream Sunni legal/theological traditions. It also lacks precision regarding which Hanbalis (e.g., early ahl al-hadith critics of kalam such as Ahmad ibn Hanbal's followers, as distinct from later Hanbali scholars who engaged in rational theology).
Proposed fix: Change to "some Sunnis—including many early Hanbalis and ahl al-hadith scholars—regarded..."
G-M03 — Medium
Location: Unit 2, Lesson 7: Why copying was not enough (is-g10.u2.17, l07.yaml, PDF p. 65), Step 2 of 4.
What is wrong: "From this he concluded that following others, or taqlid, does not excuse a person."
Evidence: Presenting taqlid unqualifiedly as something that "does not excuse a person" risks misleading Grade 10 learners into conflating taqlid in usul al-din (foundational creed, which al-Maturidi is discussing in Kitab al-Tawhid) with taqlid in furu' (practical legal rulings, which mainstream Sunni Islam widely permits for laypeople). The brief note at the bottom ("It is not advice to set aside your teachers") does not actually explain the theological vs. legal distinction.
Proposed fix: Clarify in the main text that al-Maturidi is addressing taqlid in foundational belief (creed), not following a qualified scholar in everyday legal practice (fiqh).
G-M04 — Medium
Location: Unit 3, Lesson 9: Ibn Rushd puts a question to the law (is-g10.u3.19, l09.yaml, PDF p. 93), Step 2 of 4.
What is wrong: "Where the outward wording of a text seems to differ from what has been demonstrated, he held that it should be given a figurative interpretation, within the rules of the Arabic language."
Evidence: In Fasl al-Maqal, Ibn Rushd does not apply ta'wil (figurative interpretation) solely on the basis of "demonstration" without qualification; he explicitly limits who is permitted to perform and be taught such interpretation (only the demonstrative class of scholars, warning against sharing ta'wil with the general public). Omitting his audience/class restriction softens and slightly generalizes his actual position.
Proposed fix: Add a concise sentence noting that Ibn Rushd restricted figurative interpretation to qualified scholars capable of demonstration, not as a general method for everyone.
G-M05 — Medium
Location: Unit 3, Lesson 11: The date palms of Madinah (is-g10.u3.l11, l11.yaml, PDF p. 103), Step 2 of 4.
What is wrong: "Sahih Muslim 2363 narrated by Aishah, and Anas ibn Malik — In our words: A second account of the date palms, in which Prophet Muhammad [Arabic text] tells the people that they know the affairs of their world better."
Evidence: The citation accurately points to Sahih Muslim 2363, which combines Aishah and Anas ibn Malik's report ("You have better knowledge of the affairs of your world"). However, the lesson omits the preceding sentence in that report (that if it is a matter of their religion, it is to be referred to him), which is already summarized in 2362 above it. Also, Sahih Muslim 2362 (Rafi ibn Khadij) has two key clauses ("I am only a human being; when I command you to do something in religion, take it, and when I command you from my own opinion, I am only a human being"). Dropping the word "command" in the second clause slightly softens the wording.
Proposed fix: Keep the parallel wording in 2362 ("when I command you from my own opinion, I am only a human being") and note in 2363 that the report also affirms referring religious matters back to the Prophet [Arabic text] .
G-L01 — Low
Location: Unit 1, Lesson 1: Three words to start with (is-g10.u1.11, l01.yaml, PDF p. 9), and throughout Part 1 (pp. 9–101).
What is wrong: Multiple record IDs in the grey metadata lines use the digit 1 instead of the lowercase letter l for lesson numbers (is-g10.u1.11, 12, 13, 14; u2.15, 16, 17, 18; u3.19, 110), whereas Lessons 11 and 12 correctly switch to l11 and l12 (is-g10.u3.l11, is-g10.u3.l12).
Evidence: Likely an OCR/font rendering artifact in the PDF header bar for l01–l10 or inconsistent record IDs in the YAML files.
Proposed fix: Verify record IDs in source YAML files and standardize to l01–l12 across the series.
G-L02 — Low
Location: Unit 1, Lesson 2: Look, then think (is-g10.u1.12, l02.yaml, PDF p. 20), Step 4 of 5.
What is wrong: The Pickthall translation of Qur'an 88:18 uses "the heaven", while the lesson text and MCQs consistently say "the sky" without noting the wording equivalence.
Evidence: Pickthall 88:18 reads And the heaven, how it is raised?, while Step 4 asks about 88:18 explains why the sky is blue and the model answer says how the sky is raised.
Proposed fix: Add a brief parenthetical on first use: "the sky (Pickthall translates al-sama' as 'the heaven')."
G-L03 — Low
Location: Unit 1, Lesson 3: Bring your proof (is-g10.u1.13, l03.yaml, PDF p. 24), Step 2 of 5 (Qur'an 2:111).
What is wrong: Broken inline line wrapping / spacing around the honorific/name: and tells Prophet Muhammad \n How we are using it here \n to say: bring your proof, if you are truthful.
Evidence: The PDF layout puts the heading How we are using it here in the middle of the sentence belonging to Ask for the proof.
Proposed fix: Fix the layout/template block order so to say: bring your proof, if you are truthful. renders inside the Ask for the proof paragraph.
G-L04 — Low
Location: Unit 1, Lesson 4: Where knowledge stops (is-g10.u1.14, l04.yaml, PDF p. 31), Step 2 of 5 (Qur'an 17:85).
What is wrong: Same PDF layout glitch: is told to say that the Spirit is by command of his Lord, \n They will ask about the Spirit. Prophet Muhammad \n and that of knowledge people have been given only a little.
Evidence: Heading/sentence interleaving disrupts readability.
Proposed fix: Correct the PDF export CSS/float clearing around the inline honorific span.
G-L05 — Low
Location: Unit 1, Lesson 3: Bring your proof (is-g10.u1.13, l03.yaml, PDF p. 28), Step 5 of 5 (Try another example).
What is wrong: Right-edge text clipping on PDF page 28: What is a fair thing to d (cuts off o?). Similar minor right-edge clipping occurs on several pages (e.g., pp. 21, 27, 42, 62, 67, 78, 80, 82, 84) in the screenshot-embedded blocks.
Evidence: Visual inspection of rendered page images.
Proposed fix: Adjust print-stylesheet margins or screenshot capture width before publishing the PDF review/print pack.
G-L06 — Low
Location: Unit 2, Lesson 6 (is-g10.u2.16, p. 60), Lesson 7 (is-g10.u2.17, p. 65), Lesson 8 (is-g10.u2.18, p. 70), Unit 3, Lesson 9 (is-g10.u3.19, p. 93), and Lesson 10 (is-g10.u3.110, p. 98).
What is wrong: Classical works are cited with volume/page numbers ("in the edition the course uses") without naming the edition in Lesson 6 (al-Mustasfa), Lesson 7 (Kitab al-Tawhid), and Lesson 8 (Dar' Ta'arud al-'Aql wa-al-Naql), whereas Lesson 9 names Muhammad Imara and Lesson 10 names Muhammad Muhammad Jabir.
Evidence: Inconsistent bibliographic practice across adjacent units.
Proposed fix: Either name the edition inline in Lessons 6–8 as done in Lessons 9–10, or note "(see Sources page for edition details)" consistently in all five lessons.
Ready for Part 2 (is-g10-part2.pdf, 110 pages). I will continue numbering from G-H02, G-M06, and G-L07 as applicable.

## Part 2

Review status: Not approved. This review covers Part 2 of 3 (is-g10-part2.pdf), 110 of 110 pages read in full (–).

Note: Because Part 1's final finding ID is not present in this conversation, findings below use sequential IDs P2-01–P2-08 so they can be re-indexed cleanly after Part 1.

Severity Summary
Severity Count
Critical 0
High 1
Medium 1
Low 6
Detailed Findings

P2-01 — High | is-g10.u6.l22 (Unit 6, Lesson 22: One word, more than one reading)

Quoted words: [Arabic text]... (Qur'an 2:30) and [Arabic text]... (Qur'an 6:165)

Evidence: The extracted Arabic text layer for both Qur'an verses is scrambled/corrupted, breaking search, copy-paste, and screen-reader accessibility (unlike the clean Uthmani text in earlier units).

Proposed fix: Re-export/regenerate this page from the frozen Tanzil Uthmani source with proper Arabic font shaping and ToUnicode mapping.

is-g10-part2.pdf

P2-02 — Medium | is-g10.u4.l15 (Unit 4, Lesson 15: Five things to protect, Step 3)

Quoted words: Lineage or property (used as the answer button and feedback header for both "A family record keeps clear who a child's parents are." and "A borrowed bicycle is returned to its owner undamaged.")

Evidence: Two of al-Ghazali's distinct five aims are collapsed into a single sorting option, creating an ambiguous UI label in the matching exercise.

Proposed fix: Split Lineage or property into two separate options: Lineage and Property.

is-g10-part2.pdf

P2-03 — Low | is-g10 (Table of Contents)

Quoted words: 0. Unit 1 check, form B, 10. Unit 5, Lesson 17, '0. Unit 8, Lesson 32

Evidence: Several list numbers in the Contents are truncated or mis-prefixed (0.–9., 10.–16., '0.–'8.).

Proposed fix: Regenerate the Table of Contents with continuous numbering 1.–78..

is-g10-part2.pdf

P2-04 — Low | is-g10.u4 check B (Unit 4 check, form B, Q4)

Quoted words: An invented swimming club say says: Swim in pairs.

Evidence: Duplicate verb typo (say says).

Proposed fix: Change to An invented swimming club says: Swim in pairs.

is-g10-part2.pdf

P2-05 — Low | is-g10.u5 summary (Unit 5 summary, Words from this unit)

Quoted words: excess / going further than is right, so that it overwhelms followed immediately by excess / going further than is right, so that other goods are pushed out

Evidence: The glossary repeats the term excess twice with slightly different definitions drawn from Lessons 18 and 19.

Proposed fix: Combine into one unified glossary entry (e.g., going further than is right, so that it overwhelms or pushes out other goods).

is-g10-part2.pdf

P2-06 — Low | is-g10.u3–u6 (Lessons 13–23, Without a screen blocks)

Quoted words: Without a screen: Without a screen

Evidence: The section label is duplicated verbatim at the bottom of Lessons 13–23 (and several PDF pages also include partially cropped duplicate screenshot images above the rendered text).

Proposed fix: Deduplicate the heading to Without a screen in the template and clean up the redundant screenshot pagination artifacts in the review-copy export.

is-g10-part2.pdf

P2-07 — Low | is-g10.u4.l16 and is-g10.u5.l17

Quoted words: Al-Shatibi (died 790 AH) and Al-Ghazali (died 505 AH)

Evidence: Earlier units and Lesson 15 give both AH and CE dates (505 AH/1111 CE), whereas Lessons 16 and 17 omit the CE year.

Proposed fix: Standardize to AH (CE) on first mention in each lesson (790 AH (1388 CE) for al-Shatibi; 505 AH (1111 CE) for al-Ghazali).

is-g10-part2.pdf

P2-08 — Low | is-g10.u3 summary (Sources list)

Quoted words: Sahih Muslim 2363, narrated by Aishah, and Anas ibn Malik

Evidence: Unnecessary comma before and in a two-item narrator list.

Proposed fix: Change to Sahih Muslim 2363, narrated by Aishah and Anas ibn Malik.

is-g10-part2.pdf
Course approval: Not granted. Part 2 remains draft and requires human scholarly, pedagogical, and technical review before publication.

## Part 3

Review status: Not approved. This review covers Part 3 of 3 (is-g10-part3.pdf), 119 of 119 pages read in full (sources 222–340). Combined with Parts 1 and 2, the cumulative total read across all three parts is 340 pages.
Severity Summary (Part 3)
Severity Count
Critical 0
High 0
Medium 1
Low 5
Detailed Findings
G3-01 — Medium | source registers (Sources used in the course — Works / Tanzil Quran Text and Riyad al-Salihin)
Quoted words: Sahih Muslim 8 on this page. (under Sahih Muslim), Read, for Islamic Studies 6 (under Tafsir Ibn Kathir and Ma'arif al-Qur'an), One point in lesson 24 of Islamic Studies 6 (under Quranic Arabic Corpus), and Cited in Hadith 6, lesson 23 (under Riyad al-Salihin).
Evidence: The Sources used in the course section at the back of is-g10 pulls in the global site-wide source register (/en/sources/), referencing works, cross-course notes, and an open question on Sahih Muslim 8 that do not appear in Grade 10. For a standalone course review copy, this creates broken internal references (e.g., Sahih Muslim 8 is not listed on the Grade 10 Sources page).
Proposed fix: Filter the exported course-level Sources appendix to entries used in is-g10 only, or add a brief header note clarifying that /en/sources/ is the shared multi-course register.

is-g10-part3.pdf
G3-02 — Low | is-g10 (Table of Contents, Part 3 copy)
Quoted words: 0. Unit 1 check, form B, 10. Unit 5, Lesson 17, 12. Unit 6, Lesson 24, '0. Unit 8, Lesson 32
Evidence: The Contents list repeats the truncated/corrupted numbering seen in Part 2 (0.–9., 10.–16., '0.–'8.).
Proposed fix: Regenerate the Table of Contents with continuous numbering 1.–78..

is-g10-part3.pdf
G3-03 — Low | is-g10.u6.l24–u8.l32 (Without a screen blocks)
Quoted words: Without a screen: Without a screen
Evidence: The section label is duplicated verbatim at the bottom of Lessons 24–32 (continuing the same template issue from Part 2).
Proposed fix: Deduplicate the heading to Without a screen in the lesson template.

is-g10-part3.pdf
G3-04 — Low | is-g10.u8.l31 (Unit 8, Lesson 31: The paragraph that says stop, Step 2)
Quoted words: Al-Ghazali (died 505 AH)
Evidence: Consistent with the minor date-formatting variance noted in Part 2, the CE year is omitted here, whereas the Sources register gives 505 AH / 1111 CE.
Proposed fix: Standardize to Al-Ghazali (died 505 AH / 1111 CE).

is-g10-part3.pdf
G3-05 — Low | is-g10.u6.l24–u8.l32 (Unit 6–8 lesson records & Sources page)
Quoted words: Record: is-g10.u6.124, Record: is-g10.u7.125, Record: is-g10.u8.129 (through 132) and Dar alKutub al-Ilmiyya
Evidence: In the PDF text layer, lesson IDs render l24–l32 as 124–132 (lowercase l extracted as 1), and al-Mustasfa has a replacement character (``) in Dar alKutub al-Ilmiyya.
Proposed fix: Verify the source YAML uses ASCII hyphen - (not a non-breaking hyphen/control character) in Dar al-Kutub al-Ilmiyya, and check font glyph/ToUnicode mapping for lowercase l in monospace/header metadata.

is-g10-part3.pdf
G3-06 — Low | is-g10.u8 (Unit 8, Sources list & al-Mustasfa reference)
Quoted words: Sahih Muslim 2363 ... narrated by Aishah, and Anas ibn Malik (in the Sources register) and Al-Shatibi, who died in 790 of the Hijra (in the podcast script)
Evidence: Minor copy/style inconsistencies: an extraneous comma before and in a two-item narrator list, and the podcast script uses 790 of the Hijra while lessons use AH and CE years.
Proposed fix: Remove the comma in Aishah and Anas ibn Malik, and align podcast date phrasing with 790 AH (1388 CE) if desired for consistency.

is-g10-part3.pdf
Page Coverage & Totals
Part 3 read in full: 119 of 119 pages (–).
Total read across all three parts: 340 pages (Part 1: 111 pages + Part 2: 110 pages + Part 3: 119 pages).
Course approval: Not granted. All three parts of is-g10 remain draft and require human scholarly, pedagogical, and technical review before publication.

is-g10-part3.pdf

## Check of the changed text, in the same chat

Gemini said it had read the whole change file in full and did not approve the course. It raised one medium
point, logged here as G-R01: in is-g10.u6.l22 the words "No commentator is named." were left over from the earlier
draft and contradicted the sentence naming Ibn Kathir. It proposed removing them.
