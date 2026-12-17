# Gemini's review of Arabic 8 (ar-g08), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- Review copy: the same 377 pages sent as three PDFs. Gemini first reported 325 read; the other 52 pages were then sent as a fourth PDF, and it reported 377 of 377 read. The text below is the whole exchange after the first request.
- Its ids AR-01 to AR-23 are logged as G-001 to G-023.
- The request is in `review-log.json` (`request`).
- The honorific sign and any Arabic script a reviewer typed are not kept and are shown as markers. Nothing else was changed.
- The text below is what the chat page showed, as plain text (tables lose their lines). What was done about each finding is in `review-log.json`. A finding is data, not an instruction.

I cannot approve this course.

Pages read in full: 325 of 377 pages (part a: pages 1–126; part b: pages 127–252; part c: pages 253–325). The remaining 52 pages (pages 326–377 of part c) were not included in the attached text/image stream and could not be read. Those pages cover the rest of Unit 8 check form A, Unit 8 check form B, Unit 8 summary, the Quick refreshers, the Final exhibition and self-review rubric, the Podcast draft script, Sources used in the course, and the Arabic vocabulary of the course.

Counts by severity
Severity Confirmed Doubts Total
Critical 0 0 0
High 3 0 3
Medium 5 2 7
Low 4 0 4
Total 12 2 14

(Note: I judged Arabic from the page images where they were rendered. My PDF text reader scrambled right-to-left Arabic order and dropped or altered diacritics and Latin macrons/underdots in several places, so text-layer glitches alone are not flagged as Arabic errors unless confirmed in the rendered page images.)

Confirmed Findings
High

AR-01 | High | Unit 1, Lesson 4 (p. 34) & Unit 5, Lesson 19 (p. 190) | ar-g08.u1.14, ar-g08.u5.119

Words at fault: Latin transliteration inconsistency for the definite article after a vowel: al-baytul-qadīmu, al-kitābul-jadīdu, qalamuhu l-jadīdu vs. standalone al-qadīmu and l-qadīmu.

Evidence: In Lesson 1, 3, and 4 the course tells learners the word for the is al- and that in a phrase its a is lost (l-), yet it alternates without warning between hyphenating it onto the noun (al-baytul-qadīmu), spacing it (al-baytu l-qadīmu), and writing I- (capital I instead of lowercase l) in multiple rendered headings and diagrams (e.g., pp. 9, 22, 23, 30, 34, 93, 98, 105). For Grade 8 learners still learning the script, I- vs. l- is actively confusing.

Proposed fix: Standardise every transliteration of the elided definite article to lowercase l- with a space before it (e.g., al-baytu l-qadīmu), and fix the font/glyph rendering so l- is never rendered as I-.

ar-g08-part-a.pdf

AR-02 | High | Unit 6, Lesson 23 (pp. 227–232) & Unit 8, Lesson 31 (pp. 308–312) | ar-g08.u6.123, ar-g08.u8.131

Words at fault: fī kitābihu (presented as a deliberate mistake), min madīnatihi (presented as correct), and the rule "After i or ay, -hu becomes -hi and -hum becomes -him."

Evidence: The rule is stated slightly too narrowly for learners when applied to fī and min. In Lesson 23, the course notes that minhu keeps -hu because the sound before is n, which is correct; however, in the Unit 6 diagram (pp. 212, 221) and Unit 8 summary/lessons (pp. 308, 312), the rule is shortened to "-hu becomes -hi after i" without always repeating or after ay. More importantly, the course never states that long ī and y (as in fīhi) also trigger -hi/-him.

Proposed fix: State the rule consistently everywhere as: "After i, ī, y, or ay, -hu becomes -hi and -hum becomes -him."

ar-g08-part-b.pdf
+ 1

AR-03 | High | Unit 7, Lesson 26 (pp. 263–266) | ar-g08.u7.126

Words at fault: wulida s-sāʾiḥu fī Ṭanja / ilā l-Hindi / ilā ṣ-Ṣīni (model sentences).

Evidence: The course uses [Arabic text not kept] (sāʾiḥun) for traveller (Ibn Battuta). In Modern Standard Arabic, sāʾiḥ primarily means tourist, whereas Ibn Battuta is traditionally and accurately called [Arabic text not kept] (raḥḥāla) (a great traveller/explorer) or [Arabic text not kept] (musāfir). Calling Ibn Battuta a "tourist" is a register and lexical error.

