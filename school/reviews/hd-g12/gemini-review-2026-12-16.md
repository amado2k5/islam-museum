# Gemini's review of Hadith 12 (hd-g12), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- Two chats in the founder's account, 16 December 2026 (their addresses are private and are not recorded here).
- Review copy: the whole course as one PDF of 329 pages (`school/tools/review-pdf.mjs`; never committed), in three
  parts. Gemini first said it had read 317 pages; pages 318 to 329 were then sent. Asked again in the same chat (pages 318-329, then 1-12) it
  could not confirm that it had read every page, so a second, whole-course review was asked for in a new chat.
- Second review (the one the release rests on for Gemini's reading): the course as it then stood, after the first
  fixes, in three files of 110, 110 and 109 pages in one new chat. It said it had read each file in full.

Below are its answers as read from the page of the chat. Arabic script and honorific signs, if any, are replaced by
a marker.

---

Gemini said

hd-g12

I have read 317 of the 329 pages in full (pages 1–109, 110–218, and 219–317; pages 318–329 were not included in the PDF extract provided to me, cutting off mid-entry on Jami al-Tirmidhi 2318 in the Sources section). Because those final 12 pages are missing from my context, I cannot review the remainder of the Sources used in the course or verify whether any issues occur there.

Severity Confirmed Problems Doubts / Needs Verification Total
Critical 0 0 0
High 1 2 3
Medium 6 3 9
Low 4 0 4
Total 11 5 16

Note: This review does not approve the course and does not confirm religious accuracy.

Confirmed Problems
High

HD12-01 (High) — Qur'an & Hadith / Course Constraint

Location: Podcast: draft script (p. 313, hd-g12 podcast, school/content/courses/hd-g12/podcast.yaml)

Words at fault: O ye who believe! Guard your duty to Allah, and speak words straight to the point; He will adjust your works for you and will forgive you your sins. Whosoever obeyeth Allah and His messenger, he verily hath gained a signal victory.

Evidence: The course brief states that no translation of a report is meant to be reproduced, and while Qur'an verses are explicitly allowed in the Pickthall (1930) translation, the podcast script reproduces Pickthall's translation without the required Arabic Uthmani text from Tanzil or the Tanzil attribution block that appears in the lessons (pp. 198, 204, 281, 296).

Proposed fix: Either include the unchanged Tanzil Arabic text with its attribution block alongside Pickthall's translation in the podcast page, or paraphrase the verses in the script instead of reproducing the translation verbatim.

Medium

HD12-02 (Medium) — Qur'an & Hadith / Internal Consistency (Truncated/Missing Source Metadata)

Location: Unit 2, Lesson 6: Where the routes meet (p. 52, hd-g12.u2.16, school/content/courses/hd-g12/lessons/106.yaml) and Unit 2 investigation (p. 68, hd-g12.u2 investigation, school/content/courses/hd-g12/units/u2.yaml)

Words at fault: One route runs from al-Bukhari through Musaddad, Yahya, Shu'bah and Qatadah to Anas.

Evidence: The chain names "Yahya" without a patronymic (unlike Muslim 45 on the same page, which specifies "Yahya ibn Sa'id"). Later on p. 53 the lesson itself warns: "If two names look alike, such as Yahya and Yahya ibn Sa'id, do not join them unless your source shows they are the same person." Leaving "Yahya" bare in Bukhari 13's chain description creates avoidable ambiguity for Grade 12 learners when it is the same narrator (Yahya ibn Sa'id al-Qattan) in standard editions, or at minimum needs a note explaining that the dataset lists only "Yahya".

Proposed fix: Add a brief parenthetical or note explaining that the chain as read lists "Yahya" (unqualified) rather than silently abbreviating it, and verify against a printed edition whether it is Yahya ibn Sa'id al-Qattan.

HD12-03 (Medium) — Teaching & Assessment / Internal Consistency (Missing Option/Distractor Defect)

Location: Unit 1, Lesson 1: The parts of a reference (p. 11, hd-g12.u1.11, school/content/courses/hd-g12/lessons/101.yaml)

Words at fault: Book 2 (Faith), report 6 — "A section and a place inside it is another way to the same entry."

Evidence: In Lesson 1, Step 3 asks learners to sort "Book 2 (Faith), report 6" as "Helps find the place", which is correct, but the concept of "two ways of counting to one entry" is not actually taught until Lesson 2 (p. 16). Learners starting at Lesson 1 may be confused why a single report has two different numbers (13 vs. Book 2, report 6).

