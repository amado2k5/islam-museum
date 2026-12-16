# Gemini's review of Islamic Studies 7 (is-g07), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the 359-page PDF in two parts (pages 1-180 and 181-359). Gemini said part 2 was cut off at page
  304, so pages 300-359 were sent as a third part in the same chat and reviewed there.
- After both answers every page had been sent and reviewed (1-304, then 300-359).

Below are its two answers as given (copied with the chat's copy button). Arabic script and honorific signs, if
any, are replaced by a marker.

---

## First answer (parts 1 and 2)

Here is a strict pre-human review of **Course `is-g07`: Islamic Studies 7: Growing into responsibility** (Edition `2026.12-draft.1`).

Note that **is-g07-part2.pdf was truncated at page 304** (mid-sentence in Unit 8, Lesson 29, Step 4 of 4). Pages 305 to 359—covering the remainder of Lesson 29, Lessons 30–32, Unit 8 investigation and checks, Unit 8 summary, the Quick refreshers, the Final exhibition and rubric, the Podcast draft script, and the Sources list—were not present in the provided input and could not be reviewed.

---

### Summary of Findings by Severity

| Severity | Confirmed Problems | Doubts / Needs Scholar Check |
| --- | --- | --- |
| **Critical** | 0 | 0 |
| **High** | 3 | 1 |
| **Medium** | 5 | 2 |
| **Low** | 4 | 0 |
| **Total** | **12** | **3** |

*(This review does not approve the course and does not certify religious accuracy on anyone's behalf. A qualified Sunni scholar, safeguarding lead, and teacher must review the entire 359-page manuscript before publication.)*

---

## Confirmed Problems

### High Severity

#### `F-01` — High — Internal Consistency / Policy Violation (PDF truncation & unreviewed publication claim)

* **Location:** `is-g07 adults' guide` (p. 7), "Review status and corrections"
* **Quote:** *"This course was drafted by an AI model. It is released only after two other AI systems, ChatGPT and Gemini, have reviewed the whole of it and every problem rated medium or worse has been corrected or answered. No teacher or scholar has reviewed it."*
* **What is wrong:** Saying that AI-only review suffices to "release" a religious studies course for 12–13-year-olds (including topics on moral accountability, puberty/maturity, concessions in worship, and safeguarding) contradicts both sound educational practice and the course's own safety posture ("No safeguarding lead, health educator or scholar has reviewed these lessons"). Additionally, the text names two specific third-party AI systems as the release gate, which should not be presented to parents/teachers as a substitute for human scholarly or safeguarding sign-off.
* **Evidence:** Internal document text (`is-g07 adults' guide`, pp. 6–7).
* **Proposed fix:** Revise to state plainly that the course is a **draft pending review by a qualified Sunni scholar, educator, and safeguarding lead**, and remove any phrasing implying that AI review clears it for public release.

#### `F-02` — High — Teaching & Assessment / Qur'an & Hadith (Arabic text extraction / rendering corruption in Pickthall & Uthmani blocks)

* **Location:** `is-g07.u3.l10` (p. 102), `is-g07.u3.l11` (p. 108), `is-g07.u3 check B` (p. 129), `is-g07.u4.l13` (p. 136), `is-g07.u4.l14` (p. 142), `is-g07.u4.l16` (p. 153), `is-g07.u5.l17` (p. 173), `is-g07.u5.l18` (p. 179), `is-g07.u7 check A` (p. 290), `is-g07.u8.l29` (p. 303).
* **Quote (examples):**
* `is-g07.u3.l10` (p. 102), Qur'an 39:53: `[Arabic]` (scrambled/broken glyph order and missing letters).
* `is-g07.u4.l13` (p. 136), Qur'an 2:185: `[Arabic]` (broken word order and diacritics).
* `is-g07.u5.l18` (p. 179), Qur'an 5:6: `[Arabic]` (corrupted Arabic characters/order).


* **What is wrong:** Across multiple lessons in both parts, the Arabic Uthmani Qur'an text appears visually scrambled/reversed or corrupted in the PDF rendering. While this may be a PDF export/BiDi font-encoding issue rather than the underlying YAML source, learners reading the PDF/print pack receive broken, illegible, or erroneous Qur'anic text.
* **Evidence:** Direct comparison of the affected pages against standard Uthmani script (compare `is-g07.u5.l18` p. 179 with the clean rendering of Qur'an 5:6 in `is-g07.u5 check A` p. 202, and `is-g07.u3.l9` p. 94 with `is-g07.u3.l10` p. 102).
* **Proposed fix:** Fix the PDF/print-pack Arabic BiDi/harakat rendering pipeline so every Qur'an verse is displayed accurately and right-to-left, and verify every rendered verse by eye against the frozen Tanzil Uthmani text before export.

#### `F-03` — High — Internal Consistency / Wrong Record IDs & Filenames (OCR/template typo in URLs/IDs)

* **Location:** Throughout Units 1–8 (`is-g07.u1.l1` through `is-g07.u8.l29`), grey header line.
* **Quote (examples):**
* `is-g07.u1.11` | `File: school/content/courses/is-g07/lessons/101.yaml` (p. 10) vs `is-g07.u1.12` | `l102.yaml` (p. 16) vs `is-g07.u3.l11` | `l11.yaml` (p. 107).
* `is-g07.u2.15` (p. 48) uses numeral `15` instead of `l5` (lesson 5).


* **What is wrong:** Lesson IDs and filenames are inconsistent (`101.yaml`, `l102.yaml`, `103.yaml`, `l11.yaml`, `l12.yaml`, etc.), and record IDs switch between `1` and `l` (`u1.11` vs `u3.l11`). This breaks automated reference tracking and makes errata reporting error-prone.
* **Evidence:** Grey header lines on pp. 10, 16, 22, 28, 48, 56, 64, 70, 92, 100, 107, 113, 134, 140, 145, 151, 171, 177, 184, 190, 211, 218, 224, 229, 251, 259, 267, 275, 301.
* **Proposed fix:** Standardize all lesson IDs and filenames (e.g., `is-g07.u1.l01` / `l01.yaml`) and regenerate the review copy.

---

### Medium Severity

#### `F-04` — Medium — Sunni Scholarship / Attribution Precision (Sunan Abi Dawud 4398 grading)

* **Location:** `is-g07.u2.15` (p. 49), `is-g07.u2.16` (p. 57), `is-g07.u2 investigation` (p. 77), `is-g07.u2 summary` (p. 89).
* **Quote:** *"Al-Albani and others graded this report sound. One scholar graded it weak."*
* **What is wrong:** Attributing the weak grading vaguely to *"One scholar"* without naming who graded it weak (or specifying the difference of opinion among classical and modern hadith critics on the chains of this report) is imprecise. Also, in `is-g07 adults' guide` (p. 6), it promises *"the lesson says how scholars of hadith have graded it,"* yet the phrasing *"One scholar"* reads like an unverified placeholder.
* **Evidence:** Sunan Abi Dawud 4398 (via Aishah/Ali).
* **Proposed fix:** Have a hadith specialist verify the exact grading note and either name the specific scholar(s) who graded it weak/sound or use accurate general wording (e.g., *"graded sound (sahih) by some scholars including al-Albani, while others have questioned its chain"*).

#### `F-05` — Medium — Qur'an & Hadith / Framing (`Qur'an 4:101` and `Qur'an 5:6` English translation archaisms)

* **Location:** `is-g07.u4.l14` (p. 142) and `is-g07.u5.l18` (p. 179), `is-g07.u5 check A` (p. 202).
* **Quote:**
* `is-g07.u4.l14` (p. 142): *"In truth the disbelievers are an open enemy to you."* (Pickthall, 1930)
* `is-g07.u5.l18` (p. 179): *"or one of you cometh from the closet, or ye have had contact with women"* (Pickthall, 1930)


* **What is wrong:** The course uses Pickthall (1930) throughout. While `is-g07.u5.l18` thoughtfully adds *"This lesson uses only the parts about washing, illness, travel, no water and clean earth. A parent or teacher explains the rest of the verse when it is time,"* for ages 12–13 the archaic phrasing *"cometh from the closet"* and *"had contact with women"* may still confuse learners or invite unnecessary curiosity without a brief glossary note, and *"the disbelievers are an open enemy to you"* in `4:101` lacks historical context (wartime revelation) to prevent a 12-year-old from misreading it as describing non-Muslim neighbours today.
* **Evidence:** `is-g07.u4.l14` (p. 142), `is-g07.u5.l18` (p. 179).
* **Proposed fix:** Add a concise one-sentence historical-context note to `4:101` clarifying that it was revealed in a context of active armed conflict/fear of attack, so it connects smoothly with Unit 7 (respect for non-Muslims) and Unit 8.

#### `F-06` — Medium — Teaching & Assessment / Hint Gives Away the Answer

* **Location:** `is-g07.u2.15` (p. 48–49), Step 1 of 5; `is-g07.u3.l12` (p. 113–114), Step 1 of 4; `is-g07.u7.125` (p. 251–252), Step 1 of 5.
* **Quote:**
* `is-g07.u2.15` (p. 48): *"Ask what has to happen: a date arriving, a person deciding, or a person changing?"* (Directly mirrors the three options: birthday, says ready, grows up.)
* `is-g07.u4.l13` (p. 134): *"Ask yourself: if a camera had recorded the stop, what would be on the recording?"* (Immediately eliminates both inference options.)


* **What is wrong:** In several "Open the case" prediction questions, the distractors are obviously implausible or the hint directly maps onto the correct option before the learner has read the source text.
* **Evidence:** Quoted text above.
* **Proposed fix:** Tighten hints so they prompt reasoning rather than elimination, and make distractors more plausible reflections of real Grade 7 misconceptions.

#### `F-07` — Medium — Teaching & Assessment / Repetition Across Units

* **Location:** Units 1, 2, 4, 5, 6, 7.
* **Quote:** The "observed vs. inferred" sorting activity appears in `u1.l4` (p. 30), `u1 check B` (p. 43), `u4.l13` (p. 137), `u7.l25` (p. 255), `u7.l26` (p. 263), `u7 investigation` (p. 285), and `u7 check B` (p. 294). Similarly, `Sahih Muslim 2626` (*"cheerful face"*) is reused in `u1.l3` (p. 23), `u6.l24` (p. 230), and `u7.l28` (p. 277).
* **What is wrong:** While spiraling key habits is good pedagogy, repeating the exact same 2-column sort mechanic and the same short hadith across multiple units reduces engagement and narrows the range of primary sources a Grade 7 learner encounters.
* **Evidence:** Listed locations across pp. 23–294.
* **Proposed fix:** Keep the core observation/inference framework, but vary the task format in Units 6–7 (e.g., short role-play rewrites or scenario analysis) and introduce an additional verified hadith on dignity/kindness in Unit 7.

#### `F-08` — Medium — Internal Consistency / Numbering Error in Table of Contents & Course Page

* **Location:** Contents (pp. 1–2) and Course page (pp. 4–5).
* **Quote:**
* Contents (p. 2): `10. Unit 5, Lesson 17`, `11. Unit 5, Lesson 18`, `12. Unit 5, Lesson 19`, `13. Unit 5, Lesson 20`... `37. Unit 7, Lesson 25`... `'0. Unit 8, Lesson 32`.
* Course page (p. 4): `2.2 Are you answerable...`, `3.3 Does a small act matter?`, `4.4 What are you answerable for...` (unit 1 lessons numbered `1.1, 2.2, 3.3, 4.4` instead of `1.1, 1.2, 1.3, 1.4`).


* **What is wrong:** Broken numbering in the table of contents and course overview page.
* **Evidence:** Pages 1–2 and 4–5.
* **Proposed fix:** Fix the auto-numbering stylesheet/template for both the Contents list and the Unit lesson lists.

---

### Low Severity

#### `F-09` — Low — Presentation / Honorific rendering inconsistency

* **Location:** Across multiple lessons (e.g., p. 49, p. 136, p. 142, p. 146, p. 191, p. 260).
* **Quote:** In `is-g07.u2.15` (p. 49) and `is-g07.u7.126` (p. 260), the Arabic honorific `[Arabic]` after "Prophet Muhammad" is dropped/missing as a blank gap in the PDF text flow (`"what Prophet Muhammad   said or did"`), whereas in `is-g07.u4.l13` (p. 136) it renders properly.
* **Proposed fix:** Check the honorific macro/glyph in the PDF build so it renders consistently everywhere.

#### `F-10` — Low — Presentation / Punctuation typo

* **Location:** `is-g07.u1.12` (p. 17), Step 2 of 5: `"Did  choose it?"` (missing the word `"I"`).
* **Proposed fix:** Restore `"Did I choose it?"`.

#### `F-11` — Low — Presentation / Duplicate label in "Without a screen"

* **Location:** Every lesson's closing section (e.g., p. 15, p. 21, p. 27, p. 32, p. 54, p. 62, p. 69, p. 75, etc.).
* **Quote:** `Without a screen: Without a screen`
* **Proposed fix:** Remove the duplicate prefix in the lesson template.

#### `F-12` — Low — Presentation / Stray Arabic character in diagram label

* **Location:** `is-g07.u6` (p. 210) and `is-g07.u6.121` (p. 212), Musk and Bellows diagram: stray characters `[Arabic]` above the diagram.
* **Proposed fix:** Remove the stray characters from the SVG/image source.

---

## Doubts / Items Requiring Scholarly or Human Verification

#### `D-01` — High (if erroneous) — Hadith Citation & Numbering Verification

* **Location:** All cited hadith across Units 1–8.
* **Details:** The course cites *Sahih al-Bukhari* 13, 39, 893, 1117, 1312, 1933, 1943, 1946, 1947, 1968, 2449, 5534, 6011, 6114, 6126, 6309; *Sahih Muslim* 686, 2626; and *Sunan Abi Dawud* 4398. Because different numbering systems exist (Darussalam vs. Fath al-Bari vs. al-Alamiyyah / Islamqa), a human hadith reviewer should confirm **which edition's numbering** is used on the missing Sources page (pp. 350–359) and verify every narrator name and paraphrase against the primary Arabic text.

#### `D-02` — Medium — Sunni Scholarship / `Qur'an 2:184` ransom (*fidyah*) phrasing

* **Location:** `is-g07.u4.l16` (p. 153).
* **Quote:** *"It speaks of a ransom, feeding a person in need, for those who can afford it, which scholars explain in different ways."*
* **Details:** This is appropriately cautious and avoids giving a ruling, though a scholar should confirm whether leaving the classical discussion of *fidyah* (abrogated vs. applying to the chronically ill/elderly) at that single sentence is sufficient for Grade 7.

#### `D-03` — Medium — Missing Pages Review (`is-g07-part2.pdf`, pp. 305–359)

* **Location:** End of Unit 8 Lesson 29 through Sources list.
* **Details:** These 55 pages could not be checked for doctrinal balance (especially Lesson 30 on *ikhtilaf* between Sunni schools and Lesson 31 on neighbours of other faiths), safeguarding, assessment keys, or source accuracy.

---

### Pages Read in Full

I read **304 of the 359 pages** in full:

* **Part 1 (`is-g07-part1.pdf`):** Pages **1 to 180** (all 180 pages present and read).
* **Part 2 (`is-g07-part2.pdf`):** Pages **181 to 304** (cut off mid-sentence on page 304 in Unit 8, Lesson 29, Step 4 of 4: *"A good plan matters, but no good work"*).
* **Cut off / Not reviewed:** Pages **305 to 359** (55 pages missing from the provided text).

---

## Second answer (pages 300 to 359)

Here is the strict pre-human review of **Part 3 of Course `is-g07`: Islamic Studies 7: Growing into responsibility** (pages 300 to 359, covering Unit 8 Lessons 29–32, Unit 8 investigation, Unit 8 checks A & B, Unit 8 summary, Quick refreshers, Final exhibition and rubric, Podcast draft script, and the Sources list).

*(As with Parts 1 and 2, this review does not approve the course and does not certify religious accuracy on anyone's behalf. A qualified Sunni scholar, safeguarding lead, and teacher must review the entire 359-page manuscript before publication.)*

---

### Clarification on Earlier Scrambled Arabic Finding (`F-02`)

My earlier finding `F-02` about scrambled/corrupted Arabic Uthmani text was based **only on the extracted PDF text layer**, not on a visual inspection of the rendered page images. In the Part 3 pages reviewed here, the Arabic text layer for Qur'an 11:118, 5:48, 109:1–6, 60:8, and 16:125 also appears clean in extraction on several pages—meaning the apparent scrambling in earlier parts is likely a PDF BiDi/font-encoding artifact in the text extraction rather than broken Arabic in the source YAML or rendered page images. Someone should still verify every rendered PDF/print-pack page visually before release.

---

### Summary of Findings in Part 3 (G-01 onward)

| Severity | Confirmed Problems | Doubts / Needs Scholar Check |
| --- | --- | --- |
| **Critical** | 0 | 0 |
| **High** | 0 | 0 |
| **Medium** | 2 | 1 |
| **Low** | 4 | 0 |
| **Total** | **6** | **1** |

---

## Confirmed Problems

### Medium Severity

#### `G-01` — Medium — Internal Consistency / Cross-Course Leakage on Sources Page

* **Location:** `Sources used in the course` (pp. 354–356 / ``).
* **Quote:**
* *"Tafsir Ibn Kathir, abridged, in English ... Read, for Islamic Studies 6..."*
* *"Ma'arif al-Qur'an, in English ... Read for Islamic Studies 6..."*
* *"Quranic Arabic Corpus: dictionary ... One point in lesson 24 of Islamic Studies 6..."*
* *"Riyad al-Salihin ... Cited in Hadith 6, lesson 23..."*
* *"Across all the school's courses, 120 verses copied unchanged..."*


* **What is wrong:** Because the Sources page is exported from a shared school-wide register (`school/sources/`), the PDF for `is-g07` includes entries for *Islamic Studies 6* and *Hadith 6* that do not belong to this course. That confuses a reviewer checking `is-g07` alone and makes it harder to tell which works were actually consulted for Grade 7.
* **Evidence:** ``.
* **Proposed fix:** Filter the exported Sources appendix in each course PDF so it lists only the Qur'an passages, hadith reports, works, and pictures used in that specific course (or label the shared sections clearly as "Used in other courses on the site").

#### `G-02` — Medium — Teaching & Assessment / Hint & Repetition Patterns in Unit 8

* **Location:** `is-g07.u8.l29` (p. 301), `is-g07.u8.l30` (p. 307), `is-g07.u8.l31` (p. 313), `is-g07.u8.l32` (p. 319), `is-g07.u8 check A` (pp. 327–330), `is-g07.u8 check B` (pp. 331–334).
* **Quote:**
* In `u8.l31` (p. 313): *"Refuse to help from now on, since helping would mean agreeing with the neighbour."*
* In `u8.l32` (p. 319): *"Answer just as sharply, so the pupil sees that you are not weak."*


* **What is wrong:** As in earlier units, several multiple-choice distractors are caricatured/obviously unkind or dishonest, making the correct answer easy to spot without engaging closely with the Qur'an or hadith text. Unit 8 also reuses the exact same `observed vs. inferred` card-sorting mechanic in the investigation (`p. 324`).
* **Evidence:** ``.
* **Proposed fix:** Make distractors reflect realistic Grade 7 dilemmas (e.g., polite avoidance vs. honest clarity) rather than extreme caricatures so learners have to reason from the cited texts.

---

### Low Severity

#### `G-03` — Low — Presentation / Missing Honorific Glyph & Word Spacing in Text Flow

* **Location:** `u8.l30` (`), `u8.l31` (`), `u8.l32` (`), `u8 investigation` (`), `Quick refreshers` (`), `Podcast script` (`), `Sources` (``).
* **Quote:** `"who said that both of them were right"` / `"Prophet Muhammad  stood as a funeral passed"` — blank gaps where `[Arabic]` was either dropped in text extraction or omitted.
* **Proposed fix:** Check the honorific macro/glyph in the PDF export so it renders uniformly everywhere in both visual layout and text extraction.

#### `G-04` — Low — Presentation / Duplicate Prefix in "Without a screen"

* **Location:** `u8.l29` (`), `u8.l30` (`), `u8.l31` (`), `u8.l32` (`).
* **Quote:** `Without a screen: Without a screen`
* **Proposed fix:** Remove the duplicate prefix in the lesson template.

#### `G-05` — Low — Internal Consistency / Stray Typo in `u8.l31` Learning Objective & `u8 summary`

* **Location:** `u8.l31` (`) and `u8 summary` (`).
* **Quote:** *"By the end you can keep their own belief clear while being kind and just to people who believe differently."*
* **What is wrong:** Shifts from second person (*"you"*) to third-person possessive (*"their own belief"*), which should be *"your own belief"*.
* **Proposed fix:** Change *"their own belief"* to *"your own belief"* in both places.

#### `G-06` — Low — Presentation / Stray OCR-like `$8:00$` & Missing Bullet Formatting

* **Location:** `Quick refreshers`, card 2 (``).
* **Quote:** `"The bus is not at the stop at $8:00$ is seen."` (LaTeX math delimiters around `8:00` in the PDF output/extraction). Also in `Final exhibition` (``), adjacent card titles and descriptions run together without spacing (e.g., `Abdullah ibn MasudWhat happened`, `journey lunchon a long journey`, `argument threadin a class chat`).
* **Proposed fix:** Replace `$8:00$` with plain `8:00` and fix the missing spaces/line breaks between card titles and body text in the Final exhibition export.

---

## Doubts / Items Requiring Scholarly or Human Verification

#### `D-04` — Medium — Sunni Scholarship / `Sunan Abi Dawud 4398` Attribution & Grading Update

* **Location:** `Sources used in the course` (`) vs. `Podcast script` (`).
* **Details:** The **Sources** page (``) gives a much more precise note than the lesson body and podcast script: it states *"al-Albani's grading, sahih (sound). The dataset also lists Muhammad Muhyi al-Din Abd al-Hamid and Shuayb al-Arnaut as grading it sound, and Zubayr Ali Zai as grading it weak."* That directly answers my earlier finding `F-04` about the vague *"one scholar"* wording in the lessons/podcast. Updating the lesson body and podcast script to match the Sources page (subject to scholar confirmation) will resolve `F-04`.

---

### Pages Read in Full

I have now read **all 359 of the 359 pages** of course `is-g07` in full:

* **Part 1 (`is-g07-part1.pdf`):** Pages **1 to 180** (180 pages).
* **Part 2 (`is-g07-part2.pdf`):** Pages **181 to 304** (124 pages, cut off mid-sentence on page 304).
* **Part 3 (`is-g07-part3.pdf`):** Pages **300 to 359** (60 pages, including the 5-page overlap at pages 300–304 and all 55 previously missing pages 305–359).
