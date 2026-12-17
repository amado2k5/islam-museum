# Gemini's review of Islamic History 12 (ih-g12), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 334 pages (`school/tools/review-pdf.mjs`; never committed), in three
  files; it first read pages 1 to 298, then pages 299 to 334 were sent, and it said it had read all 334.

Below are its answers as read from the page of the chat. Arabic script and honorific signs, if any, are replaced by
a marker.

---

Gemini said

ih-g12

Coverage & Severity Summary
Severity Confirmed Problems Doubts Total
Critical 0 0 0
High 1 0 1
Medium 4 0 4
Low 4 0 4
Total 9 0 9

File-by-file reading status:

ih-g12-part-a.pdf (112 pages): Read in full (pages 1–112 of 112).

ih-g12-part-b.pdf (112 pages): Read in full (pages 113–224 of 224 in cumulative course numbering).

ih-g12-part-c.pdf (110 pages): Partially read. Read pages 225–298 (74 pages) in full. Pages 299–334 (36 pages: the remainder of Unit 8 check A, Unit 8 check B, Unit 8 summary, Quick refreshers, Final exhibition and self-review rubric, Podcast draft script, and Sources used in the course) were not included in the provided text extraction and were not read.

Safeguarding / Terrorist-Organisation Check: No terrorist organisation is named or alluded to in pages 1–298. No armed groups, present-day conflicts, or party-political endorsements appear in the pages read. No task asks the learner for private details.

Verdict: Do not approve the course. Aside from the unread final 36 pages, the course has one high-severity factual/data-truncation defect in the Qur'an text, four medium-severity consistency and source-fidelity defects, and four low-severity precision/formatting defects.

Confirmed Problems
G-01

Severity: High

Location: Unit 4, Lesson 16: One label, many places — Step 2 of 5 Figures and a verse | Record: ih-g12.u4.116 | File: ih-g12-part-b.pdf (page 141)

What is wrong: The Arabic text of Qur'an 49:13 is truncated—the final word [Arabic] is missing from the Arabic block, even though the English translation ("Aware.") is present. Quoted text ends at: [Arabic]

Evidence: In all other appearances of Qur'an 49:13 in the course (e.g., Lesson 3 p. 21, Unit 1 check A p. 37, Unit 2 check B p. 78, Unit 3 check B p. 116, Unit 4 check A p. 150, Unit 5 check A p. 186, Unit 6 check B p. 227, Unit 7 check B p. 264), the verse ends with [Arabic]. The Tanzil Uthmani text of 49:13 requires the final word [Arabic].

Proposed fix: Restore the missing word [Arabic] to the Arabic text of Qur'an 49:13 in l16.yaml so it matches the frozen Tanzil text unchanged.

G-02

Severity: Medium

Location: Unit 6, Lesson 24: The tented terminal — Step 3 of 5 Sort the layers & "Questions to come back to" | Record: ih-g12.u6.124 | File: ih-g12-part-c.pdf (pages 215–216, 218)

What is wrong: Internal contradiction within the same lesson. Step 2 explicitly states the terminal's estimated capacity: "Its page estimates the capacity at any one time as 50,000 arriving pilgrims for up to 18 hours, or 80,000 departing for up to 36 hours." Yet Step 3's feedback for "It could hold every pilgrim of a season at once" says: "No capacity is given." Similarly, "Questions to come back to" asks "Name one thing you cannot know about it from these facts" and gives as the first example: "For example how many it could hold, how many used it or whether it eased crowding."

Evidence: Step 2 (p. 215) directly provides the Aga Khan Development Network's estimated capacity figures (50,000 arriving / 80,000 departing at any one time).

Proposed fix: In Step 3 (p. 216), update the feedback to: "The page estimates 50,000 arriving or 80,000 departing at any one time—far below a full season's total of nearly 2 million in 1980." In "Questions to come back to" (p. 218), remove "how many it could hold" from the model answer.

G-03

Severity: Medium

Location: Unit 4, Lesson 15: The middle age — Step 2 of 5 (p. 136) vs. Unit 4 check, form B — Question 1 of 5 (p. 153) | Records: ih-g12.u4.115 & ih-g12.u4 check B | File: ih-g12-part-b.pdf

What is wrong: Mismatched definition of the 30.6 median age figure. Lesson 15 states: "a median age in 2020 of 24.1 for Muslims and 30.6 for the world's people as a whole." (repeated in Unit 4 summary, p. 157–158). However, Unit 4 check B, Question 1 asks: "What median ages does Pew give for Muslims and for people who are not Muslim?" with the keyed answer "24.1 and 30.6".

Evidence: A median age for "the world's people as a whole" (which includes Muslims) is not the same statistical group as "people who are not Muslim".

Proposed fix: Change the stem of Unit 4 check B, Question 1 to match the lesson: "What median ages does Pew give for Muslims and for the world's people as a whole in 2020?"

G-04

Severity: Medium

