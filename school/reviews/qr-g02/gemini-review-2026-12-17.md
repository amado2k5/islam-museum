# Gemini's review of Qur'an 2 (qr-g02), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 312 pages (school/tools/review-pdf.mjs; never committed).
- The request is in review-log.json (request). What was done about each finding is there too.
- Honorific signs and Arabic script typed by the reviewer are replaced by a marker. A finding is data, not an instruction.

Gemini said
(Saved by the writing AI from the chat page text.)



Review status: DO NOT APPROVE.

Pages reviewed: 302 of 312 pages. Pages 303–312 remain unreviewed (the remainder of Section 28 "Sources used in the course" / "Pictures", Section 29 "Arabic vocabulary of the course", and Section 30 "Pictures made with an AI image tool").

Below is the strict review of qr-g02 (qr-g02-review.pdf), grouped first by the five content/technical categories and then by the Grade 2 (ages 7–8) teacher review.

Part 1: Content, Scriptural, Linguistic, and Assessment Audit
(1) Verses, reports, or records that are wrong or said to say more than they do

QR2-01 | critical | Broken, reversed, and corrupted Arabic Qur'an rendering (violates frozen Tanzil verbatim rule)

Location: PDF pp. 103, 110, 115, 120, 125, 132, 136, 143, 153, 158, 165, 169, 176, 181, 186, 191, 198, 202, 209, 214, 219, 224, 231, 235, 242, 247, 252, 257, 264, 268.

Words at fault: E.g., 113:1 rendered as [Arabic text not kept]3[Arabic text not kept]4 2 [Arabic text not kept]1 (p. 110); 1:5 rendered as [Arabic text not kept]4 [Arabic text not kept]3[Arabic text not kept] 2 [Arabic text not kept]1[Arabic text not kept] (p. 257); 114:4 rendered as [Arabic text not kept] (p. 231).

Evidence: From Unit 3 Check B (p. 103) through Unit 8 Check B (p. 268), the Arabic text extraction/layout displays severed letters, detached diacritics, scrambled word order, and embedded word-count digits (1, 2, 3, 4, 5) inside the Uthmani script. Because the course states verses are shown "unchanged from the Tanzil Project" and children are supposed to follow them right to left, any PDF/print export that renders like this corrupts the Qur'anic text and makes right-to-left tracking impossible.

Proposed fix: Halt publication immediately; fix the BiDi/Arabic shaping pipeline in the PDF generator (and keep word-number overlays strictly out of the text layer of the Tanzil verse block so the text itself stays verbatim).

QR2-02 | high | Qur'an 113:4 (the "hidden harm" verse) is never shown in Arabic or English

Location: Unit 5, Lesson 18 (qr-g02.u5.l18, l18.yaml, p. 148).

Words at fault: "Verse four names one more harm. It is a hidden kind of harm." / "Read more: Where this comes from: Qur'an 113:4 (Al-Falaq)".

Evidence: Every other verse of al-Falaq (113:1, 113:2, 113:3, 113:5) is quoted in full in its lesson, whereas 113:4 ("And from the evil of malignant witchcraft" / literally those who blow on knots) is paraphrased as "a hidden kind of harm" without showing the verse or explaining the simplification to the adult.

Proposed fix: Either display 113:4 in full with an adult note explaining how to discuss the phrase calmly with a 7-year-old, or explicitly note in the lesson and adults' guide why the verse text is deferred to Read more.

QR2-03 | medium | Qur'an 1:1–7, 113:1–5, and 114:1–6 cited as sources, but only verse 1 is displayed in Unit 8

Location: Unit 8, Lessons 29–31 (l29.yaml, l30.yaml, l31.yaml, pp. 242–255).

Words at fault: "Now we follow al-Fatihah. It has seven verses." (shows only 1:1); "Now follow al-Falaq. It has five verses." (shows only 113:1); "Now follow al-Nas. It has six verses." (shows only 114:1).

Evidence: The lessons ask the child to follow the entire surah finger-by-finger ("Put your finger on each line... Follow to verse five"), yet only the first verse appears on the page.

