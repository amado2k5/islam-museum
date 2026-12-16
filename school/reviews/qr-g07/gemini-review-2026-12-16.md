# Gemini's review of Qur'an 7 (qr-g07), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the 367-page PDF in two parts, one per message (pages 1-184 and 185-367). It said it had read all
  184 pages of the first part and all 183 of the second.

Below are its two answers as given (copied with the chat's copy button). Arabic script and honorific signs, if
any, are replaced by a marker.

---

## First answer (part 1)

**Pages read in full:** 184 of 184 (part 1: `qr-g07-part1.pdf`, pages 1–184 of 367; part 2 pending).

**Approval status:** Not approved. This review does not approve the course or confirm religious accuracy on anyone's behalf.

**Cut-off/missing content note:** Several PDF pages render slight right-edge or top-line cropping on the page-image screenshots (for example, pages 10, 12, 18, 19, 38, 39, 46, 48, 57, 64, 70, 84, 90, 99, 100), and the extracted text layer for Arabic verses has OCR/Unicode ordering artifacts (e.g., on pages 102–184). In accordance with the instructions, Arabic text is judged from the visual page layout and standard Tanzil Uthmani Hafs-from-Asim orthography, not the garbled text layer.

### Counts by severity (Part 1, confirmed findings)

| Severity | Count |
| --- | --- |
| Critical | 0 |
| High | 0 |
| Medium | 3 |
| Low | 4 |
| **Total confirmed** | **7** |

*(Doubts / items needing human scholar or reciter verification: 2)*

---

### Confirmed findings

#### Medium

**QR7-P1-001**

* **Severity:** Medium
* **Location:** `qr-g07.u1.12` (Unit 1, Lesson 2: *The nun with no vowel*, Step 2, page 16) and `qr-g07.u1.13` / `qr-g07.u1.14` (also referenced in `qr-g07.u1 check A` Q5, `qr-g07.u1 check B` Q1, `qr-g07.u1 summary`)
* **What is wrong:** The course states: *"In this printed text a nun sakinah carries a small round sukun before six letters made in the throat. Before other letters it is usually bare."* In Tanzil's Uthmani script (Hafs from Asim, following the Mushaf al-Madinah convention), the sukun on a nun sakinah is an open-headed *kha* (`[Arabic]` / `[Arabic]` / `[Arabic]`—specifically a small hooked *ra's al-kha*), not a "small round mark" (the small round circle `[Arabic]` in Uthmani script denotes an unpronounced/dropped letter such as alif ziyadah).
* **Evidence:** Uthmani Mushaf orthographic standard (Tanzil Project `uthmani` text). Calling the sukun a "small round mark" risks confusing learners with the *sifr mustadir* (small round circle) used for silent letters in the same Mushaf.
* **Proposed fix:** Replace "small round mark / round sukun" with "small sukun mark (shaped like a tiny open hook/head of a *kha* in Uthmani print, or a small circle in some other printings)" and note that printings vary.

**QR7-P1-002**

* **Severity:** Medium
* **Location:** `qr-g07.u2.17` (Unit 2, Lesson 7: *The nun is still there*, Step 2, page 67)
* **What is wrong:** In the *Read the rule* section, the course states: *"In iqlab, before ba, it turns into a mim sound."* This omits that the mim sound is also *hidden* (*ikhfa shafawi*-like) with a *nasal sound* (*ghunnah*), which the course itself includes in `qr-g07.u3.l11` (page 110) and `qr-g07.u3 summary` (page 135).
* **Evidence:** *Tuhfat al-Atfal* (al-Jamzuri), on *iqlab*: turning nun sakinah/tanwin before *ba* into a *mim* with *ghunnah* and *ikhfa*.
* **Proposed fix:** Revise to: *"In iqlab, before ba, it turns into a hidden mim sound with a nasal sound (ghunnah)."*

**QR7-P1-003**

* **Severity:** Medium
* **Location:** `qr-g07.u2.18` (Unit 2, Lesson 8: *Hunting ikhfa in four verses*, Without a screen, page 78)
* **What is wrong:** The *Without a screen* prompt instructs: *"fill in one row for each ikhfa case in verses 15 to 18. There are seven."* However, counting strictly across verses 67:15–18 in Tanzil Uthmani Hafs-from-Asim:
1. 67:15, words 6–7: [Arabic] (tanwin before *fa*) — ikhfa
2. 67:16, word 1: [Arabic] (nun sakinah before *ta*) — ikhfa
3. 67:16, words 2–3: [Arabic] (nun sakinah before *fa*) — ikhfa
4. 67:17, word 2: [Arabic] (nun sakinah before *ta*) — ikhfa
5. 67:17, words 3–4: [Arabic] (nun sakinah before *fa*) — ikhfa
6. 67:17, words 9–10: [Arabic] (tanwin before *fa*) — ikhfa
7. 67:18, words 4–5: [Arabic] (nun sakinah before *qaf*) — ikhfa
That **is** seven cases—so the count is right—**but** Lesson 8's *Step 2* text only marks and lists 6 of them explicitly in the prose/visual callouts (it omits the summary table showing all 7 together), and a Grade 7 learner working *"Without a screen"* from a list in the lesson would benefit from an explicit reference or self-check count noting that 67:15 has 1, 67:16 has 2, 67:17 has 3, and 67:18 has 1.


