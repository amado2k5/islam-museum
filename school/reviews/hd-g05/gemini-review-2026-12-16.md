# Gemini's review of Hadith 5 (hd-g05), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- Review copy: the whole course as one PDF of 365 pages (`school/tools/review-pdf.mjs`; never committed).
- Read all 365 pages after one follow-up; a confirmation pass on the revised 366 pages reported no finding rated medium or worse.
- Private chat addresses are removed and any typed Arabic script in the answer is replaced with [Arabic].

<!-- hd-g05 review by Gemini; model shown in the chat window: "Hydrogen". Two answers in one chat, as shown on the page, unaltered. -->

<!-- answer 1 -->

Here is the strict pre-human review of Hadith 5: Mercy and promises (hd-g05), covering pages 1–339 of the attached review copies (hd-g05-part1.pdf, hd-g05-part2.pdf, hd-g05-part3.pdf).

Do not approve this course. It is not ready for publication or student trial. Below are the specific findings across content accuracy, scholarship, wording, answer keys, age-appropriateness, pictures, and grade-level boundaries.

Findings

G-01 — High — Course page / Navigation mismatch (hd-g05, p. 3–4)

What is wrong: On the course overview page, several unit lesson lists pair the wrong lesson title with the lesson subtitle/summary. For example:

Unit 1, Lesson 3: "Who was al-Bukhari, and what did he do? Who is speaking?" (the lesson is actually about al-Bukhari and the collector vs. speaker role, which matches, though the subtitle is truncated/awkward).

Unit 1, Lesson 4: "Who was Muslim the collector? A name and a word" (matches).

More seriously, the numbering in the Course Page list is garbled by PDF text extraction or formatting errors (1.1, 2.2, 3.3, 4.4, 1.5, 2.6, 3.7, 4.8, 1.9, 2. 10, 3.11, 4. 12, etc.), and Unit 6 Lesson 22 reads: "2. 22 How did Abu Bakr keep a promise for Prophet Muhammad 10?" (a stray 10 where 10 min broke across the line).

Evidence: Course page hd-g05, pages 3–4
.   
hd-g05-part1.pdf

Proposed fix: Clean up the YAML/template rendering so lesson numbers display cleanly (1.1, 1.2, 1.3, 1.4 or simply Lesson 1–Lesson 32) and fix the broken 10 min wrap on Lesson 22.

G-02 — Critical — Missing PDF tail / incomplete picture audit (Sources, pp. 337–339)

What is wrong: The Table of Contents (p. 2) lists section 19. Pictures made with an AI image tool and the PDF cover says 365 pages total, while the attached hd-g05-part3.pdf ends at page 339 mid-entry ("A quiet place to read and ask... Made with an AI image tool (ChatGPT image tool (6.2 Sol High))"). Pages 340–365 are missing from the supplied files.

Evidence: hd-g05-part1.pdf p. 1–2
; hd-g05-part3.pdf p. 339
.   
hd-g05-part1.pdf
+ 1

Proposed fix: Supply the remaining 26 pages (340–365) so the full AI image audit (prompts, dates, tool, and reviewer notes for the remaining ~20 pictures) can be checked before any human sign-off.

G-03 — High — Unverified / over-broad wording on sahih and Sunni consensus (hd-g05.u1.14, p. 29)

