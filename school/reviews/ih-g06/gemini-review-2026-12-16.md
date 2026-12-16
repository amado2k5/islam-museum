# Gemini's review of Islamic History 6 (ih-g06), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 339 pages (`school/tools/review-pdf.mjs`; never committed), sent
  in three parts in the one chat (pages 1 to 113, 114 to 226, 227 to 339). At the end it said: "I have read 339
  of 339 pages in full".
- The request is in `review-log.json` (`request`).
- Below are its three answers as the page gave them. Honorific signs and Arabic script are replaced by a marker.

---
## Part 1 (pages 1 to 113)

I have reviewed pages 1 to 113 of Islamic History 6: How do we know? (ih-g06-review-part1.pdf, Edition 2026.12-ai.1, draft dated 2026-12-16). I do not approve this course. Below is the strict, itemized list of findings from Part 1, numbered sequentially using the G-H, G-M, and G-L scheme.

High Severity Findings

G-H01 | High | Double [Correct answer] marker in a single-choice prompt

Location: Page 89–90, record ih-g06.u3.l9 (Unit 3, Lesson 9, Step 1: "A puzzle about a place").

Words at fault: Both "Visiting the House that stood in the town." and "Buying and selling, if roads passed near the town." are marked [Correct answer], and both appear under "Show me the answer".

Evidence: The question asks "What do you think could bring travellers to such a town? Use only the story." The story explicitly mentions "a House that people came to visit" and says nothing about roads. Marking the second option as [Correct answer] contradicts the prompt's own constraint ("Use only the story") and teaches learners to read unstated facts into a source—the exact habit the course tries to prevent.

Proposed fix: Remove [Correct answer] from "Buying and selling, if roads passed near the town." Keep it as a plausible distractor with feedback noting that roads are a reasonable guess but are not in the story yet.

Medium Severity Findings

G-M01 | Medium | Duplicated word typo and unflagged editorial issue in Check A

Location: Page 39, record ih-g06.u1 check A (Unit 1, Check A, Question 5 of 5).

Words at fault: "A label in a shop window says says, 'This chair is 300 years old.'"

Evidence: Duplicate word "says says".

Proposed fix: Delete the second "says".

G-M02 | Medium | Incomplete historical framing of the Dome of the Rock dedication change

Location: Pages 16–18, 20, 41, record ih-g06.u1.l2 and ih-g06.u1 check B.

Words at fault: "Later, his name was replaced by the name of another caliph, al-Ma'mun." (repeated without dating the replacement or noting the unchanged date 72 AH in the same mosaic).

Evidence: The mosaic keeps 72 AH while changing the caliph's name to al-Ma'mun (who ruled 813–833 CE, over a century later). Without stating that al-Ma'mun lived much later than 72 AH, Grade 6 learners have no chronological anchor to see why someone reading 72 AH beside al-Ma'mun's name is misled.

Proposed fix: Add one phrase stating that al-Ma'mun ruled more than a century after 72 AH (about 198–218 AH / 813–833 CE), so learners can see the mismatch immediately.

G-M03 | Medium | Give-away / trivially absurd distractors weaken diagnostic checks

Location: Pages 12 (ih-g06.u1.l1 Step 4), 29 (ih-g06.u1.l4 Step 4), 30 (ih-g06.u1.l4 Step 5), 40 (ih-g06.u1 check A Q5), and 99 (ih-g06.u3.l10 Step 4).

Words at fault:

"Are the letters big enough to read from far away?" / "How many people have walked past it today?" (p. 12)

"Write the word 'certain' in bigger letters on the card." (p. 29)

"It is shorter than the other sentences, so it is safer to print." (p. 30)

"Reject it, because all labels in windows are false." (p. 40)

"It was beside a model and not beside a real camel." (p. 99)

Evidence: These distractors are obviously silly rather than plausible misconceptions for 11- to 12-year-olds. They let learners guess the right answer by elimination without understanding source reliability.

Proposed fix: Replace with plausible Grade 6 misconceptions (e.g., "Check whether the same sentence appears on a second sign," "Ask whether it is a famous museum label," "It used the wrong season").

G-M04 | Medium | Unattributed "modern history book" and "an encyclopaedia" used repeatedly as sole sources