Proposed fix: Either cross-reference Lesson 2 in the feedback panel for "Book 2 (Faith), report 6" or briefly explain in Step 2 of Lesson 1 that collections can have both an overall number and a book-and-report number.

HD12-04 (Medium) — Internal Consistency (Record ID Typos / File Path Formatting)

Location: Multiple pages in the review PDF (e.g., pp. 9, 15, 20, 25, 30, 44, 51, 56, 61, 81, 87, 92, 97, 117, 122, 127, 132, 152, 158, 164, 170, 190, 196, 202, 208, 228, 234, 240, 246, 267, 273, 279, 284)

Words at fault: File names rendered as 101.yaml, 103.yaml, 104.yaml, 105.yaml, 106.yaml, 107.yaml, 108.yaml, 109.yaml, 110.yaml, 111.yaml, 116.yaml, 117.yaml, 118.yaml, 119.yaml, 120.yaml, 121.yaml, 122.yaml, 123.yaml, 124.yaml, 125.yaml, 126.yaml, 127.yaml, 128.yaml, 129.yaml, 130.yaml, 131.yaml, 132.yaml and record IDs rendered as hd-g12.u1.11, hd-g12.u1.12, etc. (using numeral 1 instead of letter l).

Evidence: Some lessons use l02.yaml, l12.yaml, l13.yaml, l14.yaml, l15.yaml, while most are OCR/typeset as 101.yaml / 11 instead of l01.yaml / l1. In addition, the grey line on p. 102 reads hdg12/units/u3.yaml and on p. 290 reads school/content/courseshd-/ g12/units/u8.yaml.

Proposed fix: Standardise the review-copy build template so record IDs and file paths render cleanly without hyphenation breaks or l/1 confusion.

HD12-05 (Medium) — Sunni Scholarship / Attribution

Location: Unit 4, Lesson 13: The name that is not there (p. 118, hd-g12.u4.113) and Unit 4, Lesson 14: Two chains, one remark (p. 123, hd-g12.u4.114)

Words at fault: Al-Tirmidhi says others report it this way and that to him this is more correct than the chain through Abu Salamah; he adds that Ali ibn al-Husayn did not meet Ali ibn Abi Talib.

Evidence: The remark that Ali ibn al-Husayn did not meet Ali ibn Abi Talib is included in the card and summary, yet the lesson never explains why al-Tirmidhi mentions Ali ibn Abi Talib here (since the chain in 2318 goes directly from Ali ibn al-Husayn to the Prophet, not through Ali ibn Abi Talib). To a 17–18-year-old learner, this sentence appears disconnected and potentially confusing.

Proposed fix: Add a one-sentence note clarifying that al-Tirmidhi mentions Ali ibn Abi Talib because some narrators/reports attribute this saying through him, or remove the dangling clause if the dataset context is not explained.

HD12-06 (Medium) — Internal Consistency (Terminology Shift)

Location: Unit 6, Lesson 22 (p. 200, hd-g12.u6.122) and Unit 6 check, form A (p. 219, hd-g12.u6 check A)

Words at fault: Sincere good will: to God, His Book, His Messenger, Muslim leaders and people.

Evidence: Throughout the rest of the course (including the Muslim 55 card on p. 197, p. 218, and the podcast on p. 312), the course consistently uses "Allah" in English prose and paraphrases. Switching to "God" in the correct-answer option for both Lesson 22 Step 5 and Unit 6 Check A Q3 is inconsistent with the course's house style.

Proposed fix: Use "Allah" consistently in all correct-answer options and model answers, matching the source cards.

HD12-07 (Medium) — Teaching & Assessment (Answer Given Away / Repetitive Scenario)

Location: Unit 4, Lesson 13 (p. 119), Unit 4 investigation (p. 137), Unit 5, Lesson 18 (p. 160), Unit 5, Lesson 19 (p. 166)

Words at fault: Multiple lessons reuse the exact same chain sketch diagram and exact same Q&A facts for Jami al-Tirmidhi 2317 and 2318 without introducing fresh practice cases in the sorting/ordering tasks.

