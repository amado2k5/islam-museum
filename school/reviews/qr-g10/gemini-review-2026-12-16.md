# Gemini's review of Qur'an 10 (qr-g10), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google; the mode shown was "Hydrogen"), in the founder's own Chrome.
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the course printed as three PDF parts (114, 117 and 129 pages; the same text as the 356-page file, never committed), sent in one chat. It said it read all three parts in full.
- The request is in `review-log.json` (`request`).
- Below is what the reviewer answered, as the page gave it. Honorific signs and Arabic script are replaced by a marker. Link labels of web pages it consulted may appear as stray lines.

---
=== PART 1 ===
Gemini said
Review Disclosure

Pages read: 114 of 114 pages of qr-g10-part1.pdf (from the title page through the end of Unit 3, Lesson 12)
.
qr-g10-part1.pdf

Status: Not an approval. This is a strict pre-human review of Part 1 only (Units 1–2 complete, Unit 3 Lessons 9–12).

Not checked in this pass:

Unit 3 investigation, Unit 3 check forms A & B, Unit 3 summary, Units 4–8, refreshers, final exhibition, podcast script, sources list, and Arabic vocabulary table (those are in Parts 2 and 3).

Independent verification of the exact Shakir edition volume/page numbers for al-Tabari (Jami al-Bayan) and Salama edition volume/page numbers for Ibn Kathir (Tafsir al-Quran al-Azim) against physical or digital Arabic scans.

Audio/recitation quality (no recordings exist in this draft).

Severity Summary (Part 1)

Critical: 0

High: 3

Medium: 4

Low: 3