Location: Pages 62–63 (ih-g06.u2.l7), 68–69 (ih-g06.u2.l8), 91 (ih-g06.u3.l9), 97 (ih-g06.u3.l10), 103 (ih-g06.u3.l11), 108 (ih-g06.u3.l12).

Words at fault: Phrases such as "One history book dates its rise to about 115 BCE", "The same history book says Aksum occupied Yemen twice", "An encyclopaedia the museum uses says...", "A history book in the museum's records says...".

Evidence: In a course explicitly titled "How do we know?" that teaches learners to name the source, leaving sources unnamed inside the lesson body models the opposite habit. Only The Sealed Nectar is named once (p. 63, in the Read more box).

Proposed fix: Name the actual source author/title inline (or in the adjacent Read more box) for each claim, and note in u2.l7 that The Sealed Nectar is a modern seerah work rather than a primary pre-Islamic source.

G-M05 | Medium | Slight distortion/omission in summarizing Pickthall's Qur'an 2:125–127

Location: Page 91, record ih-g06.u3.l9 (Unit 3, Lesson 9, Step 2).

Words at fault: "How we are using it here: Muslims believe this account. An encyclopaedia the museum uses says that Western scholars generally do not accept it as history, because they cannot connect it with other evidence."

Evidence: Good distinction between belief and historical verification, but the phrase "generally do not accept it as history" is overly broad for Grade 6 without saying which encyclopaedia or clarifying that historians distinguish between "no independent archaeological evidence found" and "disproved."

Proposed fix: Name the encyclopaedia and tighten to: "An encyclopaedia in the museum's records notes that historians outside the faith tradition say they do not have independent evidence outside the Qur'an to verify this event."

G-M06 | Medium | Internal inconsistency in PDF review status note vs. adults' guide

Location: Page 7, record ih-g06 adults' guide ("Review status and corrections").

Words at fault: "The museum's founder decided that a course is published once two other AI systems, ChatGPT and Gemini, have each reviewed the whole of it and every problem they rated medium or worse has been corrected or answered. So when this edition is published, it has been reviewed by ChatGPT and Gemini. No teacher, scholar or historian has reviewed it, and none has to approve it first."

Evidence: While transparent, it sits uneasily beside the course's claim to teach from within mainstream Sunni Islam to 11- to 12-year-olds without human scholarly or pedagogical review—a governance/safeguarding concern for published children's religious education.

Proposed fix: Flag clearly in the publication pipeline that human review by a qualified teacher and Islamic studies/history specialist is strongly recommended before removing the Draft notice, or soften "and none has to approve it first" to neutral factual wording.

G-M07 | Medium | Unit 3, Lesson 10 diagram vs. text mismatch on Abyssinia

Location: Pages 97–98, record ih-g06.u3.l10 (Unit 3, Lesson 10, Step 2).

Words at fault: Body text says: "In summer it went to al-Sham, the lands around Syria, and on to Abyssinia, and brought oil, grain and fabrics." The diagram shows only al-Sham (Syria) (top) and Yemen (bottom), omitting Abyssinia entirely. Also, geographically, Abyssinia (across the Red Sea to the south-west) is not reached "on from al-Sham" (north).

Evidence: Placing Abyssinia on the northern summer route (al-Sham, and on to Abyssinia) is a geographical error that contradicts Unit 2's own map (pp. 47, 50, 62), where Aksum/Abyssinia is south-west of Makkah across the Red Sea.

Proposed fix: Remove "and on to Abyssinia" from the summer route to al-Sham, or verify the exact museum source and clarify that trade with Abyssinia was a separate route across the Red Sea.

G-M08 | Medium | Duplicate "in" / missing "a" and "word" glossary duplication in Unit 1 Summary

Location: Page 45, record ih-g06.u1 summary ("Words from this unit").

Words at fault: inscription is listed twice with identical definitions; tradition is listed twice across pp. 45–46.

Evidence: Redundant glossary entries from automated assembly of lesson word lists.

Proposed fix: Deduplicate the Unit 1 summary vocabulary list so each term appears once.

Low Severity Findings

G-L01 | Low | Awkward / doubled label "Without a screen: Without a screen"

Location: Pages 14, 20, 25, 32, 54, 60, 66, 72, 94, 100, 106, 111 (all lessons).

Words at fault: "Without a screen: Without a screen"

Evidence: Template rendering bug repeating the heading verbatim.

