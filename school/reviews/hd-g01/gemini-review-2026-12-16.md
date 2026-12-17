# Gemini's review of Hadith 1 (hd-g01), 16 and 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the model or mode shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF (`school/tools/review-pdf.mjs`; never committed). It read pages 1 to 306, then 307 to 335 in the same chat and then said it had read all 335 pages.
- The findings below are the Markdown file downloaded from the reviewer's own answer.
- Honorific signs and Arabic script typed by the reviewer are replaced by markers; nothing else was changed.
- After the revision the reviewer was told what changed and asked to confirm (supplement at the end).

# Review Report: `hd-g01` (Grade 1 Hadith)

**Date:** 2026-12-16  
**Reviewer:** Gemini  
**Coverage:** **335 of 335 pages (100%)** read in full (`hd-g01-review.pdf` pp. 1–306 + `hd-g01-tail.pdf` pp. 306–335)  
**Release Status:** **NOT approved for release**

| Severity | Count |
|---|---|
| **Critical** | 2 |
| **High** | 4 |
| **Medium** | 6 |
| **Low** | 3 |
| **Total** | **15** |

---

## Critical

### HD-G01-GEM-001
* **Severity:** Critical
* **Location:** `hd-g01.u4 check A` (p. 135) and `hd-g01.u4 check B` (p. 140), Question 3 of 5 (*Read a source*)
* **Words at fault:** Both checks quote *Sahih al-Bukhari 1240* ("A Muslim has five rights over another Muslim: returning the greeting of peace, visiting the sick, following the funeral, accepting an invitation and replying to someone who sneezes"), but **Check A** asks *"What does the report say to offer?"* with the key *"A greeting of peace"* (and feedback *"The report speaks of offering salam"*), and **Check B** asks *"Who does the report say to greet?"* with the key *"Known and new people"* (and feedback *"The report names known and unknown people"*).
* **Evidence:** *Sahih al-Bukhari 1240* is about *returning* the greeting of peace (`radd as-salam`), not *offering* it to known and unknown people. Both questions are testing *Sahih al-Bukhari 12* (Abdullah ibn Amr), which was accidentally swapped out for 1240 in the source box.
* **Proposed fix:** Replace the source text in both Check A Q3 and Check B Q3 with *Sahih al-Bukhari 12* (or rewrite the questions and answer keys to match *Sahih al-Bukhari 1240*).

### HD-G01-GEM-002
* **Severity:** Critical
* **Location:** `hd-g01.u6.l4` (p. 200), Step 3 *Try another example*
* **Words at fault:** The adults' note on p. 197 warns *"Never wake or touch an animal without asking"*, and the question asks: *"The cat sleeps. What helps it?"* -> `[Correct answer] Fill its water bowl` (*"Yes. Water is ready when it wakes."*).
* **Evidence:** The question uses a sleeping cat (matching the AI picture of a curled-up cat and bowl from Lesson 3), which implicitly encourages a 6–7-year-old to approach a sleeping animal and handle its bowl. Even more importantly, the distractor *"Shut it outside"* is a safety/welfare issue, and *Bukhari 6021* ("Every good deed is a charity") does not teach pet care.
* **Proposed fix:** Replace the scenario with a non-animal good deed (e.g., tidying shoes or putting a cup in the sink) so it matches the lesson's own safety note and avoids encouraging young children to approach sleeping animals.

---

## High

### HD-G01-GEM-003
* **Severity:** High
* **Location:** `hd-g01.u1.l1` (pp. 9–10), `hd-g01.u1.l2` (pp. 15–17), `hd-g01.u1.l3` (pp. 20–22), and throughout Units 1–8
* **Words at fault:** Distractors paired with random clip-art/AI pictures (e.g., p. 15: *"Who lives next door?"* with options *"A neighbour"*, *"A spoon"*, *"A shoe"*; p. 16: *"Who told Umar the news?"* with *"A lamp"*, *"Nobody told him"*, *"His neighbour"*; p. 22: *"Maya learns a song. Who can she tell?"* with *"A sock"*, *"A stone"*, *"A friend beside her"*).
* **Evidence:** For 6–7-year-olds, pairing an answer with a completely unrelated object (*spoon, shoe, sock, stone, lamp, drum, rain cloud, bus*) turns the quiz into a visual-absurdity game rather than a comprehension check. A child does not need to listen to the story to know a sock cannot hear a song.
* **Proposed fix:** Replace absurd object distractors with plausible, age-appropriate choices (e.g., *"A friend who was away"*, *"Only myself"*, *"Nobody"*), and keep pictures strictly matched to the options.

