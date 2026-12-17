# Gemini's review of Qur'an 12 (qr-g12), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course, after the first fixes, as one PDF of 357 pages (never committed), in three files;
  it first read pages 1 to 302, then pages 303 to 357 were sent, and it said it had read all 357.

Below are its answers as read from the page of the chat. Arabic script and honorific signs, if any, are replaced by
a marker.

---

Gemini said

qr-g12

Recommendation: Do not approve. The course has confirmed internal inconsistencies, minor drafting/transliteration defects, an unread tail of Part C, and commentary attributions that could not be independently verified against the named source works.

Counts by severity
Severity Confirmed Doubts
Critical 0 0
High 0 0
Medium 2 1
Low 3 1
Total 5 2
File-by-file reading status
File Total pages Read in full? Unread part
qr-g12-part-a.pdf 119 Yes None (pages 1–119 read)
qr-g12-part-b.pdf 119 Yes None (pages 120–238 read)
qr-g12-part-c.pdf 119 No Pages 303–357 (from Unit 8, Lesson 30, Step 3 onwards, including Lessons 31–32, Unit 8 investigation and checks, quick refreshers, final exhibition and rubric, podcast script, and sources list) were not present in the extracted text and were not read.
Confirmed problems
G-01 — Medium — Internal consistency: Al-Sa'di's death year (1956 vs. 1957)

Location:

Unit 2 overview (qr-g12.u2), diagram [cite: 50]

Unit 2, Lesson 5 (qr-g12.u2.15), diagram [cite: 53]

Unit 2, Lesson 6 (qr-g12.u2.16), prose and diagram [cite: 58, 60]

Unit 2, Lesson 7 (qr-g12.u2.17), diagram [cite: 66]

Unit 2 check, form B (qr-g12.u2 check B), Question 1 hint [cite: 85]

Unit 3, Lessons 9–12 & Unit 4, Lessons 13–15 reference notes [cite: 95, 101, 107, 113, 133, 138, 144]

What is wrong: The course gives two different death years for al-Sa'di—even on the same lesson page:

Diagrams say "al-Sa'di d. 1956" ("Modern: al-Sa'di (1956)").

Lesson prose, references, and check form B say "Al-Sa'di, who died in 1957", "Think of the authors who died in 1957 and 1976", and "Al-Sa'di (died 1957)".

Evidence: Direct contradiction within the same course and inside Lesson 6 ([cite: 58] vs. [cite: 60]).

Proposed fix: Standardise al-Sa'di's death year across all diagrams, prose, references, and check hints (giving the AH/CE conversion accurately once checked by a scholar).

G-02 — Medium — Internal consistency: Final exhibition duration and title

Location: Course page (qr-g12) [cite: 4, 6] and For parents and teachers (qr-g12 adults' guide) [cite: 7]

What is wrong:

The course overview states "a final exhibition of about five hours, over several sittings, come to about 21 hours" and the adults' guide states "a cited reading pathway of about five hours: about 21 hours in all" [cite: 4, 7].

The "More for this course" link on the course page instead lists "Final exhibition: three things I can explain 90 min" [cite: 6].

Evidence: 90 minutes (1.5 hours) contradicts 5 hours and does not add up to 21 hours. The title "three things I can explain" also differs from the course's reading pathway exhibition.

Proposed fix: Update the link label and duration in course.yaml to match the final exhibition's actual title and estimated time (or adjust the total hours accordingly).

G-03 — Low — Presentation: Corrupted numbering in Table of Contents

Location: Contents page [cite: 2, 3]

What is wrong: Leading digits are dropped or corrupted on multiple entries (e.g., "0. Unit 1 check, form B", "1. Unit 1 summary", "10. Unit 5, Lesson 17", "'0. Unit 8, Lesson 32", "'5. Quick refreshers", "'8. Sources used in the course").

Evidence: Exact strings in the Table of Contents [cite: 2, 3].

Proposed fix: Regenerate the Table of Contents from clean numbering (1 through 78).

G-04 — Low — Transliteration typo: igra instead of iqra

Location: Unit 5, Lesson 17 (qr-g12.u5.117), Step 2 of 5 [cite: 170]

What is wrong: "Word igra means the Arabic word at the start of 96:1, meaning read or recite."

Evidence: The lesson glossary ([cite: 174]) and Unit 5 summary ([cite: 208]) spell it iqra.

Proposed fix: Change igra to iqra.

G-05 — Low — Minor drafting/metadata consistency: Record IDs and filenames

Location: Grey header lines on Lessons 1–10 and 13–30 vs. Lessons 11–12 [cite: 105, 111]

What is wrong: Most lessons show 1 instead of l (e.g., qr-g12.u1.11 / 101.yaml, qr-g12.u3.110 / 110.yaml), while Lessons 11 and 12 show qr-g12.u3.l11 / l11.yaml and qr-g12.u3.l12 / l12.yaml.

Evidence: Direct comparison of grey header lines.

Proposed fix: Confirm in the source YAML/build script whether this is a font/OCR artifact or an actual filename inconsistency, and standardise.

Doubts (could not be verified in this review)
G-06 — Medium (Doubt) — Unverified commentary and hadith attributions

Location: All commentary and hadith citations across Units 1–8 (pages 9–302).

What could not be checked: The course asserts that reports of al-Tabari, al-Qurtubi, Ibn Kathir, al-Sa'di, and Ma'arif al-Qur'an were read online on quran.com on 16 December 2026 and restated without quoting, and cites hadith reports (Sahih al-Bukhari 3, 2587, 2620, 4698; Sahih Muslim 2589; Jami' al-Tirmidhi 2319). Because web search and primary texts were not consulted in this review, every statement about what a named commentator says at a specific verse (and the exact wording/grading of each cited report) remains unverified here and must be checked directly against the primary works by a qualified scholar.