Proposed fix: Fix the YAML/HTML template to render "Without a screen" once.

G-L02 | Low | Typo in Table of Contents numbering (OCR/PDF artifact)

Location: Pages 1–2, Contents.

Words at fault: Items 10–19 show 0., 1., 2. etc., and 50–78 show '0., 1., 37. etc. (visual font-kerning or glyph issue in the PDF).

Evidence: Verify the live web HTML table of contents renders clean sequential numbering 1–78.

Proposed fix: Check the PDF export font/list styling for the Contents page.

G-L03 | Low | Minor wording polish: "al-Aqaba" vs. "al-Aqabah" and "Pickthall" consistency

Location: Page 4 ("al-Aqaba" in lesson 13 listing), versus "al-Hudaybiyyah" / "Ka'bah" / "Majanna" (inconsistent trailing -h transliteration).

Proposed fix: Standardize transliteration of ta marbuta (-a vs. -ah) across the course.

G-L04 | Low | Pickthall's "Qureysh" vs. course's "Quraysh" not briefly noted

Location: Page 96 (ih-g06.u3.l10, Surah 106:1–2).

Words at fault: Pickthall renders "Qureysh" while the course text writes "Quraysh".

Proposed fix: Add a five-word parenthetical note ("spelled Qureysh in this 1930 translation") the first time it appears so Grade 6 learners are not confused.

G-L05 | Low | Repeated image duplication & caption phrasing

Location: Pages 8, 17, 29 ("Before you say you are sure"), and pp. 47, 50, 62 ("Places around Arabia before Islam").

Evidence: Intentional reinforcement, which is pedagogically fine, though p. 62's alt-text repeats the same 6-line description verbatim as pp. 47 and 50.

Proposed fix: Acceptable as-is; optionally trim repeated alt-text in the PDF print pack.

Pages Read (Part 1 of 3)

I read pages 1 to 113 in full (ih-g06-review-part1.pdf), covering the Course page, For parents and teachers, Unit 1 (Lessons 1–4, Investigation, Check A, Check B, Summary), Unit 2 (Lessons 5–8, Investigation, Check A, Check B, Summary), and Unit 3 (Lessons 9–12, and Investigation Steps 1–2 up to the break on page 113). Ready for Part 2 of 3.

## Part 2 (pages 114 to 226)

I have reviewed pages 114 to 226 of Islamic History 6: How do we know? (ih-g06-review-part2.pdf, Edition 2026.12-ai.1, draft dated 2026-12-16). I do not approve this course. Below is the strict, itemized list of new findings from Part 2, continuing the G-H, G-M, and G-L numbering scheme from Part 1 (which ended at G-H01, G-M08, and G-L05).

High Severity Findings

(No new High-severity factual or answer-key errors found in Part 2.)

Medium Severity Findings

G-M09 | Medium | Duplicate/unfixed Unit 3 Summary error carrying over Abyssinia on the summer route

Location: Page 126, record ih-g06.u3 summary ("Questions to come back to").

Words at fault: "According to the museum's history records, where did the two caravans go? In winter to Yemen, and in summer to al-Sham and on to Abyssinia."

Evidence: Same geographical error flagged in Part 1 (G-M07): placing Abyssinia (south-west across the Red Sea) "on" from the northern summer route to al-Sham contradicts Unit 2's own map.

Proposed fix: Remove "and on to Abyssinia" or clarify that trade with Abyssinia was a separate route across the Red Sea.

G-M10 | Medium | Unattributed "history books" / "museum's records" pattern continues across Units 4, 5, and 6

Location: Pages 130–131 (u4.l13), 136 (u4.l14), 141 (u4.l15), 168 (u5.l17), 180 (u5.l19), 186 (u5.l20), 208–209 (u6.l21), 214–215 (u6.l22), 226 (u6.l24).

Words at fault: Phrases such as "Books of early history", "history books in the museum's records", and "the Islam Museum's records" used without naming the specific historical work or author inside the lesson body. (Only Ibn Hisham is named once in u5.l20 and u6.l23, and Tafsir Ibn Kathir in u5.l19.)

Evidence: Continuation of G-M04. In a course dedicated to "How do we know?", unnamed "history books" undermine the core skill learners are being assessed on.

