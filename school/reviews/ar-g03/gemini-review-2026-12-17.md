# Gemini's review of Arabic 3 (ar-g03), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the course as one PDF of 323 pages, sent in three parts (`school/tools/review-pdf.mjs`; never
  committed). Gemini said it had read 323 of 323 pages.
- The text below is its answer as it stood on the page, copied by the AI that maintains the course. Arabic script it
  quoted is shown as [Arabic text not kept].

---

Gemini said

I read 323 of the 323 pages across the three attached PDFs (ar-g03-gemini-part1.pdf, pages 1–108; ar-g03-gemini-part2.pdf, pages 109–216; ar-g03-gemini-part3.pdf, pages 217–323)
.   
ar-g03-gemini-part1.pdf
+ 2

This review is not an approval. The course (ar-g03, Edition 2026.12-ai.1) is AI-drafted, has not been reviewed by a human Arabic teacher, and has not been trialled with a child
. It contains multiple Arabic spelling/diacritic errors, missing tanwin/vowel inconsistencies, a severe typo in the vocabulary table, several giveaway or two-defensible-answer assessment items, and a few safeguarding/pedagogical friction points for 8–9-year-olds.   
ar-g03-gemini-part1.pdf

Summary of Findings by Severity

Critical: 2

High: 7

Medium: 9

Low: 5

Detailed Findings
Critical

AR-G03-GEM-001

Severity: Critical

Record ID: ar-g03.vocabulary (also appears in ar-g03.u6.l21, ar-g03.u6.l24, ar-g03.u6 summary)

Words at fault: [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept] (intended: [Arabic text not kept], iqraʾī, "read, to a girl")

Evidence: On page 316, the vocabulary table lists the feminine imperative of qaraʾa ("read") as [Arabic text not kept] (iqranī) instead of [Arabic text not kept] (iqraʾī)
. Elsewhere in the PDF text/rendering (e.g., pages 178, 179, 181, 196, 207), it frequently appears corrupted as [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept] (a bāʾ with shadda instead of a hamza on a yāʾ seat [Arabic text not kept])
. On page 205 (ar-g03.u6 check B), it correctly appears as [Arabic text not kept]
. Teaching the wrong consonant (nūn or bāʾ instead of hamza) changes the word completely.   
ar-g03-gemini-part3.pdf
+ 1

Proposed fix: Standardize every instance of iqraʾī across vocabulary.yaml, l21.yaml, l24.yaml, and u6.yaml to the correct hamza-on-ya form: [Arabic text not kept] (or [Arabic text not kept] with consistent initial hamzat al-waṣl policy).

AR-G03-GEM-002

Severity: Critical

Record ID: ar-g03.vocabulary, ar-g03.u7.l26, ar-g03.u7.l27, ar-g03.u7.l28, ar-g03.u7 check A, ar-g03.u7 check B

Words at fault: [Arabic text not kept] (intended: [Arabic text not kept] / [Arabic text not kept]), [Arabic text not kept] (intended: [Arabic text not kept] / [Arabic text not kept]), [Arabic text not kept] (intended: [Arabic text not kept] / [Arabic text not kept])

Evidence: Throughout Unit 7 and the vocabulary table (pages 211, 217–225, 229, 236, 239, 316–317), nominative singular nouns carry incorrect final diacritics:

[Arabic text not kept] (muʿallim) has a sukūn ([Arabic text not kept]) on the final mīm, and in ar-g03.u7.l26 (p. 217) it even shows a fatḥa ([Arabic text not kept], turning "teacher" into the passive participle "taught/marked")
.   
ar-g03-gemini-part3.pdf

[Arabic text not kept] (muʿallima) carries tanwīn fatḥ ([Arabic text not kept], accusative case!) instead of tanwīn ḍamm ([Arabic text not kept], nominative) or a pausal/unmarked ending ([Arabic text not kept]). This happens repeatedly in sentences like [Arabic text not kept] ("she is a teacher", e.g., pp. 219, 222, 223, 224, 225, 229, 231, 236, 239)
.   
ar-g03-gemini-part3.pdf

