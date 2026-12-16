# Gemini's review of Islamic Studies 8 (is-g08), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- Review copy: 343 pages (`school/tools/review-pdf.mjs`; never committed), sent as three PDFs in one chat. Gemini said pages 309 to 343 were cut off; pages 308 to 343 were sent again in the same chat and it then said it had read all 343 pages.
- The request is in `review-log.json` (`request`). Its findings are logged as G-F01 to G-F14 and G-D01, G-D02.
- The honorific sign and any Arabic script a reviewer typed are not kept and are shown as markers. Nothing else was changed.
- The text below is what the chat page showed, as plain text (tables lose their lines). What was done about each finding is in `review-log.json`. A finding is data, not an instruction.

Review Coverage

I read 308 of the 343 pages in full. The final 35 pages (pages 309–343) of the third PDF (is-g08-part3of3-pages231-343.pdf) were cut off mid-sentence on page 308 (during Unit 8, Lesson 32, Questions to come back to). Consequently, I could not review the remainder of Lesson 32, the Unit 8 investigation, Unit 8 check forms A and B, the Unit 8 summary, the Quick refreshers, the Final exhibition and self-review rubric, the Podcast draft script, or the Sources used in the course.

Summary of Findings by Severity
Severity Confirmed Problems Doubts / For Scholar Review Total
Critical 0 0 0
High 0 0 0
Medium 2 2 4
Low 7 0 7
Total 9 2 11

Note: This review does not approve the course and does not confirm religious accuracy. Every lesson remains an AI-drafted text requiring review by qualified Sunni scholars and educators.

Confirmed Problems
Medium Severity

F-01 — Internal inconsistency: wrong lesson numbering on the course page

Severity: Medium

Location: Course page: Islamic Studies 8: Guidance, duty and fair dealing (is-g08, school/content/courses/is-g08/course.yaml, pp. 3–5)

Words at fault: Under every unit, the four lessons are numbered 1.1, 2.2, 3.3, 4.4 (Unit 1), 1.5, 2.6, 3.7, 4.8 (Unit 2), 1.9, 2.10, 3.11, 4.12 (Unit 3), etc., up to 4.32 (Unit 8)
.
is-g08-part1of3-pages1-115.pdf

Evidence: Inside the unit pages and lesson headers, lessons are numbered sequentially as Lesson 1–32 (e.g., Unit 1, Lesson 1 through Unit 8, Lesson 32). The course page’s 1.x / 2.x / 3.x / 4.x numbering appears to be a formatting/list-rendering artifact that confuses the lesson-of-unit index with the global lesson number.

Proposed fix: Render each unit’s lessons as 1. Lesson 1, 2. Lesson 2, 3. Lesson 3, 4. Lesson 4 (or 1.1, 1.2, 1.3, 1.4 for Unit 1; 2.1–2.4 for Unit 2, etc.), matching the unit pages.

F-02 — Hadith restatement: incomplete summary of Sahih al-Bukhari 3 omits key details mentioned elsewhere

Severity: Medium

Location: Unit 1, Lesson 2: In the cave of Hira (is-g08.u1.12, p. 16) and Unit 1 investigation (is-g08.u1 investigation, p. 32)

Words at fault: In the box labelled "In our words": "From a long report on the first revelation, in the cave of Hira: among other events, how Khadijah reassured Prophet Muhammad: she said, with an oath, that Allah would never disgrace him, and reminded him of what he did for other people."

is-g08-part1of3-pages1-115.pdf

Evidence: While the prose underneath adds the dreams, the angel asking him to read, and his return home, the "In our words" box skips straight to Khadijah's reassurance. Yet in Step 3 (Which details are in the report, as described here?), learners are asked to confirm that he "took food for his stay" and "asked to be covered when he got home"
, and the Unit 1 investigation repeats the shortened box without the prose body
.
is-g08-part1of3-pages1-115.pdf

Proposed fix: Align the "In our words" summary box in Lesson 2, the Investigation, and Check A with the exact events tested in the sorting/ordering tasks (or clearly state that the box is a short pointer to the prose summary below it).