Proposed fix: Name the specific source (e.g., Ibn Hisham, al-Tabari, Sahih al-Bukhari number, or the exact encyclopaedia entry) inline or in the adjacent Read more box wherever a historical claim is made.

G-M11 | Medium | Garbled / corrupted Arabic script in PDF extraction of Qur'an 48:18

Location: Page 220, record ih-g06.u6.l23 (Unit 6, Lesson 23, Step 2).

Words at fault: The Arabic text for Qur'an 48:18 (Surah Al-Fath) renders as visibly broken/scrambled Unicode glyphs ([Arabic script removed] , detached diacritics, and reordered letters).

Evidence: Compare against the clean Arabic rendering of Qur'an 106:1–4 (p. 117), 105:1–5 (pp. 121–122), 9:40 (p. 135), and 59:9 (pp. 181, 196, 200). A Grade 6 learner reading this page cannot read the verse accurately.

Proposed fix: Re-embed the clean Uthmani text of Qur'an 48:18 from Tanzil (tanzil.net) using proper RTL font shaping in the PDF export pipeline, and verify visually before publishing.

G-M12 | Medium | Give-away / trivially absurd distractors continue in Units 4–6

Location: Pages 134 (u4.l14 Step 1: "A trip back to Makkah in the middle of the journey"), 174 (u5.l18 Step 1: "kept shut at all other times"), 177 (u5.l18 Step 4: "store old chairs until somebody thinks of a plan" / "painted and shown to visitors, and no one else goes in"), 185 (u5.l20 Step 1: "What each family should cook on each day of every week"), 186 (u5.l20 Step 2: "Every child is to go to a free school"), and 216 (u6.l22 Step 4: "I chose the club I like better and gave it the smaller share").

Evidence: Continuation of G-M03. These distractors are too obviously silly for 11- to 12-year-olds and allow guessing by elimination rather than testing historical reading.

Proposed fix: Replace with plausible Grade 6 misconceptions (e.g., for u5.l20, an anachronistic term that sounds plausible for a city charter; for u5.l18, "Used only for daily prayers and Friday sermons").

G-M13 | Medium | Transliteration drift: Dhu al-Qa'da vs. Dhu al-Qa'dah and Dhu al-Qi'dah

Location: Page 114 (u3 investigation: "Dhu al-Qi'dah"), p. 126 (u3 summary: "Dhu al-Qi'dah"), p. 147 (u4.l16: "Dhu al-Qa'da"), p. 208 (u6.l21: "Dhu al-Qa'dah"), p. 215 (u6.l22: "Dhu al-Qa'dah").

Evidence: Three different spellings for the eleventh Hijri month within the same course PDF.

Proposed fix: Standardize on one spelling (e.g., Dhu al-Qa'dah) across all units, lessons, checks, and summaries.

G-M14 | Medium | Minor graphic text clipping on Unit 6 Lesson 24 map (yla instead of Ayla)

Location: Page 226, record ih-g06.u6.l24 ("Places of agreements" map graphic).

Words at fault: The extracted/rendered label reads "yla" instead of "Ayla" (the leading "A" is overlapped by or clipped behind the "North is at the top" compass arrow/text).

Proposed fix: Nudge the "Ayla" map label slightly right/down so the full word "Ayla" is cleanly legible with no overlap.

Low Severity Findings

G-L06 | Low | Doubled label "Without a screen: Without a screen" persists on every lesson

Location: Pages 133, 139, 145, 150, 172, 177, 184, 189, 212, 218, 223.

Evidence: Continuation of G-L01. Template renders the heading twice on lesson pages.

Proposed fix: Fix the YAML/HTML template to render "Without a screen" once.

G-L07 | Low | Inconsistent Dhu al-Hijjah / al-Aqaba / Sahl ibn Sad transliteration & diacritics

Location: Pages 129 ("al-Aqaba"), 141 ("Sahl ibn Sad"—missing 'ayn in Sa'd), 163 ("Rabi' al-Awwal").

Proposed fix: Standardize Sahl ibn Sa'd (with apostrophe for 'ayn) and ta marbuta (-a vs. -ah).

G-L08 | Low | Literal LaTeX math formatting artifact in plain prose

Location: Page 146 ("6 $AH/628$ CE") and page 150 ("Rabi' al-Awwal 1 $AH^{\prime\prime}$").

Evidence: Inline math delimiters ($...$) leaked into the PDF rendering for AH/628 and AH".

