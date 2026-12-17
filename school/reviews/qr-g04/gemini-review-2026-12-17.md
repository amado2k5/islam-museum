# Gemini's review of Qur'an 4 (qr-g04), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as PDF (`school/tools/review-pdf.mjs`; never committed). The PDF in three parts, then pages 336 to 359; it said it had read 359 of 359.
- A typed honorific sign or Arabic script would be shown as a marker. What was done about each finding is in `review-log.json`.

Review status: NOT APPROVED. This course (qr-g04, edition 2026.12-ai.1) is an unreviewed AI draft and requires human scholarly, tajwid, and pedagogical review—plus the specific fixes below—before it can be used with children.

Findings by severity
Severity	Count
Critical	0
High	4
Medium	4
Low	2
Total	10

Pages read: 335 of 359 pages were extracted and read from the three PDF parts (pages 1–120 of Part 1, 121–240 of Part 2, and 241–335 of Part 3). Remaining unread pages: 336–359 (the remainder of the Sources used in the course register and the Pictures made with an AI image tool index with prompts/dates/reviewers).

G-001 — High

Record ID: qr-g04.u2.16 (Lesson 6: Sukun hunt, PDF p. 56)

Quoted words: [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]

Issue: The Arabic text displayed for Qur'an 105:3 in Lesson 6 is severely garbled/corrupted (compare with the intact Tanzil Uthmani text shown elsewhere, e.g., Lesson 2 p. 17: [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]). A child of 9 or 10 cannot perform a sukun hunt on corrupted Arabic characters.

Proposed fix: Re-pull the exact frozen Tanzil Uthmani text for 105:3 ([Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]) and verify the rendered glyph shaping in the build pipeline.

G-002 — High

Record ID: qr-g04.u3.l12, qr-g04.u3 investigation, qr-g04.u3 check A, qr-g04.u3 check B, qr-g04.u6 investigation, qr-g04.u6 check A, qr-g04.u6 check B, qr-g04.u7.l25 (PDF pp. 105, 110, 114, 118, 222–223, 226, 230, 237–238)

Quoted words:

105:1: [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]

105:2: [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]

106:2: 3 [Arabic text not kept]4 [Arabic text not kept] 2 [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]1[Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]

106:3: 3 [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]4 1 [Arabic text not kept]2[Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]

Issue: Across multiple lessons and unit checks, the Arabic text is broken by reversed/split ligatures, displaced diacritics, and embedded word-count numerals (e.g., [Arabic text not kept] rendered as [Arabic text not kept] [Arabic text not kept], [Arabic text not kept] split across lines). This violates the course's own Tanzil verbatim-copy statement and makes counting sukun/shaddah signs impossible.

Proposed fix: Fix the RTL/Uthmani PDF rendering engine and font fallback (Amiri Quran) so words stay joined and diacritics remain attached to their host letters; never inject ASCII word-count digits directly inside Arabic text runs.

G-003 — High

Record ID: qr-g04.u4.114 (Lesson 14: Where al-Fil doubles a letter, PDF p. 131) & qr-g04.u6.123 (Lesson 23: A table of signs, PDF p. 212)

Quoted words:

105:4 ... [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] (missing [Arabic text not kept])

106:4 ... [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] ([Arabic text not kept] [Arabic text not kept] instead of [Arabic text not kept])

Issue: Missing word ([Arabic text not kept]) in 105:4 in Lesson 14, and a mangled word ([Arabic text not kept] [Arabic text not kept] for [Arabic text not kept]) in 106:4 in Lesson 23. Both alter the Qur'anic text and affect the shaddah/sukun counts taught on those pages.

Proposed fix: Restore the exact frozen Tanzil text for 105:4 ([Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]) and 106:4 ([Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]) and add an automated exact-string assertion against the Tanzil source during PDF/HTML build.

G-004 — High

Record ID: qr-g04.u2.17 (Lesson 7, PDF p. 63) vs. qr-g04.u2.16 (Lesson 6, PDF p. 57) & qr-g04.u4.115 (Lesson 15, PDF p. 138)

Quoted words:

Lesson 5 (PDF p. 51): Mark A, words 1, 3, 6, 7: Each of these words has a sukun.

Lesson 15 (PDF p. 138): Mark A, words 1, 6, 7: These words have a sukun.

Issue: Contradiction on the sukun count for Qur'an 105:1 ([Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]). Word 3 ([Arabic text not kept]) does have a sukun on the [Arabic text not kept] ([Arabic text not kept]). Lesson 5 and the Unit 2 chart (PDF p. 57) correctly count 4 words (1, 3, 6, 7), but Lesson 15 omits word 3 and says only words 1, 6, and 7.

Proposed fix: Update Lesson 15 (qr-g04.u4.115) to list words 1, 3, 6, 7 for sukun in 105:1 so it matches Lesson 5 and the actual Arabic text.

G-005 — Medium

Record ID: qr-g04.u2.17 (Lesson 7, PDF p. 62) & qr-g04.u4.115 (Lesson 15, PDF p. 137)

Quoted words: Mark A, words 1, 2, 3, 5: These words have a sukun. (for 105:2 [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept])

Issue: In Tanzil Uthmani script, word 4 ([Arabic text not kept]) has no sukun, and words 1 ([Arabic text not kept]), 2 ([Arabic text not kept]), 3 ([Arabic text not kept]), and 5 ([Arabic text not kept]) do. However, the Uthmani font renders a sukun as a small open-head ra / jazm shape rather than a closed circle in many Mushafs (and the course uses Amiri Quran). Calling it strictly "a small circle" throughout the course without mentioning that it can look like a tiny open hook or circle in Uthmani Mushafs can confuse a 9- or 10-year-old looking at a printed copy.