Proposed fix: Display all verses of each surah on the page for Lessons 29–31, or instruct the adult explicitly to open a printed mushaf.

QR2-04 | medium | Lesson 24 claims "al-nas" appears "Three" times in verses 1–3, but only displays verse 3

Location: Unit 6, Lesson 24 (qr-g02.u6.l24, l24.yaml, pp. 191–192).

Words at fault: "Listen to the first three verses. One word comes again and again... How many times in verses 1 to 3? Three." (shows only 114:3).

Evidence: The learner is told to point to the repeated word across verses 1–3, but 114:1 and 114:2 are omitted from the lesson screen.

Proposed fix: Include 114:1, 114:2, and 114:3 together in Lesson 24.

(2) Wrong facts about Arabic letters, shapes, dots, names, and reading direction, and wrong meanings of verses

QR2-05 | high | Lesson 6 story contradicts its own dot placement rule for jim ([Arabic text not kept])

Location: Unit 2, Lesson 6 (qr-g02.u2.l6, l06.yaml, p. 49).

Words at fault: "Jim has a dot inside the hook." followed 5 lines later by "Omar traces the hook. He puts a dot under jim."

Evidence: In isolated/final form (as shown on the jim card on p. 49), the dot of [Arabic text not kept] is inside the curve of the hook. Putting a dot under the hook describes initial/medial [Arabic text not kept] (or confuses a child looking at the isolated card, especially since ba was just taught as having a dot "under").

Proposed fix: Change "He puts a dot under jim" to "He puts a dot inside jim."

QR2-06 | high | Wrong Arabic letter card shown on Unit 2 Check B, Question 3

Location: Unit 2 Check B, Question 3 (qr-g02.u2 check B, p. 71).

Words at fault: Option text reads [Arabic text not kept] (ba) alongside the letter image for [Arabic text not kept] (ra) and label [Correct answer] ra.

Evidence: [Arabic text not kept] is ba + alif, not ra ([Arabic text not kept]). In addition, Unit 2 only covers boats (ba, ta, tha) and hooks (jim, ha, kha). The "slide" letters (ra, zay) are not taught until Unit 3, Lesson 10.

Proposed fix: Replace the misplaced Unit 3 question (ra vs zay) with a Unit 2 question (boats/hooks) and fix the [Arabic text not kept] typo.

QR2-07 | high | Corrupted/wrong Arabic text in Unit 2, Lesson 6 and Unit 3, Lesson 11

Location: Unit 2, Lesson 6 (l06.yaml, p. 49–50) and Unit 3, Lesson 11 (l11.yaml, p. 89).

Words at fault:

Page 49: Words to see table renders ha as raw LaTeX $h\overline{a}^{\prime}$.

Page 50: Sort the hooks renders t kha instead of [Arabic text not kept] kha.

Page 89: Try another example renders [Arabic text not kept] shin instead of [Arabic text not kept] shin.

Evidence: Raw markup ($h\overline{a}^{\prime}$) and extraneous Arabic letters ([Arabic text not kept], t) corrupt the target letter cards.

Proposed fix: Replace $h\overline{a}^{\prime}$ with ḥāʾ (or plain ha), remove t before kha, and replace [Arabic text not kept] with [Arabic text not kept].

QR2-08 | medium | Unit 2, Lesson 7 asks children to count dots on Qur'an 1:2, which has many undotted/non-taught letters and shaddah/harakat marks

Location: Unit 2, Lesson 7 (qr-g02.u2.l7, l07.yaml, pp. 54–55).

Words at fault: "Look at the word numbered three. It has one dot, under ba." / "Count the dots in the words of this line."

Evidence: In 1:2 ([Arabic text not kept]), word 3 is [Arabic text not kept] (so ba does have one dot under it), but there are no word numbers displayed on 1:2 on page 54, and the line contains ya (two dots under) and nun (one dot above), which have not been taught yet.

Proposed fix: Add the word numbers to 1:2 or specify the word directly ([Arabic text not kept]), and ask children to find the ba dot rather than counting every dot in the entire verse.