What is wrong: In Unit 1, Lesson 4 ("A name and a word"), the text states: "Sunni experts place it with Sahih al-Bukhari among the most reliable collections." This is fine, but the very next sentence says: "The word Sahih is part of the title of both collections." It never tells a 10–11-year-old what Sahih means (sound/authentic), nor does it note the minor historical detail that the full formal titles given by the authors were much longer (al-Jami' al-Musnad al-Sahih...).

Evidence: hd-g05.u1.14, p. 29
.   
hd-g05-part1.pdf

Proposed fix: Either briefly gloss Sahih as meaning "sound" or "reliable" in plain English, or avoid raising the word as part of the title without explaining why both books share it.

G-04 — Medium — Minor historical date / birthplace precision (hd-g05.u1.13, p. 23 & hd-g05.u1.14, p. 29–30)

What is wrong:

Lesson 3 gives al-Bukhari's birth as "about the year 810" in the main text, and "194 after the Hijrah" in the Read More box, without explaining that 194 AH corresponds to 810 CE.

Lesson 4 gives Muslim's birth as "around the year 820" in the main text, and "two possible birth years for Muslim, 817 or 821" in the Read More box. A 10–11-year-old reading both may be confused why the main text says 820 when the record box says 817 or 821.

Evidence: hd-g05.u1.13, p. 23
; hd-g05.u1.14, pp. 29–30
.   
hd-g05-part1.pdf

Proposed fix: Align the phrasing: in Lesson 3 write "194 after the Hijrah (around 810 CE)"; in Lesson 4 write "around 817 to 821" in the main text so it matches the Read More box.

G-05 — High — Qur'an & Hadith attribution: missing honorific consistency ([Arabic])

What is wrong: In the PDF text, Prophet Muhammad frequently appears with a blank gap where the Arabic honorific [Arabic] was intended to render (e.g., pp. 4, 11, 12, 23, 31, 54, 65, 84, 96, 120–122, etc.), while in a few lessons (l12, u3 investigation, u3 check, u6 check B, u7 l25–27) the Arabic ligature does render. This creates an inconsistent reading experience and looks broken on pages where the glyph failed to render.

Evidence: Throughout parts 1–3, e.g., hd-g05.u1.11 p. 11
 vs. hd-g05.u3.112 p. 102
.   
hd-g05-part1.pdf

Proposed fix: Ensure consistent font embedding/fallback for the [Arabic] ligature in the PDF generator and web build, or use the full Arabic phrase in a consistent styled span across all lessons.

G-06 — Medium — Unexplained Qur'anic/hadith term in Grade 5 context: "covenant" and "asseveration" (hd-g05.u6.121, p. 193; hd-g05.u6.124, p. 211)

What is wrong: Pickthall's 1930 translation of Qur'an 16:91 uses archaic English: "break not your oaths after the asseveration of them, and after ye have made Allah surety over you." A 10–11-year-old reading alone will not understand asseveration, surety, or covenanted. The lesson paraphrases the verse as "keep their covenant with Allah... break not promises they have sworn," which helps, but leaves asseveration and surety completely unglossed.

Evidence: hd-g05.u6.121, p. 193
.   
hd-g05-part2.pdf

Proposed fix: Add a one-line plain-English gloss under the Pickthall quote explaining that asseveration means "solemnly confirming" and surety means "a witness/guarantor," or consider whether Grade 5 learners need an additional kid-friendly glossary note beside archaic Pickthall words (such as enjoineth, forbiddeth, lewdness, abomination, exhorteth in Qur'an 16:90, p. 174).

G-07 — High — Subtle distortion / narrowing of Qur'an 16:90 (hd-g05.u5.120, p. 174)

What is wrong: Qur'an 16:90 mentions three things commanded (justice, kindness, and giving to kinsfolk) and three forbidden (lewdness, abomination, and wickedness). The lesson says "Our lesson looks at justice and kindness"—which is transparent and acceptable—but in the Questions to come back to (p. 177), it asks "Which two good things does verse 90 of surah 16 name that this lesson used?" Fine, though the phrasing is clunky. More importantly, giving to kinsfolk is completely dropped from the discussion of fairness and mercy, even though the unit is about caring for people.

Evidence: hd-g05.u5.120, pp. 174, 177
.   
hd-g05-part2.pdf

Proposed fix: Acknowledge briefly that the verse also names giving to family/relatives, and reword the review question to read naturally ("Which two things from Qur'an 16:90 did we use in this lesson?").

G-08 — Medium — Minor age/reading-level issue: abrupt safeguarding boxes (hd-g05.u4.113, p. 121; l14, p. 126; l16, p. 137; l24, p. 212; l31, p. 283)

What is wrong: The safeguarding notes ("Your body, your choice", "If home feels unsafe", "Kind does not mean unsafe", "Some secrets are not for keeping", "If someone is being hurt") are responsible and appropriate in substance, especially alongside the hadith about kissing children. However, placing "Your body, your choice: You may say no to a kiss or a hug" inside the middle of a hadith lesson on Prophet Muhammad kissing al-Hasan ibn Ali without a clear visual separator (box/icon) can read abruptly to a 10-year-old reading alone, and some families may wonder why the lesson suddenly jumps to safety warnings.

Evidence: hd-g05.u4.113 p. 121
; hd-g05.u4.114 p. 126
; hd-g05.u4.116 p. 137
; hd-g05.u6.124 p. 212
.   
hd-g05-part1.pdf
+ 1

Proposed fix: Keep every safeguarding note, but format them visually as clearly distinct, calm sidebars ("A note for you") so they don't interrupt the narrative flow of the hadith retelling.

G-09 — Medium — Answer key / LaTeX formatting glitch (hd-g05.u2 check B, p. 78)

What is wrong: Question 5 of Unit 2, Check B reads: A helper asks for "report $44^{\prime\prime}$. Which reply is best? Stray math-mode LaTeX markup leaked into the plain-text question.

Evidence: hd-g05.u2 check B, p. 78
.   
hd-g05-part1.pdf

Proposed fix: Replace report $44^{\prime\prime}$ with report 44".

G-10 — Low — Redundant wording in "Without a screen" labels

What is wrong: Almost every lesson repeats the heading twice: Without a screen: Without a screen.

Evidence: e.g., hd-g05.u1.11 p. 15
, l12 p. 21
, l13 p. 27
, etc.   
hd-g05-part1.pdf

Proposed fix: Fix the template so the label appears once.

G-11 — Low — Duplicate question in Unit 6 Summary (hd-g05.u6 summary, p. 228)

What is wrong: Under "Questions to come back to", the question "What does verse 34 of surah 17 say about a covenant? / To keep it, and that people will be asked about it." appears twice—once as item 2 and again as item 8.

Evidence: hd-g05.u6 summary, pp. 227–228
.   
hd-g05-part2.pdf

Proposed fix: Remove the duplicate entry and replace it with a question from Lesson 21 (e.g., on Qur'an 16:91) or Lesson 23.

G-12 — Low — Awkward phrasing: "in own words" (hd-g05.u5.117, p. 155, 159; u5 summary, p. 189)

What is wrong: Three places omit the possessive pronoun: "By the end you can retell, in own words..." and "You set out to retell, in own words..."

Evidence: hd-g05.u5.117 pp. 155, 159
; hd-g05.u5 summary p. 189
.   
hd-g05-part2.pdf

Proposed fix: Change to "in your own words".

G-13 — Low — Confusing analogy in Unit 1, Lesson 1 (hd-g05.u1.11, p. 10)

What is wrong: The Step 1 picture is described as "A shelf holds one book apart and a row of six books of the same size." For a child of 10–11, the "six books" subtly alludes to the canonical Six Books (al-Kutub al-Sittah), a Grade 7 topic (as confirmed on the Sources page, p. 324). The caption never explains why there are six books, leaving the visual detail slightly opaque.

Evidence: hd-g05.u1.11, p. 10
; Sources, p. 324
.   
hd-g05-part1.pdf
+ 1

Proposed fix: Either leave it as a neutral visual (just "several books in a row") or caption it neutrally without implying the learner needs to count six.

G-14 — Medium — Scope / Grade 4–6 boundary check

What is wrong: Overall, the course respects its Grade 5 boundaries well: it starts from Grade 4 concepts (reports vs. what people add, kindness/mercy) and stops before Grade 6 (no hadith of Jibril, no deep isnad vs. matn terminology, no narrator grading/authenticity judgments). However, Unit 7 (Lessons 25–28: "keep every part," "add nothing," "no quotation marks," "check part by part") repeats the exact same skill across four consecutive lessons plus an investigation and two checks—a 10–11-year-old working alone is likely to find this repetitive and lose momentum here.

Evidence: hd-g05.u7 (l25–l28), pp. 229–267
.   
hd-g05-part2.pdf
+ 1

Proposed fix: Keep the skill, but vary the activity types in Unit 7 (e.g., add a quick paired "spot the difference" game or apply paraphrasing to the promise report 2296/2683 rather than repeating 6013 and 5997 again).

Overall Assessment as a Teacher of 10–11-Year-Olds

What a child will enjoy: The short 4-step lesson rhythm, clear everyday analogies (house number vs. street name, shell tray, leaf and drawing, extra lemon in the fruit bowl), the warm and respectful tone, the "no timer / no account / ticks are for you" low-pressure design, and the "Without a screen" paper activities.

Where a child might give up:

Repetitive report reuse: Sahih al-Bukhari 6013 and 5997 appear in nearly every unit (6013 is cited in 13 lessons; 5997 in 9 lessons). By Unit 7 and 8, a 10–11-year-old reading alone may feel they are re-reading the same two sentences over and over.

Archaic Pickthall English (asseveration, surety, enjoineth, forbiddeth) without inline vocabulary help.

Pictures: The small AI-generated images shown inline across parts 1–3 are clean, uncluttered, free of prophets/angels/Companions, and free of readable text. They support the analogies (shells, doors, drawers, windows, mare and foal, puzzle, fruit bowls, leaf and drawing).

Pages read in full: 339 of 365 pages (all pages contained in hd-g05-part1.pdf pp. 1–122, hd-g05-part2.pdf pp. 123–244, and hd-g05-part3.pdf pp. 245–339).

What I did not check:

Pages 340–365 were not included in hd-g05-part3.pdf, so I could not inspect the remaining entries in the AI picture audit log.

I did not check the Arabic Qur'an character-by-character against Tanzil's Uthmani file or verify printed editions of Sahih al-Bukhari beyond the dataset citations listed in the course itself.

---

<!-- answer 2 -->

Here are the additional findings from hd-g05-part3b.pdf (course pages 340–365), continuing directly from G-14.

G-15 — Low — Garbled prompt string in picture register (hd-g05-pic-two-books, p. 352 / part3b p. 12)

What is wrong: The recorded generation prompt contains a duplicated/garbled ID fragment: Prompt: hd-g05 picture hd-g05-pic-two-boo  -pic-two-books Draw one picture... instead of hd-g05-pic-two-books.

Evidence: hd-g05-part3b.pdf, p. 12 (course p. 352)
.   
hd-g05-part3b.pdf

Proposed fix: Clean up the prompt string in school/assets/register.yaml / register.d/ so the recorded asset ID is accurate.

G-16 — Low — Inconsistent reviewer/pending wording and attribution across SVG register entries (pp. 344–349 / part3b pp. 4–9)

What is wrong: The SVG diagram credits shift between "Drawn as SVG by the authoring agent (Claude Sonnet 5.5)" (most entries) and "Drawn as SVG by an Al system (Claude Sonnet 5.5)" (A wish and an answer through Keeping a promise). Similarly, the pending review notice changes from "a teacher to confirm the labels can be read at phone width" to "a subject scholar to check the wording; a teacher to check the labels at phone width" starting midway through the list.

Evidence: hd-g05-part3b.pdf, pp. 4–9 (course pp. 344–349)
.   
hd-g05-part3b.pdf

Proposed fix: Standardize the generator credit wording across all SVG entries, and confirm whether the earlier SVGs (Verse or report through Mercy around a home) also need the subject-scholar wording check.

G-17 — Low — Boilerplate repetition in AI image prompts (pp. 350–365 / part3b pp. 10–26)

What is wrong: Every AI-generated picture prompt repeats the negative constraint "No prophet, angel or real person. No letters, numbers, writing, logo, flag, map or watermark." at the end, immediately after already stating the same constraint inside "It must not contain: ...".

Evidence: hd-g05-part3b.pdf, pp. 10–26 (course pp. 350–365)
.   
hd-g05-part3b.pdf

Proposed fix: Optional cleanup: remove the redundant trailing sentence from the prompt template when regenerating future register logs.

G-18 — Low — Typo/OCR-like wording: "Al" for "AI" (throughout pp. 340–365)

What is wrong: Throughout the picture and SVG register entries, the acronym AI is rendered with a lowercase l (Al — e.g., "with an Al image tool", "Looked at by Al"), likely from the PDF font or template text.

Evidence: hd-g05-part3b.pdf, pp. 1–26 (course pp. 340–365)
.   
hd-g05-part3b.pdf

Proposed fix: Verify the source template uses capital I (AI) rather than lowercase l (Al).

Pages read in full: 365 of 365 pages (pages 1–339 from hd-g05-part1.pdf, hd-g05-part2.pdf, and hd-g05-part3.pdf, plus pages 340–365 from hd-g05-part3b.pdf).

What I did not check:

I did not check the rendered raster images inside hd-g05-part3b.pdf pixel-by-pixel against the source WebP files (only the text of the picture register, alt text, text equivalents, and recorded prompts/audit notes).

I did not check the Arabic Qur'an character-by-character against Tanzil's Uthmani file or verify printed editions of Sahih al-Bukhari beyond the dataset citations listed in the course itself.


---

## Confirmation pass on the revised course

<!-- hd-g05 confirmation by Gemini; model shown in the chat window: "Hydrogen". Two answers in the same chat, as shown on the page, unaltered. -->

<!-- answer 1 -->

Pages read

hd-g05-v2-part1.pdf: course pages 1–122 (Course page through Unit 4, Lesson 13, step 4)
.   
hd-g05-v2-part1.pdf

hd-g05-v2-part2.pdf: course pages 123–244 (Unit 4, Lesson 13, step 4 end through Unit 7, Lesson 27, step 4)
.   
hd-g05-v2-part2.pdf

hd-g05-v2-part3.pdf: course pages 245–338 (Unit 7, Lesson 27, step 4 end through the Sources register, ending mid-entry on Islam Museum: Kufa and Basra)
.   
hd-g05-v2-part3.pdf

Total read: 338 of 366 pages. Pages 339–366 are not yet attached.

Findings rated medium or worse (remaining or new)

None in the changed places within pages 1–338.

Quick check of the four stated changes:

Mercy report no longer turned into a promised reward: Confirmed across Units 1, 2, 4, 5, 7, 8, the refreshers, the final exhibition, and the podcast script (e.g., 6013, 5997, 7376 stay within "whoever does not show mercy will not be shown mercy" / "Allah does not show mercy to the one who does not show mercy to people"). In the podcast script (p. 316), the guide explicitly corrects the learner's attempt ("If you are kind, people will always be kind back")
.   
hd-g05-v2-part3.pdf

Final task uses four reports only, each with a fitting case: Confirmed on pp. 311–312 (6013, 5997, 6010, 2296, paired with The new pupil, The watering promise, The dropped crayons, and The lent book, with explicit matching instructions)
.   
hd-g05-v2-part3.pdf

Bahrain condition of the promise report (2296) restored: Confirmed in Lesson 22 (pp. 198–199), Unit 6 check B (p. 223), Unit 7 investigation (p. 255), Lesson 32 (pp. 288–289), Unit 8 investigation (p. 294), Unit 8 check B (p. 302), Final exhibition (p. 312), Podcast (p. 315), and Sources (p. 318)
.   
hd-g05-v2-part2.pdf
+ 1

Narrower claims about reports and collectors: Confirmed in Unit 1 (Lessons 3–4), Unit 3 (Lesson 12), Unit 8, the refreshers, and the podcast script, keeping speaker, narrator, and collector separate and framing reliability claims as mainstream Sunni views rather than absolutes.

Approval status: Not approved. This review covers only the changed places in pages 1–338; pages 339–366 are still pending.

---

<!-- answer 2 -->

Pages read

hd-g05-v2-part1.pdf: course pages 1–122
.   
hd-g05-v2-part1.pdf

hd-g05-v2-part2.pdf: course pages 123–244
.   
hd-g05-v2-part2.pdf

hd-g05-v2-part3.pdf: course pages 245–338
.   
hd-g05-v2-part3.pdf

hd-g05-v2-part4.pdf: course pages 339–366 (Picture and SVG credits register, followed by the AI picture register with prompts, alt text, text equivalents, and AI visual-check logs)
.   
hd-g05-v2-part4.pdf

Total read: 366 of 366 pages.

Findings rated medium or worse (remaining or new)

None in course pages 339–366
.   
hd-g05-v2-part4.pdf

(One minor typo spotted for your log, below medium severity: on course page 351 in the prompt for hd-g05-pic-two-books the ID is duplicated as hd-g05-pic-two-boo 5-pic-two-books, and on page 355 hd-g05-pic-question-room is duplicated as hd-g05-pic-question-roo 5-pic-question-room
. Neither affects the lesson text, theological/historical accuracy, or child safety.)   
hd-g05-v2-part4.pdf

Approval status: Not approved. All 366 course pages of the revised PDF (hd-g05-v2) have now been read, with zero remaining or new findings rated medium or worse in the changed areas or pages 339–366.