[Arabic text not kept] (ṭālib) carries a sukūn in the Unit 7 text (e.g., p. 211)
 while [Arabic text not kept] has tanwīn ḍamm in Unit 1 (p. 26)
.   
ar-g03-gemini-part2.pdf
+ 1

Proposed fix: Pick one consistent policy for Grade 3 nouns—either pausal forms with no case ending/sukūn on the final letter (e.g., [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]) or full nominative tanwīn ([Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]). Remove all accusative [Arabic text not kept] on [Arabic text not kept] and fix [Arabic text not kept] to [Arabic text not kept].

High

AR-G03-GEM-003

Severity: High

Record ID: ar-g03.u1.l1, ar-g03.u1.l2, ar-g03.u1.l3, ar-g03.u2.l5, ar-g03.u2.l6, ar-g03.vocabulary

Words at fault: Missing short vowel diacritics ([Arabic text not kept], [Arabic text not kept], [Arabic text not kept]) and inconsistent ba / bi / bu labels

Evidence: In ar-g03.u1.l1 (pp. 11–13), ar-g03.u1.l2 (p. 16), ar-g03.u2.l5 (p. 45), ar-g03.u2.l6 (p. 50), and ar-g03.vocabulary (p. 315), the example letters [Arabic text not kept], [Arabic text not kept], [Arabic text not kept] lose their vowel signs in the text tables, leaving identical bare [Arabic text not kept] characters next to ba, bi, and bu
. In ar-g03.u1.l1 Step 3 (p. 12), the learner is asked "Which sign gives each sound?" with bare [Arabic text not kept] shown for all three
.   
ar-g03-gemini-part1.pdf
+ 1

Proposed fix: Verify that the font/CSS rendering and YAML source files explicitly include Unicode fatḥa (\u064E), kasra (\u0650), and ḍamma (\u064F) on every [Arabic text not kept], [Arabic text not kept], and [Arabic text not kept] and ensure PDF export does not strip combining marks.

AR-G03-GEM-004

Severity: High

Record ID: ar-g03.u6.l21, ar-g03.u6.l22, ar-g03.u6.l23, ar-g03.u6.l24, ar-g03.u6 check A, ar-g03.u6 check B

Words at fault: [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept] (incorrect hamzat al-qaṭʿ on imperatives)

Evidence: Form I imperatives in Arabic begin with hamzat al-waṣl ([Arabic text not kept] with no hamza above or below: [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]). While vocabulary.yaml (pp. 316–317) mostly omits the hamza, the lesson bodies repeatedly print a hamza on the initial alif: [Arabic text not kept] (p. 179, 201), [Arabic text not kept] (p. 183, 184, 193, 203, 206, 208), [Arabic text not kept] (p. 186), [Arabic text not kept] (p. 188, 189, 197, 201), [Arabic text not kept] (p. 188, 191, 193, 208)
. A native Arabic teacher will immediately flag [Arabic text not kept] (aktub, "I write") and [Arabic text not kept] (anẓur, "I look") as first-person present-tense verbs rather than commands!   
ar-g03-gemini-part2.pdf

Proposed fix: Remove all hamza signs from the initial alif of [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], and [Arabic text not kept] (and their feminine forms) throughout the course.

AR-G03-GEM-005

Severity: High

Record ID: ar-g03.u8.l32

Words at fault: [Arabic text not kept] (līnan, accusative with tanwīn fatḥ)