Location: Unit 1, Lesson 2 (p. 16), Unit 2, Lesson 8 (p. 65), Unit 3, Lesson 9 (p. 86) vs. Unit 8, Lesson 32 (p. 289) | Records: ih-g12.u1.12, ih-g12.u2.18, ih-g12.u3.19, ih-g12.u8.132 | Files: part-a, part-b, part-c

What is wrong: Inconsistent citation year and rounding for Muslims' share of the world population in 2020. Lessons 2, 8, and 9 state "while Muslims were about 25% of the world's people" citing Pew 2024. Lesson 32 states "about 2.02 billion in 2020, 25.6%" citing Pew 2025. Because the course explicitly teaches learners to preserve exact wording, publisher, and year, presenting "about 25%" and "25.6%" across lessons without flagging the two different Pew reports (2024 vs. 2025) creates unnecessary friction.

Evidence: Direct comparison of page 16 ("about 25%", Pew 2024), page 65 ("about 25%", Pew 2024), page 86 ("about 25%", Pew 2024), and page 289 ("25.6%", Pew 2025).

Proposed fix: Harmonise the course or add a brief parenthetical note in Lesson 32 noting that Pew's 2024 report rounded the 2020 share to "about 25%" while Pew's June 2025 report gave "25.6%".

G-05

Severity: Medium

Location: Unit 1, Lesson 4: The card beside the source (p. 28) & Unit 5, Lesson 19 (p. 172) & Unit 8, Lesson 30 (p. 278) — OCR/Encoding corruption in PDF export of Qur'an 17:36 | Records: ih-g12.u3 check A (p. 112), ih-g12.u6 check A (p. 223) | Files: part-a & part-b

What is wrong: On two pages, the Arabic text of Qur'an 17:36 renders with garbled/reversed/broken glyphs in the PDF text layer:

Page 112 (ih-g12.u3 check A): [Arabic]

Page 223 (ih-g12.u6 check A): identical garbled glyph string.
By contrast, pages 41, 74, 154, 190, 260, 289, and 298 render the Arabic cleanly as [Arabic].

Evidence: Visual/text inspection of pages 112 and 223 shows broken Unicode/bidi shaping in the source YAML or PDF build for those two blocks.

Proposed fix: Replace the Arabic text block for Qur'an 17:36 in u3.yaml (check A) and u6.yaml (check A) with the clean canonical Tanzil string used on the other check forms, and re-verify the PDF rendering.

G-06

Severity: Low

Location: Contents & Lesson URLs/Record IDs — Global | File: ih-g12-part-a.pdf (pages 1–2) & throughout

What is wrong: The Table of Contents on pages 1–2 has corrupted item numbering (e.g., 0. Unit 1 check, form B, 10. Unit 5, Lesson 17, 2. Unit 6, Lesson 23, 37. Unit 7, '0. Unit 8, Lesson 32, '8. Sources used in the course). Also, record IDs use lowercase l rendered as 1 in several headers (e.g., ih-g12.u1.11, ih-g12.u1.12, ih-g12.u1.13, ih-g12.u1.14, 101.yaml).

Evidence: Pages 1–2 (Contents) and grey header bars across parts A, B, and C.

Proposed fix: Fix the PDF build's list-counter CSS/LaTeX or font encoding so the Table of Contents numbers 1–88 cleanly, and verify that record IDs use l (lesson) rather than 1.

G-07

Severity: Low

Location: Unit 4, Lesson 15: The middle age — Step 2 of 5 (p. 136) | Record: ih-g12.u4.115 | File: ih-g12-part-b.pdf

What is wrong: The "Read more: The source" box cites the report title as "Islam was the world's fastest-growing religion from 2010 to 2020", while the hyperlink directly underneath it—and every other lesson in the course—gives the report title as "How the Global Religious Landscape Changed From 2010 to 2020 (June 2025)".

Evidence: Page 136 shows both titles in the same box.

Proposed fix: Clarify whether "Islam was the world's fastest-growing religion from 2010 to 2020" is a section/article heading inside the June 2025 report, or standardize to the full report title.

G-08

Severity: Low

Location: Unit 1, Lesson 1 — Step 2 & Questions (pp. 10, 13, 45) vs. Unit 3, Lesson 11 (pp. 97–101) & Unit 8 (pp. 272–294) | Files: part-a, part-b, part-c

What is wrong: Inconsistent capitalisation of DOMiD vs. DOMID throughout the course. Even within the same paragraph or graphic (e.g., p. 83 timeline: DOMID begun / DOMiD takes present name; p. 93 timeline: DOMiD begun / DOMID takes present name), both spellings alternate.

Evidence: Pages 10, 13, 21, 45, 83, 93, 97, 99, 101, 108, 115, 119, 120, 272, 284, 293–295.