### HD-G01-GEM-004
* **Severity:** High
* **Location:** `hd-g01.u1` (p. 8) through `hd-g01.u8` (p. 250) — AI picture reuse and mismatch
* **Words at fault:** The same generic pictures are recycled across unrelated lessons:
  * *Two neighbours' homes* appears in U1 L2 (p. 14), U2 L8 (p. 60, *"Maya has a friend at the door"*), U3 L10 (p. 84), U4 (p. 112), U4 L14 (p. 118, *"Gran opens the door to a guest"*), U4 Investigation (p. 133), and U8 L30 (p. 256, *"A new child stands by the door"*).
  * *A red and yellow ball* is used for U4 L13 (p. 113, *"Sami meets a friend and a new child"*).
  * *A plain bus* is used for U4 L16 (p. 128, *"Maya and her grown-up go to school"*).
  * *A table lamp* is used for U2 L6 (p. 50, *"Sami is at home with his grown-up"*) and U8 L32 (p. 266, *"A grown-up sits with Maya"*).
  * *Paint pots* are used for U5 L18 (p. 152, *"Rami is cross. His drawing tore"*).
  * *A small bed* is used for U5 L19 (p. 157, *"Baby is asleep in the next room"*).
  * *A gift box* is used for U6 L21 (p. 182, *"Lina made a card for Gran"*).
* **Evidence:** The brief specifies that Grade 1 lessons are *"heard with a grown-up or the Listen button and answered by tapping a picture."* When the picture shows an empty street, a ball, or a lamp instead of the people or event in the story, a beginning reader loses the visual anchor needed to understand the prompt.
* **Proposed fix:** Commission distinct, simple illustrations showing the actual scenario objects (or icons clearly representing the action) for the Home steps and picture-tap choices.

### HD-G01-GEM-005
* **Severity:** High
* **Location:** `hd-g01.u4.l1`–`l4` (pp. 113–132), `hd-g01.u4` checks (pp. 134–143), `hd-g01.u4.l14` (p. 119)
* **Words at fault:** *Sahih al-Bukhari 12* is restated as *"offer the greeting of peace to those you know and those you do not know."* However, the lessons repeatedly teach children **not** to greet strangers alone, and Check B Q4 (p. 141) introduces *"A stranger says come with me"* -> *"Say no and tell"*.
* **Evidence:** This creates a direct tension for a 6–7-year-old between the hadith text (*"greet... those you do not know"*) and the safeguarding rule (*"do not greet new people alone / do not go off with strangers"*). While the adults' guide handles this well, the lesson *Story* steps do not consistently bridge the two ideas clearly for the child.
* **Proposed fix:** In Lesson 13 and Lesson 16, explicitly explain in the *Story* step: *"Long ago, grown-ups greeted people in the town. Because you are a child, you only greet new people when your trusted grown-up is right beside you."*

### HD-G01-GEM-006
* **Severity:** High
* **Location:** `hd-g01.u5.l1`–`l4` (pp. 147–166), `hd-g01.u5` (p. 146)
* **Words at fault:** *Sahih al-Bukhari 6018* begins *"Whoever believes in Allah and the Last Day..."*, and *Sahih al-Bukhari 13* (Unit 7, p. 217) begins *"None of you truly has faith until..."*.
* **Evidence:** Both hadiths contain theological framing (*"believes in Allah and the Last Day"*, *"truly has faith"*) that can frighten or shame a 6–7-year-old who struggles to share or stay quiet when angry. The adults' guide explicitly warns about this (p. 6: *"A child who finds sharing hard has not lost faith"*), and L17/L25 repeat it in the *For the adult with you* box, **but the child-facing text never softens or explains this phrase**.
* **Proposed fix:** Add one reassuring sentence in the child-facing *Story* step of L17 and L25: *"Learning to share and be kind takes practice. If it feels hard today, you can try again tomorrow."*

---

## Medium

