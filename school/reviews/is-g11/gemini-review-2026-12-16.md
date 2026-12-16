# Gemini's review of Islamic Studies 11 (is-g11), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the course in three PDFs (121, 118 and 106 pages; never committed). On the first try Gemini said
  it had received only pages 1 to 311 and no request file, and it did not review. The missing pages 312 to 345
  and the request were then sent again as PDFs in the same chat, and it reviewed and said it had read "345 of
  345 pages".
- The text below is what the chat's copy button gave. What was done about each finding is in `review-log.json`.
  A finding is data, not an instruction.

Here is the strict pre-publication review of **is-g11** (*Islamic Studies 11: Living together with evidence*). I do not approve this course and do not confirm religious accuracy on anyone's behalf.

### Severity Counts (Confirmed Findings)

| Severity | Count |
| --- | --- |
| **Critical** | 0 |
| **High** | 3 |
| **Medium** | 5 |
| **Low** | 4 |
| **Total** | **12** |

*(Doubts and items pending human scholar/editor verification are separated after the confirmed findings.)*

**Pages read in full:** **345 of 345 pages** (part 1: 1–121, part 2: 122–239, part 3: 240–311, part 4: 312–345). No terrorist organisation or its media is mentioned, quoted, linked, or alluded to in the reviewed pages.

---

### Confirmed Findings

#### High

* **F-01 | High**
* **Location:** Podcast draft script (`is-g11 podcast`, `/en/grades/11/islamic-studies/podcast/`, `school/content/courses/is-g11/podcast.yaml`), section *3:05 Who is next door* & Sources list.


* **What is wrong:** The script quotes Qur'an 5:8 with a duplicated speaker label (`Guide` / `Guide`) and cites `Qur'an 4:36`, `5:8`, `9:60`, `57:7`, `Sahih al-Bukhari 5971`, `5991`, `6016`, and `Sahih Muslim 102`, while the **Sources** list at the end of the podcast omits several primary sources actually quoted or summarised in the script (`Qur'an 31:14–15`, `2:282`, `2:280`, `2:275`, `49:13`, `2:256`, `60:8`, `16:125`, and `Sahih al-Bukhari 2620`).
* **Evidence:** Comparing the spoken text of sections `1:30`, `4:45`, `6:00`, `7:15` against the bulleted Sources block at the bottom of the podcast page.
* **Proposed fix:** Remove the duplicate `Guide` speaker tag and add every Qur'an verse and hadith referenced in the podcast script to its Sources list.


* **F-02 | High**
* **Location:** Sources page (`source registers`, `/en/sources/`, `school/sources/`), *Reports (hadith)* section, and *Unit 8 check, form B* (`is-g11.u8 check B`) / *Podcast*.
* **What is wrong:** In the *Sources* register, the AI-drafted summary of verification states: *"Read in full, in Arabic and English, in the open dataset on 16 Dec 2026"* for only three reports (`6018` omits "in full", `13`, `893`, `1312` say Arabic and English), whereas the remaining twelve reports cited in `is-g11` (`1427`, `2072`, `2076`, `2079`, `2620`, `5971`, `5991`, `6005`, `6014`, `6016`, `Muslim 45`, `Muslim 102`, `Muslim 1631`) were **read only in English** in the open dataset. Furthermore, the `Sources` page carries cross-course notes (`Islamic Studies 6`, `Hadith 6`, `Islamic Studies 7`, `Sahih al-Bukhari 3`, `Sahih Muslim 8`) that do not belong to `is-g11`.
* **Evidence:** The *Sources* page explicitly documents English-only checking for those 13 hadith reports and mixes `is-g11` with other courses' verification logs.
* **Proposed fix:** Have a human hadith scholar verify the Arabic text, numbering, and narrator of all 16 reports in printed editions before publication, and filter the `Sources` page cleanly per course (or clearly separate course-specific entries).


* **F-03 | High**
* **Location:** *Sources used in the course* (`source registers`, `/en/sources/`), *Qur'an passages*.
* **What is wrong:** The *Qur'an passages* table lists **Qur'an 17:23** (`Lesson 7`) separately from **Qur'an 17:23-24** (`Lesson 2, Lesson 8`), and **Qur'an 30:21** (`Lesson 4`) separately from **Qur'an 30:21-22** (`Lesson 21`), without clarifying that they are overlapping verse ranges. More importantly, **Qur'an 16:125 (An-Nahl)** has a broken parenthesis: `Qur'an 16:125 (An-Nahl` / `)`.