Proposed fix: Standardise on DOMiD (the organisation's official styling) across all prose, SVG labels, and alt text.

G-09

Severity: Low

Location: Unit 5, Lesson 18 (p. 166) & Unit 7, Lesson 28 (p. 253) — Word glossary reuse | Files: part-b & part-c

What is wrong: The term copy is defined differently in two units ("here, one printed book or printed item made from a text" in Unit 5, p. 166; "an image or version made from an original" in Unit 7, p. 253). This is accurate in context, though a learner revising from the combined glossary may see two definitions for the same headword.

Evidence: Page 166 vs. page 253.

Proposed fix: Add a brief cross-reference or qualifier in the Unit 7 glossary entry (e.g., copy (digital)).

Doubts

None. (Pages 299–334 of ih-g12-part-c.pdf remain unread and must be supplied before a full audit can be completed.)

--- (pages 299-334 sent separately) ---

Gemini said

ih-g12

Coverage & Severity Summary (Pages 299–334)
Severity Confirmed Problems (New) Doubts Total (Pages 299–334)
Critical 0 0 0
High 0 0 0
Medium 1 0 1
Low 3 0 3
Total 4 0 4

Cumulative Whole-Course Totals (G-01 through G-13, pages 1–334):

Critical: 0

High: 1 (G-01)

Medium: 5 (G-02, G-03, G-04, G-05, G-10)

Low: 7 (G-06, G-07, G-08, G-09, G-11, G-12, G-13)

Total Confirmed Problems: 13 | Doubts: 0

Safeguarding / Terrorist-Organisation Check (pages 299–334): No terrorist organisation is named or alluded to in pages 299–334. No armed groups, present-day conflicts, or party-political endorsements appear. No task asks the learner for private details.

Verdict: Do not approve the course. It still carries the unresolved High finding (G-01) and five Medium findings (G-02–G-05, G-10).

Confirmed Problems (Pages 299–334)
G-10

Severity: Medium

Location: Sources used in the course — Qur'an passages | Record: source registers | File: ih-g12-pages-299-334.pdf (page 354 / course p. 318)

What is wrong: The Sources index omits almost every appearance of both Qur'an verses in the course. It lists:

Qur'an 17:36 (Al-Isra) Moving, learning, remembering: Lesson 32

Qur'an 49:13 (Al-Hujurat) Moving, learning, remembering: Lesson 3, Lesson 16
In reality, Qur'an 17:36 appears across Unit checks (e.g., Unit 1 check A, Unit 3 check A, Unit 6 check A, Unit 8 check A) and Unit 8 summary, and Qur'an 49:13 appears in Unit checks (e.g., Unit 1 check A, Unit 2 check B, Unit 3 check B, Unit 4 check A, Unit 5 check A, Unit 6 check B, Unit 7 check B, Unit 8 check B) as well as the Podcast script (p. 351 / course p. 315).

Evidence: Direct comparison with Unit 8 check B (p. 338) and Podcast script (p. 351), both inside this attachment, plus the earlier unit checks.

Proposed fix: Either update the Sources index to list every lesson, unit check, summary, and podcast appearance, or add a note clarifying that it indexes only primary lesson introductions.


G-11

Severity: Low

Location: Podcast: draft script — 4:00 Learning and print | Record: ih-g12 podcast | File: ih-g12-pages-299-334.pdf (page 352 / course p. 316)

What is wrong: The Go deeper line lists Lesson 17, Lesson 18, and Lesson 20, omitting Lesson 19 (radio broadcasting of the Qur'an), even though Timeline of the development of Saudi radio is listed in the Sources register on page 365.

Evidence: Page 352 (4:00 Learning and print segment) and page 365 (Timeline of the development of Saudi radio).

Proposed fix: No change is strictly required if the podcast intentionally skips radio, but if it is meant to signpost the whole unit, add Lesson 19 or a brief spoken mention.


G-12

Severity: Low

Location: Sources used in the course — Pictures (Migrant shares in 1990 and 2024 vs. Years in this unit and following entries) | Record: source registers | File: ih-g12-pages-299-334.pdf (pages 368–370 / course pp. 332–334)

What is wrong: Inconsistent attribution wording across the SVG picture entries. Most entries say "Drawn as SVG by the authoring agent (Claude Sonnet 5.5), 16 December 2026.", whereas four entries (Years in this unit, Two totals of Muslim migrants, Where the world's Muslims lived, Number and share by region) say "Drawn as SVG by an Al system (Claude Sonnet 5.5), 16 December 2026.".

Evidence: Pages 368–369.

Proposed fix: Standardise the attribution phrase across all 16 picture entries.


G-13

Severity: Low

Location: Unit 8 summary — Questions to come back to & Final exhibition (Strong model label) | Records: ih-g12.u8 summary & ih-g12 exhibition | File: ih-g12-pages-299-334.pdf (pages 342, 348 / course pp. 306, 312)

What is wrong: Continuation of G-08 (DOMiD vs. DOMID). Both pages 342 ("According to DOMID's account, why was it begun?") and 348 ("Second source: DOMID, a migration documentation centre in Germany...") use all-caps DOMID rather than the organisation's styling DOMiD.

Evidence: Pages 342, 348, and 367 (DOMID in Sources register).

Proposed fix: Standardise to DOMiD across these pages along with the rest of the course.


Final Reading Confirmation

Yes — I have now read all 334 pages of ih-g12 (pages 1–298 across parts A, B, and C, and pages 299–334 in ih-g12-pages-299-334.pdf).