Findings
1. High — Garbled / Corrupted Uthmani Arabic Text in PDF Rendering (Qur'an Verses)

Location: Unit 3, Lessons 11 and 12 (pp. 105–106, 111), and Lesson 9 (p. 94)
.
qr-g10-part1.pdf

Issue: In the PDF text layer, several Uthmani Arabic verses are severely scrambled, reversed, or contain stray letters/marks compared to the Tanzil Uthmani text claimed on p. 1. Examples:

18:19 (p. 94, marked copy): [Arabic text] appears where [Arabic text] belongs, and [Arabic text] appears where [Arabic text] belongs
.

18:22 (pp. 105–106): Words and diacritics are broken and reordered out of sequence (e.g., [Arabic text] ... [Arabic text], [Arabic text], [Arabic text], [Arabic text], [Arabic text])
.

18:25 (p. 111): [Arabic text] instead of [Arabic text], [Arabic text] instead of [Arabic text], [Arabic text] instead of [Arabic text]
.

qr-g10-part1.pdf

Fix: Rebuild the PDF export using an Arabic-safe rendering engine with proper HarfBuzz/RTL shaping and embedded Uthmani font (e.g., KFGQPC Uthmanic Script HAFS or Amiri Quran) so the Tanzil text is displayed identically and cleanly without breaking word order or diacritics. Verify every Qur'an verse visually on the rendered PDF before publication.

2. High — Wrong Word-Count / Corrupted Word Index Labels in Marked Arabic Tables

Location: Unit 1, Lesson 4 (p. 32); Unit 3, Lesson 9 (p. 94); Unit 3, Lesson 10 (p. 100); Unit 3, Lesson 11 (p. 106); Unit 3, Lesson 12 (p. 111)
.
qr-g10-part1.pdf

Issue: Several Mark A / Mark B / word N annotations do not align with the actual Arabic words shown or are rendered brokenly:

18:66 (p. 32): Mark A, words 4, 5 is correct for [Arabic text] ([Arabic text] 1, [Arabic text] 2, [Arabic text] 3, [Arabic text] 4, [Arabic text] 5), but in the table on p. 31–32, the Arabic snippets are rendered with broken highlighting/spacing so the marked word is not clearly isolated from the surrounding verse
.

18:19 (p. 94): Mark A, words 8, 9 ([Arabic text]) sits on the corrupted [Arabic text] line, and Mark B, words 17, 18, 19, 20 is meant to be [Arabic text] (which is words 17–20), but the PDF renders [Arabic text]
.

18:22 (p. 106): Bracketed markers [A], [B], [C], [D] are scattered across broken word fragments ([C] [Arabic text] / [Arabic text] etc.), making it impossible for a learner to follow which Arabic word matches which label
.

qr-g10-part1.pdf

Fix: Fix the RTL HTML/CSS markup for inline word-highlighting brackets ([A], [B], etc.) so markers wrap intact Arabic words cleanly, and re-verify every word N index against the tokenized Tanzil text.

3. High — Incomplete / Potentially Misleading Attribution of Ibn Kathir on 18:25

Location: Unit 3, Lesson 12, Step 2 (pp. 111–112)
.
qr-g10-part1.pdf

Issue: The lesson states: "He [Ibn Kathir] adds that the nine years are the difference between lunar and solar counting. That explanation is his own." Saying "That explanation is his own" risks sounding as though Ibn Kathir invented the lunar-vs.-solar calculation himself without noting that he explains it as a reconciliation of the phrase three hundred years and add nine (and that this view is widely discussed in classical tafsir, not solely unique to Ibn Kathir's personal invention). The side-by-side table also says al-Tabari has "None is reported in this lesson" for extra explanation of the nine years, which is careful phrasing, though the prose sentence "That explanation is his own" overstates originality.

Fix: Change "That explanation is his own" to "He adds this explanation; it is not stated in the verse itself, and this lesson does not report it from al-Tabari."

4. Medium — Minor Translation/Restatement Drift in Lesson 12 (18:25)

Location: Unit 3, Lesson 12, Step 1 (p. 110)
.
qr-g10-part1.pdf

Issue: The lesson introduces Pickthall's bracketed And (it is said) cleanly, but later in the Worked example (p. 112) it summarizes the verse as "The verse gives three hundred years and nine more" without keeping Pickthall's distinction clear from the Arabic [Arabic text] (literally and they tarried in their Cave three hundred years and added nine, with no Arabic equivalent of "it is said"). Learners aged 15–16 benefit from being told explicitly that "it is said" is a translator's addition reflecting one reading (Qatada's), not an Arabic word in the verse.

Fix: Add one explicit sentence in Step 2: "There is no Arabic word for 'it is said' in 18:25; Pickthall added those brackets in English to show the first reading."

5. Medium — Missing "Without a screen" / Minor Typos in Unit 1–2 Lesson Record IDs and File Paths

Location: Headers across Unit 1, Lessons 1–4 (pp. 10, 16, 22, 28); Unit 2, Lessons 5–8 (pp. 51, 58, 64, 71); Unit 3, Lessons 9–12 (pp. 92, 99, 104, 110)
.
qr-g10-part1.pdf

Issue: Record IDs and filenames are inconsistent or OCR/font-corrupted (qr-g10.u1.11 instead of l1 on p. 10; 101.yaml instead of l01.yaml; l102.yaml instead of l02.yaml; qr-g10/lessons/l11.yaml with a broken hyphen). Also in the Table of Contents (pp. 1–2), numbering jumps (0. Unit 1 check, form B, 10. Unit 5, Lesson 17, 12. Unit 6, Lesson 24, '0. Unit 8, Lesson 32, '9. Arabic vocabulary).

Fix: Normalize all record IDs (l1, l2, ..., l12), file paths (l01.yaml–l12.yaml), and Table of Contents numbering (1–79) before finalizing the build.

6. Medium — Slight Ambiguity in Unit 1, Lesson 4 Distractor Feedback (18:37)

Location: Unit 1, Lesson 4, Step 3 & Investigation Step 2 (pp. 33, 38–39)
.
qr-g10-part1.pdf

Issue: In 18:37 ([Arabic text]...), the course classifies the question as Presses a point, while carefully noting "On this course's reading..." and "a reader could argue he also wants the man to think and answer." That hedging is good pedagogy, though in the sorting widget there is only one accepted bucket (Presses a point).

Fix: Keep the bucket, and add a brief parenthetical hint inside the widget instruction: "(Choose the primary job on this course's reading.)"

7. Medium — Unverified Classical Scholar Citations Flagged Properly, Need Human Scholar Sign-Off

Location: Unit 2, Lesson 8 & Investigation (pp. 72–79); Unit 3, Lesson 12 (pp. 111–114)
.
qr-g10-part1.pdf

Issue: The course gives specific volume and page numbers (Al-Tabari, Jami al-Bayan, vol. 17, pp. 600-603 and pp. 646-648, Shakir edition; Ibn Kathir, Tafsir al-Quran al-Azim, vol. 5, pp. 137-138 and pp. 149-150, Salama edition). The course honestly warns that "Nobody qualified has checked what the course says about tafsir or about Arabic."

Fix: Before publication, have a qualified reviewer verify those exact volume/page ranges and the report that Ibn Abbas said he did not know what al-Raqim is.

8. Low — Minor Copy/Formatting Artifact in Lesson Footers & Headings

Location: Throughout Part 1 (e.g., pp. 15, 21, 27, 36, 57, 63, 70, 77, 98, 103, 109, 114)
.
qr-g10-part1.pdf

Issue: Every lesson ends with "Without a screen: Without a screen" (duplicated label), and the draft footer says "Draft written with Al help" (capital I rendered like l).

Fix: Deduplicate the "Without a screen" heading and check the sans-serif font styling on AI.

9. Low — Truncated Words on Right Margin of PDF Screenshots/Boxes

Location: Multiple check-form pages (e.g., pp. 42, 44, 46, 82, 85)
.
qr-g10-part1.pdf

Issue: Some embedded screenshot snippets clip the right edge of lines (e.g., "Do y...", "answ...", "wh...", "good su..."). The underlying plain text repeats the lines cleanly below, so no meaning is lost, but visually it looks unfinished.

Fix: Widen the print viewport or enable wrapping on the PDF capture tool so boxed screenshots do not clip text on the right edge.

10. Low — Age-Suitability & Tone Check (Pass with Minor Note)

Location: Units 1–3 overall
.
qr-g10-part1.pdf

Issue: The reading level is clear, calm, and appropriate for ages 15–16. It handles sensitive verses (18:4–5 on claims of a son, 18:15 on false gods, 18:20 on the threat of stoning/forced return) without incitement, judgment, or issuing rulings, and explicitly directs personal questions to parents, teachers, or qualified scholars
. The prose occasionally feels slightly younger than Grade 10 in the invented everyday analogies (e.g., "pass the salt", "carrying a box upstairs"), though the core analytical framework (voice-tracking, source-attribution, epistemic humility) is strong for 15–16-year-olds.
qr-g10-part1.pdf

Fix: Optional: tighten a few of the everyday analogies if you want the tone to feel slightly older for 15–16-year-olds.

Ready for Part 2 whenever you upload it.

=== PART 2 ===
Gemini said
Review Disclosure

Pages read: 117 of 117 pages of qr-g10-part2.pdf (from the repeated title page/TOC through the end of Unit 6, Lesson 24; pages 115–231 of the combined review copy)
.
qr-g10-part2.pdf

Status: Not an approval. This is a strict pre-human review of Part 2 only (Unit 3 investigation/checks/summary, Units 4–5 complete, Unit 6 Lessons 21–24).

Not checked in this pass:

Unit 6 investigation, Unit 6 check forms A & B, Unit 6 summary, Units 7–8, refreshers, final exhibition, podcast script, sources list, and Arabic vocabulary table (those are in Part 3).

Independent verification of the exact Shakir edition volume/page numbers for al-Tabari (vol. 18, pp. 31–35) and Salama edition volume/page numbers for Ibn Kathir (vol. 5, pp. 161–163) against physical or digital Arabic scans.

Audio/recitation quality (no recordings exist in this draft).

Severity Summary (Part 2)

Critical: 0

High: 2

Medium: 4

Low: 4

Findings
1. High — Severely Garbled / Corrupted Uthmani Arabic Text in PDF Rendering (Unit 6, Lessons 23 & 24, and Unit 5, Lesson 19)

Location: Unit 5, Lesson 19 (p. 183); Unit 6, Lesson 23 (pp. 220–221); Unit 6, Lesson 24 (pp. 226–227)
.
qr-g10-part2.pdf

Issue: The PDF text layer breaks, reverses, or scrambles Uthmani Arabic verses and diacritics far beyond minor font drift:

18:39 (p. 183, marked copy): [Arabic text] appears where [Arabic text] belongs
.

18:47–49 (pp. 220–221): Words and letters are fragmented and reordered out of sequence (e.g., [Arabic text], [Arabic text], [Arabic text]
).

18:50 & 18:54–59 (pp. 226–227): Entire verses are scrambled into disconnected fragments (e.g., [Arabic text], [Arabic text])
.

qr-g10-part2.pdf

Fix: Rebuild the PDF export using an Arabic-safe rendering engine with proper HarfBuzz/RTL shaping and an embedded Uthmani font (e.g., KFGQPC Uthmanic Script HAFS or Amiri Quran) so the Tanzil text displays identically and cleanly. Visually inspect every rendered page before publication.

2. High — Corrupted Inline Word-Highlighting Brackets ([A], [B]) in Marked Verses

Location: Unit 4, Lesson 16 (p. 150); Unit 5, Lesson 20 (p. 188); Unit 6, Lesson 21 (p. 209); Unit 6, Lesson 23 (p. 221); Unit 6, Lesson 24 (p. 226)
.
qr-g10-part2.pdf

Issue: In several marked-verse displays, the inline highlight brackets ([A], [B]) split apart, duplicate, or float away from their target Arabic words:

18:31 (p. 150): Stray A] [4] appears after [Arabic text]
.