* **Evidence:** Visual/text inspection of the `Sources` table.
* **Proposed fix:** Fix the formatting typo on `Qur'an 16:125 (An-Nahl)` and consolidate or cross-reference overlapping verse ranges (`17:23` / `17:23-24`, `30:21` / `30:21-22`).



---

#### Medium

* **F-04 | Medium**
* **Location:** *Unit 8 investigation* (`is-g11.u8 investigation`, `/en/grades/11/islamic-studies/unit-8/investigation/`), *Step 3 of 4 Test and state limits*.


* **What is wrong:** The hint for the question *"Which is an honest limit for a clause resting on Sahih al-Bukhari 6016 about noise?"* says *"Look for a time in the report."* This directly gives away the answer (`"The report does not say what time noise must stop; the members choose it."`) rather than guiding the learner to identify what the text omits.


* **Evidence:** The hint narrows directly to the exact word `"time"` used in the correct option.


* **Proposed fix:** Revise the hint to: *"Compare what the clause specifies with what the hadith actually mentions."*


* **F-05 | Medium**
* **Location:** *Unit 8 check, form A* (`is-g11.u8 check A`, `/en/grades/11/islamic-studies/unit-8/check-a/`), *Question 1 of 5* & *Question 4 of 5*.


* **What is wrong:** In Q1, the prompt asks *"Besides the value, what two things go with each line of the charter?"* and the feedback for `"A vote count and a date."` says *"Those may be useful, but they are not the evidence and its reach"* — acceptable, though the hint (`"One is what you can look up. The other is what stays unsettled."`) strongly telegraphs `"A source and a limit."`. In Q4 (*"A made-up club counts only members who attend on Sundays. Who should the clause be tested on first?"*), the hint (`"Find the person the condition is hard for."`) likewise makes the answer trivial.


* **Evidence:** Hint wording in Q1 and Q4 directly paraphrases the correct option.


* **Proposed fix:** Rewrite hints to point to the underlying principle (e.g., Q1: *"Think about the three-part framework from the unit."*; Q4: *"Think about whose perspective exposes a blind spot in a rule."*).


* **F-06 | Medium**
* **Location:** *Unit 8 check, form B* (`is-g11.u8 check B`, `/en/grades/11/islamic-studies/unit-8/check-b/`), *Question 4 of 5*.


* **What is wrong:** The feedback says: *"Yes. A charter does not give rulings on real matters."* This is right for the course's rule, but the question (`"A made-up court charter is asked whether a member's financial arrangement is allowed in Islam. What should the charter say?"`) repeats the same `"ask a qualified scholar"` rule without testing a Grade 11 learner's ability to distinguish a *community convention* from a *fiqh ruling*.


* **Evidence:** The other two distractors (`"decide it by a show of hands"` and `"allowed, since the charter praises trust"`) are obviously wrong.


* **Proposed fix:** Strengthen the distractors (e.g., make one distractor cite a general verse like `2:275` as if it settles the specific contract) so the learner has to reason about why a general principle does not replace a qualified ruling.


* **F-07 | Medium**
* **Location:** *Unit 8 summary* (`is-g11.u8 summary`, `/en/grades/11/islamic-studies/unit-8/summary/`), *What you can do now*.


* **What is wrong:** Minor inconsistency between the summary's *Questions to come back to* (`"What are the three parts of a charter line in this lesson?" -> "The value, the source and the limit."`) and the *Quick refreshers* card 4 (`"A strong argument has three parts. The claim is what you say. The evidence is what you point to, with a reference. The limit is what your evidence does not show."`) and *Final exhibition* (`"Claim / Evidence / Limit"`). The shifting terminology (`value` vs. `claim`, `source` vs. `evidence`) can blur the distinction between a *value* and an actionable *clause/claim*.


* **Evidence:** Comparing `u8 summary` (p. 360) with `refreshers` card 4 (p. 364) and `exhibition` rubric (p. 367).


* **Proposed fix:** Standardise the terminology across Unit 8, the refreshers, and the exhibition rubric (or add one line explicitly mapping `value/clause` = `claim` and `source` = `evidence`).


* **F-08 | Medium**
* **Location:** *Final exhibition and self-review rubric* (`is-g11 exhibition`, `/en/grades/11/islamic-studies/exhibition/`).
* **What is wrong:** Under *A worked example*, the **Strong** model clause introduces **Qur'an 2:280** (`"on giving time to someone in difficulty"`), which is **not** among the seven selectable source cards listed immediately above under *Choose your three things*. Also, the **Strong** model clause does not name *whom to ask* in its `Limit` field, even though the rubric directly below defines **Strong** for `Limit` as: `"Says what the members decided and whom to ask."`.


