# Gemini's review of Arabic 7 (ar-g07), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model picker showed "Auto" (the usage limit of the
  day had been reached once and reset).
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the 353-page PDF in two parts, one per message (pages 1-177 and 178-353). It said it had read all
  177 pages of the first part and all 176 of the second. Many of its second answer's findings describe the PDF's
  extracted text layer, where Arabic comes out scrambled; the misspellings it quoted are not in the course files.

Below are its two answers as given (copied with the chat's copy button). Arabic script and honorific signs, if
any, are replaced by a marker.

---

## First answer (part 1)

### Review Summary: Course `ar-g07` (Part 1, Pages 1–177 of 353)

I have read **all 177 pages (pages 1–177)** of `ar-g07-part1.pdf` in full. Because this PDF contains extracted text layers alongside scanned/rendered page images—and some pages (especially in Units 3–5) show garbled/reversed Arabic diacritics, right-to-left Latin/Arabic order mismatches in the text layer, or clipped margins on screenshots—I have noted where text/layout extraction is distorted or truncated on specific pages. **This review does not approve the course or confirm religious accuracy on anyone's behalf.**

| Severity | Confirmed Problems | Doubts / Items to Verify |
| --- | --- | --- |
| **Critical** | 0 | 0 |
| **High** | 5 | 2 |
| **Medium** | 12 | 3 |
| **Low** | 7 | 2 |

---

### Confirmed Problems

#### High Severity

* **AR-G07-P1-001 | High | `ar-g07.u1.l11` (Page 12, Step 2 worked example)**
* **Issue:** The worked example converts a masculine present verb to a feminine present verb for sitting, and the model output renders a garbled/misspelled Latin string (`talist`) instead of the expected feminine form (`tajlisu`), while the Arabic script block above it is omitted or misaligned in the text layer.
* **Evidence:** Modern Standard Arabic present indicative for *she sits* (third-person feminine singular of *j-l-s*) has *ta-* prefix and *-u* indicative ending (`tajlisu`), not `talist`.
* **Proposed Fix:** Replace `talist` with `tajlisu` and pair it clearly with the vowel-marked Arabic form for *she sits*.


* **AR-G07-P1-002 | High | `ar-g07.u1.l13` (Page 24, Step 2)**
* **Issue:** In the explanation of second-person pronouns, the feminine singular pronoun is presented without its Arabic script form in the parenthetical slot where `anti` is introduced, leaving an empty/broken bracket or missing Arabic token.
* **Evidence:** Second-person feminine singular independent pronoun in MSA is *anti* ([Arabic]).
* **Proposed Fix:** Supply the fully vowelled Arabic form alongside *anti* consistently across the step.


* **AR-G07-P1-003 | High | `ar-g07.u2.check_B` (Page 86, Question 5 of 5)**
* **Issue:** Two distractor options contain garbled/corrupted text (`one souse` instead of a clear learner-facing phrase, and a stray/misplaced form reference `(tajlisu` with broken formatting), making the distractors confusing and non-parallel.
* **Evidence:** Question 5 tests correcting a plural present verb used for a team of girls (*yajlisuna* -> *yajlisna*); garbled distractors undermine assessment clarity.
* **Proposed Fix:** Rewrite the distractors cleanly in plain Grade 7 English and properly formatted Arabic/transliteration pairs.


* **AR-G07-P1-004 | High | `ar-g07.u3.l11`–`ar-g07.u3.l12` (Pages 102–113, multiple verb-subject examples)**
* **Issue:** The extracted text and layout repeatedly scramble Arabic vowel marks, letter order, and Latin transliterations (for example, rendering *at-tullabu* or *at-talibatu* with broken diacritics and transposed Latin tokens such as `tullabu-at` or `talibatu-at`), and in Lesson 12 Step 2's worked example the resulting subject-first sentence orders the Latin tokens backwards (`yadkhulna talibatu-at`).
* **Evidence:** In MSA subject-first order with a plural feminine subject, the subject precedes the verb (*at-talibatu yadkhulna*), and definite article assimilation before sun letters (*t-*, *th-*, *d-*, *dh-*, *r-*, *z-*, *s-*, *sh-*, *s-*, *d-*, *t-*, *z-*, *l-*, *n-*) is standardly represented as *at-* / *ash-* / *as-*.
* **Proposed Fix:** Regenerate and verify the rendered Arabic and Latin strings in Lessons 11–12 so each word and sentence displays clean diacritics and left-to-right Latin order matching the right-to-left Arabic order.


* **AR-G07-P1-005 | High | `ar-g07.u3.check_A` & `ar-g07.u3.check_B` (Pages 119–125, Questions 3–5)**
* **Issue:** Across both check forms, vowel marks and Latin/Arabic pairings are mangled in several options and prompts (such as broken spellings for *yaktubuna*, *jalasat*, *yadkhulna*, and transposed Latin glosses), risking learner confusion on exact verb endings (`-u`, `-una`, `-na`, `-at`).
* **Evidence:** Distinguishing singular vs. plural and masculine vs. feminine endings depends on accurate final vowels and consonant markers.
* **Proposed Fix:** Audit and re-render every Arabic form and Latin transliteration in Unit 3 Check A and Check B.



#### Medium Severity

* **AR-G07-P1-006 | Medium | Course Page & Adults' Guide (Pages 3–8)**
* **Issue:** The course explicitly states multiple times that no Arabic teacher or scholar has reviewed the draft, that there are no audio recordings, and that learners can follow from Latin letters and meanings—yet several activities ask learners to compare spellings, circle/underline parts of words, or read verses/words without audio support.
* **Evidence:** For Grade 7 beginners learning Arabic script and pronunciation, lack of audio alongside heavy reliance on Latin transliteration can reinforce non-standard pronunciation habits (such as *dh* / *th* / *kh* / *gh* digraphs).
* **Proposed Fix:** Flag pronunciation caveats clearly wherever Latin approximations are used and note plans or guidance for adding audio or checking with a speaker.


* **AR-G07-P1-007 | Medium | `ar-g07.u1` & `ar-g07.u1.l11`–`l14` (Pages 8, 11, 24, 31)**
* **Issue:** The course characterizes the singular indicative *-u* ending as a "plain ending" for *I*, *we*, *you (boy)*, *he*, and *she*, contrasting it with *-ina* for *you (girl)*. While helpful as a Grade 7 scaffolding metaphor, calling *-u* "plain" without noting it is a grammatical mood/case-like indicative marker (*marfu'*) can create confusion later when endings drop or change.
* **Evidence:** In MSA present indicative (*al-mudari' al-marfu'*), singular forms end in *-u* (damma), whereas second-person feminine singular ends in *-ina* (with *nun* of *raf'*).
* **Proposed Fix:** Keep the friendly Grade 7 wording, but add a brief note that *-u* is the regular present ending in these examples rather than having "no ending."


* **AR-G07-P1-008 | Medium | `ar-g07.u1.l11`–`l14` & `ar-g07.u2.l15`–`l18` (Pages 11–88)**
* **Issue:** Scenarios repeatedly use "a boy" / "a girl" and "a group with males" vs. "females only" in ways that occasionally blur grammatical gender with biological sex or real-world classroom/museum roles, and occasionally say "a group" without specifying whether males are present when teaching *ta-...-una* as the general group form.
* **Evidence:** In MSA, grammatical masculine plural is used for mixed groups and male-only groups, while sound feminine plural is used for all-female groups; in Lesson 5 / Unit 2, being explicit when a group is mixed vs. all-male prevents overgeneralization.
* **Proposed Fix:** State clearly in every group prompt whether the group is mixed, all-male, or all-female.


* **AR-G07-P1-009 | Medium | `ar-g07.u2.l15` (Pages 52–53, Step 2 Qur'an 67:15)**
* **Issue:** Lesson 5 introduces present indicative *-una* (*taktubuna*), then immediately inserts a Qur'anic note pointing out imperative plural commands ending in *-u* (*famshu*, *wa-kulu*) as "a different kind of verb." Introducing imperative *-u* right after indicative *-una* in a lesson on *ta-...-una* risks conflating verb endings for 12-to-13-year-olds.
* **Evidence:** Imperative plural (*amr*) drops the prefix and *nun* and ends in long *-u* (written with *alif* otiosa in script), distinct from present indicative *-una*.
* **Proposed Fix:** Keep the Qur'an reference brief and clearly separate "speaking to a group now (present *-una*)" from "telling a group to do something (command *-u*, covered later in Unit 6)."


* **AR-G07-P1-010 | Medium | `ar-g07.u3.l10`–`l12` & `ar-g07.u3.summary` (Pages 97–127)**
* **Issue:** The course states that before a plural subject in verb-first sentences, you use the "he form" before a group with males (*at-tullabu*) and the "she form" before female students (*at-talibatu*), and calls *dhahabati* a "singular" verb containing the *-at* of the *she* form. While accurate for basic Grade 7 agreement, calling *dhahabati* "singular" without noting the connecting vowel *-i* before *al-* can confuse learners comparing *dhahabat* and *dhahabati*.
* **Evidence:** In MSA, a third-person feminine singular past verb *dhahabat* takes a kasra (*dhahabati*) before *al-* to avoid a consonant cluster (*iltiqa' al-sakinayn*).
* **Proposed Fix:** Point out clearly that the extra *-i* in *dhahabati* helps smooth the sound into *at-talibatu*, while the feminine marker is *-at*.


* **AR-G07-P1-011 | Medium | `ar-g07.u3`–`ar-g07.u5` (Pages 89–177)**
* **Issue:** In multiple places across Units 3, 4, and 5, extracted Arabic and Latin text has broken diacritics, missing spaces, or reversed/swapped Latin-Arabic pairs (e.g., `tawilati-at ala`, `ghurfatu-al`, `mathafi-al mina`, `suqi-as ila`, `murshidi-al a'ma`), making the plain-text/review copy hard to read reliably.
* **Evidence:** Right-to-left Arabic mixed with left-to-right Latin transliteration frequently scrambles during PDF/HTML text extraction when bidirectional marks are absent.
* **Proposed Fix:** Ensure clean bidirectional text handling and verify every paired Arabic/Latin string against its intended phrase.


* **AR-G07-P1-012 | Medium | `ar-g07.u4.l13` & `ar-g07.u4.check_A` & `ar-g07.u4.check_B` (Pages 131, 158, 162, 176)**
* **Issue:** Qur'anic excerpts from Surah Al-Mulk (67:15 and 67:19) are repeated across multiple lessons and checks with dense multi-line callout blocks and word-index references (such as "word 8" or "word 3"), which can overwhelm 12-to-13-year-old learners when only one preposition or place word is being illustrated.
* **Evidence:** Counting words in Uthmani script can be ambiguous for learners when clitics/particles are joined in writing.
* **Proposed Fix:** Highlight the target word visually in the verse rather than relying on word numbers, and keep explanatory notes concise.


* **AR-G07-P1-013 | Medium | `ar-g07.u4.l15` & `ar-g07.u4.check_A` & `ar-g07.u4.check_B` (Pages 142, 157, 164)**
* **Issue:** The course teaches that nouns with *al-* take *-i* ("the kasra case") after a preposition, and on their own "often" end in *-u*. While true for triptote singular/broken-plural nominatives and genitives in citation/pausal-free forms, learners may overapply *-u* as the default "dictionary/alone" ending for all nouns or *-i* as a universal rule without realizing diptotes or sound plurals behave differently.
* **Evidence:** In MSA, genitive case (*majrur*) after prepositions is marked by *kasra* (-i) on singulars and broken plurals (with exceptions for diptotes), whereas indefinite nouns take *tanwin* rather than single *-u*.
* **Proposed Fix:** Keep the rule scoped to the definite nouns with *al-* taught in the course, and note that this is a starter rule for these examples.


* **AR-G07-P1-014 | Medium | `ar-g07.u4.l16` (Pages 147–152)**
* **Issue:** Lesson 16 introduces *bi-* ("in, by, with; written joined"), *li-* ("to, for; written joined"), and *ma'a* ("with (together with)"), explaining *bi-* as "a thing used" (tool) and *li-* as "who it is for" (receiver). In MSA, *bi-* and *li-* have broader grammatical and semantic ranges, and *ma'a* is a spatial/accompaniment noun/adverbial (*zarf*) that governs the genitive rather than a traditional *harf jarr*, even though it is grouped here as a "small word" taking *-i* on the following noun.
* **Evidence:** *Bi-* and *li-* are prepositions (*huruf al-jarr*) attached to the following noun; *ma'a* (*ma'a al-murshidi*) puts the following noun in the genitive (*al-murshidi*).
* **Proposed Fix:** Keep the practical "tool / for whom / together with" framing for Grade 7, while noting that *ma'a* also puts the following noun in the *-i* ending in these phrases.


* **AR-G07-P1-015 | Medium | `ar-g07.u5.l17` (Pages 168–173)**
* **Issue:** Lesson 17 defines *amama* ("in front of") and *khalfa* ("behind") for buildings by treating the door side of a building sketch as "in front" and the opposite side as "behind," regardless of page orientation. While helpful for reading a top-down sketch, in real-world usage and Arabic grammar *amama* and *khalfa* are relative directional/locative terms (*zuruf makan*) whose orientation can depend on perspective or reference frame.
* **Evidence:** *Amama* and *khalfa* are locative adverbials (*zuruf*) governing a genitive noun (*al-masjidi*, *al-madrasati*).
* **Proposed Fix:** Keep the "door side = front in these sketches" convention for the map activities, and add a brief note that real buildings and speakers can use front/back in different ways.


* **AR-G07-P1-016 | Medium | `ar-g07.u5.l18` (Pages 175–177)**
* **Issue:** Lesson 18 introduces *bi-janibi* ("beside") alongside *fawqa* ("above") and *tahta* ("under") as a single "place word" taking *-i* on the following noun (*bi-janibi al-maktabati*), without noting that *bi-janibi* is built from *bi-* + *janib-* ("side of") + attached/genitive structure.
* **Evidence:** In *bi-janibi al-maktabati*, *janib-* takes *-i* after *bi-* and governs *al-maktabati* in the genitive.
* **Proposed Fix:** Treat *bi-janibi* as a set phrase for Grade 7 learners meaning "beside / next to," and note that the noun after it still ends in *-i*.


* **AR-G07-P1-017 | Medium | Across Lessons, Investigations, and Checks (Pages 1–177)**
* **Issue:** Many multi-step lessons follow a nearly identical template (Step 1 guess, Step 2 rule + table + worked example, Step 3 sort/open-choices, Step 4 common mistake, Step 5 multiple-choice + "Why does that fit?" + "Try another example"), which creates noticeable structural repetition across all 32 lessons.
* **Evidence:** Repeating the exact same five-step scaffolding in every lesson can make a 15-minute unit feel formulaic for 12-to-13-year-olds.
* **Proposed Fix:** Vary activity types occasionally (for example, spot-the-error or mini-dialogue puzzles) while keeping clear learning goals and feedback.



#### Low Severity

* **AR-G07-P1-018 | Low | Table of Contents & Course Page (Pages 1–5)**
* **Issue:** The Table of Contents has numbering glitches in its printed list (e.g., repeating `0.`, `10.`–`18.`, `50.`–`57.`, `10.`–`17.` instead of sequential numbers 1–59), and the Course Page lists lesson numbers as `1.1`, `2.2`, `3.3`, `4.4` in Unit 1 instead of `1.1`, `1.2`, `1.3`, `1.4`.
* **Evidence:** Visible numbering typos in the TOC and Unit 1 lesson list on pages 1–4.
* **Proposed Fix:** Re-number the Table of Contents sequentially and fix Unit 1's lesson labels to `1.1`–`1.4`.


* **AR-G07-P1-019 | Low | `ar-g07.u1` & `ar-g07.u1.l11` & `ar-g07.u1.l14` (Pages 8, 11, 31)**
* **Issue:** In the "Who is acting? Present verbs" table, the first row for *I* has a blank cell in the Person column in the extracted text (` | a- | plain`), and the "Describe this picture" text writes "I" / "We" inconsistently compared to the table.
* **Evidence:** Visible blank person cell and capitalization inconsistency on pages 8, 11, and 31.
* **Proposed Fix:** Ensure "I" appears clearly in the first row and standardize pronoun capitalization.


* **AR-G07-P1-020 | Low | `ar-g07.u1.l11`–`l14` (Pages 10–36)**
* **Issue:** Transliteration uses `dh` for *dhal* (*yadhhabu*, *tadhhabu*, *nadhhabu*, *tadhhabina*) and `sh` for *shin* (*ash-shubbaki*), while occasionally showing inconsistent punctuation/parentheses around Arabic words in text lines (such as stray closing parentheses `)` without an opening parenthesis).
* **Evidence:** Unmatched closing parentheses appear frequently in the extracted text across Unit 1 and Unit 2.
* **Proposed Fix:** Clean up stray parentheses and punctuation around Arabic and Latin terms.


* **AR-G07-P1-021 | Low | `ar-g07.u2.l15` & `ar-g07.u2.l17` (Pages 52, 64)**
* **Issue:** In Step 2 of Lesson 5 and Lesson 7, "Word beginning" and "Word group of females" are written as plain text lines ("Word beginning means...") rather than styled callout/glossary cards, making them blend into body paragraphs.
* **Evidence:** Unstyled "Word ..." lines on pages 52 and 64.
* **Proposed Fix:** Format vocabulary definitions consistently as distinct callouts or glossary items.


* **AR-G07-P1-022 | Low | `ar-g07.u2.check_B` (Page 83, Question 2 of 5)**
* **Issue:** The question prompt omits the closing question mark (`What does [Arabic] )dakhalu) mean`).
* **Evidence:** Missing `?` at the end of Question 2 on page 83.
* **Proposed Fix:** Add a closing question mark to the prompt.


* **AR-G07-P1-023 | Low | `ar-g07.u4.l13` (Pages 129, 130, 132, 133, 134)**
* **Issue:** The preposition *'ala* is written in Latin transliteration without an opening glottal stop/ayn indicator (`'ala`) in some places (`ala`), while shown with `'ala` in others, and in the Arabic script *'ala* is written with *alif maqsura* (`[Arabic]` / `[Arabic]`).
* **Evidence:** Inconsistent `'ala` vs. `ala` across Lesson 13 and Unit 4.
* **Proposed Fix:** Standardize `'ala` (or a single documented transliteration convention) across Unit 4.


* **AR-G07-P1-024 | Low | `ar-g07.u4.l16` & `ar-g07.u4.check_B` (Pages 147–151, 161)**
* **Issue:** *Ma'a* is transliterated as `ma'a` in prose and headings, while in some extracted text blocks it appears as `a'ma` or `ama` due to text-layer order.
* **Evidence:** Transposed characters in the text layer on pages 151 and 161.
* **Proposed Fix:** Verify `ma'a` is rendered cleanly in both visual and text layers.



---

### Doubts / Items to Verify

* **AR-G07-P1-D01 | High (Doubt) | Clipped screenshot margins across pages with dense/tall panels (e.g., pages 13–15, 26–28, 34, 54, 57, 60, 66, 72–73, 76–77, 80, 84–85, 93–94, 99–100, 105, 111–112, 115–116, 119–120, 123–124, 132–133, 138–139, 144–145, 150–151, 154–155, 158–159, 162–163, 171–172, 177)**
* **What is unclear:** Several PDF pages appear to be cropped screenshots of web pages where the bottom or top of a choice/feedback block is cut off or split across two pages, making it slightly harder to trace which option belongs to which feedback block on a single page. No whole page was completely blank or missing, as all 177 pages contain content, though several pages have cropped edges.
* **How to check:** Verify the underlying YAML/HTML source files (`units/*.yaml` and `lessons/*.yaml`) to ensure no option or feedback line is missing in the source data.


* **AR-G07-P1-D02 | High (Doubt) | Vowel marks (*harakat*) on non-target words in multi-word phrases (Units 3–5, pages 90–177)**
* **What is unclear:** Because Arabic diacritics in several page images and text layers are small or partially distorted by right-to-left rendering, I cannot confirm with certainty every short vowel (*fatha*, *damma*, *kasra*, *sukun*) on every word in every example sentence in Part 1 without checking the source YAML/rendered UI directly.
* **How to check:** Have an Arabic teacher or linguist inspect the source strings in `lessons/l109.yaml`–`l118.yaml` and `units/u3.yaml`–`u5.yaml`.


* **AR-G07-P1-D03 | Medium (Doubt) | Whether "a group with males" vs. "females only" framing aligns with the museum's pedagogical goals for Grade 7**
* **What is unclear:** The course repeatedly uses "a group with males" and "females only" to explain MSA plural verb agreement (*-una* vs. *-na*). While this reflects standard MSA grammar rules as summarized in the course's guide, whether that phrasing is ideal for 12-to-13-year-old learners in a school setting is a curriculum design choice best reviewed by educators and scholars.
* **How to check:** Review with the curriculum team and an Arabic educator during human review.


* **AR-G07-P1-D04 | Medium (Doubt) | Whether learner prompts in Unit 4 Lesson 16 ("with a tool," "for someone," "together with someone") over-simplify *bi-* and *li-* for later units**
* **What is unclear:** *Bi-* and *li-* have multiple meanings in MSA beyond "tool" and "receiver" (e.g., *li-* for possession/purpose/direction, *bi-* for location/instrument/manner). Whether limiting them to one gloss each in Lesson 16 creates friction in Part 2 (Units 6–8) depends on how Part 2 uses them.
* **How to check:** Cross-check Part 2 (pages 178–353) when reviewing the second half of the course.


* **AR-G07-P1-D05 | Low (Doubt) | Consistency of transliteration symbols across Part 1**
* **What is unclear:** Several Arabic letters and vowels are represented in Latin script without a single unified transliteration key printed in Part 1 (for example, *'ayn*, *hamza*, *th*, *dh*, *kh*, *gh*, *sh*, and long vowels).
* **How to check:** Check the vocabulary/sources section in Part 2 to see how the transliteration conventions are documented.


* **AR-G07-P1-D06 | Low (Doubt) | Pacing estimates ("15 min", "20 min", "10 min") for Grade 7 learners**
* **What is unclear:** Each lesson has five interactive steps plus hints, model answers, "Why does that fit?", "Try another example," "Questions to come back to," and "Without a screen" activities. Whether a 12-to-13-year-old learner can comfortably finish each lesson in 15 minutes depends on classroom/home pacing.
* **How to check:** Pilot-test timing with Grade 7 learners or teachers.



---

### Cut-off / Layout Note

* **Pages read in full:** **1 to 177** of 177 in Part 1 (353 total in the full course).
* **Nothing was skipped**, though **cropped/tightly framed web-page captures** appear on many lesson, investigation, and check pages (notably across Units 1–5, such as pages 13–15, 26–28, 34, 54, 57, 60, 66, 72–73, 76–77, 80, 84–85, 93–94, 99–100, 105, 111–112, 115–116, 119–120, 123–124, 132–133, 138–139, 144–145, 150–151, 154–155, 158–159, 162–163, 171–172, and 177), and right-to-left text extraction distorts several Arabic/Latin combinations in Units 3–5.

Ready for **Part 2 (pages 178–353)** whenever you send it.

---

## Second answer (part 2)

### Part 2 Counts Table (`ar-g07-part2.pdf`)

*Note: No prior conversation or Part 1 finding count was present in this session, so finding numbering begins at **1** below. The PDF contains **176 pages** (`–`, covering Unit 5 Lesson 18 wrap-up through Unit 8, Quick Refreshers, Final Exhibition, Podcast draft script, Sources, and Vocabulary).*

| Severity | Description | Finding Count | Affected Page / Source Range |
| --- | --- | --- | --- |
| **High** | Mangled/reversed/broken Arabic or Latin text extraction, missing key answer/prompt text or target words, or clipped lines | 14 | `, `, `, `, `, `, `, `, `, `, `, `, `–`, `–` |
| **Medium** | Arabic spelling/diacritic/transliteration mismatches or typos (e.g., missing hamza/vowel marks, wrong letter or ending) | 12 | `, `, `, `, `, `, `, `, `, `, `, ` |
| **Low** | Reversed/mismatched parentheses or brackets (`]Correct answer[` / `)transliteration(`), missing closing parentheses, or minor spacing/punctuation | 14 | `, `, `, `, `, `, `–`, `, `, `, `, `–`, `, `, `, `, `, `, `–`, `, `, `–`, `–`, `–`, `–`, `–`, `–` |

---

### Findings (Part 2)

1. **Finding 1 — Severity: Low**
* **Sources:** `, `, ``
* **Issue:** Reversed/mismatched parentheses and brackets in multiple-choice options and labels.
* **Details:** Examples include `[Arabic] )bi-janibi(`, `[Arabic] )tahta(`, `]Correct answer  )fawqa`, ` )fawqa(`, `]Correct answer[ [Arabic] )bi-janibi(`, and `[Arabic] )bijanibi)`.


2. **Finding 2 — Severity: High**
* **Source:** ``
* **Issue:** Corrupted character rendering in Arabic explanation.
* **Details:** The conjunction `[Arabic]` (`wa`) renders as `$\hat{\mathfrak{s}}(wa),$`.


3. **Finding 3 — Severity: Low**
* **Sources:** `, `, ``
* **Issue:** Missing Arabic script/parentheses on answer choice and reversed opening parentheses.
* **Details:** `shows `]Correct answer[   bijanibi which needs just one place.` without Arabic `[Arabic]` or parentheses;` shows `[Arabic]  bi-janibi` without diacritics/parentheses; `` has `[Arabic] )bayna al-mathafi was-suqi(`.


4. **Finding 4 — Severity: Low**
* **Sources:** `, `, `, `
* **Issue:** Reversed opening parentheses and an incomplete prompt sentence.
* **Details:** Reversed parentheses appear on `[Arabic]  amama al-masjidi(`, `[Arabic]  khalfa al-madrasati(`, `[Arabic] )huwa bi-janibi al-maktabati(`, and `[Arabic] )bi-janibi al-maktabati(`. On `, "A pupil put a lamp on spot  for   khalfa)" omits the spot number and Arabic/parenthesis for `khalfa`; on `, "[Arabic] khalfa al-madrasati)" omits opening parenthesis and diacritics.


5. **Finding 5 — Severity: Medium**
* **Sources:** `, `
* **Issue:** Arabic spelling typos and reversed opening parentheses.
* **Details:** `writes `[Arabic] )amama al-masjidi(` with a duplicate `[Arabic]` (`[Arabic]`), and` writes `[Arabic] )bayna al-mathafi was-suqi)` with `[Arabic]` instead of `[Arabic]`.


6. **Finding 6 — Severity: Low**
* **Sources:** `, `, `, `, `–`
* **Issue:** Reversed parentheses/brackets, missing Arabic words in prompts, and a missing spot number.
* **Details:** `omits the spot number in "The stall is on spot   but its note is...".`, `, and ` have `]Correct answer [Arabic] )bayna(`, ` Correct answer[  )fawqa(`, and ` fawqa` missing Arabic script and/or using reversed brackets/parentheses. `` runs `[Arabic] )amama(,[Arabic] )khalfa([Arabic] )bi-janibi)` together with reversed parentheses.


7. **Finding 7 — Severity: High**
* **Source:** ``
* **Issue:** Clipped text at the right margin and missing Arabic word in a choice.
* **Details:** The feedback line "Yes. tahta is under and the name is window" is cut off at `window`, and choice ` )fawqa(` omits `[Arabic]`.


8. **Finding 8 — Severity: High**
* **Source:** ``
* **Issue:** Incomplete/missing verb forms and garbled table/worked-example text.
* **Details:** Step 2 shows `[Arabic] )udkhul(   ilis(  )unzur(.` with `ilis` missing `ij` and `[Arabic]` having a fatha instead of damma; the "Commands to one boy" table has `lis` instead of `ijlis` and `to boy` missing `a`; the worked example has `  igra   is a command` without Arabic or parentheses/apostrophe.


9. **Finding 9 — Severity: Low**
* **Sources:** `, `, `, `, `, `
* **Issue:** Reversed opening parentheses, missing closing parentheses, or missing diacritics/Arabic in options.
* **Details:** Includes `[Arabic] )tadhhabu`, `[Arabic] )idhhab(`, `[Arabic]  udkhul Next` (`), `Noor says   udkhul)` and `  taktubina` (`), `[Arabic] )udkhul)` (`), and `[Arabic] )udkhulu(` (`).


10. **Finding 10 — Severity: High**
* **Sources:** `, `
* **Issue:** Right-edge text clipping and missing Arabic/diacritics in answer choices.
* **Details:** `clips "This is a command, but it has the ending -i, which is for a girl or wom" and shows ` )taktubu` missing Arabic `[Arabic]`.` clips "This is the command to one boy or man. The person asked is a girl."


11. **Finding 11 — Severity: Medium**
* **Sources:** `, `, `, `
* **Issue:** Misspelled Arabic/transliteration words and Arabic/Latin mismatches.
* **Details:** `has `[Arabic] )iqra  ` instead of `[Arabic] (iqra'i)`.` and `pair `(ijlisi)` in Latin with `[Arabic]` (`ijlisu`) in Arabic.` has `]Correct answer  )ilisu` (`ilisu` missing `j`).


12. **Finding 12 — Severity: High**
* **Source:** ``
* **Issue:** Truncated/broken Arabic and Latin command examples in Step 2.
* **Details:** The text "For a group, the command ends in  : [Arabic]  udkhulu([Arabic]  jisu   idhhabu  " drops `[Arabic]` from `[Arabic]`, drops `il` from `jisu`, and leaves an unclosed parenthesis.


13. **Finding 13 — Severity: High**
* **Source:** ``
* **Issue:** Missing Arabic words, missing parentheses, and a typo in transliteration in Step 2.
* **Details:** Phrases such as `[Arabic]   law samahta)`, `[Arabic] )shukran) is thank you and   afwan)`, `[Arabic] )la tadkhul to a boy [Arabic]   tadkhuli) to a girl.`, and `[Arabic] )la talis(` omit Arabic words/parentheses and write `talis` instead of `tajlis`.


14. **Finding 14 — Severity: Medium**
* **Sources:** `, `, ``
* **Issue:** Vowel/diacritic errors (`[Arabic]`, `[Arabic]`, `[Arabic]`), missing words (`[Arabic]`, `[Arabic]`, `[Arabic]`), and garbled glyphs (`$\hat{y}$`, `$\overline{y}$`) in ``.
* **Details:** On `, `[Arabic]` has a damma on `[Arabic]` and `[Arabic]` has a damma instead of sukūn; on `, `talis` appears again and $\hat{y}$ / $\overline{y}$ precede Arabic phrases; on ``, "A card for a woman says:  [Arabic]  la tadkhul)." omits `[Arabic]` and gives `[Arabic]` (indicative) instead of `[Arabic]` (jussive).


15. **Finding 15 — Severity: Low**
* **Sources:** `, `, `, `, `, `, `, `, `, `
* **Issue:** Reversed parentheses/brackets, unclosed parentheses, and missing Arabic words in prompts/choices.
* **Details:** Examples include `[Arabic] )la tadkhuli( [Arabic]` (`), `2.  )uktubi` missing `[Arabic]` (`), `  boy     then [Arabic]  min fadlika(.` missing the boy's command (`), `[Arabic] iftah` missing `[Arabic]` (`), and `When would you say   law samahta(?` missing `[Arabic]` (``).


16. **Finding 16 — Severity: High**
* **Sources:** `, `
* **Issue:** Omitted answer/choice text on `and right-edge clipping on`.
* **Details:** `Question 5 omits the Arabic/Latin text in `A coach at a made-up sports hall calls ilis) to a mixed team.`, `]Correct answer[  , the form that fits a group.`, `Keep iis...`, and the final two options.` clips "This says that he sits. It tells and does not ask, and it is about sitting".


17. **Finding 17 — Severity: Medium**
* **Source:** ``
* **Issue:** Misaligned translation cells in the "Questions and answers" table and `[Arabic]` missing case vowel.
* **Details:** In the table on ``, row 2 has `where` in the meaning column while row 4 has `is the mosque?` in the meaning column; `[Arabic]` omits the final vowel mark on `[Arabic]`.


18. **Finding 18 — Severity: Low**
* **Sources:** `, `–`, `–`, `–`, `–`, `–``
* **Issue:** Widespread reversed opening parentheses `)` in transliterations and missing Arabic/parentheses in several options.
* **Details:** Examples include ` )ayna(` (`), `[Arabic] )yaminan) to the right  )shimalan) to the left.` missing Arabic `[Arabic]` (`), and `[Arabic] )inatif yaminan.` (``).