Low Severity

F-03 — Internal inconsistency: Table of Contents numbering errors

Severity: Low

Location: Review copy Contents (pp. 1–2)

Words at fault: After item 9, numbering restarts or corrupts: 0. Unit 1 check, form B, 1. Unit 1 summary, 2. Unit 2..., 10. Unit 5..., 12. Unit 6, Lesson 24, 13. Unit 7 investigation, '0. Unit 8, Lesson 32, '8. Sources used in the course
.
is-g08-part1of3-pages1-115.pdf

Evidence: Appears to be a PDF build/export artifact where leading digits were clipped.

Proposed fix: Fix the CSS/layout margin on the Table of Contents numbering before generating the next review copy.

F-04 — Internal inconsistency: record IDs use 1 instead of l (lowercase L) in PDF text

Severity: Low

Location: Lesson headers throughout (e.g., is-g08.u1.11 on p. 9, is-g08.u1.12 on p. 15, is-g08.u8.132 on p. 304)

Words at fault: Record: is-g08.u1.11 | File: school/content/courses/is-g08/lessons/101.yaml (contrasted with is-g08.u3.l11 on p. 103)
.
is-g08-part1of3-pages1-115.pdf

Evidence: Lowercase l in l01/l11 is rendered or OCR-extracted as 1 in many pages.

Proposed fix: Confirm whether the source YAML uses l (letter) consistently and use a font that clearly distinguishes 1, l, and I in review builds.

F-05 — Formatting artifact: missing/misplaced "Prophet Muhammad" honorific or line break

Severity: Low

Location: Multiple pages, e.g., p. 11 (Prophet Muhammad followed by a blank space/line break before and before him), p. 16 (Prophet Muhammad / answered that he could not read), p. 17 (4. Prophet Muhammad / goes to the cave), p. 142 (Prophet Muhammad / answered: to Allah), p. 254 (what did Prophet Muhammad / ask the seller?)
.
is-g08-part1of3-pages1-115.pdf
+ 2

Evidence: The source HTML/PDF likely contained a small SVG/image icon for [honorific sign] (peace be upon him) that was dropped or shifted in layout/text extraction, causing awkward line breaks and missing spacing.

Proposed fix: Replace any inline image honorific with standard Unicode text ([honorific sign] or (peace be upon him)) and ensure the review PDF font supports it cleanly.

F-06 — Minor accuracy/clarity: Qur'an 96:1–5 Basmala note

Severity: Low

Location: Unit 1, Lesson 2: In the cave of Hira (is-g08.u1.12, p. 16) and Unit 6, Lesson 21: The label and the scale (is-g08.u6.121, p. 209)

Words at fault: "The Arabic begins with the line that opens the surah: 'In the name of Allah, the Beneficent, the Merciful.' The English meaning below does not repeat it."

is-g08-part1of3-pages1-115.pdf
+ 1

Evidence: This is factually accurate for the Tanzil text, and it is helpful to tell learners why the Arabic looks longer. However, because the Basmala is displayed on the same line as 96:1 and 83:1 without a line break, a 13-year-old who does not read Arabic may still think the Basmala is part of verse 1's wording.

Proposed fix: Place the Basmala on its own centred line above 96:1 and 83:1 (matching standard mushaf presentation).

F-07 — Pedagogy / hint quality: hints occasionally telegraph the answer

Severity: Low

Location: Unit 1, Lesson 1, Step 1 (p. 9); Unit 2, Lesson 8, Step 4 (p. 70); Unit 6, Lesson 23, Step 5 (p. 224)

Words at fault:

U2 L8 Step 4 hint: "Which line could a Jewish neighbour read and say, yes, that is what we believe?" (Immediately identifies the correct option.)

is-g08-part1of3-pages1-115.pdf

U6 L23 Step 5: "They already disagree about when he must pay." — hint: "Which question is the note unable to answer?"

is-g08-part2of3-pages116-230.pdf

Evidence: Not a major defect for a self-paced, ungraded course where answers are intentionally open, but slightly reduces the thinking step.

