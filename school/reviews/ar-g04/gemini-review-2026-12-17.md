# Gemini's review of Arabic 4 (ar-g04), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as PDF (`school/tools/review-pdf.mjs`; never committed). The PDF in three parts, then pages 334 to 365; it said it had read 365 of 365.
- A typed honorific sign or Arabic script would be shown as a marker. What was done about each finding is in `review-log.json`.

Severity	Count
Critical	0
High	4
Medium	6
Low	3
Total	13

Pages read: 333 of 365 pages (ar-g04-review-part1.pdf: pages 1–122; ar-g04-review-part2.pdf: pages 123–244; ar-g04-review-part3.pdf: pages 245–333)
. Pages remaining: 32 pages (pages 334–365 of ar-g04-review-part3.pdf, which appear to contain the rest of the Sources list, the Arabic vocabulary table, and the Pictures made with an AI image tool register)
. I cannot inspect those final 32 pages because the provided PDF text/images end at page 333.   
ar-g04-review-part1.pdf
+ 4

This course is not approved. Below are the findings from the 333 pages read. Where an issue concerns Arabic script, I note whether I inspected it on the extracted text layer or the page image.

G-001 — High

Record ID: ar-g04.u2.16 (Lesson 6, page 57)
   
ar-g04-review-part1.pdf

Quoted words: "Arabic words end at the left. In the Latin letters here, a round ta shows as atun at the end of the word." (also repeated in Lesson 6, page 60–61, and Lesson 14, page 136)
   
ar-g04-review-part1.pdf
+ 1

Issue (too broad grammar claim / Grade 4 scope): The course teaches learners to identify tāʾ marbūṭah strictly by the nominative indefinite ending -atun (atun). In Units 6–8, however, the exact same feminine nouns appear after fī and ʿalā with the genitive definite ending -ati (fī l-ḥaqībati, ʿalā ṭ-ṭāwilati, fī l-ghurfati, fī l-ḥadīqati)
. A 9- or 10-year-old reading alone is not told why -atun changed to -ati and may think those nouns lost their round tāʾ. (Also, atun is specifically the indefinite nominative vocalization, not the round tāʾ itself.)   
ar-g04-review-part2.pdf
+ 1

Fix: Clarify in Lesson 6 (and briefly in Lesson 25) that the round tāʾ is the letter at the end of the Arabic word, which sounds like -atun when the word is on its own here, and like -ati when it comes after words such as fī ("in") or ʿalā ("on") with al- ("the").

G-002 — High

Record ID: ar-g04.u7 check B (Unit 7 check, form B, Q3, page 270)
   
ar-g04-review-part3.pdf

Quoted words:

Qur'an 18:7 (Pickthall): "Lo! We have placed all that is in the earth as an ornament thereof that We may try them: which of them is best in conduct."

Question prompt: "The English meaning has the words on the earth. Which word of this course means on?"

ar-g04-review-part3.pdf

Issue (confusing verse / mismatch between Pickthall translation and prompt): Checked on the extracted text layer (and the verse Arabic clearly has [Arabic text not kept] [Arabic text not kept]). Pickthall's 1930 translation renders [Arabic text not kept] [Arabic text not kept] as "in the earth", not "on the earth". Asking a child to look at the English meaning for "on the earth" when the displayed text says "in the earth" directly contradicts the question and will confuse a 9- or 10-year-old (especially in a unit dedicated to contrasting in vs. on).

Fix: Either add a note explaining that Pickthall wrote "in the earth" where Arabic has ʿalā (literally "on"), or replace 18:7 with a verse where Pickthall translates [Arabic text not kept] as "on" / "upon".

G-003 — High

Record ID: ar-g04.u3.112 / ar-g04.u5.119 / ar-g04.u6.124 / ar-g04.u7.127 / ar-g04.u8.131 (and Checks)
   
ar-g04-review-part1.pdf
+ 2

Quoted words: "The end of a word may sound different after [Arabic text not kept] (fī). Read each phrase as it is written." (Lesson 25, page 239)
   
ar-g04-review-part2.pdf

