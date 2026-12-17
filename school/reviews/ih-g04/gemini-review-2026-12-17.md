# Gemini's review of Islamic History 4 (ih-g04), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as PDF (`school/tools/review-pdf.mjs`; never committed). The PDF in three parts, then pages 345 to 353 again after it said they were cut off; at the end it said it had read 353 of 353 pages.
- A typed honorific sign or Arabic script would be shown as a marker. What was done about each finding is in `review-log.json`.

I read 345 of the 353 pages across the three attached PDFs (ih-g04-review-part1.pdf, ih-g04-review-part2.pdf, and ih-g04-review-part3.pdf, ending at source page 345). Pages 346–353 (the remainder of the AI picture register) were not included in the provided text.

Verdict: Not approved.

Finding counts

Total findings: 12

Critical: 0

High: 3

Medium: 6

Low: 3

Findings

ID: IH4-001

Severity: High

Record ID: ih-g04.u3.l10 (also ih-g04.u3.l11, ih-g04.u4.l13, ih-g04.u3 check A/B, ih-g04.u4 check A/B)

Quoted words: "In our words: Before he died, Umar named six men to choose the next leader among themselves. They talked and gave up places to one another until one of them, Abd al-Rahman, was asked to choose between the last two. He chose Uthman, and Ali pledged to him too."
   
ih-g04-review-part1.pdf

Evidence: While this restatement accurately avoids the violence of Umar's assassination, the lesson uses the word "died" here and "passed away" elsewhere, which is inconsistent. More importantly, for a 9-to-10-year-old reading alone, the phrase "gave up places to one another" is opaque without a concrete explanation of what it means to withdraw one's candidacy from a group choice.

Fix: Replace "died" with "passed away" for consistency across the course, and add one plain sentence explaining what "gave up places" means (e.g., "Some stepped aside so the group had fewer names to choose from").

ID: IH4-002

Severity: High

Record ID: ih-g04.u5.l17 (also ih-g04.u5.l18, ih-g04.u5.l20, ih-g04.u8.l29–l31, ih-g04.u5 check B, ih-g04.u8 check B)

Quoted words: "In our words: Umar was worried that parts of the Qur'an might be lost, because many who knew it by heart had died."
   
ih-g04-review-part2.pdf
+ 1

Evidence: The course repeatedly exposes 9-to-10-year-olds to the idea that "parts of the Qur'an might be lost" because "many who knew it by heart had died." Although it frames this as Umar's worry and omits the Battle of Yamama, saying "many... had died" without immediately stating that others still remembered it and that Allah protects the Qur'an can cause unnecessary fear or theological confusion for a child of this age.

Fix: Soften the wording to match the rest of the course ("passed away") and add a reassuring sentence right after the report summary clarifying that many people still knew the Qur'an by heart and that gathering it kept every part safe.

ID: IH4-003

Severity: High

Record ID: ih-g04.u1.l3 (also ih-g04.u6.l21, ih-g04.u8.l32)

Quoted words: Visual artifacts / stray characters in the PDF rendering: "[Arabic text not kept]" above the picture in ih-g04.u1.l3
 and ih-g04.u6.l21
, and "2" before the picture in ih-g04.u8.l32
.   
ih-g04-review-part1.pdf
+ 2

Evidence: Stray Arabic characters ("[Arabic text not kept]") appear above the stepping-stones AI illustration in both Lesson 3 and Lesson 21, and a stray digit "2" appears above the path-splitting illustration in Lesson 32. This violates the course's own picture and text rules ("no letters, numbers, writing...").

Fix: Inspect the source layout/templates for l03, l21, and l32 and remove the stray characters before publishing.

ID: IH4-004

Severity: Medium

Record ID: ih-g04.u1.l1 (and ih-g04.u1, ih-g04.u3, ih-g04.u6)

Quoted words: "23/24 AH" / "23 or 24 AH"
   
ih-g04-review-part1.pdf

Evidence: In Lesson 1, Unit 1, and Unit 1 Investigation, Uthman's start year is rendered with math formatting ($23/24$ AH), whereas Unit 3 and Unit 6 write "23 or 24 AH." Also, ih-g04.u6 check A Question 2 renders $AH^{\prime\prime}$
.   
ih-g04-review-part2.pdf