Evidence: On page 262 (ar-g03.u8.l32, Step 4), the correct answer card reads: [Arabic text not kept] ... [Arabic text not kept]
. Adding tanwīn fatḥ to the proper name Lina turns it into [Arabic text not kept] ("softness/flexibility" in the accusative case, e.g. Qur'an 20:44) instead of [Arabic text not kept] (Līnā).   
ar-g03-gemini-part3.pdf

Proposed fix: Replace [Arabic text not kept] with [Arabic text not kept] (or [Arabic text not kept] without tanwīn).

AR-G03-GEM-006

Severity: High

Record ID: ar-g03.u5.l17, ar-g03.u5 check A, ar-g03.u5 summary, ar-g03.refreshers

Words at fault: Inconsistent transliteration of [Arabic text not kept] (wa-alaykumu s-salam vs. wa-alaykumus-salam) and omission of ʿayn / long vowels in naam, as-salamu alaykum, iqra, isma

Evidence: On page 166 (ar-g03.u5 check A) and page 279 (ar-g03.refreshers), the correct option writes wa-alaykumus-salam, while the "Show me the answer" feedback directly below writes wa-alaykumu s-salam
. More broadly, the course omits any mark for the Arabic letter ʿayn ([Arabic text not kept]) in naam (naʿam), alaykum (ʿalaykum), muallim (muʿallim), isma (ismaʿ), and hamza in iqra (iqraʾ)—which is acceptable for Grade 3 if stated explicitly, but the adults' guide only says "Latin letters only approximate the sounds" without noting that aa in naam is two syllables (na-ʿam) rather than a long alif like baa! Teaching aa for both long alif (Unit 1) and a-ʿa (Unit 5 naam) directly contradicts Unit 1's core rule.   
ar-g03-gemini-part2.pdf
+ 1

Proposed fix: Standardize wa-alaykumu s-salam across all pages. Add a brief note in Unit 5 Lesson 20 (and the adults' guide) explaining that the aa in naam (naʿam) is not a long alif—it has the throat letter ʿayn in the middle (na-ʿam).

AR-G03-GEM-007

Severity: High

Record ID: ar-g03.u1 check A, ar-g03.u1 check B, ar-g03.u3 check A, ar-g03.u3 check B, ar-g03.u4 check A, ar-g03.u4 check B, ar-g03.u5 check A, ar-g03.u5 check B, ar-g03.u6 check A, ar-g03.u6 check B, ar-g03.u7 check A, ar-g03.u7 check B, ar-g03.u8 check A, ar-g03.u8 check B

Words at fault: Unexplained Qur'an verse choices for 8–9-year-olds (especially ar-g03.u3 check A Q.109:4, ar-g03.u4 check B Q.12:44, ar-g03.u5 check A Q.2:152, ar-g03.u8 check A Q.16:114)

Evidence: The "Read a source" question in every Unit Check shows a full Uthmani Qur'an verse with Pickthall's 1930 archaic English ("thou art", "ye worship", "Subtile", "Jumbled dreams!"), then asks the child to match a single English word back to the course word—for example:

In ar-g03.u3 check A (p. 100), the hint says "It starts with ana." when the answer itself is [Arabic text not kept] (ana)—a complete giveaway
.   
ar-g03-gemini-part1.pdf

In ar-g03.u3 check B (p. 104), the question explains "thou is an old word for you" and asks about [Arabic text not kept], which in Q.88:21 is addressed to the Prophet [honorific sign], without any context for a Grade 3 child.

In ar-g03.u5 check A (p. 167), the child is asked to match "Give thanks" ([Arabic text not kept]) to [Arabic text not kept] (shukran), though the verse uses a verb form (ushkurū) rather than the noun shukran.

Proposed fix: Keep Qur'an citations aligned strictly to exact taught word forms where possible, provide a brief 1-sentence plain-English gloss beside archaic Pickthall words (thou, ye, thy, Subtile), and remove giveaway hints like "It starts with ana."

AR-G03-GEM-008

Severity: High

Record ID: ar-g03.vocabulary

Words at fault: kursi / kursiyy ([Arabic text not kept])

Evidence: On page 316, the vocabulary table lists kursi (Id), [Arabic text not kept] (Arabic, missing shadda on final yāʾ), and kursiyy (Latin letters)
. The word kursi / kursiyy is never taught in any lesson in the course—only referenced as a chair picture in Lesson 9 and Lesson 26.   
ar-g03-gemini-part3.pdf

Proposed fix: Either remove kursi from the vocabulary table or add a note marking it as optional/untaught, and align the transliteration with the Arabic ([Arabic text not kept] / kursiyy or kursi).

AR-G03-GEM-009

Severity: High

Record ID: ar-g03.u1.l2 (p. 18), ar-g03.u2.l5 (p. 47), ar-g03.u2.l6 (p. 52), ar-g03.u3.l9 (p. 78), ar-g03.u5.l17 (p. 146)

Words at fault: Answer-key formatting / bracket corruption in PDF review copy

Evidence: Several [Correct answer] markers appear reversed or corrupted in the review copy (e.g., ]Correct answer[ [Arabic text not kept] )kitab on p. 19, ]Correct answer[ [Arabic text not kept] on p. 112, ]Correct answer[ [Arabic text not kept] on p. 105, ]Correct answer[ [Arabic text not kept] on p. 151) due to bidirectional (RTL/LTR) text rendering when Arabic precedes or follows [Correct answer]
. While this is a review-copy display artifact, it also indicates that the site's HTML/CSS bidi isolation (dir="rtl" / <bdi>) should be verified so children do not see flipped parentheses like )bab( or )ana(.   
ar-g03-gemini-part1.pdf
+ 1

Proposed fix: Wrap every inline Arabic word/phrase in <bdi dir="rtl" lang="ar">...</bdi> and ensure parentheses sit outside the RTL span.

Medium

AR-G03-GEM-010

Severity: Medium

Record ID: ar-g03.u1.l4 (p. 25), ar-g03.u1.l3 (p. 21)

Words at fault: [Arabic text not kept] (talib) introduced in Lesson 3 before being taught in Lesson 4; [Arabic text not kept] and [Arabic text not kept] used in Unit 1 before being taught in Units 3–4

Evidence: In Unit 1 Lesson 2 (p. 18) and Lesson 3 (pp. 21–23), the course tests learners on [Arabic text not kept] (nahnu), [Arabic text not kept] (huwa), and [Arabic text not kept] (talib) as distractors/sorting items before they are formally introduced in Unit 3/4/Lesson 4
.   
ar-g03-gemini-part1.pdf

Proposed fix: It is fine to use them visually for "spot the alif," but add a one-line reassurance ("You do not need to know what these words mean yet—just look for the tall alif!").

AR-G03-GEM-011

Severity: Medium

Record ID: ar-g03.u3.l9 (pp. 77, 81), ar-g03.u3.l10 (p. 86), ar-g03.u8.l30 (p. 253), ar-g03.u8 summary (p. 275)

Words at fault: I rendered as 1. or | in multiple-choice options and tables

Evidence: In several places the English pronoun I is rendered as a vertical bar | (p. 77), blank (pp. 78, 83, 93, 250, 256, 260, 315), or 1. (pp. 81, 86, 253)
. (This may be a PDF extraction/font issue with the capital letter I in Atkinson Hyperlegible or the table builder—verify on the live page image.)   
ar-g03-gemini-part1.pdf
+ 1

Proposed fix: Confirm in the browser and PDF build that the capital pronoun I renders clearly and is not dropped or confused with 1 or l.

AR-G03-GEM-012

Severity: Medium

Record ID: ar-g03.u1.l1–ar-g03.u8.l32 (recurring across Unit 1–8)

Words at fault: Grammar/pedagogical over-reliance on "made-up" disclaimers and repetitive Step 1 scenarios

Evidence: As a Grade 3 teacher, repeating "Sami is a made-up boy... Lina is a made-up girl... The school cannot play a sound..." in almost every lesson Step 1 feels stiff and robotic. At ages 8–9, children quickly notice the formula and may disengage.

Proposed fix: State once on the course page and adults' guide that Sami, Lina, Omar, Nora, Yusuf, Karim, Amina, and Sana are pretend characters, and lighten the in-lesson prose so the stories feel warm and natural.

AR-G03-GEM-013

Severity: Medium

Record ID: ar-g03.u3.l9 (p. 79), ar-g03.u3.l10 (p. 85), ar-g03.u5.l19 (p. 157), ar-g03.u7.l28 (p. 228)

Words at fault: Giveaway hints and redundant two-part Step 4 questions

Evidence: Several Step 4 "Try a new one" prompts ask a simple factual question followed immediately by a "Why?" question that repeats the exact wording of the feedback (e.g., Lesson 11 p. 90: "A puppet speaks to a girl puppet. Which word?" → "Why? The listener is a girl."). While scaffolding is good, repeating this exact pattern 32 times creates predictable fatigue.

Proposed fix: Vary Step 4 formats (e.g., mini-dialogues, spot-the-mistake, build-the-card) so children stay actively thinking.

AR-G03-GEM-014

Severity: Medium

Record ID: ar-g03.u4.l14 (pp. 115–119)

Words at fault: hiya ("she") compared to English "hello"

Evidence: The course emphasizes heavily that hiya sounds like English "hello" ("hi ya"). That is a clever false-friend warning for English-speaking kids, though in Lesson 14 Step 1 (p. 115) it slightly over-focuses on the joke ("It sounds like hiya. What could it mean?").

Proposed fix: Keep the note brief and clear—one mention in Step 2 and one distractor check is plenty.

AR-G03-GEM-015

Severity: Medium

Record ID: ar-g03.u5.l19 (pp. 155–158)

Words at fault: [Arabic text not kept] (min faḍlika) and [Arabic text not kept] (min faḍliki)

Evidence: The course does not note that in everyday speech the final short vowel is often dropped or shifted, or that faḍl has the emphatic ḍād ([Arabic text not kept]). For Grade 3 with a grown-up helper this is fine, as long as the grown-up knows to model the standard form shown.

Proposed fix: Add a short note for the grown-up helper in the Read more box confirming that min faḍlika / min faḍliki is the standard written form.

AR-G03-GEM-016

Severity: Medium

Record ID: ar-g03.u6.l23 (p. 189)

Words at fault: Hint: "Listen words start with is. Look words start with un."

Evidence: On page 189 (ar-g03.u6.l23, Step 3) and page 201 (ar-g03.u6 check A), this hint works for the Latin transliteration, not for the Arabic script (both [Arabic text not kept] and [Arabic text not kept] begin with bare [Arabic text not kept]). A child trying to read the Arabic directly gets no cue from that hint.

Proposed fix: Update the hint to mention both the sound (is- vs. un-) and a visual cue in the Arabic (e.g., look for the [Arabic text not kept] in isma or the dot on [Arabic text not kept] in unzur).

AR-G03-GEM-017

Severity: Medium

Record ID: ar-g03.u7.l25 (p. 211), ar-g03.u7.l26 (p. 217), ar-g03.u7.l27 (p. 222)

Words at fault: Scope creep vs. Grade 4 boundary (noun gender)

Evidence: The brief notes: "Grade 4 gets noun gender as a topic, this/that and places." Unit 7 teaches talib/taliba and muallim/muallima as paired boy/girl words. It handles this well by not introducing grammatical terms like "masculine," "feminine," or tāʾ marbūṭa ([Arabic text not kept]). However, in ar-g03.u7.l25 (p. 211), it says "The end of the pupil word changes" without visually highlighting [Arabic text not kept].

Proposed fix: Keep grammatical gender theory out (as planned for Grade 4), and add a simple visual callout pointing to the little rounded [Arabic text not kept] at the end of [Arabic text not kept] and [Arabic text not kept].

AR-G03-GEM-018

Severity: Medium

Record ID: ar-g03.u8.l32 (p. 260), ar-g03.u8 investigation (p. 266), ar-g03.exhibition (p. 281)

Words at fault: Safeguarding check (personal details)

Evidence: The course is very strong on safeguarding overall: it never asks a child for their real name, address, school, or photo, and repeatedly directs children to use made-up names and not send recordings to strangers
. In ar-g03.u8.l32 Step 1 (p. 259), the distractors are "The place where you live" and "Your own full name"—which correctly warn against sharing personal details
. No fear, shame, or inappropriate personal questions were found anywhere in the 323 pages.   
ar-g03-gemini-part1.pdf
+ 1

Proposed fix: No change needed to the safeguarding rules; keep them as written.

Low

AR-G03-GEM-019

Severity: Low

Record ID: ar-g03 (p. 1–2 contents)

Words at fault: Contents page numbering corruption

Evidence: On pages 1–2, the Table of Contents lists numbers out of sequence (0. Unit 1 check, form B, 10. Unit 5, Lesson 17, 13. Unit 6 investigation, '0. Unit 8, Lesson 32, '9. Arabic vocabulary)
.   
ar-g03-gemini-part1.pdf

Proposed fix: Fix the auto-generated TOC numbering in the PDF builder.

AR-G03-GEM-020

Severity: Low

Record ID: ar-g03.u6.l22 (p. 184)

Words at fault: Write / Right-to-left note

Evidence: "Writing Arabic goes from right to left" is first mentioned in Lesson 22 (p. 183) rather than Unit 1 Lesson 1/2
.   
ar-g03-gemini-part2.pdf

Proposed fix: Mention right-to-left direction briefly in Unit 1 Lesson 2 (ar-g03.u1.l2) when children first see [Arabic text not kept] and [Arabic text not kept].

AR-G03-GEM-021

Severity: Low

Record ID: ar-g03.u8.l30 (p. 250)

Words at fault: Lina acts as a made-up girl called Lina.

Evidence: Slightly circular phrasing for an 8-year-old ("Lina acts as a made-up girl called Lina")
.   
ar-g03-gemini-part3.pdf

Proposed fix: Change to "Lina shows how to say the name line."

AR-G03-GEM-022

Severity: Low

Record ID: ar-g03.u1.l1–ar-g03.u8.l32 (pictures register, pp. 318–323)

Words at fault: Reuse of the same AI-generated images across multiple lessons

Evidence: The 18 AI-generated pictures contain no writing, no logos, and no people—they fully comply with the image brief
. However, some images are reused awkwardly to fit unrelated stories (e.g., is-g03-food-basket appears in Unit 2 Lesson 5 for mulberries, and hd-g03-letter appears in both Unit 4 Lesson 16 and Unit 8 Lesson 30)
.   
ar-g03-gemini-part3.pdf
+ 2

Proposed fix: Where budget/time allows, generate distinct images for Unit 2's mulberries ([Arabic text not kept]), rooster ([Arabic text not kept]), and elephant ([Arabic text not kept]) so children associate the word directly with the picture.

AR-G03-GEM-023

Severity: Low

Record ID: ar-g03.adults (p. 8)

Words at fault: Missing explicit note on shadda and sukūn

Evidence: The course uses words containing sukūn ([Arabic text not kept], [Arabic text not kept], [Arabic text not kept]) and shadda ([Arabic text not kept], [Arabic text not kept]) without naming those signs (which is appropriate for Grade 3). A one-line note in the adults' guide will help parents know not to over-explain them yet.

Proposed fix: Add a sentence under "Ways to use it together" in adults.yaml: "If a child asks about the tiny circle (sukūn) or the tiny w-shape (shadda), just say they help the grown-up pronounce the word smoothly—they will learn them in a later grade."

Page Count & Review Status

Pages read: 323 of 323 pages (ar-g03-gemini-part1.pdf: 1–108; ar-g03-gemini-part2.pdf: 109–216; ar-g03-gemini-part3.pdf: 217–323)
.   
ar-g03-gemini-part1.pdf
+ 2

Approval status: Not approved. Do not publish until a human Arabic teacher checks all Arabic forms, diacritics, and transliterations—especially the critical errors in AR-G03-GEM-001 and AR-G03-GEM-002—and the bidirectional rendering of short vowel marks is verified on the live site.