* **Evidence:** Internal count of 67:15–18 in `qr-g07.u2.18` (pages 74–75).
* **Proposed fix:** Add the per-verse breakdown `(1 in v.15, 2 in v.16, 3 in v.17, 1 in v.18)` or a compact summary row so learners can verify their 7 tags without ambiguity.

---

#### Low

**QR7-P1-004**

* **Severity:** Low
* **Location:** `qr-g07.u1.12` (Unit 1, Lesson 2: *The nun with no vowel*, page 16)
* **What is wrong:** The table of the letter to find shows `[Arabic]` (nun *with* a fatha) while the caption says *"the letter nun, shown with a short a"*. In a lesson teaching *nun sakinah* (a nun with **no** vowel), displaying `[Arabic]` with a fatha as the focal "letter to find" can momentarily mislead a 12-year-old.
* **Evidence:** Visual table on page 16.
* **Proposed fix:** Show the bare letter `[Arabic]` (or show `[Arabic]` alongside `[Arabic]` with a note explaining that the bare form is what lacks a vowel).

**QR7-P1-005**

* **Severity:** Low
* **Location:** `qr-g07.u1.14` (Unit 1, Lesson 4: *The four-part tag*, page 31)
* **What is wrong:** In the *A worked example* block, *"The alif at the end of word 6 is not the next letter."* The Arabic letter *fa* is missing/dropped before `(fa)` in the extracted display on page 31, and in `Words 11 and 12` the letter *ra* is rendered as `$\zeta(ra)$` (a stray Greek zeta/LaTeX math artifact instead of `[Arabic]`).
* **Evidence:** Page 31 (`Words 11 and 12 give a second tag: nun sakinah, next letter $\zeta(ra)$`) and page 34 (`$j(ra)$`).
* **Proposed fix:** Replace the stray LaTeX/corrupted glyphs with clean Arabic `[Arabic]` (`ra`) and `[Arabic]` (`fa`) and verify UTF-8 rendering in the build pipeline.

**QR7-P1-006**