Fix: Standardize to plain text ("23 or 24 AH" and "11 AH") and remove stray LaTeX formatting from prose and question stems.

ID: IH4-005

Severity: Medium

Record ID: ih-g04.u1.l2 (also ih-g04.u1.l4, ih-g04.u1 check A/B, ih-g04.u3.l10, ih-g04.u4.l13)

Quoted words: "This course tells the Sunni account. Other Muslims understand who should have led differently, and older grades explain it."
   
ih-g04-review-part1.pdf

Evidence: While the course consistently notes that other Muslims understand the succession differently, it never once names what that other view is (e.g., that Shi'i Muslims believe Ali should have led directly after Prophet Muhammad), nor does it explain the word "Sunni" in any lesson glossary. A 9-to-10-year-old reading alone will not know what "Sunni" means.

Fix: Add a brief, neutral glossary entry for "Sunni" the first time it appears in Lesson 1 and Lesson 2, and keep the neutral note pointing to older grades for the full discussion.

ID: IH4-006

Severity: Medium

Record ID: ih-g04.u2.l5, ih-g04.u2.l6, ih-g04.u2.l7, ih-g04.u2.l8, ih-g04.u3.l12, ih-g04.u7 check A, ih-g04.u8.l32

Quoted words: Pickthall (1930) translations: "thou wast lenient with them (O Muhammad), for if thou hadst been stern and fierce of heart they would have dispersed from round about thee... Lo! Allah loveth those who put their trust (in Him)."
   
ih-g04-review-part1.pdf

Evidence: The archaic Early Modern English of Pickthall (1930) ("thou wast", "hadst", "thee", "Lo!", "loveth") is difficult for a 9-to-10-year-old reading alone to parse independently.

Fix: Keep the official Pickthall attribution as required by the school's policy, but ensure every archaic word ("lenient", "dispersed", "resolved", "counsel") is plainly glossed right below the verse. (Note: resolved and dispersed are explained in text/questions, though not always in the formal word list.)

ID: IH4-007

Severity: Medium

Record ID: ih-g04.u7.l27

Quoted words: "Much later than its start, a scholar called Ibn Hisham worked in Egypt."
   
ih-g04-review-part3.pdf

Evidence: This sentence drops an unexplained name ("Ibn Hisham") into a Grade 4 lesson about the founding of Fustat with no context, date, or reason for being there. It breaks the flow for a child reading alone.

Fix: Either delete this sentence or briefly explain who Ibn Hisham was and why he is mentioned here.

ID: IH4-008

Severity: Medium

Record ID: ih-g04.u7.l25–ih-g04.u7.l28 (and Unit 7 summary)

Quoted words: "Basra is a town in the south of Iraq. It stands by a river called the Shatt al-Arab."
   
ih-g04-review-part2.pdf

Evidence: The drawn map (Four towns on a drawn map) omits all rivers, coasts, and borders, yet the text immediately compares Kufa (on the Euphrates) and Basra (by the Shatt al-Arab) and asks students to locate Fustat at the head of the Nile delta. A 9-to-10-year-old cannot see the rivers on the map to verify the comparison.

Fix: Add simple river lines (without country borders) to the drawn map or explicitly tell learners that the rivers are not drawn on this map.

ID: IH4-009

Severity: Medium

Record ID: ih-g04.u1.l1–ih-g04.u8.l32 (general assessment design)

Quoted words: Multiple-choice distractors such as: "The paint will become a different colour."
, "The tallest child picks every time."
, "Wait, and pipes will appear"
, "A ship."
, "How old you are."
   
ih-g04-review-part1.pdf
+ 1

Evidence: Several wrong options are silly or obviously absurd, making the questions easy to guess without reading the lesson content. This reduces assessment validity across both lesson checks and quick refreshers.

Fix: Replace silly distractors with plausible misconceptions that a 9-to-10-year-old might genuinely hold.

ID: IH4-010

Severity: Low

Record ID: ih-g04 course page / ih-g04.u1.l1

Quoted words: "Course in English... Draft written with AI help. Not yet reviewed by a teacher or a scholar."
   
ih-g04-review-part1.pdf

Evidence: On the course overview page (ih-g04), Lesson 6 ("2.6 What was Prophet Muhammad told to do? 10 min") wraps awkwardly out of line with Lessons 7 and 8 in the PDF layout.

Fix: Fix the line wrapping on the course overview page.

ID: IH4-011

Severity: Low

Record ID: ih-g04.u3.l9–l12, ih-g04.u4.l13–l16

Quoted words: ih-g04.u3 and ih-g04.u4 lesson IDs in the file-path headers (109.yaml, 110.yaml, l11.yaml, 112.yaml, 114.yaml, 115.yaml, 116.yaml, etc.) and record IDs (ih-g04.u1.11 vs ih-g04.u4.l13).

Evidence: Minor OCR/inconsistency in lesson record IDs and file labels (11 vs l1, 110 vs l10) in the PDF headers.

Fix: Verify the canonical lesson IDs in the YAML source files so downstream links and review tools match cleanly.

ID: IH4-012

Severity: Low

Record ID: ih-g04 picture register (pages 330–345)

Quoted words: "Looked at by: AI (Claude Sonnet 5.5): opened the picture... no person, no writing"

Evidence: All 30 AI-generated illustrations reviewed in the register contain no people, faces, hands, real named places, or writing, which complies with mainstream Muslim family sensitivities. However, the picture register confirms no human teacher or scholar has looked at any of the 30 images yet, and pages 346–353 of the register were not available in this review packet.

Fix: Have a human teacher review all 30 illustrations at phone width and inspect the remaining picture register pages (346–353) before publication.

Summary of Age, Scope, and Safety Checks

Starts from Grade 3 / stops before Grade 5: Starts appropriately from Grade 3 (Madinah, early community, simple event strips, map keys via the four quick refreshers) and stops cleanly before Grade 5 (no battles, fitna, or dynastic Umayyad/Abbasid history).

Violence & fear: Battles (e.g., Yamama), Umar's assassination, and the conflicts of Ali's caliphate are omitted from learner-facing text. The main fear-related risk is the repeated reference to "many who knew it by heart had died" in Unit 5 and Unit 8 (IH4-002).

Rulings on the child's duty: The course states it gives no rulings and keeps to historical facts and general civic/community virtues (listening, calm words, fairness). No inappropriate rulings on a child's religious duty were found.

Where a child would give up: Independent 9-to-10-year-old readers are most likely to stall on the archaic Pickthall (1930) verse wording (IH4-006) and the heavy repetition of identical hadith summaries across Units 3–5 and Unit 8 (reading the same Bukhari 4986/3934 summaries multiple times in a row).

## Pages asked for again in the same chat

I read all 9 pages in ih-g04-review-part4-pages-345-353.pdf (sources 354–362). Combined with the 345 pages read previously, I have now read 353 of the 353 pages of ih-g04 in full.

Verdict: Not approved.

No new Critical or High findings appear in pages 345–353, and no new Medium picture-content violations appear either—all 21 entries (ih-g04-pic-matching-books through is-g04-pic-wall-calendar) record AI visual checks confirming no people, faces, hands, writing, logos, flags, maps, or frightening imagery. However, there is 1 new Medium finding regarding the register metadata and verification scope:

New Finding (Medium or worse)

ID: IH4-013

Severity: Medium

Record ID: ih-g04 picture register (pages 345–353, entries ih-g04-pic-matching-books to is-g04-pic-wall-calendar)

Quoted words: "Made with: ChatGPT image tool, 2026-12-16. Looked at by: Al (Claude Sonnet 5.5): opened the picture; ... no person, no writing"

Evidence: Although the AI review entries on these 9 pages confirm that all 21 remaining images (6 ih-g04-pic-* and 15 reused is-g04-pic-* assets) comply with the no-person, no-writing, and child-safety rules, every single entry notes only an AI visual check ("Looked at by: Al (Claude Sonnet 5.5)") and zero human teacher or scholar reviews. Additionally, the is-g04-pic-* entries explicitly reference Course is-g04 in their prompts, meaning they are cross-course reused assets whose fit inside ih-g04 lessons still needs human confirmation at phone width.

Fix: Have a human teacher or reviewer visually inspect all 21 images in this section of the register (alongside the 30 images flagged in IH4-012) before clearing the course for release.
   
ih-g04-review-part4-pages-345-353.pdf

Updated Finding Count for ih-g04

Total findings: 13

Critical: 0

High: 3 (IH4-001–IH4-003)

Medium: 7 (IH4-004–IH4-009, IH4-013)

Low: 3 (IH4-010–IH4-012)