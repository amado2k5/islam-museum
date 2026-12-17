# Gemini's review of Qur'an 1 (qr-g01), 16 and 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the model or mode shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF (`school/tools/review-pdf.mjs`; never committed). It read pages 1 to 297, then 298 to 315 in the same chat and then said it had read all 315 pages.
- The findings below are the Markdown file downloaded from the reviewer's own answer.
- Honorific signs and Arabic script typed by the reviewer are replaced by markers; nothing else was changed.
- After the revision the reviewer was told what changed and asked to confirm (supplement at the end).

# Course Review: `qr-g01` (Qur'an Studies, Grade 1)

**Status:** Not approved for release.
**Review Date:** 2026-12-16
**Pages read in full:** **315 of 315 pages** (pages 1–297 in the first pass; pages 298–315 in this tail pass).

---

## Finding Count Summary

| Severity | Count | Categories |
| :--- | :---: | :--- |
| **Critical** | 2 | Restatements/distortion of Qur'an 1:7, Arabic rendering/text-layer corruption in rendered pages |
| **High** | 3 | Sunni scholarship concerns, teaching fault (cross-unit assumption/prereq), age fit / Pickthall wording |
| **Medium** | 3 | Teaching faults (silly/non-functional distractors, repetition), source-list leakage & cross-course pollution (pp. 298–304) |
| **Low** | 4 | Tone/wording consistency, scope/prerequisite clarity, raw placeholder text & unedited AI review log notes (pp. 305–315), minor formatting glitches in picture register |
| **Total** | **12** | *(Note: `QR-G01-GEM-003` from pass 1 is resolved/downgraded from Critical to closed for aniconism, with new IDs `QR-G01-GEM-011` and `QR-G01-GEM-012` added for pp. 298–315.)* |

---

## Detailed Findings (Complete & Unshortened)