Issue (too brief / unexplained case-ending and definite-article shift): The course jumps from indefinite nouns with tanwīn (kitābun, qalamun, ṭāwilatun) in Units 1–6 to definite nouns with al- and nominative -u / genitive -i (al-kitābu, al-qalamu, fī l-ḥaqībati, ʿalā ṭ-ṭāwilati) in Units 5–8 without ever teaching a mini-lesson on the definite article al- (including sun/moon assimilation in aṭ-ṭāwilati, as-sarīri, aṣ-ṣaffi) or why the final -un becomes -u or -i
.   
ar-g04-review-part2.pdf
+ 1

Fix: Add a brief, child-friendly note in Unit 5 Lesson 19 and Unit 7 Lesson 25 explaining that adding al- ("the") drops the -n at the end of a word (so kitābun becomes al-kitābu), and that sometimes the l of al- blends into the next letter (as in aṭ-ṭāwilati and as-sarīri).

G-004 — High

Record ID: ar-g04 (throughout PDF, e.g., pages 11, 21, 52, 65, 101–122, 224–244)
   
ar-g04-review-part1.pdf
+ 1

Quoted words: On extracted text layers, Arabic words frequently lose diacritics or reorder letters (e.g., [Arabic text not kept] missing tanwīn, [Arabic text not kept] with kasrah instead of ḍammatayn, [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept] [Arabic text not kept] reordered in PDF text extraction).

Issue (Arabic rendering / verification status): Note that PDF text extraction in Parts 1–3 scrambled many Arabic words and vowel marks (especially on pages 101–122 and 224–244). Where visible in the small page images, the rendered Arabic is properly shaped right-to-left, but an Arabic teacher must verify every vocalized word (tashkīl) in the source YAML files directly—not from PDF extraction—because small vowel marks (such as [Arabic text not kept] vs [Arabic text not kept] vs [Arabic text not kept]) cannot be reliably audited from low-resolution thumbnails alone.

Fix: Have a human Arabic teacher check all source YAML files (l01.yaml–l32.yaml, u1.yaml–u8.yaml) for complete, consistent tashkīl on every target word and phrase (especially tanwīn, shaddah on kursiyyun, ṣaffun, sabbūratun, and hamzah on fināʾun, arḍun).

G-005 — Medium

Record ID: ar-g04.u1.11 – ar-g04.u8.132 (vocabulary tables & podcast script, pages 318–321)
   
ar-g04-review-part3.pdf

Quoted words:

Lesson tables: kitābun, bābun, kursiyyun, nāfidhatun, ḥaqībatun, hādhā, hādhihi, fī, ʿalā
   
ar-g04-review-part1.pdf
+ 1

Podcast script (pages 318–321): baabun, naafidhatun, haqibatun / haqiibatun, haadhaa, haadhihi, fii, alaa, hadiiqatun, al-kitaabu alaa t-taawilati
   
ar-g04-review-part3.pdf

Issue (inconsistent transliteration): The lessons use macrons (ā, ī, ū) and occasional underdots/ayns (ʿalā, ḥaqībatun), though inconsistently (e.g., haqibatun without underdot/macron in Lesson 2, hadigatun / hadīqatun in Unit 4 Check B)
. The podcast script switches completely to doubled vowels (aa, ii, uu) with no macrons or ayns
.   
ar-g04-review-part1.pdf
+ 2

Fix: Standardize transliteration across all lessons, checks, summaries, and the podcast script (and note the convention in Quick Refresher 1).

G-006 — Medium

Record ID: ar-g04.u5.117 / ar-g04.u5.118 / ar-g04.u8.129 (pages 164, 170, 277)
   
ar-g04-review-part2.pdf
+ 1

Quoted words: [Arabic text not kept] (ṣaffun) — a class (used throughout Units 5 and 8 to label the room "classroom" on school plans)
.   
ar-g04-review-part2.pdf
+ 1