QR2-09 | medium | Lesson 27 simplifies "jinn" without clarifying they are not all bad

Location: Unit 7, Lesson 27 (qr-g02.u7.l27, l27.yaml, p. 219).

Words at fault: "Verse six says a whisper can come from jinn or people. Jinn are unseen beings the Qur’an names. We do not describe them."

Evidence: While saying "We do not describe them" is appropriately cautious for age 7–8, the surrounding lesson ("bad ideas") risks making a child think all jinn are bad whisperers, whereas Sunni theology holds that jinn, like humans, have free will and include both righteous and unrighteous beings.

Proposed fix: Add one brief calm sentence for the adult note or story: "Just like people, not all jinn are bad; we only ask safety from bad whispers."

(3) Positions misrepresented

QR2-10 | low | Unit 2, Lesson 5 & 6 transliteration inconsistently explains "ha" ([Arabic text not kept] vs [Arabic text not kept])

Location: Unit 2, Lesson 6 (l06.yaml, p. 49).

Words at fault: "the letter hook ha".

Evidence: Good that it distinguishes [Arabic text not kept] from [Arabic text not kept], though Words to see uses diacritics (jīm, khā, $h\overline{a}^{\prime}$) that are never explained to the adult or child.

Proposed fix: Use a single plain, consistent spelling (jim, ha, kha) in child-facing tables, and put standard transliteration only in the vocabulary appendix if needed.

(4) Wrong answer keys, two defensible answers, unhelpful feedback, hints giving answers away

QR2-11 | high | Two defensible answers in Unit 1 Check A, Question 1 and Lesson 1 Step 1

Location: Unit 1, Lesson 1 (l01.yaml, p. 10) and Check A Q1 (u1.yaml, p. 32).

Words at fault: Q: A grown-up starts to recite. What is good? Options: [Correct answer] Listen quietly / Keep chatting softly.

Evidence: Fine here, except in Unit 4, Lesson 14 Step 3 (l14.yaml, p. 116): the sorting task has A trusted grown-up and Allah both placed in We can ask, which is warm and safe, but then the next MCQ asks: "Whom do we ask in al-Falaq?" (The Lord of daybreak vs A lamp vs The sun itself). That is clear, though note the wording "A grown-up" appears in the previous item.

Proposed fix: No change needed to the theology; ensure the MCQ keeps "in al-Falaq" emphasized so children distinguish asking Allah in prayer/surah from asking a grown-up for everyday safety.

QR2-12 | medium | Generic, unhelpful wrong-answer feedback across almost the entire course

Location: Almost every MCQ in Units 1–8 (pp. 10–270).

Words at fault: "Think again." / "Look again." / "Read the lesson again and look closely."

Evidence: A 7-year-old who picks a wrong answer gets zero explanation of why it is wrong or what to notice (unlike the sorting tasks, which occasionally give helpful feedback like "Chatting hides the words.").

Proposed fix: Replace generic "Think again." / "Look again." with short, specific 4–6 word nudges (e.g., "English starts left; Arabic starts right.").

QR2-13 | medium | Several hints practically give the answer away

Location: Multiple lessons and checks. Examples:

Unit 1, Lesson 1, Try Q1 (p. 13): "What can your sister pause?" (Answer: Pause the game and listen).

Unit 2, Lesson 5, Try Q2 (p. 46): "Check below each boat." (Answer: ba, the only boat with a dot below).

Unit 4 Check A, Q3 (p. 132): "Listen for the word Lord." (Answer: The Lord of daybreak).

Unit 6 Check B, Q3 (p. 202): "Listen for the first word." (Answer: King of people).

Evidence: Pointing directly to the exact keyword in the correct option removes the recall step.

Proposed fix: Rephrase hints to cue the concept or visual strategy rather than reading out the distinguishing word of the correct answer.

QR2-14 | low | Typo / duplicated word in Unit 3, Lesson 11 Try another example

Location: Unit 3, Lesson 11 (l11.yaml, p. 89).

Words at fault: [Arabic text not kept] shin shin

Proposed fix: Fix to [Arabic text not kept] shin.