Proposed fix: Keep hints focused on the method (e.g., "Look for who holds the belief and whether any word rates them") rather than pointing directly to the matching option.

F-08 — Presentation: stray characters in alt-text/diagram

Severity: Low

Location: Unit 7 investigation: The second-hand bicycle (is-g08.u7 investigation, p. 270)

Words at fault: Stray Devanagari-like characters बठ rendered beneath the bicycle illustration
.
is-g08-part3of3-pages231-343.pdf

Evidence: Looks like a font-fallback glyph from a vector/SVG wheel icon in the diagram.

Proposed fix: Inspect and regenerate the bicycle SVG diagram in Unit 7 investigation.

F-09 — Presentation: stray dollar-sign LaTeX artifact in Without a screen prompt

Severity: Low

Location: Unit 8, Lesson 31: Write about the act (is-g08.u8.131, p. 302)

Words at fault: ...and the buyer's words, "I thought it was $2^{\prime\prime}$ Read it aloud...

is-g08-part3of3-pages231-343.pdf

Evidence: Likely a markdown/OCR/rendering glitch turning 2" into math-mode $2^{\prime\prime}$.

Proposed fix: Correct to "I thought it was 2." in the source YAML.

Doubts / Items for Human Scholar Review

D-01 — Fiqh framing: Qur'an 2:282 (witnessing rules) omitted without noting scholarly nuance

Severity: Medium (Doubt)

Location: Unit 6, Lesson 23: Two memories (is-g08.u6.l23, pp. 222–223)

Words at fault: "The verse also gives detailed rules, for example about witnesses, which this lesson does not go into."

is-g08-part2of3-pages116-230.pdf

Evidence: The lesson prints the full text of Qur'an 2:282 (Pickthall translation), which includes the phrase "two witnesses. And if two men be not (at hand) then a man and two women... so that if the one erreth (through forgetfulness) the other will remember."
A 13-to-14-year-old reading this unguided may have questions about why men and women are mentioned differently here.
is-g08-part2of3-pages116-230.pdf

Proposed fix: Have a qualified Sunni scholar review whether a brief, age-appropriate one-sentence note pointing learners to a trusted teacher/scholar for classical and contemporary explanations of the verse's witnessing rule is warranted.

D-02 — Terminology / hadith nuance: Sahih Muslim 102 ("not of his way")

Severity: Medium (Doubt)

Location: Unit 7, Lesson 25: Wet underneath (is-g08.u7.125, p. 251)

Words at fault: "and said that whoever deceives is not of his way."

is-g08-part3of3-pages231-343.pdf

Evidence: The standard Arabic wording laysa minna (literally "is not of us" / "is not from among us") is often rendered "is not one of us" or explained by Sunni scholars as meaning "not following our way / guidance" rather than expelling a person from Islam. The school's paraphrase "is not of his way" is cautious and avoids takfir, which is good for ages 13–14, though a scholar should confirm it preserves the weight of the report accurately.

Proposed fix: Flag for the reviewing Sunni scholar to confirm the preferred English wording for laysa minna at Grade 8 level.

Note on Remaining Scope

No critical or high-severity issues (such as safeguarding violations, requests for private data, wrong MCQ answer keys, sectarian slant, or disrespectful descriptions of other faiths) were found in pages 1–308. The safeguarding callout boxes across Units 1, 3, 4, 5, 6, 7, and 8 are consistent and appropriate for ages 13–14. However, pages 309–343 remain unread due to truncation and must be reviewed in a separate pass before any human review sign-off.

## Part 2: the pages that had been cut off

Review Coverage for Supplement (is-g08-supplement-pages308-343.pdf)

I have read all 36 pages of the attached supplement (pages 308–343 of the review copy, corresponding to sources 344–379). This covers the remainder of Unit 8 Lesson 32, the Unit 8 investigation, Unit 8 check forms A and B, the Unit 8 summary, the Quick refreshers, the Final exhibition and self-review rubric, the Podcast draft script, and the Sources used in the course.

Summary of Findings in This Supplement
Severity Confirmed Problems Doubts / For Scholar Review Total
Critical 0 0 0
High 0 0 0
Medium 1 0 1
Low 4 0 4
Total 5 0 5
Confirmed Problems (Continued)
Medium Severity