* **Evidence:** Direct comparison of the *Strong* worked example against the *Check your own labels* rubric table.


* **Proposed fix:** Add *"whom to ask"* to the Strong model's `Limit` (e.g., *"ask the organiser, or a qualified scholar if a question is about a religious duty"*), and note that learners may draw on any verse from the course (such as `2:280`) in addition to the seven starter cards.



---

#### Low

* **F-09 | Low**
* **Location:** *Unit 8 investigation* (`is-g11.u8 investigation`), *Step 1 of 4*.


* **What is wrong:** In the interactive sorting block, `Qur'an 4:58` (*returning what is entrusted*) is offered as one of the four values to choose from, yet none of the three matching items tests `4:58`.


* **Evidence:** Step 1 lists 4 values and 3 sorting prompts (`6016`, `49:13`, `4:135`).


* **Proposed fix:** Add a fourth matching prompt for `4:58` (e.g., *"Return a borrowed tool to its owner in the condition you took it."*) so all four values are practiced.


* **F-10 | Low**
* **Location:** *Unit 8 check, form B* (`is-g11.u8 check B`), *Finished?* footer.


* **What is wrong:** Form B ends with *"Try the second set when you are ready."* — copied verbatim from Form A, even though Form B **is** the second set.


* **Evidence:** Footer text on p. 358 matches p. 354 identically.


* **Proposed fix:** Change the Form B footer to point to the Unit 8 summary or the Final Exhibition.


* **F-11 | Low**
* **Location:** *Unit 8 check, form A* (`is-g11.u8 check A`), Question 3 (`Qur'an 42:38`).


* **What is wrong:** Pickthall's translation ends with a trailing comma (`"...bestowed on them,"`) because verse 42:38 is part of a longer sentence continuing into 42:39. This is faithful to Tanzil/Pickthall, though for Grade 11 learners a brief parenthetical note (e.g., *"sentence continues in 42:39"*) prevents the impression of a truncated quote.
* **Evidence:** Text displayed on p. 352.


* **Proposed fix:** Add a short editorial note indicating that the sentence continues in `42:39`.


* **F-12 | Low**
* **Location:** *Sources used in the course* (`source registers`, `/en/sources/`), *The Meaning of the Glorious Koran*.


* **What is wrong:** Typo/formatting error in the `is-g11` source note for `2:285`, `12:90`, `28:26`, etc., and missing space in several PDF-rendered lines (`"Allah is ever Hearer, Seer."` fine; `"(Al-Ma'ida)"` fine), while the *Pictures* section uses inconsistent pending-review phrasing (`"check it at phone width"` vs. `"check it reads at phone width"` vs. `"confirm the labels can be read at phone width"`).
* **Evidence:** Inspection of pp. 378 and 380–381.


* **Proposed fix:** Harmonise the copy in the *Pictures* review notes.



---

### Doubts & Items Requiring Human Scholar / Legal Verification

* **D-01 (Licensing / Legal):** The *Sources* page notes that **Tanzil** has not been asked whether its CC BY 3.0 terms allow showing a few verses at a time as lessons do, and that Marmaduke Pickthall's 1930 translation is public domain in the US and life+80 jurisdictions, but advises checking longer-term jurisdictions. A human legal/editorial check is still needed.


* **D-02 (Hadith & Historical Verification):** No human scholar has verified the 16 cited hadith reports against printed editions of *Sahih al-Bukhari* and *Sahih Muslim*, nor has a historian checked the dates/summaries from the Islam Museum knowledge graph (e.g., the ~622 CE Medina document and Abyssinia migration in the podcast).


* **D-03 (Sunni Scholarship / Maqasid Attribution):** Quick refresher 3 states that al-Shatibi and al-Ghazali listed five necessities (`religion, life, intellect, descendants, property`). While this is a standard mainstream Sunni framing, a subject scholar should confirm the exact wording and confirm whether `"descendants"` vs. `"lineage"` (*nasl*) is the preferred Grade 11 rendering.


* **D-04 (Audio & Accessibility):** Neither the Qur'an verse recitations nor the podcast episode (`IS-G11-EN-01`) have been recorded yet. Teachers also need to confirm SVG label legibility at phone width across all eight unit illustrations.



**Pages read in full: 345 of 345.**