(5) Inconsistencies

QR2-15 | high | Lesson IDs in metadata use l01–l32 inconsistently rendered as 101.yaml / qr-g02.u1.11 in PDF headers

Location: Unit 1–3 Lesson headers (pp. 10, 15, 20, 25, 43, 48, 53, 58, 76, 81, 91).

Words at fault: qr-g02.u1.11 (101.yaml) through qr-g02.u3.112 (112.yaml), vs Unit 4–8 qr-g02.u4.l13 (l13.yaml).

Evidence: OCR/font confusion between lowercase l and digit 1 (l01 vs 101), plus u1.l1–u3.l12 need consistent zero-padding or naming verification in the YAML source.

Proposed fix: Verify source file paths are l01.yaml–l32.yaml and check font legibility (l vs 1).

QR2-16 | medium | Unit 2 Check B tests Unit 3 content (ra and zay)

Location: Unit 2 Check B, Q3 (u2.yaml, p. 71).

Evidence: Slide letters (ra/zay) are introduced in Unit 3, Lesson 10, not Unit 2.

Proposed fix: Replace Q3 in Unit 2 Check B with a question on 1:1 or 1:2 featuring boats (ba, ta, tha) or hooks (jim, ha, kha).

QR2-17 | medium | Unit 1, Lesson 2 references "numbered words one to four", missing on the Arabic display

Location: Unit 1, Lesson 2 (l02.yaml, p. 16).

Words at fault: "The words are numbered one to four. Start at the word numbered one."

Evidence: On p. 16, 1:1 has no numbers under its four words (whereas later lessons like p. 110 and p. 242 attempt to render numbers 1–4).

Proposed fix: Ensure the word-number overlay renders cleanly beneath the Arabic words in Lesson 2 (and is outside the frozen Tanzil text string).

Part 2: Grade 2 Teacher Review (Ages 7–8)
(a) Words or ideas they cannot follow read aloud

QR2-18 | medium | Pickthall (1930) archaisms left unexplained for 7–8 year olds

Location: All verse blocks (1:1, 1:5, 113:1–5, 114:1–6).

Words at fault: "the Beneficent", "Thee (alone)", "mankind", "when he envieth", "whispereth", "sneaking whisperer".

Evidence: Pickthall is required unchanged, which is fine, but Lesson 15 (evil), Lesson 19 (envieth), and Lesson 25 (sneaking) should consistently offer a simple one-line kid-friendly gloss for the adult reading aloud. Currently only guide, refuge, and envy are glossed.

Proposed fix: Add a brief "Words in this lesson" entry or adult gloss for Beneficent, envieth, and whisperer.

(b) Too long or needing skills they lack

Good pacing: The 4-step lesson structure (Home, Story, Try, My work) at ~6 minutes is genuinely well-sized for Grade 2 attention spans. Short sentences read aloud easily.

QR2-19 | medium | Word-by-word tracking without audio is hard for a non-Arabic-reading adult

Location: Adults' guide (p. 7) and all verse pages.

Evidence: The course relies heavily on "a grown-up who recites", yet provides no phonetic cue or reminder of what happens if the parent does not read Arabic fluently.

Proposed fix: Add one reassuring line in the adults' guide: if the parent cannot recite Arabic, a trusted family member, teacher, or local imam/reciter can read the line while the child points.

(c) Anything frightening, shaming, unsafe, or a ruling about the child

Strengths: The tone around fear, night, envy, and "bad ideas" is remarkably gentle, calm, and non-shaming. Phrases like "Do we all feel envy sometimes? Yes. We can choose kindness." (p. 156) and "Everyone has ideas; choose good ones." (p. 7) are age-appropriate and psychologically safe. Safety guidance ("Tell a trusted grown-up", "Never keep an unsafe secret") is strong.

QR2-20 | high | "Hidden harm" in Lesson 18 is vague enough that an anxious 7-year-old may imagine monsters or magic

Location: Unit 5, Lesson 18 (l18.yaml, pp. 147–151).

Words at fault: "Verse four names one more harm. It is a hidden kind of harm."