F-10 — Unverified AI-authored text & external-claim inconsistency in Sources page

Severity: Medium

Location: Sources used in the course, under Works (school/sources/, p. 339 / source 375 and p. 340 / source 376)

Words at fault: Under Sahih Muslim: "An open question about the museum's own record of this report is listed under Sahih Muslim 8 on this page."
— and under The Meaning of the Glorious Koran: "In ten verses a word of the digital copy differed from the printed page... For Islamic Studies 8, four more verses differed..."

is-g08-supplement-pages308-343.pdf

Evidence: First, Sahih Muslim 8 does not appear anywhere in the Reports (hadith) list on pages 336–338 (sources 372–374), which only lists Sahih Muslim 55 and Sahih Muslim 102; the cross-reference is broken/dangling. Second, while the transparent note about comparing Pickthall's 1930 printing is good practice, it relies on an AI-only check ("No person has repeated this check"), which is a process item to close before publication.

Proposed fix: Remove or correct the dangling reference to Sahih Muslim 8 (likely carried over from another grade's course register), and have a human editor spot-check the 4 flagged Islamic Studies 8 Pickthall verses (5:2, 5:44, 5:46, 29:46) against the 1930 scan.

Low Severity

F-11 — Internal inconsistency / omission: Unit 8 check form B "Finished?" prompt

Severity: Low

Location: Unit 8 check, form B (is-g08.u8 check B, p. 322 / source 358)

Words at fault: "A question you answered with a hint, or after looking at the answer, counts as practice. That is a good way to learn. Try the second set when you are ready."

is-g08-supplement-pages308-343.pdf

Evidence: This is the second set (Form B). Pointing learners to "the second set" at the end of Form B is a copy-paste carryover from Form A.

Proposed fix: Change the closing sentence on Form B to point to the Unit summary or Final exhibition (e.g., "When you are ready, read the unit summary or try the final exhibition.").

F-12 — Formatting artifact: missing/misplaced honorific or line break in Podcast & Sources

Severity: Low

Location: Podcast draft script (p. 332 / source 368) and Sources page (p. 338 / source 374)

Words at fault: On p. 338 under Sahih Muslim 102: Prophet Muhammad followed by a blank space/line break before put his hand into a heap of food. (Same inline SVG honorific artifact noted in F-05.)

Evidence: Consistent with the layout/extraction issue found in pages 1–308.

Proposed fix: Replace the inline image/icon honorific with standard Unicode text ([honorific sign] or (peace be upon him)).

F-13 — Presentation / typo: truncated text in Final exhibition worked example

Severity: Low

Location: Final exhibition and self-review rubric (is-g08 exhibition, p. 329 / source 365)

Words at fault: Under A worked example -> A source: "found wet grain under dry grain, and asked why the wet / Muslim 102. Label: Prophet Muhammad / part was not placed where people could see it."

Evidence: Line-wrapping/layout glitch during PDF export caused "Muslim 102. Label: Prophet Muhammad" to be interleaved right in the middle of the sentence.

Proposed fix: Check the layout container for the worked-example card in exhibition.yaml and ensure the label renders on its own line above the body text.

F-14 — Formatting artifact: stray bullet character in Sources list

Severity: Low

Location: Podcast: draft script, Sources list (p. 334 / source 370) and Sources used in the course (p. 336 / source 372)

Words at fault: • Sahih al-Bukhari 2079, narrated by Hakim ibn Hizam (p. 334) and • Qur'an 29:46 (Al-Ankabut) (p. 336).

Evidence: Minor stray bullet characters that do not appear on adjacent items in the same list.

Proposed fix: Remove the stray bullets in the source YAML/template so list formatting is uniform.

Full-Course Coverage Statement

Yes — I have now read all 343 pages of the review copy (is-g08).

Pages 1–308 were read in the first pass.

Pages 308–343 (all 36 pages of is-g08-supplement-pages308-343.pdf, sources 344–379) were read in full in this pass.

Unread pages: None.