Proposed fix: Replace [Arabic text not kept] (s-sāʾiḥu) with [Arabic text not kept] (r-raḥḥālatu) (or [Arabic text not kept] (l-musāfiru) if keeping to standard masculine singular nouns without explaining the -a ending of raḥḥāla) across all Unit 7 and Unit 8 model sentences.

ar-g08-part-c.pdf

Medium

AR-04 | Medium | Unit 1, Lesson 3 (p. 24), Unit 3, Lesson 9 (p. 93), Unit 3 check A (p. 121) | ar-g08.u1.13, ar-g08.u3.19, ar-g08.u3 check A

Words at fault: Qur'an 1:6 ([Arabic text not kept]) — "The vowel at the end differs from our labels, and this course does not teach that ending here."

Evidence: Good that the course flags the accusative -a ending. However, the Uthmani script shows the dagger alif ([Arabic text not kept]) which the course transliterates as aṣ-ṣirāṭa without explaining that the small vertical stroke marks a long ā. A Grade 8 learner looking at the image will not see a full alif.

Proposed fix: Add one brief line in the "One word from the Qur'an" box noting that the small vertical stroke over the r marks a long ā in Qur'anic spelling.

ar-g08-part-a.pdf

AR-05 | Medium | Unit 2, Lesson 7 (p. 65) | ar-g08.u2.17

Words at fault: al-Hindu (India) and aṣ-Ṣīnu (China) listed under "feminine without the ending."