Proposed fix: Add one sentence in Lesson 5 and the adults' guide noting that in some printed Qur'ans (especially Uthmani/Madinah Mushafs) the sukun looks like a tiny open crescent/hook rather than a closed circle.

G-006 — Medium

Record ID: qr-g04.u6.121 (Lesson 21, PDF p. 199)

Quoted words: [Arabic text not kept] [Arabic text not kept] 21 and Mark A, word 2: This word has a sukun, a small circle.

Issue: Stray 21 appears at the end of the Arabic verse text for 106:1 (likely a footnote/mark index bleeding into the Arabic line).

Proposed fix: Remove the stray 21 from the Arabic text run for 106:1 in Lesson 21.

G-007 — Medium

Record ID: qr-g04.u2.18 (Lesson 8, PDF p. 68) & qr-g04.u2.16 (Lesson 6, PDF p. 59)

Quoted words: In verse 105:4, which word has a sukun? ... [Correct answer] Word 1 ... Word 2 has no small circle. ... Word 3 has another sign, not a circle.

Issue: In 105:4 ([Arabic text not kept] [Arabic text not kept] [Arabic text not kept] [Arabic text not kept]), word 1 ([Arabic text not kept]) has a sukun on the [Arabic text not kept], and word 3 ([Arabic text not kept]) has a shaddah on the [Arabic text not kept] (and in standard Uthmani orthography no sukun is printed on the [Arabic text not kept] because of idgham). Saying "Word 3 has another sign, not a circle" is accurate for Uthmani idgham, but for a Grade 4 child using a non-Uthmani Mushaf where [Arabic text not kept] has a sukun, it could look inconsistent.

Proposed fix: Specify that the count follows the printed Uthmani text shown on this page (which the course already does in Unit 4), and avoid treating the word-3 idgham omission as a universal rule without a brief note for parents/teachers.

G-008 — Medium

Record ID: qr-g04 (Course page & adults' guide, PDF pp. 3–8)

Quoted words: You can start here. No other course needed.

Issue: The course does not explicitly bridge from Grade 3 (ar-g03/qr-g03: short and long vowels, al-Kawthar, al-Ma'un) beyond a generic 2-minute refresher on "Short vowels," and it never introduces the boundary before Grade 5 (stops and starts, al-Duha, al-Sharh).

Proposed fix: Add a short "Before and after" note on the Course page and Adults' Guide confirming what learners bring from Grade 3 (short/long vowels, surahs al-Kawthar and al-Ma'un) and that stopping/starting rules (waqf/ibtida) and surahs al-Duha and al-Sharh belong to Grade 5.

G-009 — Low

Record ID: qr-g04.u1.11–qr-g04.u8.132 (multiple lessons, e.g., PDF pp. 10, 16, 22, 29, 49, 55, 62, 68)

Quoted words: Picture made with an AI tool. It is not a photograph.

Issue: The AI-generated illustrations (closed book on a stand, five stepping stones, two ribbons, two empty chairs, small ring above a flat stick, magnifying glass, wooden box with blank sheets and reed pen, oil lamp, bookshelves, red notebook, paint box, golden field, bare hills, low table with food, bowls of dates/barley, muddled cards, seven beads, two doors, folded sheet) are clean, depict no people and no writing, and are safe for children. However, the same images are heavily recycled across unrelated lessons (e.g., the empty wooden box/pen appears in Lessons 7, 14, 21, 23, 25, and 29; the two empty chairs in Lessons 4, 8, and 32), adding little instructional value after first use.

Proposed fix: Keep the safe, person-free aesthetic, and either reduce repeated decorative banners or tie each image directly to the lesson's specific task (especially in Lessons 21–29 where the diagrams carry the real teaching load).

G-010 — Low

Record ID: qr-g04 (Contents, PDF pp. 1–2)

Quoted words: 0. Unit 1 check, form B ... '0. Unit 8, Lesson 32: My practice card

Issue: Minor PDF table-of-contents OCR/numbering truncation (0. for 10., '0. for 70., etc.) on the contents pages.

Proposed fix: Fix the list indentation/column width on PDF pages 1–2 so two-digit item numbers display cleanly.

Audit checks passed (no issue found in pages 1–335)

Account of the elephant: Told strictly from the verses of al-Fil (105:1–5) in calm, non-frightening words with no invented battle scenes, dates, names, or pictures of the elephant or birds.

Hadith narrators and numbers: No hadith are cited or quoted anywhere in qr-g04 lessons 1–32, checks, investigations, or podcast script.

Mainstream Sunni framing / no rulings: Stays within mainstream Sunni framing, gives no personal rulings (fatawa), avoids shaming or fear-based motivation, and repeatedly defers recitation sound to a qualified human teacher/reciter.

Lesson length and reading level: Lessons are short (9–11 minutes, 4 steps each), chunked cleanly for a 9- or 10-year-old, with plain English definitions for older Pickthall words (naught, stratagem, heed, taming).

## Pages asked for again in the same chat

Gemini's second answer (after pages 336-359; 359 of 359 read across parts). Totals: 0 critical, 4 high, 5 medium, 3 low (12).

### G-011 — Medium
Record: sources register. The sources page lists sources of other courses, not only this course's. Fix: list only this course's sources.

### G-012 — Low
Record: picture register. Picture and drawing register entries still say a human check is pending; picture id prefixes are mixed (is-g04-pic, qr-g04-pic).

On re-check Gemini said G-001 and G-003 are visible in the rendered page images, and G-002 partly.