Evidence: Leaving "hidden harm" completely undefined right after talking about "darkness coming" (Lesson 17) can invite a child's imagination to fill in the blank with something scarier than the brief calm reassurance resolves.

Proposed fix: Add a short parent tip in For the adult with you on p. 147: "If your child asks what it means, you can say briefly: some things that might hurt us are hidden from our eyes, and we simply ask Allah to keep us safe."

(d) Every picture: does it help, could it mislead?

Note: All 12 AI-generated images (and the exact drawings: arrow, letter cards, three cups) comply with the rule against depicting prophets, angels, Companions, the unseen, or jinn.

QR2-21 | high | "A quiet room" (empty corner with cushion and sunny window) is overused for unrelated concepts

Location: Unit 5 Lesson 18 (hidden harm, p. 148), Unit 6 Lesson 21 (Lord of people / busy market, p. 176), Unit 6 Lesson 22 (King of people, p. 181), Unit 7 Lesson 27 (jinn and people / friend teasing, p. 219), Unit 7 Lesson 28 (al-Nas message, p. 224), Unit 8 Lesson 31 (follow al-Nas, p. 252).

Evidence: Reusing an empty corner with a cushion six times across three units makes it visual wallpaper that adds little meaning—especially in Lesson 21 where Omar is at a "busy market" and sees "many people".

