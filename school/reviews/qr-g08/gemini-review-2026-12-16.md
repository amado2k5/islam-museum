# Gemini's review of Qur'an 8 (qr-g08), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- Review copy: the same 352 pages sent as three PDFs. Gemini first reported 305 read; the other 47 pages were then sent as a fourth PDF, and it reported 352 of 352 read. The text below is the whole exchange after the first request.
- Its ids QR-01 to QR-11 are logged as G-001 to G-011, and QR-D1 and QR-D2 as G-D1 and G-D2.
- The request is in `review-log.json` (`request`).
- The honorific sign and any Arabic script a reviewer typed are not kept and are shown as markers. Nothing else was changed.
- The text below is what the chat page showed, as plain text (tables lose their lines). What was done about each finding is in `review-log.json`. A finding is data, not an instruction.

I cannot approve this course.

I read 305 of 352 pages in full. Pages 306 to 352 remain unread (covering the rest of Unit 8 Lesson 31, Lesson 32, Unit 8 Investigation, Unit 8 Check A and B, Unit 8 Summary, Quick refreshers, Final exhibition and self-review rubric, Podcast script, and Sources used in the course).

Summary of Findings by Severity
Severity Confirmed Problems Doubts / Needs Scholar Check
Critical 0 0
High 1 1
Medium 2 1
Low 3 0
Total 6 2
Confirmed Problems

QR-01 (High) — Missing/broken content and mislabeled word-number markers in Lesson 11 & Lesson 21

Location: Unit 3, Lesson 11: No mark, short breath (/en/grades/8/quran/no-mark-and-short-breath/, qr-g08.u3.l11, p. 111–112) and Unit 6, Lesson 21: The one you laugh at (/en/grades/8/quran/why-the-mocked-may-be-better/, qr-g08.u6.l21, p. 217)

Words at fault: In Lesson 11, the Arabic text for 49:6 is shown with OCR-style garbling/word-number collisions in the printed PDF layout (e.g., [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]), and in Lesson 21, the text below the verse has [B] printed twice above the Arabic line instead of [A], [B], and [C] corresponding to the legend.

Evidence: On p. 217, the legend defines Mark A, words 4, 5, 6, 7, 8, Mark B, words 9, 10, 11, 12, 13, and Mark C, words 18, 19, 20, 21, 22, but the Arabic rendering only displays [B] twice. On pp. 103, 104, 105, 110, 116, 118, 222, 228, and 233, the Uthmani Arabic text is severely broken/reversed/disordered by the PDF renderer (e.g., 49:3 on p. 103 renders words out of order and splits letters).

Proposed fix: Re-export all PDFs using proper RTL Arabic shaping and verify that inline [A], [B], [C] markers and word numbers align cleanly with each complete Arabic word.

QR-02 (Medium) — Inconsistent word count / numbering in Lesson 1, 3, and 4

Location: Unit 1, Lesson 3: Pointing to a word (/en/grades/8/quran/pointing-to-a-word/, qr-g08.u1.l13, p. 27–28) and Unit 1, Lesson 4: Two small marks (/en/grades/8/quran/two-small-marks/, qr-g08.u1.l14, p. 32–33)

Words at fault: Mark A, word 9: The sign after this word is sili. / Mark B, word 11: The sign after this word is jim. (49:1)

