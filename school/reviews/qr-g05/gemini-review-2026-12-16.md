# Gemini's review of Qur'an 5 (qr-g05), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- Review copy: the whole course as one PDF of 380 pages (`school/tools/review-pdf.mjs`; never committed).
- Read all 380 pages after one follow-up; a confirmation pass on the revised 385 pages.
- Private chat addresses are removed and any typed Arabic script in the answer is replaced with [Arabic].

The log numbers the confirmation pass findings with -c: G-M01-c, G-M02-c, G-M03-c, G-M04-c, G-M05-c.

<!-- qr-g05 review by Gemini; model shown in the chat window: "Hydrogen". Two answers in the same chat, as shown on the page, unaltered. -->

<!-- answer 1 -->

Below is a strict pre-review of qr-g05-part1, part2, and part3 (course pages 1–285 of 380). I have not approved the course.

Findings (Pages 1–285)

G-01 — Medium

Location: Course overview & navigation — Contents / Course page (qr-g05, p. 3) and Unit 2 (qr-g05.u2, p. 49) through Unit 7 (qr-g05.u7, p. 242)

What is wrong: Numbering typo in Table of Contents: "1. Course page... 2. For parents... 3. Unit 1... 0. Unit 1 check, form B" and similar corrupted leading digits ('0, '1, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, '5, '6, '7, '8, '9). Also in Lesson lists (1.1, 2.2, 3.3, 4.4 on p. 3; 1.5, 2.6, 3.7, 4.8 on p. 4).

Evidence: Visual/extracted text on pp. 1–4.

Proposed fix: Fix the auto-numbering template for the Contents and Unit lesson lists so items are numbered sequentially (1–32 for lessons, 1–79 for contents).

G-02 — High

Location: Unit 1, Lesson 1: "Where the line rests" (qr-g05.u1.11, Step 2, p. 11) and Unit 1, Lesson 2 (qr-g05.u1.12, p. 16)

What is wrong: The lesson says: "Al-Sharh is surah 94. You will look at its first four verses." In the Arabic/English block for 94:1, the Basmalah is printed right above 94:1, and the text explains: "The Arabic begins with the line that opens the surah... The opening line above verse 1 is not counted here." Then in Step 3 (p. 12), the child is asked: "In verse 1, where is the verse end?" and the feedback says "Verse 1 has four words, so it ends after word 4." While the note explains the Basmalah is not counted, a 10-year-old looking directly at the Arabic block on p. 12 sees eight Arabic words before the end of verse 1 (4 in Basmalah + 4 in verse 1) and no visible small numbers by each word despite the prompt saying: "A small number sits by each word. Count from the right."

Evidence: Page 12 rendered text shows no word numbers next to [Arabic].

Proposed fix: Either render the promised word numbers clearly on the Arabic text, or remove the claim "A small number sits by each word" and visually separate the Basmalah from verse 1 with a line break and muted label.

G-03 — Critical

Location: Unit 2, Lesson 5 (qr-g05.u2.15, pp. 52–53), Lesson 6 (qr-g05.u2.16, pp. 58–59), Lesson 7 (qr-g05.u2.17, p. 64), Lesson 8 (qr-g05.u2.18, p. 70)

What is wrong: Pause sign glyphs are missing/corrupted in the extracted Arabic text and not visually highlighted as distinct pause signs. For example, in 31:19 (qr-g05.u2.15, p. 52), the text shows [Arabic] instead of the pause sign [Arabic] (jim) between [Arabic] and [Arabic]. In 17:35 (p. 58), it shows [Arabic] instead of [Arabic]. In 2:263 (p. 64), it shows [Arabic] instead of [Arabic] (qli). In 28:11 (p. 70), it shows [Arabic] instead of [Arabic] (sli).

Evidence: In standard Uthmani/Tanzil script, the stop marks are [Arabic] (jim), [Arabic] (qli/qila), and [Arabic] (sli/sila). Here the PDF rendering/font mapping has turned them into stray Arabic letters ([Arabic], [Arabic], [Arabic]).

Proposed fix: Fix the Arabic webfont/PDF embedding so the actual Tanzil Uthmani pause signs ([Arabic], [Arabic], [Arabic]) render accurately, and add a callout graphic showing what each of the three actual Arabic marks looks like—currently the diagrams use a generic diamond shape and say "The diamond stands for the sign and is not its shape" (p. 53), which leaves a 10-year-old unable to recognize the real sign in a mushaf.

G-04 — Medium

Location: Unit 2, Lesson 5 (qr-g05.u2.15, p. 52), Lesson 6 (qr-g05.u2.16, p. 58), Lesson 7 (qr-g05.u2.17, p. 64), Lesson 8 (qr-g05.u2.18, p. 70)

What is wrong: Word-count mismatch / confusion with Arabic clitics. For example, in 31:19 (p. 52), "Mark A, word 6: A pause sign stands just after this word." Counting from the right ([Arabic] [1] [Arabic] [2] [Arabic] [3] [Arabic] [4] [Arabic] [5] [Arabic] [6]), word 6 is correct if [Arabic] counts as one word. However, in 2:263 (qr-g05.u2.17, p. 64), "Mark A, word 8: A qli sign comes just after this word." Counting: [Arabic] (1) [Arabic] (2) [Arabic] (3) [Arabic] (4) [Arabic] (5) [Arabic] (6) [Arabic] (7) [Arabic] (8). Notice the text in 2:263 has a typo/OCR error in the Arabic verse itself: [Arabic] instead of [Arabic] (injury/hurt) on both p. 64 and p. 78!

Evidence: Standard Qur'an 2:263 reads [Arabic] (followed by injury). Pages 64 and 78 both print [Arabic].

Proposed fix: Critical text fix: Replace [Arabic] with [Arabic] in 2:263 everywhere it appears in the course, and re-verify the frozen Tanzil text import pipeline.

G-05 — High

Location: Unit 3, Lesson 10 (qr-g05.u3.110, p. 95), Unit 4, Lesson 15 (qr-g05.u4.115, p. 141), Unit 4, Lesson 16 (qr-g05.u4.116, p. 147), Unit 7, Lesson 27 (qr-g05.u7.127, pp. 258–259)

What is wrong: Stray letters ([Arabic] and [Arabic]) appear inside the Arabic Qur'an verses where Mark A is supposed to be highlighted:

93:3 (p. 95): [Arabic] (should be [Arabic])

93:10 (p. 141): [Arabic] (should be [Arabic])

93:11 (p. 147): [Arabic] (should be [Arabic])

93:3 (p. 258): [Arabic]

93:5 (p. 258): [Arabic]

Evidence: The "Mark A" marker ([A] or badge) is being mis-encoded into Arabic letters inside the verse line, corrupting the Uthmani text of the Qur'an.

Proposed fix: Separate the HTML/UI highlight badge from the Arabic text string so zero stray characters are ever injected into the Tanzil text.

G-06 — High

Location: Unit 3, Lesson 11 (qr-g05.u3.111, p. 101), Lesson 12 (qr-g05.u3.112, p. 107), Unit 3 Check B (qr-g05.u3, p. 121)

What is wrong: Arabic spelling typo in 93:4: Printed as [Arabic] (missing alif-madd/hamzah) instead of [Arabic] (with the double lam, wa-lal-ākhiratu). In Unit 1, Lesson 4 (p. 33), it is even printed as [Arabic] (with a stray [Arabic]).

Evidence: Qur'an 93:4 is [Arabic].

Proposed fix: Restore the exact frozen Tanzil Uthmani string for 93:4 across all pages.

G-07 — Medium

Location: Unit 6, Lesson 24 (qr-g05.u6.124, p. 224)

What is wrong: Arabic typo in 2:185: Printed as [Arabic] (with alif maqsurah) instead of [Arabic] (al-yusra, ease).

Evidence: Standard Qur'an 2:185 is [Arabic].

Proposed fix: Restore the exact frozen Tanzil text for 2:185.

G-08 — Medium

Location: Unit 1–7, "Ask a parent, a teacher or another adult your parent or carer approves, who recites well..." (repeated on almost every page with a Qur'an block)

What is wrong: As a 10–11-year-old reading alone, repeating this identical 24-word disclaimer 2–3 times per lesson adds visual clutter and reading fatigue.

Evidence: Appears verbatim on pp. 12, 13, 14, 17, 18, 24, 25, 26, 31, 32, 33, etc.

Proposed fix: Keep a crisp one-line note ("No audio yet — ask a teacher or reciter to read this aloud") or show the full disclaimer once per unit rather than under every single verse box.

G-09 — Low

Location: Unit 4, Lesson 14 (qr-g05.u4.114, p. 133) & Lesson 15 (qr-g05.u4.115, p. 140)

What is wrong: Redundant duplicate verse displays: On pp. 95, 134, 141, 147, the exact same 1-verse Qur'an block is rendered twice in a row—first with Mark A, then immediately underneath without Mark A.

Evidence: Pages 95, 134, 141, and 147.

Proposed fix: Show the verse once with the highlight toggled cleanly (or visually separated in a worked-example box).

G-10 — Low

Location: Unit 1–7, "Without a screen: Without a screen" heading

What is wrong: Duplicate label string on every lesson summary page (Without a screen: Without a screen).

Evidence: pp. 15, 21, 28, 34, 56, 62, 67, 73, 93, 99, 105, etc.

Proposed fix: Remove the duplicate prefix in the layout template.

Teacher & Age Review Summary (Pages 1–285)

Strengths for 10–11-year-olds: The pacing (4 short steps per lesson), clear analogies (empty bench, stepping stones, two open doors, steep path with a bench halfway), and consistent scaffolding against adding unsupported stories/dates to verses work very well for this age group. Safeguarding notes for orphans (Unit 4) and strangers asking for money (Unit 4 & Unit 7) are handled thoughtfully and calmly without shaming.

Where a child would give up: The corrupted pause signs and missing Arabic word numbers in Units 1–2 make the core skill of those units impossible to verify on the page.

Pages Read & What Was Not Checked

Pages read in full: 285 of 380 pages (covering qr-g05-part1.pdf, qr-g05-part2.pdf, and qr-g05-part3.pdf, pp. 1–285).

Not yet checked: qr-g05-part4.pdf (pages 286–380: Unit 8, Quick refreshers, Final exhibition, Podcast script, Sources, and AI picture inventory). Ready for Part 4 when you send it.

---

<!-- answer 2 -->

Below are the additional findings from qr-g05-part4.pdf (course pages 286–380 of 380), continuing from G-10. I have not approved the course.

Additional Findings (Pages 286–380)

G-11 — High

Location: Unit 8, Lesson 30: "Two bookmarks" (qr-g05.u8.130, Step 2, p. 295)
   
qr-g05-part4.pdf

What is wrong: Corrupted Arabic text / stray characters in Qur'an 94:5. The verse is printed as [Arabic] with stray Arabic letters ([Arabic]) appended directly to the end of [Arabic]
.   
qr-g05-part4.pdf

Evidence: Same encoding/rendering corruption as the pause-mark glitches found in Units 2–4; the [A] marker or badge is colliding with the Arabic string
.   
qr-g05-part4.pdf

Proposed fix: Separate the HTML/UI highlight badge [A] completely from the frozen Tanzil Uthmani string so 94:5 reads strictly [Arabic].

G-12 — Low

Location: Unit 8, Lesson 29 (qr-g05.u8.129, p. 286), Lesson 30 (qr-g05.u8.130, p. 293), Lesson 31 (qr-g05.u8.131, p. 299), and Lesson 32 (qr-g05.u8.132, p. 305)
   
qr-g05-part4.pdf

What is wrong: Duplicate navigation block on Lesson 29 & 30: "Where am I? This is lesson 29 of 32..." appears twice on p. 286 (once in the header screenshot, once in the body) and similarly on p. 293
. Also, "Without a screen: Without a screen" repeats on pp. 292, 299, 305, and 311 (same template bug noted in G-10)
.   
qr-g05-part4.pdf

Evidence: Rendered pages 286, 292, 293, 299, 305, and 311
.   
qr-g05-part4.pdf

Proposed fix: Deduplicate the header navigation block and remove the redundant prefix in the Without a screen label.

G-13 — Medium

Location: Unit 8, Lesson 31 (qr-g05.u8.131, p. 301) and Unit 8, Lesson 32 (qr-g05.u8.132, p. 306)
   
qr-g05-part4.pdf

What is wrong: Visual/text mismatch & picture reuse:

Lesson 32 ("Say it and check it", Step 1, p. 305–306) talks about "Rami packs his bag and then looks inside once more. He finds that one thing is missing." Yet the picture shown is qr-g05-pic-book-ribbons (a closed book with two ribbons) — the exact same image already used two lessons earlier in Lesson 30 (p. 293)
.

Meanwhile, the course already has a picture of a packed bag (qr-g05-pic-bag-and-water, listed on p. 378)
.

qr-g05-part4.pdf

Evidence: Page 293 and page 305 both display the closed blue book with yellow and teal ribbons
.   
qr-g05-part4.pdf

Proposed fix: Either give Lesson 32 a dedicated image matching Rami's bag check, or update Step 1's analogy so it refers to checking the two bookmarks in the book.

G-14 — Low

Location: Sources page (qr-g05, p. 337)
   
qr-g05-part4.pdf

What is wrong: Unresolved external-facing phrasing & missing human verification: The Sources page explicitly notes for Tanzil (p. 337): "Tanzil has not been asked whether its terms allow showing a few verses at a time, as lessons do," and repeats "No person has repeated this check" / "No scholar has checked these readings" across multiple entries (pp. 337–340)
. While transparent for an internal draft, this needs resolution before publishing.   
qr-g05-part4.pdf

Evidence: Pages 337–340
.   
qr-g05-part4.pdf

Proposed fix: Complete human scholarly verification of the Arabic text, Pickthall comparison, and Ibn Kathir/Ma'arif al-Qur'an restatements before removing the draft banner.

G-15 — Low

Location: Picture Register (qr-g05, pp. 378–380)
   
qr-g05-part4.pdf

What is wrong: Inconsistent image titles: Starting at qr-g05-pic-two-windows (p. 378) through qr-g05-pic-clear-glass (p. 380), the picture titles begin with the first-person phrase "I see ..." (e.g., "I see a path that splits into two", "I see a glass of clear water"), whereas all earlier pictures (pp. 370–378) use plain noun phrases ("A bench by a path", "A little bridge", "Two open doors")
.   
qr-g05-part4.pdf

Evidence: Pages 370–380
.   
qr-g05-part4.pdf

Proposed fix: Strip the "I see " prefix from the last seven picture titles for consistency across the register and captions.

Pages Read & What Was Not Checked

Pages read in full: 380 of 380 pages (covering qr-g05-part1.pdf through qr-g05-part4.pdf, pp. 1–380).

What I did not check:

Live interactive web rendering (HTML/CSS layout at phone width, SVG text clipping on mobile, interactive quiz state/scoring).

Audio recitations (none exist in this draft; the podcast script on pp. 332–335 is text-only and unrecorded)
.   
qr-g05-part4.pdf

External URLs and source PDFs cited on the Sources page (e.g., the 1930 Pickthall scan, quran.com API responses, and Tanzil's raw download file) beyond comparing the verses shown in the PDF text.


---

## Confirmation pass on the revised course

<!-- qr-g05 confirmation by Gemini; model shown in the chat window: "Hydrogen". Two answers in the same chat, as shown on the page, unaltered. -->

<!-- answer 1 -->

Confirmation Check: qr-g05 v2 (Pages 1–291 of 385)

I read pages 1–291 (qr-g05-v2-part1.pdf, part2.pdf, part3.pdf, corresponding to PDF source markers –). I do not approve this course; pages 292–385 are still to follow.

Status of Named Changes in Pages 1–291

Wording matches page layout (references above verses): Verified across the inspected lessons (e.g., Lesson 1, p. 11: "Here, a number such as 94:1 sits above each verse"; Lesson 3, p. 25: "Find the number above the verse you finished").

Sign diagram shows word 7: Verified in Lesson 5, p. 53 (source 433): the diagram for Surah 31:19 shows words 1–7 from right to left, with the pause sign after word 6 and "Then read word 7".

Lesson 10's story replaced: Verified (pp. 95–100, sources 475–480). The replacement story is Sami reading a two-line note in the evening, followed by an oath/two-things-not-so restatement.

Life-to-come reading of 93:4 attributed: Verified in Lesson 1, p. 33 (source 413), Lesson 11, pp. 102–103 (sources 482–483), Unit 3 Check B, p. 122 (source 502), and Unit 3 Summary, p. 125 (source 505)—all now attribute it to Ibn Kathir.

Grieving-child case handled: Verified in the adults' guide (p. 7, source 387: "A child who finds the orphan lessons hard may pause or skip them"), Lesson 14 (p. 134, source 514), and Unit 4 Investigation (p. 154, source 534).

Remaining or New Findings (Medium or Worse Only)

G-M01 | Medium | Lesson 24, "Without a screen" (p. 229 / source 609) | Write "al-Sharh 5 and $6^{\prime\prime}$ on one and "verse 185" on the other. | Raw LaTeX/math formatting ($6^{\prime\prime}$) leaked into the plain text. Replace with "al-Sharh 5 and 6".

G-M02 | Medium | Lesson 21, Step 2, Q 94:6 (p. 207 / source 587) & Lesson 2, 10, 14, 15, 16, 27 | Inline study-mark artifacts remain in the displayed Arabic text in this PDF rendering (e.g., [Arabic] / [A] [Arabic] A] in Lesson 21, and stray [Arabic] / [Arabic] / [Arabic] markers inside verses such as 93:3, 93:5, 93:10, 93:11, 31:19, 17:35, 2:263, 28:11). | Confirm on the live site that no study letters (A, B) or bracketed marks appear inside the Arabic verse string or get read aloud/copied with the Qur'an text, and separate any study-mark legend cleanly below the verse.

G-M03 | Medium | Lesson 1, Step 2 (p. 10 / source 390) & Lesson 1, Step 3 (p. 12 / source 392) | The text under Q 94:1–4 says "Small numbers under the words count words, not verses" (p. 12), but the rendered verse block does not show word numbers under the Arabic words. | Either render the word numbers under the Arabic words in that example or adjust the wording to match the diagram on p. 11.

Send pages 292–385 when ready so I can finish the confirmation pass.

---

<!-- answer 2 -->

Confirmation Check: qr-g05 v2 (Pages 292–385 of 385)

I read pages 292–385 (qr-g05-v2-part4.pdf, corresponding to PDF source markers –). In total, I have now read all 385 course pages (pages 1–385 of 385). I do not approve this course.

Status of Named Changes in Pages 292–385

Wording matches page layout (references above verses): Verified in the podcast script (p. 338 / source 718: "The reference above a verse gives its surah and verse numbers").

Life-to-come reading of 93:4 attributed: Verified in the podcast script (p. 338 / source 718: "Ibn Kathir reads later as the life to come").

Sign diagram & Lesson 10 & grieving-child case: Verified in Parts 1–3; no regressions appear in Part 4.

Remaining or New Findings (Medium or Worse Only)

G-M04 | Medium | Lesson 30, Step 2, Q 94:5 & Q 94:6 (p. 297 / source 677) | [Arabic] [A] and [Arabic] | Inline study-mark artifacts ([Arabic] / [A]) appear inside the rendered Arabic verse text in this PDF extraction, matching the pattern flagged in G-M02 for earlier lessons. | Confirm on the live site that no study letters (A) or stray characters appear inside the Arabic verse string or get copied/read aloud with the Qur'an text; keep study-mark legends strictly separate below the verse.

G-M05 | Medium | Picture register & "Pictures made with an Al image tool" (p. 375 / source 755) | Heading and footer notes across Part 4 still show OCR/font-like substitution Al (capital A + lowercase l) for AI in several places (e.g., Draft written with Al help, Picture made with an Al tool, ChatGPT image tool... Looked at by Al). | If this is only PDF font kerning, verify on the live site; if literal Al appears in the source YAML/HTML, replace with AI.

Summary of Total Read

Part 1–3 (previous turns): course pages 1–291

Part 4 (this turn): course pages 292–385 (qr-g05-v2-part4.pdf, PDF pages 1–94)

Total read: 385 of 385 course pages (100% read). Not approved.