Evidence: While Thatcher (1911) and classical grammars do state that names of countries and cities are generally feminine, in Modern Standard Arabic [Arabic text not kept] and [Arabic text not kept] are feminine, so that is acceptable. However, the course writes darun, ardun, shamsun alongside definite proper nouns with al- without explaining why India and China have al- and no -un (and why they aren't given indefinite forms).

Proposed fix: Add a brief note: "Country names like al-Hindu and aṣ-Ṣīnu keep al- as part of their name."

ar-g08-part-a.pdf

AR-06 | Medium | Unit 4, Lesson 13 (pp. 133–136) | ar-g08.u4.113

Words at fault: Sound masculine plural rule: "-ūna is the nominative form... when the teachers are the ones doing something. -īna is used in the other cases, for example after a word such as min, from."

Evidence: Calling -ūna "when the teachers are the ones doing something" works as an introductory gloss for the subject of a verbal sentence, but in nominal sentences (the exact sentence type taught in Units 1–3, e.g., "the teachers are..."), nobody is "doing" anything—yet -ūna is still required.

Proposed fix: Clarify the gloss to: "-ūna is used for the subject (what the sentence is about, or the doer). -īna is used in the other cases, for example after min (from)."

ar-g08-part-b.pdf

AR-07 | Medium | Unit 4, Lesson 14 (p. 139) | ar-g08.u4.114

Words at fault: maṣābīḥu (lamps) — "Its last sound is -u with no n."

Evidence: Correct (it is a diptote / mamnūʿ min aṣ-ṣarf), and good that the course notes it ends in -u with no n. However, it does not add the same caveat for [Arabic text not kept] (maṣābīḥu) when it later appears in a prepositional phrase or check, nor does it tell the learner that [Arabic text not kept] (buyūtun), [Arabic text not kept] (kutubun), etc., do take -un.

Proposed fix: Keep the note, and reassure learners that they will not be tested on why maṣābīḥu lacks -n.

ar-g08-part-b.pdf

AR-08 | Medium | Unit 5, Lesson 18 (p. 179) | ar-g08.u5.118

Words at fault: Rule for -ī (my): "Here the u sound before the ending goes too."

Evidence: Accurate (kitābun → kitābī). However, the course only gives -ī on masculine nouns (kitābī, qalamī, baytī, ismī). It never shows -ī on a feminine noun with tied ta (e.g., madīnatī, riḥlatī), even though Unit 6, Lesson 22 teaches that the tied ta opens before any attached ending, and Unit 6, Lesson 20 Step 3 briefly mentions riḥlatī (my journey).

Proposed fix: Include at least one explicit example of -ī on a feminine noun (madīnatī or riḥlatī) in Lesson 18 or Lesson 22.

ar-g08-part-b.pdf

Low

AR-09 | Low | Course page & Contents (pp. 2, 4–5) | ar-g08

Words at fault: Lesson numbering in the PDF Contents and course overview is garbled by OCR/export (1.1, 2.2, 3.3, 4.4, 1.5, 2.6, 3.7, 4.8, 1.9, 2. 10, etc.).

Evidence: On pp. 2–5, the unit lesson lists display 1.1, 2.2, 3.3, 4.4, and the Contents list restarts numbers (0., 1., 10., 12., '0.).

Proposed fix: Fix the list numbering in the PDF build template so lessons read 1–32 or 1.1–1.4, 2.1–2.4 consistently.

ar-g08-part-a.pdf

AR-10 | Low | Unit 1, Lesson 1–4 & throughout | Multiple IDs

Words at fault: Repeated missing/inconsistent diacritics in transliteration (aridun vs. ʿarīḍun, qadimun vs. qadīmun, saghirun vs. ṣaghīrun, misbahun vs. miṣbāḥun).

Evidence: On the rendered pages, macrons and underdots appear in some tables and disappear in nearby prose or feedback panels.

Proposed fix: Run a single automated pass over the YAML files to enforce one consistent transliteration style (either full scholarly diacritics everywhere, or plain learner-friendly Latin letters everywhere).

ar-g08-part-a.pdf

AR-11 | Low | Unit 7, Lesson 25 (p. 256) | ar-g08.u7.125

Words at fault: Record card dates: 1304 (703 AH), 1325 to 1354 (725 to 754 AH), 756 AH (1355 CE).

Evidence: The AH/CE order flips between lines 1–2 (CE (AH)) and line 5 (AH (CE)), and CE is used on line 5 only.

Proposed fix: Use one consistent format across all six lines of the record card (e.g., 1304 CE (703 AH)).

ar-g08-part-c.pdf

AR-12 | Low | Unit 6, Lesson 24 (p. 235) | ar-g08.u6.124

Words at fault: Table heading/glosses for lahu (for him, to him; he has).

Evidence: Completely accurate Arabic, but the course does not briefly clarify that li is written attached to the following word (lahu, lanā, lī), unlike min or fī when standalone.

Proposed fix: Add a five-word note: "Written joined as one word."

ar-g08-part-b.pdf

Doubts (Needs Scholar or Teacher Verification)

AR-13 | Medium (Doubt) | Unit 1, Lesson 3–4, Unit 2 Check A, Unit 3, Unit 5–8 | Multiple IDs

Words at fault: Use of Qur'an 1:6, 67:15, 67:5, and 96:1 with Pickthall (1930).

Evidence: The Tanzil text appears unaltered and Pickthall is accurately attributed, and the course stays strictly on the target word/ending without issuing rulings or tafsir. However, I am unsure whether the course's parent/teacher policy requires a human Islamic scholar to approve the selection of 67:5 ("missiles for the devils") for ages 13–14 without context, even though it is only used to illustrate maṣābīḥ (lamps).

Proposed fix: Have an Islamic studies teacher confirm the verse excerpts are appropriate without contextual notes, and keep the existing recitation-supervision notice.

ar-g08-part-b.pdf

AR-14 | Medium (Doubt) | Remaining 52 pages (pp. 326–377) | Not read

Words at fault: Unit 8 check A (tail), Unit 8 check B, Unit 8 summary, Quick refreshers, Final exhibition & rubric, Podcast script, Sources, and Arabic vocabulary table.

Evidence: These pages were not included in the readable input stream, so I cannot confirm the vocabulary table, podcast script, or final rubric for Arabic, factual, or answer-key errors.

Proposed fix: Attach pages 326–377 separately so the remaining 52 pages can be reviewed in full before any human review.

PDF
ar-g08-pages-326-377
You said Course ar-g08 review, continued. The attached file ar-g08-pages-326-377.pdf holds course pages 326 t…

Course ar-g08 review, continued. The attached file ar-g08-pages-326-377.pdf holds course pages 326 to 377 of the same review copy, the pages you had not read, including the final task, podcast script, sources and the Arabic vocabulary table. Please read all 52 of them in full now and report every additional finding in the same format, continuing your IDs. Then state plainly, as N of 377 pages, the total you have now read in full. Do not approve the course.

Gemini said

I cannot approve this course.

Pages read in full: 377 of 377 pages (part a: pages 1–126; part b: pages 127–252; part c: pages 253–325; and the newly attached ar-g08-pages-326-377.pdf: pages 326–377). All 52 remaining pages have been read in full.

Below are the additional findings from pages 326–377, continuing from AR-14. Note that AR-14 (unread pages 326–377) is now resolved by this review.

Additional Findings (Pages 326–377)
High

AR-15 | High | Unit 8 check B, Q4 (pp. 328–329) | ar-g08.u8 check B

Words at fault: Arabic text and transliteration for "his city" in the distractor, the correct answer, and the answer key:

[Arabic text not kept] (madinatuhu) in the distractor ("the old one seemed strange")

[Arabic text not kept] (madinatuhu) in the correct answer ("open the ta before -hu")

[Arabic text not kept] madinatuhu) in the "Show me the answer" panel

Evidence: The question presents the faulty card [Arabic text not kept] ("his city") and asks which correction note a partner can test. The Arabic spelling [Arabic text not kept] is correct for the open ta, but the vowel on the ta is a (fatḥa, -tahu) instead of u (ḍamma, -tuhu), so it actually reads madīnatahu (accusative) rather than madīnatuhu (nominative), which is what the transliteration says. Worse, the same wrong-vowel form appears in the "Show me the answer" block.

Proposed fix: Change the Arabic vowel on the ta to a ḍamma: [Arabic text not kept] (madīnatuhu).

ar-g08-pages-326-377.pdf

Medium

AR-16 | Medium | Unit 8 summary handout (p. 331) & Final exhibition (p. 336) | ar-g08.u8 summary, ar-g08 exhibition

Words at fault:

Unit 8 summary handout: [Arabic text not kept] (kutubun qadīmatun)

Unit 8 summary handout: Meant as his book : [Arabic text not kept] (kitābunhu)

Evidence:

In the "Then check: the right forms are" line, [Arabic text not kept] has an extra duplicated [Arabic text not kept] (kutububun instead of [Arabic text not kept] kutubun), and [Arabic text not kept] is missing its tanwīn (qadīmatu instead of [Arabic text not kept] qadīmatun).

In the faulty card prompt, the Arabic prints the correct form [Arabic text not kept] alongside the deliberately wrong transliteration kitābunhu (the same mismatch appears in the vocabulary table's x-n-pronoun entry on p. 375). Because standard Arabic does not write the n of tanwīn as a letter [Arabic text not kept], a learner sees the exact same Arabic letters for both the wrong card and the right answer!

Proposed fix: Fix [Arabic text not kept] to [Arabic text not kept]. For kitābunhu, either spell out the spoken error in the prompt/note (e.g., [Arabic text not kept] with a nūn to show the mistake visually, or explain that the mistake is in how it is said with tanwīn kept before -hu).

ar-g08-pages-326-377.pdf

AR-17 | Medium | Final exhibition (pp. 336–337) & Podcast script (p. 342) | ar-g08 exhibition, ar-g08 podcast

Words at fault: [Arabic text not kept] (s-sāʾiḥu) in both model labels ("Clear" and "Strong"), the podcast script (wulida s-sāʾiḥu fī Ṭanja), and the vocabulary table (saih, al-saih, b-born, b-travelled, pp. 363, 373).

Evidence: This extends confirmed High finding AR-03 into the final assessment, podcast script, and vocabulary table. sāʾiḥ means tourist in Modern Standard Arabic; Ibn Battuta is a raḥḥāla (traveller/explorer).

Proposed fix: Replace [Arabic text not kept] / s-sāʾiḥu with [Arabic text not kept] / r-raḥḥālatu (or [Arabic text not kept] / l-musāfiru) in both model labels, the podcast script, and the vocabulary table.

ar-g08-pages-326-377.pdf

AR-18 | Medium | Arabic vocabulary table (p. 366) | ar-g08.vocabulary

Words at fault: Entry tawila ([Arabic text not kept], tāwilatun, "a table") placed between tawil ([Arabic text not kept], "long") and altawil- ([Arabic text not kept], "the long").

Evidence: In the adjective block (kabir / kabira / al-kabir / al-kabir-f, saghir / saghira..., qadim / qadima...), the feminine adjective slot for [Arabic text not kept] (long) has been replaced by the unrelated noun [Arabic text not kept] (a table), which is from Arabic 6.

Proposed fix: Add tawila ([Arabic text not kept], ṭawīlatun, "long (feminine)") in the adjective block, and move [Arabic text not kept] (a table) to the nouns section (or give it a distinct ID like table).

ar-g08-pages-326-377.pdf

AR-19 | Medium | Arabic vocabulary table (p. 369) | ar-g08.vocabulary

Words at fault:

kitab-ka ([Arabic text not kept], kitābuka)

madina-hum ([Arabic text not kept], madīnatuhum)

b-born-city ([Arabic text not kept], Ṭanjatu madīnatuhu)

-pottery-old ([Arabic text not kept], al-khazafu qadīmun)

Evidence: Four clear Arabic script/vowel errors inside the vocabulary table itself:

kitab-ka: [Arabic text not kept] has fatḥa (kitābaka, accusative) instead of ḍamma [Arabic text not kept] (kitābuka).

madina-hum: [Arabic text not kept] has fatḥa (madīnatahum, accusative) instead of ḍamma [Arabic text not kept] (madīnatuhum).

b-born-city: [Arabic text not kept] uses ḥāʾ ([Arabic text not kept]) instead of jīm ([Arabic text not kept]) — it should be [Arabic text not kept].

-pottery-old: [Arabic text not kept] uses rāʾ ([Arabic text not kept]) instead of zāy ([Arabic text not kept]) — it should be [Arabic text not kept].

Proposed fix: Correct all four Arabic entries to [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], and [Arabic text not kept].

ar-g08-pages-326-377.pdf

AR-20 | Medium | Arabic vocabulary table (pp. 375–376) | ar-g08.vocabulary

Words at fault: x-his-new-book ([Arabic text not kept], kitabuhu jadīdu, "mistake: the adjective has lost 'al-' in the phrase 'his new book'").

Evidence: The Arabic [Arabic text not kept] is actually a grammatically correct complete sentence ("His book is new"), not a malformed phrase! Calling it a "mistake" without noting that it is valid as a sentence contradicts Unit 3 Lesson 11 and Unit 8 Check B Q5.

Proposed fix: Add one phrase to the gloss: "valid as the sentence 'his book is new,' but wrong when meant as the phrase 'his new book.'" Also restore the missing -n in the transliteration (jadīdun).

ar-g08-pages-326-377.pdf

Low

AR-21 | Low | Unit 8 check B, Q1–Q5 (pp. 326–329) & Unit 8 summary (p. 331) | ar-g08.u8 check B, ar-g08.u8 summary

Words at fault: Mixed parenthesis directions and truncated transliterations across the PDF export (e.g., )kutubun qadimatun(, I-qadīmatu, Π for lī in li-me on p. 372).

Evidence: The PDF export swaps opening/closing parentheses around mixed Arabic/Latin runs and renders lī as the Greek capital Pi (Π) in the li-me row of the vocabulary table.

Proposed fix: Check bidi isolation (dir="ltr" / dir="rtl") in the HTML-to-PDF pipeline and fix the lī glyph in li-me.

ar-g08-pages-326-377.pdf

AR-22 | Low | Podcast script (p. 341) | ar-g08 podcast

Words at fault: Speaker labels swapped around 5:02 ("Why do I sometimes hear hi instead of hu?" attributed to Learner and answered by Learner; "Do the small words take endings too?" answered by Guide, then "How can I check an ending on a label?" attributed to Learner and answered by Guide). Similar speaker-label flips occur at 2:09 ("And the city is old?" / "Then only the noun has al...") and 6:57.

Evidence: Before recording audio, the voice actors need accurate speaker tags.

Proposed fix: Re-verify every Guide / Learner tag in podcast.yaml before recording.

ar-g08-pages-326-377.pdf

AR-23 | Low | Arabic vocabulary table (p. 373) | ar-g08.vocabulary

Words at fault: b-born ([Arabic text not kept])

Evidence: [Arabic text not kept] ends with fatḥatayn (accusative tanwīn, -tan) instead of fatḥa (diptote genitive after fī, Ṭanjata, -ta). The city-name entry tanja on p. 363 explicitly notes "city names have no n sound."

Proposed fix: Change [Arabic text not kept] to [Arabic text not kept].

ar-g08-pages-326-377.pdf

Updated Coverage & Totals

Pages read in full: 377 of 377 pages (100% of the review copy).

Do not approve the course until the High and Medium Arabic, vowel, transliteration, and lexical findings (AR-01–AR-08, AR-15–AR-20) are fixed and reviewed by a human Arabic teacher.

Hydrogen