Evidence: Grade 12 learners see the identical 2317/2318 comparison across Units 4 and 5 (and the identical "brother or neighbour" Muslim 45 / Bukhari 13 comparison across Units 1, 2, 7, and 8). While reinforcement is good, the unit checks (e.g., Unit 4 Check A Q3, Unit 5 Check A Q3) test recall of the exact card shown directly above the question.

Proposed fix: Keep the anchor reports for tracing, but vary the transfer/check questions to use short, unfamiliar scenarios or different aspects of the same report so comprehension—not just copying from the card above—is tested.

Low

HD12-08 (Low) — Presentation / Formatting

Location: Unit 1, Lesson 2 (p. 18, hd-g12.u1.12) and Quick refreshers (p. 305, hd-g12 refreshers)

Words at fault: "Muslim $45^{\prime\prime}$ (p. 18) and "number $45^{\prime\prime}$" (p. 305).

Evidence: Stray LaTeX math-mode formatting ($...^{\prime\prime}$) rendered into the PDF text for ordinary quotation marks around the number 45.

Proposed fix: Replace with plain text "Muslim 45" and "number 45".

HD12-09 (Low) — Presentation / Table of Contents

Location: Contents (pp. 1–2)

Words at fault: Numbering breaks in the table of contents (0. Unit 1 check, form B, 10. Unit 5, Lesson 17, '0. Unit 8, Lesson 32, '5. Quick refreshers, etc.).

Evidence: Build/OCR artefacts corrupted the leading digits of several contents entries.

Proposed fix: Regenerate the Table of Contents numbering cleanly (1 through 78).

HD12-10 (Low) — Suitability for Ages 17–18 / Tone

Location: Unit 3, Lesson 9 (p. 82, hd-g12.u3.19) and Unit 7 investigation (p. 253, hd-g12.u7 investigation)

Words at fault: "Nadia, an adult learner" (p. 82) and "Four adult students share a kitchen." (p. 253).

Evidence: Minor copy-paste carryover from an adult-track template; the course is specifically written for Grade 12 (ages 17–18).

Proposed fix: Change "adult learner" to "student" or "Nadia, 18", and "Four adult students" to "Four older students" or "Four students" to match the rest of the course.

HD12-11 (Low) — Internal Consistency (Lesson 1–32 Link Labels)

Location: Course page (pp. 3–5)

Words at fault: 1.1 What does a hadith reference tell you?, 2.2 Why can two numbers name one report?, 1.5 Which collections carry this report?, 4.8 What has tracing shown, and what not?, etc.

Evidence: The unit lesson list mixes unit-relative numbering (1., 2., 3., 4.) directly against global lesson numbers (1–32), creating confusing strings like 4.8 and 1.13.

Proposed fix: Format consistently as Lesson 1, Lesson 2 ... Lesson 32 or 1.1, 1.2, etc., with a clear separator.

Doubts / Items Requiring Human Scholar or Dataset Verification

HD12-D1 (High — Doubt) — Qur'an & Hadith (Dataset Verification Pending)

Location: All hadith cards across the course (pp. 10–317)

Words at fault: All collection numbers, chain names, and scholar gradings cited from fawazahmed0/hadith-api (e.g., Sahih al-Bukhari 13, Sahih Muslim 45, Sahih Muslim 47, Sahih Muslim 55, Sunan Abi Dawud 4944, Jami al-Tirmidhi 1926, 1987, 2007, 2317, 2318, 2515, Sunan al-Nasai 4197, 4199, 5016, Sunan Ibn Majah 66).

Evidence: As the course itself repeatedly states, every reference, narrator list, and grading was read from an open dataset (fawazahmed0/hadith-api) and has not been checked against printed scholarly editions by a human scholar. Because I cannot independently verify the printed-edition numbers or the exact wording of the Arabic gradings in this turn, all of these must be flagged as unverified by a specialist.