19. **Finding 19 — Severity: Medium**
* **Sources:** `, `
* **Issue:** Orthographic/transliteration errors in Arabic and Latin direction phrases.
* **Details:** `has `[Arabic]` (alif maqsura `[Arabic]` instead of `[Arabic]`) and `inatifi` missing `'`.` has `[Arabic]` (doubled alif), `idhhabila` without space, and a split `[Arabic]` phrase.


20. **Finding 20 — Severity: High**
* **Source:** ``
* **Issue:** Corrupted math/OCR symbols (`$\mathcal{J}_{\overline{x}}_{\overline{x}}(ila)$`, `$\omega^{j}_{z}$`) and missing words in Step 2.
* **Details:** The explanation for naming the end point contains garbled glyphs instead of `[Arabic] (ila)` and `[Arabic] (ila al-maktabati)`.


21. **Finding 21 — Severity: High**
* **Source:** ``
* **Issue:** Scrambled Arabic/Latin strings and misplaced parentheses in the model answer.
* **Details:** The first "Show me the answer" block reads `[Arabic] in'atifi shimalan), then) [Arabic] idhhabi ila al-amami, then [Arabic]  idhhabi ila al-amami(.`, mixing Arabic and Latin tokens out of order.


22. **Finding 22 — Severity: High**
* **Sources:** `–`, `–`
* **Issue:** Systematic right-to-left / character-order mangling and broken glyphs in Arabic script, transliterations, and brackets from `through` and in the vocabulary table `–`.
* **Details:** Arabic words and phrases appear with disconnected or reversed character/syllable order (e.g., `[Arabic]`, `[Arabic]`, `[Arabic]`, `[Arabic]`), Latin transliterations appear reversed or with `` (e.g., `(salamu-as alaykumu'-wa`, `atifi'in`, `alamami`), and brackets appear as `[answer Correct[`.



---

### Pages Read in Full

* **Part 2 (`ar-g07-part2.pdf`, `–`):** **176 of 176 pages** read in full.
* **Part 1:** **0 pages** read in this session (Part 1 was not included in the prompt or conversation context).

---

## Answer to the summary of changes (same chat)

It raised one point, without a severity: verify the spelling of li before the article (lit-) beside bil-. It said the
course is not approved.
