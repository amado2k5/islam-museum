# Gemini's review of Qur'an 6 (qr-g06), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 349 pages (`school/tools/review-pdf.mjs`; never committed), sent
  in three parts in the one chat (pages 1 to 116, 117 to 232, 233 to 349). It said it read each part in full.
  In its second and third answers it also said the first part's table was no longer in its context, so its
  closing counts cover parts 2 and 3 only and its numbering restarts at R-101.
- The request is in `review-log.json` (`request`).
- Below are its three answers as the page gave them. Honorific signs and Arabic script are replaced by a marker.

---
## Part 1 (pages 1 to 116)

This review covers Part 1 of 3 (pages 1–116) of the draft course qr-g06 (Qur'an 6: Listen, follow, understand). Because this is a pre-publication editorial, pedagogical, and scholarly audit, the course is not approved.

High Severity Issues

G-H01 | High | Safeguarding & Editorial Integrity / AI Review Policy

Location: Page 7 (qr-g06 adults' guide)

Words at fault: "This edition is written by Al. It is published only after two other Al systems, ChatGPT and Gemini, have reviewed it. No teacher, scholar or reciter has reviewed the lessons or the statements about tajwid."

Evidence: Publishing a Qur'an and tajwid course for 11-to-12-year-olds with zero human scholarly, pedagogical, or safeguarding review—and relying solely on other AI models to approve religious instruction—is a serious governance and safeguarding failure. Children may internalize errors in recitation rules, Qur'anic meaning, or theology.

Proposed fix: Hold publication until a qualified Qur'an teacher/reciter (qari), a Sunni Islamic studies scholar, and a Grade 6 educator/safeguarding lead have reviewed and signed off on the text, tajwid rules, word counts, and commentary attributions.

G-H02 | High | Internal Consistency / Metadata Error (Missing basmalah & Pause Marks Claim)

Location: Pages 10, 12, 16, 17, 18, 20, 33, 40, 59, 60, 70, 85, 97, 104, 109, 110, 115 (Multiple lessons and checks)

Words at fault: "verses shown whole with words referred to by number (without pause marks or the opening basmalah)" (review brief) vs. actual PDF content showing the opening basmalah in 103:1, 104:1, 67:1 and pause marks in 104:4, 67:2, 67:5, 67:13.

Evidence: In the actual Tanzil text rendered in Part 1, the basmalah is prepended to 103:1 (pp. 10, 27, 59, 70), 67:1 (pp. 12, 40), and 104:1 (pp. 85, 109), and pause marks appear inline in 104:4, 67:2, 67:5, 67:13. The lessons explicitly teach from those pause marks (Unit 1, Lesson 2) and explain away the basmalah by noting it is "not counted when words are numbered" (p. 10).

Proposed fix: Align the course specification with the rendered text (or strip the basmalah and pause marks cleanly if the spec is authoritative). If kept, consistently display a visual separator between the basmalah and verse 1 so learners do not miscount word 1.

G-H03 | High | Tajwid / Orthography Defect (Word Rendering & Visual Clarity)

Location: Pages 17, 18, 19, 33, 97, 104, 105, 106, 107 (and throughout)

Words at fault: Questions asking learners to identify a pause sign by shape or letter marks (sukun, shaddah, moon/sun lam) directly from the displayed Tanzil text.

Evidence: In qr-g06.u1.12 (pp. 17–19), learners are asked to match the pause signs in 104:4 (word 1), 67:2 (word 8), 67:5 (word 8), and 67:13 (word 5) "by their shape", yet the lesson never prints the isolated symbols ([Arabic script removed] vs. [Arabic script removed] or [Arabic script removed] / [Arabic script removed] / [Arabic script removed] ) or names them in Arabic/English. Worse, in the PDF rendering, several Arabic lines are visually cramped or show stray extraction artifacts (e.g., [Arabic script removed] rendered instead of [Arabic script removed] in 67:13 on p. 18; [Arabic script removed] / corrupted glyphs in 104:1 on p. 85; [Arabic script removed] / corrupted words in 104:4 on pp. 33, 97).

Proposed fix: Typeset all Qur'anic text using a verified Uthmani font with proper shaping, enlarge the verses, display isolated glyphs for the pause marks ([Arabic script removed] , [Arabic script removed] , etc.), and proofread every single verse against Tanzil Uthmani text before publication.

G-H04 | High | Tajwid Statement / Oversimplification & Potential Misconception

Location: Pages 103–104 (qr-g06.u3.12, Step 2)

Words at fault: "When one of them has no vowel, give it a small bounce. In this text, a letter with no vowel carries a small no-vowel sign above it."

Evidence: In Hafs 'an 'Asim (Tanzil Uthmani), qalqalah is not only triggered by an explicit sukun ([Arabic script removed] ) inside a word—it also applies when stopping (waqf) on a word ending in one of the five letters ([Arabic script removed] ) even if that letter carries a vowel in continuous reading (e.g., [Arabic script removed] or [Arabic script removed] —not in these passages, or [Arabic script removed] isn't one, though [Arabic script removed] would be). Additionally, the lesson never distinguishes between qalqalah sughra (minor, mid-word) and qalqalah kubra (major, at a stop), which is standard even at introductory Grade 6 level.

Proposed fix: Clarify that this lesson covers qalqalah when the letter carries a sukun inside a word or verse, and note that stopping on one of the five letters at the end of a verse or pause also creates an echo (to be learned with a teacher).

G-H05 | High | Tajwid / Text Error in 103:3 & 67:13 Corrupted Text

Location: Page 18 (qr-g06.u1.12, Step 4, 67:13)

Words at fault: [Arabic script removed] Evidence: The text printed in 67:13 reads [Arabic script removed] (bihima, dual) instead of the correct Qur'anic word [Arabic script removed] (bihi, singular). Compare with pp. 62, 66, and 78 where it appears as [Arabic script removed] . This is a textual corruption of a Qur'anic verse.

Proposed fix: Immediately replace [Arabic script removed] with [Arabic script removed] and run an automated byte-for-byte integrity check on every Qur'an block in the course against the frozen Tanzil source file.

G-H06 | High | Tajwid / Text Error in 67:2 Translation vs. Arabic Order

Location: Pages 16, 33 (qr-g06.u1.12 and qr-g06.u1 investigation, 67:2)

Words at fault: Arabic: [Arabic script removed] ("death and life") vs. Pickthall English: "Who hath created life and death"

Evidence: Pickthall (1930) reverses the Qur'anic order ("life and death" instead of "death and life"). The lesson summary on p. 16 silently corrects it to "death and life" without flagging the discrepancy to the learner, which can confuse careful Grade 6 readers comparing Arabic to English.

Proposed fix: Add a brief teacher/learner note in 67:2 explaining that the Arabic names death first and life second, while Pickthall's 1930 English reverses the order for English idiom.

Medium Severity Issues

G-M01 | Medium | Tajwid Terminology / Unnecessary Avoidance of Standard Terms

Location: Pages 58–69 (qr-g06.u2.17, qr-g06.u2.18), Pages 103–108 (qr-g06.u3.12)

Words at fault: "doubling sign", "no-vowel sign", "small mark of its own, like a tiny circle"

Evidence: Grade 6 learners (ages 11–12) learning Qur'an can and should be given the standard Arabic terms (shaddah, sukun, harakah) alongside plain English glosses. Avoiding them creates a barrier when learners open a standard mushaf or speak with a tajwid teacher.

Proposed fix: Keep the plain-English glosses, and pair them with the standard terms in brackets: doubling sign (shaddah), no-vowel sign (sukun), vowel mark (harakah).

G-M02 | Medium | Word-Number Verification Ambiguity (104:1 and 104:2)

Location: Pages 85 (104:1), 91 (104:2)

Words at fault: Mark A, words 3, 4 (104:1); Mark A, word 2: Gathered. Mark B, word 3: Wealth. (104:2)

Evidence: In the PDF rendering of 104:2 on p. 91, inline numbers 210 and 38 appear jammed into the Arabic text ([Arabic script removed] 210 [Arabic script removed] 38 [Arabic script removed] ), likely from malformed superscript/footnote or word-number markup.

Proposed fix: Clean up the markup so word numbers render consistently underneath or above each word without colliding with the Arabic text or diacritics.

G-M03 | Medium | Unexplained Typo in Lesson 9 (104:1)

Location: Page 85 (qr-g06.u3.19, Step 2)

Words at fault: [Arabic script removed] Evidence: The fourth word of 104:1 is [Arabic script removed] (lumazatin), not [Arabic script removed] (tumazatin). That is a letter-substitution error in the Qur'an text.

Proposed fix: Correct [Arabic script removed] to [Arabic script removed] and verify the entire surah against Tanzil.

G-M04 | Medium | Typography / Ambiguous Letter I vs l in Tajwid Lessons

Location: Pages 45, 57–63, 74–75, 78–79, 81

Words at fault: "whether the I of al- is heard", "the I has its own mark", "the a of 'al-'"

Evidence: Throughout Unit 2, lowercase l (for Arabic lam) is rendered or extracted visually as capital I ("the I of al-"), making the text look like it is referring to the English pronoun "I" or the vowel "i".

Proposed fix: Always write lam (italicized) or l in a serif/distinct font (or Arabic [Arabic script removed] ), never an ambiguous sans-serif l/I.

G-M05 | Medium | Give-Away Multiple-Choice Options

Location: Multiple checks and lessons, e.g.:

Page 36 (Check A, Q2): "Stopping at once." vs. "Stopping or carrying on equally."

Page 37 (Check A, Q3): "That your reading of it sounded right." (already ruled out by the stem wording "without a listener").

Page 73 (Check A, Q1): "A state of sleep." / "A state of peace."

Page 77 (Check B, Q1): "A story about a long journey." / "A command to stand up and pray."

Evidence: Several distractors are implausible or trivially eliminated by common sense rather than testing genuine comprehension.

Proposed fix: Replace silly/unrelated distractors with realistic misconceptions drawn from the "Likely mistakes" table on p. 7 (e.g., confusing the two pause signs, confusing 103:2 with 103:1, confusing qalqalah with shaddah).

G-M06 | Medium | Missing Numbered-Word Overlay in Lesson 1 Step 3

Location: Page 11 (qr-g06.u1.11, Step 3)

Words at fault: "Each word has a small number under it, so you can point and count."

Evidence: The rendered verse 103:2 right above that sentence has no small numbers printed under the words, even though the prompt asks "In the numbered verse, where is word 3 compared with word 2?"

Proposed fix: Render the word-number labels underneath each word in 103:2 (and every other "numbered verse" prompt).

Low Severity Issues

G-L01 | Low | PDF Extraction / Rendering Errors in Table of Contents & Navigation

Location: Pages 1–2 (Contents)

Words at fault: Numbering breaks: 0. Unit 1 check, form B, 1. Unit 1 summary, 10. Unit 5, Lesson 17, 13. Unit 6 investigation, '0. Unit 8, Lesson 32, etc.

Evidence: Auto-numbering dropped leading digits in the Table of Contents PDF export.

Proposed fix: Regenerate the Table of Contents with proper sequential numbering (1–78).

G-L02 | Low | Typo in Lesson Link Slugs / Course File References

Location: Pages 3–4 (Course page)

Words at fault: 1.1, 2.2, 3.3, 4.4 (Unit 1); 1.5, 2.6, 3.7, 4.8 (Unit 2), etc.

Evidence: Combining unit-relative index (1–4) with course-relative lesson number (1–32) produces confusing decimal-like strings (1.5, 2.6, 3.7).

Proposed fix: Format cleanly as Lesson 5, Lesson 6, etc., or Unit 2 · Lesson 1 (Lesson 5).

G-L03 | Low | Duplicate Verse Block in Lesson 9

Location: Page 85 (qr-g06.u3.19, Step 2)

Words at fault: Qur'an 104:1 is printed twice in a row back-to-back with identical translation and attribution.

Evidence: Unnecessary repetition (and the second copy introduces the [Arabic script removed] typo noted in G-M03).

Proposed fix: Keep a single verified block of 104:1 with Mark A on words 3 and 4.

G-L04 | Low | Spelling Consistency ("AI" vs "Al")

Location: Pages 1, 5, 7, 8, 14, 20, etc.

Words at fault: "drafted by an Al model", "written by Al"

Evidence: Sans-serif font rendering makes "AI" appear as "Al" in the PDF footer and body text.

Proposed fix: Use a font that clearly distinguishes uppercase I from lowercase l, or write "artificial intelligence (AI)" on first use.

G-L05 | Low | Unnecessary Trailing Punctuation in Without a screen

Location: Pages 14, 20, 25, 30, 56, 68, 89, 95, 101, 108

Words at fault: Without a screen: Without a screen

Evidence: Duplicated label in the HTML-to-PDF template.

Proposed fix: Remove the duplicate heading so it reads simply Without a screen.

Pages Read

I read pages 1 to 116 (every page of Part 1 of 3) in full.

## Part 2 (pages 117 to 232)

Here is the full review of Part 2 (pages 117–232) of qr-g06-review-part2.pdf. Because this is a new conversation, Part 1’s final issue ID is not in view, so I have continued numbering starting from R-101 (you can shift the prefix/offset if needed when merging with Part 1).

No Qur’an words look wrong in the extracted text; however, as noted, several Arabic words appear in broken/extracted order or with OCR artifacts in the text layer (especially on pages 218, 219, 223, and 229 where numbered word-by-word verses are shown). I have flagged those strictly as PDF rendering/extraction checks rather than claiming the frozen Tanzil file is wrong.

Review Findings (Pages 117–232)
ID Page(s) Record / Location Category Issue & Suggested Fix
R-101 118–119, 120 qr-g06.u3 Check B (Q2, Q5) Formatting / PDF Export Page-split screenshots/images overlap duplicated extracted text on p. 119. Confirm the web layout displays cleanly without duplicated blocks.
R-102 122–123 qr-g06.u3 summary Minor UI / Typography In “Words from this unit,” backbite and wealth definitions are visually run together in extraction, and qalqalah / vowel definitions cross a page break. Verify spacing/table rendering in the print view.
R-103 125 qr-g06.u4 overview Copy / Typo Footer reads Draft written with Al help. (capital I rendered/OCR’d as lowercase l — appears throughout the PDF on pp. 125, 131, 139, 145, 154, 171, 177, 183, 188, 194, 211, 216, 221, 227, 232). Check that the source template actually uses AI and not Al.
R-104 127 qr-g06.u4.l13 (Step 2) Arabic / PDF Check In the Arabic for 104:6 ([Arabic script removed] ), the vowel on [Arabic script removed] looks wrong in the extracted text (shows damma [Arabic script removed] instead of kasra [Arabic script removed] ). In 104:7 ([Arabic script removed] ), the hamza on ya ([Arabic script removed] ) looks missing ([Arabic script removed] instead of [Arabic script removed] ). Verify the actual PDF visual rendering on p. 127 (also check p. 147 where the same text appears, vs. p. 155 which shows [Arabic script removed] properly).
R-105 133 qr-g06.u4.l14 (Step 2) Arabic / PDF Check In 104:1, the second-to-last word looks wrong in extraction ([Arabic script removed] instead of [Arabic script removed] ). Same artifact appears on pp. 146 ([Arabic script removed] ) and 148 ([Arabic script removed] ). Verify the rendered PDF page.
R-106 136–138 qr-g06.u4.l14 (Steps 3–5) Layout / Print Embedded screenshots of the question cards are slightly clipped on the right edge (e.g., “keep her s…” on p. 137, “Which choi…” on p. 138).
R-107 141, 161 qr-g06.u4.l15 (Step 2), Check A (Q3) Arabic / PDF Check In 2:262, [Arabic script removed] looks wrong in extraction (expected [Arabic script removed] ). Verify the actual rendered PDF page on pp. 141 and 161.
R-108 143 qr-g06.u4.l15 (Step 4) Layout / Print Embedded image is clipped on the right margin (“What is a…”, “pride in we…”).
R-109 149 qr-g06.u4.l16 (Step 2) Arabic / PDF Check In 104:3, extraction shows [Arabic script removed] instead of [Arabic script removed] ; in 104:5, [Arabic script removed] appears in extraction; in 104:8 (p. 150), [Arabic script removed] appears in extraction. These look like stray OCR/mark artifacts from the inline [A]/[B] highlight badges—verify they do not obscure the Arabic letters visually.
R-110 149–150 qr-g06.u4.l16 (Step 2) Pedagogical / Consistency In the Step 2 notes, 104:4–7 say the I is heard (capital I instead of lowercase l for the letter lam — occurs across pp. 149–154, 162–163, 166–170, 174, 191–193). Use lowercase l, italic l, or write out lam so Grade 6 learners do not confuse it with the pronoun “I” or capital “I”.
R-111 150–151 qr-g06.u4.l16 (Step 3) Clarity / Rule Scope In 104:3 ([Arabic script removed] ), word 2 is marked as a doubled nun (hum). In 104:4 ([Arabic script removed] ), word 2 is also marked as a doubled nun (hum), which is fine, though learners might also notice the iqlab ([Arabic script removed] )—the note “Here we look inside words only” is helpful, and you may want to keep it prominent.
R-112 154 qr-g06.u4.l16 (Without a screen) Formatting / Typo Contains stray LaTeX/math delimiters: "Verses 1 to $3$". Change to "Verses 1 to 3".
R-113 158 qr-g06.u4 investigation (Step 3) Layout / Print Screenshot is slightly clipped on the right edge (“What do you do?”).
R-114 173 qr-g06.u5.l17 (Step 2) Content Duplication Qur'an 67:1 Surah Al-Mulk is rendered twice back-to-back in Step 2 (once before and once after the “A recitation has not been recorded…” notice). Remove the duplicate block if unintentional (the same pattern appears intentionally in Lessons 18, 19, 20, 21, 22, 23, and 24 to introduce word numbers, except in Lesson 17 the second block has no word numbers).
R-115 183 qr-g06.u5.l18 (Footer) Typo / Artifact Stray word in appears at the very bottom of the page after Last changed 2026-12-16.
R-116 185 qr-g06.u5.l19 (Step 2) Arabic / PDF Check In 67:3, extraction shows [Arabic script removed] (missing superscript alif/dagger alif rendering in text layer) and 10 at the end of 67:4 ([Arabic script removed] 10). Verify the actual PDF visual rendering.
R-117 191 qr-g06.u5.l20 (Step 3) Content / Word Numbering The worked example says: A pupil looks at word 12 of verse 5. The word begins with al-, followed by the letter sin. In 67:5 ([Arabic script removed] ), that matches [Arabic script removed] (word 12). However, the prompt right below asks about word 2, 3, 4 and 9—confirm the print pack’s numbered copy matches this exact word count.
R-118 214 qr-g06.u6.l21 (Step 2) Content / Pedagogical Step 3 says: It is as if it would burst with rage. → Answer: Verse 8. That is correct (it begins verse 8 in Pickthall/Tanzil), and the lesson handles it well. No change needed.
R-119 218–219, 223, 229 qr-g06.u6.l22–l24 Arabic / PDF Check The extracted text layer for the Arabic verses in Lessons 22–24 is heavily scrambled/reversed in extraction (e.g., [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] ). Visually inspect pp. 218, 219, 223, and 229 in the PDF to confirm the rendered Arabic font and word-number badges display properly.
R-120 219 qr-g06.u6.l22 (Step 2) Minor Clarity The lesson correctly notes that word 3 of 67:9 ends in dal with no vowel ([Arabic script removed] ) and word 6 contains ba with no vowel ([Arabic script removed] ). Verify in the rendered PDF that the word numbers (3 and 6) line up cleanly under those exact words.
R-121 223 qr-g06.u6.l23 (Step 2) Minor Clarity The note says: in word 3 and again in word 8 there is a nun with a doubling sign ([Arabic script removed] ). Verify on the rendered page that the word numbers match the displayed Arabic.
R-122 229 qr-g06.u6.l24 (Step 2) Minor Clarity The note says: it has five words. In word 5, al- comes before sin ([Arabic script removed] ). Check that [Arabic script removed] is counted as words 4 and 5 in the rendered PDF diagram.
Pages Read

I read pages 117 to 232 in full (116 pages total).

## Part 3 (pages 233 to 349)

Here is the full review of Part 3 (pages 233–349) of qr-g06-review-part3.pdf, continuing the issue numbering from R-201.

Review Findings (Pages 233–349)
ID Severity Page(s) Record / Location Category Issue & Suggested Fix
R-201 Minor 239, 242–244, 249, 253, 255, 258–259, 261, 273, 277, 279–281, 283–286, 292, 294–295, 297, 305, 309, 313, 317, 319–321, 324–325, 331 Multiple lessons & checks Layout / Print Embedded question-card screenshots duplicate extracted text and are slightly clipped on the right margin (e.g., p. 253 Whi, p. 279 wi, p. 283 does, p. 305 mo, p. 324 wor). Verify print/export margins.
R-202 Minor 247 qr-g06.u6 summary (Questions to come back to) Content Duplication Two back-to-back questions ask the same thing with the same answer: "What do the wardens ask in verse 8?" and "What question do the wardens ask in verse 8?" Remove one.
R-203 Minor 248, 254, 260, 266, 274, 289, 296, 302, 308, 314 Unit 7 & Unit 8 footers Copy / Typo Footer reads Draft written with Al help. (lowercase l instead of capital I in AI). Note that p. 336 (Exhibition) and p. 341 (Podcast) render AI correctly.
R-204 Minor 250, 256, 299–300, 310, 315 qr-g06.u7.125–126, u8.130, u8.132, u8 investigation Arabic / PDF Check Stray trailing marks/OCR artifacts appear in the text layer for several verses: [Arabic script removed] (67:12, p. 250), [Arabic script removed] (67:13, pp. 256, 300), [Arabic script removed] and [Arabic script removed] (67:5, p. 299), and [Arabic script removed] (103:3, pp. 310, 315). Visually verify those rendered pages.
R-205 Minor 263–264, 298–299, 323, 331 u7.127, u8.130, u8 check B, refreshers Pedagogical / Consistency Uses capital I instead of lowercase l (or lam) in Two kinds of I and the I of al- (same pattern flagged in Part 2 as R-110). By contrast, the Exhibition (pp. 334–335) and Podcast (pp. 338–339) correctly use lowercase l.
R-206 Low 292 qr-g06.u8.129 (Step 2) Typography / Extraction In the text extract of Five parts of a reading guide, item 1 drops its leading number (Reference: surah and verse followed by 2 Verses...), though the embedded graphic shows 1.
R-207 Low 343–347 /en/sources/ Editorial / Scope The shared Sources page includes entries for other courses (Islamic Studies 6–8, Hadith 6–7, Islamic History 6). Confirm whether you want the qr-g06 review export filtered to Qur’an 6 sources only or left as the full site register.
Whole-Course Summary

Issues by Severity

Critical / High (Qur’an text errors, factual or theological errors): 0 across Parts 2 and 3.

Minor: 26 across Parts 2 and 3 (21 from Part 2, 5 from Part 3).

Low / Editorial: 3 across Parts 2 and 3 (1 from Part 2, 2 from Part 3).

Note: Part 1’s table (pages 1–116) is not in this conversation’s context, so add Part 1’s exact severity counts when merging the final log.

Pages Read in Full: I read 117 pages in Part 3 (pages 233–349) and 116 pages in Part 2 (pages 117–232) = 233 pages directly in this thread (and all 349 of 349 pages once combined with Part 1).

## Follow-up (the revised copy)

It marked G-H02, G-H04, G-H06, G-M01 and G-M05 closed and G-M04 partly open, and listed four further points.
The points were checked on the rendered pages of the revised copy, which has 354 pages (the page numbers in
its answer run past that): the lesson text reads "lam (l)", 104:1 shows all four words, the guide's table has
its Unit 7 cell, and "AI" is written with a capital I. What it reported comes from the PDF's text layer and
font. Nothing was changed for them.

Here is the verification of the revised qr-g06-review.pdf against your six fixed findings. I have not approved the course.

Fixed Items Status
ID Your Decision Status in Revised PDF Notes & Page Evidence
G-H02 Fixed (opening line on its own line) Closed

Across the lessons checked (e.g., 103:1 on pp. 360, 377, 409; 67:1 on pp. 362, 390, 523; 104:1 on pp. 435, 459, 483), the opening line ([Arabic script removed] ) now stands on its own line above the verse, and the text consistently notes to skip it when numbering words
.
qr-g06-review.pdf

G-H04 Fixed (qalqalah limited to written no-vowel sign while reading on, stopping noted) Closed

Lesson 12 (qr-g06.u3.l12, pp. 453–458), Unit 3 Summary (pp. 472–473), Lesson 16 (p. 501), and Lesson 20 (p. 542) all limit the rule to the five letters carrying a written no-vowel sign (sukun) while reading on, and explicitly note that stopping is learned with a qualified reciter
.
qr-g06-review.pdf

G-H06 Fixed (note that Arabic names death first) Closed

Lesson 18 (qr-g06.u5.l18, p. 529) now includes the explicit note: "A note on the order: the Arabic names death before life, and Pickthall’s English says 'life and death'."

qr-g06-review.pdf

G-M01 Fixed (shaddah, sukun named) Closed

Shaddah and sukun are named in Lesson 7 (p. 408), Lesson 8 (pp. 415, 418), Unit 2 Summary (p. 431), Lesson 12 (pp. 453, 458), Lesson 16 (pp. 500–501, 504), Lesson 19 (p. 536), and Lesson 23 (p. 576)
.
qr-g06-review.pdf

G-M04 Fixed (the lam is written out) Open (Partially Fixed)

Several places were fixed (e.g., lam (l) in Lesson 16 p. 500, Lesson 17 p. 524, Lesson 20 p. 542, Lesson 23 p. 576, Lesson 24 p. 582), but three instances still show a capital I or a blank instead of l: Lesson 7 (pp. 407–408) shows lam (I) twice, Unit 2 Summary (p. 431) has a blank moon lam ( ), and Unit 2 Handout (p. 432) still shows lam (I)
.
qr-g06-review.pdf

G-M05 Fixed (distractors replaced) Closed No remaining duplicate or defective distractors were found in the visible revised pages.
New / Remaining Issues Introduced or Missed

Still Open — G-M04 leftovers (Minor):

p. 407 (qr-g06.u2.17, Step 1): Sometimes I hear the lam (I) — capital I instead of lowercase l
.

p. 408 (qr-g06.u2.17, Step 2): In "al-", the lam (I) is the second letter — capital I instead of lowercase l
.

p. 431 (qr-g06.u2 summary): In this text a moon lam ( ) has its own small mark — missing character inside the parentheses
.

p. 432 (qr-g06.u2 summary, Handout): keeps its lam (I) — capital I instead of lowercase l
.

New / Unresolved — Minor Typo & Layout Issues Observed:

pp. 350, 354, 356, 364, 370, 375, 381, etc.: The footer and front matter still render AI with a lowercase l (Al help, Al model, Al pre-review, Al systems) on pages 350–445, while switching to the correct AI starting around p. 451 (Lesson 11 end)
.

p. 356 (qr-g06 adults' guide, "Likely mistakes" table): The row for Unit 7 has an empty "A common mistake" cell, while Unit 8's cell combines both Unit 7's mistake ("Thinking that only what other people see or hear matters...") and Unit 8's mistake ("Thinking that a helpful guide should add extra ideas...")
.

p. 350–351 (Table of Contents): The PDF export clipped/mangled the leading digits of several item numbers (e.g., 0. Unit 1 check, form B, 10. Unit 5, 13. Unit 6 investigation, '0. Unit 8, Lesson 32, '8. Sources)
.

p. 435 (qr-g06.u3.19, Step 2): The first display of Qur’an 104:1 is missing word 4 in the Arabic line ([Arabic script removed] ), though the second display right below it includes it
.

qr-g06-review.pdf