Proposed fix: Strip LaTeX math delimiters from those two strings in the source YAML so they render as plain text (6 AH / 628 CE and "Rabi' al-Awwal 1 AH").

G-L09 | Low | Broken filename hyphen / invisible control character in source-path headers

Location: Page 219 (ihg06/lessons/l23.yaml displays a replacement character `` between ih and g06).

Proposed fix: Verify the filename string uses a standard ASCII hyphen (ih-g06/lessons/l23.yaml).

Pages Read (Part 2 of 3)

I read pages 114 to 226 in full (ih-g06-review-part2.pdf), covering the end of Unit 3 (Investigation Step 3, Check A, Check B, Summary), all of Unit 4 (Lessons 13–16, Investigation, Check A, Check B, Summary), all of Unit 5 (Lessons 17–20, Investigation, Check A, Check B, Summary), and Unit 6 up to Lesson 24 Step 2 (page 226). Ready for Part 3 of 3.

## Part 3 (pages 227 to 339)

I have reviewed pages 227 to 339 of Islamic History 6: How do we know? (ih-g06-review-part3.pdf, Edition 2026.12-ai.1, draft dated 2026-12-16). I do not approve this course. Below is the strict, itemized list of new findings from Part 3, continuing the G-H, G-M, and G-L numbering scheme from Part 2 (which ended at G-H01, G-M14, and G-L09).

High Severity Findings

(No new High-severity factual or answer-key errors found in Part 3.)

Medium Severity Findings

G-M15 | Medium | Unattributed "museum's records" / "books of history" pattern continues across Units 7 and 8, Exhibition, and Podcast

Location: Pages 227 (u6.l24), 245 (u7 overview), 247 (u7.l25), 253 (u7.l26), 257 (u7.l27), 263 (u7.l28), 280 (u8 overview), 284 (u8.l29), 291 (u8.l30), 297 (u8.l31), 303 (u8.l32), 308 (u8 investigation), 325–326 (exhibition), 329–330 (podcast).