18:49 (p. 221): [A] and [B] appear multiple times across broken word fragments ([B [[Arabic text][B[, [Arabic text][B[)
.

18:50 (p. 226): [B] repeats three times on separated fragments ([B [[Arabic text], [B])
.

qr-g10-part2.pdf

Fix: Fix the RTL HTML/CSS markup for inline word-highlighting spans so each marker wraps intact Arabic words cleanly without splitting or duplicating during PDF generation.

3. Medium — Unverified Classical Scholar Citations & Need for Human Scholar Sign-Off (Unit 6, Lesson 22)

Location: Unit 6, Lesson 22 (pp. 214–217)
.
qr-g10-part2.pdf

Issue: The lesson gives specific volume and page numbers (Al-Tabari, Jami al-Bayan, vol. 18, pp. 31-35; Ibn Kathir, Tafsir al-Quran al-Azim, vol. 5, pp. 161-163) and lists four recorded views on al-baqiyat al-salihat (the five prayers, words of praise, good speech, all good deeds), stating al-Tabari chooses "all good deeds" and Ibn Kathir reports that choice. These have not yet been checked by a qualified human scholar.

Fix: Have a qualified reviewer verify the exact edition, volume, and page ranges for both al-Tabari and Ibn Kathir before publication, and confirm that the restatement accurately reflects Ibn Kathir's own conclusion alongside al-Tabari's.

4. Medium — Missing "Without a screen" / OCR-Corrupted Table of Contents & Record IDs

Location: Table of Contents (pp. 115–116) and lesson headers (pp. 132, 137, 142, 148, 169, 175, 181, 186, 207, 213, 219, 225)
.
qr-g10-part2.pdf

Issue: The Table of Contents numbering continues to show broken digits (e.g., 0. Unit 1 check, form B, 10. Unit 5, Lesson 17, 12. Unit 6, Lesson 24, '0. Unit 8, Lesson 32). Similarly, lesson record IDs and filenames print 1 instead of l (e.g., qr-g10.u4.113 and 113.yaml through 122.yaml, though l23.yaml and l24.yaml switch back to l on pp. 219 and 225)
.
qr-g10-part2.pdf

Fix: Normalize all Table of Contents numbering (1–79), record IDs (l13–l24), and YAML filenames (l13.yaml–l24.yaml).

5. Medium — Garbled qr-g10 Path Separator in Unit 6, Lessons 23 & 24

Location: Unit 6, Lesson 23 (p. 219) and Lesson 24 (p. 225) headers
.
qr-g10-part2.pdf

Issue: The file path prints with a replacement character instead of a hyphen: school/content/courses/qrg10/lessons/l23.yaml and qrg10/lessons/l24.yaml
. Also in Pickthall's 18:50 translation on p. 226, evildoers has a replacement character
.
qr-g10-part2.pdf

Fix: Replace the corrupted non-ASCII dash/hyphen character with a standard ASCII hyphen (-) in both file paths and the Pickthall quote.

6. Medium — Minor Text/Display Artifacts in Teaching Diagrams

Location: Unit 4 diagram (pp. 131, 151); Unit 6 diagram (pp. 206, 209)
.
qr-g10-part2.pdf

Issue: The Unit 4 teaching diagram splits the English phrase awkwardly as ill the / fair the above a line leading to resting-place
. While the alt text explains it faithfully, visually "ill the" and "fair the" look like truncated fragments. The Unit 6 diagram has stray OCR/vector artifacts (h on p. 206, 11 on p. 209)
.
qr-g10-part2.pdf

Fix: Clean up the stray vector marks in the Unit 6 diagram and consider putting the full phrase ("ill the resting-place" / "fair the resting-place") or bolding the contrasting adjectives cleanly in the Unit 4 diagram.

7. Low — Truncated Words on Right Margin of Embedded Screenshots

Location: Multiple pages (e.g., pp. 121, 123, 126, 135, 140, 152, 156, 160, 164, 175, 179, 184, 186, 189, 194, 196, 198, 200, 201, 211)
.
qr-g10-part2.pdf

Issue: Embedded UI screenshots clip the right edge of lines (e.g., "How do the sleepers reply when asked how long they sta", "Compare the question in verse 19 with the one in verse 1"). The plain text below repeats the full sentences cleanly, so no meaning is lost.

Fix: Widen the print viewport or enable wrapping on the PDF capture tool so boxed screenshots do not clip text on the right edge.

8. Low — Duplicated "Without a screen: Without a screen" Heading & Al vs AI

Location: Every lesson footer across Units 4–6 (e.g., pp. 136, 141, 147, 153, 174, 180, 185, 190, 212, 217, 224, 231)
.
qr-g10-part2.pdf

Issue: Every lesson ends with "Without a screen: Without a screen", and the draft footer prints "Draft written with Al help" (capital I visually resembling lowercase l).

Fix: Deduplicate the heading and check the sans-serif font styling on AI.

9. Low — Minor OCR/Typography Glitch (III instead of Ill)

Location: Unit 4, Lesson 16 (p. 151); Unit 4 investigation (p. 156); Unit 4 summary (p. 167)
.
qr-g10-part2.pdf

Issue: "Ill the resting-place" / "Ill in 18:29" renders with a capital I followed by two lowercase ls that look identical to III (Roman numeral 3) in the PDF font.

Fix: No factual error, though switching to a slightly more distinct sans-serif font (or using lowercase ill inside prose/tables where capitalization isn't needed) avoids misreading.

10. Low — Age-Suitability & Tone Check (Pass)

Location: Units 3–6 overall
.

Issue: The course handles sensitive passages (18:29 on Fire/molten lead, 18:37 on disbelief, 18:42 on ruin/loss, 18:49 on the Book of deeds, 18:50 on Iblis, 18:57–59 on coverings on hearts and destroyed townships) with consistent calm, non-judgmental framing. It repeatedly warns learners not to apply verses to living classmates, neighbours, or people experiencing loss, and directs personal worry to parents, teachers, or qualified scholars
.

qr-g10-part2.pdf

Ready for Part 3 whenever you upload it.

=== PART 3 ===
Gemini said
Review Disclosure

Pages read: 129 of 129 pages of qr-g10-part3.pdf (from the repeated title page/TOC through the end of the Arabic vocabulary table; pages 232–360 of the combined review copy)
.
qr-g10-part3.pdf

Combined coverage: All three parts have now been read in full (Part 1: 114 pages + Part 2: 117 pages + Part 3: 129 pages = 360 of 360 pages).

Status: Not an approval. This is a strict pre-human review of Part 3 only (Unit 6 investigation/checks/summary, Units 7–8 complete, quick refreshers, final exhibition, podcast script, sources list, and Arabic vocabulary table).

Not checked in this pass:

Independent verification of the exact Shakir edition volume/page numbers for al-Tabari (vol. 17, pp. 600–603, 646–648; vol. 18, pp. 31–35, 87–89) and Salama edition volume/page numbers for Ibn Kathir (vol. 5, pp. 137–138, 149–150, 161–163, 175, 184–185) against physical or digital Arabic scans.

Audio/recitation quality (no recordings exist in this draft).

Severity Summary (Part 3)

Critical: 0

High: 1

Medium: 4

Low: 4

Findings
1. High — Stray / Corrupted Arabic Letters and Diacritics in Marked Verses (Unit 7, Lessons 27 & 28)

Location: Unit 7, Lesson 27 (p. 265, 18:75 marked copy); Unit 7, Lesson 28 (p. 271, 18:82 marked copy)
.
qr-g10-part3.pdf

Issue: While the Part 3 PDF rendering is substantially cleaner than Part 2, two marked-verse displays still show stray Arabic characters inside the Tanzil text:

18:75 (p. 265, marked copy): Prints [Arabic text] (a stray leading [Arabic text] and an extra [Arabic text] attached to [Arabic text])
.

18:82 (p. 271, marked copy): Prints [Arabic text] (stray [Arabic text] appended to [Arabic text])
.

qr-g10-part3.pdf

Fix: Rebuild the inline word-highlighting renderer for marked verses so highlight tags do not inject or collide with adjacent Arabic glyphs during PDF export, and visually proofread every marked verse against the frozen Tanzil text.

2. Medium — Unverified Classical Scholar Citations & Need for Human Scholar Sign-Off (Units 7 & 8, Exhibition, Podcast, Sources)

Location: Unit 7, Lesson 25 (p. 252); Unit 7, Lesson 28 (pp. 272–274); Final Exhibition (pp. 332–333); Podcast script (pp. 335–336); Sources list (p. 342)
.
qr-g10-part3.pdf

Issue: The draft gives exact volume and page citations from the OpenITI digital texts of Shakir (al-Tabari) and Salama (Ibn Kathir):

18:65 (al-Khidr): Ibn Kathir, vol. 5, p. 175
.

18:82 (treasure): al-Tabari, vol. 18, pp. 87-89 (chooses buried wealth); Ibn Kathir, vol. 5, pp. 184-185 (calls wealth the apparent sense and reports al-Tabari's choice)
.

Podcast script (p. 336): Adds an extra claim for 18:46 that al-Tabari says "nothing in the Qur'an or a report from the Messenger of God limits them"
. That specific detail should be checked alongside the restatement.

qr-g10-part3.pdf

Fix: Have a qualified human scholar verify each cited edition, volume, and page range—and specifically verify the podcast script's additional claim about al-Tabari on 18:46—before publication.

3. Medium — Broken / Replacement Characters (``) in Exhibition, Podcast, and Vocabulary Table

Location: Final Exhibition (pp. 332–333); Podcast script (pp. 334–335); Sources list (pp. 340–350); Arabic vocabulary table (pp. 359–360)
.
qr-g10-part3.pdf

Issue: Non-ASCII hyphens, en-dashes, or line-break hyphens render as replacement characters (``) inside words and references:

Exhibition (pp. 332–333): 18:82, alTabari
.

Podcast (pp. 334–335): alKahf, alTabari
.

Vocabulary table (pp. 359–360): alRaqim, a-fatattakhidhūnahu, yes-orno
.

qr-g10-part3.pdf

Fix: Normalize all non-breaking/soft hyphens and dashes in the source YAML/Markdown to standard ASCII hyphens (-) or proper HTML &shy; handling before PDF build.

4. Medium — OCR-Corrupted Table of Contents Numbering & Record IDs (1 instead of l)

Location: Table of Contents (pp. 232–233); Unit 7 & Unit 8 lesson headers (pp. 249, 256, 262, 269, 290, 296, 302, 308)
.
qr-g10-part3.pdf

Issue: The repeated Table of Contents continues to drop/corrupt leading digits (0. Unit 1 check, form B, 10. Unit 5, Lesson 17, 37. Unit 7: Moses and the servant, '0. Unit 8, Lesson 32, '9. Arabic vocabulary of the course)
. Lesson record IDs and YAML filenames print 1 instead of l (qr-g10.u7.125 / 125.yaml through qr-g10.u8.132 / 132.yaml)
.
qr-g10-part3.pdf

Fix: Fix TOC auto-numbering (1–79) and normalize lesson record IDs/filenames to l25–l32 (l25.yaml–l32.yaml).

5. Medium — Missing Arabic Script Column in the Vocabulary Table (pp. 359–360)

Location: Arabic vocabulary of the course (pp. 359–360)
.
qr-g10-part3.pdf

Issue: Under the Arabic column header, the PDF shows only the Qur'anic reference (Qur'an 18:9, word 1) rather than the actual Arabic word in Uthmani/Naskh script
.
qr-g10-part3.pdf

Fix: Populate the Arabic column with the actual Arabic words from the Tanzil snapshot (or rename the column to Reference if the table is meant to show references only).

6. Low — Truncated Words on Right Margin of Embedded Screenshots

Location: Multiple pages in Part 3 (e.g., pp. 240, 254, 260, 266, 273, 274, 279, 285, 306, 312, 316, 328, 329, 330)
.
qr-g10-part3.pdf

Issue: Boxed UI screenshots clip the right edge of lines (e.g., "The speakers are fearful, and the words after it say what the Book ha", "In verse 66, why does Moses ask to follow the servant"). The plain text underneath is complete and unaffected.

Fix: Widen the capture viewport or enable text wrapping on boxed screenshots during PDF generation.

7. Low — Duplicated "Without a screen: Without a screen" Heading & Al vs AI

Location: Every lesson footer across Units 7–8 (pp. 255, 260, 268, 274, 295, 301, 307, 312) and draft disclaimers (pp. 248, 255, 261, 268, 274, 289, 295, 301, 307, 313)
.
qr-g10-part3.pdf

Issue: Repeats "Without a screen: Without a screen", and the footer reads "Draft written with Al help" (capital I visually resembling lowercase l).

Fix: Deduplicate the heading and check the sans-serif font styling on AI.

8. Low — Minor Typography Split in u7.yaml & u8.yaml Verse Blocks

Location: Unit 7, Lesson 25 (p. 252, 18:67); Unit 7, Lesson 26 (p. 257, 18:67); Unit 7, Lesson 27 (p. 263, 18:72, 18:75); Unit 7 investigation (p. 275, 18:72, 18:75); Unit 8, Lesson 29 (pp. 291–292, 18:85, 18:89, 18:91–92); Unit 8, Lesson 31 (p. 303, 18:103); Unit 8 check A (p. 319, 18:103)
.
qr-g10-part3.pdf

Issue: In several multi-verse displays, the Arabic line of a short verse prints underneath the following verse's number instead of directly below its own English translation (e.g., 18:72 English sits above 18:73, and 18:72 Arabic appears right above 18:73 Arabic)
.
qr-g10-part3.pdf

Fix: Ensure each verse block (number + Arabic + English) is wrapped in a single break-inside: avoid container so lines do not drift across adjacent verse numbers.

9. Low — Safeguarding & Age-Suitability Check (Pass)

Location: Units 7–8, Exhibition, Podcast script
.

Issue: All sensitive passages—the slaying of the lad in 18:74, the servant's acts in 18:79–82, Gog and Magog in 18:94, and the "greatest losers" in 18:103–106—are handled with consistent, responsible safeguarding. The course repeatedly states that nobody may copy the servant's acts (18:82), warns learners not to identify Gog and Magog with living peoples (18:94), warns against labelling classmates or neighbours (18:104), and directs readers in danger or distress to a trusted adult or local emergency number
.

qr-g10-part3.pdf
Page Coverage Confirmation

Part 3 read: 129 of 129 pages (qr-g10-part3.pdf, combined pages 232–360)
.
qr-g10-part3.pdf

All three parts read in full: Yes — Part 1 (114 pages) + Part 2 (117 pages) + Part 3 (129 pages) = 360 of 360 pages read in full.

## Check of the changed text, in the same chat

Gemini said
Status

Not an approval. The diff addresses the wording, safeguarding, and attribution clarifications across the course YAML files, and the garbled Arabic / 1-for-l artifacts are noted as PDF text-extraction issues rather than source text errors
. Below are only the items that remain open or were newly introduced by the diff.
qr-g10-changes.txt

Still Open

Medium — Unverified Classical Scholar Citations & Pending Human Sign-Off

Where: course.yaml, lessons/l25.yaml, lessons/l28.yaml, podcast.yaml
.

What is still wrong: course.yaml continues to carry human_review: none, and the diff adds a new unverified page citation in l28.yaml (al-Tabari reporting the gold tablet with counsel, vol. 18, p. 88) and in l29.yaml (Ibn Kathir on the setting sun, vol. 5, p. 190). The podcast.yaml diff did not touch or verify the extra claim on 18:46 that al-Tabari says "nothing in the Qur'an or a report from the Messenger of God limits them."

Medium — Missing Arabic Script Column in the Vocabulary Table

Where: vocabulary.yaml (and PDF build template)
.

What is still wrong: The diff only updates the meaning field on al-Raqim
. It does not add an Arabic-script value or rename the Arabic column header, so unless the PDF template itself was updated separately, the rendered table will still show only the Qur'anic reference (Qur'an 18:9, word 1) under the Arabic header.

Medium — Replacement Characters (``) in Exhibition, Podcast, and Vocabulary Table

Where: exhibition.yaml, podcast.yaml, vocabulary.yaml
.

What is still wrong: No non-ASCII hyphen/dash normalization appears in the text diff
, so verify in the rebuilt PDF that words such as alTabari, alKahf, alRaqim, and 18:82 no longer render replacement characters.

qr-g10-changes.txt
New Issue Introduced

Low — Unquoted Timestamp in podcast.yaml

Where: school/content/courses/qr-g10/podcast.yaml, chapter qr-g10.podcast.c2, line 62
.
qr-g10-changes.txt

Change: start: '0:45' was changed to start: 0:45
.
qr-g10-changes.txt

Why it matters: Unquoted 0:45 is valid as a string in YAML 1.2, but YAML 1.1 parsers (including standard PyYAML loaders) parse sexagesimal 0:45 as the integer 45 rather than the string '0:45', which can break timestamp formatting during site or PDF builds. Restore the single quotes (start: '0:45').

Logged as G-F01, G-F02, G-F03 and G-F04, in that order.