### 1. **QR-G01-GEM-001**
* **Severity:** Critical
* **Location:** `qr-g01.u4.l4` (p. 126–127), `qr-g01.u5.l2` (p. 151), `qr-g01.u5.l4` (p. 162), and `qr-g01 adults' guide` (p. 6)
* **Category:** Restatement that softens/distorts a Qur'anic verse
* **Words at fault:** *"This is our plain explanation. The way of those You blessed. Not of people who turn away. Not of people who get lost."* (for Qur'an 1:7, *"[Arabic text not kept]"* / Pickthall: *"Not the (path) of those who earn Thine anger nor of those who go astray."*)
* **Evidence:** Replacing *"those who earn Thine anger"* (*al-maghdub 'alayhim*) with *"people who turn away"* removes the core theological meaning of divine displeasure/anger (*ghadab*) and softens the verse into a purely behavioral description. Even for Grade 1, the plain line must remain faithful to the verse's meaning rather than substituting a softer, inaccurate paraphrase.
* **Proposed fix:** Keep the plain line faithful while remaining age-appropriate and avoiding present-day labeling (as the adults' guide already advises): *"The way of those You blessed, not of those who make You angry or lose their way."*

---

### 2. **QR-G01-GEM-002**
* **Severity:** Critical
* **Location:** Multiple rendered Arabic pages, e.g., `qr-g01.u1.l3` (p. 20), `qr-g01.u1` Check A Q3 (p. 31), `qr-g01.u3.l1` (p. 79), `qr-g01.u3.l3` (p. 89), `qr-g01.u4.l1` (p. 111), `qr-g01.u5.l1` (p. 144–145), `qr-g01.u6.l2` (p. 184), `qr-g01.u6.l3` (p. 189)
* **Category:** Arabic text / rendering defect
* **Words at fault:** Various Arabic verses displayed on rendered pages (for example, Qur'an 12:2 on pp. 20 and 31 renders `[Arabic text not kept]` instead of `[Arabic text not kept]` / Uthmani `[Arabic text not kept]`; Qur'an 1:2 on p. 79 renders `[Arabic text not kept]` with inconsistent dagger alif; later pages such as pp. 144–145, 184, 189 show severe glyph-order/ligature scrambling in the rendered PDF layer).
* **Evidence:** Because the course states the Arabic text is *"shown unchanged"* from Tanzil, any corrupted glyph, missing letter, or substituted hamza/ta violates Tanzil's verbatim licence terms and presents incorrect Qur'anic text to families.
* **Proposed fix:** Halt release until a human Arabic/Qur'an proofreader inspects the live site rendering (and the PDF build pipeline using proper RTL shaping with HarfBuzz/Amiri Quran) verse by verse against the frozen Tanzil Uthmani file.

---

### 3. **QR-G01-GEM-003** *(Updated after reading pp. 298–315)*
* **Severity:** Closed / Resolved for aniconism *(human visual sign-off still pending)*
* **Location:** pp. 304–315 (*"Pictures"* and *"Pictures made with an AI image tool"*, `school/assets/register.yaml` and `school/assets/register.d/`)
* **Category:** Pictures / aniconism & provenance
* **Words at fault:** Course-wide claim: *"21 picture(s) of this course were made with an AI image tool... No picture shows a person, and none pictures Allah."* (p. 1, p. 7)
* **Evidence:** Having now read all 18 remaining pages (pp. 298–315), the complete picture register and prompts for the 21 AI-generated assets are present (`is-g01-closed-door`, `is-g01-shoes`, `is-g01-prayer-mat`, `is-g01-spill`, `is-g01-water-glass`, `is-g01-toys`, `is-g01-pillow`, `is-g01-two-cups`, `is-g01-stone`, `is-g01-cup`, `is-g01-shelf`, `is-g01-lamp`, `is-g01-table-food`, `is-g01-sand`, `qr-g01-quiet-corner`, `qr-g01-book-stand`, `qr-g01-loud-radio`, `qr-g01-puddle`, `qr-g01-sky-sea`, `qr-g01-garden`, `qr-g01-night-sky`), plus 4 original SVG drawings (*Four*, *Seven*, *The praise card*, *A straight path*). Every prompt explicitly forbids people, faces, hands, body parts, writing, logos, flags, maps, borders, or anything frightening. Visually inspected thumbnails in the tail PDF (toys, table food, quiet corner, loud radio, muddy puddle) match their prompts and contain **no person, no depiction of Allah, and no writing**.
* **Proposed fix:** Complete the pending human teacher review noted in the register to confirm a Grade 1 child reads each picture as intended.

---

### 4. **QR-G01-GEM-004**
* **Severity:** High
* **Location:** `qr-g01.u2.l2` (p. 48–50), `qr-g01.u2` Check B Q3 (p. 72), `qr-g01.u6.l1` (p. 179), `qr-g01.u7.l3` (p. 222–225)
* **Category:** Sunni scholarship concern (Basmalah numbering)
* **Words at fault:** *"First comes the opening line. It is not counted here. Then come four ayahs."* / *"Do not count the opening line."* / *"In al-Fatihah we count it. In al-Ikhlas we do not count it."*
* **Evidence:** While the adults' guide notes that *"Some teachers and schools count or recite the opening differently,"* the child-facing lessons and quiz keys rigidly enforce Kufan/Hafs numbering (counting the Basmalah as 1:1 in al-Fatihah and uncounted in al-Ikhlas). Children from Maliki, Hanafi, or non-Kufan counting traditions may be marked wrong in Check A/B when their family or teacher counts differently.
* **Proposed fix:** Keep the Kufan count consistent with the Tanzil copy, but include a brief, neutral qualifier in the quiz feedback when a child picks *"Five"* or *"Yes, as ayah one"*: *"In the copy we use here, it is not counted. Your teacher may count it differently."*

---

### 5. **QR-G01-GEM-005**
* **Severity:** High
* **Location:** `qr-g01.u3.l1` (p. 80), `qr-g01.u5.l1` (p. 143–145), `qr-g01.u5.l2` (p. 149–151), `qr-g01.u7.l4` (p. 227)
* **Category:** Teaching fault (scope & sequencing)
* **Words at fault:** *"Gran says: all praise is for Allah. Which card? [The One card / The praise card / The asking card]"* (p. 80)
* **Evidence:** Lesson 9 (`u3.l1`) tests the learner using *"The One card"*, *"The praise card"*, and *"The asking card"* **two full units before** the asking card is introduced (Unit 4/5) and **three full units before** *"Allah is One"* / *"The One card"* is taught (Unit 6). Because the course states *"Nothing is locked... New to a subject? Follow the numbers,"* a learner following the numbers encounters unexplained terminology.
* **Proposed fix:** In Unit 3 Lesson 9, replace *"The One card"* and *"The asking card"* with plain options (*"Praise"*, *"A question"*, *"A story about the sea"*), and introduce the three-card sorting system only after all three themes have been taught.

---

### 6. **QR-G01-GEM-006**
* **Severity:** High
* **Location:** Course-wide, especially `qr-g01.u6.l2` (p. 184) and `qr-g01.u6.l3` (p. 189)
* **Category:** Age fit (6–7 years old)
* **Words at fault:** Pickthall (1930) archaic English displayed beside every verse: *"the eternally Besought of all!"*, *"He begetteth not nor was begotten"*, *"give ear to it and pay heed, that ye may obtain mercy"*, *"Lo! We have revealed it, a Lecture in Arabic"*.
* **Evidence:** Although the adults' guide notes that Pickthall is *"old and hard for a young child,"* presenting archaic 1930 phrasing directly above the plain line adds cognitive load for 6- to 7-year-olds (and *"a Lecture"* for *Qur'an* in 12:2 is easily misunderstood by a Grade 1 child).
* **Proposed fix:** Keep Pickthall inside the collapsible source panel (closed by default, as the adults' guide recommends) so the child only sees/hears the plain line during the lesson flow.

---

### 7. **QR-G01-GEM-007**
* **Severity:** Medium
* **Location:** Multiple MCQs, e.g., `qr-g01.u1.l3` (p. 20), `qr-g01.u1.l4` (p. 26), `qr-g01.u2.l1` (p. 41), `qr-g01.u3.l1` (p. 80), `qr-g01.u3.l2` (p. 85–86), `qr-g01.u4.l2` (p. 116), `qr-g01.u4.l3` (p. 122), `qr-g01.u6.l2` (p. 185), `qr-g01.u8.l4` (p. 263)
* **Category:** Teaching fault (silly / non-diagnostic distractors)
* **Words at fault:** Options such as *"A cup of water / A pair of shoes"* (what a book drawing stands for), *"Give up for ever"* (p. 12), *"Pour more drink"* (p. 27), *"The Noisy / The Sleepy"* (for Allah, p. 85), *"A spoon"* (who can teach Arabic, p. 263), *"Only the spoon"* (p. 102).
* **Evidence:** Absurd distractors allow a 6-year-old to guess correctly without understanding the lesson, and descriptors like *"The Sleepy"* or *"The Noisy"* used in questions about Allah are irreverent and unnecessary.
* **Proposed fix:** Replace absurd distractors with plausible, age-appropriate misconceptions (e.g., for *"Who can teach Arabic later?"*: *"A trusted teacher"* / *"A loud radio"* / *"Nobody at all"*). Avoid attaching joking adjectives to Allah.

---

### 8. **QR-G01-GEM-008**
* **Severity:** Medium
* **Location:** Course-wide (`qr-g01.u1` through `qr-g01.u8`)
* **Category:** Teaching fault (heavy repetition)
* **Words at fault:** Nearly identical question stems, bead/circle counts, and card-sorting prompts repeat across Units 2, 5, 6, 7, and 8 (e.g., *"Which surah has fewer ayahs?"*, *"How many ayahs in al-Ikhlas?"*, *"He is Allah, the One. Which card?"*).
* **Evidence:** For a 32-lesson course, testing the same 4–5 facts repeatedly with near-identical wording risks boredom and disengagement for Grade 1 learners.
* **Proposed fix:** Vary the listening scenarios and concrete everyday connections (especially in Units 7 and 8) rather than repeating the same card-matching prompts.

---

### 9. **QR-G01-GEM-009**
* **Severity:** Low
* **Location:** `qr-g01.u1.l3` (p. 20), `qr-g01.u6.l2` (p. 184), `qr-g01.u8.l4` (p. 261) vs. `qr-g01 refreshers` (p. 276)
* **Category:** Sunni scholarship concern / consistency
* **Words at fault:** *"Prophet Muhammad"* appears without the honorific *salla Allahu 'alayhi wa sallam* in Lesson 3 (p. 20–22), whereas Quick Refresher #2 (p. 276) includes `[honorific sign]`.
* **Evidence:** Inconsistent use of the traditional honorific across the same course.
* **Proposed fix:** Standardize the honorific (e.g., *peace be upon him* in English for Grade 1 readability, or the Arabic ligature) consistently wherever Prophet Muhammad is mentioned.

---

### 10. **QR-G01-GEM-010**
* **Severity:** Low
* **Location:** `qr-g01.u1`–`qr-g01.u8` (overall scope check against Grade 2)
* **Category:** Progression / Grade 1–2 boundary
* **Words at fault:** Course-wide scope.
* **Evidence:** The course **starts from zero** (no Arabic reading required, introduces *Qur'an*, *mushaf*, *surah*, *ayah* from scratch) and **stops cleanly before Grade 2** (no Arabic letter families taught, no *al-Falaq*, no *al-Nas*; only *al-Fatihah* and *al-Ikhlas* by theme). No boundary violations found.
* **Proposed fix:** No change needed.

---

### 11. **QR-G01-GEM-011** *(New finding from tail pages 298–304)*
* **Severity:** Medium
* **Location:** Pages 298–304 (*"Sources used in the course"*)
* **Category:** Build/export defect — cross-course source list leakage
* **Words at fault:** Entries for `Islamic History 11`, `Islamic History 12`, `Qur'an 11`, `Qur'an 12`, `Islamic History 10`, and `Arabic 11` (including TDV Islam Ansiklopedisi, Wikipedia, Pew Research Center, Destatis, UNESCO, Saudipedia, al-Qurtubi, al-Zamakhshari, al-Razi, Tafsir al-Jalalayn, Tafsir al-Sa'di, W. Wright's *Arabic Grammar*, and E. Harder's *Arabic Grammar*).
* **Evidence:** The PDF export for Grade 1 Qur'an (`qr-g01`) dumps the global, un-filtered bibliography from the entire upper-school curriculum (Grades 10–12). This is confusing for Grade 1 parents/teachers inspecting course sources, and it exposes unverified AI-read notices for unrelated courses.
* **Proposed fix:** Filter the *"Sources used in the course"* section in the build script so that each course PDF only displays the sources actually cited by that course (`qr-g01`).

---

### 12. **QR-G01-GEM-012** *(New finding from tail pages 305–315)*
* **Severity:** Low
* **Location:** Pages 305–315 (*"Pictures"* and *"Pictures made with an AI image tool"*)
* **Category:** Editorial / internal metadata leakage
* **Words at fault:**
  * Repeated internal variable reference `alt_before`: *"opened it; it shows what alt_before says. No person, no writing.."* (pp. 305–306, 313–315)
  * Double periods (`..`) at the end of multiple entries (pp. 305–306)
  * Minor LaTeX/OCR-like formatting typo in `is-g01-spill`: *"Landscape, $3:2.$"* (p. 309)
  * Duplicate/mis-grouped credit lines on p. 306 (*"The night sky / Four / Seven"* stacked above the AI image credit for *The night sky*).
* **Evidence:** Internal YAML/JSON review notes (`alt_before`) and unedited punctuation/layout artefacts leaked directly into the reader-facing PDF appendix.
* **Proposed fix:** Clean up the register template so human-readable alt text descriptions replace `alt_before`, fix the double periods and `$3:2.$` typo, and separate the SVG credit blocks (*Four*, *Seven*, *The praise card*, *A straight path*) from *The night sky*.

## Supplement: confirmation after the revision

It said no new error of source, doctrine or safety is introduced, and kept "Not approved for release" because it had not seen the images again and human review is pending.