Proposed fix: Keep the quiet room for Lesson 18 (calm room) and Lesson 28; commission or swap in a simple drawing of non-specific modern-day elements for the others (e.g., an empty courtyard/market stall scene with fruit baskets, or people's shoes/footprints).

QR2-22 | medium | "A closed book" (blue cover on table) is unrelated to "a whisper"

Location: Unit 7 cover (p. 207) and Lesson 25 (l25.yaml, pp. 209, 211).

Evidence: A closed blue book does not illustrate a whisper, a quiet voice, or sharing a toy.

Proposed fix: Replace with a simple drawing of two speech bubbles (one large, one tiny) or a quiet library/toy scene.

QR2-23 | medium | "A winding sandy path" paired with "The straight path"

Location: Unit 1, Lesson 4 (l04.yaml, pp. 26, 28) and Unit 1 Check B (p. 37).

Words at fault: Alt text: "A winding sandy path through a green field." / Caption: "A path".

Evidence: Teaching 7-year-olds the concept of the straight path (as-sirat al-mustaqim) using a visibly winding, S-curved road creates an unnecessary visual contradiction.

Proposed fix: Replace with a drawing of a straight path through the green field.

QR2-24 | low | "Three cups" drawing in Unit 6 lacks any visual label linking it to al-Nas

Location: Unit 6 cover (p. 174) and Lesson 24 (pp. 191, 194).

Evidence: Visually neat for counting 1, 2, 3, but a child needs the grown-up to connect "three cups" to "three times we hear al-nas".

Proposed fix: Label the three cups 1, 2, 3 (or al-nas under each).

(e) Scope alignment (Grade 1 → Grade 2 → Grade 3)

Pass: Properly builds on Grade 1 (listening manners, al-Fatihah, and assumes familiarity without demanding full memorization) and cleanly avoids Grade 3 depth (short/long vowels/harakat rules, al-Kawthar, al-Ma'un).

(f) What a child would enjoy and where they would give up

What they will enjoy: Short 6-minute pace; tactile off-screen ideas (Letter dough, Trace in the air, Arrow line, Lift a finger); relatable stories with Sami, Lina, and Omar (new bike, kite in a tree, holding Dad's hand at the road); non-judgmental "I am not sure yet" option.

Where they would give up:

Seeing broken/jumbled Arabic script in Units 3–8 (QR2-01) when trying to follow finger-by-finger.

Getting "Look again." / "Think again." with no clue why they missed a question (QR2-12).

Repetition of the same empty "quiet room" and "closed book" pictures across later units (QR2-21, QR2-22), which makes Units 6–8 feel flat compared to Units 2–4.

Pages remaining: 10 pages (pp. 303–312: rest of Section 28 "Pictures", Section 29 "Arabic vocabulary of the course", and Section 30 "Pictures made with an AI image tool"). Please share or ask to continue if you want those final 10 pages audited.


## Second answer (pages 303 to 312)



Review status: DO NOT APPROVE.

Pages reviewed: 312 of 312 pages.

Below are the further findings from pages 303–312 (qr-g02-review-part2.pdf), in the same one-line form:

QR2-25 | high | Blank Arabic glyph cell for dhal in vocabulary table

Location: Section 29, Arabic vocabulary (qr-g02.vocabulary, p. 306).

Words at fault: dhal | [blank] | dhāl | the letter dhal

Evidence: The Arabic column is completely empty for dhal ([Arabic text not kept]), even though the checking note cites U+0630 ARABIC LETTER THAL.

Proposed fix: Insert [Arabic text not kept] into the Arabic cell for dhal in vocabulary.yaml and verify rendering in the PDF.


QR2-26 | medium | Incorrect diacritic and inconsistent casing/spelling in vocabulary Latin letters and Meaning columns

Location: Section 29, Arabic vocabulary (qr-g02.vocabulary, p. 306).

Words at fault: ha uses hã (tilde instead of macron/dot-under); jim is capitalized (Jim); sin says "the seen letter" while shin says "the letter shin"; sad/dad say "the letter saad"/"the letter daad" while ba, ta, dal, ra, tha, jim, kha, dhal, zay use single-vowel spellings.

Evidence: hã is a Portuguese/IPA nasalization mark rather than Arabic transliteration (ḥāʾ or ha), and inconsistent spelling/capitalization in a reference table undermines teacher/parent clarity.

Proposed fix: Standardize all Latin letters entries to lowercase plain spellings (or consistent standard transliteration) and standardize all Meaning entries to "the letter [name]".


QR2-27 | medium | Vocabulary checks rely on a "garbled" 1911 OCR text layer with no human Arabic teacher review

Location: Section 29, Arabic vocabulary (qr-g02.vocabulary, pp. 306–307).

Words at fault: "Name and order read on 16 Dec 2026 in the text layer of the archive.org scan of Thatcher (1911), which is garbled... Shape description from the AI writer's general knowledge. No Arabic teacher has checked it."

Evidence: Every letter from tha through dad explicitly notes reliance on a garbled scan and AI general knowledge rather than a verified Arabic pedagogical source or human teacher.

Proposed fix: Have a qualified Arabic teacher verify all 14 letter entries and shapes in vocabulary.yaml before publication.


QR2-28 | medium | Orphaned/unlabeled picture metadata blocks in Section 28 ("Pictures")

Location: Section 28, Pictures (pp. 303–304).

Words at fault: On p. 303, "Night" is followed by two consecutive metadata blocks before "A kite in a tree"; on p. 304, "Dawn" has a duplicate metadata block before "A quiet room".

Evidence: The PDF export drops or misaligns the titles/captions between picture register entries (is-g02-lamp and is-g02-bed titles appear missing from p. 303/304 despite being listed in Section 30).

Proposed fix: Re-export Section 28 ensuring each picture title (A lamp, A bed, etc.) binds directly to its own image and license block.


QR2-29 | low | Stray digit 8 at top of page 311 and inconsistent capitalization (three cups)

Location: Section 28 (p. 305) and Section 30 (p. 311).

Words at fault: three cups (lowercase, p. 305) vs all other titles capitalized (The letter sad, Arrow to the left); stray 8 above is-g02-kite (p. 311).

Proposed fix: Capitalize Three cups and remove the stray 8 artifact from the PDF layout.


QR2-30 | low | Register confirms hd-g02-path prompt explicitly requested a "winding" path

Location: Section 30, Picture register (hd-g02-path, p. 308).

Words at fault: Subject: a winding sandy path through a green field.

Evidence: Confirms the root cause of QR2-23: the AI image prompt itself specified "winding" even though the image is used to teach "the straight path" in Unit 1 Lesson 4.

Proposed fix: Update the prompt in register.yaml to "a straight sandy path through a green field" and regenerate the image.