Proposed fix: Before publication, have a qualified hadith specialist check every reference, chain name, and scholar grading against standard printed editions (e.g., Dar al-Ta'sil, Darussalam, or standard critical editions of al-Tirmidhi).

HD12-D2 (High — Doubt) — Qur'an & Hadith (Unreadable/Missing Final Pages)

Location: Pages 318–329 (Sources used in the course)

Words at fault: Not visible in the provided PDF extract.

Evidence: The PDF text provided to me ends mid-line on p. 317 (Tracing and passing on: Lesson 13, Lesson 1). I could not inspect the remaining 12 pages of the Sources register.

Proposed fix: Re-supply pages 318–329 for review before any sign-off.

HD12-D3 (Medium — Doubt) — Qur'an & Hadith (Wording of Sunan Abi Dawud 4944)

Location: Unit 3, Lesson 11 (p. 94, hd-g12.u3.111) and Sources (p. 316)

Words at fault: the leaders of the believers and their people in general, and the leaders of the Muslims and their people in general.

Evidence: The duplication (leaders of the believers... and the leaders of the Muslims...) is unusual for a paraphrase of Abi Dawud 4944 and may reflect a narrator-doubt or variant phrasing in the dataset. It should be verified against a printed edition of Sunan Abi Dawud.

Proposed fix: Check the Arabic text of Sunan Abi Dawud 4944 in a printed edition and clarify whether the phrasing is a narrator's "or" (aw) rather than "and".

HD12-D4 (Medium — Doubt) — Qur'an & Hadith (Attribution of Gradings to Zubayr Ali Zai)

Location: Unit 5, Lesson 20 (pp. 172–175, hd-g12.u5.120) and Unit 5 investigation (p. 178)

Words at fault: Zubayr Ali Zai calls its chain fair (for Jami al-Tirmidhi 2007).

Evidence: The lesson carefully distinguishes "its chain is fair" from "the report is fair". This exact wording should be confirmed against the printed Darussalam English/Arabic edition of Jami al-Tirmidhi with Zubayr Ali Zai's takhrij.

Proposed fix: Verify the exact wording of Zubayr Ali Zai's grading of Tirmidhi 2007 against the printed Darussalam edition.

HD12-D5 (Medium — Doubt) — Safety / Extremist Organisations Check

Location: Entire readable corpus (pp. 1–317)

Evidence: No terrorist organisation is named or alluded to anywhere in pages 1–317. Because pages 318–329 were not provided, I cannot confirm that those final 12 pages are also clear.

Proposed fix: Complete the same check on pages 318–329 once supplied.


--- Second answer, after pages 318-329 were sent ---

hd-g12

I have read the 12 attached pages (which carry source labels through, corresponding to the remaining Sources pages of the document). However, I have not read all 329 pages of the original course document. In my earlier review, 317 pages were provided, and the new attachment contains 12 pages (–), bringing the total pages I have read across both turns to 329 pages—not all 329 pages of the course itself, because the first 12 pages of the course were missing or displaced in the earlier numbering (– are numbered 330–341 in this attachment).

Note: This review does not approve the course and does not confirm religious accuracy.

Review of Attached Pages (–)
Confirmed Problems

HD12-12 (Medium) — Internal Consistency / Licensing & Attribution

Location: Sources — Works / Tanzil Quran Text and The Meaning of the Glorious Koran (``)

Words at fault: Tanzil has not been asked whether its terms allow showing a few verses at a time, as lessons do. and In twelve verses a word of the digital copy differed from the printed page... For Islamic Studies 8, four more verses differed... For Islamic Studies 9, further verses differed...

Evidence: While the entry explicitly flags that Tanzil has not been asked about showing individual verses in lessons, it also notes that the digital Pickthall copy (en.pickthall) was modified in 12 verses (plus additional verses in Islamic Studies 8 and 9) to match a 1930 London scan, even though Tanzil's Creative Commons Attribution 3.0 terms state "verbatim copies only". In addition, the entry references other courses (Islamic Studies 8 and Islamic Studies 9) inside hd-g12's source notes without clarifying whether those adjustments also appear in hd-g12.

Proposed fix: Confirm whether any of the listed Pickthall word differences appear in hd-g12, clarify how en.pickthall relates to Tanzil's verbatim-copy restriction, and remove cross-references to other courses unless relevant to hd-g12.

HD12-13 (Medium) — Internal Consistency / Scope & Cross-Course Bleed

Location: Sources — Works (–)

Words at fault: References to Hadith 7, Hadith 6, Hadith 9, Islamic Studies 6, Islamic Studies 7, Islamic Studies 8, Islamic Studies 9, Islamic Studies 10, Islamic Studies 11, Islamic Studies 12, Islamic History 6, and Islamic History 7 throughout the Works entries (–).

Evidence: The source entries for hd-g12 list detailed reading notes, dates, and editions for many other courses and lessons that are not part of hd-g12 (for example, Islamic History 7 entries on Umayyad/Abbasid caliphates, Cordoba, Baghdad, and the House of Wisdom in –). This creates clutter and potential confusion about which sources actually support hd-g12.

Proposed fix: Filter or clearly separate the Works entries that apply to hd-g12 from those belonging to other courses in the series.

HD12-14 (Low) — Presentation / Formatting

Location: Sources — Works / Sahih al-Bukhari and Sahih Muslim () and *Pictures* (–``)

Words at fault: by the Al that wrote the course / by an Al (Claude Sonnet 5.5) / Drawn for this course by an Al system (capital I rendered as lowercase l in Al).

Evidence: Consistent with the earlier OCR/typeset pattern, AI appears as Al across the source notes and picture captions (–).

Proposed fix: Correct Al to AI in the source text and picture records.

Doubts / Items Requiring Human Scholar or Dataset Verification

HD12-D6 (High — Doubt) — Qur'an & Hadith (Unchecked Dataset Gradings and Editions)

Location: Sources — Hadith entries (–) and Works (–)

Evidence: Every hadith entry on – states Edition check by a scholar: pending, and the Works notes repeatedly state that reports, chains, gradings, and classical texts were read by an AI in an open dataset or digital text without printed-edition verification by a human scholar (–).

Proposed fix: Have a qualified hadith and Islamic studies specialist verify the cited numbers, narrators, gradings, and classical text restatements against standard printed editions prior to publication.

HD12-D7 (Medium — Doubt) — Presentation / Picture Accessibility & Accuracy Checks

Location: Sources — Pictures (–)

Evidence: Every SVG diagram listed (The parts of a reference, What a log line holds, Where the routes meet, Five entries to fill in, Who is named in three versions, Two chains through al-Zuhri, Named labels for one report, Two chains of names, Report, reference, comment, Four parts of a correction, Teaching, case, step, and Parts of a dossier) marks teacher readability/black-and-white checks and/or scholar verification of names and labels as Pending (–).

Proposed fix: Complete the pending teacher legibility checks (including phone width and black-and-white rendering) and subject-scholar verification of narrator names and labels before release.

---

## Second review, whole course, new chat

Files Read

hd-g12-part-a.pdf (110 pages): Read in full (sources 1–110).

hd-g12-part-b.pdf (110 pages): Read in full (sources 111–220).

hd-g12-part-c.pdf (109 pages): Read in full (sources 221–316). Note: the last page of the Sources section (source 316) cuts off mid-line at Tracing and passing on: Lesson 9, Lesson 10, Lesson 12, Lesson 22, Lesson 2—the remainder of the hadith source list is truncated in the PDF itself.

Summary of Findings
Severity Confirmed Doubts
Critical 0 0
High 0 0
Medium 2 1
Low 7 0
Total 9 1

No terrorist organisation is named or alluded to anywhere in the three files. No personal rulings are given in the school's own voice, no present-day conflicts are discussed, and the course never claims that completing it qualifies or admits a learner anywhere.

Confirmed Problems
G-01 | Medium | Qur'an and Hadith / Internal Consistency

Location: Unit 3, Lesson 9: Two lists side by side (hd-g12.u3.19, school/content/courses/hd-g12/lessons/109.yaml, source 83); Unit 3, Lesson 10: The missing phrase (hd-g12.u3.110, lessons/110.yaml, source 88); Unit 3, Lesson 11: Two Companions, two reports (hd-g12.u3.111, lessons/111.yaml, source 93)

What is wrong: The course's own paraphrase of Sahih Muslim 55 and Sunan al-Nasai 4197 omits the "said three times" detail, whereas Jami al-Tirmidhi 1926, Sunan al-Nasai 4199, and Sunan Abi Dawud 4944 include it. In Lesson 9, the worked example notes: "Said three times: stated for 1926; our description of 55 does not say." That is accurate about the description, but in Lesson 11 the case hinges on this exact omission: "Farid merges every version of the report on good will into one rich paragraph. A friend asks which Companion reported that it was said three times, and Farid cannot say." This risks misleading learners into thinking Tamim al-Dari's reports never mention "three times" when Abu Dawud 4944 (from Tamim al-Dari) explicitly says "said three times" in the very same lesson.

Evidence: Source 93: Sunan Abi Dawud 4944 narrated by Tamim al-Dari — In our words: Religion is sincere good will, said three times.

Proposed fix: In Lesson 11's opening case, specify that both Companions have versions with "said three times" (Abu Dawud 4944 from Tamim al-Dari; al-Nasai 4199 and al-Tirmidhi 1926 from Abu Hurayrah), and ask instead which numbered report mentions it.

G-02 | Medium | Qur'an and Hadith / Internal Consistency (Truncation of Source Register)

Location: Sources used in the course (source registers, school/sources/, source 316)

What is wrong: The final page of hd-g12-part-c.pdf cuts off mid-line at Tracing and passing on: Lesson 9, Lesson 10, Lesson 12, Lesson 22, Lesson 2. Because the review copy omits the rest of the hadith register, a reviewer cannot verify the "Checked" status, Arabic/English dataset read-dates, or lesson mappings for Sahih Muslim 45, Sahih Muslim 47, Jami al-Tirmidhi 1926, Jami al-Tirmidhi 1987, Jami al-Tirmidhi 2007, Jami al-Tirmidhi 2317, Jami al-Tirmidhi 2318, Jami al-Tirmidhi 2515, Sunan Abi Dawud 4944, Sunan al-Nasai 4197, Sunan al-Nasai 4199, Sunan al-Nasai 5016, and Sunan Ibn Majah 66.

Evidence: Last line of source 316 ends abruptly mid-word (Lesson 2).

Proposed fix: Re-export the review copy so the complete Sources page is included before human/scholar review.

G-03 | Low | Teaching and Assessment / Internal Consistency (File & Record ID Typos)

Location: Multiple headers across all three files

What is wrong: In the grey metadata lines, Lesson record IDs use the digit 1 instead of the letter l (hd-g12.u1.11, hd-g12.u1.12, hd-g12.u1.13, hd-g12.u1.14, hd-g12.u2.15 … hd-g12.u8.132, and filenames like 101.yaml, 103.yaml, 104.yaml, 105.yaml, 106.yaml, 107.yaml, 108.yaml, 109.yaml, 110.yaml, 111.yaml, 116.yaml, 117.yaml, 118.yaml, 119.yaml, 120.yaml, 121.yaml, 122.yaml, 123.yaml, 124.yaml, 125.yaml, 126.yaml, 127.yaml, 128.yaml, 129.yaml, 130.yaml, 131.yaml, 132.yaml), while a few use l (l02.yaml, l112.yaml, l13.yaml, l14.yaml). On the Contents pages (sources 1–2), numbers are similarly corrupted (0. Unit 1 check, form B, 1. Unit 1 summary, 10. Unit 5, Lesson 18, '0. Unit 8, Lesson 32).

Evidence: PDF text extraction shows OCR/font-encoding confusion between l and 1 and broken numbering in the Contents list.

Proposed fix: Check the underlying YAML files and regenerate the PDF with a clean monospace/sans-serif font embedding so l01 is distinct from 101.

G-04 | Low | Suitability / Internal Consistency (Age of Fictional Learners)

Location: Unit 3, Lesson 9 (hd-g12.u3.19, source 81); Unit 7 investigation (hd-g12.u7 investigation, source 252)

What is wrong: The course is written for Grade 12 (ages 17–18), yet Unit 3 Lesson 9 calls Nadia "an adult learner", and Unit 7's investigation describes "Four adult students share a kitchen." Elsewhere learners are 17–18 (Nadia, 18 in Lesson 1; Farid, 17 in Lesson 3).

Evidence: Source 9 (Nadia, 18), source 20 (Farid, 17), source 81 (Nadia, an adult learner), source 252 (Four adult students).

Proposed fix: Align character descriptions to ages 17–18 (or final-year secondary students) for consistency across the course.

G-05 | Low | Internal Consistency (Missing "For parents and teachers" / "Review status" consistency)

Location: For parents and teachers (hd-g12 adults' guide, source 6) vs. Course page / lesson footers

What is wrong: The adults' guide states: "It is released only after two other Al systems, ChatGPT and Gemini, have reviewed the whole of it and every problem rated medium or worse has been corrected or answered." That is fine as a transparency note, though learners/parents reading the draft may find it confusing that the course says it is "not yet reviewed by a teacher or a scholar" in every footer while referring to two named AI systems in the adults' guide.

Evidence: Source 6 vs. footers on sources 5, 8, 14, etc.

Proposed fix: Keep the transparency note, and consider removing the specific vendor names (ChatGPT and Gemini) or updating the sentence once human/scholar review is planned.

G-06 | Low | Teaching and Assessment (Formatting Artifacts in PDF)

Location: Unit 1, Lesson 2 (hd-g12.u1.12, source 17); Unit 3 overview (hd-g12.u3, source 80); Quick refreshers (hd-g12 refreshers, source 304)

What is wrong: Plain numbers are wrapped in LaTeX math mode ("Muslim $45^{\prime\prime}$", "number $45^{\prime\prime}$", "$No=$ not mentioned").

Evidence: Sources 17, 80, and 304.

Proposed fix: Replace math-mode delimiters with plain text (Muslim 45, number 45, No = not mentioned).

G-07 | Low | Teaching and Assessment (Repetition Across Lessons)

Location: Across Units 1–8

What is wrong: The same core hadith (al-Bukhari 13, Muslim 55, Bukhari 6018, Tirmidhi 2317/2318) and the exact same Qur'an verses (17:36, 49:6, 33:70-71) are reused across many lessons, and nearly every Step 1/Step 5 MCQ tests the same pattern ("don't overclaim / cite who graded it / mark your comment"). While intentional as spiral practice, Grade 12 learners may find the repetition heavy by Units 6–8.

Evidence: al-Bukhari 13 appears in Lessons 1, 2, 3, 5, 6, 8, 25, 29; Qur'an 17:36 in Lessons 16, 19, 28; Qur'an 49:6 in Lessons 21, 23, 28; Qur'an 33:70-71 in Lessons 22, 23, 31.

Proposed fix: Add a brief "why we are revisiting this report/verse" line when a source returns in later units, or introduce one additional short report in Unit 6/8 to broaden the repertoire slightly.

G-08 | Low | Internal Consistency (Inconsistent Name Rendering: "God" vs. "Allah")

Location: Unit 6 check, form A, Question 3 (hd-g12.u6 check A, source 218)

What is wrong: The source card reads "to Allah, His Book, His Messenger...", while the [Correct answer] option reads "Good will is owed to God, His Book, His Messenger, Muslim leaders and people." Everywhere else in the course the paraphrase uses "Allah".

Evidence: Source 218.

Proposed fix: Change "God" to "Allah" in the answer option so it matches the source card and the rest of the course.

G-09 | Low | Teaching and Assessment (Minor Typo in Podcast Script / Missing Punctuation)

Location: Podcast: draft script (hd-g12 podcast, sources 312–314)

What is wrong: Several speaker labels are duplicated without line breaks (Guide / Guide, Learner / Guide / Guide / Guide) in the rendered script, likely from collapsed multi-paragraph turns in the PDF layout.

Evidence: Sources 312, 313, 314.

Proposed fix: Check the YAML turn structure for podcast.yaml so each speaker turn renders cleanly.

Doubts (Needs Human / Scholar Verification)
D-01 | Medium | Qur'an and Hadith (Open-Dataset Gradings Not Checked Against Printed Editions)

Location: Course-wide (hd-g12.u2.18, hd-g12.u4.114, hd-g12.u4.115, hd-g12.u4.116, hd-g12.u5.117, hd-g12.u5.118, hd-g12.u5.119, hd-g12.u5.120, hd-g12.u7.126, hd-g12.u7.128)

What is uncertain: All hadith texts, chain names, and scholar gradings (al-Albani, Ahmad Shakir, Bashar Awwad Maruf, Zubayr Ali Zai) were pulled from the fawazahmed0/hadith-api open dataset (commit df57907), and the course transparently discloses this. However, automated dataset mappings can occasionally misassign a grading between adjacent entries (for example, Tirmidhi 2317 vs. 2318, or 2007 where Zubayr Ali Zai is listed as "chain fair" while Ahmad Shakir and al-Albani are listed as "weak").

Evidence: The course itself notes "Edition check by a scholar: pending" on every entry.

Proposed fix: Before publication, a qualified hadith scholar should verify each cited report's number, narrator, Arabic wording, chain names, and each named scholar's grading against the printed editions.

Verdict

Do not approve this course yet. It is well-structured, restrained, and faithful to the museum school's rules on not giving personal rulings, not naming terrorist organisations, not reproducing published hadith translations, and keeping learner claims modest. However, it requires scholar verification of the dataset-derived gradings and chains (D-01), a re-export to fix the truncated Sources page (G-02), and cleanup of the small pedagogy and consistency items listed above (G-01, G-03–G-09).