* **Severity:** Low
* **Location:** `qr-g07.u2.17` (Unit 2, Lesson 7: *The nun is still there*, Step 2, page 67)
* **What is wrong:** In the table *"The fifteen letters of ikhfa"*, several Arabic cells show missing or corrupted glyphs (e.g., `心` rendered in place of `[Arabic]` in the extracted layer, and missing *ta*/*tha* glyphs).
* **Evidence:** Page 67 table.
* **Proposed fix:** Regenerate the Arabic letter cells from clean Unicode source in the YAML/build template so every letter displays crisply in both web and PDF print packs.

**QR7-P1-007**

* **Severity:** Low
* **Location:** `qr-g07.u1.11` through `qr-g07.u5.l17` (Contents pages 1–2, repeated across PDF)
* **What is wrong:** The Table of Contents on pages 1–2 has scrambled item numbering (`0.`, `1.`, `10.`, `11.`, `12.`, `13.`, `14.`, `15.`, `16.`, `17.`, `18.`, `19.`, `50.`, `51.`, `2.`, `13.`, `54.`, `15.`, `56.`, `'0.`, `'1.`, etc.).
* **Evidence:** Pages 1–2 of `qr-g07-part1.pdf`.
* **Proposed fix:** Fix the PDF table-of-contents generator numbering before human review or publication.

---

### Doubts (require human reciter/scholar review)

1. **`qr-g07.u3.l11` (Unit 3, Lesson 11: *The turn before ba*, page 111) & `qr-g07.u3 check A`:** The course uses the phrase *"the n turns into a mim sound, hidden, with a nasal sound"* for *iqlab*. Qualified tajwid teachers differ slightly in how they describe lip posture during *iqlab* (light touching vs. slight parting of the lips, *furjah*). Because this course has no audio and is an AI draft, a qualified reciter should review the wording of *iqlab* and *ikhfa* definitions before publication.
2. **`qr-g07.u4.l16` (Unit 4, Lesson 16: *A merging hunt*, page 159):** The lesson states *"Verses 16 to 23 hold nine merging cases in this course's table. Only one has no nasal sound."* In part 1 we see 7 of them named explicitly across pages 159–163 (67:16 w.5–6 *ya*; 67:17 w.6–7 *ya*; 67:19 w.6–7 *waw*; 67:20 w.5–6 *lam* [no ghunnah]; 67:21 w.11–12 *waw*; 67:22 w.1–2 *ya*; 67:22 w.7–8 *ya*; 67:22 w.11–12 *mim*; 67:23 w.10–11 *mim* — actually 9!). All 9 are confirmed in the Tanzil text, though the course only lists 5 in Step 3 and 2 in Step 2; a quick complete list of all 9 in Step 2 would help learners verify their hunt.

Ready for part 2 (`qr-g07-part2.pdf`, pages 185–367 of 367).

---

## Second answer (part 2)

### Part 2 Counts Table (`qr-g07-part2.pdf`, pages 185–367)

| Severity | Count | Finding IDs |
| --- | --- | --- |
| **Critical** | 0 | — |
| **High** | 1 | R-101 |
| **Medium** | 2 | R-102, R-103 |
| **Low** | 3 | R-104, R-105, R-106 |
| **Total** | **6** | **R-101 – R-106** |

*(Numbering continues as R-101 for Part 2; Part 1 is not attached in this session, so re-index sequentially if combining both reports.)*

---

### Findings

**R-101 — High** | Lesson 19, Step 2 (`The six throat letters` table, PDF p. 193)

* **Issue:** The Arabic letter column for the six throat letters (*izhar*) is visibly corrupted in the rendered table: `hamza` is blank, `ayn` displays `[Arabic]` instead of `[Arabic]`, and `ghayn` displays Japanese kana (`つつ`) instead of `[Arabic]`. In addition, both the soft and strong *ha* are transliterated identically as `ha` (whereas the vocabulary table on p. 367 distinguishes `ha` and `ḥa`).
* **Fix:** Restore the correct Uthmani/Arabic letter glyphs (`[Arabic]`, `[Arabic]`, `[Arabic]`, `[Arabic]`, `[Arabic]`, `[Arabic]`) in the table source and match the `ḥa` transliteration used in `vocabulary.yaml`.

**R-102 — Medium** | Lesson 28, Step 2 (PDF pp. 279–280) & Unit 7 Check B, Q1 (PDF p. 293)

* **Issue:** The text notes that word 10 of Qur’an 67:30 (`[Arabic]`) carries a small `mim` indicating *iqlab* before `ba` if the reader carries straight on, but never states **what** begins with `ba`. A learner who looks ahead to Surah 68:1 (`[Arabic]`) will see a `nun`, not a `ba`, unless the lesson explicitly explains that carrying on from 67:30 reads into the *basmalah* (`[Arabic]`).
* **Fix:** Add one brief sentence clarifying that the small `mim` marks *iqlab* into the `ba` of the *basmalah* when continuing into Surah 68 without stopping.

**R-103 — Medium** | Multiple verses across Lessons 19–32 & Unit Checks (e.g., PDF pp. 194, 261, 273, 279, 284, 286–342)

* **Issue:** Numerous inline Qur’an Arabic strings show severe PDF/font-rendering artifacts in the text layer (e.g., `[Arabic]` / `[Arabic]` / `[Arabic]` in 67:28 and 67:30, `[Arabic]` in 67:23 on pp. 208 and 214, and displaced diacritics/characters across pp. 286–342). Because the Tanzil source page (p. 357) states the underlying records were verified character-by-character, this should be checked visually in the final web/PDF export before publication.
* **Fix:** Re-render affected pages with embedded Amiri Quran font shaping verified visually so no glyph substitution or missing-mark artifact reaches learners.

**R-104 — Low** | Lesson 24, Step 2 (`Letters you will meet` table, PDF p. 238)

* **Issue:** The `sin` row is split across two table rows: the `sin` label row has a blank Arabic cell, while `[Arabic]` sits alone in an extra unlabelled row directly beneath it.
* **Fix:** Merge `[Arabic]` back into the `sin` row in the HTML/PDF table template.

**R-105 — Low** | Lesson 31, Step 4 (`Try another example`, PDF p. 321)

* **Issue:** The multiple-choice question on Qur’an 67:22 (“Now verse 22, shown below. Which tag is right?”) displays the verse *after* the answer choices rather than before them, forcing learners to scroll or look down and back up.
* **Fix:** Place the Qur’an 67:22 block above the prompt so the layout matches the other questions in the lesson.

**R-106 — Low** | Lesson 20, Step 2 (PDF p. 199) & Sources appendix (PDF pp. 356–366)

* **Issue:** Inline word-number markers (`21`, `12`, `13`, `14`, `15`) print directly into the Arabic text stream in the PDF layout on Lesson 20. Separately, the appended site-wide `/en/sources/` section includes source entries for other courses (Islamic Studies 6–11, Hadith 6–7, Islamic History 6–7) that are not used in `qr-g07`.
* **Fix:** Ensure word-number badges render cleanly above/below the Arabic line without colliding with the text in print view; optionally filter the standalone PDF appendix to `qr-g07`-only sources.

---

### Pages Read in Full

* **Part 1 (`qr-g07-part1.pdf`, pages 1–184):** 0 of 184 pages (not attached in this turn).
* **Part 2 (`qr-g07-part2.pdf`, pages 185–367):** **183 of 183 pages** read in full.

---

## Answer to the summary of changes (same chat)

It said there are no new findings of medium severity or worse.