Issue (Arabic meaning nuance): ṣaffun primarily means "row / class / grade" (and in some regions, "classroom"), whereas the unambiguous Modern Standard Arabic word for "classroom" (the room itself) is faṣlun ([Arabic text not kept]) or ghurfatu ṣ-ṣaffi. The lesson feedback acknowledges this ("This word means a class, and here names the classroom"), which helps, but is worth flagging for an Arabic teacher.

Fix: Either keep ṣaffun with a clear parent/teacher note explaining regional usage, or consider faṣlun if teaching strict MSA for the physical room.

G-007 — Medium

Record ID: ar-g04.u4.113 – ar-g04.u8.132 (pages 126–312)
   
ar-g04-review-part2.pdf
+ 1

Quoted words: "hādhihi" (transliteration) and "[Arabic text not kept]" (Arabic)
.   
ar-g04-review-part2.pdf

Issue (missing pedagogical warning on spelling/pronunciation): Just as hādhā ([Arabic text not kept]) is pronounced with a long ā after h even though no alif is written in modern orthography, hādhihi ([Arabic text not kept]) has an unwritten long ā after h. This is already beyond a 9-year-old working alone without audio, and without a quick note in Lesson 9/13, a learner trying to match Latin letters to Arabic letters will look for an alif that isn't there.

Fix: Add one plain sentence in Lesson 9 and Lesson 13 noting that in hādhā and hādhihi, the long ā sound is heard even though it is not written as a tall letter in the Arabic word.

G-008 — Medium

Record ID: ar-g04.u1 check A Q3 (page 40), ar-g04.u1 check B Q3 (page 44), ar-g04.u2 check A Q3 (page 78), ar-g04.u8 check A Q3 (page 305)
   
ar-g04-review-part1.pdf
+ 1

Quoted words:

Unit 1 Check A Q3: Qur'an 96:4 ("Who teacheth by the pen") -> asks which word names a thing you can hold (pen)
.   
ar-g04-review-part1.pdf

Unit 2 Check A Q3: Qur'an 96:4 ("Who teacheth by the pen") -> asks about qalamun
.   
ar-g04-review-part1.pdf

Unit 8 Check A Q3: Qur'an 96:4 ("Who teacheth by the pen") -> asks which line names the thing (hādhā qalamun)
.   
ar-g04-review-part3.pdf

Unit 1 Check B Q3 (2:127), Unit 3 Check A Q3 (106:3), Unit 4 Check A Q3 (106:3), Unit 6 Check A/B Q3 (106:3), Unit 8 Check B Q3 (106:3)
.   
ar-g04-review-part1.pdf
+ 2

Issue (heavy reuse of the same verses in unit checks): Only a handful of Qur'an verses (96:4 and 106:3, plus 88:20, 2:2, 18:32–33, 30:18, 18:7) are reused across all 16 unit check forms. 106:3 appears five separate times. While safe and age-appropriate, repeating the exact same question/verse pair reduces variety for a learner taking the checks in sequence.

Fix: Keep 106:3 and 96:4 where most relevant, and swap in 2–3 additional simple verses mentioning familiar nouns (e.g., kitāb, bayt, shams) if human reviewers want more variety.

G-009 — Medium

Record ID: ar-g04.u2.17 / ar-g04.u2 investigation (pages 62–66, 74–75)
   
ar-g04-review-part1.pdf

Quoted words: "The word dārun, a home, is feminine. The word baytun, a house, is masculine."
   
ar-g04-review-part1.pdf

Issue (potential confusion for a 9-year-old reading alone): Teaching dārun ("a home", feminine) and baytun ("a house", masculine) together as exceptions works accurately in MSA grammar, but in English "home" and "house" are near-synonyms. A child may struggle to remember which English gloss goes with which Arabic word without a concrete memory hook.

Fix: Keep both, and add a short memory tip (e.g., "Dār rhymes with 'far'—and dār is feminine without the round tāʾ; bayt is the masculine house word").

G-010 — Medium

Record ID: ar-g04.u1–ar-g04.u8 (AI-generated pictures register, pages 1–333)
   
ar-g04-review-part1.pdf