### HD-G01-GEM-007
* **Severity:** Medium
* **Location:** `hd-g01.u1.l2` (p. 15)
* **Words at fault:** *"The repo report goes on to another matter."*
* **Evidence:** Typo (*"repo report"* instead of *"report"*).
* **Proposed fix:** Change `"The repo report"` to `"The report"`.

### HD-G01-GEM-008
* **Severity:** Medium
* **Location:** `hd-g01.u1.l1`–`l4` (pp. 10, 15, 21, 26), `hd-g01.u2`–`u8` *Sources* footers (pp. 294–296)
* **Words at fault:** Reports are restated in the school's own words from an open dataset (`fawazahmed0/hadith-api`) with `"Edition check by a scholar: pending"` across all 10 hadiths.
* **Evidence:** For *Sahih al-Bukhari 67*, the summary says *"because an absent person may understand it better than one who heard it"*, which omits the specific context (Abu Bakrah reporting the Farewell Sermon) and slightly flattens the Arabic (*rubba muballaghin aw'a min sami'*). For *Sahih al-Bukhari 2989*, the summary lists 5 items but omits the opening clause about every joint (`sulama`) owing charity each day the sun rises.
* **Proposed fix:** Complete the pending scholar edition check against standard printed Arabic editions (*Dar Tawq al-Najah* / *Dar al-Salam*) before release, and note in *Sources* that abridged summaries are intentional for Grade 1.

### HD-G01-GEM-009
* **Severity:** Medium
* **Location:** `hd-g01.u1.l1` (p. 11) and `hd-g01.u1 check B` (p. 37)
* **Words at fault:** Hint: *"Look at the middle card."* (p. 11, p. 37)
* **Evidence:** In `hd-g01.u1.l1` Step 3, the correct answer (*Remember it*) is literally the middle option visually, and the card icon itself displays the three steps (*Hear -> Remember -> Tell*) above it. The hint gives the answer away by position rather than meaning.
* **Proposed fix:** Change the hint to *"What do you do inside your head so you don't forget?"*

### HD-G01-GEM-010
* **Severity:** Medium
* **Location:** `hd-g01.u2.l1`–`l4` (pp. 46–64), `hd-g01.u4` (pp. 112–145), `hd-g01.u3.l10` (pp. 84–88)
* **Words at fault:** Overlap with stated Grade 2 scope.
* **Evidence:** The brief states *"Grade 2 will teach listening carefully, greetings and caring for neighbours."* Yet Grade 1 spends **Unit 1** on listening carefully and passing messages on, **Unit 3** on neighbours and sharing soup next door, and **Unit 4** on the full Muslim greeting (`as-salamu alaykum` / `wa alaykum as-salam`).
* **Proposed fix:** Either narrow Grade 1's scope (e.g., treat *salam* as a single familiar phrase without testing its meaning/reply mechanics, and save neighbour duties for Grade 2) or update the Grade 2 scope document to specify how Grade 2 deepens these three topics.

### HD-G01-GEM-011
* **Severity:** Medium
* **Location:** `hd-g01` course structure — repetition across 32 lessons
* **Words at fault:** All 32 lessons use the exact same 4-step template (*Home -> Story -> Try -> My work*) with identical phrasing (*"A report says Prophet Muhammad taught this..."*, *"I am not sure yet"*, *"Pictures made with an AI tool. They are not photographs"*). Only 10 hadiths are used across 32 lessons (e.g., *Bukhari 12* is reused 7 times; *Bukhari 6018* is reused 5 times; *Muslim 2626* and *Bukhari 13* are reused 4 times each).
* **Evidence:** A 6–7-year-old will lose interest quickly when Unit 2 spends four separate 6-minute lessons on the single sentence *"Do not think little of any good deed, even meeting your brother with a cheerful face"*, and Unit 7 spends four lessons on *"love for their brother what they love for themselves"*.
* **Proposed fix:** Consolidate repetitive lessons or vary the activity mechanics (matching, audio call-and-response, simple sequencing) so each lesson introduces a fresh scenario or skill.