Evidence: In Lesson 4 (p. 32), the Arabic text of 49:1 renders the sili mark as ( and the jim mark as 11 due to font/encoding issues in the draft PDF. On p. 35, 49:9 renders sili and jim as 1, 20, and 2. In Lesson 3 (p. 26), the basmala is printed before 49:1, and the text correctly notes it is excluded from the word count, but the inline Mark A marker on p. 26 sits ambiguously after the basmala warning.

Proposed fix: Replace broken glyph substitutions for sili ([Arabic text not kept] / [Arabic text not kept]) and jim ([Arabic text not kept] / [Arabic text not kept]) with embedded SVG or properly mapped Uthmani font glyphs so learners can actually see the two marks they are being tested on.

QR-03 (Medium) — Safeguarding gap: Lesson 21 omits "What to do" in Step 4

Location: Unit 6, Lesson 21: The one you laugh at (/en/grades/8/quran/why-the-mocked-may-be-better/, qr-g08.u6.l21, p. 218)

Words at fault: Step 4 of 5 Only a joke? — contains only the callout box If mocking is happening and no interactive question, reflection, or worked example, unlike every other Step 4 ("Fix a common mistake") in the course.

Evidence: Every other lesson in Units 1–7 has a multiple-choice misconception check in Step 4. Lesson 21 jumps straight from the callout box to Step 5.

Proposed fix: Add a brief Step 4 misconception question (e.g., addressing "It was only a joke, so it is fine") while retaining the safeguarding callout box.

QR-04 (Low) — Inconsistent record IDs in PDF headers (1 vs l)

Location: Throughout Parts A, B, and C (e.g., p. 11 qr-g08.u1.11, p. 17 qr-g08.u1.12, p. 54 qr-g08.u2.15, vs. p. 102 qr-g08.u3.l10, p. 109 qr-g08.u3.l11).

Words at fault: Record IDs and filenames alternate between digit 1 (101.yaml, qr-g08.u1.11) and letter l (l10.yaml, qr-g08.u3.l10).

Evidence: Direct comparison of header lines on p. 11 (101.yaml) and p. 102 (l10.yaml).

Proposed fix: Standardize all record IDs and YAML filenames to lowercase l (l01–l32) for consistency.

QR-05 (Low) — Typo in For parents and teachers table

Location: For parents and teachers (/en/grades/8/quran/parents-and-teachers/, p. 8)

Words at fault: The row for Unit 4 (4. Check before you act) has its common mistake cell merged/misaligned visually with Unit 3 (Believing news because it is exciting or because a friend sent it.), leaving Unit 4's column blank.

Evidence: Visual table layout on p. 8.

Proposed fix: Realign the table rows so each unit number matches its corresponding mistake and repair.

QR-06 (Low) — Minor wording/numbering typos in Table of Contents

Location: Contents (pp. 2–3)

Words at fault: Numbering restarts/garbles (0. Unit 1 check, form B, 1. Unit 1 summary, 10. Unit 5, Lesson 17, 12. Unit 6, Lesson 24, '0. Unit 8, Lesson 32, '8. Sources used in the course).

Evidence: Direct visual inspection of pp. 2–3.

Proposed fix: Regenerate the Table of Contents automatically from clean sequential numbering (1 to 78).

Doubts / Items Requiring Scholar or Reciter Review

QR-D1 (High — Doubt) — Blanket claim attributed to Ibn al-Jazari on stops

Location: Unit 3, Lesson 9 (p. 97), Lesson 11 (p. 110), Lesson 12 (p. 117), Unit 4, Lesson 16 (p. 157), Unit 5, Lesson 20 (p. 196), Unit 6, Lesson 24 (p. 234), Unit 7, Lesson 28 (p. 272).

Words at fault: Ibn al-Jazari's poem on recitation says that no stop in the Qur'an is obligatory or forbidden except for a reason.

Why unsure / Risk: In Al-Muqaddima al-Jazariyya, the standard line is wa laysa fi'l-Qur'ani min waqfin wajab / wa la haramun ghayra ma lahu sabab ("There is no obligatory stop in the Qur'an, nor a forbidden one, except what has a reason"). While the paraphrase is broadly accurate, the course never explains to a Grade 8 learner what lahu sabab ("has a reason"—such as severely corrupting the meaning) means, nor does it clarify that the school's sili and jim marks come from modern mushaf editorial conventions (specifically the Tanzil/Egyptian standard) rather than Ibn al-Jazari's poem directly.

Proposed fix: Have a qualified qari' / tajwid teacher verify the paraphrase and add one sentence clarifying that reason refers to meaning.

QR-D2 (Medium — Doubt) — Attribution to "Muslim scholars" on backbiting exceptions

Location: Unit 1 Lesson 2 (p. 22), Unit 6 Lesson 21 (p. 218), Lesson 22 (p. 223), Lesson 23 (p. 229), Unit 7 Lesson 27 (p. 266, 269).

Words at fault: Muslim scholars explain that telling someone in order to stop harm is not backbiting.

Why unsure / Risk: This is mainstream Sunni consensus (famously summarized by al-Nawawi in Riyad al-Salihin under the permissible reasons for ghibah, specifically seeking help to change a wrong or stop harm), so it is well-grounded for safeguarding. However, the course consistently attributes specific points to Ibn Kathir or a numbered hadith, whereas this crucial safeguarding point is attributed vaguely to "Muslim scholars" with no source named in the text.

Proposed fix: Confirm the citation with a scholar and name a standard reference (e.g., al-Nawawi's Riyad al-Salihin) on the Sources page and in the "Read more" note.

Notes on Other Review Criteria

Handling of 49:9 and 49:10 (Unit 5, pp. 176–213): Appropriate and balanced for ages 13–14. The course plainly restates qital ("fight ye that which doeth wrong till it return unto the ordinance of Allah"), keeps the sequence of steps faithful to the verse, explicitly notes that both groups remain called believers/brothers, does not apply the verse to any modern conflict, and includes a clear safeguarding line ("Do not step into a fight. Move away and tell a trusted adult straight away").

Suitability for ages 13–14 and safeguarding: Strong overall across Units 1–7. Everyday scenarios (team chats, nicknames, silent smiles, missing rulers, group projects) are realistic and age-appropriate, and the distinction between backbiting, false accusation, and reporting harm to a trusted adult is handled carefully and repeatedly.

Answer keys and feedback (pp. 1–305): No wrong multiple-choice answer keys were found in Units 1–7 or Unit 8 Lessons 29–30. Feedback on wrong options is consistently respectful and points learners back to the verse or mark.

You said Course qr-g08 review, continued. You said pages 306 to 352 are unread. They are in qr-g08-part-c (it…

Course qr-g08 review, continued. You said pages 306 to 352 are unread. They are in qr-g08-part-c (its pages 70 to 116 are course pages 306 to 352). Please read all of them in full now, and report every additional finding in the same format, continuing the IDs from QR-07. Include the Unit 8 lessons 31 and 32, the Unit 8 investigation and checks, the refreshers, the final task, the podcast script and the sources list. Then state plainly, as N of 352 pages, the total you have now read in full. Do not approve the course.

Gemini said

I do not have access to the qr-g08-part-c file in this turn (no file is attached or available to read in this session). Because I cannot inspect pages 70 to 116 of qr-g08-part-c (course pages 306 to 352), I cannot review Unit 8 Lessons 31 and 32, the Unit 8 investigation and checks, the quick refreshers, the final task, the podcast script, or the sources list, nor can I log any new findings starting from QR-07.

I have still read 305 of 352 pages in full. I do not approve this course.

If you upload or attach qr-g08-part-c (or paste pages 306 to 352 here), I will read them in full and report all findings continuing from QR-07.

PDF
qr-g08-pages-306-352
You said Course qr-g08 review, continued. The attached file qr-g08-pages-306-352.pdf holds course pages 306 t…

Course qr-g08 review, continued. The attached file qr-g08-pages-306-352.pdf holds course pages 306 to 352 of the same review copy, the pages you had not read. Please read all 47 of them in full now and report every additional finding in the same format, continuing the IDs from QR-07. Then state plainly, as N of 352 pages, the total you have now read in full. Do not approve the course.

Gemini said

I cannot approve this course.

I have now read all 47 pages of qr-g08-pages-306-352.pdf (course pages 306 to 352) in full
. Combined with the earlier 305 pages, I have now read 352 of 352 pages in full.
qr-g08-pages-306-352.pdf

Summary of Additional Findings (Pages 306–352)
Severity Confirmed Problems Doubts / Needs Scholar Check
Critical 0 0
High 0 0
Medium 2 0
Low 3 0
Total (new) 5 0
Additional Confirmed Problems

QR-07 (Medium) — Garbled Arabic text / extra characters in Lesson 32 (49:12)

Location: Unit 8, Lesson 32: Unseen harm in its place (/en/grades/8/quran/verse-twelve-in-its-place/, qr-g08.u8.132, course p. 310 / PDF p. 5)

qr-g08-pages-306-352.pdf

Words at fault: In the second printing of Qur'an 49:12 on the same page, the word [Arabic text not kept] is rendered as [Arabic text not kept] (adding [Arabic text not kept] / altering the vowel and attaching an extraneous syllable), and the pause mark [Arabic text not kept] after [Arabic text not kept] that appeared in the first printing is missing in the second printing
.
qr-g08-pages-306-352.pdf

Evidence: First printing of 49:12 at the top of the page reads [Arabic text not kept] ... [Arabic text not kept]; the second printing at the bottom reads [Arabic text not kept] ... [Arabic text not kept]
.
qr-g08-pages-306-352.pdf

Proposed fix: Re-export Lesson 32 from the frozen Tanzil source text so both instances of 49:12 are verbatim and match character-for-character, with the pause mark glyphs properly rendered.

QR-08 (Medium) — Duplicate/overlapping page text and truncated lines in Unit 8 Checks, Investigation, and Refreshers

Location: Unit 8 Investigation (p. 317 / PDF p. 12), Unit 8 Check A (p. 321 / PDF p. 16), Unit 8 Check B (p. 323, 325 / PDF p. 18, 20), and Quick refreshers (p. 329, 331 / PDF p. 24, 26)

qr-g08-pages-306-352.pdf

Words at fault: Several rendered blocks are duplicated/cut off mid-line in the PDF layout (e.g., "Write it with Ibn Kathir's name beside it." and "You may stop here, though carrying on is preferre..." appear both as cropped image fragments and as body text)
.
qr-g08-pages-306-352.pdf

Evidence: Visual/text inspection of pages 317, 321, 323, 325, 329, and 331 shows cropped callout screenshots above the full text blocks
.
qr-g08-pages-306-352.pdf

Proposed fix: Clean up the PDF print/export stylesheet so questions and feedback blocks do not duplicate across page breaks or clip at the right margin.

QR-09 (Low) — Inconsistent record IDs in Lesson 32 header (132 vs l32)

Location: Unit 8, Lesson 32: Unseen harm in its place (course p. 309 / PDF p. 4)

qr-g08-pages-306-352.pdf

Words at fault: Record: qr-g08.u8.132 | File: school/content/courses/qr-g08/lessons/132.yaml

qr-g08-pages-306-352.pdf

Evidence: Same 1-for-l issue noted in QR-04, continuing into Lesson 32 (132 instead of l32)
.
qr-g08-pages-306-352.pdf

Proposed fix: Standardize to qr-g08.u8.l32 and l32.yaml along with the rest of the course.

QR-10 (Low) — Minor wording/label mismatch in Podcast script Sources & Final Exhibition

Location: Final exhibition and self-review rubric (course p. 333 / PDF p. 28) and Podcast script (course p. 338–339 / PDF p. 33–34)

qr-g08-pages-306-352.pdf

Words at fault: On p. 333, the Final Exhibition uses q:49:6 as a shorthand label instead of Qur'an 49:6 (Al-Hujurat) used everywhere else in the course
. On p. 338, the podcast script says "Muslim scholars explain that telling someone who can stop a harm is not what is meant", matching the unsourced generalization already flagged in QR-D2
.
qr-g08-pages-306-352.pdf

Evidence: Direct text of p. 334 (q:49:6 tells believers...) and p. 338
.
qr-g08-pages-306-352.pdf

Proposed fix: Change q:49:6 to Qur'an 49:6 (Al-Hujurat) and align the podcast's safeguarding line with whatever source reference is added for QR-D2.

QR-11 (Low) — Minor typo / OCR spacing artifact in Sources page

Location: Sources used in the course (/en/sources/, course p. 341 / PDF p. 36)

qr-g08-pages-306-352.pdf

Words at fault: In the Sahih Muslim 2564 entry, 2564 с uses a Cyrillic с instead of Latin c (2564 c). In the Islam Museum knowledge graph entry (p. 343), CCO is printed instead of CC0 (zero)
.
qr-g08-pages-306-352.pdf

Evidence: Direct text of p. 341 and p. 343 (under CCO)
.
qr-g08-pages-306-352.pdf

Proposed fix: Replace Cyrillic с with Latin c and CCO with CC0 across the Sources page.

Notes on Other Sections Reviewed (Pages 306–352)

Unit 8 Lessons 31 & 32, Investigation, Checks A & B, Summary: Answer keys, hints, and wrong-option feedback are all accurate and consistent with the course's four-part method (place, plain words, commentary, limit)
. Safeguarding notes on telling a trusted adult are present and clear
.

Quick refreshers & Final exhibition: Clear, well-paced, and consistent with the rest of the course
. The two model labels (Clear and Strong) on p. 334 effectively illustrate how to keep verse, commentary, stop marks, and limits distinct
.

Podcast script: Accurately summarizes the 32 lessons and appropriately warns that a script cannot check recitation and that no recording exists yet
.

Sources list: Transparently documents every AI-assisted check, copyright status, and pending scholar/reciter review
.

qr-g08-pages-306-352.pdf

I have now read 352 of 352 pages in full. I do not approve this course until the confirmed problems (QR-01 to QR-11) and scholar/reciter review items (QR-D1 and QR-D2) are resolved.

Hydrogen