Quoted words: "27 picture(s) of this course were made with an AI image tool. Each is shown here small, beside the words that say what it shows; on the site it is larger. The last section lists every one..." (page 1)
   
ar-g04-review-part1.pdf

Issue (pictures appear appropriate, register not yet read): On the page images I viewed across parts 1–3, the AI-generated pictures (school building, bag, room, cup, plate, wooden door, wooden table, sun, brown ground, bed, window, ruler, library, classroom, garden, yard, pen in bag, book on table, cup on table, book on bed, pen on desk) all show simple, uncluttered objects/spaces with no people and no embedded writing, and match the words they teach
. However, the final section listing all 27 AI images with their tools, dates, and prompts falls on pages 334–365 (not present in the attached text/extract).   
ar-g04-review-part1.pdf
+ 2

Fix: Confirm all 27 entries in the final image register once pages 334–365 are supplied.

G-011 — Low

Record ID: ar-g04.u1.12 Step 1 (page 17), ar-g04.u1.13 Step 1 (page 23), ar-g04.u2.16 Step 1 (page 56), ar-g04.u5.117 Step 1 (page 163), ar-g04.u6.122 Step 1 (page 207)
   
ar-g04-review-part1.pdf
+ 1

Issue (giveaway / guessing before teaching): In several Step 1 questions (e.g., "Which thing do you guess gets the card qalamun?" before the learner has seen qalamun in a table), the question is labeled as a guess, which is fine pedagogically—and the feedback gently encourages checking the table—but marking one option [Correct answer] on an un-taught word can make a child who doesn't yet know the word feel they got it "wrong" if they guess differently.

Fix: Keep the low-stakes framing and emphasize in the question text that any guess is fine because the word is new.

G-012 — Low

Record ID: ar-g04.u4.116 Step 2 (page 145)
   
ar-g04-review-part2.pdf

Quoted words: "Picture: A plain ruler on a table. Describe this picture: One long wooden ruler lies on a table. It has no marks."
   
ar-g04-review-part2.pdf

Issue (minor visual inconsistency): In Unit 1 (pages 10, 32, 35), a ruler (miṣṭaratun) is explicitly defined by "marks for measuring" / "ruler with marks"
, whereas the AI-generated picture in Lesson 16 shows a blank wooden stick with "no marks"
.   
ar-g04-review-part1.pdf
+ 1

Fix: Regenerate or replace the Lesson 16 ruler picture with one that clearly shows measuring ticks.

G-013 — Low

Record ID: ar-g04.u7.125–ar-g04.u8.132 (pages 238, 250, 296)
   
ar-g04-review-part2.pdf
+ 1

Issue (lesson length & reading level): Every lesson is targeted at ~10–11 minutes with 4 short steps, which is well calibrated for ages 9–10, and the tone is consistently warm, reassuring, and free of frightening or shaming language. No Grade 5 topics (verbal/past-tense sentences, daily routines, formal nominal-sentence terminology like mubtadaʾ/khabar) are introduced.

Fix: No action needed; keep this scope and tone during human editing.

Unchecked / Remaining

Pages 334–365 (ar-g04-review-part3.pdf, final 32 pages): remainder of Sources, full Arabic vocabulary table, and the 27-image AI picture register. Please share those remaining pages if you want the audit completed.

## Pages asked for again in the same chat

Gemini's second answer, after pages 334-365: 365 of 365 pages read. Totals 0 critical, 5 high, 8 medium, 5 low (18).

### G-014 — High
Record: ar-g04.vocabulary (pages 353-355). From extracted text: possible damma on the mim of al-maktabah and ala-l-maktab, and missing Latin letters. Fix: check vocabulary.yaml directly.

### G-015 — Medium
Record: ar-g04.vocabulary. From the page text: transliteration marks look inconsistent (fi, ala, misṭaratun, underdots).

### G-016 — Medium
Record: picture register. The ruler picture has no marks, unlike a ruler with marks (confirms G-012).

### G-017 — Low
Record: sources list. It lists sources of other courses.

### G-018 — Low
Record: picture register. Entries complete; teacher checks still pending.