G-07 — Low (Doubt) — Unread tail of qr-g12-part-c.pdf

Location: qr-g12-part-c.pdf, pages 303–357.

What could not be checked: Because the extracted text stops at Unit 8, Lesson 30, Step 3 ([cite: 302]), the final exhibition, rubric, podcast script, refreshers, and sources page were not reviewed for tone, safety, safeguarding, or the school's rule against naming or alluding to terrorist organisations.

--- (pages 303-357 sent separately) ---

Gemini said

qr-g12

I have now read all 357 pages of the course in full: pages 1–302 in the previous turn (qr-g12-part-a.pdf, qr-g12-part-b.pdf, and pages 239–302 of qr-g12-part-c.pdf) and pages 303–357 in this attached file (qr-g12-pages-303-357.pdf, sources 358–412)
.

Recommendation: Do not approve. Continuing from G-07, pages 303–357 confirm the duration contradiction already flagged in G-02, reveal a minor duplicate/corrupted wording item in the Sources page, and confirm that no terrorist organisations are named or alluded to in the final exhibition, podcast script, or unit checks.

Updated counts by severity (whole course, pages 1–357)
Severity Confirmed Doubts
Critical 0 0
High 0 0
Medium 2 1
Low 4 0
Total 6 1

(G-07 from the previous turn is now resolved as read in full.)

New findings from pages 303–357
G-08 — Low — Duplicate/inconsistent drafting metadata on the Final exhibition page

Location: Final exhibition and self-review rubric (qr-g12 exhibition), header and intro [cite: 392]

What is wrong: Directly under the title "A cited reading pathway", the page displays "90 min" as the duration badge, while the second paragraph immediately underneath says "Plan for about five hours over several sittings." [cite: 392]. (The six timed steps add up to 40 min + 2 hr + 20 min + 1.5 hr + 20 min + 30 min = 5 hr 0 min.)

Evidence: Exact header badge ("90 min") vs. step breakdown summing to 5 hours [cite: 392]. This confirms the root cause of G-02 from the previous turn.

Proposed fix: Change the header duration badge in exhibition.yaml from 90 min to 5 hours (or 5 hr).

G-09 — Low — Minor drafting/metadata consistency: 131/132 vs. l31/l32

Location: Unit 8, Lesson 31 (qr-g12.u8.131 / 131.yaml) and Lesson 32 (qr-g12.u8.132 / 132.yaml) [cite: 361, 367]

What is wrong: As noted in G-05, the record IDs and YAML filenames use the digit 1 instead of the letter l (131.yaml, 132.yaml) [cite: 361, 367].

Proposed fix: Standardise alongside G-05 when checking the build templates.

G-10 — Low — Verification note: Safeguarding and excluded-topics check (pages 303–357)

Location: Unit 8 Lessons 30–32, Investigation, Checks A & B, Quick refreshers, Final exhibition, Podcast script, and Sources page [cite: 358, 392, 395, 399]

Status: No issues found. Safeguarding boundaries are handled clearly and consistently throughout (e.g., reporting harm is explicitly separated from backbiting and from kind-speech instructions, with clear guidance to tell a trusted adult and contact emergency services in immediate danger) [cite: 376, 377, 392, 396]. No terrorist organisations are named or alluded to anywhere in pages 303–357.

Full-course reading confirmation

Yes — I have now read all 357 pages of qr-g12 (qr-g12-part-a.pdf: pages 1–119; qr-g12-part-b.pdf: pages 120–238; qr-g12-part-c.pdf: pages 239–302; and qr-g12-pages-303-357.pdf: pages 303–357)
. The only remaining doubt is G-06 (primary-source scholarly verification of the commentary and hadith restatements, which requires a qualified scholar checking the named editions directly).