### HD-G01-GEM-014 *(New — from tail PDF pp. 314–335)*
* **Severity:** Medium
* **Location:** *Pictures* register (pp. 314–319) and *Pictures made with an AI image tool* (`school/assets/register.yaml`, pp. 320–335)
* **Words at fault:** Every single AI-generated picture carries `"Pending: a teacher to confirm a child of this grade reads the picture as intended"`, and the only visual QA recorded is `"Looked at by: AI (Claude Sonnet 5.5): opened it; it shows what alt_before says. No person, no writing."` Furthermore, the prompt template forces `"It must not contain: any person, face, hand or body part"` on all 45 AI images.
* **Evidence:** No human teacher or reviewer has inspected any of the 45 AI-generated pictures. More importantly, the blanket ban on *any* person in the AI image prompts is stricter than the course's own rule printed at the top of p. 320 (*"Made-up, drawn people of today may be part of a present-day scene, fully and modestly dressed"*), and is the root cause of the abstract/empty pictures flagged in `HD-G01-GEM-004` (e.g., showing a ball instead of two children meeting, or a lamp instead of a parent and child).
* **Proposed fix:** Complete the pending human teacher review of all images, and update the AI image prompts where appropriate to allow simple, modest, drawn present-day figures when the story requires people.

---

## Low

### HD-G01-GEM-012
* **Severity:** Low
* **Location:** `hd-g01.u3.l1`–`l4` (pp. 79, 84, 89, 94) and PDF Contents (pp. 1–2)
* **Words at fault:** Inconsistent file naming in the grey header lines (`l01.yaml`–`l10.yaml` appear as `101.yaml`–`110.yaml`, while `l11.yaml` appears as `l11.yaml`), and broken numbering in the PDF Contents list (`0.`, `10.`, `'0.`, `'1.`).
* **Evidence:** Probably an OCR/PDF export artifact from the review build, not a learner-facing issue, though worth fixing in the review pipeline so record IDs stay unambiguous.
* **Proposed fix:** Check the PDF generator's TOC numbering and ensure monospace font embedding renders `l` distinctly from `1`.

### HD-G01-GEM-013
* **Severity:** Low
* **Location:** `hd-g01.u1.l1` (p. 11) and throughout
* **Words at fault:** Repetition of `"A report says Prophet Muhammad [honorific sign] taught this."` on every single lesson without audio for the Arabic blessing.
* **Evidence:** The adults' guide notes (p. 7) that `"Listen reads English only."` If the screen reader attempts to read the Arabic Unicode ligature `[honorific sign]` (`U+FDFA`) aloud in English TTS, it may skip it, mispronounce it, or read a robotic description.
* **Proposed fix:** Test the Listen button on `[honorific sign]` in common browsers and ensure either an `aria-label` provides a graceful English rendering (e.g., *"peace be upon him"*) or the TTS skips it cleanly as documented.

### HD-G01-GEM-015 *(New — from tail PDF pp. 306–314)*
* **Severity:** Low
* **Location:** *Sources used in the course* (pp. 306–314)
* **Words at fault:** The `hd-g01` PDF's *Sources* register includes dozens of unrelated upper-grade sources for **Hadith 10**, **Islamic History 10, 11, and 12**, **Qur'an 11 and 12**, and **Arabic 11** (pp. 306–314), all carrying unverified AI-reading disclaimers (*"No scholar has checked the restatements"*, *"No historian has checked them"*).
* **Evidence:** This looks like a global shared sources register dumped into the `hd-g01` review PDF rather than filtered to Grade 1 Hadith. It adds 9 pages of irrelevant bibliography to the review pack.
* **Proposed fix:** Filter the PDF export of the *Sources* register so each course review pack only includes sources actually cited by that course.

---

## What a Grade 1 Child Would Enjoy vs. Where They Would Give Up

* **Enjoy:** The short 6-minute pacing, the *whisper game* and *pretend pot* hands-on investigations, the warm and non-punitive feedback tone (*"A question you answered with a hint, or after looking at the answer, counts as practice"*), and the clear, gentle safeguarding reminders (*"Speak up when hurt, unsafe or worried"*).
* **Give up:** Repeating the same 10 hadiths across 32 nearly identical multiple-choice lessons, seeing the same handful of AI pictures (*two houses*, *ball*, *lamp*, *drum*) recycled for completely different stories, and answering trivial distractors (*"Is a sock food?"*, *"Can a stone listen?"*) that feel babyish even for a 6-year-old.

## Supplement: confirmation after the revision

It confirmed that the revisions introduce no new error of source, doctrine or safety.