Words at fault: Phrases such as "The museum's records", "a Sunni book recorded by the museum", and "Books of history" used without naming the specific historical work or author inside the lesson body. (Al-Baladhuri and Ibn Ishaq are named in u6.l24 Read more on p. 227, and Ghadir Khumm: Meaning and Implication in u7.l28 p. 263, which is good, though the latter is a secondary web page rather than a named primary classical Shi'i source.)

Evidence: Continuation of G-M04 and G-M10.

Proposed fix: Name the specific source (e.g., Ibn Hisham, al-Tabari, al-Baladhuri, or Sahih al-Bukhari number) inline or in the adjacent Read more box wherever a historical claim is made.

G-M16 | Medium | Give-away / trivially absurd distractors continue in Units 6–8

Location: Pages 229 (u6.l24 Step 4: "vegetables are nicer than a talk"), 246 (u7.l25 Step 1: "tell them to go home quietly and not to speak about it to anyone"), 251 (u7.l26 Step 1: "The oldest person in Madinah took charge, without any discussion"), 254 (u7.l26 Step 4: "Sara writes her own name on the door with the word leader under it"), 256 (u7.l27 Step 1: "Each one was the son of the leader before him" / "All three were chosen at one meeting"), 274 (u7 Check B Q1: "To move away from Madinah"), and 282 (u8.l29 Step 1: "A bright colour and a careful drawing of a mountain").

Evidence: Continuation of G-M03 and G-M12. These distractors are too obviously silly for 11- to 12-year-olds and allow guessing by elimination rather than testing historical reading.

Proposed fix: Replace with plausible Grade 6 misconceptions.

G-M17 | Medium | Transliteration drift: Dhu al-Qa'dah vs. Dhu al-Qa'da / Dhu al-Qi'dah and Al-Baqara vs. Al-Baqarah / At-Tawba vs. At-Tawbah

Location: Page 323 (refreshers: "Dhu al-Qa'dah"), p. 283 (u8.l29: "At-Tawba"), p. 290 (u8.l30: "Al-Baqara"), p. 333 (sources: "Al-Baqara", "At-Tawba").

Evidence: Continuation of G-M13. Inconsistent handling of ta marbuta (-a vs. -ah) across surah names and month names.

Proposed fix: Standardize on one spelling convention across the entire course PDF.

G-M18 | Medium | Cross-course artifact inside Sources used in the course page

Location: Pages 335–337 (ih-g06 Sources page).

Words at fault: The Sources page reproduces detailed audit notes for Islamic Studies 6 (referencing Qur'an 1:1, 2:198, 2:200, 3:152, 28:10, 48:1, 49:6, 49:12, 49:13, 107:4-7, 112:2 and Lesson 24 verb glosses) and Hadith 6 (referencing Riyad al-Salihin Chapter 256).

Evidence: These sources are not used in Islamic History 6 (ih-g06). While clearly copied from the shared site-wide /en/sources/ page, including them unlabelled inside the standalone ih-g06 review PDF risks confusing teachers or reviewers.

Proposed fix: Either filter the Sources page in the ih-g06 PDF build to show only sources cited by ih-g06, or add a clear heading noting that the Works section lists school-wide shared references across all Grade 6 courses.

Low Severity Findings

G-L10 | Low | Doubled label "Without a screen: Without a screen" persists on every lesson

Location: Pages 229, 250, 255, 260, 265, 288, 294, 301, 306.

Evidence: Continuation of G-L01 and G-L06.

Proposed fix: Fix the YAML/HTML template to render "Without a screen" once.

G-L11 | Low | Missing 'ayn in Sahl ibn Sad and Banu Saidah / al-Aqaba / Suhayl ibn Amr

Location: Pages 231, 238, 247, 251, 297, 301, 316, 320, 325, 326, 332, 334.

Evidence: Continuation of G-L07. Sahl ibn Sa'd, Banu Sa'idah, al-'Aqabah, and Suhayl ibn 'Amr omit the 'ayn apostrophe throughout.

Proposed fix: Standardize transliteration with 'ayn apostrophes if used elsewhere in the course (or drop them consistently across all names, including Aishah / Umar / Uthman / Ali).

G-L12 | Low | Typo in file-path header (l25–l32 rendered as 125–132 with numeral 1 instead of letter l)

Location: Pages 246 (125.yaml), 251 (126.yaml), 256 (127.yaml), 261 (128.yaml), 282 (129.yaml), 289 (130.yaml), 296 (131.yaml), 302 (132.yaml).

Evidence: Likely a PDF font/OCR artifact where lowercase l in l25.yaml looks identical to 1. Worth confirming in the source YAML that the filenames use lowercase l.

Whole-Course Severity Counts (ih-g06, Pages 1–339)
Severity Part 1 (pp. 1–113) Part 2 (pp. 114–226) Part 3 (pp. 227–339) Total
High 1 (G-H01) 0 0 1
Medium 8 (G-M01–G-M08) 6 (G-M09–G-M14) 4 (G-M15–G-M18) 18
Low 5 (G-L01–G-L05) 4 (G-L06–G-L09) 3 (G-L10–G-L12) 12
Total 14 10 7 31
Pages Read Across the Whole Course

I have read 339 of 339 pages in full:

Part 1: Pages 1 to 113 (113 pages)

Part 2: Pages 114 to 226 (113 pages)

Part 3: Pages 227 to 339 (113 pages)

Pages not read: None (0 pages skipped).

## Follow-up: the changed teaching, sent as text in the same chat

I see no problems of medium severity or worse in any of those four revised statements:

Abraha / Year of the Elephant (c. 552 vs. c. 570 CE): Accurately distinguishes the Murayghan inscription (dated to about 552 CE) from the Elephant expedition against Makkah placed by Muslim tradition around 570 CE, without overstating what the stone proves.

Treaty of al-Hudaybiyyah return condition & Qur'an 60:10: Accurately states that the return clause applied to men and that believing women were not returned following Qur'an 60:10 (Sahih al-Bukhari 4180).

Pledge to Abu Bakr & Sahih al-Bukhari 4240: Accurately reflects that consensus was not instantaneous—citing Sahih al-Bukhari 4240 for Ali's pledge some months later—while clearly stating the mainstream Sunni position that Abu Bakr was the rightful first caliph.

Ghadir Khumm attribution: Properly scopes the appointment reading to Twelver Shi'i Muslims while fairly summarizing the broader Shi'i position that Ali had a special claim to leadership.

Course status: Not approved. (Human scholarly and teacher review remains pending, as noted in G-M06.)
